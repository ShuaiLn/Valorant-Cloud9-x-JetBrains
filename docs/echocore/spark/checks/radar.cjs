// Run from frontend with TEMP on the private measurement drive.
const path = require("node:path"),
  fs = require("node:fs"),
  assert = require("node:assert/strict"),
  os = require("node:os");
const req = require("node:module").createRequire(path.resolve("package.json"));
const engine = process.argv[2] || "chromium",
  debug = process.argv[3] === "preview";
const out = (name) => path.join(process.env.TEMP, engine + "-" + name);
const host = `
import {createRoot} from "react-dom/client";
import {Radar} from "./src/echocore/intelligence/Radar";
import {Performance} from "./src/echocore/intelligence/Plots";
import {analyze} from "./src/echocore/intelligence/model";
import {sample} from "./e2e/intelligenceSample";
import "./src/echocore/design-system/tokens.css";
import "./src/echocore/design-system/layout.css";
import "./src/echocore/app/shell.css";
const root=createRoot(document.querySelector("main"));
let version=0;
window.draw=(mode)=>{
 const rows=Array.from({length:23},(_,j)=>{
   const r=sample(j+1);r.people[0].kills=j<12?2:0;r.people[0].opening=j<8;r.people[0].openingWon=j<5;
   if(j>=19)r.casts=[];return r;
 });
 if(mode==="08"){const h=sample(1,true,"B");h.people[0].clutch=true;rows.push(h);}
 const a=analyze(rows,[],{player:"p0"},true);
 const factor=(v,i)=>({...a.axes[i],n:v==null?0:20,w:v||0,firstKills:4,firstDeaths:v-4,events:v?v+1:0});
 const now=[12,8,17,0,15,6],prior=[16,8,12,0,20,10];
 if(mode==="zeros"){now.fill(0);prior.fill(0);}
 if(typeof mode==="number"){now.fill(null,mode);prior.fill(null,mode);}
 root.render(typeof mode==="string"&&["08","16"].includes(mode)?<Performance key={version++} a={a} compact open={()=>{}}/>:
 <Radar key={version++} axes={now.map(factor)} prior={prior.map(factor)} series={now.map(()=>1)} choose={()=>{}}/>);
};
window.draw("16");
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
const hash = (x) =>
  require("node:crypto").createHash("sha256").update(x).digest("hex");
(async () => {
  const browser = await req("playwright")[engine].launch({
    args: engine === "chromium" ? ["--enable-precise-memory-info"] : [],
  });
  const data = {
    engine,
    version: browser.version(),
    os: os.release(),
    cpu: os.cpus()[0].model,
    fixture: hash(host),
    bundle: hash(code(".js") + code(".css")),
    issues: [],
    captures: [],
    bounds: [],
    layouts: [],
    cycles: [],
  };
  const nativeInput = process.argv[3] === "pointer";
  const cold = nativeInput || process.argv[3] === "cold";
  try {
    async function startup() {
      const page = await browser.newPage({
        hasTouch: true,
        viewport: { width: 1440, height: 900 },
      });
      page.setDefaultTimeout(5000);
      page.on("pageerror", (e) => data.issues.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") data.issues.push(m.text().slice(0, 120));
      });
      await page.route("**/*", (r) => {
        data.issues.push("request");
        return r.abort();
      });
      await page.setContent(
        '<html data-theme="dark"><body class="ec"><main class="ec-intel" style="padding:0 16px"></main></body></html>',
      );
      await page.addStyleTag({ content: code(".css") });
      await page.addScriptTag({ content: code(".js") });
      const chart = page.locator(".ec-radar"),
        node = (id) => chart.locator('[data-marker="' + id + '"]'),
        fan = chart.locator(".sp-value"),
        picker = chart.locator(".radar-picker");
      await chart.waitFor();
      if (nativeInput) {
        // Measure first real pointer interaction separately from scripted pre-paint activation.
        await page.evaluate(() => {
          document.addEventListener(
            "pointerdown",
            (event) => {
              if (!event.isTrusted) throw Error("pointer");
              const start = performance.now();
              window.painted = new Promise((resolve) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() =>
                    resolve(performance.now() - start),
                  ),
                ),
              );
            },
            { once: true, capture: true },
          );
        });
        await node("0-0").click();
        await fan.waitFor();
        data.cold = await page.evaluate(() => window.painted);
        assert(Number.isFinite(data.cold));
      } else
        data.cold = await page.evaluate(async () => {
          const button = document.querySelector("[data-marker]"),
            t = performance.now();
          button.click();
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
          const ms = performance.now() - t;
          if (!document.querySelector(".sp-value")) throw Error("cold open");
          document.querySelector(".sp-branch button").click();
          return ms;
        });
      return { page, chart, node, fan, picker };
    }
    if (cold) {
      if (nativeInput) {
        const blank = await browser.newPage({ hasTouch: true });
        await blank.setContent("<button>Blank control</button>");
        data.control = await blank.evaluate(async () => {
          const t = performance.now();
          document.querySelector("button").click();
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
          return performance.now() - t;
        });
        await blank.close();
      }
      data.samples = [];
      for (let i = 0; i < 20; i++) {
        const { page } = await startup();
        data.samples.push(data.cold);
        await page.close();
      }
      data.p95 = [...data.samples].sort((a, b) => a - b)[18];
      console.log(engine, data.p95, Math.max(...data.samples));
      assert.deepEqual(data.issues, []);
      assert(data.p95 <= 100);
      return;
    }
    const { page, chart, node, fan, picker } = await startup();
    const paint = () =>
      page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
    const draw = async (mode) => {
      await page.evaluate((m) => window.draw(m), mode);
      await paint();
    };
    const shot = async (id) => {
      await paint();
      const png = await chart.screenshot({
        path: out(id + ".png"),
        animations: "disabled",
      });
      data.captures.push({
        id,
        sha: hash(png),
        aria: await chart.ariaSnapshot(),
        dom: await chart.innerHTML(),
      });
    };
    const size = async (width, height, theme, reduce) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({
        reducedMotion: reduce ? "reduce" : "no-preference",
      });
      await page.evaluate(
        (t) => (document.documentElement.dataset.theme = t),
        theme,
      );
      await paint();
    };
    if (debug) {
      await shot("16");
      await draw("08");
      await shot("08");
      await draw(6);
      await node("0-0").click();
      await shot("fan");
      await size(360, 800, "light", true);
      await shot("dock");
      await draw("08");
      await shot("narrow");
      return;
    }
    const layout = () =>
      chart.evaluate((el) => {
        const bounds = (e) => {
          const { x, y, width, height } = e.getBoundingClientRect();
          return [x, y, width, height];
        };
        return [
          scrollX,
          scrollY,
          ...[
            el,
            ...el.querySelectorAll(
              ".radar-plane,.radar-legend,.radar-hint,.radar-axis,details,[data-marker]",
            ),
          ].map(bounds),
        ];
      });
    const check = async (id) => {
      const reading = await chart.evaluate((el) => {
        const cards = [...el.querySelectorAll(".sp-branch")],
          labels = [
            ...el.querySelectorAll(".radar-axis,.radar-legend,details"),
          ],
          rect = (e) => e.getBoundingClientRect(),
          chart = rect(el);
        const overlap = (a, b) =>
          a.left < b.right &&
          b.left < a.right &&
          a.top < b.bottom &&
          b.top < a.bottom;
        const inside = (r) =>
          r.left >= chart.left &&
          r.right <= chart.right &&
          r.top >= chart.top &&
          r.bottom <= chart.bottom;
        const lines = [...el.querySelectorAll(".sp-value line")],
          point = el.querySelector("[aria-pressed=true]");
        const r = point && rect(point),
          ray = lines[0],
          svg = ray?.ownerSVGElement,
          box = svg && rect(svg),
          anchor = ray && {
            x: box.left + (ray.x1.baseVal.value * box.width) / svg.clientWidth,
            y: box.top + (ray.y1.baseVal.value * box.height) / svg.clientHeight,
          };
        return {
          rect: chart.toJSON(),
          cards: cards.map((e) => rect(e).toJSON()),
          labels: labels.map((e) => rect(e).toJSON()),
          connectors: lines.length,
          originError:
            anchor &&
            Math.hypot(
              r.left + r.width / 2 - anchor.x,
              r.top + r.height / 2 - anchor.y,
            ),
          outside: [...cards, ...labels]
            .filter((e) => !inside(rect(e)))
            .map((e) => e.textContent),
          clash: cards
            .filter((a) =>
              [...labels, ...cards].some(
                (b) => b !== a && overlap(rect(a), rect(b)),
              ),
            )
            .map((e) => e.textContent),
          clip: cards
            .filter(
              (c) =>
                c.scrollHeight > c.clientHeight ||
                c.scrollWidth > c.clientWidth,
            )
            .map((e) => e.textContent),
          overflow:
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        };
      });
      data.bounds.push({ id, ...reading });
      assert.deepEqual(
        [
          reading.overflow,
          ...reading.outside,
          ...reading.clash,
          ...reading.clip,
        ],
        [0],
        id +
          " " +
          JSON.stringify([
            reading.outside,
            reading.clash,
            reading.clip,
            reading.overflow,
          ]),
      );
      if (reading.connectors) {
        assert.equal(reading.connectors, 4);
        assert(reading.originError < 1, id + " origin " + reading.originError);
      }
    };
    const same = async (base, id) => {
      const after = await layout();
      data.layouts.push({ base, after, id });
      assert.deepEqual(after, base, id);
    };
    const open = async (id, key = "Enter") => {
      const btn = node(id);
      await btn.focus();
      await btn.press(key);
      if (await picker.count()) {
        assert.equal(await fan.count(), 0);
        const choice = picker.getByRole("button", {
          name: await btn.getAttribute("aria-label"),
          exact: true,
        });
        await choice.press("Enter");
      }
      await fan.waitFor();
      assert.equal(
        await fan.getAttribute("aria-label"),
        await btn.getAttribute("aria-label"),
      );
      assert.equal(await btn.getAttribute("aria-pressed"), "true");
    };
    if (process.argv[3] === "tight") {
      await size(360, 800, "dark", true);
      await page.evaluate(
        () => (document.querySelector("main").style.paddingInline = "36px"),
      );
      await draw(6);
      for (let i = 0; i < 6; i++) {
        await open("0-" + i);
        await paint();
        await shot("tight-" + i);
        await check("tight" + i);
      }
      return;
    }
    const widths = [
      [1440, 900],
      [360, 800],
      [1920, 1080],
      [1366, 768],
      [1280, 720],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [844, 390],
    ];
    for (const [w, h] of widths) {
      await size(
        w,
        h,
        w === 360 || w === 1280 || w === 768 ? "light" : "dark",
        w !== 1440,
      );
      for (const mode of ["16", "08"]) {
        await draw(mode);
        const id = mode + "-" + w;
        assert.deepEqual(await chart.locator(".radar-axis").allTextContents(), [
          "Kill",
          "Opening",
          "Assist",
          "Cast",
          ...(mode === "08" ? ["Clutch"] : []),
        ]);
        assert.equal(await chart.locator("table,.ec-pair").count(), 0);
        assert.equal(await chart.locator("g[data-series='0'] line").count(), 4);
        assert.equal(
          await chart.locator("g[data-series='0'] [stroke-dasharray]").count(),
          Number(mode === "08"),
        );
        assert.equal(
          await chart.locator("g[data-series='0'] polygon").count(),
          Number(mode === "16"),
        );
        assert.equal(
          await chart.locator("g[data-series='1'] line").count(),
          mode === "16" ? 0 : 5,
        );
        for (const [i, v] of [
          [0, "52.2% (12/23)"],
          [1, "34.8% (8/23)"],
          [3, "0.0% (0/23)"],
          [4, "82.6% (19/23)"],
        ])
          assert((await node("0-" + i).getAttribute("aria-label")).endsWith(v));
        await check(id);
        if (w === 1440 || w === 360) {
          await shot(id);
          if (mode === "16") {
            await node("0-0").hover();
            await paint();
            assert.match(
              await chart.locator(".radar-hint").innerText(),
              /52.2%/,
            );
            await node("0-0").focus();
            await page.keyboard.press("ArrowRight");
            assert(
              await node("0-1").evaluate((e) => e === document.activeElement),
            );
            await open("0-0", "Space");
            assert.match(await fan.innerText(), /24 kills/);
            assert.match(await fan.innerText(), /No comparison/);
            await page.keyboard.press("Escape");
            assert(
              await node("0-0").evaluate((e) => e === document.activeElement),
            );
            await page.mouse.move(0, 0);
          }
        }
      }
    }
    await size(1440, 900, "dark", true);
    for (let i = 0; i <= 6; i++) {
      await draw(i);
      assert.equal(await chart.locator(".radar-axis").count(), i);
      assert.equal(await chart.locator("[data-marker]").count(), i * 2);
      assert.equal(
        await chart.locator(".radar-plane>svg").count(),
        Number(i >= 3),
      );
      if (i === 0) assert.match(await chart.innerText(), /No eligible/);
      if (i === 2) {
        await shot("sparse");
        await open("0-0");
        await check("sparse");
        await shot("sparse-open");
      }
    }
    await draw("zeros");
    await node("0-0").press("Enter");
    assert.equal(await picker.locator("button").count(), 12);
    assert.equal(await fan.count(), 0);
    await page.keyboard.press("Escape");
    await draw(6);
    const content = [
      "kill rounds",
      "first deaths",
      "known endings",
      "assist rounds",
      "casts",
      "attempts",
    ];
    for (const [w, reduce] of [
      [1440, false],
      [360, true],
    ]) {
      await size(
        w,
        w === 360 ? 800 : 900,
        w === 360 ? "light" : "dark",
        reduce,
      );
      const base = await layout();
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 6; i++) {
          const id = j + "-" + i,
            tag = w + "-" + id;
          await open(id);
          if (i === 0 && j === 0) {
            const running = await fan.evaluate((el) =>
              [...el.querySelectorAll("line,.sp-branch")].map(
                (e) => getComputedStyle(e).animationName,
              ),
            );
            assert(
              running.every((n) => (reduce ? n === "none" : n !== "none")),
            );
          }
          await same(base, tag + "-opening");
          await fan.evaluate((el) =>
            Promise.all(
              el.getAnimations({ subtree: true }).map((a) => a.finished),
            ),
          );
          await check(tag);
          await same(base, tag);
          const detail = await fan.innerText();
          assert(
            detail.includes(content[i]) &&
              detail.includes("Small sample") &&
              detail.includes(
                ["-20.0", "0.0", "+25.0", "0.0", "-25.0", "-20.0"][i] + " pp",
              ),
            detail,
          );
          if (id === "0-0" || id === "1-3") await shot("fan-" + tag);
        }
      await page.keyboard.press("Escape");
      await same(base, w + "-closed");
      await node("0-3").tap();
      await picker.waitFor();
      await shot("choice-" + w);
      await picker.locator("button").last().tap();
      await fan.waitFor();
      await chart.locator(".radar-hint").tap();
      assert.equal(await fan.count(), 0);
    }
    await open("0-0");
    await size(844, 390, "light", true);
    await check("rotated");
    await size(1280, 720, "dark", true);
    await page.evaluate(() => (document.documentElement.style.zoom = 2));
    await paint();
    await check("200%");
    await page.evaluate(() => (document.documentElement.style.zoom = 1));
    await paint();
    await page.mouse.click(5, 5);
    assert.equal(await fan.count(), 0);
    assert.deepEqual(data.issues, []);
    await size(1440, 900, "dark", false);
    await draw(6);
    const cdp =
      engine === "chromium" ? await page.context().newCDPSession(page) : null;
    async function gc() {
      if (!cdp) return;
      await cdp.send("HeapProfiler.collectGarbage");
      return {
        ...(await cdp.send("Memory.getDOMCounters")),
        ...(await cdp.send("Runtime.getHeapUsage")),
      };
    }
    const run = async (n) =>
      page.evaluate(async (n) => {
        const tick = () => new Promise((r) => requestAnimationFrame(r));
        const snap = () => ({
          nodes: document.querySelectorAll("*").length,
          svg: document.querySelectorAll("svg").length,
          heap: performance.memory?.usedJSHeapSize ?? null,
          animations: document.getAnimations().length,
        });
        const click = (s) => document.querySelector(s).click(),
          results = [];
        for (let i = 0; i < n; i++) {
          const before = snap(),
            ms = [],
            frames = [];
          const press = async (s) => {
            const t = performance.now();
            click(s);
            await tick();
            ms.push(performance.now() - t);
          };
          await press('[data-marker="0-3"]');
          const prepared = snap();
          await press(".radar-picker button:last-child");
          const rendered = snap();
          let last = await tick();
          for (let k = 0; k < 11; k++) {
            const now = await tick();
            frames.push(now - last);
            last = now;
          }
          await press('[data-marker="0-0"]');
          if (!document.querySelector('.sp-value[aria-label*="Kill"]'))
            throw Error("switch");
          await press(".sp-branch button");
          results.push({
            before,
            prepared,
            rendered,
            closed: snap(),
            ms,
            frames,
          });
        }
        return results;
      }, n);
    data.warmup = await run(1);
    data.initial = await gc();
    data.cycles = await run(20);
    data.final = await gc();
    assert(
      data.cycles.every(
        (c) =>
          c.before.nodes === c.closed.nodes && c.before.svg === c.closed.svg,
      ),
    );
    const dist = (arr) => {
      arr.sort((a, b) => a - b);
      return {
        n: arr.length,
        median: arr[Math.floor(arr.length / 2)],
        p95: arr[Math.ceil(0.95 * arr.length) - 1],
      };
    };
    data.response = dist(data.cycles.flatMap((c) => c.ms));
    data.intervals = dist(data.cycles.flatMap((c) => c.frames));
    data.fps = 1000 / data.intervals.median;
    console.log(
      engine,
      data.version,
      data.bounds.length,
      data.layouts.length,
      data.response.p95,
      data.fps,
      data.intervals.p95,
      data.issues.length,
    );
    assert.deepEqual(data.issues, []);
    assert(
      data.response.p95 <= 100 && data.fps >= 58 && data.intervals.p95 <= 20,
    );
  } finally {
    fs.writeFileSync(
      out(
        cold
          ? nativeInput
            ? "pointer.json"
            : "cold.json"
          : process.argv[3]
            ? process.argv[3] + ".json"
            : "radar.json",
      ),
      JSON.stringify(data),
    );
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
