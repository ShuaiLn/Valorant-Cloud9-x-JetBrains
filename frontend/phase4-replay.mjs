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
  stage = "replay fallback";
  const samples = [];
  await page
    .getByRole("link", { name: "Match Center", exact: true })
    .press("Enter");
  const response = page.waitForResponse(
    (r) => r.url().includes("/replay/windows?") && r.status() === 200,
  );
  const since = performance.now();
  await page
    .getByRole("link", { name: "Match Replay", exact: true })
    .press("Enter");
  const r = await response;
  const payload = await r.json();
  const received = performance.now();
  await expect(panel).toContainText("No permitted ten-player replay");
  if (
    payload.events.length ||
    payload.total !== null ||
    payload.participants.length
  )
    throw Error("Restricted layer");
  samples.push({
    name: "replay",
    ms: Math.round(performance.now() - since),
    renderMs: Math.round(performance.now() - received),
    bytes: (await r.body()).length,
  });
  await panel
    .getByRole("button", { name: "Next round", exact: true })
    .press("Enter");
  await expect(panel).toContainText("No permitted ten-player replay");
  await expect(table).toContainText("Round result");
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

  stage = "change";
  await panel
    .getByRole("combobox", { name: "Team sample" })
    .selectOption({ index: 1 });
  await expect(panel).toContainText("5/5 selected", { timeout: 15000 });
  await expect(panel).toContainText("No permitted ten-player replay");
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
