// Run through checks/worker.py corrective with private D-drive TEMP.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const req = require("module").createRequire(path.resolve("package.json")),
  pw = req("playwright"),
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
const test = req("@playwright/test"),
  expect = test.expect.configure({ timeout: 20000 });
Object.defineProperty(test, "expect", { value: expect });
const { deviceJourney } = req("./e2e/deviceJourney.ts");
const baseURL = "https://127.0.0.1:5173",
  dir = process.env.TEMP;
// Called from the private loopback harness using the same offline device journey as SP-06.
async function verify({
  page: p,
  engine,
  deviceJourney,
  baseURL,
  assert,
  snap,
}) {
  const r = p.locator(".ec-replay"),
    b = (name, root = r) => root.getByRole("button", { name, exact: true }),
    click = async (name) => b(name).click(),
    sleep = (ms) => p.waitForTimeout(ms);
  const sample = { engine, checks: [], measurements: [] };
  const mark = (name) => {
    console.log(engine, name);
    sample.checks.push(name);
  };
  const equal = async (l, attr, v) => {
    await p.waitForFunction(
      ([el, attr, v]) => el.getAttribute(attr) === v,
      [await l.elementHandle(), attr, String(v)],
      { timeout: 4000 },
    );
  };
  const team = async () => {
    const h = p.locator(".ec-history"),
      tabs = h.locator(".ec-choices > button"),
      pick = (n) => b(String(n), h).click(),
      search = p.getByLabel("Search matches"),
      date = await search.inputValue(),
      row = h.locator(".ec-history-row > button").first(),
      active = async (i) => equal(tabs.nth(i), "aria-pressed", "true");
    assert.equal(await tabs.count(), 0);
    await search.fill("");
    await pick(1);
    assert.equal(await tabs.count(), 0);
    await pick("Clear");
    await p.locator(".ec-target.own").click();
    await p.getByLabel("Search teams").fill("Akave");
    await p
      .locator(".ec-teamrow:enabled")
      .filter({ hasNotText: "Shared history" })
      .first()
      .click();
    await active(0);
    await row.waitFor();
    mark("opponent only and initial");
    await search.fill("no-match-xyz");
    await pick(3);
    await active(0);
    await search.fill("");
    for (const n of [1, 3, 5, 10]) {
      const i = n === 3 || n === 10 ? 1 : 0;
      await tabs.nth(i).click();
      await active(i);
      await b(String(n), h).scrollIntoViewIfNeeded();
      const y = await p.evaluate(() => scrollY);
      await pick(n);
      await active(1 - i);
      assert.equal(await p.evaluate(() => scrollY), y);
      assert.equal(await row.getAttribute("aria-pressed"), "false");
      if (n === 1) await snap("team-auto", h);
      await tabs.nth(i).click();
      await active(i);
      await equal(row, "aria-pressed", "true");
      await pick("Clear");
    }
    mark("recent 1 3 5 10 both orders");
    await tabs.first().click();
    await p.locator("#maps").click();
    const dialog = p.getByRole("dialog"),
      first = dialog.locator(".ec-history-row").first();
    await b("Custom", dialog).click();
    await first.locator(":scope>button").click();
    await first.locator("div button").first().click();
    await first.locator("div button").first().click();
    await equal(
      dialog.locator(".ec-choices > button").first(),
      "aria-pressed",
      "true",
    );
    await b("Done", dialog).click();
    await active(1);
    await pick(3);
    await active(1);
    await tabs.first().click();
    await equal(row, "aria-pressed", "true");
    await pick(5);
    await active(0);
    await tabs.last().click();
    await active(1);
    await pick("Clear");
    await tabs.first().click();
    await pick("Clear");
    await row.click();
    await active(0);
    await pick("Done");
    await active(1);
    await tabs.first().click();
    await sleep(450);
    await active(0);
    await tabs.last().click();
    await active(1);
    await p.locator(".ec-target.own").click();
    await b("Clear Own Team", p).click();
    await search.fill(date);
    await row.click();
    await equal(row, "aria-pressed", "true");
    mark("custom done, inline edits, both complete and manual navigation");
  };
  const journey = await deviceJourney(p.context(), p, baseURL, 1, false, {
    before: team,
  });
  const axis = r.locator(".ec-axis input"),
    timeline = r.locator(".ec-timeline");
  await axis.waitFor();
  await b("Settings", p).click();
  await p.getByText("Map attribution", { exact: true }).click();
  await p.getByRole("link", { name: "Legal Jibber Jabber" }).waitFor();
  await p.keyboard.press("Escape");
  await snap("round", r.locator(".ec-round"));
  await timeline.scrollIntoViewIfNeeded();
  await snap("replay", timeline);
  const at = (i) => equal(r, "data-index", i);
  await click("Next event");
  await at(1);
  await click("Previous event");
  await at(0);
  await click("Last event");
  await at(await axis.getAttribute("max"));
  await click("Restart");
  await at(0);
  await r.getByRole("button", { name: /^Playback speed/ }).click();
  assert.equal(
    await p
      .getByRole("listbox", { name: "Playback speed" })
      .getByRole("option")
      .count(),
    6,
  );
  await p.getByRole("option", { name: "8×", exact: true }).click();
  await click("Play");
  // At 8x a round can end between a locator check and a remote click.
  // Act on the first advancing frame and verify the resulting paused state.
  await p.waitForFunction(() => {
    const replay = document.querySelector(".ec-replay");
    if (replay.dataset.index === "0") return false;
    const pause = replay.querySelector('.ec-play[aria-label="Pause"]:enabled');
    if (!pause) return false;
    pause.click();
    return true;
  });
  await b("Play").waitFor();
  await axis.press("Home");
  await at(0);
  const box = await axis.boundingBox();
  await p.mouse.move(box.x + 3, box.y + 21);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width - 1, box.y + 21, { steps: 6 });
  await p.mouse.up();
  await at(await axis.getAttribute("max"));
  await click("First event");
  await at(0);
  await axis.press("ArrowRight");
  await at(1);
  await equal(r.locator(".ec-plane"), "data-index", 1);
  await equal(r.locator(".ec-inspector"), "data-index", 1);
  await click("Next round");
  await b("Previous round").waitFor();
  await r.getByRole("button", { name: /Replay round.*Round 2$/ }).waitFor();
  const round = r.locator(".ec-round .ec-choice");
  assert.equal(await round.locator("span[aria-hidden]").isVisible(), false);
  await round.press("Enter");
  await p
    .getByRole("listbox", { name: "Replay round" })
    .getByRole("option", { name: "Round 1", exact: true })
    .click();
  await r.getByRole("button", { name: /Replay round.*Round 1$/ }).waitFor();
  await at(0);
  mark("transport, speed, seek, synchronization, round");
  const plot = r.locator(".sp-plot").first(),
    c = plot.locator(":scope>canvas"),
    scene = r.locator(".sp-scene").first(),
    rail = r.locator(".sp-interval"),
    node = plot.locator(".sp-value");
  async function settle() {
    await sleep(260);
  }
  async function center() {
    await c.evaluate((e) => {
      e.scrollIntoView({ block: "center", behavior: "instant" });
      e.focus({ preventScroll: true });
    });
    await settle();
  }
  async function rects() {
    return r.evaluate((e) => [
      scrollX,
      scrollY,
      ...Array.from(
        e.querySelectorAll(
          ".ec-columns,.ec-inspector,.sp-plot,.sp-scene,.sp-legend,.sp-interval,.sp-glass,.ec-round,.sp-team,.sp-shortcuts,.ec-field,.ec-movement,.sp-track,.sp-metric,.ec-pinned",
        ),
      ).flatMap((n) => {
        let { x, y, width, height } = n.getBoundingClientRect();
        return [x, y, width, height];
      }),
    ]);
  }
  async function measure(mode, where) {
    await node.waitFor();
    await settle();
    const result = await plot.evaluate((el) => {
      const box = el.getBoundingClientRect(),
        anchor = el.querySelector("i").getBoundingClientRect(),
        ax = anchor.x + anchor.width / 2,
        ay = anchor.y + anchor.height / 2;
      const cards = Array.from(el.querySelectorAll(".sp-branch")),
        rs = cards.map((c) => c.getBoundingClientRect());
      const lines = Array.from(el.querySelectorAll("line")),
        err = [];
      rs.forEach((a, i) => {
        const line = lines[i],
          pt = new DOMPoint(
            line.x1.baseVal.value,
            line.y1.baseVal.value,
          ).matrixTransform(line.getScreenCTM());
        err.push(Math.hypot(pt.x - ax, pt.y - ay));
        if (
          a.left < box.left ||
          a.right > box.right ||
          a.top < box.top ||
          a.bottom > box.bottom ||
          rs.some(
            (b, j) =>
              i !== j &&
              a.x < b.right &&
              a.right > b.x &&
              a.top < b.bottom &&
              a.bottom > b.top,
          ) ||
          (a.x < ax + 10 &&
            a.right > ax - 10 &&
            a.top < ay + 10 &&
            a.bottom > ay - 10)
        )
          err.push(999);
      });
      return {
        anchor: [(ax - box.x) / box.width, (ay - box.y) / box.height],
        cards: rs.length,
        err: Math.max(...err),
        overflow: cards.map((c) => [
          c.scrollWidth - c.clientWidth,
          c.scrollHeight - c.clientHeight,
        ]),
        width: box.width,
      };
    });
    sample.measurements.push({ mode, where, ...result });
    await snap(mode + "-" + where, plot);
    assert.equal(result.cards, 4);
    assert(result.err <= 1, JSON.stringify(result));
    assert(
      result.overflow.flat().every((n) => n <= 1),
      JSON.stringify(result),
    );
  }
  async function drag(l, x) {
    const target = await l.boundingBox(),
      bar = await r.locator(".sp-track").boundingBox(),
      y = target.y + target.height / 2;
    await p.mouse.move(target.x + target.width / 2, y);
    await p.mouse.down();
    await p.mouse.move(bar.x + bar.width * x, y, { steps: 8 });
    await p.mouse.up();
  }
  async function slider(mode) {
    await rail.scrollIntoViewIfNeeded();
    await settle();
    const start = rail.getByRole("slider", { name: "Start" }),
      end = rail.getByRole("slider", { name: "End" }),
      value = async (l) => Number(await l.getAttribute("aria-valuenow"));
    const bounds = async () =>
      rail.evaluate((el) => {
        const track = el.querySelector(".sp-track").getBoundingClientRect(),
          fill = el.querySelector(".sp-fill").getBoundingClientRect();
        const buttons = [...el.querySelectorAll("button")]
          .slice(0, 2)
          .map((v) => v.getBoundingClientRect());
        const ticks = [...el.querySelectorAll(".sp-tick")].map((v) =>
          v.getBoundingClientRect(),
        );
        return {
          tickOverlap: ticks.some((v, i) => i && ticks[i - 1].right > v.left),
          dy: Math.max(
            ...buttons.map((b) =>
              Math.abs(b.y + b.height / 2 - track.y - track.height / 2),
            ),
          ),
          dx: Math.max(
            ...buttons.map((b, i) =>
              Math.abs(b.x + b.width / 2 - (i ? fill.right : fill.left)),
            ),
          ),
        };
      });
    const lo = await value(start),
      hi = await value(end);
    assert(hi > lo);
    const count = () => c.getAttribute("aria-label"),
      initial = await count();
    await drag(start, 0.92);
    await settle();
    let a = await value(start);
    assert(a > lo);
    if (mode !== "Formation") assert.notEqual(await count(), initial);
    await start.press("End");
    assert.equal(await value(start), hi);
    await drag(start, 0);
    assert.equal(await value(start), lo);
    await drag(end, 0);
    assert.equal(await value(end), lo);
    await drag(end, 1);
    assert.equal(await value(end), hi);
    await end.press("Home");
    await start.press("End");
    assert.equal(await value(start), lo);
    await end.press("End");
    if (mode === "Formation") {
      const cur = rail.getByRole("slider", { name: "Formation time" });
      await drag(cur, 1);
      assert.equal(await value(cur), hi);
      await cur.press("Home");
    }
    for (const width of [360, 1440]) {
      await p.setViewportSize({ width, height: 960 });
      await rail.scrollIntoViewIfNeeded();
      await settle();
      const geom = await bounds();
      assert(
        !geom.tickOverlap && geom.dy < 1 && geom.dx < 1,
        JSON.stringify(geom),
      );
      sample.measurements.push({ mode, width, ...geom });
      await snap(mode + "-rail" + width, rail);
    }
    if (engine === "chromium") {
      const session = await p.context().newCDPSession(p);
      const bar = await rail.locator(".sp-track").boundingBox(),
        pt = (f) => ({
          x: Math.round(bar.x + bar.width * f),
          y: Math.round(bar.y + 4),
        });
      for (const [type, touchPoints] of [
        ["touchStart", [pt(0)]],
        ["touchMove", [pt(1)]],
        ["touchEnd", []],
      ])
        await session.send("Input.dispatchTouchEvent", { type, touchPoints });
      await settle();
      assert.equal(await value(start), hi);
      await start.press("Home");
      await session.send("Emulation.setPageScaleFactor", {
        pageScaleFactor: 1.5,
      });
      await settle();
      const g = await bounds();
      assert(g.dx < 1 && g.dy < 1 && !g.tickOverlap);
      await session.send("Emulation.setPageScaleFactor", {
        pageScaleFactor: 1,
      });
      await session.detach();
    }
    await p.evaluate(() => (document.body.style.zoom = "1.25"));
    await rail.scrollIntoViewIfNeeded();
    await settle();
    const zoomed = await bounds();
    assert(zoomed.dx < 1 && zoomed.dy < 1 && !zoomed.tickOverlap);
    await drag(end, 0);
    await equal(end, "aria-valuenow", lo);
    await end.press("End");
    await p.evaluate(() => (document.body.style.zoom = ""));
    await settle();
    mark(mode + " range");
  }

  for (const mode of ["Routes", "Formation", "Heatmap"]) {
    await click(mode === "Heatmap" ? mode : "Spatial");
    if (mode !== "Heatmap")
      await click(mode === "Routes" ? "Historical Routes" : mode);
    if (mode === "Routes")
      await r.locator(".sp-person:enabled").first().click();
    if (mode === "Heatmap") {
      const metric = r.locator(".sp-metric > button");
      assert(!(await metric.innerText()).includes("▾"));
      await snap("metric", metric);
      await metric.click({ position: { x: 7, y: 10 } });
      assert.equal(await r.locator(".sp-metric [role=option]").count(), 9);
      await p.keyboard.press("Escape");
    }
    await c.waitFor();
    await sleep(850);
    await slider(mode);
    await center();
    const baseline = await rects();
    await snap(mode + "-unselected", plot);
    const check = async (name) => {
      const now = await rects();
      assert.equal(now.length, baseline.length);
      const shift = Math.max(...now.map((n, i) => Math.abs(n - baseline[i])));
      sample.measurements.push({ mode, name, shift });
      assert.equal(shift, 0, mode + " " + name + " shift " + shift);
    };
    await c.press("Home");
    await check("opening");
    await measure(mode, "open");
    await check("opened");
    await c.press("End");
    await measure(mode, "switch");
    await check("switched");
    await p.keyboard.press("Escape");
    await node.waitFor({ state: "detached" });
    await check("closed");
    await snap(mode + "-closed", plot);
    await c.press("Enter");
    await settle();
    if (engine === "firefox")
      await node.getByRole("button", { name: "Close" }).click();
    else await node.getByRole("button", { name: "Close" }).tap();
    await node.waitFor({ state: "detached" });
    await c.press("Home");
    await settle();
    await p.setViewportSize({ width: 360, height: 800 });
    await center();
    await measure(mode, "narrow");
    await p.setViewportSize({ width: 1440, height: 960 });
    await center();
    await click("Fullscreen");
    await p.waitForFunction(() => !!document.fullscreenElement, null, {
      timeout: 3000,
    });
    await measure(mode, "full");
    await click("Exit fullscreen");
    await settle();
    await center();
    await c.press("+");
    await c.press("Shift+ArrowDown");
    await settle();
    if (!(await node.count())) await c.press("Home");
    await measure(mode, "pan");
    await click("Fit");
    await settle();
    await center();
    const pos = () =>
      plot.evaluate((el) => {
        const b = el.getBoundingClientRect(),
          a = el.querySelector("i")?.getBoundingClientRect();
        return a
          ? [
              (a.x + a.width / 2 - b.x) / b.width,
              (a.y + a.height / 2 - b.y) / b.height,
            ]
          : null;
      });
    if (mode !== "Formation") {
      for (let i = 0; i < 24; i++) {
        const v = await pos();
        if (v && v.every((f) => f > 0.28 && f < 0.72)) break;
        await c.press("ArrowRight");
      }
    } else {
      // The first formation cluster is against the upper edge in this game.
      // Bring it into the middle using the real camera and reselect the first visible mark.
      for (let i = 0; i < 6; i++) await c.press("+");
      for (let i = 0; i < 24; i++) await c.press("Shift+ArrowDown");
      await c.press("Home");
    }
    await measure(mode, "central");
    assert((await pos()).every((v) => v > 0.28 && v < 0.72));
    for (let i = 0; mode !== "Formation" && i < 3; i++) {
      const v = await pos();
      if (!v || v.some((f) => f < 0.12 || f > 0.88)) break;
      await c.press("+");
    }
    for (let axis of [0, 1]) {
      for (let i = 0; i < 10; i++) {
        const v = await pos();
        if (!v || v[axis] < 0.09 || v[axis] > 0.91) break;
        const prev = v[axis];
        await c.press(
          "Shift+Arrow" +
            (axis
              ? prev > 0.5
                ? "Down"
                : "Up"
              : prev > 0.5
                ? "Right"
                : "Left"),
        );
        if ((await pos())?.[axis] === prev) break;
      }
      if (axis === 0) await measure(mode, "edge");
    }
    await measure(mode, "corner");
    assert((await pos()).every((v) => v < 0.12 || v > 0.88));
    await click("Fit");
    await settle();
    await center();
    await c.click({ position: { x: 4, y: 4 } });
    await node.waitFor({ state: "detached" });
    await c.press("Home");
    await settle();
    if (engine !== "firefox") {
      const xy = await pos();
      if (xy) {
        await p.keyboard.press("Escape");
        await node.waitFor({ state: "detached" });
        const box = await c.boundingBox();
        await c.tap({
          position: { x: xy[0] * box.width, y: xy[1] * box.height },
        });
        await node.waitFor();
        await settle();
      }
    }
    assert.equal(await p.locator("dialog[open]").count(), 0);
    const target = await node.innerText();
    await node.getByRole("button", { name: "View Replay" }).click();
    await b("Open replay", p).press("Enter");
    await timeline.waitFor({ timeout: 20000 });
    assert(target.includes("Round "));
    await equal(
      r.locator(".ec-plane"),
      "data-index",
      await r.getAttribute("data-index"),
    );
    await p
      .getByRole("button", { name: /^Return to / })
      .first()
      .press("Enter");
    await node.waitFor({ timeout: 18000 });
    await click("Replay");
    await timeline.waitFor();
    mark(mode + " radial replay");
  }
  assert.equal(journey.exceptions + journey.violations, 0);
  return sample;
}
async function run(engine, mode) {
  const browser = await pw[engine].launch();
  try {
    const ctx = await browser.newContext({
      baseURL,
      ignoreHTTPSErrors: true,
      serviceWorkers: "block",
      viewport: { width: 1440, height: 960 },
      hasTouch: engine !== "firefox",
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(16000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.name));
    await page.addInitScript(
      (t) => localStorage.setItem("appearance", t),
      engine === "firefox" ? "dark" : "light",
    );
    const snap = async (tag, l) => {
      await page.waitForTimeout(180);
      await l.screenshot({
        path: path.join(dir, engine + "-" + tag + ".png"),
        animations: "disabled",
      });
    };
    if (mode === "manual") {
      await req("./e2e/sparkReplay.ts").verifyReplay(page, async (tag) => {
        await snap(tag, page.locator(".ec-replay"));
      });
      console.log("manual passed", engine);
      return;
    }
    const result = await verify({
      page,
      engine,
      deviceJourney,
      baseURL,
      assert,
      snap,
    });
    fs.writeFileSync(
      path.join(dir, engine + "-ui.json"),
      JSON.stringify(
        { version: browser.version(), errors, ...result },
        null,
        2,
      ),
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run(process.argv[2], process.argv[3]).catch((e) => {
  console.error(
    e.name,
    String(e.stack)
      .split("\n")
      .filter((s) => s.includes(" at "))
      .slice(-4),
  );
  process.exitCode = 1;
});
