// Extend the existing authorized offline journey. Store only measurements and counts.
const assert = require("node:assert/strict");
module.exports = async (page, r, repeat, samples) => {
  const replay = page.locator(".ec-replay"),
    btn = (name) => replay.getByRole("button", { name, exact: true });
  page.setDefaultTimeout(5500);
  await page.locator(".ec-intel").scrollIntoViewIfNeeded();

  const until = Date.now() + 15000;
  while (!samples.at(-1)?.categories.projection && Date.now() < until)
    await page.waitForTimeout(100);
  assert(samples.at(-1)?.categories.projection);
  const snap = async () => ({
    ...(await page.evaluate(async () => {
      await new Promise((ok) =>
        requestAnimationFrame(() => requestAnimationFrame(ok)),
      );
      const all = [...document.querySelectorAll(".sp-plot>canvas")];
      return {
        heap: performance.memory?.usedJSHeapSize ?? null,
        dom: document.querySelectorAll("*").length,
        nodes: all.length,
        pixels: all.reduce((n, c) => n + c.width * c.height, 0),
        pending: window.capStats.settled,
        projection:[...document.querySelectorAll(".sp-scene")].map(el=>el.dataset.projection),
        modes: [...document.querySelectorAll(".sp-scene")].map(
          (v) => v.dataset.mode,
        ),
        anchors: all.map((c) =>
          Number(c.ariaLabel.match(/(\d+) supported samples/)[1]),
        ),
        clock: [...document.querySelectorAll(".sp-track button")].map(
          (v) => v.ariaValueNow,
        ),
        oracle: window.referenceCounts(),
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    })),
    meter: samples.at(-1),
  });
  const devtools = await page.context().newCDPSession(page);
  await devtools.send("Performance.enable");
  const memory = async () => {
    await devtools.send("Runtime.discardConsoleEntries");
    await devtools.send("HeapProfiler.collectGarbage");
    const entries = (await devtools.send("Performance.getMetrics")).metrics;
    return Object.fromEntries(
      entries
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
  const click = async (name) => btn(name).press("Enter");
  r.baseline = await memory();
  for (let i = 0; i < (r.warm ? repeat : 1); i++) {
    const run = { before: await snap() };
    r.cycles.push(run);
    r.step = "routes";
    await click("Spatial");
    const choices = replay.locator(".sp-person:enabled");
    await choices.first().waitFor();
    await choices.first().press("Enter");
    if ((await choices.count()) > 1) await choices.nth(1).press("Enter");
    run.routes = await snap();
    assert(run.routes.anchors[0] > 0);
    await replay.getByRole("slider", { name: "Start" }).press("ArrowRight");
    await replay.getByLabel("Exact life only").click();
    run.filter = await snap();
    await replay.getByLabel("Exact life only").click();
    await replay.getByRole("slider", { name: "Start" }).press("Home");
    r.step = "formation";
    await click("Formation");
    const cursor = replay.getByRole("slider", { name: "Formation time" });
    if (await cursor.isEnabled()) await cursor.press("ArrowRight");
    run.frame = await snap();
    await click("Historical Routes");
    r.step = "heat";
    await click("Heatmap");
    run.start = await snap();
    const choose = async (name) => {
      r.step = "metric";
      await replay
        .getByRole("button", { name: /Heatmap metric/ })
        .press("Enter");
      r.step =
        "options " + (await replay.locator(".sp-metric [role=option]").count());
      await replay.getByRole("option", { name, exact: true }).click();
    };
    await choose("Reported XY · all states");
    run.locations=await snap();
    assert.equal(run.locations.anchors[0],run.locations.oracle.located);
    await choose("Estimated exposure time");
    run.heat = await snap();
    const plot = replay.locator(".sp-plot>canvas").first();
    r.step = "standard " + run.heat.anchors.join();
    assert(run.heat.anchors[0] > 0);
    assert.equal(run.heat.anchors[0],run.heat.oracle.supported);
    await plot.press("ArrowRight");
    await replay.locator(".sp-value").waitFor();
    await page.keyboard.press("Escape");
    await click("Compare teams");
    run.split = await snap();
    assert.equal(run.split.nodes, 2);
    r.step = "deaths";
    await choose("Deaths");
    run.death = await snap();
    assert.equal(
      run.death.anchors.reduce((a, b) => a + b, 0),
      run.death.oracle.deaths,
    );
    await click("Compare teams");
    await plot.press("ArrowRight");
    await replay.locator(".sp-value").waitFor();
    await page.keyboard.press("Escape");
    if (i === 0 || r.warm) {
      r.step = "link";
      await plot.press("Home");
      const expected = await page.evaluate(
        () => window.referenceCounts().target,
      );
      await replay.locator(".sp-value button").first().press("Enter");
      await page
        .getByRole("button", { name: "Open replay", exact: true })
        .press("Enter");
      await replay.locator(".ec-plane").waitFor({ timeout: 12000 });
      run.target = Number(await replay.getAttribute("data-index"));
      assert.equal(run.target, expected);
      r.step = "return";
      await page
        .getByRole("button", { name: /^Return to / })
        .first()
        .press("Enter");
      await replay.locator("[data-mode=Death]").waitFor({ timeout: 12000 });
      await replay.locator(".sp-value").waitFor();
      run.restored = await snap();
      assert.deepEqual(run.restored.anchors, [run.death.oracle.deaths]);
    }
    await click("Replay");
    run.after = await snap();
    assert.equal(run.after.meter.total, run.before.meter.total);
    assert.equal(run.after.meter.tracks, run.before.meter.tracks);
    assert.equal(run.after.meter.attempts, run.before.meter.attempts);
    assert.equal(run.after.nodes, 0);
    assert.equal(run.after.pending, 0);
    await click("Spatial");
    for (const c of await choices.all())
      if ((await c.getAttribute("aria-pressed")) === "true")
        await c.press("Enter");
    await click("Replay");
    if (i === 0 || r.warm) {
      r.step = "map";
      const picker = page.locator(".ec-match-open");
      const first = await picker.getAttribute("aria-label");
      await picker.click();
      const items = page.locator(".ec-score-list button");
      run.maps = await items.count();
      const other = items.nth(1);
      if (run.maps > 1) {
        await other.click();
        await page.waitForFunction(
          (first) =>
            document.querySelector(".ec-match-open")?.ariaLabel !== first &&
            !!document.querySelector(".ec-replay"),
          first,
        );
        await click("Heatmap");
        run.other = await snap();
        await click("Replay");
        await picker.click();
        await items.first().click();
        await page.waitForFunction(
          (first) =>
            document.querySelector(".ec-match-open")?.ariaLabel === first &&
            !!document.querySelector(".ec-replay"),
          first,
        );
        run.back = await snap();
      } else await page.keyboard.press("Escape");
      r.step = "round";
      await click("Next round");
      await replay.locator(".ec-plane").waitFor();
      await click("Previous round");
      await replay.locator(".ec-plane").waitFor();
      await page.locator(".ec-intel").scrollIntoViewIfNeeded();
      await page.waitForFunction(() => window.capStats.settled === 0);
      run.released = await memory();
      r.response = await page.evaluate(() => window.responses);
    }
  }
};
module.exports.monitor = () => {
  let key = "",
    rows = [],
    total = 0;
  window.responses = [];
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest(".ec-replay button")) {
        const start = performance.now();
        requestAnimationFrame(() =>
          window.responses.push(performance.now() - start),
        );
      }
    },
    true,
  );
  window.referenceCounts = () => {
    const start = rows.find((e) => e?.type === "round-ended-freezetime"),
      end = rows.find((e) => e?.type === "team-won-round");
    let deaths = 0,
      candidates = [];
    if (start && end)
      for (const e of rows) {
        if (
          !e ||
          e.role !== "Elimination" ||
          BigInt(e.tickNs) < BigInt(start.tickNs) ||
          BigInt(e.tickNs) >= BigInt(end.tickNs)
        )
          continue;
        const lane = (e.samples || e.lanes)?.[e.action.target];
        if (lane?.position?.[2] === "Exact") {
          deaths++;
          candidates.push([
            JSON.stringify([e.action.target, e.eventId, rows.indexOf(e)]),
            rows.indexOf(e),
          ]);
        }
      }
    const byPlayer=new Map();
    const live=rows.filter(e=>e&&start&&end&&BigInt(e.tickNs)>=BigInt(start.tickNs)&&BigInt(e.tickNs)<BigInt(end.tickNs));
    for(const e of live){
      for(const [pid,lane] of Object.entries(e.samples||e.lanes)){
        if(lane.position?.[2]!=="Exact")continue;
        if(!byPlayer.has(pid))byPlayer.set(pid,new Map());
        const times=byPlayer.get(pid);
        const observations=times.get(e.tickNs)||[];
        observations.push([lane.position[0],e.lifeSupport?.[pid]||[0,null]]);
        times.set(e.tickNs,observations);
      }
    }
    let located=0,supported=0;
    const plant=live.find(e=>e.type==="player-completed-plantBomb");
    for(const samples of byPlayer.values()){
      const taken=new Set();
      for(const [tick,records] of samples){
        if(new Set(records.map(([xy])=>JSON.stringify(xy))).size!==1)continue;
        located++;
        const phase=plant&&BigInt(plant.tickNs)<=BigInt(tick)?plant:start;
        const offset=Number(BigInt(tick)-BigInt(phase.tickNs));
        const slot=Math.floor(offset/500000000);
        const stop=BigInt(phase.tickNs)+BigInt(slot*500000000);
        if(records.some(([, [state,source]])=>state>0&&source!=null&&BigInt(rows[source].tickNs)+3000000000n>stop)&&!records.some(([, [state]])=>state<0))taken.add(phase.tickNs+"/"+slot);
      }
      supported+=taken.size;
    }
    return {
      located,supported,deaths,
      target: candidates.sort()[0]?.[1],
      observations: rows.filter(Boolean).length,
      total,
      date: start?.time.slice(0, 10),
    };
  };
  window.Worker = class extends Worker {
    constructor(...args) {
      super(...args);
      this.addEventListener("message", ({ data: { data: p } }) => {
        if (!Array.isArray(p?.events) || !p.participants || !p.total) return;
        const id = JSON.stringify([p.matchId, p.mapId, p.roundId]);
        if (key !== id) {
          rows = [];
          key = id;
        }
        total = p.total;
        p.events.forEach((e, i) => {
          if (e.samples || e.lanes) rows[p.start + i] = e;
        });
      });
    }
  };
};
