import { test, expect } from "@playwright/test";
import { deviceJourney } from "./deviceJourney";
import { join } from "node:path";
import { writeFileSync } from "node:fs";
const out = process.env.ACTIVITY_RESULTS!;
test.skip(!out, "Offline only");
test.use({ hasTouch: true });
test("spatial observations and returns", async ({ context, page, baseURL }) => {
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
  const report = [];
  const workers = page.workers().length;
  const button = (name: string) =>
    root.getByRole("button", { name, exact: true }).first();
  const snap = async (name: string) => {
    if (!process.env.ACTIVITY_CAPTURE) return;
    await root.evaluate((el) =>
      scrollTo(
        0,
        scrollY +
          el.getBoundingClientRect().top -
          document.querySelector(".ec-bar")!.getBoundingClientRect().bottom -
          10,
      ),
    );
    await page.waitForTimeout(180);
    await page.screenshot({
      path: join(out, name + ".png"),
      mask: [
        page.locator(
          ".ec-bar,.ec-stamp,.ec-moment,.board-legend strong,.ec-field-tools select:not(:first-child),.ec-field-maps>div>strong,.ec-cell-values button,.ec-cell select",
        ),
      ],
    });
  };
  const heat = root.locator(".ec-density-plane canvas[tabindex]").first();
  const cell = root.locator(".ec-cell");
  const step = (s: string) => {
    console.log("EC07 " + s);
    writeFileSync(join(out, "stage.txt"), s);
  };
  step("opened");
  await button("Spatial").click();
  await expect(button("Formation")).toBeVisible();
  step("routes " + (await root.locator(".ec-observation").count()));
  await snap("routes");
  const across = root.getByText("Compare across rounds", { exact: true });
  await across.click();
  const pairs = across.locator("..");
  await expect(pairs).toContainText("distinct pairs", { timeout: 8000 });
  const edge = pairs.locator("button").first();
  await edge.click({ timeout: 6000 });
  await expect(pairs.locator(".ec-moment").first()).toBeVisible();
  const links = await pairs.locator(".ec-moment").count();
  await across.click();
  await button("Formation").click();
  await root.locator(".ec-range input").last().press("ArrowLeft");
  await button("Heatmap").click();
  step("heat " + (await cell.locator("tbody tr").count()));
  await snap("heat");
  await expect(heat).toBeVisible();
  await heat.press("ArrowRight");
  await heat.press("Enter");
  await expect(cell.locator(".ec-moment").first()).toBeVisible();
  const selected = await cell.locator("h3").innerText();
  const totals = await cell.locator(".ec-cell-values p").innerText();
  await snap("branch");
  await button("Death Heatmap").click();
  await expect(root.getByLabel("Heatmap metric")).toHaveValue("deaths");
  await root.getByLabel("Heatmap metric").selectOption("exposure");
  await expect(cell.locator(".ec-cell-values p")).toHaveText(totals);

  await button("Zoom in").click();
  await button("Smoothed").click();
  await expect(cell.locator("h3")).toHaveText(selected);
  await expect(cell.locator(".ec-cell-values p")).toHaveText(totals);
  await button("Fullscreen").click();
  await button("Exit fullscreen").click();
  await button("Compare teams").click();
  await expect(root.locator(".ec-density-plane")).toHaveCount(2);
  await button("Compare teams").click();
  await button("Raw grid").click();
  await button("More · full map").click();
  await expect(heat).toBeVisible({ timeout: 12000 });
  step("expanded");
  await button("Return to interval").first().click();
  await expect(heat).toBeVisible();
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({
      reducedMotion: [390, 1440].includes(width) ? "reduce" : "no-preference",
    });
    for (const theme of ["dark", "light", "system"]) {
      await page.locator(".ec-bar .appearance select").selectOption(theme);
      for (const mode of ["Spatial", "Heatmap"]) {
        await button(mode).click();
        await expect(
          root.locator(
            mode === "Heatmap" ? ".ec-density-plane" : ".ec-movement",
          ),
        ).toBeVisible();
        if (theme === "light" && width === 390) await snap(mode + "Phone");
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(1);
        if (mode === "Heatmap") {
          await heat.press("ArrowRight");
          await heat.press("Enter");
          await expect(cell.locator(".ec-moment").first()).toBeVisible();
          if (width < 1280 && theme === "system") await button("Close").tap();
          else await cell.press("Escape");
          await expect(heat).toBeFocused();
        } else {
          await button("Historical Routes").click();
          await expect(root.locator(".ec-observation").first()).toBeAttached();
          await button("Formation").click();
        }
        report.push({ width, height, mode, theme, overflow });
      }
    }
  }
  step("views " + report.length);
  await page.setViewportSize({ width: 1440, height: 900 });
  const metrics = await root.evaluate(async (el) => {
    const next = () => new Promise<number>((r) => requestAnimationFrame(r));
    const times: number[] = [];

    const toggle = () =>
      [...el.querySelectorAll("button")].find((b) =>
        /^(Smoothed|Raw grid)$/.test(b.textContent!),
      )!;
    for (let i = 0; i < 100; i++) {
      await next();
      const t = performance.now();
      toggle().click();
      await next();
      times.push(performance.now() - t);
    }
    const frames: number[] = [];
    let last = await next();
    for (let i = 0; i < 180; i++) {
      const t = await next();
      frames.push(t - last);
      last = t;
    }
    frames.sort((a, b) => a - b);
    return {
      inputP95: times.sort((a, b) => a - b)[94],
      frames: frames.length,
      p95: frames[170],
      fps: 1000 / frames[89],
    };
  });
  step("metrics " + JSON.stringify(metrics));
  expect(metrics.inputP95).toBeLessThanOrEqual(100);
  await heat.press("ArrowRight");
  await heat.press("Enter");
  await cell.locator(".ec-moment button").first().click();
  const dialog = page.getByRole("dialog", { name: "Recorded moment" });
  await expect(dialog).toBeVisible({ timeout: 5000 });
  await dialog.getByText("Open replay").click();
  await wait();
  step("jump");
  await page
    .getByText("Return to Interactive Replay", { exact: true })
    .click({ timeout: 5000 });
  await expect(cell.locator(".ec-moment").first()).toBeVisible({
    timeout: 5000,
  });
  expect(page.workers().length).toBe(workers);
  expect(page.workers().length).toBeGreaterThan(0);
  expect(stats.events).toBe(downloads);
  expect(stats.violations + stats.exceptions).toBe(0);
  writeFileSync(
    join(out, "spatial.json"),
    JSON.stringify({
      before,
      after: await counts(),
      opened,
      metrics,
      links,
      report,
      events: stats.events,
      violations: stats.violations,
      exceptions: stats.exceptions,
    }),
  );
});
