// Invoke through the local checks.worker HTTPS launcher. Only counts leave the Worker.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const req = require("node:module").createRequire(path.resolve("package.json"));
const pw = req("playwright"),
  ts = req("typescript");
require.extensions[".ts"] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    }).outputText,
    f,
  );
const test = req("@playwright/test");
Object.defineProperty(test, "expect", {
  value: test.expect.configure({ timeout: 45000 }),
});
const { deviceJourney } = req("./e2e/deviceJourney.ts");
const baseURL = "https://127.0.0.1:5173",
  dir = process.env.TEMP;
const checking=process.argv[6]==="oracle";
let source=fs.readFileSync("src/device-worker.ts","utf8");
if(process.argv[5]==="utility")source=require("./utility-device.cjs").instrument(source);
if(["advanced","operator"].includes(process.argv[5]))source=require("./operator-device.cjs").instrument(source);
if(process.argv[5]==="match")source=require("./match-device.cjs").instrument(source);
if(process.argv[5]==="profile")source=require("./profile-device.cjs").instrument(source);
if(checking)source=source.replace("async function findings(value: any)", "let expected; async function findings(value: any)")
 .replace("if (hit) return hit;", `if(hit){
   const page=await hit;
   if(expected&&page.rows&&value.offset!=null)console.debug("SP06 "+JSON.stringify({offset:value.offset,count:page.rows.length,differences:page.rows.flatMap((x,i)=>{
 const e=expected[value.offset+i];return e&&(x.id!==e.id||x.score!==e.score)?[[i,x.score,e.score,x.id===e.id,e.value]]:[];
}),pass:page.rows.every((x,i)=>{
     const e=expected[value.offset+i];return e?x.id===e.id&&x.score===e.score:x.score===null;
   })}));
   return page;
 }`)
 .replace("return readFindings(value, key, final, rows, ensure, () => 0, reply);", `
 const page=await readFindings(value,key,final,rows,ensure,()=>0,reply);
 if(final&&page.rows&&!value.offset) expected=await (${require("./finding-oracle.cjs")})(rows,value.focus,page);
 if(value.id&&value.id===expected?.[0].id)console.debug("SP06 "+JSON.stringify({detail:true,pass:page.events===expected[0].events&&page.known===expected[0].positive&&page.total===expected[0].total}));
 return page;`);
const js = req("esbuild").buildSync({
  stdin: {
    loader: "ts",
    resolveDir: path.resolve("src"),
    contents:
      source +
      `
const send=self.postMessage.bind(self);
self.postMessage=(value)=>{
 const {owners,...m}=meter.snapshot();
 if(${!["spatial","findings","radar","profile","match","operator","advanced","utility"].includes(process.argv[5])}&&owners.projection&&owners.ranking){
   const simulated=new Uint8Array(2048*1024);
   simulated.fill(1);
   meter.set("future",simulated.byteLength);
   m.forecast=meter.total;
   meter.set("future",0);
 }
 const categories={};
 for(const [k,n] of Object.entries(owners)){const name=k.split("/")[0];categories[name]=(categories[name]||0)+n;}
 console.debug("CAP01 "+JSON.stringify({...m,categories,tracks:[...trackCache.values()].reduce((n,x)=>n+x.data.length,0),encrypted:usage,attempts:source.attempts,received:source.received,pending:pending.size,wire:bytes.encode(JSON.stringify(value)).length,heap:performance.memory?.usedJSHeapSize??null}));
 send(value);
};`,
  },
  write: false,
  bundle: true,
  format: "iife",
}).outputFiles[0].text;
function probe() {
  const metrics = (window.capStats = {
    created: 0,
    retired: 0,
    requests: 0,
    maxWire: 0,
    peak: 0,
    settled: 0,
    errors: [],
    cancellations: [],
    decode: 0,
    frames: [],
    feedback: [],
    busy: 0,
  });
  let t,
    seen = false;
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("button")?.textContent.trim() === "Start Analysis") {
        t = performance.now();
        seen = false;
      }
    },
    true,
  );
  new MutationObserver(() => {
    if (
      !seen &&
      t &&
      document.querySelector(
        '[aria-busy="true"],[role="progressbar"],.ec-preparing',
      )
    ) {
      seen = true;
      metrics.feedback.push(performance.now() - t);
    }
  }).observe(document, { childList: true, subtree: true, attributes: true });
  window.Worker = class extends Worker {
    constructor(...args) {
      super(...args);
      metrics.created++;
      const jobs = new Map();
      const post = this.postMessage.bind(this);
      this.postMessage = (v, ...rest) => {
        if (v.id != null) jobs.set(v.id, v.cmd);
        metrics.requests++;
        metrics.peak = Math.max(metrics.peak, jobs.size);
        metrics.maxWire = Math.max(
          metrics.maxWire,
          new TextEncoder().encode(JSON.stringify(v)).length,
        );
        return post(v, ...rest);
      };
      this.addEventListener("message", ({ data: v }) => {
        if(v.error==="cancelled") metrics.cancellations.push({
          command:jobs.get(v.id),decoded:metrics.decode,request:metrics.requests,
          inAnalysis:!!document.querySelector(".ec-intel")
        });
        if (v.error)
          metrics.errors.push(
            [
              "storage",
              "invalid",
              "expired",
              "timeout",
              "cancelled",
              "missing",
              "unavailable",
            ].includes(v.error)
              ? v.error
              : "other",
          );
        if (v.stage === "device.decode") metrics.decode++;
        if (!v.stage && v.pct == null) jobs.delete(v.id);
        metrics.settled = jobs.size;
      });
      const stop = this.terminate.bind(this);
      this.terminate = () => {
        jobs.clear();
        metrics.retired++;
        stop();
      };
    }
  };
}
async function constrained(ctx,engine) {
  for(const [width,height,mode] of [[1440,900,"light"],[360,800,"dark"]]){
    const page=await ctx.newPage(), warm=width===360;
    const file=path.join(dir,"constraint-"+engine+"-"+width+"-"+Date.now());
    const r={engine,width,height,mode,warm};
    await page.addInitScript(theme=>localStorage.setItem("appearance",theme),mode);
    await page.setViewportSize({width,height});
    await page.emulateMedia({colorScheme:mode,reducedMotion:warm?"reduce":"no-preference"});
    await page.addInitScript(probe);
    await page.addInitScript(()=>{
      let fail=true;
      window.Worker=class extends Worker{
        constructor(...args){
          super(...args);
          const send=this.postMessage.bind(this);
          this.postMessage=(m,...rest)=>{
            if(fail&&m.cmd==="open"){
              fail=false;
              setTimeout(()=>this.dispatchEvent(new MessageEvent("message",{data:{id:m.id,stamp:m.stamp,error:"storage"}})),150);
              return;
            }
            send(m,...rest);
          };
        }
      };
    });
    try{
      const stats=await deviceJourney(ctx,page,baseURL,1,false,{warm,async after(){
        const dlg=page.getByRole("dialog"),retry=dlg.getByRole("button",{name:"Retry",exact:true});
        await test.expect(dlg.getByRole("alert")).toContainText("store this match");
        await test.expect(page.locator("html")).toHaveAttribute("data-theme",mode);
        await dlg.getByRole("button",{name:"Back to Selection"}).focus();
        await page.keyboard.press("Tab");
        await test.expect(retry).toBeFocused();
        r.theme=await page.locator("html").getAttribute("data-theme");
        r.bounds=await dlg.boundingBox();
        r.focus=await retry.evaluate(el=>el===document.activeElement);
        r.overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        assert(r.bounds.x>=0&&r.bounds.x+r.bounds.width<=width&&r.overflow<=0);
        await dlg.screenshot({path:file+".png",animations:"disabled"});
        await retry.press("Enter");
      }});
      await page.locator(".ec-findings[aria-label] .ec-finding-link").first().waitFor();
      r.after=await page.getByRole("dialog").count();
      assert.equal(r.after,0);
      assert(await stats.paired());
      r.events=stats.events;
      assert.equal(stats.violations+stats.exceptions,0);
      await page.locator(".ec-intel [role=tab]").first().screenshot({path:file+"-after.png"});
      r.ok=true;
    }finally{
      r.stats=await page.evaluate(()=>window.capStats);
      fs.writeFileSync(file+".json",JSON.stringify(r));
      await page.close();
    }
  }
}
async function run(engine, n, repeat) {
  const browser = await pw[engine==="edge"?"chromium":engine].launch({
    channel:engine==="edge"?"msedge":undefined,
    args: engine === "chromium" ? ["--enable-precise-memory-info"] : [],
  });
  const results = [],
    file = path.join(
      dir,
      "ui-" + engine + "-" + n + "-" + Date.now() + ".json",
    );
  const groups = JSON.parse(
    fs.readFileSync(
      "D:/ValorantIntelligenceData/temporary/analysis-membership.json",
      "utf8",
    ),
  );
  const group =
    n === 1
      ? {}
      : groups.find((g) => new Set([...g.exact, ...(g.own || [])]).size === n);
  assert(group);
  try {
    const ctx = await browser.newContext({
      hasTouch:engine==="webkit"&&process.argv[5]==="findings",
      baseURL,
      ignoreHTTPSErrors: true,
      viewport: { width: 1440, height: 900 },
      serviceWorkers: "block",
    });
    if(process.argv[5]==="constrained")return await constrained(ctx,engine);
    for (const warm of n === 1 ? [false, true] : [false]) {
      const page = await ctx.newPage(),
        samples = [],
        r = {
          engine,
          version: browser.version(),
          warm,
          n,
          samples,
          cycles: [],
          errors: 0,
          step: "boot",
        };
      results.push(r);
      await page.addInitScript(probe);
      if(process.argv[5]==="findings")await page.addInitScript(require("./findings.cjs").monitor);
      if(process.argv[5]==="spatial") await page.addInitScript(require("./spatial.cjs").monitor);
      page.on("console", (msg) => {
        if(msg.text().startsWith("SP12 "))(r.oracle??=[]).push(JSON.parse(msg.text().slice(5)));
        if(msg.text().startsWith("SP10 "))(r.oracle??=[]).push(JSON.parse(msg.text().slice(5)));
        if(msg.text().startsWith("SP09 "))(r.oracle??=[]).push(JSON.parse(msg.text().slice(5)));
        if(msg.text().startsWith("SP08 "))(r.oracle??=[]).push(JSON.parse(msg.text().slice(5)));
        if(msg.text().startsWith("SP06 "))(r.oracle??=[]).push(JSON.parse(msg.text().slice(5)));
        if (msg.text().startsWith("CAP01 "))
          samples.push(JSON.parse(msg.text().slice(6)));
      });
      page.on("pageerror", () => r.errors++);
      await page.route("**/device-worker-*.js", (route) =>
        route.fulfill({ contentType: "text/javascript", body: js }),
      );
      try {
        const started = Date.now();
        const stats = await deviceJourney(
          ctx,
          page,
          baseURL,
          group.exact?.length ?? 1,
          false,
          { warm, ...group },
        );
        r.step = "rank";
        const finding = page
            .locator(".ec-findings[aria-label] .ec-finding-link")
            .first(),
          tabs = page.locator(".ec-intel").getByRole("tab");
        await finding.waitFor({ timeout: 45000 });
        r.ms = Date.now() - started;
        assert(await stats.paired());
        assert(samples.length > 0);
        if(process.argv[5]==="utility")await require("./utility-device.cjs")(page,r,repeat,samples);
        else if(["operator","advanced"].includes(process.argv[5])){await require("./operator-device.cjs")(page,r,repeat,samples);}
        else if(process.argv[5]==="match"){
          await require("./match-device.cjs")(page,r,repeat,samples);
        }else if(process.argv[5]==="profile"){
          await require("./profile-device.cjs")(page,r,repeat,samples);
        }else if(process.argv[5]==="radar"){
          await require("./radar-device.cjs")(page,r,repeat,samples);
        }else if(process.argv[5]==="findings"){
          await require("./findings.cjs")(page,r,repeat,samples);
          r.step="oracle";
          if(checking)assert(r.oracle?.some(o=>o.population)&&r.oracle.some(o=>o.detail)&&r.oracle.every(o=>o.pass));
        }else if(process.argv[5]==="spatial"){
          await require("./spatial.cjs")(page,r,repeat,samples);
        } else {
        r.step = "cycle";
        const snap = () =>
          page.evaluate(async () => {
            await new Promise((ok) =>
              requestAnimationFrame(() => requestAnimationFrame(ok)),
            );
            return {
              heap: performance.memory?.usedJSHeapSize ?? null,
              dialogs: document.querySelectorAll("dialog[open]").length,
              canvas: document.querySelectorAll("canvas").length,
              dom: document.querySelectorAll("*").length,
              pending: window.capStats.settled,
            };
          });
        for (let i = 0; i < (warm ? repeat : 1); i++) {
          const before = await snap();
          await finding.press("Enter");
          await page.getByText("Finding Detail", { exact: true }).waitFor();
          const opened = await snap();
          await page.keyboard.press("Escape");
          await page
            .getByText("Finding Detail", { exact: true })
            .waitFor({ state: "hidden" });
          const closed = await snap();
          for (const tab of await tabs.all()) await tab.click();
          await page.locator(".ec-intel .ec-curve").waitFor({ timeout: 15000 });
          const rendered = await snap();
          await tabs.first().click();
          const returned = await snap();
          r.cycles.push({
            before,
            opened,
            closed,
            rendered,
            returned,
            retained: samples.at(-1).total,
          });
        }
        }
        r.transfers = stats.events;
        r.violations = stats.violations;
        assert.equal(stats.violations + stats.exceptions, 0);
        assert.equal(r.errors, 0);
        r.step = "ok";
      } finally {
        r.stats = await page.evaluate(() => window.capStats);
        fs.writeFileSync(file, JSON.stringify(results));
        console.log(
          engine,
          n,
          warm,
          r.step,
          samples.length,
          Math.max(0, ...samples.map((x) => x.peak)),
          r.cycles.length,
        );
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}
run(
  process.argv[2] || "chromium",
  Number(process.argv[3] || 1),
  Number(process.argv[4] || 20),
).catch((e) => {
  console.log(
    "UI failed",
    e.name,
    e.stack
      .split("\n")
      .filter((l) => l.includes("cap-ui.cjs:")||l.includes("utility-device.cjs:")||l.includes("operator-device.cjs:")||l.includes("match-device.cjs:")||l.includes("profile-device.cjs:")||l.includes("radar-device.cjs:")||l.includes("spatial.cjs:")||l.includes("findings.cjs:"))
      .map((l) => l.split(".cjs:").at(-1)),
  );
  process.exitCode = 1;
});
