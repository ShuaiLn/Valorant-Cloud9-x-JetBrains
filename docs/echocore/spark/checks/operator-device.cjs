// Offline application. Cross-check against the pre-projection membership.
const assert = require("node:assert/strict"),
  path = require("node:path");
async function operator(page, r, repeat, samples) {
  page.setDefaultTimeout(15000);
  const intel = page.locator(".ec-intel"),
    tabs = intel.getByRole("tab"),
    history = intel.locator(".ec-history"),
    strip = history.locator(".ec-round-strip"),
    tile = (i) => strip.locator("button").nth(i),
    events = intel.locator(".ec-branches button"),
    lines = intel.locator(".ec-lineups"),
    links = intel.locator(".ec-linked-findings .ec-finding-link");
  const snap = async () => {
    await page.waitForFunction(() => window.capStats.settled === 0);
    return {
      ...(await page.evaluate(async () => {
        await new Promise((ok) =>
          requestAnimationFrame(() => requestAnimationFrame(ok)),
        );
        return {
          dom: document.querySelectorAll("*").length,
          dialogs: document.querySelectorAll("dialog[open]").length,
          workers: window.capStats.created - window.capStats.retired,
          heap: performance.memory?.usedJSHeapSize ?? null,
          pending: window.capStats.settled,
          canvas: [...document.querySelectorAll("canvas")].reduce(
            (s, c) => s + c.width * c.height * 4,
            0,
          ),
        };
      })),
      retained: samples.at(-1).total,
    };
  };
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  async function memory() {
    await cdp.send("Runtime.discardConsoleEntries");
    await cdp.send("HeapProfiler.collectGarbage");
    return Object.fromEntries(
      (await cdp.send("Performance.getMetrics")).metrics
        .filter((m) =>
          ["Nodes", "Documents", "JSEventListeners", "JSHeapUsedSize"].includes(
            m.name,
          ),
        )
        .map((m) => [m.name, m.value]),
    );
  }
  r.step = "profile";
  await page.evaluate(() => (location.hash = "analysis/overview"));
  await page.waitForURL(/#analysis\/overview$/);
  const card = intel.locator(".op-card"),
    players = card.locator(".op-chooser button"),
    tiles = card.locator(".op-tiles button"),
    metrics = card.locator(".op-metrics strong"),
    summary = card.locator(".op-breakdown summary"),
    watch = card.locator(".op-breakdown header button"),
    modes = card.locator(".switch button");
  const open = async () => {
    await tabs.nth(4).click();
    await card.waitFor();
    return snap();
  };
  const start = await snap();
  await open();
  const expected = r.oracle.filter((o) => o.expected).at(-1).expected;
  assert.equal(await players.count(), expected.length);
  assert.equal(await tiles.count(), expected[0].length);
  const counts = expected.map((p) => p.filter((v) => v[0] === true).length),
    first = counts.indexOf(Math.max(...counts));
  r.holders = counts;
  r.known = expected.flat().filter((v) => v[1] != null).length;
  const active = () =>
    players.evaluateAll((a) => a.findIndex((v) => v.ariaPressed === "true"));
  assert.equal(await active(), first);
  assert.equal(
    await card.locator(".op-chooser .op-gold").count(),
    counts.filter(Boolean).length,
  );
  assert(
    !/Operator observations|Custody and attributed use|Round economy and purchasing history/.test(
      await intel.innerText(),
    ),
  );
  const check = async (i, op) => {
    const values = expected[i],
      items = op ? values.filter((v) => v[0]) : values;
    const sum = (k) =>
      items.length && items.every((v) => v[k] != null)
        ? String(items.reduce((n, v) => n + Number(v[k]), 0))
        : "—";
    r.actual = await metrics.allTextContents();
    assert.deepEqual(r.actual, [
      [1, 2, 3].map(sum).join(" / "),
      sum(4),
      sum(5),
      sum(6),
      sum(0),
    ]);
    assert.deepEqual(
      await tiles.evaluateAll((a) =>
        a.map((e) => [
          e.children[2].textContent,
          !!e.querySelector(".op-gold"),
        ]),
      ),
      values.map((v) => [v[1] == null ? "—" : v[1] + "K", !!v[0]]),
    );
  };
  for (let i = 0; i < expected.length; i++) {
    await players.nth(i).click();
    await check(i, false);
    await modes.last().click();
    await check(i, true);
    await modes.first().click();
  }
  if (!r.warm && r.n === 1)
    await card.screenshot({ path: path.join(process.env.TEMP, "app-op.png") });
  if (process.argv[5] === "advanced") {
    r.step = "advanced";
    await players.nth(first).click();
    const toggle = (name) =>
      card.locator(".oa-title").filter({ hasText: name });
    const section = (name) => card.locator('[data-section="' + name + '"]');
    const sample = async (name, k) => {
      await toggle(name).click();
      await section(k).waitFor();
      await section(k).locator(".oa-skeleton").waitFor({ state: "detached" });
      assert.equal(await section(k).getByRole("alert").count(), 0);
    };
    await sample("Tendencies", "tendencies");
    await sample("Economy", "economy");
    assert.equal(
      await section("economy").locator(".oa-rail button").count(),
      expected[first].length,
    );
    await sample("Comparison", "comparison");
    const choice = section("comparison").locator(".ec-choice");
    await choice.click();
    await page.getByRole("option", { name: "Historical", exact: true }).click();
    await section("comparison").locator("summary").first().waitFor();
    await sample("Similar", "similar");
    r.advanced = await snap();
    if (counts[first]) {
      await sample("Insights", "insights");
      const action = section("insights").locator("button[data-index]").first();
      await action.waitFor();
      await action.evaluate((e) => {
        e.scrollIntoView({ block: "center" });
        e.focus({ preventScroll: true });
      });
      const at = await page.evaluate(() => scrollY),
        idx = Number(await action.getAttribute("data-index"));
      await action.press("Enter");
      const ret = page.getByRole("button", { name: /^Return to / }).first();
      await ret.waitFor();
      await page.waitForFunction(
        (i) =>
          Number(document.querySelector(".ec-replay")?.dataset.index) === i,
        idx,
      );
      await ret.click();
      await action.waitFor();
      await page.waitForFunction(() => !document.querySelector(".oa-skeleton"));
      await snap();
      await page
        .waitForFunction((y) => scrollY === y, at, { timeout: 2500 })
        .catch(() => {});
      r.advancedReturn = {
        focus: await action.evaluate((e) => document.activeElement === e),
        idx,
        at,
        actual: await page.evaluate(() => scrollY),
      };
      assert(r.advancedReturn.focus);
      assert.equal(r.advancedReturn.actual, at);
      await toggle("Insights").click();
    }
    for (const k of ["Economy", "Tendencies", "Comparison", "Similar"])
      await toggle(k).click();
    await snap();
  }
  r.step = "return";
  for (let i = 0; i < (r.warm ? repeat : 1); i++) {
    const before = await snap();
    await players.nth((first + 1) % expected.length).click();
    await players.nth(first).click();
    await modes.last().click();
    const prepared = await snap();
    await tiles.first().press("Enter");
    if (i % 2 && counts[first])
      await card
        .locator(".op-tiles button:has(.op-gold)")
        .first()
        .press("Enter");
    else await tiles.last().press("Enter");
    await check(first, true);
    if (!(await summary.evaluate((e) => e.parentElement.open)))
      await summary.click();
    const rendered = await snap();
    const actions = card.locator(".op-action");
    const btn = i % 2 && (await actions.count()) ? actions.first() : watch;
    await btn.evaluate((e) => {
      e.scrollIntoView({ block: "center", behavior: "instant" });
      e.focus({ preventScroll: true });
    });
    const read = () =>
      page.evaluate(() => [
        scrollY,
        document.querySelector(".op-rail").scrollLeft,
        document.querySelector(".op-breakdown details").open,
        document.querySelector(".op-tiles [aria-pressed=true]").textContent,
      ]);
    await snap();
    const prior = await read(),
      index = Number(await btn.getAttribute("data-index"));
    await btn.press("Enter");
    const ret = page.getByRole("button", { name: /^Return to / }).first();
    await ret.waitFor();
    await page.waitForFunction(
      (i) => Number(document.querySelector(".ec-replay")?.dataset.index) === i,
      index,
    );
    const replay = await snap();
    if (i % 2) await ret.press("Enter");
    else await page.goBack();
    await page.waitForURL(/#analysis\/overview$/);
    await card.waitFor();
    await snap();
    await page
      .waitForFunction((y) => scrollY === y, prior[0], { timeout: 2000 })
      .catch(() => {});
    r.restoration = {
      prior,
      actual: await read(),
      focused: await btn.evaluate((e) => document.activeElement === e),
      player: await active(),
      index,
    };
    assert.deepEqual(r.restoration.actual, prior);
    assert(r.restoration.focused);
    assert.equal(await active(), first);
    await check(first, true);
    await modes.first().click();
    await tabs.first().click();
    await history.waitFor();
    const closed = await snap(),
      returned = await open();
    r.cycles.push({
      before,
      prepared,
      rendered,
      replay,
      closed,
      returned,
      memory: await memory(),
    });
  }
  if (r.warm) {
    r.step = "reset";
    await modes.last().click();
    const picker = intel.getByRole("button", { name: /^Historical map/ });
    const old = await picker.getAttribute("aria-label");
    await picker.click();
    const choices = page.getByRole("dialog").getByRole("option");
    await choices.first().waitFor();
    const next = await choices.evaluateAll((nodes) =>
      nodes.findIndex((e) => e.getAttribute("aria-selected") !== "true"),
    );
    assert(next >= 0);
    await choices.nth(next).click();
    await page.waitForFunction((old) => {
      const e = document.querySelector(
        '.ec-intel button[aria-label^="Historical map"]',
      );
      return e && e.ariaLabel !== old;
    }, old);
    await card.waitFor();
    await snap();
    assert.equal(await modes.first().getAttribute("aria-pressed"), "true");
    r.reset = true;
  }
  assert(!r.oracle.some((o) => o.ok === false));
}
module.exports = operator;
operator.instrument = (source) =>
  source
    .replace(
      "if (r.economy) {",
      `
{
 const latest=observations.slice(-observed.length);
 let positive=0,uses=0,complete=0,total=0,opDamage=0,opKills=0,knownVersion=!!map.patch;
 const clean=latest.filter(t=>t.clean).length;const ok=latest.every(t=>t.people.every((p,i)=>{
  const w=t.weapon.records[i],events=t.weapon.events.filter(e=>e.player===p.id);
  const opp=map.participants.filter(q=>q.teamId!==t.team).map(q=>q.id);
  const list=[...new Map(rows.filter(e=>e.eventId&&!e.paused&&e.order!=="Conflicting").map(e=>[e.eventId,e])).values()];
  const person=list.filter(e=>e.action.actor===p.id);
  const held=list.filter(e=>e.lanes[p.id]?.possession?.[2]==="Exact"&&e.lanes[p.id].possession[0]?.toLowerCase()==="operator");
  const kills=person.filter(e=>e.type==="player-killed-player"&&opp.includes(e.action.target));
  const op=kills.filter(e=>e.action.item?.toLowerCase()==="operator");
  const damage=person.filter(e=>e.role==="Damage"&&opp.includes(e.action.target)&&e.action.source?.toLowerCase()==="operator");
  const openers=list.filter(e=>e.type==="player-killed-player"&&map.participants.some(q=>q.id===e.action.actor)&&map.participants.some(q=>q.id===e.action.target));
  const deaths=list.filter(e=>e.role==="Elimination"&&e.action.target===p.id);
  const assists=person.filter(e=>e.role==="Assist");
  const amount=damage.reduce((n,e)=>n+e.action.damage,0);
  const same=(k,items)=>items.map(e=>e.eventId).join()===events.filter(e=>e.kind===k).map(e=>e.eventId).join();
  positive+=Number(!!held.length);uses+=op.length+damage.length;opDamage+=amount;opKills+=op.length;total++;complete+=Number(w.kills!=null);
  return events.every(e=>rows[e.index].eventId===e.eventId&&rows[e.index].tickNs===e.tick)&&
   same("Kill",kills)&&same("Death",deaths)&&same("Assist",assists)&&
   (!knownVersion||same("Damage",damage)&&same("Held",held.slice(0,1)))&&
   (w.kills==null||w.kills===kills.length)&&(w.deaths==null||w.deaths===deaths.length)&&(w.assists==null||w.assists===assists.length)&&
   (w.first==null||w.first===op.includes(openers[0]))&&(w.op==null||w.op===op.length)&&(w.damage==null||w.damage===amount);
 }));
 console.debug("SP10 "+JSON.stringify({ok,clean,total,complete,positive,uses,opKills,opDamage,knownVersion}));
}
$&`,
    )
    .replace(
      "return readFindings(value, key, final, rows, ensure, () => 0, reply);",
      `
 const out=await readFindings(value,key,final,rows,ensure,()=>0,reply);
 if(value.advanced&&out.head){
   const q=value.advanced,d=out.head.data;
   const current=rows.filter(v=>v.team===q.team&&v.sid===q.sid&&v.mapId===q.mapId).sort((a,b)=>a.round-b.round);
   const values=current.map(r=>r.weapon.records[r.people.findIndex(p=>p.id===q.player)]);
   const h=values.filter(v=>v.held).length;
   let ok=true;
   if(q.module==="economy")ok=d.summary.h===h&&d.points.every((p,i)=>p.value===values[i].value&&p.held===values[i].held);
   if(q.module==="comparison")ok=d.current.summary.h===h&&d.current.summary.total===current.length;
   if(q.module==="tendencies")ok=d.sides.every((s,i)=>s.h===current.filter((r,j)=>(i?/^defen/i:/^att/i).test(r.side)&&values[j].held).length);
   if(q.module==="similar")ok=!d||d.same.every(c=>out.refs[c.ref].sid!==q.sid&&c.coverage>=70&&out.refs[c.ref].player===q.player);
   if(q.module==="insights")ok=out.refs.every(a=>rows.some(r=>r.sid===a.sid&&r.mapId===a.mapId&&r.round===a.round&&r.team===q.team&&r.weapon.events.some(e=>e.eventId===a.eventId&&e.index===a.index&&e.player===q.player)));
   console.debug("SP10 "+JSON.stringify({advanced:q.module,ok,h,rounds:current.length,refs:out.refs.length}));
 }
 if(value.analysis?.operator&&out.head){
 const a=out.head,current=rows.filter(v=>v.sid===a.sid&&v.mapId===a.mapId&&v.team===a.context.team).sort((a,b)=>a.round-b.round);
 const expected=a.roster.map(p=>current.map(r=>{
 const v=r.weapon.records[r.people.findIndex(q=>q.id===p.id)];
 return [v.held,v.kills,v.deaths,v.assists,v.op,v.first,v.damage];
 }));
 console.debug("SP10 "+JSON.stringify({expected}));
 }
 return out;`,
    );
