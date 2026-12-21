import { destinations, type Route } from "../src/echocore/navigation/routes";
import { test, expect, type Page, type Locator } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const root = process.env.ENTRY_RESULTS!;
const mode = process.env.ENTRY_MODE;
const rev = "af2355877299e99b27e247951415e6fb5a40fc82";
const source = "D:/ValorantIntelligenceData/";
const origin = "http://127.0.0.1:5173";
const pairs = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 720],
  [820, 1180],
  [1180, 820],
  [390, 844],
  [844, 390],
];
test.skip(!root, "Use the dedicated loopback harness");
test.use({ actionTimeout: 6500 });
test.setTimeout(100000);

const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const sign = async (p: Page, code: string) => {
  const field = p.getByLabel("Access code", { exact: true });
  await field.fill(code);
  await field.press("Enter");
};
const stage = (name: string) => console.log("EC02 " + name);
async function local(p: Page) {
  const errors: string[] = [],
    api: string[] = [],
    sources: string[] = [];
  p.on("pageerror", () => errors.push("page exception"));
  await p.context().route("**/*", async (route) => {
    const req = route.request(),
      u = new URL(req.url());
    if (u.origin === origin) {
      if (u.pathname.startsWith("/api")) api.push(u.pathname);
      if (/generate|interpretations|internal\/sync|ai\/test/.test(u.pathname)) {
        errors.push("forbidden call");
        return route.abort();
      }
      return route.continue();
    }
    if (
      mode !== "matrix" &&
      ["raw.githubusercontent.com", "api.github.com"].includes(u.hostname) &&
      u.pathname.includes(rev)
    ) {
      if (
        req.headers().cookie ||
        req.headers().authorization ||
        req.headers().referer
      )
        errors.push("headers");
      const manifest = JSON.parse(
        readFileSync(source + "manifests/" + rev + ".json", "utf8"),
      );
      const file = u.pathname.split(rev + "/")[1];
      const headers = {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
      };
      if (
        u.hostname === "api.github.com" &&
        u.pathname.endsWith("/git/trees/" + rev)
      ) {
        sources.push("tree");
        return route.fulfill({
          headers,
          json: { sha: rev, truncated: false, tree: Object.values(manifest) },
        });
      }
      if (
        [
          "LICENSE.md",
          "meta/games.csv",
          "meta/rosters.csv",
          "val/series.csv",
        ].includes(file)
      ) {
        const ref = manifest[file],
          body = readFileSync(
            source +
              "metadata/" +
              ref.sha +
              (file === "LICENSE.md" ? ".txt" : ".csv"),
          );
        expect(
          createHash("sha1")
            .update("blob " + body.length + "\0")
            .update(body)
            .digest("hex") === ref.sha,
        ).toBeTruthy();
        sources.push(file);
        return route.fulfill({ headers, body });
      }
    }
    errors.push("external");
    return route.abort();
  });
  return { api, errors, sources };
}

for (const [index, [width, height]] of pairs.entries()) {
  const touch = index >= 4;
  test.describe(width + "x" + height, () => {
    test.use({
      viewport: { width, height },
      hasTouch: touch,
      reducedMotion: index % 2 ? "reduce" : "no-preference",
    });
    test("entry and workspace transitions", async ({ page: p, baseURL }) => {
      test.skip(
        mode === "routes" ||
          mode === "device" ||
          (mode === "quick" && ![2, 6, 7].includes(index)),
      );
      expect(baseURL).toBe(origin);
      const { errors, api, sources } = await local(p);
      const action = (el: Locator) => (touch ? el.tap() : el.press("Enter"));
      const results: object[] = [];
      const check = async (name: string, snap = true) => {
        stage(width + " " + name);
        await p.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            ),
        );
        const metrics = await p.evaluate(() => {
          const html = document.documentElement;
          return {
            overflow: html.scrollWidth - innerWidth,
            theme: html.dataset.theme,
            mode: html.dataset.mode,
            focus: document.activeElement?.tagName,
            dialog: !!document.querySelector("dialog[open]"),
            wide: Array.from(document.querySelectorAll("dialog[open]")).some(
              (d) => d.scrollWidth > d.clientWidth + 1,
            ),
          };
        });
        if (snap)
          await p.screenshot({
            path: join(root, width + "-" + name + ".png"),
            animations: "disabled",
            maskColor: "#2d333d",
            mask: [p.locator(".record"), p.locator("code")],
          });
        expect(metrics.overflow).toBeLessThanOrEqual(1);
        expect(metrics.wide).toBeFalsy();
        results.push({ name, ...metrics });
      };
      await p.goto("/#unknown/private-input");
      await expect(p.getByLabel("Access code", { exact: true })).toBeFocused();
      await check("entry");
      await sign(p, "invalid");
      await expect(p.getByRole("alert")).toContainText("Unable to sign in");
      await expect(p.getByLabel("Access code", { exact: true })).toBeFocused();
      await check("retry");
      await action(button(p, "Administrator Login"));
      await expect(p.getByLabel("Administrator password")).toBeFocused();
      await check("administrator");
      await action(button(p, "Use an access code"));
      await p.getByLabel("Appearance").selectOption("light");
      await sign(p, process.env.COACH_SESSION!);
      await expect(p.locator(".page-title h1")).toHaveText("Team Selection");
      await expect(p.getByText("Compare latest five")).toBeVisible();
      await expect(p.locator(".directory-status")).toContainText(
        "Permission restricted",
      );
      expect(api.filter((u) => u.endsWith("/jobs/updates"))).toHaveLength(1);
      expect(api.some((u) => u.includes("/admin/"))).toBeFalsy();
      await check("selection");
      await p.locator(".ec-target.opponent").press("Enter");
      await p.getByLabel("Search teams").fill("vct:LOUD");
      await p.locator('[data-team="vct:LOUD"]').press("Enter");
      await p.locator("#filters").press("Enter");
      await p.locator(".ec-filters summary").nth(2).press("Enter");
      await p.getByLabel("Results", { exact: true }).check();
      await p.getByLabel("Sample policy").selectOption("Latest Complete");
      await button(p, "Done").press("Enter");
      await expect(button(p, "Start Analysis")).toBeEnabled();
      await button(p, "Start Analysis").press("Enter");
      await expect(p.locator("dialog[open]")).toContainText("Proposed dates");
      await expect(p.locator("dialog[open]")).toContainText(
        /20[0-9]{2}-[0-9]{2}-[0-9]{2}/,
      );
      await check("complete-preview");
      await p.keyboard.press("Escape");
      await expect(p.locator(".scopebar")).toHaveCount(0);
      await p.locator("#filters").press("Enter");
      await p.locator(".ec-filters summary").nth(2).press("Enter");
      await p.getByLabel("Sample policy").selectOption("Latest Actual");
      await button(p, "Done").press("Enter");
      await expect(button(p, "Start Analysis")).toBeEnabled();
      const mark = api.length;
      await p.getByLabel("Appearance").selectOption("system");
      await p.emulateMedia({ colorScheme: "dark" });
      await expect(p.locator("html")).toHaveAttribute("data-theme", "dark");
      expect(api.length).toEqual(mark);
      await action(button(p, "Workspace outline"));
      await check("outline");
      await p.keyboard.press("Escape");
      await expect(button(p, "Workspace outline")).toBeFocused();
      await action(button(p, "Next · Match Selection"));
      await expect(p.getByLabel("Search matches")).toBeVisible();
      await p.keyboard.press("Escape");
      await action(button(p, "Next · Map Selection"));
      await expect(p.locator("[data-map]").first()).toBeVisible();
      await check("map");
      await p.locator("[data-map]").first().click();
      await p.goBack();
      await expect(p.locator("[data-map]").first()).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await p.goForward();
      await expect(p.locator("[data-map]").first()).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await p.keyboard.press("Escape");
      await action(button(p, "Expand workspace"));
      await expect(button(p, "Restore workspace")).toBeVisible();
      await action(p.locator(".page-title a"));
      await expect(p.locator(".page-title h1")).toHaveText(
        "Key Tactical Findings",
      );
      await expect(
        p.getByText(/No eligible series in this selection/),
      ).toBeVisible();
      await check("empty");
      await action(button(p, "Settings"));
      await check("settings");
      await action(p.locator('dialog[open] a[href="#data"]'));
      await expect(p.getByText("Check access", { exact: true })).toBeVisible();
      await action(button(p, "Check access"));
      await expect(p.locator(".device-line")).toContainText(
        "Access unavailable",
      );
      await check("denied");
      await action(p.locator("#history-button"));
      await expect(p.locator("dialog[open]")).toContainText("Notifications");
      await check("notifications");
      await p.keyboard.press("Escape");
      await expect(p.locator("#history-button")).toBeFocused();
      await p.reload();
      await expect(p.locator(".page-title h1")).toHaveText("Data Center");
      await action(p.locator(".ec-bar .exit"));
      await expect(p.getByLabel("Access code", { exact: true })).toBeFocused();
      await expect(p.locator(".surface")).toHaveCount(0);
      await p.goBack();
      await expect(p.locator(".surface")).toHaveCount(0);
      await p.reload();
      await expect(p.getByLabel("Access code", { exact: true })).toBeVisible();
      expect(sources).toHaveLength(0);
      expect(errors).toEqual([]);
      expect(await p.evaluate(() => Object.keys(localStorage))).toEqual([
        "appearance",
      ]);
      expect(await p.evaluate(() => Object.keys(sessionStorage))).toEqual([]);
      await p.goto("/");
      await action(button(p, "Administrator Login"));
      await p
        .getByLabel("Administrator password")
        .fill(process.env.COACH_ADMIN!);
      const checkpoint = api.length;
      await p.getByLabel("Administrator password").press("Enter");
      await expect(p.getByText("Generate code")).toBeVisible();
      await expect(p.getByLabel("Authorized purpose")).toBeVisible();
      await check("management");
      await action(p.locator(".ec-bar .exit"));
      await expect(p.getByLabel("Access code", { exact: true })).toBeVisible();
      expect(
        api.slice(checkpoint).some((u) => /jobs|scopes|device/.test(u)),
      ).toBeFalsy();
      await sign(p, process.env.ENTRY_SESSION!);
      await expect(p.locator("dialog[open]")).toContainText("Use GRID");
      await check("consent");
      await action(button(p, "Continue with summaries"));
      await expect(p.locator(".directory-status")).toContainText(
        "Consent declined",
      );
      await action(p.locator('nav.workflow a[href="#overview"]'));
      await expect(p.locator(".page-title h1")).toHaveText("Match Overview");
      expect(sources).toHaveLength(0);
      await action(p.locator(".ec-bar .exit"));
      await expect(p.getByLabel("Access code", { exact: true })).toBeVisible();
      expect(errors).toEqual([]);
      writeFileSync(
        join(root, width + ".json"),
        JSON.stringify(
          {
            width,
            height,
            touch,
            results,
            errors,
            privateRequests: sources.length,
          },
          null,
          2,
        ),
      );
    });
  });
}
test("real device directory and warm withdrawal", async ({ page: p }) => {
  test.skip(mode === "matrix" || mode === "routes");
  const { sources, errors, api } = await local(p);
  await p.clock.install();
  await p.goto("/#lab");
  await sign(p, process.env.ENTRY_SESSION!);
  await expect(p.locator("dialog[open]")).toBeVisible();
  expect(sources).toHaveLength(0);
  await button(p, "Accept terms and load directory").press("Enter");
  await expect(p.locator(".page-title h1")).toHaveText("Contextual What-If");
  await expect(p.locator(".surface")).toContainText("paused observation");
  await expect(p.locator(".scopebar:visible")).toBeVisible({ timeout: 20000 });
  expect(sources).toHaveLength(5);
  stage("verified directory");
  await p.locator('nav.workflow a[href="#explorer"]').press("Enter");
  const sample = p.locator(".directory-status");
  await expect(sample).toContainText("historical series");
  const count = Number((await sample.innerText()).split(" ")[0]);
  expect(count).toBeGreaterThan(0);
  await button(p, "Settings").press("Enter");
  await p.locator('dialog[open] a[href="#data"]').press("Enter");
  await expect(p.locator(".device-line")).toContainText("Authorized");
  const priorChecks = api.filter((u) => u.endsWith("/device/access")).length;
  await button(p, "Renew access").press("Enter");
  await expect(p.locator(".device-line")).toContainText(
    "Device access renewed",
  );
  expect(api.filter((u) => u.endsWith("/device/access"))).toHaveLength(
    priorChecks + 1,
  );
  await expect(p.locator("dialog[open]")).toHaveCount(0);
  await button(p, "Withdraw consent").press("Enter");
  await expect(p.locator(".device-line")).toContainText("cache deleted");
  await expect(p.locator(".scopebar")).toHaveCount(0);
  await expect(p.locator("dialog[open]")).toHaveCount(0);
  expect(sources).toHaveLength(5);
  await p.locator('nav.workflow a[href="#explorer"]').press("Enter");
  await p.locator(".ec-target.opponent").click();
  await p.getByLabel("Search teams").fill("device:");
  await expect(p.locator('[data-team^="device:"]')).toHaveCount(0);
  await p.keyboard.press("Escape");
  expect(
    await p.evaluate(async () => {
      const dbs = await indexedDB.databases();
      return Promise.all(
        dbs
          .filter((d) => d.name?.startsWith("match-room-"))
          .map(
            (d) =>
              new Promise<number>((resolve, reject) => {
                const r = indexedDB.open(d.name!);
                r.onsuccess = () => {
                  const c = r.result
                    .transaction("vault")
                    .objectStore("vault")
                    .count();
                  c.onsuccess = () => {
                    resolve(c.result);
                    r.result.close();
                  };
                };
                r.onerror = reject;
              }),
          ),
      );
    }),
  ).toEqual([0]);
  expect(errors).toEqual([]);
  writeFileSync(
    join(root, "directory.json"),
    JSON.stringify({
      count,
      files: sources.length,
      accessChecks: api.filter((u) => u.endsWith("/device/access")).length,
      withdrawn: true,
      errors,
    }),
  );
});

test("keyboard route inventory, case isolation and idle expiry", async ({
  page: p,
}) => {
  test.skip(mode === "device");
  const { errors, api, sources } = await local(p);
  // Exercise the public broadcast's offline fallback without contacting YouTube.
  let playerRequests = 0;
  await p.route("https://www.youtube.com/iframe_api", (request) => {
    playerRequests += 1;
    return request.abort();
  });
  await p.clock.install();
  await p.goto("/#match/match-replay");
  await sign(p, process.env.COACH_SESSION!);
  await expect(p.locator(".page-title h1")).toHaveText("Interactive Replay");
  await expect(p.locator(".ec-selection")).toBeHidden();
  const visited: string[] = [];
  for (const menu of ["Workspace outline", "Settings"]) {
    await button(p, menu).press("Enter");
    const links = await p
      .locator(".ec-outline a")
      .evaluateAll((links) => links.map((n) => n.getAttribute("href")!));
    await p.keyboard.press("Escape");
    for (const link of links) {
      console.log("EC03 route", link);
      await button(p, menu).press("Enter");
      await p.locator('.ec-outline a[href="' + link + '"]').press("Enter");
      await expect.poll(() => new URL(p.url()).hash).toBe(link);
      await expect(p.locator(".page-title h1")).toHaveText(
        destinations[link.slice(1) as Route][1],
      );
      if (
        [
          "#selection/matches",
          "#selection/maps",
          "#selection/filters",
        ].includes(link)
      ) {
        await expect(p.locator("dialog[open]")).toBeVisible();
        await p.locator("dialog[open] h2").press("Escape");
      }
      await expect(p.locator("dialog[open]")).toHaveCount(0);
      await expect(p.locator(".page-title h1")).toBeVisible();
      if (link === "#vod") {
        await expect(
          p.getByText(/Embedded playback unavailable/),
        ).toBeVisible();
        expect(playerRequests).toBe(1);
      }
      visited.push(link);
    }
  }
  expect(visited).toEqual([
    "#explorer",
    "#selection/matches",
    "#selection/maps",
    "#selection/filters",
    "#selection/focus",
    "#overview",
    "#match",
    "#match/match-replay",
    "#match/major-events",
    "#match/kill-moments",
    "#match/death-analysis",
    "#tactical",
    "#tactical/heatmaps",
    "#tactical/utility-analysis",
    "#tactical/operator-profiler",
    "#findings",
    "#team",
    "#opponent",
    "#player",
    "#agents",
    "#economy",
    "#vod",
    "#lab",
    "#limits",
    "#reports",
    "#settings",
    "#settings/reports",
    "#analysis",
    "#data",
    "#settings/legal",
  ]);
  await p.evaluate(() => (location.hash = "settings/history"));
  await expect(p.getByText(/No eligible records/)).toBeVisible();
  await p.evaluate(() => (location.hash = "constructor"));
  await expect(p.locator(".page-title h1")).toHaveText("Team Selection");
  expect(api.filter((path) => path.includes("/admin/"))).toHaveLength(0);
  await p.clock.fastForward(1801000);
  await expect(p.getByLabel("Access code", { exact: true })).toBeFocused();
  await expect(p.locator(".surface")).toHaveCount(0);
  expect(sources).toEqual([]);
  expect(errors).toEqual([]);
  writeFileSync(join(root, "routes.json"), JSON.stringify({ visited, errors }));
});

test("role changes invalidate the other tab before restoring a workspace", async ({
  page: p,
  context,
}) => {
  test.skip(mode !== "full");
  const { errors, sources } = await local(p);
  await p.goto("/");
  await sign(p, process.env.COACH_SESSION!);
  await expect(p.locator(".page-title h1")).toBeVisible();
  const second = await context.newPage();
  await second.goto(origin + "/#analysis");
  await expect(second.locator(".page-title h1")).toHaveText("Analysis Manager");
  await p.locator(".ec-bar .exit").press("Enter");
  await expect(second.getByLabel("Access code", { exact: true })).toBeVisible();
  await expect(second.locator(".surface")).toHaveCount(0);
  await second.close();
  expect(sources).toEqual([]);
  expect(errors).toEqual([]);
});

test("same partial sample and recovery across rotations", async ({
  page: p,
}) => {
  test.skip(!["full", "routes"].includes(mode ?? ""));
  const { errors, sources } = await local(p);
  await p.goto("/#findings");
  await sign(p, process.env.COACH_SESSION!);
  const snap = async (name: string) => {
    for (const [width, height] of pairs) {
      await p.setViewportSize({ width, height });
      await p.evaluate(() => window.scrollTo(0, 0));
      if (process.env.ENTRY_CAPTURE === "1")
        await p.screenshot({
          path: join(root, width + "-" + name + ".png"),
          animations: "disabled",
        });
      expect(
        await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
    }
  };
  await expect(
    p.getByText(/No eligible series in this selection/),
  ).toBeVisible();
  await snap("empty");
  await p.locator('nav.workflow a[href="#explorer"]').press("Enter");
  await button(p, "Compare latest five").press("Enter");
  await expect(p.locator(".scopebar")).toContainText("3/5");
  await p.locator('nav.workflow a[href="#overview"]').press("Enter");
  await expect(
    p.getByRole("region", { name: "Win rates", exact: true }),
  ).toContainText("LOUD");
  await snap("partial");
  await expect(p.locator(".scopebar")).toContainText("3/5");
  await expect(p.locator(".scopebar")).toContainText("5/5");
  expect(errors).toEqual([]);
  expect(sources).toEqual([]);
});
