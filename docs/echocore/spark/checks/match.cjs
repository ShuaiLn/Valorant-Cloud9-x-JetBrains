// From frontend with private D: TEMP. Synthetic outcomes, simultaneous events, lineups and OT, real React components.
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  assert = require("node:assert/strict");
const req = require("node:module").createRequire(path.resolve("package.json"));
const engine = process.argv[2] || "chromium",
  out = (f) => path.join(process.env.TEMP, engine + "-match-" + f);
const hash = (s) =>
  require("node:crypto").createHash("sha256").update(s).digest("hex");
const host = `
import {createRoot} from "react-dom/client";
import {Context} from "./src/echocore/findings/List";
import {Match,MatchLinks,Lineups,FormResults} from "./src/echocore/intelligence/Match";
import {AgentIcon} from "./src/echocore/replay/Board";
import "./src/echocore/intelligence/intelligence.css";
import {analyze,inspect} from "./src/echocore/intelligence/model";
import {rank,merge} from "./src/echocore/findings/merge";
import {sample} from "./e2e/intelligenceSample";
import "./src/echocore/design-system/tokens.css";
import "./src/echocore/design-system/layout.css";
import "./src/echocore/app/shell.css";
import "./src/echocore/replay/workspace.css";
const root=createRoot(document.querySelector("main"));
const game=Array.from({length:28},(_,i)=>{
const r=sample(i+1,i%2===0||i===27);r.opponent="O";
r.side=i<12||i===25||i===27?"Attack":"Defense";
if(i===5)r.won=null;
const c=r.contribution,m=c.marks[0],f=c.facts[0];
const entries=i===0?[["opening","Nova secured the opening kill",100],["spike","Reed planted the Spike",100]]:
i===3?[["retake","June defused the Spike",300],["spike","Marcus planted the Spike",200]]:
[["opening","Rae was the first player eliminated",i===7?null:100]];
c.marks=entries.map(([family,phrase,t],k)=>({...m,index:k+1,eventId:m.eventId+"_"+k,tick:t==null?undefined:String(t),time:t==null?undefined:m.time}));
c.facts=entries.map(([family,phrase,t],k)=>({...f,family,phrase,index:k+1,eventId:c.marks[k].eventId,predicate:i>0?"false":"true"}));
return r;
});
const axes=["Sage","Jett","Omen","Sova","Viper"];
const pool=[2,10].flatMap((n,i)=>Array.from({length:n},(_,j)=>{
const r=sample(j+1,j!==1,i?"B":"A");r.side="Attack";r.opponent="O";
r.people.forEach((p,k)=>p.agent=axes[(k+i)%5]);r.against=[...axes].reverse();r.against[0]="Fade";
return r;
}));
const partial=structuredClone(pool[0]);partial.round=3;partial.against.pop();
const lineup=analyze([...pool,partial,...pool],[],{team:"T",sid:"A",mapId:"M"},true);
const a=analyze(game,[],{},true);
const reverse=analyze(game.map(r=>({...r,won:r.won==null?null:!r.won})),[],{},true);
const cases=game.map(r=>{const v=sample(r.round);const c=v.contribution;v.opponent="O";v.side="Attack";
c.facts=Array.from({length:7},(_,i)=>({...c.facts[0],predicate:"case"+i,phrase:"Player "+(i+1)+" secured first contact"}));return v});
const form=<section><h3>Recent form</h3><FormResults rows={[{date:"2026-01-05",label:"Haven",won:false},{date:"2026-01-02",label:"Split",won:true},{date:"2026-01-03",label:"Bind",won:null}]}/></section>;
const portrait=name=><svg viewBox="-18 -18 36 36" width="44" height="44" aria-label={name}><AgentIcon name={name} url={window.icons[name.toLowerCase()]}/></svg>;
window.draw=(mode="main")=>root.render(<Context.Provider value={{}}>
{mode==="lineup"?<Lineups a={lineup} portrait={portrait}/>:<Match key={mode} game={mode} a={mode==="opponent"?reverse:a} revision="test" form={form} remember={()=>{}} jump={m=>window.visited=m.index} select={()=>{}}/>}
</Context.Provider>);
merge(cases).then(m=>{a.scoped=analyze(cases,rank(m,"general"),{},true).scoped;window.draw()});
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
// Route the inherited catalog through the normal allowlist and PNG decoder.
// The pixels test dimensions and failure handling only, never artwork identity.
const icons = JSON.parse(
  fs.readFileSync("D:/Temp/Spark-SP04-2113/catalog.json"),
).portraits;
const { PNG } = req("pngjs");
const pixel = new PNG({ width: 32, height: 32 });
pixel.data.fill(127);
const image = PNG.sync.write(pixel);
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
      r.request().url().startsWith("blob:")
        ? r.continue()
        : Object.values(icons).includes(r.request().url())
          ? r.fulfill({
              status: r.request().url() === icons.fade ? 404 : 200,
              body: image,
              contentType: "image/png",
              headers: { "Access-Control-Allow-Origin": "*" },
            })
          : r.request().isNavigationRequest()
            ? r.fulfill({
                contentType: "text/html",
                body: '<!doctype html><html data-theme="dark"><body class="ec"><main class="ec-intel" style="padding:0 16px"></main></body></html>',
              })
            : (data.errors.push(
                "request " +
                  new URL(r.request().url()).protocol +
                  " " +
                  r.request().resourceType(),
              ),
              r.abort()),
    );
    await p.goto("http://127.0.0.1:5173/");
    await p.evaluate((i) => (window.icons = i), icons);
    if (engine === "webkit") {
      // WebKit sends even local blob: decodes over the interception protocol.
      // Keep these identical offline PNG responses in the page during timing.
      await p.evaluate(
        (bytes) => {
          const policy = document.createElement("meta");
          policy.httpEquiv = "Content-Security-Policy";
          policy.content = "connect-src 'none'; img-src blob: data:";
          document.head.append(policy);
          window.fetch = async (url) => {
            if (!Object.values(window.icons).includes(url))
              throw Error("unexpected request");
            return new Response(new Uint8Array(bytes), {
              status: url === window.icons.fade ? 404 : 200,
              headers: { "Content-Type": "image/png" },
            });
          };
        },
        [...image],
      );
      await p.unrouteAll();
    }
    await p.addStyleTag({ content: code(".css") });
    await p.addScriptTag({ content: code(".js") });
    await p.locator(".ec-history").waitFor();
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
      cards = p.locator(".ec-history dl"),
      events = p.locator(".ec-branches button");
    const draw = async (mode) => {
      await p.evaluate((m) => window.draw(m), mode);
      await wait(p);
    };
    const selected = () =>
      tiles.evaluateAll((a) =>
        a.flatMap((e, i) => (e.ariaPressed === "true" ? [i] : [])),
      );
    assert.deepEqual(await selected(), [0]);
    assert.deepEqual(
      await p.locator(".ec-form-results time").allTextContents(),
      ["2026-01-02", "2026-01-03", "2026-01-05"],
    );
    assert.equal(await p.locator(".ec-finding-link").count(), 5);
    assert.equal(await events.locator("small").count(), 2);
    assert.equal(await p.locator(".ec-events details").count(), 1);
    const letters = () =>
      tiles.evaluateAll((a) =>
        a.map((e) => e.querySelector("b").textContent).join(""),
      );
    const ref = Array.from({ length: 28 }, (_, i) =>
      i === 5 ? "?" : i % 2 === 0 || i === 27 ? "W" : "L",
    ).join("");
    assert.equal(await letters(), "?" + ref);
    assert.match(
      await cards.innerText(),
      /7 W · 6 L · 13 eligible · 1 unknown/,
    );
    await tile(8).click();
    data.cold.push(await p.evaluate(() => window.paint));
    await tile(1).tap();
    await tile(4).press("Enter");
    assert.deepEqual(await selected(), [1, 4, 8]);
    assert.deepEqual(
      await cards.evaluateAll((a) =>
        a.map((e) => e.querySelector("dd").innerText),
      ),
      ["1", "4", "8"],
    );
    await tile(1).press("Enter");
    await tile(8).press("Space");
    assert.equal(await events.count(), 2);
    assert.match(await events.first().innerText(), /planted/);
    assert.match(await events.last().innerText(), /defused/);
    for (const i of [0, 1]) {
      await events.nth(i).press("Enter");
      assert.equal(await p.evaluate(() => window.visited), 2 - i);
    }
    await tile(4).click();
    assert.deepEqual(await selected(), [0]);
    await tile(1).press("End");
    await p.keyboard.press("Enter");
    assert.deepEqual(await selected(), [28]);
    await draw("opponent");
    assert.deepEqual(await selected(), [0]);
    assert.equal(
      await letters(),
      "?" + ref.replace(/[WL]/g, (x) => (x === "L" ? "W" : "L")),
    );
    await draw("main");
    const capture = async (loc, id) => {
      const path = out(id + ".png");
      await loc.screenshot({ path });
      data.captures.push({ id, sha: hash(fs.readFileSync(path)) });
    };
    for (const [width, height] of [
      [1920, 1080],
      [1366, 768],
      [1280, 720],
      [1024, 768],
      [768, 1024],
      [844, 390],
      [360, 800],
      [1440, 900],
      [390, 844],
      [1280, 720],
    ]) {
      const zoom = width === 1280 && data.bounds.length > 7;
      await p.setViewportSize({ width, height });
      await p.emulateMedia({
        reducedMotion: width <= 768 ? "reduce" : "no-preference",
      });
      await p.evaluate(
        ([w, z]) => {
          document.documentElement.dataset.theme = w <= 768 ? "light" : "dark";
          document.body.style.zoom = z ? "2" : "1";
        },
        [width, zoom],
      );
      await wait(p);
      const b = await p.evaluate(() => {
        const nodes = [
          ...document.querySelectorAll(".ec-branches button,.ec-branches h4"),
        ].map((e) => e.getBoundingClientRect());
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          collision: nodes.some((r, i) => i && nodes[i - 1].bottom > r.top),
          sides: nodes.slice(1, 3).map((r) => r.left),
        };
      });
      data.bounds.push({ width, height, zoom, ...b });
      assert(!b.overflow && !b.collision);
      if (width <= 390) assert.equal(...b.sides);
      if (width >= 1024 && !zoom) assert.notEqual(...b.sides);
      const snap = width === 390 || width === 1440;
      if (snap) {
        await capture(p.locator(".ec-history"), "outcome-" + width);
        await tile(1).click();
        await tile(4).click();
        await capture(p.locator(".ec-events"), "branches-" + width);
        await tile(0).click();
      }
      await draw("lineup");
      const pairs = p.locator(".ec-lineups article");
      assert.equal(await pairs.count(), 2);
      assert.match(await pairs.first().innerText(), /83.3% · 10\/12/);
      assert.equal(await pairs.first().locator("button").count(), 10);
      await pairs
        .first()
        .locator("image")
        .nth(8)
        .waitFor({ state: "attached" });
      assert.equal(await pairs.first().locator("image").count(), 9);
      assert.equal(
        await pairs
          .first()
          .getByRole("button", { name: "Fade" })
          .locator("text")
          .count(),
        1,
      );
      assert.equal(await pairs.first().locator("dd").nth(2).innerText(), "2");
      assert.equal(await pairs.last().locator("button").count(), 9);
      const portrait = pairs.first().locator("button").first(),
        tip = pairs.first().getByRole("tooltip").first();
      for (const fn of ["hover", "focus", "tap"]) {
        await p.mouse.move(1, 1);
        if (fn === "focus") await portrait.evaluate((e) => e.blur());
        await portrait[fn]();
        await wait(p);
        assert.equal(
          await tip.innerText(),
          await portrait.getAttribute("aria-label"),
          fn + " at " + width,
        );
      }
      assert(
        !(await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )),
      );
      if (snap) await capture(p.locator(".ec-lineups"), "lineup-" + width);
      await draw("main");
    }
    await p.evaluate(() => (document.body.style.zoom = "1"));
    await p.setViewportSize({ width: 1280, height: 720 });
    // SP-10 regression. Issue the next replacement after the first painted
    // frame, before waiting for the previous chart or portrait fetch.
    if (engine === "webkit" && process.argv.includes("--remount")) {
      await p.evaluate(async () => {
        window.fast = [];
        let last;
        for (let i = 0; i < 40; i++) {
          window.draw(i%2?"main":"lineup");
          const t=await new Promise(requestAnimationFrame);
          if(last)window.fast.push(t-last);
          last=t;
        }
      });
      const intervals=await p.evaluate(()=>window.fast);
      data.transient={intervals,p95:pct(intervals),median:pct(intervals,.5)};
      await p.locator(".plot svg").first().waitFor({state:"attached"});
    }
    const cdp =
      engine === "chromium" ? await p.context().newCDPSession(p) : null;
    if (cdp) await cdp.send("Performance.enable");
    await p.evaluate(() => {
      window.times = [];
      window.frames = [];
      window.actions = [];
      let t;
      const f = (n) => {
        if (t) frames.push(n - t);
        if (t)
          actions.push(
            document.querySelector(".ec-lineups")
              ? "composition"
              : document.querySelector(".ec-branches")?.childElementCount > 2
                ? "overview"
                : "round",
          );
        t = n;
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
    for (let i = 0; i < 20; i++) {
      await tile(0).click();
      await p.evaluate(() => window.paint);
      assert.deepEqual(await selected(), [0]);
      await tile(8).click();
      await p.evaluate(() => window.paint);
      assert.deepEqual(await selected(), [8]);
      await tile(1).click();
      await p.evaluate(() => window.paint);
      assert.deepEqual(await selected(), [1, 8]);
      await draw("lineup");
      await p
        .locator(".ec-lineups article")
        .first()
        .locator("image")
        .nth(8)
        .waitFor({ state: "attached" });
      const agent = p.locator(".ec-five button").first();
      await agent.focus();
      await p.waitForFunction(
        () => document.querySelector(".ec-five + span")?.textContent === "Jett",
      );
      await agent.press("Escape");
      await p.waitForFunction(
        () => document.querySelector(".ec-five + span")?.textContent === "",
      );
      await draw("main");
      assert.deepEqual(await selected(), [0]);
      // Include the lazy cumulative chart in every settled lifecycle sample.
      await p.locator(".plot svg").first().waitFor({ state: "attached" });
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
    data.actions = await p.evaluate(() => window.actions);
    await p.close();
    if (process.argv.includes("--warm")) {
      const prior = JSON.parse(fs.readFileSync(out("result.json")));
      for (const k of ["engine", "version", "cpu", "os", "fixture", "bundle"])
        assert.equal(prior[k], data[k]);
      assert.equal(prior.cold.length, 20);
      data.cold = prior.cold;
    }
    for (let i = data.cold.length; i < 20; i++) {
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
