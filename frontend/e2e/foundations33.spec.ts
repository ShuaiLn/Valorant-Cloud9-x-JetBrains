import { test, expect } from "@playwright/test";
import { chooseReference, deviceJourney } from "./deviceJourney";
import { PNG } from "pngjs";

test.use({ hasTouch: true });
test("blocked preferences preserve session mode and follow system changes", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
  });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.locator(".appearance button").click();
  await page.keyboard.press("s");
  await page.keyboard.press("Enter");
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(root).toHaveAttribute("data-mode", "system");
});
test("rendered dialog tint and motion on a controlled background", async ({
  page,
  context,
  baseURL,
}) => {
  await context.route("**/*", (r) =>
    new URL(r.request().url()).origin === baseURL ? r.continue() : r.abort(),
  );
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-transparency", value: "no-preference" },
      { name: "prefers-reduced-motion", value: "reduce" },
    ],
  });
  await page.goto("/");
  await page.locator(".appearance button").click();
  const box = (await page.locator("dialog[open]").boundingBox())!;
  // Inspect only a text-free strip in memory. A uniform tint without diffusion
  // retains the step edge. An opaque fallback eliminates the contrast entirely.
  await page.evaluate(() => {
    const target = document.createElement("div");
    target.id = "calibration";
    target.style.cssText =
      "position:fixed;inset:0;z-index:1000;background:linear-gradient(90deg,black 50%,white 50%)";
    document.body.append(target);
  });
  const clip = {
    x: Math.round(box.x + box.width / 2) - 90,
    y: Math.round(box.y) + 14,
    width: 180,
    height: 4,
  };
  const pixels = PNG.sync.read(await page.screenshot({ clip }));
  const levels = Array.from({ length: 180 }, (_, i) => pixels.data[i * 4]);
  const range = Math.max(...levels) - Math.min(...levels);
  const edge = Math.max(
    ...levels.slice(1).map((v, i) => Math.abs(v - levels[i])),
  );
  expect(range).toBeGreaterThan(6);
  expect(edge).toBeLessThan(range / 2);
  const intervals = await page.evaluate(async () => {
    const target = document.querySelector<HTMLElement>("#calibration")!;
    const frame = () =>
      new Promise<number>((done) => requestAnimationFrame(done));
    const result: number[] = [];
    for (const state of ["", "none"]) {
      document.querySelector("dialog")!.style.backdropFilter = state;
      let previous = await frame();
      const samples = [];
      for (let i = 0; i < 24; i++) {
        target.style.transform = "translateX(" + 48 * Math.sin(i / 4) + "px)";
        const stamp = await frame();
        samples.push(stamp - previous);
        previous = stamp;
      }
      result.push(samples.sort((a, b) => a - b)[22]);
    }
    return result;
  });
  console.log(
    "EC03 diffusion range, max edge, moving blur and flat p95 ms",
    range,
    edge,
    ...intervals,
  );
});
test.skip(!process.env.COACH_SESSION, "Local integration harness only");
test("one start reaches the initial authorized device window", async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(150000);
  const start = performance.now();
  const stats = await deviceJourney(context, page, baseURL, 3);
  const session = await context.newCDPSession(page);
  const memory = () =>
    session
      .send("Runtime.getHeapUsage")
      .then((v) => Math.round(v.usedSize / 1048576));
  await expect(
    page.getByRole("button", { name: /^Chronological events/ }),
  ).toBeVisible();
  expect(await stats.paired()).toBeTruthy();
  // EC-05 prepares each selected membership once before the final ranking.
  expect(stats.events).toBe(3);
  expect([...stats.transfers.values()]).toEqual([1, 1, 1]);
  expect(stats.exceptions).toBe(0);
  expect(stats.violations).toBe(0);
  console.log(
    "EC06 local start to rail ms",
    Math.round(performance.now() - start),
  );
  const picker = page.getByLabel("Active historical match and map");
  await picker.click();
  const options = page.locator(".ec-score-list button");
  const size = await options.count();
  expect(size).toBeGreaterThan(2);
  const coldHeap = await memory();
  await options.nth(1).evaluate((el) => {
    el.addEventListener(
      "click",
      () => {
        performance.mark("switchStart");
        const observer = new MutationObserver(() => {
          if (
            document.querySelector(".ec-match-open:enabled") &&
            !document.querySelector(".ec-score-list")
          ) {
            performance.measure("switchReady", "switchStart");
            observer.disconnect();
          }
        });
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
        });
      },
      { once: true, capture: true },
    );
  });
  const warm = performance.now();
  await options.nth(1).click();
  await expect(picker).toBeEnabled();
  await expect(
    page.getByRole("button", { name: /^Chronological events/ }),
  ).toBeVisible();
  console.log(
    "EC06 click to ready / action with browser waits ms",
    await page.evaluate(() =>
      Math.round(performance.getEntriesByName("switchReady")[0].duration),
    ),
    Math.round(performance.now() - warm),
  );
  expect(await stats.paired()).toBeTruthy();
  expect(stats.events).toBe(3);
  const started = performance.now();
  await picker.click();
  await expect(options.nth(1)).toHaveAttribute("aria-current", "true");
  await options.last().click();
  await expect(picker).toBeEnabled({ timeout: 45000 });
  await picker.click();
  await expect(options.last()).toHaveAttribute("aria-current", "true");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: /^Chronological events/ }),
  ).toBeVisible();
  console.log("EC06 switch ms", Math.round(performance.now() - started));
  console.log(
    "EC06 page JS heap MiB after start and series switch",
    coldHeap,
    await memory(),
  );
  expect(await stats.paired()).toBeTruthy();
  expect(stats.events).toBe(4);
  expect([...stats.transfers.values()].sort()).toEqual([1, 1, 2]);
  expect(stats.exceptions + stats.violations).toBe(0);
});
test("glass, gestures, role and signed selection", async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(105000);
  let requests = 0,
    resolves = 0,
    summaries = 0;
  const errors: string[] = [];
  page.on("pageerror", () => errors.push("error"));
  await context.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (url.origin !== baseURL) return r.abort();
    if (url.pathname.endsWith("/scopes/resolve")) resolves++;
    if (url.pathname.endsWith("/overview")) summaries++;
    requests++;
    return r.continue();
  });
  await page.goto("/");
  await page.getByLabel("Access code").waitFor();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const before = requests;
  await page.locator(".appearance button").click();
  await page.keyboard.press("l");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(requests).toBe(before);
  const access = page.getByLabel("Access code");
  await access.fill(process.env.COACH_SESSION!);
  await access.press("Enter");
  const opponent = page.locator(".ec-target.opponent");
  await opponent.waitFor();
  const dialog = page.locator("dialog[open]").last();
  const session = await context.newCDPSession(page);
  const transparency = (value: string) =>
    session.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value }],
    });
  await transparency("reduce");
  await opponent.click();
  expect(
    await dialog.evaluate((el) => getComputedStyle(el).backdropFilter),
  ).toBe("none");
  await page.keyboard.press("Escape");
  await transparency("no-preference");
  const times = [];
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [768, 1024],
    [1024, 768],
    [820, 1180],
    [1180, 820],
    [360, 800],
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    const start = performance.now();
    await opponent.press("Enter");
    await dialog.waitFor();
    times.push(Math.round(performance.now() - start));
    const layout = await dialog.evaluate((el) => ({
      glass: getComputedStyle(el).backdropFilter,
      overflow: Math.max(
        document.documentElement.scrollWidth - innerWidth,
        el.scrollWidth - el.clientWidth,
      ),
    }));
    expect(layout.glass).toContain("blur(");
    expect(layout.overflow).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(opponent).toBeFocused();
  }
  console.log("EC03 open ms", times.join(","));
  await page.setViewportSize({ width: 1440, height: 900 });
  await opponent.tap();
  await page.mouse.move(7, 7);
  await page.mouse.down();
  await dialog.evaluate((el) =>
    el.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true })),
  );
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await page.mouse.down();
  await dialog.locator(".ec-teamrow").last().scrollIntoViewIfNeeded();
  await page.evaluate(() => new Promise(requestAnimationFrame));
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await page.getByLabel("Search teams").fill("100 Thieves");
  await page.mouse.move(7, 7);
  await page.mouse.down();
  await page.mouse.move(70, 70);
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await page.touchscreen.tap(7, 7);
  await expect(dialog).toHaveCount(0);
  await expect(opponent).toBeFocused();
  await opponent.click();
  await page.getByLabel("Search teams").fill("100 Thieves");
  await page.locator(".ec-teamrow").first().click();
  await page.locator("#filters").click();
  await dialog.getByText("Available Data and Analysis Features").click();
  const policy = page.getByRole("button", { name: /Sample policy/ });
  await policy.click();
  await expect(page.locator("dialog[open]")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(policy).toBeFocused();
  await expect(page.locator("dialog[open]")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.locator(".ec-history-row > button").first().click();
  const focus = page.locator("#focus");
  await focus.click();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(focus).toContainText("Agent Composition");
  await page.getByRole("button", { name: "Start Analysis" }).click();
  await expect(page.locator(".dash")).toContainText(/opponent/i);
  await expect(page.locator(".dash")).not.toContainText(/own team/i);
  const picker = page.locator(".ec-match-open");
  await picker.click();
  await expect(page.locator(".ec-score-list")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(picker).toBeFocused();
  const nextMap = page.getByRole("button", { name: "Next match or map" });
  const previousMap = page.getByRole("button", {
    name: "Previous match or map",
  });
  const anchor = await picker.getAttribute("aria-label");
  await expect(previousMap).toBeDisabled();
  await nextMap.click();
  expect((await picker.getAttribute("aria-label")) !== anchor).toBeTruthy();
  await previousMap.click();
  expect((await picker.getAttribute("aria-label")) === anchor).toBeTruthy();
  await page.locator("#history-button").click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#history-button")).toBeFocused();
  await expect(page.locator(".workflow")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(dialog.getByRole("button", { name: "Sign out" })).toBeVisible();
  await page.keyboard.press("Escape");
  const measured = [];
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [1024, 768],
    [844, 390],
    [820, 1180],
    [768, 1024],
    [390, 844],
    [360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    const geometry = await page.evaluate(() => {
      const rect = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect();
      const score = rect(".ec-score"),
        left = rect(".ec-corner"),
        right = rect(".ec-tools");
      const clear = (box: DOMRect) =>
        box.right <= score.left ||
        box.left >= score.right ||
        box.bottom <= score.top;
      return [
        Math.abs((score.left + score.right - innerWidth) / 2),
        clear(left) && clear(right),
        score.right <= innerWidth,
        score.left >= 0,
      ];
    });
    measured.push(geometry[0]);
    expect(geometry.slice(1)).toEqual([true, true, true]);
    expect(geometry[0]).toBeLessThanOrEqual(1);
  }
  console.log("EC03 center error px", measured.join(","));
  expect(resolves).toBe(1);
  expect(summaries).toBe(1);
  expect(errors).toEqual([]);
  await expect(page.getByText("Issue access code")).toHaveCount(0);
  await page.evaluate(() => (location.hash = "settings/jobs"));
  await expect(page).toHaveURL(/#settings\/jobs$/);
  await page.reload();
  await page.getByRole("button", { name: "Settings", exact: true }).waitFor();
  await context.clearCookies();
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
  await expect(page.getByLabel("Access code")).toBeVisible();
  await page.goBack();
  await expect(
    page.locator(".ec-score,.dash,.ec-replay,.ec-tools"),
  ).toHaveCount(0);
});

test("administrator read-only sections and access cancellation", async ({
  page,
  context,
  baseURL,
}) => {
  await context.route("**/*", (r) =>
    new URL(r.request().url()).origin === baseURL ? r.continue() : r.abort(),
  );
  await page.goto("/");
  await page.getByText("Administrator Login", { exact: true }).click();
  const input = page.getByLabel("Administrator password");
  await input.fill(process.env.COACH_ADMIN!);
  await input.press("Enter");
  const issue = page.getByRole("button", { name: "Issue access code" });
  await issue.click();
  await page.keyboard.press("Escape");
  await expect(issue).toBeFocused();
  for (const name of [
    "Resource budget",
    "Integrations",
    "AI Intelligence & Reports",
    "Participant access",
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.body.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("button", { name: "Sign out" }).press("Enter");
  await expect(page.locator(".management-body")).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel("Access code")).toBeVisible();
});

test("two team histories, independent dates, direct search and return", async ({
  page,
  context,
  baseURL,
}) => {
  await context.route("**/*", (r) =>
    new URL(r.request().url()).origin === baseURL ? r.continue() : r.abort(),
  );
  await page.goto("/#explorer");
  const access = page.getByLabel("Access code");
  await access.fill(process.env.COACH_SESSION!);
  await access.press("Enter");
  await chooseReference(page, "opponent", "Team Vitality");
  await chooseReference(page, "own", "LOUD");
  await page.locator(".ec-history-row > button").first().click();
  await page
    .locator(".ec-choices")
    .getByRole("button", { name: "Team Vitality", exact: true })
    .click();
  await page.locator(".ec-history-row > button").first().click();
  await page
    .locator(".ec-choices")
    .getByRole("button", { name: "LOUD", exact: true })
    .click();
  const matches = page.locator("#maps");
  await matches.click();
  const dialog = page.locator("dialog[open]");
  const from = dialog.getByLabel(/From/);
  await from.fill("2026-01-01");
  await dialog
    .getByRole("button", { name: "Team Vitality", exact: true })
    .click();
  await expect(from).toHaveValue("");
  await dialog.getByRole("button", { name: "LOUD", exact: true }).click();
  await expect(from).toHaveValue("2026-01-01");
  const direct = dialog.getByRole("switch");
  await direct.click();
  await expect(direct).toHaveAttribute("aria-checked", "true");
  const encounters = dialog.locator(".ec-history-row");
  await expect(encounters.first()).toBeVisible();
  for (const encounter of await encounters.all()) {
    await expect(encounter).toContainText("LOUD");
    await expect(encounter).toContainText("Team Vitality");
  }
  await dialog.getByLabel("Search matches").fill("missing match");
  await expect(dialog.getByText(/No direct encounters/)).toBeVisible();
  await direct.click();
  await expect(from).toHaveValue("2026-01-01");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Start Analysis" }).click();
  const switcher = page.getByRole("button", {
    name: "Switch to Team Vitality",
  });
  await expect(switcher).toBeVisible();
  await switcher.click();
  await expect(
    page.getByRole("button", { name: "Switch to LOUD" }),
  ).toBeVisible();
  await expect(page.locator(".dash")).toContainText("Own team");
  await expect(page.locator(".dash")).toContainText("Opponent");
  await page.evaluate(() => (location.hash = "team"));
  await expect(page).toHaveURL(/#analysis\/team$/);
  await page.goBack();
  await expect(page).toHaveURL(/#analysis\/overview$/);
  await page.goForward();
  await expect(page).toHaveURL(/#analysis\/team$/);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator(".ec-match-open").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(dialog).toBeVisible();
  expect(
    await dialog.evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape");
  await expect(page.locator(".ec-match-open")).toBeFocused();
});

test("historical playback, one rail and synchronized spatial inspector", async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(135000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  const stats = await deviceJourney(context, page, baseURL, 1);
  const replay = page.locator(".ec-replay");
  const at = (n: number) =>
    expect(replay).toHaveAttribute("data-index", String(n));
  const button = (name: string) =>
    replay.getByRole("button", { name, exact: true });
  const axis = replay.getByRole("button", { name: /^Chronological events/ });
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 2 });
  const metric = async () =>
    Object.fromEntries(
      (await cdp.send("Performance.getMetrics")).metrics.map((x) => [
        x.name,
        x.value,
      ]),
    );
  await expect(axis).toHaveCount(1);
  await at(0);
  const scroll = await replay.evaluate(async (el) => {
    const section = el.querySelector<HTMLElement>(".ec-pin")!;
    const rail = el.querySelector<HTMLElement>(".ec-timeline")!;
    const tick = () =>
      new Promise<void>((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => r())),
      );
    const range = parseFloat(section.style.getPropertyValue("--travel"));
    const start =
      scrollY +
      section.getBoundingClientRect().top -
      parseFloat(section.style.getPropertyValue("--top"));
    const out = [];
    for (const fraction of [0, 0.35, 0.8, 1, 1.35, 1, 0.8, 0.1, 0]) {
      window.scrollTo(0, start + range * fraction);
      await tick();
      out.push([
        Number(getComputedStyle(rail).opacity),
        Number(el.getAttribute("data-index")),
        Math.round(rail.getBoundingClientRect().bottom),
      ]);
    }
    return {
      range,
      out,
      top: section.style.getPropertyValue("--top"),
      fit: section.style.getPropertyValue("--fit"),
      box: section.querySelector(".ec-pinned")!.clientHeight,
      column: section.querySelector(".ec-columns")!.clientHeight,
    };
  });
  console.log("EC06 rail travel and reversal samples", JSON.stringify(scroll));
  expect(scroll.range).toBeGreaterThan(0);
  expect(scroll.out[3][2]).toBeLessThanOrEqual(1080);
  expect(scroll.out.every((x) => x[1] === 0)).toBeTruthy();
  expect(scroll.out.slice(2, 7).every((x) => x[0] === 1)).toBeTruthy();
  await replay.locator(".ec-timeline").scrollIntoViewIfNeeded();
  await expect(replay.getByRole("slider", { name: "Seek event" })).toHaveCount(
    1,
  );
  for (const name of [
    "Play",
    "First event",
    "Last event",
    "Next event",
    "Previous event",
  ])
    await expect(button(name)).toHaveCount(1);
  await expect(button("Pause")).toHaveCount(0);
  await expect(
    replay.getByRole("button", { name: /^Playback speed/ }),
  ).toHaveCount(1);
  for (const n of [1, 0, -1, 0]) {
    await axis.click();
    const options = page
      .getByRole("listbox", { name: "Chronological events" })
      .getByRole("option");
    const index = n < 0 ? (await options.count()) - 2 : n;
    await options.nth(index + 1).click();
    await at(index);
  }
  const seeks = await replay.evaluate(async (el) => {
    const times: number[] = [];
    for (let i = 0; i < 20; i++) {
      const start = performance.now();
      const next = i % 2 === 0;
      el.querySelector<HTMLButtonElement>(
        '[aria-label^="Chronological events"]',
      )!.click();
      await new Promise(requestAnimationFrame);
      el.querySelectorAll<HTMLElement>('[role="option"]')[next ? 2 : 1].click();
      await new Promise<void>((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => r())),
      );
      const tick = next ? "1" : "0";
      if (
        el.getAttribute("data-index") !== tick ||
        el.querySelector(".ec-plane")?.getAttribute("data-index") !== tick ||
        el.querySelector(".ec-inspector")?.getAttribute("data-index") !==
          tick ||
        el.querySelector(".ec-timeline")?.getAttribute("data-index") !== tick
      )
        return null;
      times.push(performance.now() - start);
    }
    return Math.round(times.sort((a, b) => a - b)[18]);
  });
  expect(seeks).not.toBeNull();
  console.log("EC06 cached seeks p95 ms", seeks);
  const cpu = await metric();
  const frames = page.evaluate(async () => {
    const durations: number[] = [];
    const states: number[] = [];
    let last = performance.now();
    for (let i = 0; i < 65; i++) {
      await new Promise(requestAnimationFrame);
      const now = performance.now();
      durations.push(now - last);
      last = now;
      const stage = document.querySelector(".ec-replay")!;
      const n = Number(stage.getAttribute("data-index"));
      if (
        stage.querySelector(".ec-inspector")?.getAttribute("data-index") !==
        String(n)
      )
        return null;
      states.push(n);
    }
    durations.sort((a, b) => a - b);
    return {
      median: Math.round(durations[32]),
      p95: Math.round(durations[61]),
      ticks: new Set(states).size,
    };
  });

  const measured = await frames;
  expect(measured?.ticks).toBe(1);
  expect(measured).not.toBeNull();
  const end = await metric();
  console.log(
    "EC06 paint interval ms, sampled ticks, main thread task ms and heap MiB",
    measured,
    Math.round((end.TaskDuration - cpu.TaskDuration) * 1000),
    Math.round(end.JSHeapUsedSize / 1048576),
  );
  expect(seeks!).toBeLessThanOrEqual(200);
  await at(0);
  // Post-C8 replaced the modal with direct controls.
  await expect(button("Map display")).toHaveCount(0);
  await button("Zoom in").click();
  await button("Zoom out").click();
  await button("Fit").press("Enter");
  await expect(button("Fit")).toBeFocused();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await at(0);
  const participant = replay.locator("[data-participant]").first();
  await participant.focus();
  await participant.click();
  await button("Close field detail").click();
  await button("Next elimination").click();
  await expect(replay).not.toHaveAttribute("data-index", "0");
  const selected = await replay.getAttribute("data-index");
  await button("Spatial").click();
  await button("Formation").click();
  await button("Historical Routes").click();
  const heatStarted = performance.now();
  await button("Heatmap").click();
  const panel = replay.locator(".ec-inspector");
  await expect(
    panel.getByRole("button", { name: /Heatmap metric/ }),
  ).toBeVisible();
  const cell = replay.locator(".sp-plot > canvas");
  await expect(cell).toBeVisible({ timeout: 15000 });
  console.log(
    "SP05 heatmap through first evidence ms",
    Math.round(performance.now() - heatStarted),
  );
  await cell.press("ArrowRight");
  await expect(
    replay.locator(".sp-value").getByText("View Replay"),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(cell).toBeFocused();
  await expect(panel.locator("tbody")).toHaveCount(0);
  await expect(panel.getByLabel(/Smoothing/)).toBeDisabled();
  await expect(replay.locator('[data-field="raw"]')).toBeVisible();
  await button("Compare teams").click();
  await expect(replay.locator('[data-field="raw"]')).toHaveCount(2);
  for (const [width, height] of [
    [1280, 720],
    [820, 1180],
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise(requestAnimationFrame));
    await expect(replay.locator(".ec-field-maps")).toBeVisible();
    await expect(panel).toBeVisible();
    expect(
      await page.evaluate(() => document.body.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1);
  }
  for (const metric of ["Deaths", "Ability casts"]) {
    const choice = panel.getByRole("button", { name: /^Heatmap metric/ });
    await choice.click();
    await page.getByRole("option", { name: metric, exact: true }).click();
    await expect(choice).toContainText(metric);
    await expect(replay).toHaveAttribute("data-index", selected!);
  }
  await panel.locator(".ec-field-options summary").click();
  await panel.getByRole("button", { name: /^Side ·/ }).click();
  await page.getByRole("option", { name: "attacker", exact: true }).click();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(panel.getByRole("button", { name: /^Side ·/ })).toBeFocused();
  await expect(panel.locator(".ec-field-options summary")).toContainText(
    "attacker",
  );
  await button("Replay").click();
  await expect(replay.locator(".spatial-board")).toBeVisible();
  await expect(replay).toHaveAttribute("data-index", selected!);
  await button("Next round").click();
  await at(0);
  await button("Previous round").click();
  await at(0);
  const workers = page.workers().length;
  for (let i = 0; i < 20; i++) {
    await page.locator(".ec-match-open").click();
    await page.keyboard.press("Escape");
  }
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(page.workers().length).toBe(workers);
  await page.evaluate(() => (location.hash = "settings/data"));
  const withdraw = page.getByRole("button", { name: "Withdraw consent" });
  await withdraw.click();
  await page.getByRole("button", { name: "Confirm withdrawal" }).click();
  await expect(page.locator(".ec-match-open")).toHaveCount(0);
  await expect.poll(() => page.workers().length).toBe(0);
  await page.goBack();
  await expect(page.locator(".ec-replay")).toHaveCount(0);
  console.log(
    "EC06 workers after 20 opens and withdrawal",
    workers,
    page.workers().length,
  );
  expect(stats.exceptions + stats.violations).toBe(0);
  expect(stats.events).toBe(1);
});

test("delayed selection preview preserves newer choices and manual navigation", async ({
  page,
  context,
  baseURL,
}) => {
  await context.route("**/*", (r) =>
    new URL(r.request().url()).origin === baseURL ? r.continue() : r.abort(),
  );
  await page.goto("/#explorer");
  const access = page.getByLabel("Access code");
  await access.fill(process.env.COACH_SESSION!);
  await access.press("Enter");
  await chooseReference(page, "opponent", "Team Vitality");
  await chooseReference(page, "own", "LOUD");
  const h = page.locator(".ec-history");
  const button = (name: string) => h.getByRole("button", { name, exact: true });
  await h.locator(".ec-history-row").first().waitFor();
  await button("1").click();
  await expect(button("Team Vitality")).toHaveAttribute("aria-pressed", "true");
  let release!: () => void;
  const wait = new Promise<void>((resolve) => (release = resolve));
  let held = false,
    returned = false;
  await page.route(
    "**/selection/preview",
    async (route) => {
      if (new URL(route.request().url()).origin !== baseURL)
        return route.abort();
      const response = await route.fetch({ maxRedirects: 0 });
      held = true;
      await wait;
      await route.fulfill({ response });
      returned = true;
    },
    { times: 1 },
  );
  await button("1").click();
  await expect.poll(() => held).toBe(true);
  await button("3").click();
  await expect(button("3 selected")).toBeVisible();
  await button("LOUD").click();
  await expect(
    page.getByRole("button", { name: "Start Analysis" }),
  ).toBeEnabled();
  release();
  await expect.poll(() => returned).toBe(true);
  await expect(button("LOUD")).toHaveAttribute("aria-pressed", "true");
  await expect(button("1 selected")).toBeVisible();
  await button("Team Vitality").click();
  await expect(button("3 selected")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Start Analysis" }),
  ).toBeEnabled();
});

test("mixed histories keep the private match on the device", async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(95000);
  const stats = await deviceJourney(context, page, baseURL, 1, true);
  expect(await stats.paired()).toBeTruthy();
  await page.getByRole("button", { name: "Switch to LOUD" }).click();
  await expect(page.locator(".ec-replay")).toHaveCount(0);
  await expect(page.locator(".dash")).toContainText("Own team");
  await expect(page.locator(".dash")).toContainText("LOUD");
  await page.getByRole("button", { name: /^Switch to / }).click();
  await expect(page.locator(".ec-replay")).toBeVisible();
  expect(await stats.paired()).toBeTruthy();
  await page.evaluate(() => (location.hash = "team"));
  await page.getByText("Source reports", { exact: true }).click();
  const compare = page.getByText(
    "Compare indexed maps and inspect round evidence",
  );
  await compare.click();
  await expect(
    page.getByRole("table", { name: "Device round evidence" }),
  ).toBeVisible();
  // SP-05 routes indexed comparisons to the shared analytical map.
  await page.getByRole("link", { name: "Open Heatmap" }).click();
  const filters = page.getByRole("complementary", { name: "Heatmap controls" });
  await expect(filters).toBeVisible();
  await expect(filters.getByLabel("Heatmap team")).toBeVisible();
  await expect(page.locator(".sp-scene .sp-ramp")).toBeVisible();
  await filters.getByRole("button", { name: "Compare teams" }).click();
  await expect(page.locator(".sp-scene canvas[role=application]")).toHaveCount(
    2,
  );
  await expect(page.locator(".sp-scene .sp-legend")).toHaveCount(2);
  expect(stats.violations + stats.exceptions).toBe(0);
  expect(stats.events).toBe(1);
});
test("direct analysis preserves both participants through briefing and return", async ({
  page,
  context,
  baseURL,
}) => {
  await context.route("**/*", (r) =>
    new URL(r.request().url()).origin === baseURL ? r.continue() : r.abort(),
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#explorer");
  const access = page.getByLabel("Access code");
  await access.fill(process.env.COACH_SESSION!);
  await access.press("Enter");
  await chooseReference(page, "opponent", "Team Vitality");
  await chooseReference(page, "own", "LOUD");
  await page.locator("#maps").click();
  const dialog = page.locator("dialog[open]");
  await dialog.getByRole("switch").click();
  await expect(dialog.locator(".ec-history-row").first()).toBeVisible();
  await dialog.locator(".ec-history-row > button").first().click();
  await dialog.getByText("Done", { exact: true }).click();
  await page.getByRole("button", { name: "Start Analysis" }).click();
  const picker = page.locator(".ec-match-open");
  await expect(picker).toHaveAccessibleName(/LOUD/);
  await expect(picker).toHaveAccessibleName(/Team Vitality/);
  await expect(page.locator(".dash")).toContainText("Opponent");
  await expect(page.locator(".dash")).toContainText("Own team");
  const anchor = await picker.getAttribute("aria-label");
  const plot = page.locator(".dash .plot svg");
  await expect(plot).toBeVisible();
  await expect(page.locator(".dash .charts tbody tr").first()).toBeVisible();
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() =>
        plot.evaluate((el) =>
          Math.abs(
            el.getBoundingClientRect().width -
              el.closest(".plot")!.getBoundingClientRect().width,
          ),
        ),
      )
      .toBeLessThanOrEqual(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
  }
  if (process.env.REVIEW_PUBLIC33 === "1") {
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.screenshot({
      path: "D:/ValorantIntelligenceData/cache/review33-public.png",
    });
  }
  await page.evaluate(() => (location.hash = "briefing"));
  await expect(page.locator("main")).toContainText(/Briefing/i);
  await page.goBack();
  await expect(picker).toHaveAttribute("aria-label", anchor!);
});
