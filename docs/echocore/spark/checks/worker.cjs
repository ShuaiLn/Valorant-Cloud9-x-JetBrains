// Local HTTPS only. Run through the temporary-identity launcher in verification.md.
// Cold and warm share an isolated context. Only timings and state flags leave the page.
const fs = require("fs"),
  path = require("path"),
  req = require("module").createRequire(path.resolve("package.json")),
  ts = req("typescript"),
  pw = req("playwright");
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

// Standalone Node runs do not load the project's Playwright expect timeout.
const test = req("@playwright/test");
Object.defineProperty(test, "expect", {
  value: test.expect.configure({ timeout: 45000 }),
});
const { deviceJourney } = req("./e2e/deviceJourney.ts"),
  baseURL = "https://127.0.0.1:5173";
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
      location.hash === "#analysis/replay" ? "#analysis/replay" : "other",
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
async function execute(engine, kind) {
  const b = await pw[engine].launch();
  const context = await b.newContext({
    baseURL,
    ignoreHTTPSErrors: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  const out = path.join(
    process.env.TEMP,
    "recovery-" + engine + "-" + kind + "-" + Date.now() + ".json",
  );
  const rows = [];
  try {
    for (const warm of [false, true]) {
      const page = await context.newPage(),
        r = {
          engine,
          kind,
          warm,
          version: b.version(),
          errors: 0,
          stage: "start",
        };
      rows.push(r);
      page.setDefaultTimeout(25000);
      page.on("pageerror", () => r.errors++);
      await page.addInitScript(monitor);
      try {
        const stats = await deviceJourney(context, page, baseURL, 1, false, {
          warm,
        });
        const ready = page
          .locator(".ec-findings[aria-label] .ec-finding-link")
          .first();
        await ready.waitFor({ timeout: 45000 });
        assert(await stats.paired());
        r.stage = "fault";
        r.before = stats.events;
        await page.evaluate((k) => window.failWorker(k), kind);
        await page.waitForFunction(
          () => {
            const a = window.audit;
            return (
              a.filter((x) => x[1] === "send" && x[3] === "connect").length >=
                2 &&
              document.querySelector(".ec-replay") &&
              document.querySelector(
                ".ec-findings[aria-label] .ec-finding-link",
              ) &&
              !document.querySelector(".ec-grid-progress")
            );
          },
          undefined,
          { timeout: 75000 },
        );
        r.stage = "verify";
        r.paired = await stats.paired();
        r.events = stats.events;
        r.violations = stats.violations;
        const a = await page.evaluate(() => window.audit),
          events = a.slice(a.findIndex((x) => x[1] === "fault"));
        assert.equal(
          events.filter((x) => x[1] === "send" && x[3] === "connect").length,
          1,
        );
        assert(events.some((x) => x[1] === "ui" && x[2]));
        assert(
          events
            .filter((x) => x[1] === "ui")
            .every((x) => x[6] === "#analysis/replay"),
        );
        if (!events.some((x) => x[1] === "delivered")) {
          assert(["terminate-first", "silent"].includes(kind));
          assert(
            events.some(
              (x) =>
                x[1] === "send" && x[2] === events[0][2] && x[3] === "health",
            ),
          );
        }
        assert(
          events.some((x) => x[1] === "terminate" && x[2] === events[0][2]),
        );
        assert(r.paired);
        assert.equal(stats.events, warm ? 0 : 1);
        assert.equal(stats.violations + r.errors, 0);
        if (kind === "repeat") {
          r.stage = "repeated-replacement";
          await page.evaluate(() => window.failWorker("message"));
          await page.waitForFunction(
            () =>
              window.audit.filter((x) => x[1] === "send" && x[3] === "connect")
                .length === 3 &&
              document.querySelector(".ec-replay") &&
              document.querySelector(
                ".ec-findings[aria-label] .ec-finding-link",
              ) &&
              !document.querySelector(".ec-grid-progress"),
            undefined,
            { timeout: 45000 },
          );
          assert(await stats.paired());
          assert.equal(stats.events, r.before);
          const second = await page.evaluate(() =>
            window.audit.slice(
              window.audit.findLastIndex((x) => x[1] === "fault"),
            ),
          );
          assert.equal(
            second.filter((x) => x[1] === "send" && x[3] === "connect").length,
            1,
          );
          assert(second.some((x) => x[1] === "ui" && x[2]));
          assert.equal(stats.violations + r.errors, 0);
        }
        r.status = "PASS";
      } catch (e) {
        r.status = "FAIL";
        r.reason = e.name;
        r.line = e.stack?.match(/worker\.cjs:\d+|deviceJourney\.ts:\d+/)?.[0];
        process.exitCode = 1;
      } finally {
        r.log = await page.evaluate(() => window.audit).catch(() => []);
        fs.writeFileSync(out, JSON.stringify(rows));
        console.log(engine, kind, warm, r.status, r.stage, r.reason || "");
        await page.close();
        await context.unrouteAll({ behavior: "wait" });
      }
    }
  } finally {
    await b.close();
  }
}
(async () => {
  const modes = [
    "terminate-first",
    "error-first",
    "message",
    "repeat",
    "silent",
  ];
  const cases = process.argv.slice(2);
  assert(
    process.env.EVIDENCE_SESSION &&
      process.env.TEMP &&
      /^[dD]:/.test(process.env.TEMP),
  );
  assert(cases.every((c) => modes.includes(c)));
  for (const kind of cases.length ? cases : modes)
    for (const e of ["webkit", "chromium", "firefox"]) await execute(e, kind);
})().catch((e) => {
  console.log(e.name);
  process.exitCode = 2;
});
