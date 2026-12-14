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
  const series = process.env.REFERENCE_SERIES,
    second = process.env.SECOND_SERIES;
  const file = process.env.REFERENCE_FILE;
  let external = 0,
    eventsRead = 0,
    grantReads = 0,
    violations = 0;
  const timings = [];
  await ctx.addInitScript(() => {
    const Base = window.Worker;
    window.pages = new Map();
    window.tradeLabels = [];
    window.profiles = [];
    window.recurrent = 0;
    window.peak = 0;
    window.Worker = class extends Base {
      constructor(...args) {
        super(...args);
        this.addEventListener("message", (e) => {
          const d = e.data.data;
          if (d?.index)
            window.summary = {
              size: d.usage,
              received: d.received,
              attempts: d.attempts,
              full: d.index.full,
              frames: d.index.frames,
              gaps: d.index.gaps,
            };
          if (d?.cells && d.marks) {
            const {
              cellCount,
              markCount,
              observed,
              requested,
              casts,
              uses,
              held,
              excluded,
            } = d;
            window.profiles.push({
              cellCount,
              markCount,
              observed,
              requested,
              casts,
              uses,
              held,
              excluded,
            });
          }
          if (d?.trade) window.tradeLabels.push(d.trade);
          if (d?.patterns && d.series > 1)
            window.recurrent = d.patterns.filter((p) => p.recurring).length;
          if (!d?.events) return;
          const size = new TextEncoder().encode(JSON.stringify(d)).length;
          window.peak = Math.max(window.peak, size);
          const lines = d.events.map((e) => {
            const players = Object.keys(e.lanes)
              .sort()
              .map((pid) => [
                pid,
                ...["alive", "position", "currentHealth", "currentArmor"].map(
                  (k) => {
                    const f = e.lanes[pid][k];
                    return f ? [f[0], f[2]] : null;
                  },
                ),
              ]);
            return (
              JSON.stringify([
                d.mapId,
                d.roundId,
                e.eventId,
                e.tickNs,
                e.precisionNs,
                e.sequence,
                e.ordinal,
                e.type,
                players,
              ]) + "\n"
            );
          });
          const key = d.mapId + "/" + d.roundId;
          const series = window.pages.get(key) ?? new Array(d.total);
          lines.forEach((line, j) => {
            if (series[d.start + j] && series[d.start + j] !== line)
              throw Error("Unstable observation");
            series[d.start + j] = line;
          });
          window.pages.set(key, series);
        });
      }
    };
  });
  await ctx.route("**/*", async (route) => {
    const req = route.request(),
      u = new URL(req.url());
    if (u.origin === origin) {
      if (u.pathname.endsWith("/device/access")) grantReads++;
      if (u.pathname.endsWith("/jobs/updates")) polls++;
      if (
        u.pathname.includes(series) ||
        u.pathname.includes(second) ||
        u.search.includes(second) ||
        u.pathname.includes("/matches/") ||
        u.search.includes(series) ||
        (stage !== "access" && req.postData())
      ) {
        console.error(
          stage,
          req.method(),
          u.pathname.startsWith("/api/") ? "API" : "other",
        );
        violations++;
        return route.abort();
      }
      return local
        ? route.continue()
        : route.continue({
            headers: {
              ...req.headers(),
              "x-vercel-protection-bypass": protection,
            },
          });
    }
    if (
      ["raw.githubusercontent.com", "api.github.com"].includes(u.hostname) &&
      u.protocol === "https:" &&
      u.pathname.includes("/cloud9esports/stl-hackathon-2026-grid-starter/") &&
      u.pathname.includes("af2355877299e99b27e247951415e6fb5a40fc82") &&
      req.method() === "GET" &&
      !req.postData() &&
      ![
        "authorization",
        "cookie",
        "x-vercel-protection-bypass",
        "referer",
      ].some((k) => k in req.headers())
    ) {
      external++;
      if (u.pathname.includes("/events_")) eventsRead++;
      return route.continue();
    }
    console.error(
      stage,
      req.method(),
      u.pathname.startsWith("/api/") ? "API" : "other",
    );
    violations++;
    return route.abort();
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(18000);
  page.on("pageerror", () => errors++);
  page.on("response", (r) => {
    if (r.url().endsWith("/device/access") && r.status() === 200) {
      const t = r.headers()["server-timing"] || "";
      timings.push([
        Number(/process;dur=([0-9.]+)/.exec(t)?.[1]),
        Number(/rss;desc=(\d+)/.exec(t)?.[1]),
      ]);
    }
  });
  await page.goto(origin + "/#match/match-replay");
  await page.getByLabel("Access code").fill(code);
  await page.getByRole("button", { name: "Enter Match Room" }).press("Enter");
  const panel = page.getByRole("region", { name: "On-device replay" });
  const viewer = panel.getByRole("region", { name: "Historical replay" });
  const lanes = viewer.getByRole("region", { name: "Replay participants" });
  const rows = lanes.locator("tbody tr");
  const seek = viewer.getByRole("slider"),
    timeline = viewer.getByLabel(/Event timeline/);
  const open = async () => {
    await panel.getByText("Open device workspace").press("Enter");
    await expect(panel.getByText("Load GRID directory")).toBeDisabled();
    await panel.getByRole("checkbox").press("Space");
    await panel.getByText("Load GRID directory").press("Enter");
    await panel
      .getByLabel("GRID series")
      .selectOption(series, { timeout: 45000 });
  };
  stage = "directory";
  const start = performance.now();
  await open();
  const directoryMs = Math.round(performance.now() - start);
  stage = "download";
  const t = performance.now();
  await panel.getByText("Load on this device").press("Enter");
  await expect(rows).toHaveCount(10, { timeout: 50000 });
  const ingestMs = Math.round(performance.now() - t);
  const summary = await page.evaluate(() => window.summary);
  const focused = viewer.getByRole("combobox", {
    name: "Kill moment",
    exact: true,
  });
  const moment = viewer.getByRole("region", { name: "Kill evidence" });
  const costs = [];
  let killCount = 0;
  stage = "kill controls";
  await focused.selectOption({ index: 1 });
  await expect(moment).toContainText("requested ±10 s");
  await expect(lanes).toContainText("Killer");
  await expect(lanes).toContainText("Victim");
  await moment.getByText("Extend by 5 s").press("Enter");
  await expect(moment).toContainText("requested ±15 s");
  await moment.getByText("Narrow by 5 s").click();
  await expect(moment).toContainText("requested ±10 s");
  const killer = lanes.getByRole("button", { name: /Killer/ }).first();
  await killer.hover();
  await expect(lanes.getByRole("tooltip")).toBeVisible();
  await killer.click();
  await expect(viewer).toContainText("State in feed order");
  await viewer.getByText("Close field detail").press("Enter");
  await expect(killer).toBeFocused();
  await killer.press("Enter");
  await viewer.getByText("Close field detail").press("Escape");
  await expect(killer).toBeFocused();
  await focused.selectOption({ index: 0 });
  stage = "death";
  const death = viewer.getByRole("region", { name: "Death evidence" });
  await focused.selectOption({ index: 1 });
  await expect(death).toContainText("Possible contributing factors");
  await expect(death).toContainText(
    "Isolation and spatial trade potential unknown",
  );
  await death.getByText("Review death patterns").press("Enter");
  await expect(death).toContainText("1 independent series");
  await expect(
    death.locator("summary").filter({ hasText: /^Recurring/ }),
  ).toHaveCount(0);
  await focused.selectOption({ index: 0 });
  stage = "navigation";
  await lanes.getByRole("button").first().press("Enter");
  await expect(viewer).toContainText("State in feed order");
  await viewer.getByText("Close field detail").press("Enter");
  await panel
    .locator("summary")
    .filter({ hasText: /Local tactical/ })
    .press("Enter");
  await expect(
    panel.getByRole("region", { name: "Device round evidence" }),
  ).toBeVisible();
  stage = "player analysis";
  const analyze = panel.getByText("Analyze cached map");
  const startMap = performance.now();
  await analyze.press("Enter");
  await expect(
    panel.getByRole("region", { name: "Exposure by raw XY cell" }),
  ).toBeVisible();
  await expect(
    panel.getByRole("region", {
      name: "Recorded player actions and possession",
    }),
  ).toBeVisible();
  const tacticalMs = Math.round(performance.now() - startMap);
  const profiles = await page.evaluate(() => window.profiles);
  if (
    !profiles[0]?.observed ||
    profiles[0].casts < 1 ||
    profiles[0].cellCount < 2 ||
    profiles[0].observed > profiles[0].requested
  )
    throw Error("density");
  await panel.getByText("Next evidence", { exact: true }).press("Enter");
  await expect(panel).toContainText("Page 2 of");
  await panel.getByText("Previous evidence", { exact: true }).press("Enter");
  await expect(panel).toContainText("Page 1 of");
  stage = "navigation";
  const mem = () => page.evaluate(() => performance.memory?.usedJSHeapSize);
  const memory = [await mem()];
  const modes = [];
  for (const width of [360, 1366]) {
    await page.setViewportSize({ width, height: 840 });
    for (const mode of ["light", "dark", "system"]) {
      const theme = page.locator(".brand select");
      await theme.focus();
      await theme.selectOption(mode);
      await expect(theme).toBeFocused();
      if (
        !(await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ))
      )
        throw Error("layout");
      modes.push([width, mode]);
    }
  }
  const started = performance.now();
  let inspected = 0,
    events = 0,
    pages = 0,
    plays = 0;
  const ms = [];
  const maps = panel.getByLabel("Device map"),
    rounds = panel.getByLabel("Device round");
  const mapCount = await maps.locator("option").count();
  for (let mi = 0; mi < mapCount; mi++) {
    if (mi) {
      await maps.selectOption({ index: mi });
      await expect(rows).toHaveCount(10);
    }
    const total = await rounds.locator("option").count();
    for (let n = 0; n < total; n++) {
      const a = performance.now();
      if (n) await viewer.getByText("Next round").press("Enter");
      await expect(rows).toHaveCount(10);
      ms.push(Math.round(performance.now() - a));
      const totalKills = (await focused.locator("option").count()) - 1;
      killCount += Math.max(0, totalKills);
      if (totalKills > 0 && costs.length < 20) {
        const ids = await focused
          .locator("option")
          .evaluateAll((nodes) => nodes.map((item) => item.value));
        for (let t = 1; t <= totalKills && costs.length < 20; t++) {
          const began = performance.now();
          await focused.selectOption({ index: t });
          await expect(moment).toContainText(ids[t]);
          await expect(death).toContainText(ids[t]);
          await expect(rows).toHaveCount(10);
          costs.push(Math.round(performance.now() - began));
        }
        await focused.selectOption({ index: 0 });
        await seek.press("Home");
        await expect(timeline).toHaveValue("0");
      }
      const size = Number(await seek.getAttribute("max")) + 1;
      let seen = 0;
      while (seen < size) {
        const count = await timeline.locator("option").count();
        if (count <= 0 || count > 100) throw Error("window");
        await timeline.selectOption({ index: count - 1 });
        seen += count;
        pages++;
        await expect(seek).toHaveValue(String(seen - 1));
        if (seen < size) {
          await viewer.getByText("Next event").press("Enter");
          await expect(timeline).toHaveValue(String(seen));
        }
      }
      if (size !== seen) throw Error("seek");
      events += size;
      inspected++;
      if (!n)
        for (let i = 0; i < 2; i++) {
          await seek.press("Home");
          await expect(rows).toHaveCount(10);
          await viewer
            .getByRole("button", { name: "Play", exact: true })
            .press("Enter");
          await expect(viewer).toContainText(/Playing|Observation gap/);
          await seek.press("End");
          await expect(viewer).toContainText("Paused · End of round");
          plays++;
        }
    }
    memory.push(await mem());
  }
  const elapsed = Math.round(performance.now() - started);
  const [digest, maxBytes] = await page.evaluate(async () => {
    const lines = Array.from(window.pages.values()).flat();
    if (lines.length !== 5389) throw Error("Missing evidenced rows");
    const src = lines.join("");
    return [
      Array.from(
        new Uint8Array(
          await crypto.subtle.digest("SHA-256", new TextEncoder().encode(src)),
        ),
        (n) => n.toString(16).padStart(2, "0"),
      ).join(""),
      window.peak,
    ];
  });
  stage = "cache reuse";
  const old = external;
  await panel.getByText("Close device workspace").press("Enter");
  const again = performance.now();
  await open();
  await panel.getByText("Load on this device").press("Enter");
  await expect(panel).toContainText("Verified cache reused");
  await expect(rows).toHaveCount(10);
  const reuseMs = Math.round(performance.now() - again);
  stage = "local import";
  const input = panel.getByLabel("Import matching local file");
  await input.setInputFiles({
    name: "broken.zst",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("invalid"),
  });
  await expect(panel).toContainText("File does not match");
  await input.setInputFiles(file);
  await expect(panel).toContainText(/Reading verified source · [1-9]/);
  await panel.getByText("Cancel processing").press("Enter");
  await expect(panel).toContainText("Processing cancelled");
  await panel.getByText("Load GRID directory").press("Enter");
  await panel.getByLabel("GRID series").selectOption(series);
  await panel.getByText("Load on this device").press("Enter");
  await expect(rows).toHaveCount(10, { timeout: 45000 });
  await input.setInputFiles(file);
  await expect(rows).toHaveCount(10, { timeout: 45000 });
  if (old !== external) throw Error("extra download");
  stage = "cross-series comparison";
  const initialRequests = external,
    initialEvents = eventsRead;
  await panel.getByLabel("GRID series").selectOption(second);
  await panel.getByText("Load on this device").press("Enter");
  await expect(rows).toHaveCount(10, { timeout: 45000 });
  await focused.selectOption({ index: 6 });
  await expect(death).toContainText("Five-second follow-up");
  await death.getByText("Review death patterns").press("Enter");
  const patterns = death.getByRole("region", {
    name: "Recurring death patterns",
  });
  await patterns.getByRole("checkbox").press("Space");
  await expect(patterns).toContainText("2 independent series");
  const group = patterns
    .locator("details")
    .filter({ hasText: /Recurring · Recorded death/ })
    .first();
  await group.locator("summary").press("Enter");
  await expect(group).toContainText("Contrasting rounds");
  const link = group.getByRole("button").filter({ hasText: second }).first();
  await link.press("Enter");
  await expect(death).toContainText("Verified observations");
  const evidence = await page.evaluate(() => ({
    labels: window.tradeLabels,
    recurring: window.recurrent,
  }));
  if (
    evidence.recurring < 1 ||
    evidence.labels.length < 20 ||
    initialEvents !== 1 ||
    initialRequests !== 6 ||
    external !== 7
  )
    throw Error("comparison");
  stage = "deletion";
  await panel.getByText("Delete device cache").press("Enter");
  await expect(panel).toContainText("Device cache deleted");
  const empty = await page.evaluate(async () => {
    const db = (await indexedDB.databases()).find((x) =>
      x.name.startsWith("match-room-"),
    );
    if (!db) return false;
    return new Promise((ok) => {
      const req = indexedDB.open(db.name);
      req.onsuccess = () => {
        const count = req.result
          .transaction("vault")
          .objectStore("vault")
          .count();
        count.onsuccess = () => ok(count.result === 0);
      };
    });
  });

  if (
    !empty ||
    violations ||
    errors ||
    eventsRead !== 2 ||
    summary.full !== 5389 ||
    inspected !== 61 ||
    events !== 5389 ||
    maxBytes > 524288
  )
    throw Error("delivery");
  costs.sort((a, b) => a - b);
  if (killCount !== 440 || costs.length !== 20 || costs[18] >= 500)
    throw Error("snapshot budget");
  ms.sort((a, b) => a - b);
  console.log(
    JSON.stringify({
      digest,
      initialEvents,
      initialRequests,
      evidence,
      profiles,
      tacticalMs,
      killCount,
      costs,
      summary,
      maxBytes,
      inspected,
      events,
      pages,
      plays,
      elapsed,
      memory,
      directoryMs,
      ingestMs,
      reuseMs,
      medianMs: ms[30],
      maxMs: ms.at(-1),
      external,
      eventsRead,
      grantReads,
      violations,
      errors,
      empty,
      polls,
      timings,
      modes: modes.length,
      browser: browser.version(),
    }),
  );
} catch (error) {
  console.error(
    "Failure at",
    stage,
    error.name,
    ["layout", "window", "seek", "delivery", "extra download"].includes(
      error.message,
    )
      ? error.message
      : "check",
    errors,
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}
