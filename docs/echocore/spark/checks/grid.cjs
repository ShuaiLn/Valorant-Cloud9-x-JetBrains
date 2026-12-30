// Launch through the disposable HTTPS harness from frontend. Fixture network
// is restricted by deviceJourney. Record counts only.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const req = require("module").createRequire(path.resolve("package.json")),
  pw = req("playwright"),
  ts = req("typescript");
require.extensions[".ts"] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    }).outputText,
    f,
  );
const test = req("@playwright/test"),
  expect = test.expect.configure({ timeout: 20000 });
Object.defineProperty(test, "expect", { value: expect });
const { deviceJourney } = req("./e2e/deviceJourney.ts");
const baseURL = "https://127.0.0.1:5173",
  dir = process.env.TEMP;
async function loss(mode) {
  const name = (await indexedDB.databases()).find((d) =>
    d.name?.startsWith("match-room-"),
  ).name;
  const db = await new Promise((ok, no) => {
    const r = indexedDB.open(name);
    r.onsuccess = () => ok(r.result);
    r.onerror = no;
  });
  await new Promise((ok, no) => {
    const tx = db.transaction("vault", "readwrite"),
      s = tx.objectStore("vault"),
      r = s.getAllKeys();
    r.onsuccess = () => {
      const round = r.result.find((k) => k.startsWith("round/"));
      if (mode === "eviction") {
        for (const k of r.result) if (!k.startsWith("directory/")) s.delete(k);
        return;
      }
      if (mode === "redundant") {
        s.delete(r.result.find((k) => k.startsWith("raw/")));
        return;
      }
      if (mode === "index") s.delete("index");
      else if (mode === "corrupt") {
        const read = s.get(round);
        read.onsuccess = () =>
          s.put({ ...read.result, body: new ArrayBuffer(18) });
      } else s.delete(round);
      const source = r.result.find((k) => k.startsWith("raw/"));
      if (mode === "both" && source) s.delete(source);
    };
    tx.oncomplete = ok;
    tx.onabort = no;
  });
  db.close();
  if (mode === "eviction")
    window.testReader.dispatchEvent(new MessageEvent("messageerror"));
  else for (let i = 0; i < 3; i++) window.dispatchEvent(new Event("online"));
}
function monitor({ crash, restore }) {
  const legacy = () =>
    /Device access ended|The private selection was cleared|Authorization expired|Review access/.test(
      document.body?.textContent ?? "",
    );
  const prime = (restore && !sessionStorage.getItem("grid-test-ready")) ||
    sessionStorage.getItem("grid-cycle") === "ready";
  const trace = (window.trace = {
    workers: 0,
    retired: 0,
    opens: 0,
    findings: 0,
    failures: 0,
    commands: [],
    stages: [],
    frames: [],
    input: [],
    dialogs: 0,
  });
  for (const type of ["pointerdown", "pointerup", "click", "focusin"]) {
    document.addEventListener(type, (event) => {
      const el = event.target.closest("dialog button");
      if (!el) return;
      trace.input.push({
        type,
        ms: performance.now(),
        retry: el.textContent.trim() === "Retry",
        disabled: el.disabled,
        open: trace.opens,
      });
    }, true);
  }
  new MutationObserver(() => {
    if (legacy()) trace.legacy = true;
    const bar = document.querySelector(".ec-grid-progress");
    const state = bar
      ? (bar.getAttribute("aria-valuenow") ?? "unknown")
      : "absent";
    if (trace.stages.at(-1) !== state) {
      trace.stages.push(state);
      trace.frames.push({
        ms: performance.now(),
        state,
        top: bar?.getBoundingClientRect().top,
        name: bar?.getAttribute("aria-label"),
        stage: document.getElementById("grid-stage")?.textContent,
      });
    }
    trace.dialogs = Math.max(
      trace.dialogs,
      document.querySelectorAll("dialog[open]").length,
    );
  }).observe(document, { attributes: true, childList: true, subtree: true });
  window.Worker = class extends Worker {
    constructor(...args) {
      super(...args);
      trace.workers++;
      const terminate = this.terminate.bind(this);
      this.terminate = () => {
        trace.retired++;
        terminate();
      };
      window.testReader = this;
      const send = this.postMessage.bind(this);
      this.postMessage = (m, ...options) => {
        trace.commands.push(m.cmd);
        const fail = () => {
          const msg = () =>
            this.dispatchEvent(
              new MessageEvent("message", {
                data: { id: m.id, stamp: m.stamp, error: "timeout" },
              }),
            );
          window.oldFailure = msg;
          setTimeout(msg, 90);
        };
        if (m.cmd === "open" && ++trace.opens === 1 && crash && !prime) {
          window.disconnect = () =>
            this.dispatchEvent(new MessageEvent("messageerror"));
          return;
        }
        if (m.cmd === "open" && window.deferOpen) {
          window.deferOpen = false;
          window.staleOpen = () =>
            this.dispatchEvent(
              new MessageEvent("message", {
                data: { id: m.id, stamp: m.stamp, error: "missing" },
              }),
            );
          return;
        }
        if (
          !prime &&
          m.cmd === "findings" &&
          !m.value?.revision &&
          ++trace.findings <= 2
        )
          return fail();
        if (m.cmd === "repair" && window.delayRepair) {
          window.oldRepair = () =>
            this.dispatchEvent(
              new MessageEvent("message", {
                data: { id: m.id, stamp: m.stamp, error: "missing" },
              }),
            );
          return;
        }
        if (m.cmd === "repair" && window.failRepair) {
          window.failRepair = false;
          trace.failures++;
          return fail();
        }
        send(m, ...options);
      };
    }
  };
}
async function run(engine, build, mode = "loss") {
  const warm = mode === "warm";
  const count = mode === "multi" || mode === "manyWarm" ? 4 : 1;
  const browser = await pw[engine].launch();
  const file = path.join(
    dir,
    "grid-" + build + "-" + mode + "-" + engine + "-" + Date.now(),
  );
  const report = { engine, build, version: browser.version(), samples: [] };
  try {
    for (const width of [
      warm || mode === "manyWarm" || process.argv.includes("--narrow")
        ? 360
        : 1440,
    ]) {
      const ctx = await browser.newContext({
        baseURL,
        ignoreHTTPSErrors: true,
        serviceWorkers: "block",
        viewport: { width, height: width === 360 ? 800 : 900 },
        reducedMotion: width === 360 ? "reduce" : "no-preference",
      });
      const page = await ctx.newPage();
      page.setDefaultTimeout(18000);
      const r = { width, stage: "start" };
      const watchdog = setTimeout(() => {
        console.log(engine, width, "timeout", r.stage);
        void ctx.close();
      }, mode === "cycles" ? 900000 : 160000);
      report.samples.push(r);
      await page.addInitScript(monitor, {
        crash: true,
        restore: warm || mode === "manyWarm",
      });
      // Hold the third fixture response while observing the real two-unit stage.
      await page.route("**/meta/games.csv", async (route) => {
        const bar = page.getByRole("progressbar", { name: "Loading GRID" });
        await expect(bar).toHaveAttribute("aria-valuenow", "40");
        await expect(page.locator("#grid-stage")).toContainText("2 of 5");
        await bar.screenshot({
          path: file + "-" + width + "-bar.png",
          animations: "disabled",
        });
        await route.fallback();
      });
      await page.addInitScript(
        (mode) => localStorage.setItem("appearance", mode),
        width === 360 ? "dark" : "light",
      );
      if (build !== "dist") {
        await page.route(baseURL + "/", (route) =>
          route.fulfill({ path: path.join(dir, build, "index.html") }),
        );
        await page.route(baseURL + "/assets/*", (route) => {
          const asset = path.basename(new URL(route.request().url()).pathname);
          return route.fulfill({
            path: path.join(dir, build, "assets", asset),
          });
        });
      }
      try {
        const start = Date.now();
        const restored = warm || mode === "manyWarm";
        if (restored) {
          r.stage = "prime";
          const first = await deviceJourney(
            ctx,
            page,
            baseURL,
            count,
            false,
            {},
          );
          assert(await first.paired());
          await page.evaluate(() =>
            sessionStorage.setItem("grid-test-ready", "1"),
          );
          await page.reload();
          await expect(page).toHaveURL(/#selection$/);
          await expect(page.locator(".ec-replay")).toHaveCount(0);
          await expect(page.locator(".ec-target.opponent")).toBeVisible();
        }
        const stats = await deviceJourney(ctx, page, baseURL, count, false, {
          warm: restored,
          async after() {
            r.stage = "stall";
            const dialog = page.locator(".ec-preparing");
            await page.waitForFunction(() => !!window.disconnect);
            await expect(dialog.locator("output")).toHaveText(
              count === 4 ? "14%" : "25%",
            );
            r.stall = await dialog.locator("output").textContent();
            await page.waitForTimeout(300);
            await page.evaluate(() => window.disconnect());
            const retry = page
              .getByRole("dialog")
              .getByRole("button", { name: "Retry", exact: true });
            await retry.click({ timeout: 30000 });
            r.stage = "retry-start";
            await expect.poll(() => page.evaluate(() => window.trace.opens)).toBe(2);
          },
        });
        r.startMs = Date.now() - start;
        r.stage = "findings";
        const retry = page.locator("[data-findings-retry]").first();
        const clicks = (button) =>
          button.evaluate((b) => {
            for (let i = 0; i < 5; i++) b.click();
          });
        await clicks(retry);
        await expect
          .poll(() => page.evaluate(() => window.trace.findings))
          .toBe(2);
        await expect(retry).toBeVisible();
        await clicks(retry);
        await page.locator(".ec-finding-link").first().waitFor();
        const replay = page.locator(".ec-replay"),
          bar = page.locator(".ec-grid-progress");
        await expect
          .poll(() => page.evaluate(() => window.trace.findings))
          .toBe(3);
        await expect(retry).toHaveCount(0);
        if (count === 1) {
          r.stage = "advance";
          const forward = replay
            .getByRole("button", { name: /^Chronological events/ })
            .first();
          await forward.press("Enter");
          await page.getByRole("listbox",{name:"Chronological events"}).getByRole("option").nth(2).click();
          await expect(replay).toHaveAttribute("data-index", "1");
        }
        const index = await replay.getAttribute("data-index");
        r.index = index;
        await page.evaluate(() => window.oldFailure?.());
        await expect(retry).toHaveCount(0);
        if (count > 1) {
          r.stage = "race";
          const opener = page.locator(".ec-match-open"),
            label = await opener.getAttribute("aria-label");
          await page.evaluate(() => (window.deferOpen = true));
          await opener.click();
          const list = page.locator(".ec-score-list");
          await list
            .locator("section")
            .last()
            .getByRole("button")
            .first()
            .click();
          await page.waitForFunction(() => !!window.staleOpen);
          await opener.click();
          await list.locator("[aria-current=true]").click();
          await page.evaluate(() => window.staleOpen());
          await expect(page.locator(".ec-score")).toHaveAttribute(
            "aria-busy",
            "false",
          );
          await expect(opener).toHaveAttribute("aria-label", label);
          await expect(replay).toBeVisible();
          assert(await stats.paired());
          assert.equal(stats.events, restored ? count - 1 : count);
          r.stage = "ok";
          continue;
        }
        const original = stats.events;
        const initial = await page.evaluate(() => window.trace);
        assert(initial.stages.includes("unknown"));
        if (!restored)
          assert(
            initial.frames.some(
              (f) =>
                f.state === "40" &&
                f.top === 0 &&
                f.name === "Loading GRID" &&
                f.stage.includes("2 of 5"),
            ),
          );
        assert.equal(initial.stages.at(-1), "absent");
        r.stage = "loss";
        for (const fault of ["round", "corrupt", "index"]) {
          r.stage = fault;
          const repairs = () =>
            page.evaluate(
              () => window.trace.commands.filter((c) => c === "repair").length,
            );
          const previous = await repairs();
          await page.evaluate(loss, fault);
          await expect.poll(repairs).toBe(previous + 1);
          await expect(replay).toHaveAttribute("data-index", index);
          await expect(bar).toHaveCount(0);
          assert.equal(stats.events, original);
          assert(await stats.paired());
        }
        if (mode === "eviction") {
          r.stage = "redundant";
          await page.evaluate(loss, "redundant");
          await page.waitForTimeout(500);
          await expect(replay).toHaveAttribute("data-index", index);
          await expect(
            page.getByRole("dialog", { name: "GRID Data Unavailable" }),
          ).toHaveCount(0);
        }
        r.stage = "worker";
        await page.evaluate(() =>
          window.testReader.dispatchEvent(new MessageEvent("messageerror")),
        );
        await expect
          .poll(() =>
            page.evaluate(
              () => window.trace.commands.filter((c) => c === "connect").length,
            ),
          )
          .toBeGreaterThanOrEqual(3);
        await expect(replay).toHaveAttribute("data-index", index);
        assert.equal(stats.events, original);
        r.stage = "loss";
        await page.evaluate(loss, "both");
        const recovery = page.getByRole("dialog", {
          name: "GRID Data Unavailable",
        });
        const reload = recovery.getByRole("button", {
          name: "Reload GRID Data",
        });
        await expect(reload).toBeFocused();
        await expect(recovery).toHaveAccessibleDescription(
          /Some required match data/,
        );
        r.rect = await recovery.boundingBox();
        assert(r.rect.x >= 0 && r.rect.x + r.rect.width <= width);
        await recovery.screenshot({
          path: file + "-" + width + ".png",
          animations: "disabled",
        });
        await page.keyboard.press("Escape");
        await expect(recovery).toHaveCount(0);
        await page
          .getByRole("button", { name: "Resume GRID recovery" })
          .press("Enter");
        r.stage = "resume";
        const memory = async () => {
          await page.evaluate(() => new Promise(resolve =>
            requestAnimationFrame(() => requestAnimationFrame(resolve))));
          return page.evaluate(() => ({
            heap: performance.memory?.usedJSHeapSize ?? null,
            nodes: document.getElementsByTagName("*").length,
            canvases: document.querySelectorAll("canvas").length,
            workers: window.trace.workers - window.trace.retired,
            dialogs: document.querySelectorAll("dialog[open]").length,
            progress: document.querySelectorAll(".ec-grid-progress").length,
          }));
        };
        r.retries = [];
        for (let i = 1; i <= (mode === "cycles" ? 21 : 1); i++) {
          const before = await memory();
          await page.evaluate(() => (window.failRepair = true));
          await clicks(reload);
          await expect(recovery.getByRole("alert")).toBeVisible();
          await expect(reload).toBeEnabled();
          assert.equal(await page.evaluate(() => window.trace.failures), i);
          await expect(bar).toHaveCount(0);
          assert.equal(stats.events, original);
          const failed = await memory();
          assert.equal(failed.dialogs, 1);
          if (mode !== "cycles") break;
          await page.keyboard.press("Escape");
          await expect(recovery).toHaveCount(0);
          const closed = await memory();
          assert.equal(closed.dialogs + closed.progress, 0);
          await page.getByRole("button", { name: "Resume GRID recovery" }).press("Enter");
          await expect(reload).toBeFocused();
          r.retries.push({before, failed, closed, resumed:await memory()});
        }
        await reload.press("Enter");
        await expect(recovery).toHaveCount(0);
        await expect(replay).toHaveAttribute("data-index", index);
        await expect(bar).toHaveCount(0);
        assert.equal(stats.events, original + 1);
        await page.evaluate(() => window.oldFailure());
        await expect(recovery).toHaveCount(0);
        assert(await stats.paired());
        if (mode === "cycles") {
          // Restore the same encrypted unit. A refresh must not consume a new transfer.
          r.refreshes = [];
          await page.evaluate(() => sessionStorage.setItem("grid-cycle", "ready"));
          const bytes = stats.compressedBytes;
          const transfers = stats.events;
          for (let i = 0; i < 21; i++) {
            const before = await memory();
            await page.reload();
            await expect(page).toHaveURL(/#selection$/);
            await expect(page.locator(".ec-target.opponent")).toBeVisible();
            await expect(bar).toHaveCount(0);
            await expect(replay).toHaveCount(0);
            const closed = await memory();
            const entered = await deviceJourney(ctx, page, baseURL, 1, false, {warm:true, reenter:true});
            await expect(page.locator(".ec-finding-link").first()).toBeVisible();
            assert(await entered.paired());
            assert.equal(stats.events, transfers);
            assert.equal(stats.compressedBytes, bytes);
            assert.equal(stats.exceptions + stats.violations, 0);
            assert.equal(await page.evaluate(() => !!window.trace.legacy), false);
            const rendered = await memory();
            assert.equal(rendered.dialogs + rendered.progress, 0);
            r.refreshes.push({before,closed,rendered,events:stats.events-transfers});
            fs.writeFileSync(file + ".json", JSON.stringify(report));
          }
          r.stage = "ok";
          continue;
        }
        if (mode === "eviction") {
          r.stage = "eviction";
          await page.evaluate(loss, "eviction");
          await expect(recovery).toBeVisible();
          await expect(replay).toHaveCount(0);
          assert.equal(stats.events, original + 1);
          await clicks(reload);
          await expect(replay).toHaveAttribute("data-index", index);
          await expect(recovery).toHaveCount(0);
          assert.equal(stats.events, original + 2);
          assert(await stats.paired());
        }
        r.stage = "leave";
        await page.evaluate(loss, "both");
        await expect(recovery).toBeVisible();
        if (mode === "denied") {
          await page.route("**/device/access", (route) =>
            route.fulfill({ status: 403, json: { detail: "Denied" } }),
          );
          await reload.press("Enter");
          await expect(recovery).toHaveCount(0);
          await expect(replay).toHaveCount(0);
          assert.equal(stats.events, original + 1);
          r.stage = "ok";
          continue;
        }
        await page.evaluate(() => (window.delayRepair = true));
        await reload.press("Enter");
        await page.waitForFunction(() => !!window.oldRepair);
        await recovery
          .getByRole("button", { name: "Return to Selection" })
          .press("Enter");
        await page.evaluate(() => window.oldRepair());
        await expect(page).toHaveURL(/#selection$/);
        await expect(recovery).toHaveCount(0);
        await expect(bar).toHaveCount(0);
        await expect(
          page.getByText("Accept terms and load directory"),
        ).toHaveCount(0);
        r.events = stats.events;
        assert.equal(stats.exceptions + stats.violations, 0);
        r.stage = "ok";
      } finally {
        clearTimeout(watchdog);
        r.trace = await page.evaluate(() => window.trace).catch(() => null);
        fs.writeFileSync(file + ".json", JSON.stringify(report));
        console.log(engine, width, r.stage);
        assert(r.trace && !r.trace.legacy);
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
}
run(process.argv[2], process.argv[3], process.argv[4]).catch((e) => {
  console.log(
    e.name,
    e.stack
      .split("\n")
      .filter((l) => l.includes("grid.cjs:"))
      .map((l) => l.split("grid.cjs:").at(-1)),
  );
  process.exitCode = 1;
});
