// Offline contract host for the application Ledger, projection and Choice.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const req = require("node:module").createRequire(path.resolve("package.json"));
const engine = process.argv[2] || "chromium",
  out = (f) => path.join(process.env.TEMP, engine + "-utility-" + f);
const host = `
import {createRoot} from "react-dom/client";
import {useState} from "react";
import {Ledger} from "./src/echocore/intelligence/Ledger";
import {Choice} from "./src/echocore/design-system/controls";
import {analyze} from "./src/echocore/intelligence/model";
import {cards,observed,frames,cases} from "./e2e/utilitySample";
import "./src/theme.css";
import "./src/echocore/design-system/tokens.css";
import "./src/echocore/design-system/layout.css";
import "./src/echocore/app/shell.css";
import "./src/echocore/intelligence/intelligence.css";
const input=cards(), samples=cases.map((_,i)=>observed(frames(i),i+1));
const extra=[["B","M","T",4],["A","X","T",3],["A","M","U",2]].flatMap(([sid,mapId,team,n])=>input.slice(0,n).map(r=>({...r,sid,mapId,team})));
function App(){
 const [q,set]=useState({team:"T",sid:"A",mapId:"M"});
 const [point,choose]=useState();
 window.scope=x=>{choose(undefined);set({team:"T",sid:"A",mapId:"M",...x})};
 const a=analyze(q.abc?samples:q.unknown?input.map(r=>({...r,casts:r.casts.map(c=>({...c,phase:"Unknown"}))})):[...input,...extra],[],q,true);
 return <><div className="ec-actions"><Choice label="Ability" value={q.ability||""} options={{"":"All abilities",Flash:"Flash",Smoke:"Smoke"}} select={ability=>window.scope({ability})}/></div>
 <Ledger a={a} tab={3} point={point} select={choose} jump={()=>{}} portrait={()=>null}/></>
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
    states: [],
    errors: [],
    requests: [],
  };
  try {
    const p = await browser.newPage({ hasTouch: true });
    p.setDefaultTimeout(6000);
    p.on("pageerror", (e) => data.errors.push(e.message));
    await p.route("**/*", (r) => {
      if (r.request().isNavigationRequest())
        return r.fulfill({
          contentType: "text/html",
          body: '<!doctype html><html data-theme="dark"><body class="ec"><main class="ec-intel" style="padding:0 16px"></main></body></html>',
        });
      data.requests.push(r.request().resourceType());
      return r.abort();
    });
    await p.goto("http://127.0.0.1:5173/");
    await p.addStyleTag({ content: code(".css") });
    await p.addScriptTag({ content: code(".js") });
    const cards = p.locator(".ec-cast-counts"),
      choice = p.getByRole("button", { name: /^Ability / });
    await cards.waitFor();
    const settle = () =>
      p.evaluate(
        () =>
          new Promise((ok) =>
            requestAnimationFrame(() => requestAnimationFrame(() => ok())),
          ),
      );
    async function check(expected) {
      await settle();
      const values = (await cards.locator("dd").allTextContents()).map(Number);
      assert.deepEqual(values, expected);
      data.states.push(values);
    }
    if (process.argv.includes("--cycles")) {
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

      data.cycles = [];
      for (let i = 0; i < (cdp ? 40 : 20); i++) {
        const timing = await p.evaluate(async () => {
          const frame = () => new Promise((ok) => requestAnimationFrame(ok));
          const values = [];
          for (const ability of ["Flash", "Smoke", ""]) {
            await frame();
            const start = performance.now();
            window.scope({ ability });
            const count =
              ability === "Flash" ? 240 : ability === "Smoke" ? 144 : 384;
            do {
              await frame();
            } while (
              +document.querySelector(".ec-cast-counts dd").textContent !==
                count &&
              performance.now() - start < 2000
            );
            const elapsed = performance.now() - start;
            const visible = [
              ...document.querySelectorAll(
                '[aria-label="Cast history"] tbody tr',
              ),
            ];
            if (
              !visible.length ||
              visible.some(
                (row) => ability && row.cells[2].textContent !== ability,
              )
            )
              throw Error("stale history");
            values.push([
              elapsed,
              +document.querySelector(".ec-cast-counts dd").textContent,
            ]);
          }
          const intervals = [];
          const startReady = performance.now();
          while (
            document.querySelector('tbody[aria-busy="true"]') &&
            performance.now() - startReady < 3000
          )
            await frame();
          const full = document.querySelectorAll(
            '[aria-label="Cast history"] tbody tr',
          ).length;
          let previous = await frame();
          for (let j = 0; j < 8; j++) {
            const t = await frame();
            intervals.push(t - previous);
            previous = t;
          }
          return {
            values,
            intervals,
            full,
            settle: performance.now() - startReady,
          };
        });
        assert.equal(timing.full, 384);
        assert.deepEqual(
          timing.values.map((v) => v[1]),
          [240, 144, 384],
        );
        if (cdp) {
          await cdp.send("Runtime.discardConsoleEntries");
          await cdp.send("HeapProfiler.collectGarbage");
          timing.metrics = Object.fromEntries(
            (await cdp.send("Performance.getMetrics")).metrics
              .filter((m) =>
                [
                  "JSHeapUsedSize",
                  "Nodes",
                  "Documents",
                  "JSEventListeners",
                ].includes(m.name),
              )
              .map((m) => [m.name, m.value]),
          );
          if ([19, 39].includes(i)) timing.classes = await inspectHeap();
        }
        data.cycles.push(timing);
      }
      assert.equal(data.errors.length, 0);
      console.log(engine, data.cycles.length);
      return;
    }
    await check([384, 227, 33]);
    assert.deepEqual(await cards.locator("dt").allTextContents(), [
      "Total Casts",
      "Pre-Plant",
      "Post-Plant",
    ]);
    assert.equal(
      await p.getByRole("heading", { name: "General", exact: true }).count(),
      1,
    );
    for (const [w, h] of [
      [1920, 1080],
      [1440, 900],
      [1366, 768],
      [1280, 720],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [360, 800],
      [800, 360],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      const light = w === 360 || w === 1024 || w === 1366;
      await p.emulateMedia({
        reducedMotion: light ? "reduce" : "no-preference",
      });
      await p.evaluate(
        (light) =>
          (document.documentElement.dataset.theme = light ? "light" : "dark"),
        light,
      );
      await settle();
      const metrics = await cards.evaluate((el) =>
        [...el.children].map((n) => {
          const b = n.getBoundingClientRect();
          return [
            b.x,
            b.y,
            b.width,
            b.height,
            n.scrollWidth - n.clientWidth,
            getComputedStyle(n).backgroundColor,
            getComputedStyle(n.firstChild).color,
          ];
        }),
      );
      data.checks.push({ w, h, metrics });
      for (const [x, y, width, height, overflow] of metrics) {
        assert(
          x >= 0 &&
            x + width <= w + 1 &&
            overflow <= 1 &&
            y === metrics[0][1] &&
            Math.abs(width - metrics[0][2]) < 1 &&
            height === metrics[0][3],
        );
      }
      assert(Math.abs(metrics[1][0] * 2 - metrics[0][0] - metrics[2][0]) < 1);
      if (w === 360 || w === 1440) {
        const b = await cards.boundingBox();
        await p.screenshot({
          path: out(w + ".png"),
          clip: {
            x: 0,
            y: 0,
            width: w,
            height: Math.ceil(b.y + b.height + 118),
          },
        });
        data.checks.at(-1).aria = await cards.ariaSnapshot();
      }
    }
    await p.evaluate(() => (document.documentElement.style.zoom = "2"));
    await settle();
    assert(await cards.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    await p.evaluate(() => (document.documentElement.style.zoom = ""));
    await choice.press("Enter");
    await p.keyboard.press("ArrowDown");
    await p.keyboard.press("Enter");
    await check([240, 142, 20]);
    await choice.tap();
    await p.getByRole("option", { name: "Smoke" }).tap();
    await check([144, 85, 13]);
    for (const [q, expected] of [
      [{ side: "Defense" }, [192, 35, 33]],
      [{ player: "p0" }, [192, 114, 16]],
      [{ team: "U" }, [32, 32, 0]],
      [{ sid: "B" }, [64, 64, 0]],
      [{ mapId: "X" }, [48, 48, 0]],
      [{ unknown: true }, [384, 0, 0]],
      [{ abc: true }, [11, 11, 0]],
    ]) {
      await p.evaluate((x) => scope(x), q);
      await check(expected);
    }
    for (const text of ["33.3%", "62.5%", "87.5%"])
      assert.equal(
        await p.getByRole("button", { name: new RegExp(text) }).count(),
        1,
      );
    assert.equal(data.errors.length, 0);
    assert.equal(data.requests.length, 0);
    console.log(engine, data.checks.length, data.states.length);
  } finally {
    fs.writeFileSync(
      out(process.argv.includes("--cycles") ? "cycles.json" : "result.json"),
      JSON.stringify(data),
    );
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
