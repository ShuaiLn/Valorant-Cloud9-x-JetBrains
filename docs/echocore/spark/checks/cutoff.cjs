// Local-only companion to cutoff.py. Change only the loopback port in the fixture helper.
const fs = require("fs"),
  path = require("path"),
  req = require("module").createRequire(path.resolve("package.json")),
  ts = req("typescript"),
  pw = req("playwright");
require.extensions[".ts"] = (m, f) =>
  m._compile(
    ts.transpileModule(
      fs.readFileSync(f, "utf8").replaceAll("127.0.0.1:5173", "127.0.0.1:5174"),
      {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.CommonJS,
        },
      },
    ).outputText,
    f,
  );
const match = req("@playwright/test");
Object.defineProperty(match, "expect", {
  value: match.expect.configure({ timeout: 45000 }),
});
const { deviceJourney } = req("./e2e/deviceJourney.ts"),
  baseURL = "https://127.0.0.1:5174";
const assert = req("assert/strict");
function monitor() {
  const log = (window.audit = []),
    add = (...a) => log.push([Math.round(performance.now()), ...a]);
  let live,
    n = 0,
    last = "";
  new MutationObserver(() => {
    const s = [
      !!document.querySelector(".ec-grid-progress"),
      !!document.querySelector(".ec-replay"),
      !!document.querySelector(".grid-notice"),
      !!document.querySelector(".ec-findings[aria-label] .ec-finding-link"),
      location.hash,
    ];
    if (JSON.stringify(s) !== last) {
      last = JSON.stringify(s);
      add("ui", ...s);
    }
  }).observe(document, { subtree: true, childList: true, attributes: true });
  window.Worker = class extends Worker {
    constructor(...args) {
      super(...args);
      const i = ++n;
      this.num = i;
      add("new", i);
      const register = this.addEventListener.bind(this);
      for (const name of ["error", "messageerror"])
        register(name, () => add("delivered", i, name));
      this.addEventListener = (name, ...params) => {
        add("registered", i, name);
        return register(name, ...params);
      };
      const post = this.postMessage.bind(this);
      this.postMessage = (m, ...rest) => {
        if (m.cmd === "connect") live = this;
        if (
          [
            "connect",
            "health",
            "cancelRun",
            "clear",
            "renew",
            "open",
            "invalidate",
          ].includes(m.cmd)
        )
          add("send", i, m.cmd, m.stamp?.generation);
        return post(m, ...rest);
      };
      const kill = this.terminate.bind(this);
      this.terminate = () => {
        add("terminate", i);
        return kill();
      };
    }
  };
  window.failWorker = (kind) => {
    const w = live,
      signal = () => {
        add("inject", w.num);
        w.dispatchEvent(new MessageEvent("messageerror"));
      };
    add("fault", w.num, kind);
    if (kind === "terminate-first" || kind === "silent") w.terminate();
    if (kind !== "silent") signal();
    if (kind === "error-first") w.terminate();
    if (kind === "repeat") {
      signal();
      signal();
    }
  };
}

async function vault(mode) {
  const name = (await indexedDB.databases()).find((x) =>
    x.name.startsWith("match-room-"),
  )?.name;
  if (!name) return { records: 0 };
  const db = await new Promise((ok, no) => {
    const r = indexedDB.open(name);
    r.onsuccess = () => ok(r.result);
    r.onupgradeneeded = () => r.transaction.abort();
    r.onerror = () => (r.error.name === "AbortError" ? ok(null) : no(r.error));
  });
  if (!db) return { records: 0 };
  try {
    return await new Promise((ok, no) => {
      const tx = db.transaction("vault", "readwrite"),
        s = tx.objectStore("vault");
      if (mode === "seed")
        s.put({
          key: "round/test-revoked",
          body: new ArrayBuffer(1),
          until: 1,
        });
      const q = s.getAllKeys();
      let counts;
      q.onsuccess = () => {
        counts = {
          records: q.result.length,
          rounds: q.result.filter((x) => x.startsWith("round/")).length,
          expiredSentinel: q.result.includes("round/test-revoked"),
        };
      };
      tx.oncomplete = () => ok(counts);
      tx.onabort = no;
    });
  } finally {
    db.close();
  }
}

(async () => {
  const engine = process.argv[2],
    mode = process.argv[3],
    b = await pw[engine].launch(),
    context = await b.newContext({
      baseURL,
      ignoreHTTPSErrors: true,
      reducedMotion: "reduce",
      serviceWorkers: "block",
    }),
    page = await context.newPage();
  const r = { engine, mode, stage: "journey", errors: 0 };
  page.on("pageerror", () => r.errors++);
  try {
    await page.addInitScript(monitor);
    const stats = await deviceJourney(context, page, baseURL, 1, false, {});
    r.pre = await page.evaluate(vault);
    await page
      .locator(".ec-findings[aria-label] .ec-finding-link")
      .first()
      .waitFor();
    if (mode === "consent") {
      r.stage = "consent";
      await page.evaluate(() => (location.hash = "settings/data"));
      await page.getByText("Withdraw consent", { exact: true }).click();
      const started = Date.now();
      await page.getByText("Confirm withdrawal", { exact: true }).click();
      await match.expect
        .poll(async () => (await page.evaluate(vault)).records, {
          timeout: 12000,
        })
        .toBe(0);
      r.ms = Date.now() - started;
      r.after = await page.evaluate(vault);
      await page.reload();
      await page
        .getByRole("button", { name: "Accept terms and load directory" })
        .first()
        .waitFor({ timeout: 10000 });
      assert.equal(page.workers().length, 0);
      assert(
        await page.evaluate(
          () => localStorage.getItem("echocore.grid.consent.v1") === null,
        ),
      );
      r.restored = await page.evaluate(vault);
      assert.equal(r.restored.records, 0);
      assert.equal(r.errors + stats.violations, 0);
      r.purge = "PASS";
      return;
    }
    r.stage = "signal";
    console.log("CUT");
    await new Promise((ok) => process.stdin.once("data", ok));
    process.stdin.pause();
    const start = Date.now();
    if (mode === "policy") {
      const denied = page.waitForResponse((r) =>
        r.url().endsWith("/device/access"),
      );
      await page.reload();
      assert.equal((await (await denied).json()).enabled, false);
      await match.expect
        .poll(async () => (await page.evaluate(vault)).records, {
          timeout: 12000,
        })
        .toBe(0);
      r.ms = Date.now() - start;
      r.after = await page.evaluate(vault);
      const restore = page.waitForResponse((r) =>
        r.url().endsWith("/device/access"),
      );
      await page.reload();
      assert.equal((await (await restore).json()).enabled, false);
      r.restored = await page.evaluate(vault);
      assert.equal(r.restored.records, 0);
      assert.equal(page.workers().length, 0);
      assert.equal(await page.locator(".ec-replay").count(), 0);
      assert.equal(stats.violations + r.errors, 0);
      r.purge = "PASS";
      return;
    }
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    const login = page.getByLabel("Access code");
    await login.waitFor({ timeout: 15000 });
    await page.waitForFunction(
      () => window.audit.some((x) => x[1] === "terminate"),
      undefined,
      { timeout: 12000 },
    );
    r.shutdown = await page.evaluate(() =>
      window.audit.filter((x) => ["terminate", "send"].includes(x[1])),
    );
    await match.expect
      .poll(async () => (await page.evaluate(vault)).records, {
        timeout: 12000,
      })
      .toBe(0);
    r.ms = Date.now() - start;
    r.after = await page.evaluate(vault);
    r.stage = "reload";
    await page.reload();
    await login.waitFor();
    assert.equal(page.workers().length, 0);
    r.restored = await page.evaluate(vault);
    r.ui = await page.evaluate(() => [
      !!document.querySelector(".ec-replay"),
      !!document.querySelector(".ec-finding-link"),
      window.audit.some((x) => x[3] === "open"),
    ]);
    r.events = stats.events;
    r.violations = stats.violations;
    assert(r.pre.rounds > 0);
    assert.equal(r.violations + r.errors, 0);
    assert(!r.ui.some(Boolean));
    assert(r.shutdown.some((x) => x[1] === "terminate"));
    r.access = "PASS";
    r.purge = r.restored.records ? "FAIL" : "PASS";
    if (r.purge === "FAIL") process.exitCode = 1;
  } catch (e) {
    r.reason = e.name;
    r.line = e.stack?.match(/cutoff.cjs:\d+|deviceJourney\.ts:\d+/)?.[0];
    process.exitCode = 2;
  } finally {
    fs.writeFileSync(
      path.join(process.env.TEMP, "cut-" + engine + "-" + mode + ".json"),
      JSON.stringify(r),
    );
    console.log(engine, mode, r.access, r.purge, r.reason, r.line);
    await b.close();
  }
})().catch((e) => {
  console.log(e.name);
  process.exitCode = 2;
});
