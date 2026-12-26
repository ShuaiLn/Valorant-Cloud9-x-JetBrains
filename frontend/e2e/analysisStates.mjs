// Synthetic scopes only. Exercise the production provider, projection and controls.
import { build } from "esbuild";
import { chromium, expect } from "@playwright/test";
const result = await build({
  stdin: {
    loader: "tsx",
    resolveDir: process.cwd(),
    contents: `
 import {createRoot} from "react-dom/client";
 import {sample} from "./e2e/intelligenceSample";
 import {FindingProvider,FindingList} from "./src/echocore/findings/List";
 import Intelligence from "./src/echocore/intelligence/Intelligence";
 import {runtime} from "./src/echocore/findings/runtime";
 import "./src/echocore/design-system/tokens.css";
 import "./src/echocore/design-system/layout.css";
 import "./src/echocore/app/shell.css";
 const root=createRoot(document.querySelector("#root"))
 const pending={}
 window.release=key=>pending[key]?.()
 window.select=(id,mode)=>{
  const rows=Array.from({length:23},(_,i)=>sample(i+1,i%2===0,id))
  for(const row of rows){
    if(mode==="empty")row.contribution.facts=[]
    row.contribution.balances=[]
  }
  const engine=runtime()
  let read=0
  const client={call:async(cmd,v)=>{
    if(!v.analysis && mode==="hold") await new Promise(res=>pending[id]=res)
    if(!v.analysis && mode==="cancel")throw Error("cancelled")
    if(v.analysis && v.revision && mode==="module" && !read++)throw Error("invalid")
    return engine.read({...v, observations:cmd==="observations"},id,mode!=="partial",rows,()=>{},()=>0)
  }}
  const d={samples:[{sid:id}],ready:[],target:{sid:id,mapId:"M"},client,authorized:()=>true}
  root.render(<div className="ec live"><main className="surface">
   <FindingProvider d={d} identity={id} enabled={true} focus="general">
    <FindingList/>
    <Intelligence route="economy" selection={{device:d}}>{()=> <h3>Supporting evidence</h3>}</Intelligence>
   </FindingProvider>
  </main></div>)
 }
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
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--disable-gpu"],
});
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.name));
  await page.route("**/*", (r) => r.abort());
  await page.route("http://127.0.0.1/", (r) =>
    r.fulfill({ contentType: "text/html", body: "<html></html>" }),
  );
  await page.goto("http://127.0.0.1/");
  await page.setContent(
    '<html data-theme="dark"><head></head><body><div id="root"></div></body></html>',
  );
  const text = (ext) =>
    result.outputFiles.find((f) => f.path.endsWith(ext)).text;
  await page.addStyleTag({ content: text(".css") });
  await page.addScriptTag({ content: text(".js") });
  const select = (id, mode) =>
    page.evaluate(([id, mode]) => window.select(id, mode), [id, mode]);
  const tabs = page.getByRole("tab"),
    players = page.locator(".ec-players button");
  const stable = async () => {
    await expect(tabs).toHaveCount(6);
    await expect(page.getByLabel("Analysis section")).toHaveCount(0);
    await expect(page.getByText("Supporting evidence")).toHaveCount(0);
    await expect(page.locator(".ec-module")).toBeVisible();
  };
  await select("first", "hold");
  await expect(page.getByText("Loading Findings…")).toBeVisible();
  await stable();
  await expect(players).toHaveCount(5);
  await players.first().click();
  await expect(players.first()).toHaveAttribute("aria-pressed", "true");
  await select("second", "hold");
  await expect(players.first()).toHaveAttribute("aria-pressed", "false");
  await select("third", "empty");
  await expect(
    page.getByText("No eligible tactical findings in this selection."),
  ).toBeVisible();
  await page.evaluate(() => {
    window.release("first");
    window.release("second");
  });
  await stable();
  await expect(page.locator(".ec-finding-link")).toHaveCount(0);
  await expect(page.getByText(/23 of 23 rounds lack verified/)).toBeVisible();
  await expect(page.locator(".ec-curve svg")).toHaveCount(0);
  await select("fourth", "partial");
  await expect(page.getByText(/Partial history/)).toBeVisible();
  await expect(
    page.locator(".ec-findings[aria-label] .ec-finding-link strong").first(),
  ).toHaveText("");
  await select("fifth", "cancel");
  await expect(page.getByText(/request was cancelled/)).toBeVisible();
  await expect(players).toHaveCount(5);
  await stable();
  await select("sixth", "module");
  const retry = page.getByRole("button", { name: "Retry module" });
  await expect(retry).toBeVisible();
  await stable();
  await retry.click();
  await expect(players).toHaveCount(5);
  await expect(page.locator(".ec-curve button")).toHaveCount(23);
  await page.getByText("Source reports", { exact: true }).click();
  await expect(page.getByText("Supporting evidence")).toBeVisible();
  expect(errors).toEqual([]);
  console.log(
    "PASS · delayed scopes, old replies, empty, partial, cancelled, module recovery, 23/23, reports",
  );
} finally {
  await browser.close();
}
