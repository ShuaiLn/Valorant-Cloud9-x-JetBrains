// Loopback evaluation only. Compare observed links to the ordered source before
// packing. Emit counts, never event or player identities, to the private trace.
const assert = require("node:assert/strict");
const path = require("node:path");
async function profile(page, r, repeat, samples) {
  page.setDefaultTimeout(12000);
  const intel = page.locator(".ec-intel"),
    tabs = intel.getByRole("tab"),
    players = intel.locator(".ec-players button"),
    strip = intel.locator(".ec-round-strip"),
    cards = intel.locator(".ec-kda"),
    links = intel.locator(".ec-linked-findings .ec-finding-link"),
    tile = (n) => strip.locator("button").nth(n),
    dialog = page.locator("dialog[open]:has(.ec-inspect)"),
    main = intel.locator(".ec-profile-scores");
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
  r.step = "team";
  await tabs.first().click();
  const outcomes = intel
    .getByRole("region", { name: "Round history" })
    .locator(".ec-round-strip button:not(:first-child) b");
  await outcomes.first().waitFor();
  const all = await outcomes.allTextContents(),
    wins = all.filter((x) => x === "W").length,
    known = wins + all.filter((x) => x === "L").length;
  assert(known > 0);
  await tabs.nth(1).click();
  const point = intel.locator('.ec-radar [data-marker="0-0"]');
  await point.waitFor();
  assert.equal(
    await point.getAttribute("aria-label"),
    "Current Match · Win · " +
      ((100 * wins) / known).toFixed(1) +
      "% (" +
      wins +
      "/" +
      known +
      ")",
  );
  r.team = { wins, known };
  const player = async (i) => {
    await players.nth(i).click();
    await intel
      .locator('.ec-radar [data-marker="0-0"][aria-label*="Kill"]')
      .waitFor();
    assert.equal(await players.nth(i).getAttribute("aria-pressed"), "true");
  };
  const more = intel.getByRole("button", { name: "More", exact: true });
  const back = intel.getByText("Return to Team Intelligence");
  const show = async () => {
    await more.click();
    await strip.waitFor();
    await snap();
  };
  const selected = () =>
    strip
      .locator('[aria-pressed="true"]')
      .evaluateAll((a) => a.map((b) => [...b.parentNode.children].indexOf(b)));
  const check = async (indices) => {
    const expected = r.oracle.filter((x) => x.values).at(-1);
    assert(expected);
    assert.deepEqual(await selected(), indices);
    assert.equal(await tile(0).locator(".ec-kill-icon").count(), 1);
    assert.equal(
      await strip.locator("button").count(),
      expected.values.length + 1,
    );
    const actual = await cards.evaluateAll((a) =>
      a.map((el) => [
        el.querySelector("h4").innerText,
        ...[...el.querySelectorAll("dd")].map((x) => x.innerText),
      ]),
    );
    assert.deepEqual(
      actual,
      indices.map((n) => {
        const rows = n ? [expected.values[n - 1]] : expected.values;
        const sums = [1, 2, 3].map((i) =>
            rows.reduce((sum, v) => sum + v[i], 0),
          ),
          [k, d, a] = sums;
        const partial = rows.some((x) => !x[4]);
        return [
          n ? "Round " + rows[0][0] : "Overview",
          ...sums.map((v, i) =>
            partial
              ? v || rows.some((x) => x[4])
                ? v + " · partial"
                : "Unknown"
              : String(v),
          ),
          partial ? "Unknown" : d ? ((k + a) / d).toFixed(2) : "— · no deaths",
        ];
      }),
    );
    assert.equal(
      await intel
        .locator(
          ".ec-module table,.ec-linked-findings button:not(.ec-finding-link)",
        )
        .count(),
      0,
    );
    assert((await links.count()) <= 5);
  };
  r.step = "roster";
  const count = await players.count();
  assert(count >= 2);
  await player(0);
  await show();
  await check([0]);
  const radar = intel.locator(".ec-radar");
  r.prior = await radar.locator('[data-marker^="1-"]').count();
  if (r.n === 3) {
    const { won, total } = r.oracle.filter((x) => x.history).at(-1).history;
    assert(total > 0);
    const axis = radar.locator('[data-marker="1-0"]');
    assert.equal(
      await axis.getAttribute("aria-label"),
      "Overall · Kill · " +
        ((100 * won) / total).toFixed(1) +
        "% (" +
        won +
        "/" +
        total +
        ")",
    );
    r.history = { won, total };
    await radar.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await snap();
    const before = await radar.boundingBox();
    await axis.press("Enter");
    const pick = radar
      .locator(".radar-picker button")
      .filter({ hasText: "Overall" })
      .first();
    if (await pick.count()) await pick.press("Enter");
    await radar.locator(".sp-value").waitFor();
    await radar.screenshot({
      path: path.join(process.env.TEMP, "device-history.png"),
      animations: "disabled",
    });
    assert.deepEqual(await radar.boundingBox(), before);
    await page.keyboard.press("Escape");
    await snap();
    assert.deepEqual(await radar.boundingBox(), before);
  }
  if (!r.warm && r.n === 1) {
    await radar.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await snap();
    const before = await radar.boundingBox();
    await point.press("Enter");
    const pick = radar.locator(".radar-picker button").first();
    if (await pick.count()) await pick.press("Enter");
    await radar.locator(".sp-value").waitFor();
    await snap();
    assert.deepEqual(await radar.boundingBox(), before);
    await radar.screenshot({
      animations: "disabled",
      path: path.join(process.env.TEMP, "device-radar.png"),
    });
    await page.keyboard.press("Escape");
    await snap();
    assert.deepEqual(await radar.boundingBox(), before);
  }
  await page.setViewportSize({ width: 360, height: 800 });
  for (const n of [8, 1, 4]) await tile(n).press("Enter");
  await check([1, 4, 8]);
  if (!r.warm && r.n === 1) {
    await main.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await snap();
    await main.screenshot({
      path: path.join(process.env.TEMP, "device-narrow.png"),
    });
  }
  await tile(4).press("Space");
  r.players = count;
  for (let i = 1; i < count; i++) {
    await player(i);
    await strip.waitFor();
    await snap();
    await check([1, 8]);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  r.step = "evidence";
  for (let i = 0; !(await links.count()) && i < count - 1; i++) {
    await player(i);
    await strip.waitFor();
    await snap();
  }
  if (!r.warm && r.n === 1)
    await main.screenshot({
      path: path.join(process.env.TEMP, "device-wide.png"),
    });
  r.linked = await links.count();
  assert(r.linked > 0);
  const run = async () => {
    await strip.evaluate((e) => (e.scrollLeft = e.scrollWidth));
    const offset = await strip.evaluate((e) => e.scrollLeft);
    const link = links.first();
    await link.press("Enter");
    await dialog.waitFor();
    const text = await dialog
      .locator(".ec-examples [aria-pressed=true]")
      .innerText();
    assert(/\bRound (1|8)\b/i.test(text));
    if (!r.roundTrip && !r.warm && r.n === 1)
      await dialog
        .locator(".ec-actions:has(button.primary)")
        .first()
        .screenshot({
          path: path.join(process.env.TEMP, "device-actions.png"),
        });
    const index =
      Number(
        (
          await dialog.locator(".ec-moment-list button").first().innerText()
        ).match(/Event (\d+)/)[1],
      ) - 1;
    await dialog
      .getByRole("button", { name: "View Replay", exact: true })
      .click();
    const ret = page.getByRole("button", { name: /^Return to / }).first();
    await ret.waitFor();
    await page.waitForFunction(
      (i) => Number(document.querySelector(".ec-replay")?.dataset.index) === i,
      index,
    );
    const replay = await snap();
    await ret.press("Enter");
    await dialog.waitFor();
    assert.equal(
      await dialog.locator(".ec-examples [aria-pressed=true]").innerText(),
      text,
    );
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await page.waitForFunction(() => !history.state?.finding);
    await strip.waitFor();
    await snap();
    assert(await link.evaluate((e) => e === document.activeElement));
    await check([1, 8]);
    assert.equal(await strip.evaluate((e) => e.scrollLeft), offset);
    return { offset, replay };
  };
  r.roundTrip = await run();
  r.step = "cycles";
  for (let j = 0; j < (r.warm ? repeat : 1); j++) {
    await back.click();
    await more.waitFor();
    const before = await snap();
    await show();
    const prepared = await snap();
    await tile(0).click();
    await check([0]);
    await tile(8).press("Enter");
    await tile(1).press("Enter");
    await check([1, 8]);
    const rendered = await snap();
    const evidence = await run();
    await back.click();
    await more.waitFor();
    const closed = await snap();
    const i = await players.evaluateAll((a) =>
      a.findIndex((b) => b.ariaPressed === "true"),
    );
    await player((i + 1) % count);
    await player(i);
    await show();
    await check([1, 8]);
    r.cycles.push({
      before,
      prepared,
      rendered,
      evidence,
      closed,
      returned: await snap(),
      memory: await memory(),
    });
  }
  if (r.warm) {
    r.step = "game";
    const picker = intel.getByRole("button", { name: /^Historical map/ });
    const original = await picker.getAttribute("aria-label");
    await picker.click();
    const choices = page.getByRole("dialog").getByRole("option");
    await choices.first().waitFor();
    const next = await choices.evaluateAll((nodes) =>
      nodes.findIndex((e) => e.getAttribute("aria-selected") !== "true"),
    );
    assert(next >= 0);
    await choices.nth(next).click();
    await strip.waitFor({ state: "hidden" });
    await point.waitFor();
    assert.notEqual(await picker.getAttribute("aria-label"), original);
    assert.equal(await tabs.nth(1).getAttribute("aria-selected"), "true");
    await player(0);
    await show();
    await check([0]);
    assert.equal(await strip.evaluate((e) => e.scrollLeft), 0);
    r.reset = true;
  }
  assert(!r.oracle.some((x) => x.ok === false));
}
module.exports = profile;
profile.instrument = (source) =>
  source
    .replace(
      "const observed = observe(sid, map, r.roundId, rows);",
      `
$&
{
 const unique=[...new Map(rows.filter(e=>e.eventId && !e.paused && e.order!=="Conflicting").map(e=>[e.eventId,e])).values()];
 const ok=observed.every(t=>t.people.every(p=>{
   const against=map.participants.filter(o=>o.teamId!==p.teamId).map(o=>o.id);
   const groups=[unique.filter(e=>e.type==="player-killed-player"&&e.action.actor===p.id&&against.includes(e.action.target)),
     unique.filter(e=>e.role==="Elimination"&&e.action.target===p.id),
     unique.filter(e=>e.role==="Assist"&&e.action.actor===p.id)];
   return groups.every((list,i)=>JSON.stringify(list.map(e=>e.eventId))===JSON.stringify((p.performance?.[i]??[]).map(j=>rows[j].eventId)));
 }));
 console.debug("SP08 "+JSON.stringify({ok,events:unique.length}));
}`,
    )
    .replace(
      "return readFindings(value, key, final, rows, ensure, () => 0, reply);",
      `
const out=await readFindings(value,key,final,rows,ensure,()=>0,reply);
if(value.analysis?.player && out.head){
 const a=out.head;
 const values=rows.filter(r=>r.team===a.context.team&&r.sid===a.sid&&r.mapId===a.mapId).sort((x,y)=>x.round-y.round).map(r=>{
 const p=r.people.find(p=>p.id===value.analysis.player);
 return [r.round,...[0,1,2].map(k=>p.performance?.[k]?.length??0),r.clean&&!p.incompleteKda];
 });
 const current=rows.find(r=>r.team===a.context.team&&r.sid===a.sid&&r.mapId===a.mapId);
 const subject=current.people.find(p=>p.id===value.analysis.player);
 const history={total:0,won:0};
 for(const round of rows){
   if(!round.clean || !round.date || round.date>=current.date || round.sid===current.sid ||
     round.team!==current.team || !current.patch || current.patch!==round.patch ||
     !current.map || current.map!==round.map || !current.lineup || round.lineup!==current.lineup ||
     (value.analysis.side && value.analysis.side!==round.side))continue;
   const p=round.people.find(p=>p.id===subject.id&&p.agent&&p.agent===subject.agent);
   if(p){history.total++;if(p.kills>0)history.won++}
 }
 console.debug("SP08 "+JSON.stringify({values,history}));
}
return out;`,
    );
