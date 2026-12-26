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
import {Details} from "./src/echocore/intelligence/Details"
import {Context} from "./src/echocore/findings/List"
import {analyze,pages} from "./src/echocore/intelligence/model"
import Intelligence from "./src/echocore/intelligence/Intelligence"
import "./src/echocore/design-system/tokens.css"
import "./src/echocore/design-system/layout.css"
import "./src/echocore/app/shell.css"
const rows=[sample(1),sample(2,false),sample(3),sample(1,true,"B")]
const state={current:{revision:"test",final:true,rows:[]},active:true,authorized:()=>true,target:{},client:{call:async (_,v)=>({...pages(analyze(rows,[],v.analysis,true))[v.offset],revision:"test"})}}
function Probe(){
 const [preview,inspect]=useState()
 const test=(denied)=>{
 const support={name:"Team",date:"2026-01-03",side:"Attack",map:"Valley",moments:denied?[]:[{round:1,index:1,eventId:"a",time:"00:00:01",actor:"P0"}]}
 inspect({row:{id:"x",sentence:"P0 secured the opening kill on attack on Valley.",score:null},revision:"test",index:0,related:0,top:0,close:()=>inspect(undefined),data:{support:[support],contrary:[{...support,moments:[{round:2,index:2,eventId:"b",actor:"P1"}]}],family:"opening",series:1,events:1,observed:1,known:1,total:2,related:[]}})
 }
 return <Context.Provider value={{...state,inspect,ids:[]}}><div className="ec live"><div className="ec-score" style={{height:62}} data-glass="control">Team · Valley</div><main className="surface" data-score="true"><Intelligence route="team"/></main><footer style={{height:"110vh"}}><button onClick={()=>test(true)}>Denied</button><button onClick={()=>test(false)}>Inspect</button></footer>{preview&&<Details preview={preview}/>}</div></Context.Provider>
}
createRoot(document.querySelector("#root")).render(<Probe/>)
`,
  },
  define: { "process.env.NODE_ENV": '"production"' },
  jsx: "automatic",
  format: "iife",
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
  await page.route("**/*", (r) => r.abort());
  page.setDefaultTimeout(6000);
  await page.setContent(
    '<html data-theme="dark"><head></head><body><div id="root"></div></body></html>',
  );
  await page.addStyleTag({ content: code(".css") });
  await page.addScriptTag({ content: code(".js") });
  await page.locator(".ec-radar").waitFor();
  for (const width of [1440, 1024, 768, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({
      reducedMotion: width === 360 ? "reduce" : "no-preference",
    });
    await page.evaluate(
      (w) =>
        (document.documentElement.dataset.theme = w > 768 ? "dark" : "light"),
      width,
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page
      .locator(".ec-local")
      .evaluate((el) =>
        window.scrollBy(0, el.getBoundingClientRect().top + 30),
      );
    await page.waitForTimeout(500);
    const bounds = await page.evaluate(() => {
      const nav = document.querySelector(".ec-local").getBoundingClientRect();
      return [
        Math.abs(
          nav.top -
            document.querySelector(".ec-score").getBoundingClientRect().bottom,
        ) < 2,
        document.documentElement.scrollWidth <= innerWidth + 1,
      ];
    });
    console.log(
      width,
      bounds,
      await page.evaluate(() => [
        scrollY,
        ...[".ec-score", ".ec-local"].map(
          (s) => document.querySelector(s).getBoundingClientRect().top,
        ),
      ]),
      await page.locator(".ec-local").evaluate((el) =>
        ["[aria-selected=true]", ".indicator"].map((s) => {
          const n = el.querySelector(s);
          return [
            n.offsetLeft,
            n.offsetWidth,
            n.getBoundingClientRect().x,
            n.getBoundingClientRect().width,
          ];
        }),
      ),
    );
    assert.deepEqual(bounds, [true, true]);
    assert.equal(
      await page.locator(".ec-local").evaluate((el) => {
        const chosen = el
            .querySelector("[aria-selected=true]")
            .getBoundingClientRect(),
          bar = el.querySelector(".indicator").getBoundingClientRect();
        return (
          Math.abs(chosen.x - bar.x) < 1 &&
          Math.abs(chosen.width - bar.width) < 1
        );
      }),
      true,
    );
    await page
      .locator(".ec-radar")
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(250);
    if (width === 1440 || width === 360)
      await page.screenshot({
        path:
          "D:/ValorantIntelligenceData/cache/analysis-check-" + width + ".png",
      });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(180);
    assert.equal(
      await page
        .locator(".ec-local")
        .evaluate((el) => el.getBoundingClientRect().bottom < 2),
      true,
    );
    const dialog = page.getByRole("dialog");
    await page.getByText("Denied", { exact: true }).click();
    assert.equal(await dialog.getByText("View Replay").isDisabled(), true);
    assert.equal(await dialog.getByText("Open Analysis").isDisabled(), true);
    await page.keyboard.press("Escape");
    await page.getByText("Inspect", { exact: true }).click();
    await dialog.getByText("50.0%").waitFor();
    assert.equal(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      true,
    );
    await dialog.locator(".contrary").click();
    await dialog.getByText(/Event 3/).waitFor();
    await page.keyboard.press("Escape");
  }
} finally {
  await browser.close();
}
