// Run in frontend. Bundles the real Worker in memory with a controlled fixture driver.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  os = require("node:os");
const req = require("node:module").createRequire(path.resolve("package.json"));
const engine = process.argv[2] || "chromium",
  folder = process.env.TEMP;
const hash = (x) =>
  require("node:crypto").createHash("sha256").update(x).digest("hex");
// Optional fourth argument selects a verified source-only frontend restore.
const root = path.resolve(process.argv[4] || ".");
const utilityRun=process.argv[3]==="utility";
const finalRun = process.argv[3] === "final";
const advancedRun=process.argv[3]==="advanced";
const operator=advancedRun||/^operator(-ot)?$/.test(process.argv[3]);
const match=/^match(-ot)?$/.test(process.argv[3]);
const profile = /^(profile|match)(-ot)?$/.test(process.argv[3]);
const overtime = ["radar-ot", "profile-ot","match-ot","operator-ot"].includes(process.argv[3]);
const source =
  fs.readFileSync(path.join(root, "src/device-worker.ts"), "utf8") +
  "\n" +
  fs.readFileSync(path.join(__dirname,utilityRun?"utility-worker.ts":operator?"operator-worker.ts":"cap-worker.ts"), "utf8");
const driver =
  "const finalRun="+finalRun+",advancedRun="+advancedRun+",postAdvanced="+(advancedRun&&source.includes("dispatch: readFindings"))+"; const measureRadar=" +
  (profile || overtime || process.argv[3] === "radar") +
  ",measureProfile=" + profile +
  ",measureMatch="+match+
  ",overtime=" +
  overtime +
  ";\n";
const js = req("esbuild").buildSync({
  stdin: {
    contents: driver + source.replace('"utility-fixture"',JSON.stringify(path.resolve("e2e/utilitySample.ts"))).replace("SP12_READER",source.includes("import { anchorCasts }")?"true":"false").replace('"operator-fixture"',JSON.stringify(path.resolve("e2e/operatorSample.ts"))).replace("READER",source.includes("import {weaponRecord}")||source.includes("import { weaponRecord }")?"weaponRecord":"undefined"),
    loader: "ts",
    resolveDir: path.join(root, "src"),
  },
  nodePaths: [path.resolve("node_modules")],
  write: false,
  bundle: true,
  format: "iife",
}).outputFiles[0].text;
(async () => {
  const browser = await req("playwright")[engine].launch({
    args: engine === "chromium" ? ["--enable-precise-memory-info"] : [],
  });
  const output = path.join(
    folder,
    (overtime ? "ot-" : "cap-") + engine + "-" + Date.now() + ".json",
  );
  const data = {
    engine,
    workload: process.argv[3] || "ranking",
    version: browser.version(),
    os: os.release(),
    cpu: os.cpus()[0].model,
    harness: hash(driver),
    fixture: hash(
      (advancedRun? "advanced | 20 regulation rounds | 1/3/5/10/11/25/50" : driver) +
        (operator?fs.readFileSync(path.join(__dirname,"operator-worker.ts"),"utf8"):source) +
        fs.readFileSync(utilityRun?"e2e/utilitySample.ts":operator?"e2e/operatorSample.ts":path.join(root, "e2e/intelligenceSample.ts")),
    ),
    bundle: hash(js),
    runs: [],
  };
  try {
    const page = await browser.newPage();
    await page.route("**/*", (r) =>
      r.fulfill(
        r.request().url().endsWith("worker.js")
          ? { contentType: "text/javascript", body: js }
          : { contentType: "text/html", body: "<title>Offline CAP-01</title>" },
      ),
    );
    await page.goto("http://127.0.0.1:5173/");
    if(utilityRun&&source.includes("import { anchorCasts }")){
      data.recovery=await page.evaluate(async()=>{
        const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,"0")).join("");
        const meta={material:random(),namespace:random(),until:Date.now()/1000+240};
        const result=[];
        for(const mode of ["interrupt","restart"]){
          const w=new Worker("/worker.js");
          try{
            result.push(await new Promise((resolve,reject)=>{
              w.onmessage=e=>e.data.error?reject(Error(e.data.error)):resolve(e.data.result);
              w.onerror=()=>reject(Error("recovery"));
              w.postMessage({...meta,mode});
            }));
          }finally{w.terminate()}
        }
        return result;
      });
      assert.equal(data.recovery[0].snapshot,data.recovery[1].snapshot);
    }
    for (const n of overtime || process.argv[3] === "core"
      ? [1, 3, 5, 11]
      : [1, 3, 5, 10, 11, 25, 50]) {
      const modes = finalRun ? ["cold", "reverse", "shuffle", "split"] : ["cold", "split"];
      for (const mode of modes) {
        const result = await page.evaluate(
          async ({ n, mode }) => {
            const w = new Worker("/worker.js");
            try {
              return await new Promise((resolve, reject) => {
                w.onmessage = (e) =>
                  resolve({
                    ...e.data,
                    pageHeap: performance.memory?.usedJSHeapSize ?? null,
                  });
                w.onerror = () => reject(Error("worker"));
                w.postMessage({ n, mode });
              });
            } finally {
              w.terminate();
            }
          },
          { n, mode },
        );
        data.runs.push(result);
        fs.writeFileSync(output, JSON.stringify(data));
        if (result.error) throw Error(JSON.stringify(result));
        const row = result.result;
        console.log(
          n,
          mode,
          row.settled.total,
          row.forecast?.total,
          Math.round(row.ms.pages),
        );
        assert(row.settled.peak <= 7340032 && !row.settled.scratch);
        assert(row.maxRequest <= 524288 && row.maxResponse <= 524288);
        if (mode !== "cold")
          assert.equal(row.idsHash, data.runs.at(-2).result.idsHash);
      }
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
