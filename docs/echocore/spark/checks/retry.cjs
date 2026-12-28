// VR-06 controlled fixture. Bundle actual React consumers and ranking in memory.
// No requests to providers. Run with frontend as the current directory.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const req = require("module").createRequire(path.resolve("package.json"));
const expect = req("@playwright/test").expect;
const entry = `
import {createRoot} from "react-dom/client";
import {FindingProvider,FindingList} from "./src/echocore/findings/List";
import {runtime} from "./src/echocore/findings/runtime";
import {sample} from "./e2e/intelligenceSample";
const engine=runtime();
const row=sample(1);
row.map="Fracture";
let attempts=0;
const d={
 target:{sid:row.sid,mapId:row.mapId,round:1},
 samples:[{sid:row.sid,team:row.team,mapId:row.mapId,module:"Economy",pending:false}],
 authorized:()=>true,
 client:{async call(cmd,request,signal){
  if(cmd!=="findings")throw Error("invalid");
  const attempt=++attempts;
  window.calls=attempt;
  await new Promise(resolve=>setTimeout(resolve,100));
  signal.throwIfAborted();
  if(window.mode==="expired")throw Error("expired");
  if(window.mode==="denied"&&request.id)throw Error("rights");
  if(window.mode==="empty")return engine.read(request,"empty",true,[],()=>{},()=>0);
  if(window.mode==="partial")return engine.read(request,"partial",false,[row],()=>{},()=>0);
  if(window.mode==="two"){
    const two=sample(2,false);two.map=row.map;
    return engine.read(request,"two",true,[row,two],()=>{},()=>0);
  }
  if(window.mode==="retry"&&attempt<3)throw Error(attempt===1?"timeout":"worker");
  return engine.read(request,"fixture",true,[row],()=>signal.throwIfAborted(),()=>0);
 }}
};
createRoot(document.getElementById("root")).render(
 <FindingProvider d={d} identity="fixture" focus="general" enabled={true}>
  <h1>Team Intelligence</h1><h2>{row.map}</h2>
  <progress aria-label="Replay position" value={7} max={9}/>
  <FindingList/>
 </FindingProvider>
);`;
const script = req("esbuild").buildSync({
  stdin: { contents: entry, resolveDir: process.cwd(), loader: "tsx" },
  bundle: true,
  write: false,
  jsx: "automatic",
  loader: { ".css": "empty" },
  define: {
    "process.env.NODE_ENV": '"production"',
    "import.meta.env.DEV": "false",
  },
  logLevel: "silent",
}).outputFiles[0].text;
(async () => {
  for (const engine of ["chromium", "firefox", "webkit"]) {
    const browser = await req("playwright")[engine].launch();
    try {
      const samples = [];
      for (const mode of ["retry", "expired","two","denied","empty","partial"]) {
        const page = await browser.newPage();
        await page.route("**/*", (r) =>
          r.fulfill({
            contentType: "text/html",
            body: '<div id="root"></div>',
          }),
        );
        await page.goto("http://127.0.0.1:5173/");
        await page.evaluate((mode) => (window.mode = mode), mode);
        await page.addScriptTag({ content: script });
        const retry = page.getByRole("button", { name: "Try again" }),
          error = page.getByRole("alert");
        if(["two","empty","partial","denied"].includes(mode)){
          const list=page.locator(".ec-findings"), links=list.locator(".ec-finding-link");
          await expect(list).toBeVisible();
          await expect(page.getByRole("status").filter({hasText:"Loading Findings"})).toHaveCount(0);
          await expect(list.getByText("View all")).toHaveCount(0);
          if(mode==="two")await expect(links).toHaveCount(2);
          if(mode==="empty")await expect(list).toContainText("No supported tactical findings.");
          if(mode==="partial"){await expect(links).toHaveCount(0);await expect(list).toContainText("Ranking is on hold")}
          if(mode==="denied"){
            await page.context().setOffline(true);
            await links.first().press("Enter");
            await expect(links.first()).toBeDisabled();
            await expect(page.getByRole("dialog")).toHaveCount(0);
            await expect(error).toBeVisible();
          }
          samples.push({mode,attempts:await page.evaluate(()=>window.calls)});
          await page.close();continue;
        }
        await expect(error).toBeVisible();
        const control = await page.locator("progress").elementHandle();
        const sample = { mode };
        if (mode === "retry") {
          await expect(error).toContainText("too long");
          await retry.evaluate((b) => {
            for (let i = 0; i < 5; i++) b.click();
          });
          await expect(page.getByRole("status")).toContainText(
            "Retrying Findings",
          );
          await expect(error).toContainText("worker stopped");
          assert.equal(await page.evaluate(() => window.calls), 2);
          await retry.press("Enter");
          await expect(page.locator(".ec-finding-link").first()).toBeVisible();
          await expect(error).toHaveCount(0);
        } else {
          await expect(error).toContainText("expired");
          await expect(retry).toHaveCount(0);
        }
        await expect(
          page.getByRole("heading", { name: "Fracture" }),
        ).toBeVisible();
        sample.attempts = await page.evaluate(() => window.calls);
        assert.equal(sample.attempts, mode === "retry" ? 3 : 1);
        assert(
          await control.evaluate((el) => el.isConnected && el.value === 7),
        );
        samples.push(sample);
        await page.close();
      }
      fs.writeFileSync(
        path.join(
          process.env.TEMP,
          "retry-" + engine + "-" + Date.now() + ".json",
        ),
        JSON.stringify({ engine, version: browser.version(), samples }),
      );
      console.log(engine, "PASS");
    } finally {
      await browser.close();
    }
  }
})().catch((e) => {
  console.error(e.name, e.message.slice(0, 400));
  process.exitCode = 1;
});
