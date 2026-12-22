// Local synthetic rendering only. Never load a session or private samples.
import { build } from "esbuild";
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const bundle = await build({
  stdin: {
    loader: "tsx",
    resolveDir: process.cwd(),
    contents: `
import {createRoot} from "react-dom/client"
import {sample} from "./e2e/intelligenceSample"
import {useState} from "react"
import {Editor} from "./src/echocore/simulation/Editor"
import {Economy} from "./src/echocore/simulation/Economy"
import {analyze} from "./src/echocore/intelligence/model"
import "./src/echocore/design-system/tokens.css"
import "./src/echocore/design-system/layout.css"
import "./src/echocore/app/shell.css"
import "./src/echocore/replay/workspace.css"
import "./src/echocore/intelligence/intelligence.css"
const rows=Array.from({length:18},(_,i)=>{
 const row=sample(i+1)
 row.contribution.history={opening:[100,200,300,400,500],equipment:[],openingEquipment:[],otherMoney:1200+200*(i%4),otherValue:6000,otherStart:3000}
 row.contribution.balances=row.people.map(()=>[100+50*(i%7),700])
 return row
})
const a=analyze(rows,[],{},true)
function Probe(){
 const [point,select]=useState()
 const people=rows[0].people
 return <div className="ec live"><main className="surface">
 <section className="ec-intel"><Economy a={a} point={point} select={select}/></section>
 <section className="ec-replay" data-editing="true"><header className="ec-line ec-historical"><strong>Historical Reference · Valley · Round 2 · Event 6</strong><details><summary>Experimental</summary></details></header><div className="ec-columns"><div/><Editor row={{lanes:{p0:{money:[600,0,"Exact"],alive:[true,0,"Exact"]}},action:{}}} player="p0" people={people} read={async()=>({detail:{at:{lanes:[{id:"p0",fields:{abilities:{value:{one:{name:{value:"Signal"},charges:{value:1,status:"Exact"}}}}}}]}}})} ticks={[]} index={0} allowed={()=>true}/></div></section></main></div>
}
createRoot(document.querySelector("#root")).render(<Probe/>)
`,
  },
  define: { "process.env.NODE_ENV": '"production"' },
  jsx: "automatic",
  format: "esm",
  bundle: true,
  logOverride: { "empty-import-meta": "silent" },
  write: false,
  outdir: "unused",
  loader: { ".woff2": "empty" },
});
const code = (ext) => bundle.outputFiles.find((f) => f.path.endsWith(ext)).text;
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--disable-gpu"],
});
try {
  const page = await browser.newPage();
  const script = (
    await build({
      entryPoints: ["src/echocore/simulation/timing-worker.ts"],
      bundle: true,
      write: false,
    })
  ).outputFiles[0].text;
  const host = "https://fixture.invalid/";
  await page.route("**/*", (r) => {
    const url = r.request().url();
    if (url === host)
      return r.fulfill({
        contentType: "text/html",
        body: '<html data-theme="dark"><head><meta charset="UTF-8"></head><body><div id="root"></div></body></html>',
      });
    if (url === host + "main.js" || url === host + "timing-worker.ts")
      return r.fulfill({
        contentType: "text/javascript",
        body: url.endsWith(".ts") ? script : code(".js"),
      });
    return r.abort();
  });
  page.setDefaultTimeout(4000);
  await page.goto(host);
  await page.addStyleTag({ content: code(".css") });
  await page.evaluate(() => {
    crypto.getRandomValues = (a) => {
      a[0] = 62;
      return a;
    };
  });
  await page.addScriptTag({ type: "module", url: host + "main.js" });
  const editor = page.locator(".ec-experiment");
  page.on("pageerror", (e) => console.log(e.message));
  await editor
    .locator("select")
    .filter({ hasText: "Signal" })
    .selectOption("Signal");
  for (const [label, value] of [
    ["Time left", 12000],
    ["Latest", 10000],
    ["Earliest", 3000],
    ["Deadline", 7000],
  ])
    await editor.getByLabel(label).fill(String(value));
  const run = editor.getByText("Run analysis");
  await run.click();
  await editor.getByText("Edited · 57.1%").waitFor();
  const settings = editor.getByRole("button", { name: /Simulation Details/ });
  await settings.click();
  const dialog = page.getByRole("dialog");
  assert(!/Wilson|Simulations ·/.test(await dialog.innerText()));
  await page.keyboard.press("Escape");
  await editor.getByLabel("Calculation").selectOption("paired");
  await editor.getByLabel("Draws").fill("100");
  await editor.getByLabel("Delay").fill("1000");
  await editor.getByLabel("Objective").selectOption("sync");
  await editor.locator("textarea").fill("3000,4000,4000,4000,8000\n5000,5000");
  await run.click();
  await editor.getByText("Change · +20 pp").waitFor();
  assert.match(await editor.innerText(), /Original · 60%/);
  assert.match(await editor.innerText(), /Edited · 80%/);
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [1024, 768],
    [768, 1024],
    [360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      (w) =>
        (document.documentElement.dataset.theme = w <= 768 ? "light" : "dark"),
      width,
    );
    await page.emulateMedia({
      reducedMotion: width <= 768 ? "reduce" : "no-preference",
    });
    await page.waitForTimeout(300);
    assert.deepEqual(await editor.locator("summary").allTextContents(), [
      "Modified Scenario",
      "Scenario Comparison",
      "Utility Coordination",
      "Sensitivity Analysis",
      "AI Interpretation",
      "Timing Simulator",
    ]);
    await settings.click();
    const text = await dialog.innerText();
    assert.match(text, /Simulations · 100/);
    assert.match(text, /50.2% – 69.1%/);
    assert.match(text, /71.1% – 86.7%/);
    await page.keyboard.press("Escape");
    assert(await settings.evaluate((el) => document.activeElement === el));
    assert.equal(await editor.getByLabel("Delay").inputValue(), "1000");
    const buttons = page.locator(".ec-curve button");
    await buttons.nth(5).focus();
    await page.getByText(/Scenario Comparison · Round 6/).waitFor();
    for (const name of ["ec-economics", "ec-experiment"]) {
      const node = page.locator("." + name);
      assert(await node.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    }
    if (width === 360) {
      await page.locator(".ec-replay").evaluate((el) => el.scrollIntoView());
      await page.screenshot({
        path: "D:/ValorantIntelligenceData/cache/ec09-mobile.png",
      });
    }
    console.log(width, "visual and paired checks passed");
  }
  // Omit one valid arm from the returned packet, then reject a stale seed.
  await page.evaluate(() => {
    const previous = Object.getOwnPropertyDescriptor(
      Worker.prototype,
      "onmessage",
    );
    const listener = previous.set;
    Object.defineProperty(Worker.prototype, "onmessage", {
      ...previous,
      set(fn) {
        listener.call(this, (e) => {
          if (window.mismatch) e.data.seed++;
          else delete e.data.result.baselineIntervalPct;
          fn(e);
        });
      },
    });
  });
  await run.click();
  await editor.getByText("Change · +20 pp").waitFor();
  await settings.click();
  assert(!/Baseline readiness/.test(await dialog.innerText()));
  assert.match(await dialog.innerText(), /Edited readiness/);
  await page.keyboard.press("Escape");
  await page.evaluate(() => (window.mismatch = true));
  await run.click();
  await editor.getByText(/Calculation interrupted/).waitFor();
  assert.equal(await editor.getByText("Readiness Rate").count(), 0);
  console.log("Missing baseline bounds and seed mismatch passed");
} finally {
  await browser.close();
}
