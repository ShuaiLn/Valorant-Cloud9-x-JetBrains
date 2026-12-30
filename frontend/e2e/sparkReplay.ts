import { expect, type Page } from "@playwright/test";
import { deviceJourney } from "./deviceJourney";

export async function verifyReplay(
  page: Page,
  capture: (tag: string) => Promise<void>,
) {
  const viewport = page.viewportSize()!;
  const width = viewport.width;
  await page.emulateMedia({ colorScheme: width < 800 ? "dark" : "light" });
  const base = "https://127.0.0.1:5173";
  let generation = 0,
    discovery = 0;
  page.on("request", (r) => {
    if (/generate|explain|interpret|inference/.test(r.url())) generation++;
    if (r.url().endsWith("/vods/discover")) discovery++;
  });
  const stats = await deviceJourney(page.context(), page, base, 1);
  const replay = page.locator(".ec-replay"),
    timeline = replay.locator(".ec-timeline");
  const btn = (name: string) =>
    replay.getByRole("button", { name, exact: true });
  const index = () => replay.getAttribute("data-index");
  const manual = async () => {
    await expect(replay.locator(".ec-plane")).toHaveAttribute(
      "data-index",
      String(await index()),
    );
    await expect(timeline).toHaveAttribute("data-index", String(await index()));
    await expect(replay.locator(".ec-inspector")).toHaveAttribute(
      "data-index",
      String(await index()),
    );
  };
  const clean = async () => {
    await expect(
      page.getByText(/Camera & Layers|Position key|Video & Highlights/i),
    ).toHaveCount(0);
    await expect(
      replay.getByRole("button", {
        name: /^(Play|Pause|First event|Next event|Previous event|Last event)$/,
      }),
    ).toHaveCount((await timeline.count()) ? 5 : 0);
  };
  await expect(timeline).toBeVisible();
  const motion = await page.evaluate(() => ({
    windowsKit:
      navigator.platform === "Win32" &&
      "safari" in window &&
      CSS.supports("-webkit-backdrop-filter", "blur(1px)"),
    reduced: document.documentElement.dataset.reduce,
    system: matchMedia("(prefers-reduced-motion: reduce)").matches,
  }));
  expect(motion.reduced === "true").toBe(motion.windowsKit);
  await expect(replay).toHaveAttribute("data-index", "0");
  await clean();
  await expect(replay.getByRole("slider", { name: "Seek event" })).toHaveCount(
    1,
  );
  await expect(
    replay.getByRole("button", { name: /Replay round.*Round 1/ }),
  ).toBeVisible();
  const opt = async (label: RegExp, name: RegExp) => {
    await replay.getByRole("button", { name: label }).first().press("Enter");
    await page.getByRole("option", { name }).first().click();
  };
  const timeBounds = await replay
    .locator(".ec-marks small")
    .evaluateAll((els) =>
      els.map((el) => [el.scrollWidth, el.clientWidth, el.textContent]),
    );
  expect(timeBounds.length).toBeGreaterThan(0);
  for (const [w, c, t] of timeBounds) {
    expect(w).toBeLessThanOrEqual(Number(c) + 1);
    expect(t).toMatch(/^\d+:\d\d$/);
  }
  await timeline.scrollIntoViewIfNeeded();
  await capture("VR-10");
  const cluster = replay.locator(".ec-marks button:has(b)").last();
  await cluster.press("Enter");
  const dialog = page.getByRole("dialog");
  const choices = dialog.locator("button[data-tick]");
  expect(await choices.count()).toBeGreaterThan(1);
  const choice = choices.first();
  const selected = Number(await choice.getAttribute("data-tick"));
  await choice.press("Enter");
  await expect(replay).toHaveAttribute("data-index", String(selected));
  await expect(
    dialog.getByRole("button", { name: "Show in replay" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await manual();
  await opt(/^Filter highlights/, /^Elimination/);
  await opt(/^Chronological events/, /^\d+:\d\d/);
  await expect(replay.locator(".ec-trade")).toBeVisible();
  await btn("Inspect death").press("Enter");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  let response = null;
  let rounds = 1;
  for (; rounds <= 6; rounds++) {
    if (rounds > 1) {
      await btn("Next round").press("Enter");
      await expect(
        replay.getByRole("button", {
          name: new RegExp("Replay round.*Round " + rounds + "$"),
        }),
      ).toBeVisible();
      if (!(await btn("Next elimination").count())) continue;
      await btn("Next elimination").press("Enter");
    }
    for (let n = 0; n < 10; n++) {
      await expect(
        replay.getByLabel("Kill evidence", { exact: true }),
      ).toBeVisible();
      const death = await index();
      const act = replay.getByRole("button", { name: /^View response/ });
      if (await act.count()) {
        await act.press("Enter");
        await expect(replay).not.toHaveAttribute("data-index", death!);
        response = [death, await index()];
        await btn("Return to death").press("Enter");
        await expect(replay).toHaveAttribute("data-index", death!);
        break;
      }
      if (!(await btn("Next elimination").isEnabled())) break;
      await btn("Next elimination").press("Enter");
      await expect(replay).not.toHaveAttribute("data-index", death!);
    }
    if (response) break;
  }
  expect(response).not.toBeNull();
  const anchor = await index();
  await page.waitForTimeout(420);
  await page.setViewportSize({
    width: width === 360 ? 844 : 768,
    height: width === 360 ? 390 : 1024,
  });
  await expect(replay).toHaveAttribute("data-index", anchor!);
  await manual();
  await page.setViewportSize(viewport);
  await btn("Next round").press("Enter");
  await expect(replay).toHaveAttribute("data-index", "0");
  await expect(replay.locator(".ec-trade")).toHaveCount(0);
  await btn("Previous round").press("Enter");
  if (rounds !== 1) await opt(/^Replay round/, /^Round 1$/);
  await expect(
    replay.getByRole("button", { name: /Replay round.*Round 1/ }),
  ).toBeVisible();
  await replay
    .getByRole("button", { name: /^Chronological events/ })
    .press("Enter");
  await page
    .getByRole("listbox", { name: "Chronological events" })
    .getByRole("option")
    .nth(2)
    .click();
  await expect(replay).toHaveAttribute("data-index", "1");
  const board = replay.locator(".ec-plane .spatial-board"),
    svg = board.locator(":scope > svg");
  await expect(svg).toBeVisible();
  await expect(board.locator(".board-legend strong")).toHaveCount(2);
  await expect(board.getByText("Players", { exact: true })).toBeVisible();
  await expect(board.getByRole("link", { name: "Limitations" })).toBeVisible();
  await expect(board.getByRole("button", { name: /^Trails/ })).toBeVisible();
  const tools = board.locator(".ec-observation-tools");
  await tools.scrollIntoViewIfNeeded();
  await capture("VR-11");
  const depth = btn("Toggle map depth");
  let switched = false;
  if ((await depth.count()) && (await depth.isEnabled())) {
    const prev = await depth.getAttribute("aria-pressed");
    await depth.press("Enter");
    await expect(depth).not.toHaveAttribute("aria-pressed", prev!);
    await depth.press("Enter");
    switched = true;
  }
  await btn("Zoom in").press("Enter");
  await btn("Zoom in").press("Enter");
  await svg.press("ArrowRight");
  await svg.scrollIntoViewIfNeeded();
  await capture("VR-13");
  const outside = await board.locator(".ec-map-note").allTextContents();
  expect(outside.join(" ")).toContain("Fit");
  await btn("Fit").press("Enter");
  await expect(board.locator(".player-badge")).toHaveCount(10);
  await expect(board.getByText("1×", { exact: true })).toBeVisible();
  await opt(/^Trails/, /^5 s/);
  if (await replay.getByRole("button", { name: /^Positions ·/ }).count()) {
    await opt(/^Positions ·/, /Exact alive only/);
    await opt(/^Positions ·/, /Reported XY/);
  }
  await svg.focus();
  await board.scrollIntoViewIfNeeded();
  await capture("VR-14");
  await btn("Fullscreen").click();
  await expect(btn("Exit fullscreen")).toBeVisible();
  await btn("Exit fullscreen").click();
  await expect(btn("Fullscreen")).toBeVisible();
  await manual();
  const frame = async () =>
    page.evaluate(async () => {
      // The committed event cannot change even during responsive badge layout.
      for (let i = 0; i < 3; i++) {
        if (
          document.querySelector(".ec-replay")?.getAttribute("data-index") !==
          "1"
        )
          throw Error("Lost frame during detour");
        await new Promise(requestAnimationFrame);
      }
      const el = document.querySelector(".ec-replay")!;
      return [
        el.getAttribute("data-index"),
        el.querySelector("output[aria-label]")?.textContent,
        el.querySelector(".board-legend")?.textContent,
        el.querySelector(".ec-observation-tools")?.textContent,
        Array.from(el.querySelectorAll(".player-badge"), (n) =>
          n.getAttribute("transform"),
        ),
      ];
    });
  const before = await frame();
  await btn("What-If").press("Enter");
  await expect(replay).toHaveAttribute("data-editing", "true");
  await clean();
  const delay = replay.getByLabel("Delay", { exact: true });
  await delay.fill("175");
  await expect(delay).toHaveValue("175");
  await btn("Exit What-If").press("Enter");
  await expect(btn("What-If")).toBeFocused();
  expect(await frame()).toEqual(before);
  await page.route(base + "/api/v1/matches/vct-378829/vods/discover", (r) => {
    expect(r.request().method()).toBe("POST");
    expect(r.request().postDataJSON()).toEqual({});
    return r.continue();
  });
  await page.route("https://www.youtube.com/**", (r) => r.abort());
  await btn("YouTube").press("Enter");
  await expect(dialog.getByText(/No authorized recording/)).toBeVisible();
  expect(discovery).toBe(0);
  await opt(/^Recording for/, /Public final/);
  const playlist = dialog.getByRole("navigation", {
    name: "Broadcast playlist",
  });
  await expect(playlist.getByRole("button")).toHaveCount(6);
  await expect(dialog.getByText(/Embedded playback unavailable/)).toBeVisible();
  await expect(
    dialog.getByRole("link", { name: /Watch Full broadcast/ }),
  ).toBeVisible();
  if (!(await btn("Seek to chapter").isVisible()))
    await dialog.getByText("Browse highlights", { exact: true }).click();
  await expect(btn("Seek to chapter")).toBeDisabled();
  await btn("Add to highlights").click();
  await playlist.getByRole("button").last().click();
  await expect(dialog.getByRole("link", { name: /Watch Map 5/ })).toBeVisible();
  await dialog.getByRole("button", { name: /^Browse saved highlight/ }).click();
  await expect(btn("Remove from highlights")).toBeVisible();
  expect(discovery).toBe(2);
  await expect(dialog.getByText(/Embedded playback unavailable/)).toBeVisible();
  const player = dialog.locator(".frame");
  const sizes = [];
  for (const w of [
    width,
    ...(width === 1440 ? [1920, 1366, 1280, 1024, 768, 390, 640] : [844]),
  ]) {
    await page.setViewportSize({
      width: w,
      height: w === 844 ? 390 : w === 640 ? 360 : viewport.height,
    });
    await page.waitForTimeout(70);
    const geometry = await player.evaluate((el) => {
      const r = el.getBoundingClientRect(),
        p = el.closest(".ec-footage")!.getBoundingClientRect();
      return [
        r.width,
        r.height,
        p.width,
        r.x + r.width / 2 - p.x - p.width / 2,
        document.documentElement.scrollWidth - innerWidth,
      ];
    });
    sizes.push(geometry);
    const [x, y, c, d, o] = geometry;
    expect(Math.abs(x - Math.min(c, 1200))).toBeLessThan(1);
    expect(Math.abs(y - (x * 9) / 16)).toBeLessThan(1);
    expect(Math.abs(d)).toBeLessThan(1);
    expect(o).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize(viewport);
  await player.scrollIntoViewIfNeeded();
  await capture("VR-12");
  await opt(/^Recording for/, /Private match/);
  await expect(playlist).toHaveCount(0);
  await btn("Return to analytics").press("Enter");
  await expect(btn("YouTube")).toBeFocused();
  expect(await frame()).toEqual(before);
  for (const mode of ["Spatial", "Heatmap", "Replay"]) {
    await btn(mode).press("Enter");
    await clean();
    await expect(replay).toHaveAttribute("data-index", "1");
  }
  await manual();
  expect(stats.exceptions + stats.violations + generation).toBe(0);
  expect(stats.events).toBe(1);
  return {
    response,
    rounds,
    selected,
    anchor,
    motion,
    timeBounds,
    switched,
    outside,
    before,
    sizes,
    discovery,
    generation,
  };
}

// Measure first visible feedback separately from the confirmed cached frame.
// Selection-to-ready includes the real, fixture-backed cold load.
export async function verifyPace(page: Page) {
  const start = Date.now();
  const stats = await deviceJourney(
    page.context(),
    page,
    "https://127.0.0.1:5173",
    1,
  );
  const replay = page.locator(".ec-replay");
  await expect(replay.locator(".ec-timeline")).toBeVisible();
  const cold = Date.now() - start;
  await replay.locator(".ec-timeline").scrollIntoViewIfNeeded();
  await expect(
    page.locator(".ec-findings[aria-label]:visible .ec-finding-link").first(),
  ).toBeVisible();
  await expect(page.locator(".ec-grid-progress")).toBeHidden();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const samples = await replay.evaluate(async (el) => {
    const paint = () => new Promise<number>((r) => requestAnimationFrame(r));
    const frames: number[] = [],
      respond: number[] = [],
      seek: number[] = [];
    const trigger = () =>
      el.querySelector<HTMLButtonElement>(
        '[aria-label^="Chronological events"]',
      )!;
    const coherent = (n: string) =>
      [
        el,
        ...[".ec-plane", ".ec-inspector", ".ec-timeline"].map((s) =>
          el.querySelector(s),
        ),
      ].every((e) => e?.getAttribute("data-index") === n);
    let prior = await paint();
    for (let i = 0; i < 120; i++) {
      const now = await paint();
      frames.push(now - prior);
      prior = now;
      if (!coherent("0")) throw Error("Manual frame advanced");
    }
    for (let i = 0; i < 21; i++) {
      const index = (i + 1) % 2;
      await paint();
      const tap = performance.now();
      trigger().click();
      await paint();
      const option = el.querySelectorAll<HTMLElement>(
        '[role="listbox"] [role="option"]',
      )[index + 1];
      if (!option || option.getBoundingClientRect().height <= 0)
        throw Error("Missing feedback");
      respond.push(performance.now() - tap);
      const choose = performance.now();
      option.click();
      await paint();
      if (!coherent(String(index))) throw Error("Incoherent cached seek");
      seek.push(performance.now() - choose);
    }
    return { frames, respond, seek, cores: navigator.hardwareConcurrency };
  });
  expect(stats.exceptions + stats.violations).toBe(0);
  expect(stats.events).toBe(1);
  return { cold, ...samples };
}
