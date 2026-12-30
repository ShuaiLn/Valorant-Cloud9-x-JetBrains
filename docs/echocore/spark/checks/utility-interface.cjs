// Offline application components with a fixed projection. Run from frontend.
const path = require("node:path"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const req = require("node:module").createRequire(path.resolve("package.json"));
const engine = process.argv[2] || "chromium",
  out = (name) => path.join(process.env.TEMP, engine + "-G13-" + name);
const host = `
import {createRoot} from "react-dom/client";
import {useState} from "react";
import {Utility} from "./src/echocore/intelligence/Utility";
import {projected} from "./e2e/utilityGraph";
import "./src/theme.css";
import "./src/echocore/design-system/tokens.css";
import "./src/echocore/design-system/layout.css";
import "./src/echocore/app/shell.css";
import "./src/echocore/intelligence/intelligence.css";
const versions={};
function make(mode){
 if(versions[mode])return versions[mode];
 const a=projected(mode==="many"?86:mode==="density"?6:1,{},mode==="wide"?60:2);
 if(mode==="example")a.windows=[[40,209],[44,160],[34,78]].map(([w,n])=>({w,n,excluded:0}));
 if(mode==="zero")a.windows=[{w:0,n:8,excluded:0},{w:0,n:0,excluded:1},{w:0,n:0,excluded:2}];
 if(mode==="missing"){a.followup.partial=true;a.windows=a.windows.map(()=>({w:0,n:0,excluded:2}))}
 if(mode==="none"){a.rounds=[];a.windows=a.windows.map(()=>({w:0,n:0,excluded:0}));a.followup.total=a.followup.pre=a.followup.post=0}
 if(mode==="zero"||mode==="missing")a.rounds.forEach(r=>r.casts.forEach(c=>c.windows=[null,null,null]));
 if(mode==="unlocated")a.rounds.forEach(r=>r.casts.forEach(c=>delete c.event.xy));
 if(mode==="density"){
  a.followup.pre=8;a.followup.post=3;
  a.rounds.flatMap(r=>r.casts).forEach((c,i)=>{
   c.ability=i<6?"Sky Smoke":i<9?"Flashpoint":i<11?"Fault Line":"Aftershock";
   c.phase=i<8?"Pre-plant":i<11?"Post-plant":"Unknown";
   c.name=i<8?"conir":"mizzy";c.event.player=i<8?"p0":"p1";
   c.event.xy=[100,100];
  });
 }
 if(mode==="two"||mode==="five")a.patterns=Array.from({length:mode==="two"?2:5},(_,i)=>({id:String(i),score:93-i,sentence:"Supported cast pattern "+(1+i)}));
 return versions[mode]=a;
}
function App(){
 const [mode,change]=useState("many");
 window.change=change;window.jumps=0;
 return <Utility a={make(mode)} revision="fixture" jump={()=>window.jumps++} select={()=>{}}/>;
}
createRoot(document.querySelector("main")).render(<App/>);
`;
const result = req("esbuild").buildSync({
  stdin: { loader: "tsx", resolveDir: process.cwd(), contents: host },
  define: { "process.env.NODE_ENV": '"production"' },
  jsx: "automatic",
  bundle: true,
  format: "iife",
  write: false,
  outdir: "unused",
  loader: { ".woff2": "empty" },
  logOverride: { "empty-import-meta": "silent" },
});
const code = (ext) => result.outputFiles.find((f) => f.path.endsWith(ext)).text;
(async () => {
  const browser = await req("playwright")[engine].launch();
  const data = {
    version: browser.version(),
    checks: [],
    errors: [],
    requests: [],
    cycles: [],
  };
  const p = await browser.newPage({ hasTouch: true, reducedMotion: "reduce" });
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => data.errors.push(e.message));
  await p.route("**/*", (r) => {
    if (r.request().isNavigationRequest())
      return r.fulfill({
        contentType: "text/html",
        body: '<!doctype html><html data-theme="light"><body class="ec"><main class="ec-intel" style="padding:0 14px;max-width:1050px;margin:auto"></main></body></html>',
      });
    data.requests.push(r.request().resourceType());
    return r.abort();
  });
  async function mount() {
    await p.goto("http://127.0.0.1:5173/");
    await p.addStyleTag({ content: code(".css") });
    await p.addScriptTag({ content: code(".js") });
    await p.locator(".uc-tree").waitFor();
  }
  const frame = () =>
    p.evaluate(
      () =>
        new Promise((ok) =>
          requestAnimationFrame(() => requestAnimationFrame(() => ok())),
        ),
    );
  const show = async (mode) => {
    await p.evaluate((m) => change(m), mode);
    await frame();
  };
  const absent = async () => {
    assert.equal(
      await p.locator(".ec-chosen,table,details,.ec-density,dialog").count(),
      0,
    );
    const text = await p.locator("main").ariaSnapshot();
    assert(
      !/Cast history|Actor XY|500-unit|Camera & Layers|Selected Event|Show More|View All|Load more/i.test(
        text,
      ),
    );
    assert.equal(await p.evaluate(() => window.jumps), 0);
  };
  const buttons = p.locator(".uc-chart button"),
    range = p.locator(".uc-slider input"),
    nodes = p.locator(".uc-node"),
    tip = p.getByRole("tooltip"),
    canvas = p.locator(".uc-density canvas[tabindex]");
  try {
    await mount();
    await frame();
    await absent();
    assert.equal(await range.getAttribute("max"), "86");
    await range.press("End");
    assert.match(
      await range.getAttribute("aria-valuetext"),
      /86 of 86.*Round 86/,
    );
    await range.press("ArrowLeft");
    assert.equal(await range.inputValue(), "85");
    await p.getByRole("button", { name: "Next sequence" }).press("Enter");
    await range.press("Home");
    await range.scrollIntoViewIfNeeded();
    const rail = await range.boundingBox();
    await p.mouse.move(rail.x + 7, rail.y + rail.height / 2);
    await p.mouse.down();
    await p.mouse.move(rail.x + rail.width - 2, rail.y + rail.height / 2, {
      steps: 8,
    });
    await p.mouse.up();
    assert.equal(await range.inputValue(), "86");
    await p.mouse.click(rail.x + 6, rail.y + rail.height / 2);
    await p.mouse.click(rail.x + rail.width - 6, rail.y + rail.height / 2);
    assert.equal(await range.inputValue(), "86");
    await show("one");
    assert.equal(await range.inputValue(), "1");
    assert(await range.isDisabled());
    await show("none");
    assert.equal(await nodes.count(), 0);
    await absent();
    await show("example");
    for (const [i, text] of [
      "19.1% of casts (40/209)",
      "27.5% of casts (44/160)",
      "43.6% of casts (34/78)",
    ].entries()) {
      const b = buttons.nth(i);
      await b.hover();
      await tip.waitFor();
      assert((await tip.innerText()).includes(text));
      assert.equal(await b.getAttribute("aria-pressed"), "false");
      await b.press("Escape");
      assert.equal(await tip.count(), 0);
    }
    await show("one");
    const changed = async (i, pressed) =>
      p.waitForFunction(
        ([index, status]) =>
          document
            .querySelectorAll(".uc-chart button")
            [index].getAttribute("aria-pressed") === String(status),
        [i, pressed],
      );
    let last = -1;
    for (const j of [0, 1, 2, 2]) {
      const b = buttons.nth(j);
      await b.focus();
      const y = await p.evaluate(() => scrollY);
      await b.press("Enter");
      await changed(j, j !== last);
      last = j;
      assert.equal(await p.evaluate(() => scrollY), y);
      assert(await b.evaluate((el) => el === document.activeElement));
      if ((await b.getAttribute("aria-pressed")) === "true")
        assert.deepEqual(await p.locator(".uc-tree text").allTextContents(), [
          "0.82s",
          "2.21s",
        ]);
      await absent();
    }
    assert.equal(
      await buttons.evaluateAll(
        (bs) => bs.filter((b) => b.ariaPressed === "true").length,
      ),
      0,
    );
    await nodes.first().press("Enter");
    await absent();
    await show("zero");
    await buttons.first().tap();
    await changed(0, true);
    assert.match(await p.locator(".uc-meta").innerText(), /0\/8.*0.0%/);
    await buttons.nth(1).click();
    await changed(1, true);
    assert.match(await p.locator(".uc-meta").innerText(), /No eligible/);
    await show("missing");
    assert.match(await p.locator(".uc-meta").innerText(), /unavailable/);
    await buttons.nth(1).press("Enter");
    await changed(1, false);
    await show("wide");
    await buttons.last().press("Enter");
    await changed(2, true);
    await nodes.first().press("End");
    await p.locator('[data-node="60"]').waitFor();
    assert((await nodes.count()) < 61);
    await buttons.last().press("Enter");
    await changed(2, false);
    await p.mouse.move(1, 1);
    await show("density");
    const mapTip = p.locator(".uc-density [role=tooltip]");
    await canvas.scrollIntoViewIfNeeded();
    await canvas.press("Home");
    await mapTip.waitFor();
    data.distribution = await mapTip.innerText();
    for (const t of [
      "Total Casts · 12",
      "Pre-Plant 8",
      "Post-Plant 3",
      "Unknown 1",
      "Sky Smoke ×6",
      "Flashpoint ×3",
      "Fault Line ×2",
      "Aftershock ×1",
      "conir ×8",
    ])
      assert(data.distribution.includes(t), t);
    const pin = p.locator(".uc-density .sp-plot i");
    const b = await pin.boundingBox();
    await canvas.press("Escape");
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await mapTip.waitFor();
    await p.mouse.move(0, 0);
    await mapTip.waitFor({ state: "detached" });
    await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await mapTip.waitFor();
    await absent();
    await canvas.press("+");
    await canvas.press("Shift+ArrowRight");
    await p.getByRole("button", { name: "Fit", exact: true }).click();
    await show("unlocated");
    assert.equal(await mapTip.count(), 0);
    assert.match(
      await p.locator(".uc-density").innerText(),
      /No located casts/,
    );
    for (const [mode, n] of [
      ["five", 5],
      ["two", 2],
      ["none", 0],
    ]) {
      await show(mode);
      assert.equal(await p.locator(".ec-finding-link").count(), n);
      await absent();
    }
    await show("density");
    await buttons.first().press("Enter");
    await frame();
    for (const [w, h] of [
      [1920, 1080],
      [1366, 768],
      [1280, 720],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [844, 390],
      [360, 800],
      [1440, 900],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      await p.evaluate(
        (w) =>
          (document.documentElement.dataset.theme =
            w === 360 || w === 1024 ? "dark" : "light"),
        w,
      );
      await frame();
      await canvas.scrollIntoViewIfNeeded();
      await canvas.press("Home");
      await mapTip.waitFor();
      const box = await mapTip.boundingBox(),
        board = await canvas.boundingBox();
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      data.checks.push({ w, h, overflow, box, board });
      assert(
        box.x >= board.x - 1 &&
          box.y >= board.y - 1 &&
          box.x + box.width <= board.x + board.width + 1 &&
          box.y + box.height <= board.y + board.height + 1,
      );
      assert(
        overflow <= 1 &&
          box.x >= -1 &&
          box.x + box.width <= w + 1 &&
          box.y >= -1 &&
          box.y + box.height <= h + 1,
      );
      if (w === 360 || w === 1440) {
        await p.screenshot({ fullPage: true, path: out(w + ".png") });
        data["aria" + w] = await p.locator("main").ariaSnapshot();
      }
      await canvas.press("Escape");
    }
    await p.evaluate(() => (document.documentElement.style.zoom = "2"));
    await frame();
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await p.evaluate(() => (document.documentElement.style.zoom = ""));
    await mount();
    await absent();
    // Separate the saturated frame cadence from full input-to-render samples.
    const cdp =
      engine === "chromium" ? await p.context().newCDPSession(p) : null;
    await cdp?.send("Performance.enable");
    const saturation=!!cdp&&process.argv.includes("--heap");
    // Only this offline synthetic host may be inspected. Retain class counts
    // and shallow sizes only, discard the serialized heap in the process.
      async function inspectHeap() {
        const parts = [];
        const append = ({ chunk }) => parts.push(chunk);
        cdp.on("HeapProfiler.addHeapSnapshotChunk", append);
        try {
          await cdp.send("HeapProfiler.takeHeapSnapshot", {
            reportProgress: false,
          });
        } finally {
          cdp.off("HeapProfiler.addHeapSnapshotChunk", append);
        }
        const { snapshot, nodes, strings } = JSON.parse(parts.join(""));
        const { node_fields: fields, node_types: types } = snapshot.meta;
        const summary = {};
        for (let i = 0; i < nodes.length; i += fields.length) {
          const type = types[0][nodes[i]];
          const name = strings[nodes[i + fields.indexOf("name")]];
          const k =
            type === "native"
              ? "native " + name
              : ["object", "native"].includes(type) &&
                  [
                    "Object",
                    "Array",
                    "Map",
                    "Set",
                    "HTMLButtonElement",
                    "Detached HTMLButtonElement",
                  ].includes(name)
                ? type + " " + name
                : type;
          const v = (summary[k] ??= { count: 0, bytes: 0 });
          v.count++;
          v.bytes += nodes[i + fields.indexOf("self_size")];
        }
        return summary;
      }

    for (let i = 0; i < (saturation?41:21); i++) {
      const metrics = await p.evaluate(async () => {
        const frame = () => new Promise((ok) => requestAnimationFrame(ok));
        let last = await frame();
        const intervals = [],
          responses = [];
        const bars = document.querySelectorAll(".uc-chart button");
        for (const j of [0, 1, 2, 2, 0, 0]) {
          // Schedule the continuous frame probe before dispatch so handler
          // work cannot delay registration of the next measurement.
          const pending = frame();
          const t = performance.now();
          const previous = bars[j].getAttribute("aria-pressed");
          bars[j].click();
          let update;
          for (let k = 0; k < 3; k++) {
            const end = await (k ? frame() : pending);
            if (
              update === undefined &&
              bars[j].getAttribute("aria-pressed") !== previous
            )
              update = performance.now() - t;
            intervals.push(end - last);
            last = end;
          }
          if (update === undefined) throw Error("No coherent press response");
          responses.push(update);
        }
        document.querySelector('[aria-label="Next sequence"]').click();
        await frame();
        document.querySelector('[aria-label="Previous sequence"]').click();
        await frame();
        const settled = [];
        let prior = await frame();
        for (let k = 0; k < 8; k++) {
          const next = await frame();
          settled.push(next - prior);
          prior = next;
        }
        return { intervals, responses, settled };
      });
      if (cdp && i % 4 === 0) {
        await cdp.send("HeapProfiler.collectGarbage");
        metrics.memory = Object.fromEntries(
          (await cdp.send("Performance.getMetrics")).metrics
            .filter((m) =>
              [
                "Nodes",
                "Documents",
                "JSEventListeners",
                "JSHeapUsedSize",
              ].includes(m.name),
            )
            .map((m) => [m.name, m.value]),
        );
      }
      if(saturation&&i%20===0)metrics.classes=await inspectHeap();
      data.cycles.push(metrics);
    }
    assert.equal(data.errors.length, 0);
    assert.equal(data.requests.length, 0);
    data.pass = true;
    console.log(engine, data.checks.length, data.cycles.length);
  } finally {
    fs.writeFileSync(out(process.argv.includes("--heap")?"saturation.json":"result.json"), JSON.stringify(data));
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
