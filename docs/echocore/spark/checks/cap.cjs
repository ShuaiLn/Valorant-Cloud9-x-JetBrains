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
const source =
  fs.readFileSync("src/device-worker.ts", "utf8") +
  "\n" +
  fs.readFileSync(path.join(__dirname, "cap-worker.ts"), "utf8");
const js = req("esbuild").buildSync({
  stdin: { contents: source, loader: "ts", resolveDir: path.resolve("src") },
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
    "cap-" + engine + "-" + Date.now() + ".json",
  );
  const data = {
    engine,
    version: browser.version(),
    os: os.release(),
    cpu: os.cpus()[0].model,
    fixture: hash(source),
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
    for (const n of process.argv[3]==="core"?[1,3,5,11]:[1, 3, 5, 10, 11, 25, 50]) {
      for (const mode of ["cold", "split"]) {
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
          row.forecast.total,
          Math.round(row.ms.pages),
        );
        if (mode === "split")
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
