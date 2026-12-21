import { expect, test, type Page } from "@playwright/test";

test.skip(!process.env.INTEGRATION_SESSION, "Temporary local session required");
test("immutable samples across pages, close and resume, replay and access boundaries", async ({
  context,
  baseURL,
}) => {
  test.setTimeout(210_000);
  const protection = process.env.MATCH_PREVIEW_PROTECTION;
  if (protection) {
    expect(baseURL).toBe("https://match-room-0d-vswghpcn-ning17.vercel.app");
    const init = await context.request.get(baseURL!, {
      maxRedirects: 0,
      headers: {
        "x-vercel-protection-bypass": protection,
        "x-vercel-set-bypass-cookie": "true",
      },
    });
    expect(init.status()).toBe(307);
    const cookies = await context.cookies();
    expect(cookies.length).toBeGreaterThan(0);
    expect(
      cookies.every(
        (c) =>
          c.secure && c.httpOnly && c.domain === new URL(baseURL!).hostname,
      ),
    ).toBe(true);
  } else expect(baseURL).toBe("http://127.0.0.1:5173");
  const errors: string[] = [];
  const calls: string[] = [];
  await context.route("**/*", (r) => {
    const { origin, pathname } = new URL(r.request().url());
    if (
      r.request().url() === "https://valorant-api.com/v1/version" &&
      r.request().method() === "GET"
    ) {
      const headers = r.request().headers();
      if (headers.referer || headers.cookie || headers.authorization)
        errors.push("catalog headers");
      return r.abort();
    }
    if (
      origin !== baseURL ||
      /generate|interpretations|ai\/test|internal\/sync\//.test(pathname)
    ) {
      errors.push(
        origin === baseURL
          ? "disabled operation"
          : new URL(r.request().url()).hostname,
      );
      return r.abort();
    }
    if (pathname.startsWith("/api/")) calls.push(pathname);
    return r.continue();
  });
  context.on("page", (p) => p.on("pageerror", () => errors.push("script")));
  let page = await context.newPage();
  await page.goto("/");
  const code = page.getByLabel("Access code");
  await code.fill(process.env.INTEGRATION_SESSION!);
  await code.press("Enter");
  await page.getByText("Continue with summaries").press("Enter");
  const go = async (name: string) => {
    await page
      .getByRole("button", {
        name: ["data", "analysis"].includes(name)
          ? "Settings"
          : "Workspace outline",
        exact: true,
      })
      .press("Enter");
    await page.locator('dialog[open] a[href="#' + name + '"]').press("Enter");
    await expect(page.locator(".page-title h1")).toBeFocused();
    await expect(page.locator(".page-title")).not.toContainText(
      "Page unavailable",
    );
  };
  const check = async (p: Page) => {
    const picker = p.locator(".ec-bar .appearance select");
    for (const [width, theme] of [
      [360, "light"],
      [1366, "dark"],
    ] as const) {
      await p.setViewportSize({ width, height: 850 });
      await picker.focus();
      await picker.selectOption(theme);
      await expect(p.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(picker).toBeFocused();
      await expect
        .poll(() =>
          p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        )
        .toBeLessThanOrEqual(1);
      expect(await p.evaluate(() => ({ ...localStorage }))).toEqual({
        appearance: theme,
      });
    }
  };
  await go("explorer");
  const resolution = page.waitForResponse((r) =>
    r.url().endsWith("/scopes/resolve"),
  );
  await page.getByText("Compare latest five").press("Enter");
  const originalId = (await (await resolution).json()).id;
  const scope = () => page.locator(".scopebar");
  await expect(scope()).toContainText("3/5");
  await expect(scope()).toContainText("5/5");
  const frozen = await scope().locator("details p").first().textContent();
  await go("overview");
  const wins = page.getByRole("region", { name: "Win rates", exact: true });
  await expect(wins).toContainText("LOUD");
  const raw = await wins.innerText();
  const mark = calls.length;
  await check(page);
  expect(await wins.innerText()).toEqual(raw);
  expect(
    calls.slice(mark).filter((p) => /analysis\/|scopes\/|\/jobs$/.test(p)),
  ).toEqual([]);
  for (const name of [
    "team",
    "data",
    "player",
    "economy",
    "agents",
    "opponent",
    "vod",
    "lab",
    "reports",
    "tactical",
  ]) {
    await go(name);
    await expect(scope().locator("details p").first()).toHaveText(frozen!);
    await check(page);
  }
  for (const name of ["heatmaps", "utility-analysis", "operator-profiler"]) {
    await go("tactical/" + name);
    await check(page);
  }
  await go("analysis");
  const ack = page.waitForResponse(
    (r) => r.url().endsWith("/jobs") && r.status() === 202,
  );
  const start = Date.now();
  await page.getByText("Run Advanced Analysis").press("Enter");
  const accepted = await ack;
  console.log("Acknowledgment ms", Date.now() - start);
  expect(accepted.request().postDataJSON().scope_id === originalId).toBe(true);
  const id = (await accepted.json()).id;
  await page.close();
  page = await context.newPage();
  await page.goto("/#analysis");
  await page.getByText("Continue with summaries").press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByLabel("Analysis history")).toHaveValue(id);
  await expect(page.locator(".activity strong[aria-live]")).toContainText(
    /Partially completed/i,
  );
  const restored = page.waitForResponse((r) =>
    r.url().endsWith("/scopes/" + originalId),
  );
  await page.getByText("Restore job selection").press("Enter");
  expect((await (await restored).json()).id === originalId).toBe(true);
  await expect(scope().locator("details p").first()).toHaveText(frozen!);
  if (protection) {
    await go("match");
    for (const name of [
      "match-replay",
      "major-events",
      "kill-moments",
      "death-analysis",
    ]) {
      await go("match/" + name);
      await expect(
        page.getByRole("region", { name: "Telemetry quality" }),
      ).toContainText("VCT Reference");
      await expect(
        page.getByRole("region", { name: "Replay participants" }),
      ).toHaveCount(0);
      await check(page);
    }
    expect(errors).toEqual([]);
    return;
  }
  await go("explorer");
  await page.locator(".ec-target.own").click();
  await page.getByText("Clear Own Team").click();
  await page.locator(".ec-target.opponent").click();
  await page.getByLabel("Search teams").fill("Cloud9");
  await page
    .locator(".ec-teamrow")
    .filter({ hasText: /^CCloud9GRID Starter/ })
    .click();
  await page.locator("#maps").click();
  await page.getByRole("button", { name: "1", exact: true }).click();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.getByText("Start Analysis", { exact: true }).click();
  await expect(scope()).toContainText("1/1");
  await expect(scope()).not.toContainText("3/5");
  await go("match");
  const firstPage = page.waitForResponse(
    (r) => r.url().includes("/replay/windows?") && r.ok(),
  );
  await go("match/match-replay");
  const viewer = page.getByRole("region", { name: "Historical replay" });
  const lanes = viewer.getByRole("region", { name: "Replay participants" });
  await expect(lanes.locator("tbody tr")).toHaveCount(10);
  const clock = viewer.locator('input[type="range"]').first();
  await expect(clock).toHaveValue("0");
  await expect(viewer.getByText(/^Paused/).first()).toBeVisible();
  await viewer.getByLabel("Kill moment").selectOption({ index: 1 });
  await expect(
    viewer.getByRole("region", { name: "Kill evidence" }),
  ).toBeVisible();
  await expect(
    viewer.getByRole("region", { name: /Death/ }).first(),
  ).toBeVisible();
  // Measure an actual pointer event to the next rendered tooltip locally.
  for (const mode of ["light", "dark"]) {
    await page.locator(".ec-bar .appearance select").selectOption(mode);
    const samples: number[] = [];
    const before = calls.length;
    for (let index = 0; index < 10; index++) {
      const target = lanes.locator("button[data-participant]").nth(index);
      await page.mouse.move(0, 0);
      await target.evaluate((el) =>
        el.addEventListener(
          "pointerenter",
          () => {
            el.setAttribute("data-start", String(performance.now()));
            const untilVisible = () => {
              if (
                el.getAttribute("aria-describedby") === "moment-tip" &&
                document.getElementById("moment-tip")?.getClientRects().length
              )
                el.setAttribute(
                  "data-elapsed",
                  String(
                    performance.now() - Number(el.getAttribute("data-start")),
                  ),
                );
              else requestAnimationFrame(untilVisible);
            };
            requestAnimationFrame(untilVisible);
          },
          { once: true },
        ),
      );
      await target.hover();
      await expect(target).toHaveAttribute("data-elapsed", /.+/);
      samples.push(Number(await target.getAttribute("data-elapsed")));
      await target.evaluate((el) => el.removeAttribute("data-elapsed"));
    }
    console.log(
      "Hover",
      mode,
      "10 lanes worst ms",
      Math.max(...samples).toFixed(2),
    );
    expect(
      calls.slice(before).filter((p) => !p.endsWith("/jobs/updates")),
    ).toEqual([]);
    expect(Math.max(...samples)).toBeLessThan(100);
  }
  const pausedIndex = await clock.inputValue();
  await go("overview");
  await page.goBack();
  await expect(lanes.locator("tbody tr")).toHaveCount(10);
  await expect(clock).toHaveValue(pausedIndex);
  await expect(viewer.getByText(/^Paused/).first()).toBeVisible();
  const reads = calls.filter((p) => p.includes("replay/windows")).length;
  await check(page);
  expect(calls.filter((p) => p.includes("replay/windows")).length).toBe(reads);
  for (const name of ["major-events", "kill-moments", "death-analysis"]) {
    await go("match/" + name);
    await expect(lanes.locator("tbody tr")).toHaveCount(10);
    await check(page);
  }
  await go("match/match-replay");
  const patterns = viewer.getByText("Review death patterns", { exact: true });
  await expect(patterns).toBeVisible({ timeout: 8000 });
  await patterns.click();
  const group = viewer
    .getByRole("region", { name: "Recurring death patterns" })
    .locator("details")
    .first();
  await group.locator("summary").click();
  const link = group.locator("li button").first();
  await link.press("Enter");
  const modal = page.getByRole("dialog", { name: "Recorded moment" });
  await expect(modal).toBeVisible({ timeout: 5000 });
  await expect(clock).toHaveValue(pausedIndex);
  await modal.getByText("Open replay").click();
  const back = page.getByText("Return to Interactive Replay", { exact: true });
  await expect(back).toBeVisible({ timeout: 5000 });
  await expect(clock).toBeVisible({ timeout: 5000 });
  await back.click();
  await expect(link).toBeFocused({ timeout: 7000 });
  await expect(clock).toHaveValue(pausedIndex);
  console.log("EC06 local nested return passed");
  await verifyPublisherTransitions(page, go, await (await firstPage).json());
  expect(errors).toEqual([]);
});

// Publisher metadata and transport are controlled. The anchor is a permitted
// local response. No provider request, private identifier or offset leaves the test.
async function verifyPublisherTransitions(
  page: Page,
  go: (path: string) => Promise<void>,
  sample: import("../src/echocore/replay/model").Page,
) {
  const videoId = "00000000000",
    sourceRevision = sample.sourceVersions[1];
  const anchor = (i: number) => ({
    seriesId: sample.matchId,
    mapInstanceId: sample.mapId,
    round: sample.roundId,
    sourceRevision,
    eventId: sample.events[i].eventId,
    tickNs: sample.events[i].tickNs,
    ordinal: sample.events[i].ordinal,
  });
  const segment = {
    origin: anchor(0),
    startMs: 12000,
    endMs: 16000,
    mappingRevision: "control",
  };
  const meta = { map: "Test", round: sample.roundId, sourceRevision, videoId };
  const chapters = [
    { ...meta, seconds: 30, highlightId: "unknown" },
    {
      ...meta,
      seconds: 12,
      publisherMs: 12000,
      highlightId: "chapter",
      anchor: anchor(0),
      segment,
    },
    {
      ...meta,
      seconds: 17,
      publisherMs: 17000,
      highlightId: "break",
      kill: "test",
      anchor: anchor(1),
      segment,
    },
  ];
  await page.route("**/vods/discover", (route) =>
    route.fulfill({
      json: {
        status: "Controlled playback",
        index: "Partial",
        message: "Publisher test",
        videos: [
          {
            id: videoId,
            map: "Test",
            number: 1,
            embed: true,
            mappingRevision: "control",
            chapters,
          },
          {
            id: "11111111111",
            map: "Other",
            number: 2,
            embed: false,
            chapters: [],
          },
        ],
      },
    }),
  );
  await page.route("https://www.youtube.com/embed/**", (route) =>
    route.abort(),
  );
  await page.route("https://www.youtube.com/iframe_api", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: "window.seeks=0;window.YT={Player:class{constructor(el,opts){this.events=opts.events;this.events.onReady()}destroy(){}seekTo(n){window.seeks++;if(n===30)this.events.onError()}}};window.onYouTubeIframeAPIReady();",
    }),
  );
  const viewer = page.locator(".ec-replay");
  const axis = viewer.getByLabel("Seek event");
  await axis.press("Home");
  await axis.press("ArrowRight");
  await expect(axis).toHaveValue("1", { timeout: 5000 });
  const initial = await axis.inputValue();
  await expect(viewer.getByText("Video", { exact: true })).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 720 });
  await go("vod");
  await expect(page.getByText("Player ready")).toBeVisible({ timeout: 5000 });
  await page.locator(".ec-footage-list summary").click();
  await page.getByLabel("Highlight kind").selectOption("Kill");
  await expect(page.locator(".ec-highlights a")).toHaveCount(1);
  await page.getByRole("button", { name: /Map 2/ }).click();
  await expect(page.getByText(/Embedding disabled/)).toBeVisible();
  await go("match/match-replay");
  const trigger = viewer.getByText("Video", { exact: true });
  await expect(trigger).toBeVisible({ timeout: 8000 });
  const launch = async () => {
    await trigger.press("Enter");
    await expect(page.getByText("Player ready")).toBeVisible({ timeout: 5000 });
    await expect(axis).toHaveCount(0);
    await viewer.locator("summary").first().click();
  };
  const step = viewer.getByText("Next highlight");
  await launch();
  await step.click();
  await expect(viewer.getByText("Inspect linked event")).toBeVisible({
    timeout: 4000,
  });
  await step.click();
  await expect(viewer.getByText(/No verified event link/)).toBeVisible({
    timeout: 4000,
  });
  await viewer.getByText("Return to original").click();
  await expect(axis).toHaveValue(initial);
  await expect(trigger).toBeFocused();
  await launch();
  await step.click();
  await viewer.getByText("Return to replay").click();
  await expect(axis).toHaveValue("0");
  await launch();
  await step.click();
  await step.click();
  await step.click();
  await expect(axis).toHaveValue("0", { timeout: 4000 });
  expect(await page.evaluate(() => Reflect.get(window, "seeks"))).toBe(6);
  console.log("EC06 publisher controls passed");
}
