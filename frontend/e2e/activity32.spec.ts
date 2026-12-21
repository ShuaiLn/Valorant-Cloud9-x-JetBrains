import { test, expect } from "@playwright/test";
import { join } from "node:path";
import { writeFileSync } from "node:fs";
const out = process.env.ACTIVITY_RESULTS!;
const capture = process.env.ACTIVITY_CAPTURE === "1";
test.skip(!out, "Loopback only");
test.use({ hasTouch: true });
test("reopen committed work, compare readers, cancel, deny stale evidence and return", async ({
  context,
  page,
  baseURL,
}) => {
  test.setTimeout(180000);
  expect(baseURL).toBe("http://127.0.0.1:5173");
  const calls: string[] = [];
  const errors: string[] = [];
  await context.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (url.origin !== baseURL) return r.abort();
    if (url.pathname.includes("/jobs"))
      calls.push(r.request().method() + " " + url.pathname);
    return r.continue();
  });
  page.on("pageerror", () => errors.push("script"));
  await page.goto("/");
  await page.getByLabel("Access code").fill(process.env.INTEGRATION_SESSION!);
  await page.getByLabel("Access code").press("Enter");
  await page.getByText("Continue with summaries").press("Enter");
  await page.getByText("Compare latest five").press("Enter");
  await expect(page.locator(".scopebar")).toContainText("3/5");
  await page.evaluate(() => (location.hash = "analysis"));
  await page.setViewportSize({ width: 1280, height: 720 });
  if (capture)
    await page.screenshot({
      path: join(out, "initial.png"),
      maskColor: "#666c79",
      animations: "disabled",
      mask: [page.locator(".scopebar,code,.ec-bar strong")],
    });
  const submitted = page.waitForResponse(
    (r) => r.url().endsWith("/jobs") && r.status() === 202,
  );
  await page.getByText("Run Advanced Analysis").click();
  const job = await (await submitted).json();
  await page.reload();
  await page.getByText("Continue with summaries").press("Enter");
  const status = page.locator(".ec-progress strong");
  await expect(status).toContainText(/Partially completed/i, {
    timeout: 65000,
  });
  const url = "/api/v1/jobs/" + job.id;
  const legacy = await (await context.request.get(url)).json();
  expect(legacy.revision).toBeUndefined();
  const feed = await (await context.request.get("/api/v1/jobs/updates")).json();
  const revision = feed.jobs.find((j: any) => j.id === job.id).revision;
  const fresh = await context.request.get(url + "?revision=" + revision);
  expect(fresh.status()).toBe(200);
  expect((await fresh.json()).matches).toEqual(legacy.matches);
  expect(
    (await context.request.get(url + "?revision=" + (revision + 1))).status(),
  ).toBe(409);
  const other = await context.browser()!.newContext({ baseURL });
  expect(
    (
      await other.request.post("/api/v1/auth/access-code", {
        data: { code: process.env.COACH_SESSION },
        headers: { origin: baseURL! },
      })
    ).ok(),
  ).toBe(true);
  expect((await other.request.get(url)).status()).toBe(404);
  await other.close();
  console.log("EC04 committed", legacy.completed);
  // Deliver a valid scope only after the initiating view was left.
  const scopeRoute = "**/scopes/" + legacy.scope_id;
  let unblock!: () => void;
  const pending = new Promise<void>((resolve) => (unblock = resolve));
  await page.route(
    scopeRoute,
    async (r) => {
      const response = await r.fetch();
      await pending;
      await r.fulfill({ response }).catch(() => {});
    },
    { times: 1 },
  );
  const restore = page.getByText("Restore job selection");
  const requested = page.waitForRequest(scopeRoute);
  await restore.click();
  await requested;
  await page.evaluate(() => (location.hash = "settings"));
  await expect(page.locator(".page-title h1")).toHaveText("Appearance");
  unblock();
  await page.goBack();
  await expect(restore).toBeVisible({ timeout: 4000 });
  await expect(page.locator(".scopebar")).toHaveCount(0);
  await restore.click();
  await expect(page.locator(".scopebar")).toContainText("3/5", {
    timeout: 5000,
  });
  const open = page.getByRole("button", { name: "Inspect evidence" }).first();
  const dialog = page.locator("dialog[open]");
  const route = "**/jobs/" + job.id + "?revision=*";
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(
    route,
    async (r) => {
      await held;
      await r.continue().catch(() => {});
    },
    { times: 1 },
  );
  await open.click();
  await page.getByText("Cancel read").click();
  release();
  await expect(dialog).toHaveCount(0);
  await page.route(route, (r) => r.fulfill({ status: 409 }), { times: 1 });
  await open.click();
  await expect(page.getByText(/This result has changed/)).toBeVisible();
  await page.route(route, (r) => r.fulfill({ status: 403 }), { times: 1 });
  await open.click();
  await expect(page.getByText(/Access unavailable. Review/)).toBeVisible();
  await page.route(route, (r) => r.abort(), { times: 1 });
  await open.click();
  await expect(page.getByText(/Connection interrupted/)).toBeVisible();
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(dialog)
    .toBeVisible({ timeout: 5000 })
    .catch(async (err) => {
      console.log(
        "EC04 retry",
        await page.locator(".ec-action").count(),
        await open.evaluate((n) => n === document.activeElement),
        await page.getByText(/This result has changed/).count(),
      );
      throw err;
    });
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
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
  const records = [];
  const timings: number[] = [];
  const frames: number[] = [];

  const active = new Set<object>();
  page.on("request", (r) => active.add(r));
  page.on("requestfailed", (r) => active.delete(r));
  page.on("requestfinished", (r) => active.delete(r));
  const feedback: number[] = [];
  const shellDialogs = await page.locator("dialog").count();
  const before = calls.length;
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({
      reducedMotion: "no-preference",
    });
    for (const theme of ["light", "dark", "system"]) {
      await page.emulateMedia({
        reducedMotion: theme === "system" ? "reduce" : "no-preference",
      });
      const picker = page.locator(".ec-bar .appearance select");
      await picker.selectOption(theme);
      await open.focus();
      await open.evaluate((b) => b.scrollIntoView({ block: "center" }));
      const top = await page.evaluate(() => scrollY);
      if (
        theme === ([390, 1180, 1280, 1920].includes(width) ? "light" : "dark")
      ) {
        if (capture)
          await page.screenshot({
            path: join(out, width + ".png"),
            maskColor: "#666c79",
            animations: "disabled",
            mask: [
              page.locator(
                ".scopebar,code,.ec-bar strong,.ec-result>div:first-child strong",
              ),
            ],
          });
      }
      const touch = width < 1280 && theme !== "system";
      await open.evaluate((el) => {
        const observe = (event: Event) => {
          const started = event.timeStamp;
          el.removeEventListener("pointerdown", observe);
          el.removeEventListener("keydown", observe);
          function visible() {
            const result = el
              .closest("article")
              ?.querySelector(".ec-action,dialog[open]");
            if (result && result.getClientRects().length) {
              el.setAttribute(
                "data-feedback-ms",
                String(performance.now() - started),
              );
            } else if (performance.now() - started < 2000)
              requestAnimationFrame(visible);
          }
          requestAnimationFrame(visible);
        };
        el.removeAttribute("data-feedback-ms");
        el.addEventListener("pointerdown", observe);
        el.addEventListener("keydown", observe);
      });
      const started = Date.now();
      if (touch) await open.tap();
      else await open.press("Enter");
      await expect(dialog).toBeVisible({ timeout: 6000 });
      timings.push(Date.now() - started);
      await expect(open).toHaveAttribute("data-feedback-ms", /.+/, {
        timeout: 2200,
      });
      feedback.push(Number(await open.getAttribute("data-feedback-ms")));
      if (theme === "system")
        expect(
          await dialog.evaluate((d) => getComputedStyle(d).animationName),
        ).toBe("none");
      if (theme === "light") {
        const gaps = await page.evaluate(async () => {
          const gaps: number[] = [];
          let previous = 0;
          for (let i = 0; i < 20; i++) {
            const t = await new Promise<number>((r) =>
              requestAnimationFrame(r),
            );
            if (previous) gaps.push(t - previous);
            previous = t;
          }
          return gaps;
        });
        frames.push(...gaps);
      }
      const match = legacy.matches.find((m: any) => m.result);
      await expect(dialog.getByRole("link")).toHaveAttribute(
        "href",
        match.evidence,
      );
      await expect(dialog).toContainText(match.names.join(" vs "));
      for (const m of match.result.maps ?? [])
        await expect(dialog).toContainText(
          m.map + " · " + m.rounds + " rounds",
        );
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth + 1 &&
            Array.from(
              document.querySelectorAll("dialog[open],.ec-result"),
            ).every((n) => n.scrollWidth <= n.clientWidth + 1),
        ),
      ).toBe(true);
      if (width === 820 && theme === "light")
        if (capture)
          await page.screenshot({
            path: join(out, "inspect.png"),
            maskColor: "#666c79",
            animations: "disabled",
            mask: [
              page.locator(
                ".scopebar,code,.ec-bar strong,.ec-result>div:first-child strong,dialog h2",
              ),
            ],
          });
      if (touch) {
        const returnButton = dialog.getByRole("button", {
          name: "Return to saved work",
        });
        if (theme === "light") {
          await page.setViewportSize({ width: height, height: width });
          await expect(dialog).toBeVisible();
          await expect(dialog.getByRole("link")).toHaveAttribute(
            "href",
            match.evidence,
          );
          await expect(returnButton).toBeVisible();
          expect(
            await dialog.evaluate(
              (d) =>
                d.scrollWidth <= d.clientWidth + 1 &&
                d.getBoundingClientRect().right <= innerWidth + 1,
            ),
          ).toBe(true);
          await page.setViewportSize({ width, height });
        }
        await returnButton.tap();
      } else await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0, { timeout: 3000 });
      await expect(open).toBeFocused({ timeout: 3000 });
      await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(top, 0);
    }
    records.push({
      width,
      height,
      touch: width < 1280,
      rotation: width < 1280,
      keyboard: true,
      outcome: "PASS",
    });
    console.log("EC04 viewport", width);
  }
  expect(
    calls
      .slice(before)
      .filter((x) => x.includes("updates") || x.startsWith("POST")),
  ).toHaveLength(0);
  await expect.poll(() => active.size, { timeout: 2000 }).toBe(0);
  await expect(page.locator(".ec-action,dialog[open]")).toHaveCount(0, {
    timeout: 2000,
  });
  await expect(page.locator("dialog")).toHaveCount(shellDialogs, {
    timeout: 2000,
  });
  expect(page.workers().length).toBe(0);
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            document.getAnimations().filter((a) => a.playState === "running")
              .length,
        ),
      { timeout: 2200 },
    )
    .toBe(0);
  const reads = calls.length - before;
  const feedbackP95 = [...feedback].sort((a, b) => a - b)[
    Math.ceil(feedback.length * 0.95) - 1
  ];
  console.log("EC04 feedback p95", feedbackP95);
  expect(feedbackP95).toBeLessThanOrEqual(100);
  // Exceptional budget state over the previously compared committed data.
  // Actual transactional cancellation and retry are covered separately in pytest.
  let state = "PAUSED_BUDGET";
  let version = revision + 2;
  await page.route("**/jobs/updates*", async (r) => {
    const snapshot = feed.jobs.find((j: any) => j.id === job.id);
    const actions =
      state === "PAUSED_BUDGET"
        ? ["cancel"]
        : state === "CANCELLED"
          ? ["retry"]
          : [];
    await r.fulfill({
      json: {
        ...feed,
        jobs: [{ ...snapshot, state, revision: version, actions }],
        notifications: [],
        more: false,
      },
    });
  });
  for (const cmd of ["cancel", "retry"])
    await page.route("**/jobs/" + job.id + "/" + cmd + "?revision=*", (r) => {
      expect(
        Number(new URL(r.request().url()).searchParams.get("revision")),
      ).toBe(version);
      version++;
      state = cmd === "cancel" ? "CANCELLED" : "COMPLETED";
      return r.fulfill({ json: { state } });
    });
  const saved = await page.locator(".ec-ledger").innerText();
  await page.getByText("Refresh history").click();
  await expect(page.getByText(/Budget pause/)).toBeVisible({ timeout: 4000 });
  await page.getByText("Cancel job", { exact: true }).click();
  await page.getByText("Retry unfinished work", { exact: true }).click();
  await expect(status).toContainText("Completed", { timeout: 4000 });
  expect((await page.locator(".ec-ledger").innerText()) === saved).toBe(true);
  await page.route(route, (r) => r.fulfill({ status: 401 }), { times: 1 });
  await open.click();
  await expect(page.getByLabel("Access code", { exact: true })).toBeVisible({
    timeout: 4000,
  });
  await expect(page.locator(".ec-ledger")).toHaveCount(0);
  expect(errors).toEqual([]);
  writeFileSync(
    join(out, "results.json"),
    JSON.stringify({
      records,
      steps: legacy.completed,
      timings,
      feedback,
      feedbackP95,
      frames,
      reads,
      expired: true,
      staleScopeDiscarded: true,
      paused: true,
    }),
  );
});
