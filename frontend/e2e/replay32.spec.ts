import { test, expect } from "@playwright/test";
import { deviceJourney } from "./deviceJourney";
import { join } from "node:path";
import { writeFileSync } from "node:fs";
const out = process.env.ACTIVITY_RESULTS!;
test.skip(!out, "Offline only");
test.use({ hasTouch: true });
test("authorized replay, inspection and continuity", async ({
  context,
  page,
  baseURL,
}) => {
  test.setTimeout(process.env.REPLAY_TRACE ? 535000 : 190000);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  const counts = async () =>
    Object.fromEntries(
      (await cdp.send("Performance.getMetrics")).metrics
        .filter((m) =>
          ["TaskDuration", "JSHeapUsedSize", "Nodes", "Documents"].includes(
            m.name,
          ),
        )
        .map((m) => [m.name, m.value]),
    );
  const cold = performance.now();
  const stats = await deviceJourney(context, page, baseURL, 3);
  await page.evaluate(() => (location.hash = "match/match-replay"));
  const root = page.locator(".ec-replay");
  const axis = root.getByRole("slider", { name: "Seek event" });
  const lanes = root.locator(".ec-lanes");
  const wait = async () => expect(axis).toBeVisible({ timeout: 30000 });
  await wait();
  const opened = performance.now() - cold;
  const before = await counts();
  const downloads = stats.events;
  console.log("EC06 replay loaded");
  const metrics = await root.evaluate(async (el) => {
    const axis = el.querySelector<HTMLInputElement>(".ec-axis input")!;
    const values: number[] = [];
    const intervals: number[] = [];
    const next = () => new Promise<number>((r) => requestAnimationFrame(r));
    let stamp = await next();
    for (let i = 1; i <= 105; i++) {
      const start = performance.now();
      const value = String(1 + (i % 6));
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )!.set!.call(axis, value);
      axis.dispatchEvent(new Event("input", { bubbles: true }));
      const time = await next();
      if (
        [el, el.querySelector(".ec-plane"), el.querySelector(".ec-lanes")].some(
          (x) => x?.getAttribute("data-index") !== value,
        )
      )
        throw Error("Mixed replay frame");
      if (i > 5) {
        values.push(performance.now() - start);
        intervals.push(time - stamp);
      }
      stamp = time;
    }
    const control: number[] = [];
    for (let i = 0; i < 100; i++) {
      const index = Number(axis.value);
      const step = i % 2 === 0 ? 1 : -1;
      const button = el.querySelector<HTMLButtonElement>(
        step > 0
          ? '[aria-label="Next event"]'
          : '[aria-label="Previous event"]',
      )!;
      const start = performance.now();
      button.click();
      await next();
      if (
        Number(axis.value) !== index + step ||
        el.getAttribute("data-index") !== axis.value
      )
        throw Error("Step did not commit");
      control.push(performance.now() - start);
    }
    const quantile = (x: number[], n: number) => x.sort((a, b) => a - b)[n];
    return {
      controls: control.length,
      controlP95: quantile(control, 94),
      trials: values.length,
      seekP95: quantile(values, 94),
      frameP95: quantile(intervals, 94),
      median: quantile(intervals, 49),
    };
  });
  console.log("EC06 metrics", JSON.stringify(metrics));
  expect(metrics.seekP95).toBeLessThanOrEqual(200);
  expect(metrics.controlP95).toBeLessThanOrEqual(100);
  await axis.press("Home");
  await expect(axis).toHaveValue("0");
  const report = [];
  const device = await page.evaluate(() => ({
    cores: navigator.hardwareConcurrency,
    agent: navigator.userAgent.match(/Edg\/[0-9.]+/)?.[0],
    dpr: devicePixelRatio,
  }));
  const sizes = [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [820, 1180],
    [1180, 820],
    [390, 844],
    [844, 390],
  ];
  const capture = async (name: string) => {
    if (process.env.ACTIVITY_CAPTURE)
      await page.screenshot({
        path: join(out, name + ".png"),
        mask: [
          page.locator(".ec-bar"),
          page.locator(".ec-lanes strong"),
          page.locator(".board-legend strong"),
          page.locator(".ec-lanes td button span"),
          page.locator(".ec-stamp"),
          page.locator(".ec-person strong"),
          page.locator(
            ".ec-trade,.ec-finding,dialog section,.ec-change p,dialog small,dialog p",
          ),
        ],
      });
  };
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({
      reducedMotion:
        width === 1440 || width === 390 ? "reduce" : "no-preference",
    });
    for (const theme of ["light", "dark", "system"]) {
      await page.locator(".ec-bar .appearance select").selectOption(theme);
      await root.evaluate((el) =>
        scrollTo(
          0,
          el.getBoundingClientRect().top +
            scrollY -
            document.querySelector(".ec-bar")!.getBoundingClientRect().bottom -
            8,
        ),
      );
      await page.waitForTimeout(130);
      if (theme === "dark" && [1920, 390].includes(width))
        await capture("replay" + width);
      if (width === 1920) await page.mouse.wheel(0, 500);
      await expect(axis).toHaveValue("0");
      const geometry = await root.evaluate((el) => {
        const rect = (s: string) =>
          el.querySelector(s)!.getBoundingClientRect();
        return {
          page: document.documentElement.scrollWidth,
          stage: rect(".ec-plane").width,
          rail: rect(".ec-rail").width,
          full: rect(".ec-timeline").width,
          width: el.clientWidth,
        };
      });
      console.log("EC06 viewport", width, theme, JSON.stringify(geometry));
      expect(geometry.page).toBeLessThanOrEqual(width + 1);
      expect(geometry.full).toBeCloseTo(geometry.width, 0);
      if (width < 1280 && theme === "system") {
        const visible = root
          .locator(".ec-lanes button[data-participant]")
          .first();
        await visible.tap();
        await expect(root.locator(".ec-branch")).toBeVisible({ timeout: 3000 });
        await root.getByText("Close field detail").tap();
        await axis.tap({
          position: { x: Math.floor(geometry.rail * 0.5), y: 22 },
        });
        await expect(axis).not.toHaveValue("0", { timeout: 3000 });
        await axis.press("Home");
        await expect(axis).toHaveValue("0");
      }
      report.push({
        width,
        height,
        theme,
        keyboard: true,
        touch: width < 1280 && theme === "system",
        stage: geometry.stage,
        rail: geometry.rail,
      });
      await axis.press("ArrowRight");
      await expect(axis).toHaveValue("1");
      await expect(lanes).toHaveAttribute("data-index", "1");
      await axis.press("Home");
      await expect(axis).toHaveValue("0");
    }
  }
  await page.setViewportSize({ width: 1366, height: 768 });
  expect(stats.events).toBe(downloads);
  await root.getByRole("button", { name: "Fullscreen", exact: true }).click();
  await root
    .getByRole("button", { name: "Exit fullscreen", exact: true })
    .click({ timeout: 4000 });
  await expect(axis).toHaveValue("0");
  const startIndex = await axis.inputValue();
  const marker = root.locator(".ec-marks button:has(b)").first();
  await marker.focus();
  await marker.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(marker).toBeFocused();
  await expect(axis).toHaveValue(startIndex);
  const kill = root.getByLabel("Kill moment");
  const checkTrade = async () => {
    const total = await kill.locator("option").count();
    for (let i = 1; i < total; i++) {
      await kill.selectOption({ index: i });
      await expect(root.locator(".ec-trade p").first()).toBeVisible({
        timeout: 5000,
      });
      const button = root.getByRole("button", { name: /View response/ });
      if (await button.count()) {
        const before = await axis.inputValue();
        await button.click();
        await expect(axis).not.toHaveValue(before);
        await root.getByRole("button", { name: "Return to death" }).click();
        await expect(axis).toHaveValue(before);
        return true;
      }
    }
    return false;
  };
  let trade = false;
  for (let n = 0; n < 6 && !trade; n++) {
    trade = await checkTrade();
    if (!trade) {
      await root.getByLabel("Next round").click();
      await wait();
    }
  }
  expect(trade).toBe(true);
  console.log("EC06 response passed");
  const inspect = root.getByText("Inspect death", { exact: true });
  await inspect.click();
  await expect(page.getByRole("dialog")).toContainText("Victim", {
    timeout: 5000,
  });

  await page.keyboard.press("Escape");
  await expect(inspect).toBeFocused();
  await root
    .locator(".ec-rail")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  const point = await axis.inputValue();
  const openWorkers = page.workers().length;
  const preCycles = await counts();
  for (let i = 0; i < 20; i++) {
    await inspect.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(inspect).toBeFocused();
  }
  await expect(axis).toHaveValue(point);
  const postCycles = await counts();
  expect(page.workers().length).toBe(openWorkers);
  await lanes.locator("button[data-participant]").first().click();
  await expect(lanes.locator(".ec-branch")).toBeVisible();
  for (const mode of ["Spatial", "Heatmap"]) {
    await root.getByRole("button", { name: mode, exact: true }).click();
    await expect(axis).toHaveCount(0);
    await root.locator(".ec-range input").first().press("ArrowRight");
  }
  await root.getByRole("button", { name: "Replay", exact: true }).click();
  await expect(axis).toHaveValue(point);
  await root
    .getByText("Explore timing from this observation", { exact: true })
    .click({ timeout: 4000 });
  await expect(page.locator("#exit-what-if")).toBeVisible();
  await expect(page.locator(".ec-timeline,.ec-sticky")).toHaveCount(0);
  await page.locator("#exit-what-if").click();
  await expect(axis).toHaveValue(point);
  await root.getByLabel("Playback speed").selectOption("8");
  await axis.press("Home");
  await expect(axis).toHaveValue("0");
  await root.focus();
  await root.press("Space");
  await expect
    .poll(
      async () =>
        (await axis.inputValue()) !== "0" ||
        (await root.getByText(/Observation gap/).count()) > 0,
    )
    .toBe(true);
  if (await root.getByRole("button", { name: "Pause", exact: true }).count())
    await root.press("Space");
  await axis.press("End");
  await expect(axis).toHaveValue((await axis.getAttribute("max"))!);
  await axis.press("Home");
  await expect(axis).toHaveValue("0");
  await root.getByLabel("Next round").click();
  await wait();
  await expect(root.locator(".ec-trade")).toHaveCount(0);
  if (process.env.REPLAY_TRACE === "1") {
    await root.getByLabel("Playback speed").selectOption("1");
    await axis.scrollIntoViewIfNeeded();
    const runs = [];
    for (let run = 0; run < 5; run++) {
      const trace = await root.evaluate(async (el) => {
        const frames: number[] = [];
        const next = () =>
          new Promise<number>((resolve) => requestAnimationFrame(resolve));
        const current = () => el.getAttribute("data-index");
        const button = (name: string) =>
          el.querySelector<HTMLButtonElement>(
            'button[aria-label="' + name + '"]',
          );
        let last = await next(),
          start = last,
          position = current(),
          steps = 0,
          gaps = 0;
        while (last - start < 60000) {
          // Automatic playback cannot cross an interruption. Step over each one explicitly.
          if (!el.isConnected) throw Error("Replay unavailable during trace");
          if (button("Restart")) button("Restart")!.click();
          else if (button("Play") && !button("Play")!.disabled) {
            if (
              el
                .querySelector(".ec-timeline>small")
                ?.textContent?.includes("Observation gap")
            ) {
              button("Next event")!.click();
              gaps++;
            } else button("Play")!.click();
          }
          const stamp = await next();
          frames.push(stamp - last);
          last = stamp;
          if (position !== current()) {
            position = current();
            steps++;
            if (
              el.querySelector(".ec-plane")?.getAttribute("data-index") !==
                position ||
              el.querySelector(".ec-lanes")?.getAttribute("data-index") !==
                position
            )
              throw Error("Inconsistent trace frame");
          }
        }
        button("Pause")?.click();
        frames.sort((a, b) => a - b);
        return {
          frames: frames.length,
          steps,
          gaps,
          ms: last - start,
          p95: frames[Math.ceil(frames.length * 0.95) - 1],
          medianFps: 1000 / frames[Math.floor(frames.length * 0.5)],
        };
      });
      expect(trace.steps).toBeGreaterThan(0);
      runs.push(trace);
      writeFileSync(join(out, "trace.json"), JSON.stringify(runs));
    }
  }
  const picker = page.locator('select[aria-label="Selected series"]');
  const first = await picker.inputValue();
  for (const id of stats.ids.filter((id) => id !== first)) {
    await page.getByText("Series and storage", { exact: true }).click();
    await picker.selectOption(id);
    await page.waitForTimeout(150);
    await wait();
    await expect(picker).toHaveValue(id, { timeout: 6000 });
  }
  expect(stats.events).toBe(3);
  const after = await counts();
  await page.evaluate(() => (location.hash = "data"));
  await page.getByText("Withdraw consent", { exact: true }).click();
  await expect(page.locator(".device-line")).toContainText("cache deleted");
  expect(stats.exceptions + stats.violations).toBe(0);
  writeFileSync(
    join(out, "replay.json"),
    JSON.stringify({
      metrics,
      opened,
      before,
      preCycles,
      postCycles,
      after,
      device,
      openWorkers,
      report,
      events: stats.events,
      exceptions: stats.exceptions,
      violations: stats.violations,
      trade,
    }),
  );
});
