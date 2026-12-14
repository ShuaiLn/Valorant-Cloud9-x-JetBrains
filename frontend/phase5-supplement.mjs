// A temporary judge tests the three additions on one direct historical input.
import { chromium, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const { origin, series, judge, protection } = JSON.parse(
  readFileSync(0, "utf8"),
);
if (
  origin !==
  (protection
    ? "https://match-room-0d-vswghpcn-ning17.vercel.app"
    : "http://127.0.0.1:5173")
)
  throw Error("Wrong origin");
const browser = await chromium.launch({ channel: "msedge", headless: true });
const result = {
  browser: browser.version(),
  violations: 0,
  errors: 0,
  files: 0,
  source: 0,
  checks: 0,
  grants: [],
};
let stage = "access";
try {
  const ctx = await browser.newContext({
    serviceWorkers: "block",
    viewport: { width: 1366, height: 840 },
  });
  await ctx.route("**/*", (route) => {
    const req = route.request(),
      u = new URL(req.url()),
      headers = req.headers();
    if (
      u.origin === origin &&
      !u.href.includes(series) &&
      (req.method() === "GET" || u.pathname === "/api/v1/auth/access-code")
    )
      return protection
        ? route.continue({
            headers: { ...headers, "x-vercel-protection-bypass": protection },
          })
        : route.continue();
    if (
      ["https://api.github.com", "https://raw.githubusercontent.com"].includes(
        u.origin,
      ) &&
      u.pathname.includes("/cloud9esports/stl-hackathon-2026-grid-starter/") &&
      u.pathname.includes("af2355877299e99b27e247951415e6fb5a40fc82") &&
      req.method() === "GET" &&
      ![
        "authorization",
        "cookie",
        "referer",
        "x-vercel-protection-bypass",
      ].some((k) => k in headers)
    ) {
      result.source++;
      if (u.pathname.includes("/events_")) result.files++;
      return route.continue();
    }
    result.violations++;
    return route.abort();
  });
  await ctx.addInitScript(() => {
    const Base = window.Worker;
    window.audit = {};
    window.Worker = class extends Base {
      constructor(...args) {
        super(...args);
        this.addEventListener("message", ({ data: { data } }) => {
          if (data?.index?.maps)
            Object.assign(window.audit, {
              usage: data.usage,
              received: data.received,
              reused: data.reused,
            });
          if (data?.sampleCount)
            Object.assign(window.audit, {
              points: data.sampleCount,
              cells: data.cellCount,
            });
          if (data?.utility)
            Object.assign(window.audit, {
              casts: data.utility.casts,
              missing: data.utility.missingContext,
              ready: data.utility.priorReady,
              matched: data.utility.strict.matched,
            });
          if (data?.utility || data?.sampleCount || Array.isArray(data))
            window.audit.maxBytes = Math.max(
              window.audit.maxBytes ?? 0,
              new TextEncoder().encode(JSON.stringify(data)).length,
            );
        });
      }
    };
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  page.on("pageerror", () => result.errors++);
  page.on("response", (r) => {
    if (r.url().endsWith("/device/access")) result.grants.push(r.status());
  });
  await page.goto(origin + "/#match/match-replay");
  await page.getByLabel("Access code").fill(judge);
  await page.getByRole("button", { name: "Enter Match Room" }).press("Enter");
  const panel = page.getByRole("region", { name: "On-device replay" });
  await panel.getByText("Open device workspace").press("Enter");
  await expect(panel.getByText("Load GRID directory")).toBeDisabled();
  await panel.getByRole("checkbox").press("Space");
  stage = "directory";
  await panel.getByText("Load GRID directory").press("Enter");
  await panel
    .getByLabel("GRID series")
    .selectOption(series, { timeout: 45000 });
  stage = "direct load";
  const start = performance.now();
  await panel.getByText("Load on this device").press("Enter");
  const lanes = panel.getByRole("region", { name: "Replay participants" });
  await expect(lanes.locator("tbody tr")).toHaveCount(10, { timeout: 60000 });
  result.openMs = Math.round(performance.now() - start);
  await expect(lanes.getByText("XY separation")).toBeVisible();
  await expect(panel.getByText("Five-player XY spread")).toBeVisible();
  stage = "density";
  await panel.getByText(/Local tactical analysis/).press("Enter");
  await panel.getByText("Analyze cached map").press("Enter");
  await expect(panel.getByRole("img", { name: /Raw XY density/ })).toBeVisible({
    timeout: 25000,
  });
  await panel.getByText(/Ordered position samples/).press("Enter");
  await expect(
    panel
      .getByRole("region", { name: "Observed position samples" })
      .locator("tbody tr")
      .first(),
  ).toBeVisible();
  stage = "prices";
  await panel.getByText("Round economy and purchasing history").press("Enter");
  const options = panel.getByRole("region", { name: "Budget alternatives" });
  const choose = options.getByLabel("Check one list price");
  await choose.selectOption("stinger");
  await expect(
    options.getByText(/Stinger .*1100 credits per item/),
  ).toBeVisible();
  await expect(options.getByText(/Five-player equipment total/)).toBeVisible();
  await options.getByLabel("In-game budget").fill("0");
  await expect(options.getByText(/0 of 5 starting balances/)).toBeVisible();
  await panel.getByLabel("Economy subject").selectOption({ index: 1 });
  await expect(options.getByText(/Individual loadout/)).toBeVisible();
  await expect(options.getByText(/No verified affordable/)).toBeVisible();
  stage = "utility";
  const room = panel.getByRole("region", { name: "Device scouting" });
  await room.getByText("Analyze opened series").press("Enter");
  await room
    .getByRole("button", { name: "Effectiveness", exact: true })
    .press("Enter");
  await expect(room.getByText(/No eligible comparison/)).toBeVisible();
  stage = "layout";
  for (const width of [360, 1366]) {
    await page.setViewportSize({ width, height: 840 });
    for (const theme of ["light", "dark", "system"]) {
      await page.locator(".brand select").selectOption(theme);
      await choose.focus();
      await expect(choose).toBeFocused();
      const ratio = await choose.evaluate((el) => {
        const luminance = (s) =>
          s
            .match(/\d+/g)
            .slice(0, 3)
            .map((v) => Number(v) / 255)
            .map((v) =>
              v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
            )
            .reduce((a, b, i) => a + b * [0.2126, 0.7152, 0.0722][i], 0);
        let n = el;
        while (n && getComputedStyle(n).backgroundColor === "rgba(0, 0, 0, 0)")
          n = n.parentElement;
        const x = luminance(getComputedStyle(el).color),
          y = luminance(getComputedStyle(n).backgroundColor);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      });
      result.contrast = Math.min(result.contrast ?? 21, ratio);
      if (!(ratio >= 4.5)) throw Error();
      if (
        !(await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ))
      )
        throw Error();
      result.checks++;
    }
  }
  stage = "reuse";
  await panel.getByText("Load on this device").press("Enter");
  await page.waitForFunction(() => window.audit.reused);
  Object.assign(result, await page.evaluate(() => window.audit));
  await panel.getByText("Delete device cache").press("Enter");
  await expect(panel.getByText(/Device cache deleted/)).toBeVisible();
  if (
    result.errors ||
    result.violations ||
    result.files !== 1 ||
    result.maxBytes > 524288 ||
    !result.grants.length ||
    result.grants.some((n) => n !== 200) ||
    !result.points ||
    !result.casts ||
    result.matched !== 0
  )
    throw Error();
  console.log(JSON.stringify(result));
} catch (e) {
  console.error(
    "Check stopped",
    stage,
    e.name,
    e.message.includes("strict mode"),
    result,
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}
