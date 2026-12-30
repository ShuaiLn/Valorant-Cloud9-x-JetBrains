// From frontend with private D: TEMP. Synthetic S21 and OT, real React components.
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  assert = require("node:assert/strict");
const req = require("node:module").createRequire(path.resolve("package.json"));
const engine = process.argv[2] || "chromium",
  out = (f) => path.join(process.env.TEMP, engine + "-profile-" + f);
const hash = (s) =>
  require("node:crypto").createHash("sha256").update(s).digest("hex");
const host = `
import {createRoot} from "react-dom/client";
import {Context} from "./src/echocore/findings/List";
import {Performance} from "./src/echocore/intelligence/Plots";
import {RecordedPerformance} from "./src/echocore/intelligence/RoundStrip";
import {analyze,inspect} from "./src/echocore/intelligence/model";
import {rank,merge} from "./src/echocore/findings/merge";
import {sample} from "./e2e/intelligenceSample";
import "./src/echocore/design-system/tokens.css";
import "./src/echocore/design-system/layout.css";
import "./src/echocore/app/shell.css";
import "./src/echocore/replay/workspace.css";
const root=createRoot(document.querySelector("main"));
const game=Array.from({length:28},(_,i)=>{
 const r=sample(i+1,i%2===0||i===27);
 r.side="Attack";
 const p=r.people[0];
 p.kills=i===0?3:i===1?0:i<=17?1:0;
 p.deaths=i<3?1:0;p.assists=i<6?1:0;
 if(i===7)r.people.splice(1,1);
 const f=r.contribution.facts[0];
 r.contribution.facts=Array.from({length:27},(_,k)=>({...f,subject:k<20?"p2":"p0",predicate:"case"+k,
 phrase:["Won first contact","Traded an elimination","Recovered the Spike","Held the opening angle","Defused the Spike","Lost first contact","Planted the Spike"][k-20]||"Other player"}));
 return r;
});
const prior=[2,10].flatMap((n,k)=>Array.from({length:n},(_,i)=>{
 const r=sample(i+1,true,"B"+k);r.side="Attack";r.people[0].kills=i===0?0:1;
 return r;
}));
const rows=[...prior,...game];
let saved,items;
const context={focus:"general",authorized:()=>true,client:{call:async(_,q)=>{
 const x=items.find(x=>x.id===q.id);
 const data=inspect(rows,items,x,q.offset||0,true);
 return {...data,revision:"test",links:data.support.map(s=>s.moments[0])};
}},inspect:p=>{window.direct=p.data.support[p.index].round;history.back()}};
// Production receives the projection from a Worker. Keep synchronous fixture
// generation out of the renderer frame clock and measure the Worker in cap.cjs.
const prepare=(id,sid,partial)=>{
 const source=partial?rows.map(r=>r.sid==="A"&&r.round===2?{...r,clean:false}:r):rows;
 return analyze(source,items,{sid,mapId:"M",player:id,team:"T"},true);
};
const inputs=new Map();
window.prepare=()=>{for(const [id,sid] of [["p0","A"],["p1","A"],["p0","B1"]])
 inputs.set(id+sid,prepare(id,sid,false))};
window.draw=(id="p0",sid="A",partial=false,radar=false)=>{
 const a=(!partial && inputs.get(id+sid))||prepare(id,sid,partial);
 root.render(<Context.Provider value={context}>
 {radar && <Performance a={a} compact open={()=>{}}/>}
 <RecordedPerformance game={sid} sid={sid} mapId="M" profile={a.profile} revision="test" saved={saved} remember={s=>saved=s}/>
 </Context.Provider>);
};
merge([...rows,...game]).then(merged=>{items=rank(merged,"general");window.draw()});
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
const data = {
  engine,
  os: os.release(),
  cpu: os.cpus()[0].model,
  fixture: hash(host),
  bundle: hash(code(".js") + code(".css")),
  errors: [],
  bounds: [],
  captures: [],
  cold: [],
  warm: [],
  cycles: [],
};
const pct = (arr, f = 0.95) =>
  [...arr].sort((a, b) => a - b)[Math.ceil(f * arr.length) - 1];
(async () => {
  const browser = await req("playwright")[engine].launch({
    args: engine === "chromium" ? ["--enable-precise-memory-info"] : [],
  });
  data.version = browser.version();
  const wait = (p) =>
    p.evaluate(
      () =>
        new Promise((ok) =>
          requestAnimationFrame(() => requestAnimationFrame(() => ok())),
        ),
    );
  const start = async () => {
    const p = await browser.newPage({
      hasTouch: true,
      viewport: { width: 1440, height: 900 },
    });
    p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => data.errors.push(e.message));
    await p.route("**/*", (r) =>
      r.request().isNavigationRequest()
        ? r.fulfill({
            contentType: "text/html",
            body: '<!doctype html><html data-theme="dark"><body class="ec"><main class="ec-intel" style="padding:0 16px"></main></body></html>',
          })
        : (data.errors.push("request"), r.abort()),
    );
    await p.goto("http://127.0.0.1:5173/");
    await p.addStyleTag({ content: code(".css") });
    await p.addScriptTag({ content: code(".js") });
    await p.locator(".ec-kda").waitFor();
    await p.evaluate(() => {
      window.times = [];
      document.addEventListener(
        "click",
        (e) => {
          if (!e.target.closest(".ec-round-strip button")) return;
          const t = performance.now();
          window.paint = new Promise((ok) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                const ms = performance.now() - t;
                times.push(ms);
                ok(ms);
              }),
            ),
          );
        },
        true,
      );
    });
    return p;
  };
  try {
    const p = await start(),
      strip = p.locator(".ec-round-strip"),
      tiles = strip.locator("button"),
      tile = (i) => tiles.nth(i),
      cards = p.locator(".ec-kda"),
      links = p.locator(".ec-finding-link");
    if (process.argv[3] === "frames") {
      // Match SP-07's in-page frame sampling. Keep the end-to-end Playwright
      // timings separately, including protocol, forced GC and assertion delays.
      await p.setViewportSize({ width: 1280, height: 720 });
      const result = await p.evaluate(async () => {
        window.prepare();
        const tick = () => new Promise(requestAnimationFrame);
        const tile = (i) =>
          document.querySelectorAll(".ec-round-strip button")[i];
        const check = (expected) => {
          const labels = [...document.querySelectorAll(".ec-kda h4")].map(
            (e) => e.textContent,
          );
          if (labels.join() !== expected) throw Error("stale " + labels);
        };
        const samples = [];
        for (let i = -1; i < 20; i++) {
          const t = [];
          const step = async (fn) => {
            fn();
            t.push(await tick());
          };
          t.push(await tick());
          await step(() => tile(8).click());
          await step(() => tile(1).click());
          check("Round 1,Round 8");
          await step(() => window.draw("p1"));
          await step(() => {});
          check("Round 1");
          await step(() => window.draw("p0"));
          await step(() => {});
          check("Round 1");
          await step(() => window.draw("p0", "B1"));
          await step(() => {});
          check("Overview");
          await step(() => window.draw());
          await step(() => {});
          check("Overview");
          await step(() => tile(0).click());
          if (i >= 0) samples.push(t.slice(1).map((v, k) => v - t[k]));
        }
        return samples;
      });
      const frames = result.flat();
      data.summary = { fps: 1000 / pct(frames, 0.5), interval: pct(frames) };
      data.frames = result;
      console.log(engine, data.summary);
      if (engine === "chromium") {
        await p.evaluate(() => window.draw("p0", "A", false, true));
        const radar = p.locator(".ec-radar");
        await radar.locator('[data-marker="1-0"]').press("Enter");
        const pick = radar.locator(".radar-picker button").first();
        if (await pick.count()) await pick.press("Enter");
        await radar.locator(".sp-value").waitFor();
        await radar.screenshot({
          path: out("history.png"),
          animations: "disabled",
        });
      }
      assert(
        !data.errors.length &&
          data.summary.fps >= 58 &&
          data.summary.interval <= 20,
      );
      return;
    }
    const state = async (expected) => {
      assert.deepEqual(
        await cards.locator("h4").allTextContents(),
        expected.map((i) => (i ? "Round " + i : "Overview")),
      );
      assert.deepEqual(
        await tiles.evaluateAll((a) =>
          a.flatMap((e, i) => (e.ariaPressed === "true" ? [i] : [])),
        ),
        expected,
      );
    };
    const draw = async (...args) => {
      await p.evaluate((a) => window.draw(...a), args);
      await wait(p);
    };
    const capture = async (id) => {
      const image = await p
        .locator("main")
        .screenshot({ path: out(id + ".png"), animations: "disabled" });
      const snapshot = {
        dom: await p.locator("main").innerHTML(),
        access: await p.locator("main").ariaSnapshot(),
      };
      fs.writeFileSync(out(id + ".json"), JSON.stringify(snapshot));
      data.captures.push({ id, sha: hash(image) });
    };
    const check = async (id) => {
      await wait(p);
      const box = await p.evaluate(() => {
        const rail = document.querySelector(".ec-round-strip"),
          rect = (e) => e.getBoundingClientRect().toJSON();
        const buttons = [...rail.children],
          first = rect(buttons[0]),
          last = rect(buttons.at(-1));
        return {
          width: innerWidth,
          overflow: document.documentElement.scrollWidth - innerWidth,
          rail: rect(rail),
          first,
          last,
          clipped: [
            ...document.querySelectorAll(".ec-kda dd,.ec-round-strip button"),
          ].filter(
            (e) =>
              e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight,
          ).length,
          scroll: rail.scrollLeft,
          top: window.scrollY,
          cards: [...document.querySelectorAll(".ec-kda")].map(rect),
        };
      });
      data.bounds.push({ id, ...box });
      if (box.clipped)
        console.log(
          await p.evaluate(() =>
            [...document.querySelectorAll(".ec-kda dd,.ec-round-strip button")]
              .filter(
                (e) =>
                  e.scrollWidth > e.clientWidth ||
                  e.scrollHeight > e.clientHeight,
              )
              .map((e) => [
                e.tagName,
                e.textContent,
                e.scrollWidth,
                e.clientWidth,
                e.scrollHeight,
                e.clientHeight,
                getComputedStyle(e).lineHeight,
              ]),
          ),
        );
      assert(
        !box.overflow &&
          !box.clipped &&
          box.rail.width > 120 &&
          Math.abs(box.first.left - box.rail.left) < 1,
        id,
      );
      if (id.includes("ot"))
        assert(
          box.last.right <= box.rail.right + 1 &&
            box.last.left >= box.first.right,
          id,
        );
    };
    assert.equal(await tiles.count(), 29);
    assert.equal(await strip.locator(".ec-kill-icon").count(), 29);
    assert.deepEqual(await cards.locator("dd").allTextContents(), [
      "19",
      "3",
      "6",
      "8.33",
    ]);
    assert.equal(await links.count(), 5);
    assert.equal(new Set(await links.allTextContents()).size, 5);
    assert.equal(
      await p
        .locator(
          "table,details,.ec-linked-findings button:not(.ec-finding-link)",
        )
        .count(),
      0,
    );
    await state([0]);
    await tile(8).click();
    data.cold.push(await p.evaluate(() => window.paint));
    await tile(1).tap();
    await tile(4).press("Space");
    await state([1, 4, 8]);
    for (const [n, set] of [
      [4, [1, 8]],
      [8, [1]],
      [1, [0]],
    ]) {
      await tile(n).press("Enter");
      await state(set);
    }
    await tile(8).click();
    await tile(1).tap();
    for (let i = 0; i < 5; i++) {
      await p.evaluate(() => (window.direct = null));
      await links.nth(i).press("Enter");
      await p.waitForFunction(() => window.direct === 1 || window.direct === 8);
      await p.waitForFunction(() => !history.state?.finding);
    }
    await draw("p1");
    await state([1]);
    assert(await tile(8).isDisabled());
    await draw("p0");
    await state([1]);
    await draw("p0", "B1");
    await state([0]);
    assert.equal(await tiles.count(), 11);
    await draw("p0", "A", true);
    await state([0]);
    assert.equal(await cards.locator("dd").last().innerText(), "Unknown");
    await tile(2).click();
    assert.deepEqual(await cards.locator("dd").allTextContents(), [
      "Unknown",
      "1 · partial",
      "1 · partial",
      "Unknown",
    ]);
    await tile(0).click();
    await draw("p0", "A", false, true);
    const radar = p.locator(".ec-radar");
    assert.match(
      await radar.locator('[data-marker="1-0"]').getAttribute("aria-label"),
      /83.3% \(10\/12\)/,
    );
    const base = await radar.boundingBox();
    await radar.locator('[data-marker="1-0"]').press("Enter");
    const picker = radar.locator(".radar-picker button").first();
    if (await picker.count()) await picker.press("Enter");
    await radar.locator(".sp-value").waitFor();
    await wait(p);
    assert.deepEqual(await radar.boundingBox(), base);
    await p.keyboard.press("Escape");
    await draw();
    for (const [width, height] of [
      [1920, 1080],
      [1440, 900],
      [1366, 768],
      [1280, 720],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [360, 800],
      [800, 360],
      [360, 800],
    ]) {
      await p.setViewportSize({ width, height });
      const reduce = width <= 768;
      await p.emulateMedia({
        reducedMotion: reduce ? "reduce" : "no-preference",
      });
      await p.evaluate(
        (theme) => {
          document.documentElement.dataset.theme = theme;
          scrollTo(0, 0);
        },
        reduce ? "light" : "dark",
      );
      await tile(0).press("Enter");
      await strip.evaluate((e) => (e.scrollLeft = 0));
      await state([0]);
      await check("overview");
      if ([1440, 390].includes(width)) await capture("overview-" + width);
      const top = await p.evaluate(() => scrollY);
      await tile(0).press("End");
      await p.keyboard.press("Enter");
      assert.equal(await p.evaluate(() => scrollY), top);
      await state([28]);
      await check("ot");
      assert.equal(
        await cards.locator("dd").last().innerText(),
        "— · no deaths",
      );
      if ([1440, 390].includes(width)) await capture("ot-" + width);
      await p.keyboard.press("Home");
      await p.keyboard.press("ArrowRight");
      await p.keyboard.press("Space");
      await state([1, 28]);
      await check("pair");
    }
    await p.setViewportSize({ width: 1280, height: 720 });
    await p.evaluate(() => (document.documentElement.style.zoom = "2"));
    await tile(0).press("End");
    await p.keyboard.press("Enter");
    await check("ot-zoom");
    await p.evaluate(() => (document.documentElement.style.zoom = ""));
    await p.emulateMedia({ reducedMotion: "no-preference" });
    const cdp =
      engine === "chromium" ? await p.context().newCDPSession(p) : null;
    if (cdp) await cdp.send("Performance.enable");
    await p.evaluate(() => {
      window.prepare();
      window.times = [];
      window.frames = [];
      let t;
      const f = (n) => {
        if (t) frames.push(n - t);
        t = n;
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    for (let i = 0; i < 20; i++) {
      await tile(0).click();
      await tile(8).click();
      await tile(1).click();
      await state([1, 8]);
      await draw("p1");
      await state([1]);
      await draw("p0");
      await state([1]);
      await draw("p0", "B1");
      await state([0]);
      await draw();
      await state([0]);
      const m = await p.evaluate(() => ({
        dom: document.querySelectorAll("*").length,
        heap: performance.memory?.usedJSHeapSize ?? null,
      }));
      if (cdp) {
        await cdp.send("HeapProfiler.collectGarbage");
        Object.assign(
          m,
          Object.fromEntries(
            (await cdp.send("Performance.getMetrics")).metrics
              .filter((x) =>
                [
                  "Documents",
                  "Nodes",
                  "JSEventListeners",
                  "JSHeapUsedSize",
                ].includes(x.name),
              )
              .map((x) => [x.name, x.value]),
          ),
        );
      }
      data.cycles.push(m);
    }
    data.warm = await p.evaluate(() => window.times);
    data.frames = await p.evaluate(() => window.frames);
    await p.close();
    for (let i = 1; i < 20; i++) {
      const page = await start();
      await page.locator(".ec-round-strip button").nth(1).click();
      data.cold.push(await page.evaluate(() => window.paint));
      await page.close();
    }
    data.summary = {
      cold: pct(data.cold),
      warm: pct(data.warm),
      fps: 1000 / pct(data.frames, 0.5),
      interval: pct(data.frames),
    };
    console.log(engine, data.summary);
    assert.equal(data.errors.length, 0);
    assert(
      data.summary.cold <= 100 &&
        data.summary.warm <= 100 &&
        data.summary.fps >= 58 &&
        data.summary.interval <= 20,
    );
  } finally {
    fs.writeFileSync(
      out(process.argv[3] === "frames" ? "frames.json" : "result.json"),
      JSON.stringify(data),
    );
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
