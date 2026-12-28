// Controlled transport in real dedicated Workers. Exercise the shipping Client's
// handlers and timers without creating a provider reservation or session.
const path = require("node:path"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const req = require("module").createRequire(path.resolve("package.json"));
const source = fs.readFileSync("src/echocore/services/device.ts", "utf8");
const script = req("esbuild").buildSync({
  stdin: {
    contents:
      'import {boundedRequest} from "./envelope"; import {sameRun} from "./transport"; export ' +
      source.slice(
        source.indexOf("class Client"),
        source.indexOf("export function useDevice"),
      ),
    resolveDir: path.resolve("src/echocore/services"),
    loader: "ts",
  },
  write: false,
  format: "esm",
  bundle: true,
}).outputFiles[0].text;
const fixture = `self.onmessage=({data:m})=>{
 if(!m.id)return;
 const reply={id:m.id,stamp:m.stamp,until:Date.now()/1000+5};
 self.postMessage({...reply,pct:14});
 if(m.value.interrupt)return;
 self.postMessage({...reply,...(m.value.failure?{error:"integrity"}:{data:{index:{sid:m.value.sid}}})});
}`;
async function cycle() {
  const { Client } = await import("/client.js");
  const count = (x) => new TextEncoder().encode(JSON.stringify(x)).length;
  const scope = Array.from({ length: 50 }, (_, i) => ({
    sid: String(i),
    team: "test",
    mapId: "m" + i,
    pending: false,
  }));
  const metrics = {
    live: 0,
    peak: 0,
    retired: 0,
    listeners: 0,
    peakListeners: 0,
    abort: 0,
    peakAbort: 0,
    progress: 0,
    errors: 0,
  };
  const message = () => metrics.progress++;
  const handlers = new Map();
  const change = (delta) => {
    metrics.listeners += delta;
    metrics.peakListeners = Math.max(metrics.peakListeners, metrics.listeners);
  };
  window.Worker = class extends Worker {
    constructor(...args) {
      super(...args);
      metrics.live++;
      metrics.peak = Math.max(metrics.peak, metrics.live);
      handlers.set(this, new Set());
    }
    addEventListener(type, listener, ...rest) {
      if (!handlers.get(this).has(type)) change(1);
      handlers.get(this).add(type);
      super.addEventListener(type, listener, ...rest);
    }
    removeEventListener(type, listener, ...rest) {
      if (handlers.get(this).delete(type)) change(-1);
      super.removeEventListener(type, listener, ...rest);
    }
    set onmessage(value) {
      change(Number(!!value) - Number(!!super.onmessage));
      super.onmessage = value;
    }
    terminate() {
      metrics.live--;
      metrics.retired++;
      super.terminate();
    }
  };
  const create = () => new Client(message, () => metrics.errors++);
  const release = (c) => c.close();
  const old = create();
  const before = performance.memory?.usedJSHeapSize ?? null;
  const ctrl = new AbortController();
  const add = ctrl.signal.addEventListener.bind(ctrl.signal),
    remove = ctrl.signal.removeEventListener.bind(ctrl.signal);
  ctrl.signal.addEventListener = (...args) => {
    metrics.abort++;
    metrics.peakAbort = Math.max(metrics.abort, metrics.peakAbort);
    add(...args);
  };
  ctrl.signal.removeEventListener = (...args) => {
    metrics.abort--;
    remove(...args);
  };
  const first = await old.call("open", { sid: "A" });
  const payload = { sid: "B", interrupt: true, scope };
  const pending = [
    old.call("open", payload, ctrl.signal),
    old.call("open", payload, ctrl.signal),
  ].map((p) => p.catch((e) => e.message));
  const peakPending = old.pending.size,
    referenceBytes =
      count([...old.pending.values()].map((x) => [x.cmd, x.stamp])) +
      count(payload) +
      count(first);
  const buffer = new Uint8Array(524288);
  buffer.fill(1);
  const replacement = create();
  const overlapping = metrics.live;
  ctrl.abort();
  const aborted = await Promise.all(pending);
  const settled = old.pending.size;
  const failure = await replacement
    .call("open", { sid: "B", failure: true })
    .catch((e) => e.message);
  if (old.activeSid !== "A" || failure !== "integrity") throw Error("late");
  const retry = await replacement.call("open", { sid: "B" });
  release(old);
  release(replacement);
  if (
    settled ||
    metrics.live ||
    metrics.abort ||
    metrics.errors ||
    metrics.listeners ||
    !aborted.every((x) => x === "cancelled") ||
    retry.index.sid !== "B"
  )
    throw Error("release");
  return {
    before,
    metrics,
    peakPending,
    referenceBytes,
    buffer: buffer.length,
    overlapping,
    settled,
    dialogs: document.querySelectorAll("dialog").length,
  };
}
(async () => {
  const engine = process.argv[2] || "chromium";
  const b = await req("playwright")[engine].launch();
  const out = { engine, version: b.version(), runs: [] };
  try {
    const page = await b.newPage();
    await page.route("**/*", (r) =>
      r.fulfill(
        r.request().resourceType() === "script" ||
          r.request().url().endsWith(".ts")
          ? {
              body: r.request().url().endsWith("client.js") ? script : fixture,
              contentType: "text/javascript",
            }
          : { body: "<title>Recovery</title>", contentType: "text/html" },
      ),
    );
    await page.goto("http://127.0.0.1:5173/");
    for (let i = 0; i < 21; i++) {
      const row = await page.evaluate(cycle);
      assert.equal(row.peakPending, 2);
      assert.equal(row.metrics.peakAbort, 2);
      assert.equal(row.metrics.progress, 3);
      await page.reload();
      row.after = await page.evaluate(
        () => performance.memory?.usedJSHeapSize ?? null,
      );
      out.runs.push(row);
    }
    fs.writeFileSync(
      path.join(
        process.env.TEMP,
        "cycles-" + engine + "-" + Date.now() + ".json",
      ),
      JSON.stringify(out),
    );
    console.log(engine, out.runs.length);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
