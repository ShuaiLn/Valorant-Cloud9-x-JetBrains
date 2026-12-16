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
  const go = async (name: string) => {
    const selector = name.includes("/") ? ".topics" : "#areas";
    await page.locator(selector + ' a[href="#' + name + '"]').press("Enter");
    await expect(page.locator(".page-title h1")).toBeFocused();
    await expect(page.locator(".page-title")).not.toContainText(
      "Page unavailable",
    );
  };
  const check = async (p: Page) => {
    const picker = p.locator(".brand select");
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
  await page.getByText("Compare latest five").press("Enter");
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
  expect(frozen).toContain(accepted.request().postDataJSON().scope_id);
  const id = (await accepted.json()).id;
  await page.close();
  page = await context.newPage();
  await page.goto("/#analysis");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByLabel("Analysis history")).toHaveValue(id);
  await expect(page.locator(".activity strong[aria-live]")).toContainText(
    /Partially completed/i,
  );
  await page.getByText("Restore job selection").press("Enter");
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
  await page
    .getByRole("combobox", { name: "Own team", exact: true })
    .selectOption({ label: "Cloud9 · GRID Starter" });
  await page.getByLabel("Series per team").selectOption("1");
  await page.getByText("Apply selection").press("Enter");
  await expect(scope()).toContainText("1/1");
  await expect(scope()).not.toContainText("3/5");
  await go("match");
  await go("match/match-replay");
  const viewer = page.getByRole("region", { name: "Historical replay" });
  const lanes = viewer.getByRole("region", { name: "Replay participants" });
  await expect(lanes.locator("tbody tr")).toHaveCount(10);
  await viewer.getByLabel("Kill moment").selectOption({ index: 1 });
  await expect(
    viewer.getByRole("region", { name: "Kill evidence" }),
  ).toBeVisible();
  await expect(
    viewer.getByRole("region", { name: /Death/ }).first(),
  ).toBeVisible();
  // Measure an actual pointer event to the next rendered tooltip locally.
  for (const mode of ["light", "dark"]) {
    await page.locator(".brand select").selectOption(mode);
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
  const reads = calls.filter((p) => p.includes("replay/windows")).length;
  await check(page);
  expect(calls.filter((p) => p.includes("replay/windows")).length).toBe(reads);
  for (const name of ["major-events", "kill-moments", "death-analysis"]) {
    await go("match/" + name);
    await expect(lanes.locator("tbody tr")).toHaveCount(10);
    await check(page);
  }
  expect(errors).toEqual([]);
});
