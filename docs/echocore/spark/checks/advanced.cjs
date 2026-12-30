// Offline React host. All provider-independent control and fault cases use synthetic rows.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const req = require("node:module").createRequire(path.resolve("package.json"));
const engine = process.argv[2] || "chromium";
const out = (f) => path.join(process.env.TEMP, engine + "-advanced-" + f);
const host = `
import {createRoot} from "react-dom/client";
import {useState,useContext} from "react";
import {Context,FindingProvider} from "./src/echocore/findings/List";
import {Operator} from "./src/echocore/intelligence/Operator";
import {runtime} from "./src/echocore/findings/runtime";
import {analyze} from "./src/echocore/intelligence/model";
import {series,target} from "./e2e/advancedSample";
import "./src/theme.css";
import "./src/echocore/design-system/tokens.css";
import "./src/echocore/design-system/layout.css";
import "./src/echocore/app/shell.css";
import "./src/echocore/intelligence/intelligence.css";
const root=createRoot(document.querySelector("main")),worker=runtime();
let current=series(),prior=series("B",2),other=series("X",1);
other.forEach(r=>{r.team="U";r.people.forEach(p=>p.teamId="U")});
const rows=[...current,...prior,...other,...series("F",7)];
const a=analyze(rows,[],{...target,operator:true},true);
window.log=[];window.live=true;window.fail=true;
const client={async call(cmd,v,signal){
 const q=v.advanced;if(!q)return worker.dispatch(v,"owned",true,rows,()=>{},()=>0);log.push(q);
 if(q.module==="insights"&&window.slow)await new Promise(ok=>window.release=ok);
 if(q.module==="economy"&&window.fail){window.fail=false;throw Error("offline")}
 if(q.module==="tendencies")await new Promise(ok=>setTimeout(ok,180));
 return worker.dispatch(v,"owned",true,rows,()=>{if(!live)throw Error("expired")},()=>0);
}};
const device={client,samples:[target],authorized:()=>live,evidenceCutoff:()=>Date.now()+60000};
function draw(children){root.render(<FindingProvider d={device} identity="owned" focus="operator" enabled={true}>{children}</FindingProvider>)}
function App(){
 const [player,pick]=useState("p0"),list=useContext(Context);
 window.draft=list.draft.items.map(x=>x.counter);
 const state={...list,
 jump:(m,team)=>{window.visit={...m,team};draw(<button onClick={()=>draw(<App/>)}>Back</button>)}};
 return <Context.Provider value={state}><Operator a={a} game="M" player={player} pick={pick} remember={v=>window.saved=v} saved={window.saved} jump={m=>state.jump(m,"T")} portrait={n=><svg width="44" height="44" aria-label={n}><text x="6" y="25" fill="currentColor">{n[0]}</text></svg>} retry={()=>{}}/></Context.Provider>
}
draw(<App/>);
`;
const bundle = req("esbuild").buildSync({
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
const code = (ext) => bundle.outputFiles.find((f) => f.path.endsWith(ext)).text;
const data = { engine, errors: [], bounds: [], cycles: [] };
(async () => {
  const browser = await req("playwright")[engine].launch({
    args: engine === "chromium" ? ["--enable-precise-memory-info"] : [],
  });
  data.version = browser.version();
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    hasTouch: true,
  });
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => data.errors.push(e.message));
  await p.route("**/*", (r) =>
    r.request().isNavigationRequest()
      ? r.fulfill({
          contentType: "text/html",
          body: '<!doctype html><html data-theme="dark"><body class="ec"><main class="ec-intel" style="padding:0 16px"></main></body></html>',
        })
      : r.abort(),
  );
  const settle = () =>
    p.evaluate(
      () =>
        new Promise((ok) =>
          requestAnimationFrame(() => requestAnimationFrame(() => ok())),
        ),
    );
  const card = p.locator(".op-card"),
    panel = (k) => p.locator('[data-section="' + k + '"]'),
    toggle = (n) => p.locator(".oa-title").filter({ hasText: n }),
    players = p.locator(".op-chooser button"),
    tiles = p.locator(".op-tiles button"),
    button = (name) => p.getByRole("button", { name, exact: true });
  const choose = async (name) => {
    await p.locator(".oa-panel .ec-choice").click();
    await p.getByRole("option", { name, exact: true }).click();
  };
  try {
    await p.goto("http://127.0.0.1:5173/");
    await p.addStyleTag({ content: code(".css") });
    await p.addScriptTag({ content: code(".js") });
    await card.waitFor();
    assert.deepEqual(await p.evaluate(() => log), []);
    await toggle("Tendencies").press("Enter");
    await p.locator(".oa-skeleton").waitFor();
    await tiles.nth(7).click();
    await panel("tendencies").locator("meter").first().waitFor();
    assert.equal(await p.evaluate(() => log.length), 1);
    if (process.argv[3] === "positions") {
      const section = panel("tendencies");
      for (const width of [1440, 360]) {
        await p.setViewportSize({width,height:900});
        await settle();
        await section.getByText("Position tendencies unavailable. Historical map registration is unverified.",{exact:true}).waitFor();
        assert.equal(await section.locator(".oa-links button, canvas").count(),0);
        assert.equal(await section.getByText("Repeated Operator positions").count(),0);
        assert.equal(await section.evaluate(n=>n.scrollWidth>n.clientWidth+1),false);
        await section.screenshot({path:out("positions-"+width+".png")});
        data.bounds.push(width);
      }
      assert.equal(await p.evaluate(() => log.length), 1);
      assert.equal(data.errors.length,0);
      return;
    }
    await toggle("Economy").click();
    await button("Retry Operator Economy").click();
    await panel("economy").locator(".oa-rail button").first().waitFor();
    assert.deepEqual(await p.evaluate(() => log.map((x) => x.module)), [
      "tendencies",
      "economy",
      "economy",
    ]);
    await p.evaluate(() => (window.slow = true));
    await toggle("Insights").click();
    await p.waitForFunction(() => !!window.release);
    await players.nth(2).click();
    await p.evaluate(() => {
      slow = false;
      release();
    });
    await settle();
    assert(!(await panel("insights").count()));
    await players.first().click();
    await button("View More").click();
    assert.equal(await button("Inspect evidence").count(), 6);
    const counter = button("Add to Briefing");
    await counter.dblclick();
    assert.equal(await p.evaluate(() => draft.length), 1);
    assert.deepEqual(
      await p.evaluate(() =>
        draft[0].rounds.filter((x) => x.sid === "A").map((x) => x.round),
      ),
      [3, 4, 6, 7, 8, 9, 11, 12],
    );
    await button("Inspect evidence").first().click();
    await p
      .getByRole("dialog")
      .getByText(/Reference-v2/)
      .waitFor();
    await p.keyboard.press("Escape");
    await p.getByRole("dialog").waitFor({ state: "hidden" });
    await tiles.first().click();
    await toggle("Similar").click();
    await button("Go to R3").click();
    await tiles.nth(7).click();
    await panel("similar")
      .getByRole("button", { name: "Watch Replay" })
      .first()
      .waitFor();
    await p.locator(".oa-panel input").check();
    await panel("similar")
      .getByText(/Withheld/)
      .waitFor();
    await toggle("Comparison").click();
    await choose("Selected Matches");
    await choose("Historical");
    await panel("comparison")
      .getByText(/Source rounds/)
      .last()
      .waitFor();
    assert.equal(await tiles.nth(7).getAttribute("aria-pressed"), "true");
    const candidate = panel("similar")
      .getByRole("button", { name: "Watch Replay" })
      .first();
    await candidate.click();
    await button("Back").waitFor();
    data.visited = await p.evaluate(() => visit);
    assert.equal(data.visited.sid, "B");
    assert.equal(data.visited.round, 4);
    assert.equal(data.visited.eventId, "held4");
    await button("Back").click();
    await candidate.waitFor();
    assert(!(await p.locator(".oa-panel input").isChecked()));
    await p.locator(".oa-panel .ec-choice[aria-label*=Historical]").waitFor();
    await panel("economy").locator(".oa-rail button").nth(6).click();
    assert.equal(await tiles.nth(6).getAttribute("aria-pressed"), "true");
    await panel("economy").locator(".plot svg").waitFor({ state: "attached" });
    const sizes = [
      [1920, 1080],
      [1440, 900],
      [1366, 768],
      [1280, 720],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [360, 800],
      [844, 390],
      [1280, 720, 2],
    ];
    for (const theme of ["light", "dark"])
      for (const [width, height, zoom = 1] of sizes) {
        await p.setViewportSize({ width, height });
        await p.emulateMedia({
          reducedMotion: width <= 768 ? "reduce" : "no-preference",
        });
        await p.evaluate(
          ([t, z]) => {
            document.documentElement.dataset.theme = t;
            document.body.style.zoom = z;
          },
          [theme, zoom],
        );
        await settle();
        const b = await p.evaluate(() => ({
          width: innerWidth,
          overflow: document.documentElement.scrollWidth - innerWidth,
          short: [...document.querySelectorAll(".oa-stack button")].filter(
            (e) => e.getClientRects().length && e.offsetHeight < 44,
          ).length,
        }));
        data.bounds.push({ theme, zoom, ...b });
        assert(b.overflow <= 0 && !b.short, JSON.stringify(b));
        if (
          (width === 1440 && theme === "dark") ||
          (width === 390 && theme === "light")
        ) {
          for (const k of [
            "tendencies",
            "economy",
            "insights",
            "comparison",
            "similar",
          ])
            await panel(k).screenshot({ path: out(width + "-" + k + ".png") });
          fs.writeFileSync(out(width + ".aria"), await card.ariaSnapshot());
        }
      }
    await p.evaluate(() => (document.body.style.zoom = 1));
    const cdp =
      engine === "chromium" && process.argv.includes("--heap")
        ? await p.context().newCDPSession(p)
        : null;
    await cdp?.send("Performance.enable");
    // Synthetic host only. Compare aggregate heap classes after GC at saturated closes.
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
    const traces = [];
    for (let j = 0; j < (cdp ? 40 : 20); j++) {
      if (cdp) traces.push(...(await p.evaluate(() => log.splice(0))));
      for (const name of [
        "Similar",
        "Comparison",
        "Insights",
        "Economy",
        "Tendencies",
      ])
        await toggle(name).evaluate((e) => e.click());
      await p.waitForFunction(() => !document.querySelector("[data-section]"));
      const measure = async () => {
        let counts = {};
        if (cdp) {
          await cdp.send("Runtime.discardConsoleEntries");
          await cdp.send("HeapProfiler.collectGarbage");
          const { metrics } = await cdp.send("Performance.getMetrics");
          counts = Object.fromEntries(
            metrics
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
        return {
          ...counts,
          ...(await p.evaluate(() => ({
            dom: document.querySelectorAll("*").length,
            heap: performance.memory?.usedJSHeapSize,
            requests: log.length,
          }))),
        };
      };
      const closed = await measure();
      if (cdp && [0, 19, 39].includes(j)) closed.classes = await inspectHeap();
      for (const name of [
        "Tendencies",
        "Economy",
        "Insights",
        "Comparison",
        "Similar",
      ])
        await toggle(name).evaluate((e) => e.click());
      await p.waitForFunction(
        () =>
          document.querySelectorAll("[data-section]").length === 5 &&
          !document.querySelector(".oa-skeleton"),
      );
      await settle();
      data.cycles.push({ closed, open: await measure() });
    }
    data.log = traces.concat(await p.evaluate(() => log));
    assert.equal(data.errors.length, 0);
    console.log(engine, "advanced cycles", data.cycles.length);
  } finally {
    fs.writeFileSync(
      out(process.argv[3] === "positions" ? "positions.json" : "result.json"),
      JSON.stringify(data),
    );
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
