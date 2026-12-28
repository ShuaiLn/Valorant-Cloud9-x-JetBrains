const fs = require("fs"),
  path = require("path"),
  req = require("module").createRequire(path.resolve("package.json")),
  pw = req("@playwright/test"),
  crypto = require("crypto"),
  assert = require("node:assert/strict"),
  { PNG } = req("pngjs");
// Run from frontend with the authorized private TEMP inputs. No remote requests.
const dir = fs.realpathSync(process.env.TEMP);
assert(dir.toUpperCase().startsWith("D:") && !dir.startsWith(process.cwd()));
const read = (name) => JSON.parse(fs.readFileSync(dir + "/" + name + ".json"));
const catalog = read("catalog");
const app = req("esbuild").buildSync({
  entryPoints: ["e2e/sparkSurface.tsx"],
  jsx: "automatic",
  bundle: true,
  write: false,
  outdir: "out",
  define: { "process.env.NODE_ENV": '"production"' },
});
const png = new PNG({ width: 32, height: 32 });
png.data.fill(235);
const logo = PNG.sync.write(png),
  digest = crypto.createHash("sha256").update(logo).digest("hex");
const sizes = {
  1920: 1080,
  1440: 900,
  1366: 768,
  1280: 720,
  1024: 768,
  768: 1024,
  390: 844,
  360: 800,
};
const wait = (page) =>
  page.evaluate(
    () =>
      new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => r(true))),
      ),
  );
const args = process.argv.slice(2);
async function run(engine, width) {
  assert(
    ["edge", "chromium", "firefox", "webkit"].includes(engine) && sizes[width],
  );
  const browser = await pw[engine === "edge" ? "chromium" : engine].launch(
    engine === "edge" ? { channel: "msedge" } : {},
  );
  const output = dir + "/" + engine + "-" + width + "-" + Date.now(),
    touch = width < 800 && engine !== "firefox";
  const record = {
    engine,
    width,
    version: browser.version(),
    touch,
    errors: [],
    steps: [],
    requests: [],
    status: "FAIL",
  };
  try {
    const page = await browser.newPage({
      viewport: { width, height: sizes[width] },
      hasTouch: touch,
      reducedMotion: width < 800 ? "reduce" : "no-preference",
    });
    page.setDefaultTimeout(3000);
    page.on("pageerror", (e) => {
      record.errors.push(e.message.slice(0, 80));
      console.log("error", e.message.slice(0, 80));
    });
    await page.route("**/*", (route) => {
      const r = route.request(),
        u = r.url();
      if (u.startsWith("blob:http://127.0.0.1:5173/")) return route.continue();
      if (u === "http://127.0.0.1:5173/")
        return route.fulfill({
          contentType: "text/html",
          body:
            '<!DOCTYPE html><html data-theme="' +
            (width < 800 ? "dark" : "light") +
            '"><style>body{margin:0;background:var(--ec-page);color:var(--ec-ink)}.ec-replay{--stage:72vh!important}.ec{--color-surface:var(--ec-raised);--color-text-primary:var(--ec-ink)}#wall{max-width:100%;display:block;margin:auto;background:#22343e}</style><div id="root"></div><div id="density" style="max-width:100%;width:fit-content;text-align:center;margin:auto"><canvas id="wall"></canvas><div id="wall-label"></div></div>',
        });
      record.requests.push([
        u.endsWith("north.png")
          ? "north"
          : u === catalog.portraits.jett
            ? "portrait"
            : "unexpected",
        !!r.headers().cookie,
        !!r.headers().authorization,
      ]);
      if (
        u === catalog.portraits.jett ||
        u === "http://127.0.0.1:5173/brand/north.png"
      )
        return route.fulfill({
          contentType: "image/png",
          body: logo,
          headers: { "Access-Control-Allow-Origin": "*" },
        });
      return route.abort();
    });
    await page.goto("http://127.0.0.1:5173/");
    for (const f of app.outputFiles)
      if (f.path.endsWith(".css")) await page.addStyleTag({ content: f.text });
      else await page.addScriptTag({ content: f.text });
    const save = (n, v) =>
      fs.writeFileSync(output + n + ".json", JSON.stringify(v));
    if (args.includes("wall-inventory")) {
      // Reuse the artwork keys and confidence levels from the accepted projection audit.
      const keys = read("wall-keys");
      assert.equal(new Set(keys.map(([a, b]) => a + "/" + b)).size, 148);
      const rows = await page.evaluate(
        ([data, keys]) => window.wallLevels(data, keys),
        [catalog, keys],
      );
      assert.equal(rows.length, 148 * 6);
      assert.deepEqual(record.errors, []);
      assert.deepEqual(record.requests, []);
      save("-artwork", rows);
      record.status = "PASS";
      console.log(engine, width, rows.length, "unmasked artwork probes PASS");
      return;
    }
    if (args.includes("wall")) {
      if (width === 1440) {
        const walls = await page.evaluate(() => window.walls());
        assert.equal(walls.length, 72);
        save("-walls", walls);
        const levels = await page.evaluate(
          (d) => window.wallLevels(d),
          catalog,
        );
        assert.equal(levels.length, 24);
        save("-levels", levels);
      }
      await visual({
        page,
        board: page.locator("#density"),
        record,
        output,
        touch,
        width,
        engine,
      });
      assert.deepEqual(record.errors, []);
      assert.deepEqual(record.requests, []);
      record.status = "PASS";
      console.log(engine, width, "wall PASS");
      return;
    }
    if (args.includes("numeric")) {
      const pairs = read("pairs"),
        real = read("real");
      const result = await page.evaluate(
        ([d, p, r]) => window.inventory(d, p, r),
        [catalog, pairs, real],
      );
      save("-inventory", result);
      console.log(
        engine,
        "inventory",
        result.results.length,
        result.max,
        result.inverse,
        result.actual,
      );
      const wall = await page.evaluate(() => window.walls());
      save("-walls", wall);
      console.log(
        "walls",
        wall.length,
        wall.reduce((s, t) => s + t.painted, 0),
      );
    }
    await page.evaluate(([d, l]) => window.run(d, l), [catalog, digest]);
    await page
      .waitForSelector(".player-badge", { timeout: 6000 })
      .catch(async (e) => {
        console.log(
          await page.evaluate(() => [
            document.body.innerText.slice(0, 220),
            document
              .querySelector(".spatial-board>svg")
              ?.getBoundingClientRect()
              .toJSON(),
            navigator.hardwareConcurrency,
          ]),
        );
        throw e;
      });
    await wait(page);
    const board = page.locator(".spatial-board"),
      badge = (i) => page.locator('.player-badge[data-player="' + i + '"]');
    console.log(
      engine,
      width,
      await page.locator(".player-badge").count(),
      await page.locator(".breadcrumb").count(),
      record.requests,
    );
    if (args.includes("visual"))
      await visual({
        page,
        board,
        badge,
        record,
        output,
        touch,
        width,
        engine,
      });
    assert.deepEqual(record.errors, []);
    record.status = "PASS";
  } finally {
    fs.writeFileSync(output + ".json", JSON.stringify(record));
    await browser.close();
  }
}
async function main() {
  for (const engine of args[0].split(","))
    for (const width of args[1].split(",").map(Number))
      await run(engine, width);
}
main().catch((e) => {
  console.log(e.stack.slice(0, 650));
  process.exitCode = 1;
});
async function visual({
  page,
  board,
  badge,
  record,
  output,
  touch,
  width,
  engine,
}) {
  const svg = board.locator(":scope > svg"),
    fan = board.locator(".ec-fan");
  const btn = (name) => page.getByRole("button", { name, exact: true }),
    click = async (l) => {
      if (touch) await l.tap();
      else await l.click();
    };
  async function compareWall() {
    const wall = page.locator("#density");
    assert.equal(
      await page.evaluate(() => window.showWall(true)),
      "Clipped density",
    );
    await snapshot("VR07", wall);
    assert.equal(
      await page.evaluate(() => window.showWall(false)),
      "Density · walls unverified",
    );
    await snapshot("unmasked", wall);
  }
  if (args.includes("wall")) return compareWall();
  async function snapshot(tag, el = board) {
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await wait(page);
    const state = await el.evaluate((e) => ({
      theme: document.documentElement.dataset.theme,
      width: innerWidth,
      height: innerHeight,
      overflow: document.documentElement.scrollWidth - innerWidth,
      focus:
        document.activeElement?.getAttribute("data-player") ??
        document.activeElement?.tagName,
      text: e.textContent.slice(-250),
      rect: e.getBoundingClientRect().toJSON(),
      labels: [...e.querySelectorAll(".player-badge")].map((m) => [
        m.getAttribute("data-player"),
        m.getAttribute("aria-pressed"),
        m.getAttribute("data-anchor"),
        m.getBoundingClientRect().toJSON(),
      ]),
    }));
    record.steps.push({ tag, state, requests: record.requests.length });
    assert(state.overflow <= 0, "overflow " + tag);
    if (!tag.startsWith("size")) {
      let a = await el.screenshot({
        path: output + "-" + tag + ".png",
        animations: "disabled",
      });
      await wait(page);
      let b = await el.screenshot({ animations: "disabled" });
      for (
        let i = 0;
        i < 3 && !PNG.sync.read(a).data.equals(PNG.sync.read(b).data);
        i++
      ) {
        fs.writeFileSync(output + "-" + tag + "-unsettled" + i + ".png", a);
        a = b;
        await wait(page);
        b = await el.screenshot({ animations: "disabled" });
        record.steps.at(-1).resettled = i + 1;
      }
      fs.writeFileSync(output + "-" + tag + ".png", a);
      assert(
        PNG.sync.read(a).data.equals(PNG.sync.read(b).data),
        "unstable " + tag,
      );
      record.steps.at(-1).paired = true;
      fs.writeFileSync(output + "-" + tag + ".txt", await el.ariaSnapshot());
    }
  }
  async function positions() {
    await wait(page);
    const r = await svg.evaluate((s) => {
      const box = s.getBoundingClientRect(),
        b = [...s.querySelectorAll(".player-badge")],
        lines = [...s.querySelectorAll(":scope > line")];
      let overlaps = 0,
        clipped = 0,
        err = 0,
        size = 0;
      const dims = [];
      for (const m of b) {
        const r = m.querySelector(".badge-shell").getBoundingClientRect(),
          i = Number(m.getAttribute("data-player"));
        if (
          r.x < box.x - 0.5 ||
          r.right > box.right + 0.5 ||
          r.y < box.y - 0.5 ||
          r.bottom > box.bottom + 0.5
        )
          clipped++;
        if (
          dims.some(
            (t) =>
              t.x < r.right &&
              t.right > r.x &&
              t.y < r.bottom &&
              t.bottom > r.y,
          )
        )
          overlaps++;
        dims.push(r);
        size =
          m.getScreenCTM().a *
          m.querySelector(".badge-shell").height.baseVal.value;
        const [x, y] = m.getAttribute("data-anchor").split(",").map(Number);
        const l = lines[i];
        err = Math.max(
          err,
          Math.hypot(l.x1.baseVal.value - x, l.y1.baseVal.value - y),
        );
        const p = new DOMPoint(
          l.x2.baseVal.value,
          l.y2.baseVal.value,
        ).matrixTransform(s.getScreenCTM());
        err = Math.max(
          err,
          Math.hypot(p.x - (r.x + r.width / 2), p.y - (r.y + r.height / 2)),
        );
      }
      return {
        count: b.length,
        overlaps,
        clipped,
        err,
        size,
        focus: document.activeElement?.getAttribute("data-player"),
      };
    });
    record.steps.push(r);
    assert(
      r.count === 10 &&
        r.overlaps === 0 &&
        r.clipped === 0 &&
        r.err <= 1 &&
        Math.abs(r.size - 40) < 1,
      JSON.stringify(r),
    );
  }
  await positions();
  assert.equal(await board.locator(".breadcrumb").count(), 284);
  await pw.expect(board.locator(".player-badge image")).toHaveCount(2);
  assert.equal(await board.locator(".board-legend img").count(), 1);
  assert.equal(
    await badge(2).locator(".badge-shell").getAttribute("stroke-dasharray"),
    "6 4",
  );
  assert.match(await badge(8).getAttribute("aria-label"), /Dead/);
  assert.match(await badge(9).getAttribute("aria-label"), /Unverified/);
  assert.equal(
    await board.getByText(/camera & layers|position key/i).count(),
    0,
  );
  await snapshot("VR14");
  await board.locator("summary").click();
  await board.getByRole("button", { name: /Follow player/ }).click();
  await pw
    .expect(page.locator('[role="option"] .ec-player-mark'))
    .toHaveCount(10);
  await pw
    .expect(page.locator('[role="option"] .ec-player-mark img'))
    .toHaveCount(5);
  await page.keyboard.press("Escape");
  await board.locator("summary").click();
  if (!touch) {
    await badge(1).hover();
    await pw.expect(board.locator(".ec-identify")).toContainText(/Alix.*Jett/);
  }
  for (const z of [1, 8]) {
    if (z === 8) for (let j = 0; j < 6; j++) await btn("Zoom in").click();
    await positions();
    for (let i = 0; i < 10; i++) {
      const b = badge(i);
      if (i % 2 === 0) await click(b);
      else {
        await b.focus();
        await page.keyboard.press("Enter");
      }
      await pw.expect(b).toHaveAttribute("aria-pressed", "true");
      assert.equal(await fan.count(), 1);
      assert.match(await fan.innerText(), /health/);
      assert.equal(
        await board.locator(".player-badge[aria-pressed=true]").count(),
        1,
      );
    }
    await page.keyboard.press("Escape");
    await pw.expect(fan).toHaveCount(0);
    await pw.expect(badge(9)).toBeFocused();
    await click(badge(2));
    await click(badge(2));
    await pw.expect(fan).toHaveCount(0);
    await click(badge(1));
    await svg.click({ position: { x: 7, y: 7 } });
    await pw.expect(fan).toHaveCount(0);
    await pw.expect(badge(1)).toBeFocused();
  }
  await click(badge(0));
  await snapshot("VR04");
  await btn("Zoom out").click();
  await positions();
  assert.equal(await fan.count(), 1);
  await btn("Toggle map depth").click();
  await positions();
  const before = await badge(0).getAttribute("data-anchor");
  await svg.focus();
  await page.keyboard.press("ArrowRight");
  assert.notEqual(await badge(0).getAttribute("data-anchor"), before);
  const box = await svg.boundingBox();
  await page.mouse.move(box.x + 20, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x + 75, box.y + 8);
  await page.mouse.up();
  await btn("Fit").click();
  await positions();
  await snapshot("VR13");
  await btn("Fullscreen").click();
  await wait(page);
  record.fullscreen = await page.evaluate(() => !!document.fullscreenElement);
  if (record.fullscreen) {
    await positions();
    await click(badge(3));
    await pw.expect(badge(3)).toHaveAttribute("aria-pressed", "true");
    await btn("Exit fullscreen").click();
    await wait(page);
  } else assert.match(await board.innerText(), /Fullscreen is unavailable/);
  for (const [mode, label] of [
    ["Approximate", "Approximate"],
    ["Historical", "Approximate · historical · 12.05"],
    ["Estimated", "Estimated"],
    ["Raw", "Raw XY"],
    ["Failed", "Raw XY"],
    ["Pending", "Raw XY"],
    ["Verified", "Verified Overlay"],
  ]) {
    await btn(mode).click();
    await pw.expect(board.locator(".ec-map-tools")).toContainText(label);
    await positions();
    if (mode !== "Pending") await pw.expect(fan).toHaveCount(0);
    if (mode === "Estimated") await snapshot("VR27");
    if (label === "Raw XY")
      assert.equal(await board.locator("foreignObject").count(), 0);
    if (mode === "Raw") await snapshot("native");
    if (mode === "Approximate" || mode === "Estimated") {
      const xy = await badge(0).getAttribute("data-anchor");
      await btn("Zoom in").click();
      await btn("Toggle map depth").click();
      await btn("Fit").click();
      await btn("Toggle map depth").click();
      assert.equal(await badge(0).getAttribute("data-anchor"), xy);
      await click(badge(2));
    }
  }
  await btn("Empty").click();
  await pw.expect(board.locator(".player-badge")).toHaveCount(0);
  await btn("Verified").click();
  await positions();
  for (const v of width === 1440
    ? [1920, 1366, 1280, 1024, 768, 390]
    : [844, width]) {
    await page.setViewportSize({ width: v, height: sizes[v] || 390 });
    await page.waitForFunction((v) => innerWidth === v, v);
    await wait(page);
    await positions();
    await snapshot("size" + v);
  }
  await page.evaluate(() => {
    document.body.style.zoom = "2";
  });
  await wait(page);
  const over = await page.evaluate(() => [
    innerWidth,
    document.documentElement.scrollWidth,
    ...[...document.querySelectorAll("body *")]
      .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
      .slice(0, 5)
      .map((e) => [
        e.tagName,
        e.getAttribute("class"),
        e.getBoundingClientRect().right,
      ]),
  ]);
  assert(over[0] >= over[1], "zoom reflow " + JSON.stringify(over));
  await page.evaluate(() => {
    document.body.style.zoom = "";
    document.documentElement.dataset.theme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  });
  await wait(page);
  await compareWall();
  assert(
    record.requests.length === 2 &&
      record.requests.every(
        ([kind, c, a]) => kind !== "unexpected" && !c && !a,
      ),
    JSON.stringify(record.requests),
  );
  console.log(engine, width, "visual PASS", record.fullscreen);
}
