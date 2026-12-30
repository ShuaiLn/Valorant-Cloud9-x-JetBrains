// From frontend with private D: TEMP. Controlled OP01–16, player selection and OT, real React components.
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  assert = require("node:assert/strict");
const req = require("node:module").createRequire(path.resolve("package.json"));
const engine = process.argv[2] || "chromium",
  out = (f) => path.join(process.env.TEMP, engine + "-operator-" + f);
const hash = (s) =>
  require("node:crypto").createHash("sha256").update(s).digest("hex");
const host = `
import {createRoot} from "react-dom/client";
import {Context} from "./src/echocore/findings/List";
import {useState} from "react";
import {Operator} from "./src/echocore/intelligence/Operator";
import {analyze,pages,unpack} from "./src/echocore/intelligence/model";
import {weaponRecord} from "./src/echocore/intelligence/weapons";
import {lineup,fixture,oracle} from "./e2e/operatorSample";
import {AgentIcon} from "./src/echocore/replay/Board";
import "./src/echocore/intelligence/intelligence.css";
import "./src/echocore/design-system/tokens.css";
import "./src/echocore/design-system/layout.css";
import "./src/echocore/app/shell.css";
import "./src/echocore/replay/workspace.css";
const root=createRoot(document.querySelector("main"));
function Host({a,mode}){
 const [player,pick]=useState(mode==="case"?"p0":undefined);
 const [ready,load]=useState(mode!=="delayed");
 const [error,fail]=useState(true);
 window.ready=()=>load(true);
 const portrait=name=><svg viewBox="-18 -18 36 36" width="44" height="44" aria-label={name}><AgentIcon name={name} url={ready?window.icons[name.toLowerCase()]:undefined}/></svg>;
 return <Operator game="game" a={a} player={player} pick={pick} saved={window.restore} remember={v=>window.view=v} portrait={portrait} retry={()=>load(true)} findings={error?<button onClick={()=>fail(false)}>Retry Findings</button>:<span>No Findings</span>} jump={m=>window.visit=m}/>;
}
let rev=0;
window.oracle=oracle;
window.draw=(mode,n,reversed,restored,earlier)=>{
 window.restore=mode==="back"?window.view:undefined;
 if(mode==="off"){root.render(null);return;}
 const rows=mode==="case"?fixture(n,weaponRecord):lineup(weaponRecord,!["tie","partial"].includes(mode),mode==="partial"?4:5);
 const a=analyze(reversed?rows.reverse():rows,[],{operator:true,team:"T",sid:earlier?"B":"A",mapId:earlier?"N":"M"},false);
 const data=restored?unpack(JSON.parse(JSON.stringify(pages(a)))):a;
 root.render(<Host key={++rev} a={data} mode={mode}/>);
};
window.draw("single");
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
    await p.locator(".op-card").waitFor();
    await p.evaluate(() => {
      window.times = [];
      document.addEventListener(
        "click",
        (e) => {
          if (!e.target.closest(".op-tiles button")) return;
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
      tiles = p.locator(".op-tiles button"),
      players = p.locator(".op-chooser button"),
      cards = p.locator(".op-metrics strong"),
      modes = p.locator(".op-card .switch button"),
      breakdown = p.locator(".op-breakdown"),
      watch = breakdown.locator("header button");
    const selected = (loc) =>
      loc.evaluateAll((a) => a.findIndex((e) => e.ariaPressed === "true"));
    const draw = async (...args) => {
      await p.evaluate((a) => window.draw(...a), args);
      await wait(p);
    };
    const verify = async () => {
      assert.equal(await selected(players), 1);
      assert.equal(await selected(tiles), 7);
      assert.equal(await tiles.count(), 28);
      assert.equal(await players.count(), 5);
      assert.equal(await p.locator(".op-breakdown").count(), 1);
      assert.deepEqual(await p.locator(".op-label").allTextContents(), [
        "Defense · 6–6",
        "Attack · 6–6",
        "Overtime · 2–2",
      ]);
      assert.match(await tiles.nth(7).innerText(), /0K\s+OP/);
    };
    await verify();
    await draw("tie");
    assert.equal(await selected(players), 1);
    assert.equal(await p.locator(".op-chooser .op-gold").count(), 3);
    await players.nth(3).click();
    assert.equal(await selected(players), 3);
    assert.equal(await cards.first().innerText(), "0 / 0 / 0");
    await modes.last().click();
    assert.equal(await cards.first().innerText(), "— / — / —");
    await p.getByText("Show Full Map").click();
    await players.last().click();
    assert.equal(await cards.last().innerText(), "—");
    await draw("partial");
    assert.equal(await players.count(), 4);
    await draw("delayed");
    await verify();
    await players.nth(2).click();
    await p.getByText("Retry portraits").click();
    await p.getByText("Retry Findings").click();
    assert.equal(await selected(players), 2);
    assert.equal(await tiles.count(), 28);
    await draw("single");
    await players.nth(1).locator("image").waitFor({ state: "attached" });
    await tiles.first().tap();
    await modes.last().click();
    assert.equal(await selected(tiles), 0);
    assert.equal(await tiles.first().getAttribute("data-dim"), "true");
    const prior = await cards.allTextContents();
    await tiles.nth(7).click();
    await tiles.nth(7).click();
    await breakdown.locator("summary").click();
    await breakdown.locator(".op-action").first().click();
    assert.equal(await p.evaluate(() => visit.index), 0);
    await tiles.nth(7).press("End");
    await p.keyboard.press("Enter");
    assert.equal(await selected(tiles), 27);
    assert.deepEqual(await cards.allTextContents(), prior);
    await watch.click();
    assert.equal(await p.evaluate(() => visit.round), 28);
    await draw("back");
    assert.equal(await selected(tiles), 27);
    assert.equal(await selected(modes), 1);
    await p.locator(".op-metrics button").first().focus();
    assert.match(await p.getByRole("tooltip").innerText(), /Known rounds/);
    await p.keyboard.press("Escape");
    assert.equal(await p.getByRole("tooltip").count(), 0);
    data.fixtures = [];
    const oracle = await p.evaluate(() => window.oracle);
    for (const [reverse, cold] of [
      [false, false],
      [true, false],
      [true, true],
      [false, true],
    ]) {
      for (let n = 1; n <= 16; n++) {
        await draw("case", n, reverse, cold, false);
        const [held, k, o, other, d, damage] = oracle[n - 1],
          val = (n) => String(n ?? "—");
        const row = await breakdown.locator("dd").allTextContents();
        assert.equal(await p.locator(".op-tiles .op-gold").count(), held ?? 0);
        assert.equal(
          await cards.first().innerText(),
          [k, d, n === 9 ? null : 0].map(val).join(" / "),
        );
        assert.deepEqual(
          (await cards.allTextContents()).slice(1),
          [
            o,
            [1, 8, 10].includes(n) ? 1 : [11, 12].includes(n) ? 0 : null,
            damage,
            held,
          ].map(val),
        );
        assert.equal(row[3], val(o));
        assert.equal(row[4], val(damage));
        assert.equal(row[5], val(other));
        if (n === 15) assert.equal(row[1], "—");
        const before = await cards.allTextContents();
        await modes.last().click();
        assert.deepEqual(
          await cards.allTextContents(),
          held ? before : ["— / — / —", "—", "—", "—", "—"],
        );
        await breakdown.locator("summary").click();
        const details = await breakdown.innerText();
        if (n === 3) assert.match(details, /Purchase/);
        if (n === 5) assert.match(details, /Pickup/);
        if (n === 11) assert.match(details, /Vandal/);
        if (n === 1) {
          assert.match(details, /Ghost/);
          assert.match(details, /Death/);
          assert.equal(
            await tiles.first().locator("span").nth(1).innerText(),
            "3K",
          );
        }
        assert(!/shots|purchasing history|Linked moments/i.test(details));
        data.fixtures.push({ n, reverse, cold, before, detail: row });
        if (n === 16) {
          await draw("case", 16, reverse, cold, true);
          assert.equal(await cards.nth(1).innerText(), "1");
        }
      }
    }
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
      [720, 800],
    ]) {
      await p.setViewportSize({ width, height });
      await p.emulateMedia({
        reducedMotion: width < 1000 ? "reduce" : "no-preference",
      });
      await p.evaluate((w) => {
        document.documentElement.dataset.theme = w < 1000 ? "light" : "dark";
        document.body.style.zoom = w === 720 ? "2" : "1";
      }, width);
      for (const mode of ["single", "case"]) {
        await draw(mode, 1);
        if (mode === "case") await breakdown.locator("summary").click();
        await wait(p);
        const bound = await p.evaluate(() => ({
          width: innerWidth,
          total: document.documentElement.scrollWidth,
          touch:Math.min(...[...document.querySelectorAll(".op-tiles button")].map(e=>e.offsetWidth)),
          clipped: [...document.querySelectorAll(".op-card button")].filter(
            (e) => e.clientWidth + 1 < e.scrollWidth,
          ).length,
        }));
        data.bounds.push(bound);
        assert(bound.total <= bound.width);
        assert.equal(bound.clipped, 0);assert(bound.touch>=44);
        if ([1440, 390].includes(width)) {
          for (const theme of ["dark", "light"]) {
            await p.evaluate(
              (t) => (document.documentElement.dataset.theme = t),
              theme,
            );
            for (const action of ["before", "after"]) {
              await modes.nth(Number(action === "after")).click();
              if (mode === "single")
                await tiles.nth(action === "before" ? 7 : 0).press("Enter");
              else if (
                (await breakdown
                  .locator("summary")
                  .evaluate((e) => e.parentElement.open)) !==
                (action === "after")
              )
                await breakdown.locator("summary").click();
              await p.mouse.move(0, 0);
              await wait(p);
              const id = [mode, width, theme, action].join("-"),
                file = out(id + ".png");
              await p
                .locator(".op-card")
                .screenshot({ path: file, animations: "disabled" });
              data.captures.push({ id, sha: hash(fs.readFileSync(file)) });
            }
          }
        }
      }
    }
    await p.evaluate(() => (document.body.style.zoom = "1"));
    await p.setViewportSize({ width: 1280, height: 720 });
    await draw("single");
    const cdp =
      engine === "chromium" ? await p.context().newCDPSession(p) : null;
    if (cdp) await cdp.send("Performance.enable");
    for (const rapid of [true, false]) {
      await p.evaluate(() => {
        window.times = [];
        window.intervals = [];
        let t;
        window.go = true;
        const loop = (n) => {
          if (!go) return;
          if (t) intervals.push(n - t);
          t = n;
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      });
      for (let i = 0; i < 20; i++) {
        if (rapid) {
          await draw("off");
          await draw("single");
          continue;
        }
        await players.first().click();
        await players.nth(1).click();
        await modes.last().click();
        for (const j of [0, 7, 27]) {
          await tiles.nth(j).click();
          await p.evaluate(() => window.paint);
          assert.equal(await selected(tiles), j);
        }
        await breakdown.locator("summary").click();
        await watch.click();
        await draw("off");
        await draw("single");
        await players.nth(1).locator("image").waitFor({ state: "attached" });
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
      const frames = await p.evaluate(() => {
        window.go = false;
        return intervals;
      });
      await wait(p);
      if (rapid)
        data.rapid = {
          frames,
          interval: pct(frames),
          fps: 1000 / pct(frames, 0.5),
        };
      else data.frames = frames;
    }
    data.warm = await p.evaluate(() => window.times);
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
      await page.locator(".op-tiles button").nth(1).click();
      data.cold.push(await page.evaluate(() => window.paint));
      await page.close();
    }
    data.summary = {
      cold: pct(data.cold),
      warm: pct(data.warm),
      fps: 1000 / pct(data.frames, 0.5),
      interval: pct(data.frames),
    };
    console.log(engine, data.summary, data.rapid.interval);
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
