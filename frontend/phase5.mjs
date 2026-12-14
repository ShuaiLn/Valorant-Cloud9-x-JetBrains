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
  for (const role of ["visitor", "judge"]) {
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
          if (msg.cmd === "economy") this.t = performance.now();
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
            if (!Array.isArray(data) || !data[0]?.moves) return;
            const totals = window.totals;
            totals.latencies.push(Math.round(performance.now() - this.t));
            totals.bytes = Math.max(
              totals.bytes,
              new TextEncoder().encode(JSON.stringify(data)).length,
            );
            for (const row of data) {
              totals.rounds++;
              totals.moves += row.moves.length;
              for (const key of ["start", "freeze", "end"]) {
                const boundary = row[key];
                for (const [id, p] of Object.entries(boundary.players))
                  totals.points.push([
                    boundary.id,
                    id,
                    p.credits,
                    p.value,
                    p.armor,
                  ]);
              }
            }
          });
        }
      };
    });
    const page = await ctx.newPage();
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
    stage = "tactical access";
    await panel.getByText(/Local tactical analysis/).press("Enter");
    await panel.getByText("Analyze cached map").press("Enter");
    await expect(panel.getByText(/Estimated exposure/)).toBeVisible();
    const maps = panel.getByLabel("Device map");
    for (let i = 0; i < (await maps.locator("option").count()); i++) {
      stage = "economy " + i;
      if (i) await maps.selectOption({ index: i });
      await panel
        .getByText("Round economy and purchasing history")
        .press("Enter");
      const ledger = panel.getByRole("region", { name: "Round credit ledger" });
      await expect(ledger).toBeVisible();
      await expect(
        ledger.locator("tbody tr").first().locator("td").nth(6),
      ).toHaveText("Unknown");
      await expect(
        panel.getByLabel("Economy team").locator("option"),
      ).toHaveCount(2);
      await panel.getByLabel("Economy team").selectOption({ index: 1 });
      await panel.getByLabel("Economy subject").selectOption({ index: 1 });
      const inventory = panel.getByRole("region", {
        name: "Inventory and ability charges",
      });
      await expect(inventory.locator("tbody tr")).toHaveCount(3);
      if (!i) {
        for (const width of [360, 1366]) {
          await page.setViewportSize({ width, height: 840 });
          for (const mode of ["light", "dark", "system"]) {
            stage = "appearance " + mode;
            await page.locator(".brand select").selectOption(mode);
            stage = "ledger focus " + width + mode;
            await ledger.focus();
            await expect(ledger).toBeFocused();
            stage = "ledger width " + width + mode;
            if (
              !(await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth + 1,
              ))
            )
              throw Error();
          }
        }
      }
    }
    const totals = await page.evaluate(() => window.totals);
    const points = totals.points.sort((a, b) =>
      a[0] === b[0] ? (a[1] < b[1] ? -1 : 1) : a[0] < b[0] ? -1 : 1,
    );
    Object.assign(report, totals, {
      points: points.length,
      sha: createHash("sha256").update(JSON.stringify(points)).digest("hex"),
    });
    stage = "encrypted cache";
    if (
      !(await page.evaluate(async () => {
        const dbs = (await indexedDB.databases()).filter((db) =>
          db.name.startsWith("match-room-"),
        );
        if (dbs.length !== 1) return false;
        const open = indexedDB.open(dbs[0].name);
        const db = await new Promise(
          (resolve) => (open.onsuccess = () => resolve(open.result)),
        );
        const get = db.transaction("vault").objectStore("vault").getAll();
        const entries = await new Promise(
          (resolve) => (get.onsuccess = () => resolve(get.result)),
        );
        db.close();
        return (
          entries.some((x) => x.key.startsWith("economy-1/")) &&
          entries.every(
            (x) =>
              x.iv?.length === 12 &&
              x.body instanceof ArrayBuffer &&
              x.body.byteLength > 16,
          )
        );
      }))
    )
      throw Error();
    stage = "source jump";
    await panel.getByRole("button", { name: /^Freeze end ·/ }).press("Enter");
    await expect(panel.getByText(/Verified cache reused/)).toBeVisible();
    await expect(lanes.locator("tbody tr")).toHaveCount(10);
    await panel.getByText("Delete device cache").press("Enter");
    await expect(panel.getByText(/Device cache deleted/)).toBeVisible();
    await ctx.close();
  }
  if (violations || errors || files !== 1 || access.some((s) => s !== 200))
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
} catch {
  console.error("Check stopped", stage, {
    errors,
    violations,
    source,
    files,
    access,
  });
  process.exitCode = 1;
} finally {
  await browser.close();
}
