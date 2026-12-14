// Ephemeral private input. Report only counts, timings and a comparison digest.
import { chromium, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const input = JSON.parse(readFileSync(0, "utf8"));
const { origin, protection, series } = input;
if (
  origin !==
  (protection
    ? "https://match-room-0d-vswghpcn-ning17.vercel.app"
    : "http://127.0.0.1:5173")
)
  throw Error("Wrong origin");
const browser = await chromium.launch({ channel: "msedge", headless: true });
let inspect;
let stage = "login",
  source = 0,
  files = 0,
  violations = 0,
  errors = 0,
  polls = 0;
const access = [],
  cpu = [],
  rss = [],
  sizes = [];
try {
  const report = { browser: browser.version() };
  for (const role of ["judge"]) {
    const ctx = await browser.newContext({
      serviceWorkers: "block",
      viewport: { width: 1366, height: 840 },
    });
    await ctx.route("**/*", (route) => {
      const req = route.request(),
        u = new URL(req.url()),
        h = req.headers();
      if (
        u.origin === origin &&
        !u.href.includes(series) &&
        !u.href.includes(input.second) &&
        (req.method() === "GET" || u.pathname === "/api/v1/auth/access-code")
      ) {
        if (u.pathname.includes("/jobs/updates")) polls++;
        return protection
          ? route.continue({
              headers: { ...h, "x-vercel-protection-bypass": protection },
            })
          : route.continue();
      }
      if (
        role === "judge" &&
        [
          "https://api.github.com",
          "https://raw.githubusercontent.com",
        ].includes(u.origin) &&
        u.pathname.includes(
          "/cloud9esports/stl-hackathon-2026-grid-starter/",
        ) &&
        u.pathname.includes("af2355877299e99b27e247951415e6fb5a40fc82") &&
        req.method() === "GET" &&
        ![
          "authorization",
          "cookie",
          "referer",
          "x-vercel-protection-bypass",
        ].some((k) => k in h)
      ) {
        source++;
        if (u.pathname.includes("/events_")) files++;
        return route.continue();
      }
      violations++;
      return route.abort();
    });
    await ctx.addInitScript(() => {
      const Base = window.Worker;
      window.totals = {
        rounds: 0,
        moves: 0,
        bytes: 0,
        points: [],
        latencies: [],
      };
      window.Worker = class extends Base {
        postMessage(msg, ...args) {
          if (msg.cmd === "scout" || msg.cmd === "economy")
            this.t = performance.now();
          return super.postMessage(msg, ...args);
        }
        constructor(...args) {
          super(...args);
          this.addEventListener("message", ({ data: { data } }) => {
            if (data?.index)
              window.stats = {
                usage: data.usage,
                download: data.received,
                events: data.index.frames,
              };
            if (!data?.present) return;
            window.reports ??= [];
            window.reports.push({
              ms: Math.round(performance.now() - this.t),
              bytes: new TextEncoder().encode(JSON.stringify(data)).length,
              series: data.present.series,
              rounds: data.present.n,
              casts: data.utility.casts,
              held: data.profiles.reduce((s, p) => s + p.held, 0),
              uses: data.profiles.reduce((s, p) => s + p.uses, 0),
              op: data.op,
              players: data.profiles.length,
              patterns: data.patternCount,
              triggers: data.responses.reduce(
                (s, a) => s + a.rate.n + a.rate.excluded,
                0,
              ),
              followed: data.responses.reduce((s, a) => s + a.rate.w, 0),
              findings: data.findings.length,
              maps: data.composition.eligible,
              meetings: data.meetings.n,
              matched: data.utility.strict.matched,
              dates: data.present.dates.length,
              lineups: data.present.lineups,
              other: data.opponent.n,
              previous: data.past.n,
              wins: data.present.wins.w,
            });
          });
        }
      };
    });
    const page = await ctx.newPage();
    inspect = page;
    page.setDefaultTimeout(14000);
    page.on("pageerror", () => errors++);
    page.on("response", async (r) => {
      if (r.url().endsWith("/device/access")) {
        const timing = r.headers()["server-timing"] ?? "";
        if (timing) {
          cpu.push(Number(/process;dur=([0-9.]+)/.exec(timing)?.[1]));
          rss.push(Number(/rss;desc=(\d+)/.exec(timing)?.[1]));
        }
        access.push(r.status());
        sizes.push((await r.body()).length);
      }
    });
    stage = role + " login";
    await page.goto(origin + "/#match/match-replay");
    await page.getByLabel("Access code").fill(input[role]);
    await page.getByRole("button", { name: "Enter Match Room" }).press("Enter");
    const panel = page.getByRole("region", { name: "On-device replay" });
    stage = role + " scope";
    await panel.getByText("Open device workspace").press("Enter");
    await expect(panel.getByText("Load GRID directory")).toBeDisabled();
    await panel.getByRole("checkbox").press("Space");
    await panel.getByText("Load GRID directory").press("Enter");
    if (role === "visitor") {
      await expect(panel.getByText(/no GRID access/)).toBeVisible();
      await expect(panel.getByLabel("GRID series")).toHaveCount(0);
      await ctx.close();
      continue;
    }
    stage = "directory";
    await panel
      .getByLabel("GRID series")
      .selectOption(series, { timeout: 45000 });
    stage = "direct download";
    const started = performance.now();
    await panel.getByText("Load on this device").press("Enter");
    const lanes = panel.getByRole("region", { name: "Replay participants" });
    await expect(lanes.locator("tbody tr")).toHaveCount(10, { timeout: 50000 });
    report.openMs = Math.round(performance.now() - started);
    Object.assign(report, await page.evaluate(() => window.stats));

    stage = "economy";
    await panel
      .getByText("Round economy and purchasing history")
      .press("Enter");
    const section = panel.getByRole("region", {
      name: "Buy strategy and recovery",
    });
    await expect(section).toBeVisible();
    await expect(section.getByText("Unclassified")).toHaveCount(2);
    const recovery = section.getByRole("region", { name: / recovery$/ });
    await expect(recovery).toHaveCount(2);
    report.recovery = await recovery.evaluateAll((tables) =>
      tables.map((t) =>
        [...t.querySelectorAll("tbody tr")].map((tr) => [
          tr.cells[1].innerText.split(" · ")[0],
          Number(tr.cells[2].innerText),
        ]),
      ),
    );
    const options = panel.getByRole("region", { name: "Budget alternatives" });
    await expect(options.getByText(/No verified affordable/)).toBeVisible();
    await page.setViewportSize({ width: 360, height: 840 });
    const amounts = options.getByLabel("In-game budget");
    await amounts.fill("0");
    await expect(options.getByText(/made · 0/)).toBeVisible();
    await panel.getByLabel("Economy subject").selectOption({ index: 1 });
    await expect(options.getByText(/Individual loadout/)).toBeVisible();
    await amounts.fill("-1");
    await expect(options.getByText(/Choose a whole/)).toBeVisible();
    if (
      !(await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ))
    )
      throw Error();
    await page.setViewportSize({ width: 1366, height: 840 });
    await panel
      .getByText("Round economy and purchasing history")
      .press("Enter");
    const room = panel.getByRole("region", { name: "Device scouting" });
    const run = async () => {
      stage += " run";
      await room.getByText("Analyze opened series").press("Enter");
      stage += " wait";
      await expect(room.getByText("Team form", { exact: true })).toBeVisible({
        timeout: 25000,
      });
    };
    stage = "single team";
    await run();
    await room.getByText("Independent sample filters").press("Enter");
    stage = "swap teams";
    const teams = room.locator("fieldset .fields > label:first-child select");
    const a = await teams.nth(0).inputValue(),
      b = await teams.nth(1).inputValue();
    await room.getByText("Swap team and comparison samples").press("Enter");
    await run();
    stage = "second series";
    await panel.getByLabel("GRID series").selectOption(input.second);
    await panel.getByText("Load on this device").press("Enter");
    await expect(lanes.locator("tbody tr")).toHaveCount(10, { timeout: 50000 });
    await run();
    await room.getByText("Independent sample filters").press("Enter");
    stage = "second comparison";
    const shared = await page.evaluate(
      ([a, b]) =>
        [
          ...document.querySelectorAll(
            ".scouting fieldset:first-child select:first-of-type option",
          ),
        ].find((o) => o.value === a || o.value === b)?.value,
      [a, b],
    );
    const firstIds = await teams
      .first()
      .evaluate((el) => [...el.options].map((o) => o.value));
    const currentIds = await Promise.all([
      teams.nth(0).inputValue(),
      teams.nth(1).inputValue(),
    ]);
    const common = currentIds.find((x) => x === a || x === b);
    if (!common || !firstIds.includes(common) || !shared) throw Error();
    await teams.nth(0).selectOption(common);
    await teams.nth(1).selectOption(currentIds.find((x) => x !== common));
    await run();
    await room.getByText("Independent sample filters").press("Enter");
    report.modes = 0;
    for (const [name, selector] of [
      ["Team form", "Direct meetings"],
      ["Effectiveness", "Operator cohorts"],
      ["Patterns", "Pattern explorer"],
      ["Players", "radar values"],
      ["Findings", "Team and player findings"],
      ["Compositions", "Composition matrix"],
    ]) {
      stage = name;
      const button = room.getByRole("button", { name, exact: true });
      await button.press("Enter");
      await expect(button).toHaveAttribute("aria-pressed", "true");
      if (name === "Team form")
        await expect(room.getByText(/Direct meetings/)).toBeVisible();
      else
        await expect(
          room.getByRole("region", { name: new RegExp(selector) }).first(),
        ).toBeVisible();
      for (const width of [360, 1366]) {
        await page.setViewportSize({ width, height: 840 });
        for (const theme of ["light", "dark", "system"]) {
          stage = name + " " + width + " " + theme;
          await page.locator(".brand select").selectOption(theme);
          await button.focus();
          await expect(button).toBeFocused();
          if (
            !(await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ))
          )
            throw Error();
          report.modes++;
        }
      }
    }
    stage = "same-series evidence";
    await room
      .getByRole("region", { name: "Composition matrix" })
      .getByRole("button")
      .filter({ hasText: input.second })
      .first()
      .press("Enter");
    await expect(lanes.locator("tbody tr")).toHaveCount(10, { timeout: 50000 });
    stage = "cross-series";
    report.samples = await page.evaluate(() => window.reports);
    const [x, y] = report.samples;
    if (
      x.casts + y.casts !== 2192 ||
      x.held + y.held !== 29 ||
      x.uses + y.uses !== 7 ||
      x.op + y.op !== 12 ||
      x.wins + y.wins !== 61 ||
      !x.followed ||
      !y.followed ||
      report.samples.at(-1).series !== 2
    )
      throw Error();
    report.heap = await page.evaluate(() => performance.memory?.usedJSHeapSize);
    report.digest = createHash("sha256")
      .update(JSON.stringify(report.samples.map(({ ms, ...r }) => r)))
      .digest("hex");
    Object.assign(report, await page.evaluate(() => window.stats));
    await panel.getByText("Delete device cache").press("Enter");
    await expect(panel.getByText(/Device cache deleted/)).toBeVisible();
    await ctx.close();
  }
  if (violations || errors || files !== 2 || access.some((s) => s !== 200))
    throw Error();
  console.log(
    JSON.stringify({
      ...report,
      source,
      files,
      violations,
      errors,
      polls,
      access,
      cpu,
      rss,
      sizes,
    }),
  );
} catch (e) {
  console.error(
    "Check stopped",
    stage,
    e.name,
    e.message.includes("strict mode"),
    await inspect
      ?.evaluate(() => ({
        reports: window.reports,
        refused: document.body.innerText.includes("Unable to read this scope"),
        busy: document.body.innerText.includes("Reading device evidence"),
        buttons: document.querySelectorAll(".scouting button").length,
      }))
      .catch(() => null),
    {
      errors,
      violations,
      source,
      files,
      access,
    },
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}
