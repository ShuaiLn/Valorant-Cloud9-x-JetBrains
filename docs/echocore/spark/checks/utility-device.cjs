// Historical check. Keep all identities and event evidence in the Worker.
const assert = require("node:assert/strict");
function oracle(r, rows, participants) {
  const ours = new Set(
    participants.filter((p) => p.teamId === r.team).map((p) => p.id),
  );
  const theirs = new Set(
    participants.filter((p) => p.teamId === r.opponent).map((p) => p.id),
  );
  const diagnostic = [];
  const counts = Array.from({ length: 6 }, () => [0, 0, 0]);
  let differences = 0,
    edges = 0;
  const casts = rows.flatMap((a, i) =>
    a.role === "Cast" && ours.has(a.action.actor) ? [i] : [],
  );
  if (casts.length !== r.casts.length) differences++;
  for (const c of r.casts) {
    const a = rows[c.index];
    for (const [i, w] of [3, 5, 10].entries()) {
      const bound = BigInt(a.tickNs) + BigInt(w) * 1000000000n;
      let closed = false,
        last = BigInt(a.tickNs);
      const ids = new Set();
      if (
        !rows.slice(0, c.index).some((e) => e.type === "team-won-round") &&
        !a.paused &&
        !a.break &&
        a.order !== "Conflicting" &&
        a.order !== "Unknown"
      )
        for (const e of rows.slice(c.index + 1)) {
          const time = BigInt(e.tickNs);
          if (
            e.break ||
            e.paused ||
            e.order === "Conflicting" ||
            e.session !== a.session ||
            time < last
          )
            break;
          if (time > bound || e.type === "team-won-round") {
            closed = true;
            break;
          }
          if (e.type === "player-killed-player" && ours.has(e.action.actor)) {
            if (!theirs.has(e.action.target) || time === BigInt(a.tickNs))
              break;
            ids.add(e.eventId);
          }
          last = time;
        }
      const expected = closed ? !!ids.size : null;
      const actual = c.proof[3]
        .filter((k) => k[1] <= w * 1e9)
        .map((k) => rows[k[0]].eventId);
      if (
        c.windows[i] !== expected ||
        JSON.stringify([...ids]) !== JSON.stringify(actual)
      ) {
        differences++;
        diagnostic.push([
          i,
          c.proof[2],
          expected,
          c.windows[i],
          ids.size,
          actual.length,
        ]);
      }
      edges += ids.size;
      counts[i][expected === null ? 2 : expected ? 0 : 1]++;
      counts[i + 3][ids.size ? 0 : closed ? 1 : 2]++;
    }
  }
  return { casts: casts.length, counts, differences, edges, diagnostic };
}
module.exports = async function (page, r, repeat, samples) {
  const intel = page.locator(".ec-intel"),
    tabs = intel.getByRole("tab"),
    cards = intel.locator(".ec-cast-counts dd");
  r.step = "utility";
  await page.evaluate(() => (location.hash = "analysis/overview"));
  await page.waitForURL(/#analysis\/overview$/);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  async function sample() {
    await page.waitForFunction(() => window.capStats.settled === 0);
    await cdp.send("HeapProfiler.collectGarbage");
    return {
      ...Object.fromEntries(
        (await cdp.send("Performance.getMetrics")).metrics
          .filter((m) =>
            [
              "Nodes",
              "Documents",
              "JSEventListeners",
              "JSHeapUsedSize",
            ].includes(m.name),
          )
          .map((m) => [m.name, m.value]),
      ),
      retained: samples.at(-1).total,
      ...(await page.evaluate(() => ({
        dom: document.querySelectorAll("*").length,
        dialogs: document.querySelectorAll("dialog[open]").length,
        workers: capStats.created - capStats.retired,
        canvas: [...document.querySelectorAll("canvas")].reduce(
          (a, c) => a + c.width * c.height * 4,
          0,
        ),
      }))),
    };
  }
  for (let i = 0; i < (r.warm ? repeat : 1); i++) {
    const before = await sample();
    const replay = () =>
      page.evaluate(() => {
        const root = document.querySelector(".ec-replay");
        return JSON.stringify([
          root?.dataset.index,
          root?.dataset.round,
          root?.querySelector("input[type=range]")?.value,
          [...(root?.querySelectorAll("svg g[transform]") ?? [])].map((el) =>
            el.getAttribute("transform"),
          ),
        ]);
      });
    const primary = await replay();
    await tabs.nth(3).click();
    await cards.first().waitFor();
    const totals = (await cards.allTextContents()).map(Number);
    assert.equal(totals.length, 3);
    assert(totals[0] > 0 && totals[0] >= totals[1] + totals[2]);
    const opened = await sample();
    const state = () =>
      page.evaluate(() => {
        const r = document.querySelector(".ec-replay");
        return JSON.stringify([
          r?.dataset.index,
          r?.dataset.round,
          r?.querySelector("input[type=range]")?.value,
          r?.querySelector("svg g[transform]")?.getAttribute("transform"),
          history.length,
          location.hash,
        ]);
      });
    const beforeMap = await state();
    assert.equal(await replay(), primary);
    const detail = intel.locator(".uc-detail"),
      heat = intel.locator(".uc-density");
    const original = Number(await detail.getAttribute("data-original"));
    const graphCount = await detail.locator(".uc-meta b").innerText();
    const graphs = [];
    for (const j of [0, 1, 2, 2]) {
      await intel.locator(".uc-chart button").nth(j).press("Enter");
      await page.waitForFunction(
        ([index, expected]) =>
          document
            .querySelectorAll(".uc-chart button")
            [index].getAttribute("aria-pressed") === expected,
        [j, graphs.length === 3 ? "false" : "true"],
      );
      graphs.push([
        await detail.locator(".uc-meta b").innerText(),
        await detail.locator(".uc-node").count(),
      ]);
    }
    assert.equal(graphs[3][0], graphCount);
    const canvas = heat.locator("canvas[tabindex]");
    await canvas.press("Home");
    const located = Number(await canvas.getAttribute("data-visible"));
    if (located) await heat.getByRole("tooltip").waitFor();
    for (const name of ["Zoom in", "Fit"]) {
      await heat.getByRole("button", { name, exact: true }).click();
      assert.equal(await state(), beforeMap);
      assert.equal(await replay(), primary);
    }
    const spatial = await heat
      .locator(".sp-scene")
      .evaluate((el) => [el.dataset.field, el.dataset.projection]);
    assert.equal(
      await intel
        .locator(".ec-chosen,.ec-density,[aria-label='Cast history']")
        .count(),
      0,
    );
    const interaction = await sample();
    const trace = { original, graphCount, graphs, located, spatial };
    const choice = intel.getByRole("button", { name: /^Ability / });
    await choice.click();
    await page.getByRole("option").nth(1).click();
    await page.waitForFunction((n) => {
      const a = document.querySelector(".ec-cast-counts dd");
      return a && Number(a.textContent) < n;
    }, totals[0]);
    const filtered = await sample();
    await tabs.nth(0).click();
    await cards.first().waitFor({ state: "detached" });
    await intel.locator(".ec-history").first().waitFor({ timeout: 15000 });
    r.cycles.push({
      before,
      totals,
      opened,
      trace,
      interaction,
      filtered,
      closed: await sample(),
    });
  }
  assert(r.oracle.some((x) => x.casts > 0));
  assert(r.oracle.some((x) => x.checked === 6));
  assert.equal(
    r.oracle.reduce((v, x) => v + x.differences, 0),
    0,
  );
};
module.exports.instrument = (source) =>
  source
    .replace(
      /anchorCasts\((r|row), rows, (m|map)\.participants\);/g,
      (_, r, m) =>
        `anchorCasts(${r}, rows, ${m}.participants); console.debug("SP12 "+JSON.stringify((${oracle})(${r},rows,${m}.participants)));`,
    )
    .replace(
      "async function findings(value: any)",
      "let checked=false; async function findings(value: any)",
    )
    .replace(
      "return readFindings(value, key, final, rows, ensure, () => 0, reply);",
      `if(final&&!checked&&value.analysis){
    const first=rows.find(r=>r.casts.length);
    if(first){
      const {team,sid,mapId}=first;
      const population=rows.filter(x=>x.team===team&&x.sid===sid&&x.mapId===mapId);
      const totals=population.flatMap(x=>x.casts);
      const mismatch=[];let differences=0,checkedPages=0,maxWire=0;
      const started=performance.now();
      for(const method of ["utility.followup · 1.0","utility.followup · 2.0"]){
        for(const [i,window] of [3,5,10].entries()){
          const utility={team,sid,mapId,method,window};
          let offset=0,snapshot,count=0,roots=0;
          do{
            const p=await readFindings({focus:"utility",utility,offset,snapshot},key,true,rows,ensure,()=>0,reply);
            maxWire=Math.max(maxWire,bytes.encode(JSON.stringify(reply(p))).length);
            if(!p.detailComplete||p.items.reduce((n,x)=>n+1+x.links.length,0)>100)throw Error("invalid");
            for(const item of p.items){
              const c=population.find(r=>r.round===item.round).casts.find(c=>c.index===item.index);
              const want=c.windows[i]===true||method.endsWith("2.0")&&c.proof[3].some(k=>k[1]<=window*1e9)?"S":c.windows[i]===null?"U":"F";
              if(item.classification!==want){differences++; mismatch.push([i,method.endsWith("2.0"),c.proof[2],item.reason,item.classification,want]);}
              if(item.classification==="S")roots++;
              count++;
            }
            checkedPages++;
            offset=p.next;snapshot=p.snapshot;
            if(offset===null&&(roots!==p.successes||count!==totals.length))differences++;
          }while(offset!==null);
        }
      }
      checked=true;
      console.debug("SP12 "+JSON.stringify({checked:6,checkedPages,differences,maxWire,mismatch,ms:performance.now()-started}));
    }
 }
 return readFindings(value, key, final, rows, ensure, () => 0, reply);`,
    );
