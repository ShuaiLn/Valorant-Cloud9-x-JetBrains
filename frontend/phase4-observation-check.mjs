// Private harness. Never emit access material or payloads, even on failures.
import { chromium, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const local = process.argv[2] === "local";
const origin = local
  ? "http://127.0.0.1:5173"
  : process.env.MATCH_PREVIEW_ORIGIN;
const code = local
  ? readFileSync("D:/ValorantIntelligenceData/browser.private", "utf8").trim()
  : process.env.MATCH_PREVIEW_CODE;
const protection = process.env.MATCH_PREVIEW_PROTECTION;
delete process.env.MATCH_PREVIEW_PROTECTION;
delete process.env.MATCH_PREVIEW_CODE;
if (
  !local &&
  (origin !== "https://match-room-0d-vswghpcn-ning17.vercel.app" ||
    !protection ||
    !code)
)
  throw Error("Invalid target");
const browser = await chromium.launch({ channel: "msedge", headless: true });
let stage = "access",
  errors = 0,
  polls = 0,
  qualityReads = 0;
try {
  const ctx = await browser.newContext({
    serviceWorkers: "block",
    viewport: { width: 1366, height: 840 },
  });
  await ctx.route("**/*", async (route) => {
    const req = route.request(),
      u = new URL(req.url());
    if (u.origin !== origin) return route.abort();
    if (u.pathname.endsWith("/quality")) qualityReads++;
    if (u.pathname.endsWith("/jobs/updates")) polls++;
    return local
      ? route.continue()
      : route.continue({
          headers: {
            ...req.headers(),
            "x-vercel-protection-bypass": protection,
          },
        });
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  page.on("pageerror", () => errors++);
  await page.goto(origin);
  await page.getByLabel("Access code").fill(code);
  await page.getByRole("button", { name: "Enter Match Room" }).press("Enter");
  stage = "scope";
  await page.getByText("Compare latest five").press("Enter");
  await expect(page.locator(".scopebar")).toContainText("3/5", {
    timeout: 25000,
  });
  const panel = page.getByRole("region", { name: "Telemetry quality" });
  const table = panel.getByRole("region", { name: "Observation quality" });
  const data = page.getByRole("link", { name: "Data Center" });
  const reading = () =>
    page.waitForResponse(
      (r) => r.url().includes("/quality?") && r.status() === 200,
    );
  stage = "first read";
  const wait = reading();
  const start = performance.now();
  await data.press("Enter");
  const first = await wait;
  const raw = await first.json();
  await expect(table).toContainText("Round result", { timeout: 12000 });
  const elapsed = performance.now() - start;
  stage = "map and state";
  const begin = performance.now();
  const cal = page.waitForResponse(
    (r) => r.url().includes("/calibration?") && r.status() === 200,
  );
  const state = page.waitForResponse(
    (r) => r.url().includes("/observations?") && r.status() === 200,
  );
  await panel
    .getByRole("button", { name: "Inspect map and observations" })
    .press("Enter");
  const [mapRead, stateRead] = await Promise.all([cal, state]);
  const m = await mapRead.json(),
    ev = await stateRead.json();
  if (
    m.overlay ||
    !ev.nextCursor ||
    ev.events.some((x) => x.players !== null || x.time !== null)
  )
    throw Error("Wrong fallback");
  await expect(panel).toContainText(
    "Native timing, player lanes and positions unavailable",
  );
  const duration = performance.now() - begin;
  if (!local) await expect(panel).toContainText("No approved hosted atlas");
  if (local && m.landmarks.length) {
    const zoom = panel.getByRole("button", { name: "Zoom in" });
    await zoom.press("Enter");
    await expect(zoom).toBeFocused();
    await panel.locator("canvas").press("ArrowRight");
    await expect(panel).toContainText("1.25×");
  }
  const stageReads = panel
    .locator(".native-view")
    .filter({
      has: page.getByRole("heading", { name: "Map and observations" }),
    });
  const modes = [];
  const before = qualityReads;
  const theme = page.locator(".brand select");
  stage = "themes";
  for (const width of [1366, 360]) {
    await page.setViewportSize({ width, height: 840 });
    for (const mode of ["light", "dark", "system"]) {
      await theme.focus();
      await theme.selectOption(mode);
      await expect(theme).toBeFocused();
      await table.focus();
      await expect(table).toBeFocused();
      const contrast = await table
        .locator("td")
        .first()
        .evaluate((el) => {
          function rgb(c) {
            return c.match(/[0-9.]+/g).map(Number);
          }
          function lum(c) {
            return c
              .slice(0, 3)
              .map((v) => v / 255)
              .map((v) =>
                v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
              )
              .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
          }
          let p = el,
            bg;
          while (p) {
            bg = rgb(getComputedStyle(p).backgroundColor);
            if (bg.length === 3 || bg[3] === 1) break;
            p = p.parentElement;
          }
          const a = lum(rgb(getComputedStyle(el).color)),
            b = lum(bg);
          return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        });
      if (
        contrast < 4.5 ||
        !(await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ))
      )
        throw Error("Appearance");
      modes.push([width, mode, contrast]);
    }
  }
  if (qualityReads !== before) throw Error("Theme work");

  if (local && m.landmarks.length)
    await expect(stageReads).toContainText("1.25×");
  stage = "resume";
  const resumed = page.waitForResponse(
    (r) => r.url().includes("/observations?") && r.url().includes("cursor="),
  );
  await panel.getByRole("button", { name: "Next observations" }).press("Enter");
  stage = "resume response";
  const answer = await resumed;
  stage = "resume body " + answer.status();
  const second = await answer.json();
  stage = "resume order";
  if (second.events[0].roundId <= ev.events.at(-1).roundId)
    throw Error("Overlapping pages");
  stage = "second page";
  await expect(stageReads).toContainText(
    "Round " + second.events[0].roundId + " ·",
  );
  stage = "first page return";
  await panel.getByRole("button", { name: "First page" }).press("Enter");
  stage = "select team";
  await panel
    .getByRole("combobox", { name: "Team sample" })
    .selectOption({ index: 1 });
  stage = "changed team";
  await expect(panel).toContainText("5/5 selected", { timeout: 15000 });
  await expect(
    panel.getByRole("button", { name: "Inspect map and observations" }),
  ).toBeVisible();
  stage = "samples";
  const samples = [
    {
      firstMs: Math.round(duration),
      calibrationBytes: (await mapRead.body()).length,
      observationBytes: (await stateRead.body()).length,
      points: m.landmarks.length,
    },
  ];
  if (errors) throw Error("Page error");
  const mem = await page.evaluate(() => performance.memory?.usedJSHeapSize);
  console.log(
    JSON.stringify({
      browser: browser.version(),
      modes,
      ms: Math.round(elapsed),
      samples,
      mem,
      errors,
      polls,
      qualityReads,
      firstDigest: raw.maskDigest,
      bytes: (await first.body()).length,
    }),
  );
} catch (error) {
  console.error(
    "Failed at " + stage,
    error.name,
    error.message.match(/timeout|strict mode|waiting|disabled|visible/gi) || [],
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}
