// Run from frontend. Real IndexedDB, intercepted loopback documents, synthetic rows.
const req = require("node:module").createRequire(
  require("node:path").resolve("package.json"),
);
const pw = req("playwright");
const assert = require("node:assert/strict");
const code = req("esbuild").buildSync({
  entryPoints: ["src/echocore/state/retention.ts"],
  write: false,
  bundle: true,
  format: "iife",
  globalName: "retention",
}).outputFiles[0].text;
async function fixture() {
  const open = async (id) =>
    new Promise((ok, no) => {
      const r = indexedDB.open("match-room-" + id.repeat(64), 1);
      r.onupgradeneeded = () => r.result.createObjectStore("vault");
      r.onsuccess = () => ok(r.result);
      r.onerror = no;
    });
  window.seed = async (id) => {
    const db = await open(id);
    await new Promise((ok, no) => {
      const tx = db.transaction("vault", "readwrite");
      tx.objectStore("vault").put("synthetic", 1);
      tx.oncomplete = ok;
      tx.onabort = no;
    });
    db.close();
  };
  window.check = async (id) => {
    if (
      !(await indexedDB.databases()).some(
        (e) => e.name === "match-room-" + id.repeat(64),
      )
    )
      return 0;
    const db = await open(id);
    try {
      return await new Promise((ok, no) => {
        const r = db.transaction("vault").objectStore("vault").count();
        r.onsuccess = () => ok(r.result);
        r.onerror = no;
      });
    } finally {
      db.close();
    }
  };
  window.attach = (id) =>
    retention.bindVault(id.repeat(64), new AbortController().signal);
  window.counts = () => Promise.all(["a", "b"].map(check));
  window.hold = async () => {
    const db = await open("a");
    db.onversionchange = () => db.close();
    const tx = db.transaction("vault", "readwrite");
    for (let i = 2; i < 80; i++) tx.objectStore("vault").put("queued", i);
    return Promise.all([
      retention.retireVault(),
      retention.retireDenied("a".repeat(64)),
    ]);
  };
}
(async () => {
  for (const name of ["chromium", "firefox", "webkit"]) {
    const browser = await pw[name].launch();
    try {
      const context = await browser.newContext({ serviceWorkers: "block" });
      await context.route("**/*", (route) =>
        route.fulfill({ contentType: "text/html", body: "<!doctype html>" }),
      );
      async function init(page) {
        await page.addScriptTag({ content: code });
        await page.evaluate(fixture);
      }
      const p = await context.newPage(),
        other = await context.newPage();
      for (const [i, page] of [p, other].entries()) {
        await page.goto("http://127.0.0.1:" + (5181 + i));
        await init(page);
        await page.evaluate(async () => {
          await seed("a");
          await seed("b");
          await attach("a");
        });
      }
      await context.setOffline(true);
      assert.deepEqual(await p.evaluate(() => counts()), [1, 1]);
      assert.deepEqual(await p.evaluate(() => hold()), [true, true]);
      assert.deepEqual(await p.evaluate(() => counts()), [0, 1]);
      assert.deepEqual(await other.evaluate(() => counts()), [1, 1]);
      await context.setOffline(false);
      const retry = await p.evaluate(async () => {
        await seed("a");
        await attach("a");
        let signals = 0;
        window.addEventListener("vault-cleanup-pending", () => signals++);
        indexedDB.deleteDatabase = () => {
          throw Error("interrupted");
        };
        const removed = await retention.retireVault();
        let rejected = false;
        try {
          await attach("a");
        } catch {
          rejected = true;
        }
        return [removed, rejected, signals, await counts()];
      });
      assert.deepEqual(retry, [false, true, 2, [1, 1]]);
      await p.reload();
      await init(p);
      await p.evaluate(async () => {
        retention.retryCleanup();
        await attach("a");
      });
      assert.deepEqual(await p.evaluate(() => counts()), [0, 1]);
      assert.deepEqual(await other.evaluate(() => counts()), [1, 1]);
      await p.evaluate(async () => {
        await seed("b");
        await attach("b");
        await retention.retireDenied("a".repeat(64));
      });
      assert(await p.evaluate(() => !!retention.activeVault()));
      assert.deepEqual(await p.evaluate(() => counts()), [0, 1]);
      console.log(
        name,
        "PASS A/B 1/1 -> 0/1 independent origin 1/1 offline queued writes repeated removal interrupted retry restart",
      );
    } finally {
      await browser.close();
    }
  }
})().catch((e) => {
  console.error(
    e.name,
    e.stack
      .split("\n")
      .filter((l) => l.includes("isolated.cjs"))
      .slice(0, 2),
  );
  process.exitCode = 1;
});
