// Run from frontend on the verified private catalog and G8A name/patch/confidence triples.
const fs = require("fs"),
  path = require("path"),
  req = require("module").createRequire(path.resolve("package.json")),
  pw = req("playwright"),
  assert = require("node:assert/strict");
const app = req("esbuild").buildSync({
  entryPoints: ["e2e/sparkSpatial.tsx"],
  jsx: "automatic",
  bundle: true,
  write: false,
  outdir: "out",
  define: { "process.env.NODE_ENV": '"production"' },
});
const [engine, w, theme, extra] = process.argv.slice(2),
  width = Number(w),
  dir = process.env.TEMP;
const output =
  dir + "/" + engine + "-" + width + "-" + theme + "-" + Date.now();
const read = (n) => JSON.parse(fs.readFileSync(dir + "/" + n + ".json"));
const record = { engine, width, theme, errors: [], steps: [], walls: [] };
(async () => {
  const browser = await pw[engine === "edge" ? "chromium" : engine].launch(
    engine === "edge" ? { channel: "msedge" } : {},
  );
  record.version = browser.version();
  try {
    const p = await browser.newPage({
      viewport: { width, height: width < 600 ? 800 : 900 },
      hasTouch: engine !== "firefox" && width < 600,
      reducedMotion: theme === "dark" ? "reduce" : "no-preference",
    });
    p.on("pageerror", (e) => {
      console.log(e.message.slice(0, 190));
      record.errors.push(e.name);
    });
    p.setDefaultTimeout(3500);
    await p.route("**/*", (r) =>
      r.request().url() === "http://127.0.0.1:5173/"
        ? r.fulfill({
            contentType: "text/html",
            body:
              '<!doctype html><html data-theme="' +
              theme +
              '"><style>body{margin:0;background:var(--ec-page);font:15px Arial;color:var(--ec-ink)}*{box-sizing:border-box}button,select{color:inherit;background:var(--ec-raised);border:1px solid var(--ec-rule);border-radius:8px}a{color:var(--ec-selected)}</style><div id="root"></div>',
          })
        : r.abort(),
    );
    await p.goto("http://127.0.0.1:5173/");
    for (const f of app.outputFiles)
      if (f.path.endsWith(".css")) await p.addStyleTag({ content: f.text });
      else await p.addScriptTag({ content: f.text });
    if (extra === "cycles") {
      const client = await p.context().newCDPSession(p);
      await client.send("Performance.enable");
      const memory = async () => {
        await client.send("HeapProfiler.collectGarbage");
        return Object.fromEntries(
          (await client.send("Performance.getMetrics")).metrics
            .filter((v) =>
              [
                "JSHeapUsedSize",
                "Nodes",
                "JSEventListeners",
                "Documents",
                "Frames",
              ].includes(v.name),
            )
            .map((v) => [v.name, v.value]),
        );
      };
      record.cycles = [];
      for (let i = 0; i <= 20; i++) {
        const before = await memory();
        const results = await p.evaluate(async () => {
          const rows = [],
            frame = () => new Promise((ok) => requestAnimationFrame(ok)),
            frames = [];
          for (const mode of ["Routes", "Formation", "Standard", "Death"]) {
            for (const b of mode === "Routes" || mode === "Formation"
              ? [-1]
              : [0, -1]) {
              const started = performance.now(),
                audit = await window.scene(mode, b);
              const ready = performance.now();
              if (mode === "Routes")
                document.querySelectorAll(".sp-person")[0].click();
              if (mode === "Formation")
                document.querySelectorAll(".sp-team button")[1].click();
              if (audit.mask)
                document
                  .querySelectorAll(".sp-shortcuts button[aria-pressed]")[0]
                  .click();
              await frame();
              const at = performance.now();
              const list = Array.from(
                document.querySelectorAll(".sp-plot>canvas"),
              );
              const states = Array.from(
                document.querySelectorAll(".sp-scene"),
              ).map((s) => s.dataset.mode);
              const item = {
                mode,
                b,
                setup: ready - started,
                ms: at - started,
                states,
                bytes: list.reduce((n, c) => n + c.width * c.height * 4, 0),
              };
              if (audit.mask) {
                const plane = list[0];
                plane.dispatchEvent(
                  new KeyboardEvent("keydown", {
                    key: "ArrowRight",
                    bubbles: true,
                  }),
                );
                await frame();
                item.picked = !!document.querySelector(".sp-value");
                document
                  .querySelector(".sp-glass [aria-label='Zoom in']")
                  .click();
                await frame();
                item.separate =
                  document.querySelectorAll(".sp-plot>div")[0].style
                    .transform !==
                  document.querySelectorAll(".sp-plot>div")[1].style.transform;
              }
              rows.push(item);
            }
          }
          let prev = await frame();
          for (let j = 0; j < 20; j++) {
            const now = await frame();
            frames.push(now - prev);
            prev = now;
          }
          return { rows, frames };
        });
        record.cycles.push({ before, ...results, released: await memory() });
        assert(
          results.rows.every(
            (v) =>
              v.states.every((s) => s === v.mode) &&
              (v.states.length === 1 || (v.picked && v.separate)),
          ),
        );
      }
      record.ok = true;
      console.log("cycles", record.cycles.length);
      return;
    }
    if (extra === "utility") {
      const marks = p.locator(".sp-plot>canvas");
      const inventory = await p.evaluate(
        ([c, k]) => window.inventory(c, k, true),
        [read("catalog"), read("keys")],
      );
      assert.equal(inventory.length, 210);
      record.inventory = inventory.map(([name, patch, , , a]) => [
        name,
        patch,
        a.projection,
        a.marks,
      ]);
      for (const state of ["failed", "pending", "empty", "ready"]) {
        const audit = await p.evaluate(
          (state) => scene("Utility", -1, state),
          state,
        );
        assert.equal(audit.marks, state === "empty" ? 0 : 2);
        assert.equal(await p.getByText("Camera & Layers").count(), 0);
        record.steps.push(audit);
      }
      for (const i of [0, 1, 2, 3, 4, 5])
        for (const masked of [true, false]) {
          await p.evaluate((b) => scene("Utility", b), masked ? i : -i - 1);
          const tilt = p.locator(".sp-glass [aria-pressed]");
          if ((await tilt.getAttribute("aria-pressed")) === "true")
            await tilt.click();
          const sample = await marks.evaluate((el, i) => {
            const ctx = el.getContext("2d");
            const at = (x, y) =>
              Array.from(
                ctx.getImageData(60 + 20 * y, 260 - 20 * x, 1, 1).data,
              );
            const a = i === 3 ? [4, 4] : i === 5 ? [0, 5] : [4, 5];
            const b = [
              [6, 5],
              [5, 5],
              [6, 5],
              [5, 5],
              [5, 6],
              [-1, 5],
            ][i];
            return { source: at(...a), beyond: at(...b) };
          }, i);
          record.walls.push({ i, masked, ...sample });
          assert(
            sample.source[0] > sample.source[1] &&
              sample.source[3] > 0 &&
              (masked ? sample.beyond[3] === 0 : sample.beyond[3] > 0),
            JSON.stringify(record.walls.at(-1)),
          );
          if (i === 0) {
            const check = async () => {
              await marks.press("Home");
              await p.getByRole("tooltip").waitFor();
              assert.match(
                await p.getByRole("tooltip").innerText(),
                /Total Casts · 2/,
              );
              await marks.press("Escape");
            };
            await check();
            await marks.press("+");
            await marks.press("Shift+ArrowRight");
            await check();
            if (await tilt.isEnabled()) {
              await tilt.click();
              await check();
            }
            await p.getByText("Fit", { exact: true }).click();
            await check();
            if (engine === "chromium") {
              await p.getByText("Fullscreen", { exact: true }).click();
              await p.getByText("Exit fullscreen").waitFor();
              await check();
              await p.getByText("Exit fullscreen").click();
            }
            await p.screenshot({
              path: output + (masked ? "-walls.png" : "-normal.png"),
            });
          }
        }
      assert.equal(record.errors.length, 0);
      record.ok = true;
      console.log(engine, width, inventory.length, record.walls.length);
      return;
    }
    if (extra === "inventory") {
      const list = await p.evaluate(
        ([c, k]) => window.inventory(c, k),
        [read("catalog"), read("keys")],
      );
      assert.equal(list.length, 840);
      record.inventory = list;
      console.log("inventory", list.length);
      return;
    }
    const step = async (...args) => {
      const v = await p.evaluate((args) => window.scene(...args), args);
      record.steps.push(v);
      assert(v.overflow <= 0);
      assert.equal(
        await p
          .getByText(
            /Camera & Layers|Raw cell|Spatial evidence|Compare players|Show everyone|Movement range|Observed transitions|Choose an observation|Support breaks/i,
          )
          .count(),
        0,
      );
      return v;
    };
    const b = (name) => p.getByRole("button", { name, exact: true }),
      map = p.locator(".sp-plot>canvas").first();
    const cap = async (k) => {
      await p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          ),
      );
      const full = await p.evaluate(() => !!document.fullscreenElement);
      const root = full
        ? p.locator(".sp-scene:fullscreen")
        : p.locator("#root");
      const actual = await p.evaluate(() => innerWidth);
      const layout = await root
        .locator("button,select,canvas,summary")
        .evaluateAll((list) =>
          list
            .filter((n) => n.clientHeight)
            .map((n) => [
              n.ariaLabel || n.textContent,
              ...["x", "y", "width", "height"].map(
                (k) => n.getBoundingClientRect()[k],
              ),
            ]),
        );
      assert(
        layout.every(([, x, , w]) => x >= -1 && x + w <= innerWidthSafe()),
        "visible bounds " + k,
      );
      function innerWidthSafe() {
        return actual + 1;
      }
      const a = await root.screenshot({
        path: output + "-" + k + ".png",
        animations: "disabled",
      });
      fs.writeFileSync(
        output + "-" + k + ".txt",
        (await root.ariaSnapshot()) + "\n" + JSON.stringify(layout),
      );
      assert(a.length > 2000);
    };
    const select = async (name) => {
      await p.getByRole("button", { name: /Heatmap metric/ }).click();
      assert.equal(await p.getByRole("option").count(), 9);
      await p.getByRole("option", { name, exact: true }).click();
    };
    const focus = async () => {
      await map.press("ArrowRight");
      await p.locator(".sp-value").waitFor();
      await p.keyboard.press("Escape");
      await p.locator(".sp-value").waitFor({ state: "detached" });
      assert.equal(await p.locator(".sp-value").count(), 0);
    };
    assert.equal((await step("Routes")).marks, 0);
    const players = p.locator(".sp-person:enabled");
    await players.first().click();
    await players.nth(1).click();
    await p.getByLabel("Movement team").selectOption("");
    await players.nth(3).click();
    assert.equal(await p.locator(".sp-person[aria-pressed=true]").count(), 3);
    await p.getByLabel("Movement team").selectOption("A");
    await players.first().click();
    await players.nth(1).click();
    await p.getByText("Choose players to show their routes.").waitFor();
    await players.first().click();
    await p.getByLabel("Exact life only").click();
    await p.getByRole("slider", { name: "Start" }).press("ArrowRight");
    await focus();
    await step("Formation");
    assert.match(
      await p.locator(".sp-team").first().innerText(),
      /5 source units/,
    );
    const start = p.getByRole("slider", { name: "Start" }),
      end = p.getByRole("slider", { name: "End" }),
      cursor = p.getByRole("slider", { name: "Formation time" });
    if (engine === "chromium" || engine === "edge") {
      const rect = await cursor.boundingBox();
      const bar = await p.locator(".sp-track").boundingBox();
      const y = rect.y + rect.height / 2;
      await p.mouse.move(rect.x + rect.width / 2, y);
      await p.mouse.down();
      await p.mouse.move(bar.x + bar.width, y, { steps: 5 });
      await p.mouse.up();
      assert.equal(await cursor.getAttribute("aria-valuenow"), "71.001");
    }
    await end.press("Home");
    await start.press("ArrowRight");
    for (const slider of [start, end, cursor])
      assert.equal(await slider.getAttribute("aria-valuenow"), "30");
    await end.press("End");
    await p.locator(".sp-team button").last().click();
    assert.equal(await cursor.getAttribute("aria-valuenow"), "65");
    // Both teams occupy the same three positions at 65 seconds.
    const anchor = p.locator(".sp-plot > i");
    const identity = p.locator(".sp-value .sp-branch").first();
    await map.press("Home");
    const firstAnchor = await anchor.boundingBox();
    const firstPlayer = await identity.innerText();
    await cap("overlap-a");
    for (let i = 0; i < 3; i++) await map.press("ArrowRight");
    assert.notEqual(await identity.innerText(), firstPlayer);
    assert.deepEqual(await anchor.boundingBox(), firstAnchor);
    assert.equal(await p.locator(".sp-value").count(), 1);
    assert.equal(await p.locator(".sp-value line").count(), 4);
    await cap("overlap-b");
    await p.keyboard.press("Escape");
    await p.locator(".sp-value").waitFor({ state: "detached" });
    await focus();
    await p.locator(".sp-team button").first().click();
    await p.locator(".sp-team button").last().click();
    assert(await cursor.isDisabled());
    for (const status of ["failed", "empty", "pending", "ready"])
      for (const mode of ["Routes", "Formation", "Standard", "Death"])
        await step(mode, -1, status);
    await step("Standard");
    await cap("standard");
    await p.getByRole("button", { name: /Heatmap metric/ }).press("Enter");
    await cap("metric");
    await p.keyboard.press("Home");
    for (let i = 0; i < 5; i++) await p.keyboard.press("ArrowDown");
    await p.keyboard.press("Enter");
    await p.locator("[data-mode=Death]").waitFor();
    await cap("death");
    await map.press("ArrowRight");
    await cap("hotspot");
    await b("View Replay").click();
    assert.equal(await p.evaluate(() => document.body.dataset.jump), "true");
    await p.keyboard.press("Escape");
    await p.locator(".ec-field-options summary").click();
    await cap("filters");
    if (engine === "edge" || engine === "chromium") {
      const choose = async (field, value) => {
        await p
          .getByRole("button", {
            name: new RegExp("^" + field + "(?: .*?)? ·"),
          })
          .click();
        await p.getByRole("option", { name: value, exact: true }).click();
      };
      await choose("Side", "attacker");
      await choose("Phase", "Pre-plant");
      assert.match(await map.getAttribute("aria-label"), /1 supported samples/);
      await choose("Cell width", "100");
      await p.getByLabel("Smoothing").uncheck();
      assert.match(await p.locator(".sp-legend").innerText(), /Smoothing off/);
      await p.getByLabel("Smoothing").check();
      await p.getByRole("slider", { name: "End" }).press("Home");
      assert.match(await map.getAttribute("aria-label"), /0 supported samples/);
      await p.getByRole("slider", { name: "End" }).press("End");
      await select("Sampled occupancy");
      await choose("Interval", "250");
      await p.getByText("Limitations", { exact: true }).click();
      await p.getByText("All limitations", { exact: true }).waitFor();
      await step("Death");
    }
    await b("Compare teams").click();
    assert.equal(await p.locator(".sp-scene").count(), 2);
    await b("Zoom in").first().click();
    const transforms = await p
      .locator(".sp-plot>div")
      .evaluateAll((list) => list.map((n) => n.style.transform));
    assert.notEqual(...transforms);
    await select("Sampled occupancy");
    await focus();
    for (const mode of ["Standard", "Death"])
      for (const i of [0, 1, 2, 3, 4, 5]) {
        for (const masked of [true, false]) {
          await step(mode, masked ? i : -i - 1);
          const toggle = p.locator(".sp-glass [aria-pressed]");
          if ((await toggle.getAttribute("aria-pressed")) === "true")
            await toggle.click();
          const check = await map.evaluate(
            (el, [i, masked]) => {
              const ctx = el.getContext("2d");
              const at = (x, y) =>
                ctx.getImageData(60 + 20 * y, 260 - 20 * x, 1, 1).data[3];
              const a = i === 3 ? [4, 4] : i === 5 ? [0, 5] : [4, 5],
                bad = [
                  [6, 5],
                  [5, 5],
                  [6, 5],
                  [5, 5],
                  [5, 6],
                  [-1, 5],
                ][i];
              return {
                source: at(...a),
                bad: at(...bad),
                label: document.querySelector(".sp-legend strong").textContent,
              };
            },
            [i, masked],
          );
          record.walls.push({ mode, i, masked, ...check });
          assert(
            check.source > 0 && (!masked ? check.bad > 0 : check.bad === 0),
            JSON.stringify(record.walls.at(-1)),
          );
          if (i === 0) {
            const box = await map.boundingBox();
            const pos = { x: box.width * 0.5, y: box.height * 0.5625 };
            const hit = async () =>
              width < 600 && engine !== "firefox"
                ? map.tap({ position: pos })
                : map.click({ position: pos });
            await map.click({
              position: { x: box.width * 0.1, y: box.height * 0.1 },
            });
            assert.equal(await p.locator(".sp-value").count(), 0);
            await hit();
            await p.locator(".sp-value").waitFor();
            await hit();
            await p.locator(".sp-value").waitFor({ state: "detached" });
            assert.equal(await p.locator(".sp-value").count(), 0);
            await b("Zoom in").click();
            await focus();
            await map.press("Shift+ArrowRight");
            await focus();
            await toggle.click();
            await focus();
            await b("Fit").click();
            if (mode === "Death") {
              await b("Fullscreen").click();
              if (await p.evaluate(() => !!document.fullscreenElement)) {
                await cap(masked ? "contained" : "ordinary");
                await b("Exit fullscreen").click();
              }
            }
          }
        }
      }
    assert.deepEqual(record.errors, []);
    record.ok = true;
    console.log(engine, width, theme, record.walls.length);
  } finally {
    fs.writeFileSync(output + ".json", JSON.stringify(record));
    await browser.close();
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 850));
  process.exitCode = 1;
});
