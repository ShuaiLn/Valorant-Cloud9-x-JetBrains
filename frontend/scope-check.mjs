// Private on-device integration check. Route checks reject device identifiers and uploads.
import { chromium, expect } from "@playwright/test";
import { existsSync } from "node:fs";
import { readFileSync } from "node:fs";
const { origin, series, judge, team, pair, other, protection, deployed = false } = JSON.parse(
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
  client: deployed ? "Protected Preview" : protection ? "Local bundle with Preview API" : "Local",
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
  if (deployed) {
    if (!protection) throw Error("Protected origin required");
    const response = await ctx.request.get(origin, {
      maxRedirects: 0,
      headers: {
        "x-vercel-protection-bypass": protection,
        "x-vercel-set-bypass-cookie": "true",
      },
    });
    const cookies = await ctx.cookies();
    if (response.status() !== 307 || !cookies.length ||
        cookies.some(c => !c.secure || !c.httpOnly || c.domain !== new URL(origin).hostname))
      throw Error("Protected access unavailable");
  }
  await ctx.route("**/*", (route) => {
    const req = route.request(),
      u = new URL(req.url()),
      headers = req.headers();
    if (
      protection && !deployed &&
      u.origin === origin &&
      (u.pathname === "/" || /^\/assets\/[\w.-]+\.(js|css)$/.test(u.pathname))
    ) {
      const path =
        "frontend/dist" + (u.pathname === "/" ? "/index.html" : u.pathname);
      if (!existsSync(path)) throw Error("Missing built asset");
      return route.fulfill({ path });
    }
    if (
      u.origin === origin &&
      ![series, ...pair].some((s) => u.href.includes(s)) &&
      !u.href.includes("device%3A") &&
      (req.method() === "GET" || u.pathname === "/api/v1/auth/access-code")
    )
      return protection && !deployed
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
      if (deployed) {
        if (u.pathname.includes("/events_")) result.files++;
        return route.continue();
      }
      const home = "D:/ValorantIntelligenceData/",
        rev = "af2355877299e99b27e247951415e6fb5a40fc82";
      const tree = JSON.parse(
        readFileSync(home + "manifests/" + rev + ".json", "utf8"),
      );
      const path = u.pathname.split(rev + "/")[1];
      const file = tree[path];
      if (path?.includes("/events_")) result.files++;
      const headersOut = { "access-control-allow-origin": "*" };
      if (u.hostname === "api.github.com")
        return route.fulfill({
          json: { tree: Object.values(tree), sha: rev, truncated: false },
          headers: headersOut,
        });
      if (file) {
        const cached =
          home +
          (path.endsWith(".csv")
            ? "metadata/" + file.sha + ".csv"
            : path.endsWith(".zst")
              ? "compressed/grid/" + file.sha + ".zst"
              : "metadata/" + file.sha + ".txt");
        if (existsSync(cached))
          return route.fulfill({ path: cached, headers: headersOut });
      }

      return route.continue();
    }
    if (
      ["https://valorant-api.com", "https://media.valorant-api.com"].includes(
        u.origin,
      ) &&
      req.method() === "GET" &&
      !headers.referer &&
      !headers.cookie &&
      !u.href.includes(series)
    )
      return route.continue();
    result.violations++;
    console.error("Blocked route", u.origin === origin ? u.pathname.split("/").slice(0,4).join("/") : "external");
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
          if (data?.groups) {
            const g = data.groups[0];
            window.audit.multi = g.series;
            window.audit.groups = data.groups.length;
            Object.assign(window.audit, {
              cells: g.cellCount,
              points: g.sampleCount,
              contributions: g.count,
              reconstructed: g.reconstructed,
              requested: g.requested,
              observed: g.observed,
            });
          }
          if (data?.utility)
            Object.assign(window.audit, {
              casts: data.utility.casts,
              missing: data.utility.missingContext,
              ready: data.utility.priorReady,
              matched: data.utility.strict.matched,
            });
          if (data && typeof data === "object")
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
  page.on("response", (r) => {
    const url = new URL(r.url());
    if (
      url.origin === origin &&
      url.pathname.startsWith("/api/") &&
      r.status() >= 400
    ) {
      const initialSession =
        r.status() === 401 &&
        url.pathname === "/api/v1/auth/session" &&
        !result.grants.length;
      if (!initialSession) {
        result.errors++;
        console.error(
          "API request failed",
          url.pathname.split("/").slice(0, 4).join("/"),
          r.status(),
        );
      }
    }
  });
  page.on("pageerror", () => result.errors++);
  page.on("requestfailed", (r) => {
    if (r.url().startsWith("https://"))
      console.error(new URL(r.url()).hostname, r.failure()?.errorText);
  });
  page.on("worker", (w) =>
    w
      .evaluate(() => self.addEventListener("message", () => {}))
      .catch(() => {}),
  );
  page.on("response", (r) => {
    if (r.url().startsWith("https:") && !r.ok())
      console.error(new URL(r.url()).hostname, r.status());
    if (r.url().endsWith("/device/access")) result.grants.push(r.status());
  });
  await page.goto(origin + "/#explorer");
  await page.getByLabel("Access code").fill(judge);
  await page.getByRole("button", { name: "Enter Match Room" }).press("Enter");
  const access = page.getByRole("region", { name: "GRID access" });
  const panel = page.getByRole("region", { name: "GRID device workspace" });
  const own = page.getByRole("combobox", { name: "Own team", exact: true });
  const connect = async () => {
    await access.getByRole("checkbox").press("Space");
    await access.getByText("Load GRID directory").press("Enter");
    await own
      .selectOption("device:" + team, { timeout: 30000 })
      .catch(async (err) => {
        console.error(
          "Directory",
          await own.count(),
          await page.locator('option[value="device:' + team + '"]').count(),
          (await access.innerText()).split("\n")[1],
          (await access.innerText()).split("\n").at(-1).slice(0, 90),
        );
        throw err;
      });
    const pick = page.getByLabel("Series to inspect").first();
    await pick.selectOption(series);
    await page.getByLabel("Only this series").check();
    await page.getByText("Apply selection", { exact: true }).press("Enter");
    await expect(panel.getByText("Replay", { exact: true })).toBeVisible();
  };
  stage = "consent";
  await access.getByText("Open device workspace").press("Enter");
  await expect(access.getByText("Load GRID directory")).toBeDisabled();
  stage = "directory";
  await connect();
  stage = "replay";
  const start = performance.now();
  await panel.getByText("Replay", { exact: true }).click();
  const lanes = panel.getByRole("region", { name: "Replay participants" });
  await expect(lanes.locator("tbody tr")).toHaveCount(10, { timeout: 60000 });
  await panel.getByLabel("Replay position layer").selectOption("living");
  await panel.getByLabel("Replay position layer").selectOption("all");
  result.openMs = Math.round(performance.now() - start);
  const map = panel.getByRole("combobox", { name: "Device map" });
  const id = await map
    .locator("option")
    .evaluateAll(
      (opts) => opts.find((o) => o.textContent.includes("haven")).value,
    );
  await map.selectOption(id);
  await panel
    .getByRole("combobox", { name: "Device round" })
    .selectOption({ index: 1 });
  await page.evaluate(() => (location.hash = "data"));
  stage = "coverage";
  await expect(
    panel.getByText(/complete ten-player XY snapshot/).first(),
  ).toBeVisible();
  await expect(panel.getByRole("combobox", { name: "Device map" })).toHaveValue(
    id,
  );
  await expect(
    panel.getByRole("combobox", { name: "Device round" }),
  ).toHaveValue("2");
  await page.evaluate(() => (location.hash = "analysis"));
  await expect(
    page.getByText("Diagnostics · Reference workload"),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Reference workload" }),
  ).toHaveCount(0);
  stage = "density";
  const before = performance.now();
  await page.evaluate(() => (location.hash = "tactical/heatmaps"));
  await expect(panel.locator(".density canvas").first()).toBeVisible({
    timeout: 25000,
  });
  result.renderMs = Math.round(performance.now() - before);
  const choose = panel.getByRole("combobox", {
    name: "Historical participant",
  });
  await choose.selectOption({ index: 1 });
  await expect(panel.getByText(/1215.33 s eligible/)).toBeVisible();
  const heat = panel.getByRole("region", { name: "Position heatmap" });
  const control = (name) => heat.getByRole("combobox", { name, exact: true });
  const read = async () => {
    await expect(heat.locator(".density canvas").first()).toBeVisible();
    return page.evaluate(() => ({ ...window.audit }));
  };
  const observed = await read();
  await expect(control("Visualization")).toHaveValue("kde");
  await expect(heat.getByLabel("Evidence markers")).not.toBeChecked();
  const opt = heat.getByLabel("Show Approximate Overlay");
  await expect(opt).toBeEnabled({ timeout: 15000 });
  await opt.check();
  await expect(heat.locator(".map-mode strong")).toHaveText(
    "Approximate Overlay",
    { timeout: 15000 },
  );
  await opt.uncheck();
  await heat.getByText(/Gaps in sampled time/).click();
  await expect(heat.getByRole("region", { name: "Empty sampling windows" })
    .locator("tbody tr").first()).toBeVisible();
  await control("Visualization").selectOption("kde");
  await heat.getByLabel(/Smoothing radius/).press("ArrowRight");
  await heat.getByLabel(/Opacity/).press("ArrowLeft");
  await control("Intensity scaling").selectOption("Logarithmic");
  const styled = await read();
  if (
    styled.observed !== observed.observed ||
    styled.points !== observed.points ||
    styled.cells !== observed.cells
  )
    throw Error("Styling changed support");
  await control("Grid resolution").selectOption("100");
  if ((await read()).observed !== observed.observed)
    throw Error("Grid changed sampled time");
  await control("Sampling interval").selectOption("250");
  await read();
  await control("Sampling interval").selectOption("500");
  await control("Grid resolution").selectOption("200");
  await heat.getByLabel("Exclude buy phase").uncheck();
  if ((await read()).requested <= observed.requested)
    throw Error("Missing freeze time");
  await heat.getByLabel("Exclude buy phase").check();
  await control("Heatmap metric").selectOption("observations");
  const all = await read();
  if (all.observed !== 0 || all.points < observed.points)
    throw Error("All-state coverage");
  await control("Heatmap metric").selectOption("exposure");
  await heat.getByText("Zoom in").click();
  await heat.locator(".density canvas").press("ArrowRight");
  await panel.getByText(/Ordered position samples/).click();
  await expect(
    panel
      .getByRole("region", { name: "Observed position samples" })
      .locator("tbody tr")
      .first(),
  ).toBeVisible();
  result.peakMainHeap = await page.evaluate(
    () => performance.memory.usedJSHeapSize,
  );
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
  stage = "event navigation";
  await page.setViewportSize({ width: 1366, height: 840 });
  await panel
    .getByRole("region", { name: "Observed position samples" })
    .getByRole("button")
    .first()
    .click();
  await expect(lanes.locator("tbody tr")).toHaveCount(10);
  await expect(panel.getByRole("combobox", { name: "Device map" })).toHaveValue(
    id,
  );
  stage = "shared heatmaps";
  for (const target of ["team", "player", "opponent", "tactical/heatmaps"]) {
    await page.evaluate((route) => (location.hash = route), target);
    await expect(heat.locator(".density canvas").first()).toBeVisible();
    await control("Heatmap metric").selectOption("kills");
    await read();
    await control("Heatmap metric").selectOption("deaths");
    await read();
    await control("Heatmap metric").selectOption("exposure");
    await read();
  }
  stage = "scouting";
  await panel.getByText("Analyze opened series").click();
  await expect(
    panel.getByRole("button", { name: "Effectiveness", exact: true }),
  ).toBeVisible();
  stage = "reuse";
  await page.evaluate(() => (location.hash = "explorer"));
  await access.getByRole("checkbox").uncheck();
  await expect(own).toHaveValue("");
  await connect();
  await panel.getByText("Replay", { exact: true }).click();
  await page.waitForFunction(() => window.audit.reused);
  await expect(lanes.locator("tbody tr")).toHaveCount(10);
  Object.assign(result, await page.evaluate(() => window.audit));
  await page.evaluate(() => (location.hash = "explorer"));
  stage = "independent selection";
  await own.selectOption("device:" + other);
  for (const s of pair) {
    await page.getByLabel("Series to inspect").first().selectOption(s);
    await page
      .getByText("Include inspected series in this team sample")
      .click();
  }
  await page.getByText("Global filters").click();
  await page.getByRole("textbox", { name: "Map", exact: true }).fill("haven");
  await page.getByText("Apply selection", { exact: true }).click();
  await page.evaluate(() => (location.hash = "analysis"));
  stage = "cancel";
  await panel.getByText("Process selected series").click();
  await expect(panel.locator("progress")).toBeVisible();
  await page.waitForFunction(
    () => Number(document.querySelector(".content .panel progress")?.value) > 0,
  );
  await panel.getByText("Cancel processing").click();
  await expect(panel.getByText(/Processing cancelled/)).toBeVisible();
  stage = "resume";
  await panel.getByText("Process selected series").click();
  await expect(panel.getByText(/2 \/ 2 series indexed/)).toBeVisible({
    timeout: 65000,
  });
  stage = "combine";
  await page.evaluate(() => (location.hash = "tactical/heatmaps"));
  await control("Compare with").selectOption({ index: 1 });
  await control("Comparison series and map").selectOption({ index: 1 });
  await control("Comparison round side").selectOption("defender");
  await expect(heat.locator(".density canvas")).toHaveCount(2);
  await panel.getByLabel(/Combine indexed/).check();
  await page.waitForFunction(() => window.audit.multi === 2);
  await panel
    .getByRole("combobox", { name: "Compare with" })
    .selectOption({ index: 1 });
  await page.waitForFunction(() => window.audit.groups === 2);
  Object.assign(
    result,
    await page.evaluate(() => ({
      multi: window.audit.multi,
      groups: window.audit.groups,
      maxBytes: window.audit.maxBytes,
    })),
  );
  await page.evaluate(() => (location.hash = "explorer"));
  stage = "switch indexed series";
  await page.evaluate(() => (location.hash = "tactical/heatmaps"));
  const selected = panel.getByRole("combobox", { name: "Selected series" });

  const prior = await selected.inputValue();
  await selected.selectOption(pair.find((x) => x !== prior));
  await expect(panel.getByText(/Indexed observations reused/)).toBeVisible({
    timeout: 18000,
  });
  await expect(panel.locator(".density canvas").first()).toBeVisible();
  result.switched = result.files === 3;
  await page.evaluate(() => (location.hash = "explorer"));
  await access.getByText("Delete device cache").click();
  await expect(access.getByText(/Device cache deleted/)).toBeVisible();
  if (
    result.errors ||
    result.violations ||
    !result.switched ||
    result.files !== 3 ||
    result.maxBytes > 524288 ||
    !result.grants.length ||
    result.grants.some((n) => n !== 200) ||
    !result.points ||
    !result.casts
  )
    throw Error();
  console.log(JSON.stringify(result));
} catch (e) {
  console.error(
    "Check stopped",
    stage,
    e.name,
    e.message.split("\n")[0].slice(0, 80),
    e.message.includes("strict mode"),
    result,
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}
