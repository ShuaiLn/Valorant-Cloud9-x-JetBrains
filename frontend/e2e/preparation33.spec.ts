import { expect, test } from "@playwright/test";
import { chooseReference, deviceJourney } from "./deviceJourney";

test.setTimeout(180000);
const unavailable = {
  status: 503,
  headers: { "Access-Control-Allow-Origin": "*" },
};

test("cancel an event Blob transfer and resume the same selection", async ({
  page,
  context,
  baseURL,
}) => {
  let cancelled = false;
  const stats = await deviceJourney(context, page, baseURL, 1, false, {
    async before() {
      await context.route("**/*.zst", (route) => route.fulfill(unavailable), {
        times: 1,
      });
      await context.route(
        "**/git/blobs/*",
        async (route) => {
          await page.keyboard.press("Escape");
          await expect(page.getByRole("progressbar")).toHaveCount(0);
          cancelled = true;
          await route.abort();
          await page.getByText("Start Analysis", { exact: true }).click();
        },
        { times: 1 },
      );
    },
  });
  expect(cancelled).toBe(true);
  expect(stats.events).toBe(1);
  expect(stats.violations + stats.exceptions).toBe(0);
  expect(await stats.paired()).toBeTruthy();
});

test("two device matches keep the failure visible after a partial cache update", async ({
  page,
  context,
  baseURL,
}) => {
  let reads = 0;
  const stats = await deviceJourney(context, page, baseURL, 2, false, {
    async before() {
      await context.route("**/*.zst", async (route) => {
        if (++reads !== 2) return route.fallback();
        await expect(page.getByRole("progressbar")).toHaveAttribute(
          "value",
          "40",
        );
        await route.fulfill({ ...unavailable, status: 404 });
      });
    },
    async after() {
      await expect(page.getByRole("progressbar")).toBeVisible();
      await expect(page.getByRole("progressbar")).toHaveCount(0, {
        timeout: 60000,
      });
      // Let the debounced history preview finish after storing the first report.
      await page.waitForTimeout(650);
      const alert = page.getByRole("alert");
      console.log(
        "EC12 after second read, requests",
        reads,
        "visible errors",
        await alert.count(),
        "still selecting",
        !page.url().includes("#analysis/"),
      );
      await expect(alert).toContainText("match events", { timeout: 2500 });
      await page.getByRole("button", { name: "Retry", exact: true }).click();
    },
  });
  expect(reads).toBe(3);
  expect(stats.events).toBe(2);
  expect(stats.violations + stats.exceptions).toBe(0);
  expect(await stats.paired()).toBeTruthy();
});

test("four matches retain selection after an event outage and retry into replay", async ({
  page,
  context,
  baseURL,
}) => {
  let hits = 0;
  const diagnostics: Promise<unknown>[] = [];
  page.on("console", (msg) => {
    if (msg.text().startsWith("EchoCore preparation failed"))
      diagnostics.push(msg.args()[1].jsonValue());
  });
  const stats = await deviceJourney(context, page, baseURL, 4, false, {
    async before() {
      await context.route(
        /(?:\.zst|\/git\/blobs\/[a-f0-9]{40})$/,
        async (route) => {
          hits++;
          await expect(page.getByRole("progressbar")).toHaveAttribute(
            "value",
            "14",
          );
          await route.fulfill(unavailable);
        },
        { times: 2 },
      );
    },
    async after() {
      const dialog = page.getByRole("dialog", {
        name: "Analysis couldn’t start",
      });
      await expect(dialog.getByRole("alert")).toContainText("match events");
      await expect(
        dialog.getByRole("button", { name: "Back to Selection" }),
      ).toBeVisible();
      expect(hits).toBe(2);
      expect(await Promise.all(diagnostics)).toEqual([
        {
          category: "source",
          stage: "device.open",
          status: 503,
          mode: "device",
          percent: 14,
          request: expect.stringMatching(/^[a-f0-9]{8}$/),
        },
      ]);
      await dialog.getByRole("button", { name: "Retry" }).click();
      await expect(page.getByRole("progressbar")).toHaveAttribute(
        "value",
        "28",
        { timeout: 60000 },
      );
    },
  });
  expect(stats.events).toBe(4);
  expect(stats.violations + stats.exceptions).toBe(0);
  expect(await stats.paired()).toBeTruthy();
  await expect(page).toHaveURL(/#analysis\/replay$/);
  await expect(
    page.getByRole("button", { name: /^Chronological events/ }),
  ).toBeVisible();
});

test("mixed selection recovers a transient event failure within one start", async ({
  page,
  context,
  baseURL,
}) => {
  let hits = 0;
  const stats = await deviceJourney(context, page, baseURL, 1, true, {
    async before() {
      await context.route(
        "**/*.zst",
        async (route) => {
          hits++;
          await route.fulfill(unavailable);
        },
        { times: 1 },
      );
    },
  });
  expect(hits).toBe(1);
  expect(stats.events).toBe(1);
  expect(stats.violations + stats.exceptions).toBe(0);
  expect(await stats.paired()).toBeTruthy();
  await page.getByRole("button", { name: "Switch to LOUD" }).click();
  await expect(page.locator(".dash")).toContainText("Own team");
  await expect(page.locator(".ec-intel").getByRole("tab")).toHaveCount(6);
  await expect(page.locator(".ec-intel .ec-curve")).toHaveCount(0);
  await expect(page.getByLabel("Analysis section")).toHaveCount(0);
  await page
    .getByRole("button", { name: /^Switch to / })
    .first()
    .click();
  await expect(page.locator(".ec-replay")).toBeVisible();
});

test("server selection retries the same scope and validates its overview", async ({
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
  await chooseReference(page, "opponent", "LOUD");
  await page.locator(".ec-history-row > button").first().click();
  const statuses: number[] = [];
  page.on("response", (r) => {
    if (
      r.url().endsWith("/scopes/resolve") ||
      r.url().includes("/overview?module=")
    )
      statuses.push(r.status());
  });
  await context.route(
    "**/analysis/*/overview?*",
    (r) => r.fulfill({ status: 503 }),
    { times: 1 },
  );
  await page.getByText("Start Analysis", { exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("service is unavailable");
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page).toHaveURL(/#analysis\/overview$/);
  await expect(page.locator(".dash")).toContainText("LOUD");
  expect(statuses.slice(0, 4)).toEqual([200, 503, 200, 200]);
});

test("stale resolution is rejected, and a lost session ends preparation", async ({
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
  await page.locator(".ec-history-row > button").first().click();
  let reads = 0;
  await context.route("**/scopes/resolve", async (r) => {
    if (++reads === 1) await r.fulfill({ json: { id: "stale" } });
    else await r.fulfill({ status: 401 });
  });
  const start = page.getByText("Start Analysis", { exact: true });
  await start.click();
  await expect(page.getByRole("alert")).toContainText("selection changed");
  await page.getByRole("button", { name: "Refresh history" }).click();
  await start.click();
  await expect(access).toBeVisible();
  expect(reads).toBe(2);
  await expect(page.locator(".dash")).toHaveCount(0);
});

for (const [index, team] of ["LOUD", "Team Vitality", "LOUD"].entries()) {
  const count = index + 1;
  test(`server history with ${count} explicit matches`, async ({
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
    await chooseReference(page, "opponent", team);
    await page.locator("#maps").click();
    const rows = page.locator(".ec-history-row > button");
    for (let i = 0; i < count; i++) await rows.nth(i).click();
    await page.getByRole("button", { name: "Done", exact: true }).click();
    const response = page.waitForResponse((r) =>
      r.url().endsWith("/scopes/resolve"),
    );
    await page.getByText("Start Analysis", { exact: true }).click();
    const resolved = await response;
    expect(resolved.status()).toBe(200);
    const scope = await resolved.json();
    expect(
      scope.teams[scope.request.teams[0]].modules.Results.selected.length,
    ).toBe(count);
    await expect(page).toHaveURL(/#analysis\/overview$/);
    await expect(page.locator(".dash")).toContainText(team);
    const intel = page.locator(".ec-intel");
    await expect(intel.getByRole("tab")).toHaveCount(6);
    await expect(intel.locator(".ec-players")).toBeVisible();
    await intel.getByRole("tab").last().click();
    await expect(intel.getByRole("tabpanel")).toContainText(
      "Round evidence is unavailable",
    );
    await expect(page.getByLabel("Analysis section")).toHaveCount(0);
    if (index === 0) {
      await page.evaluate(() => (location.hash = "selection"));
      await chooseReference(page, "opponent", "Team Vitality");
      await page.locator(".ec-history-row > button").first().click();
      await page.getByText("Start Analysis", { exact: true }).click();
      await expect(page.locator(".dash")).toContainText("Team Vitality");
    }
  });
}

for (const count of [1, 3]) {
  test(`device history with ${count} explicit matches`, async ({
    page,
    context,
    baseURL,
  }) => {
    const delayed: string[] = [];
    if (count === 3) {
      await page.exposeFunction("checkpoint", async (cmd: string) => {
        if (cmd === "open") {
          const bar = page.getByRole("progressbar", {
            name: "Preparing analysis",
          });
          await expect(bar).toHaveAttribute("value", "16");
          await bar.click();
          await expect(bar).toBeVisible();
        } else await expect(page.locator(".ec-replay")).toHaveCount(0);
        delayed.push(cmd);
      });
      await page.addInitScript(() => {
        const held = new Set<string>();
        window.Worker = class extends Worker {
          constructor(url: string | URL, options?: WorkerOptions) {
            super(url, options);
            const post = this.postMessage.bind(this);
            this.postMessage = (msg, opts: any) => {
              if (!["connect", "open"].includes(msg.cmd) || held.has(msg.cmd))
                return post(msg, opts);
              held.add(msg.cmd);
              void (window as any)
                .checkpoint(msg.cmd)
                .finally(() => post(msg, opts));
            };
          }
        };
      });
    }
    let reads = 0;
    const stats = await deviceJourney(context, page, baseURL, count, false, {
      async before() {
        await context.route("**/*.zst", async (route) => {
          if (++reads === 1 && count === 1) {
            await expect(page.getByRole("progressbar")).toHaveAttribute(
              "value",
              "25",
            );
            await page.keyboard.press("Escape");
            await expect(page.getByRole("progressbar")).toHaveCount(0);
            await route.abort();
            await page.getByText("Start Analysis", { exact: true }).click();
          } else await route.fallback();
        });
      },
    });
    expect(stats.events).toBe(count);
    expect(stats.violations + stats.exceptions).toBe(0);
    expect(await stats.paired()).toBeTruthy();
    const replay = page.locator(".ec-replay");
    const axis = replay.getByRole("button", { name: /^Chronological events/ });
    await expect(axis).toHaveCount(1);
    await axis.press("Enter");
    await page
      .getByRole("listbox", { name: "Chronological events" })
      .getByRole("option")
      .nth(2)
      .click();
    await expect(replay).not.toHaveAttribute("data-index", "0");
    await page.evaluate(() => (location.hash = "selection"));
    const start = page.getByRole("button", {
      name: "Start Analysis",
      exact: true,
    });
    await expect(start).toBeEnabled();
    await start.evaluate((b: HTMLButtonElement) => {
      b.click();
      b.click();
    });
    await expect(replay).toBeVisible();
    await expect(page.locator(".ec-intel").getByRole("tab")).toHaveCount(6);
    if (count === 3) expect(delayed).toEqual(["connect", "open"]);
    expect(stats.events).toBe(count);
    await page.evaluate(() => (location.hash = "settings/data"));
    await page.getByRole("button", { name: "Withdraw consent" }).click();
    await page.getByRole("button", { name: "Confirm withdrawal" }).click();
    await expect.poll(() => page.workers().length).toBe(0);
    await page.goBack();
    await expect(replay).toHaveCount(0);
  });
}

test("a stopped Worker during Start preserves the draft and reconnects on Retry", async ({
  page,
  context,
  baseURL,
}) => {
  await page.addInitScript(() => {
    let crash = true;
    window.Worker = class extends Worker {
      constructor(url: string | URL, opts?: WorkerOptions) {
        super(url, opts);
        const send = this.postMessage.bind(this);
        this.postMessage = (msg, options: any) => {
          if (crash && msg.cmd === "open") {
            crash = false;
            this.dispatchEvent(new MessageEvent("messageerror"));
            return;
          }
          send(msg, options);
        };
      }
    };
  });
  const stats = await deviceJourney(context, page, baseURL, 1, false, {
    async after() {
      const dialog = page.getByRole("dialog", {
        name: "Analysis couldn’t start",
      });
      await expect(dialog.getByRole("alert")).toContainText(
        "processing stopped",
      );
      await expect(
        dialog.getByRole("button", { name: "Back to Selection" }),
      ).toBeVisible();
      await dialog.getByRole("button", { name: "Retry" }).click();
    },
  });
  expect(stats.events).toBe(1);
  expect(stats.exceptions + stats.violations).toBe(0);
  expect(await stats.paired()).toBeTruthy();
});
