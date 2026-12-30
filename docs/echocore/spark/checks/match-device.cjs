// Offline application. Cross-check against the pre-projection membership.
const assert = require("node:assert/strict"),
  path = require("node:path");
async function match(page, r, repeat, samples) {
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

  r.step = "outcomes";
  r.startRoute = await page.evaluate(() => location.hash.split("?")[0]);
  if (r.n !== 1) {
    await page.evaluate(() => (location.hash = "analysis/overview"));
    await page.waitForURL(/#analysis\/overview$/);
  }
  await tabs.first().click();
  await history.waitFor();
  await snap();
  const oracle = r.oracle?.filter((v) => v.outcomes).at(-1);
  assert(oracle);
  const state = () =>
    strip
      .locator("button[aria-pressed=true]")
      .evaluateAll((a) =>
        a.map((e) => [...e.parentElement.children].indexOf(e)),
      );
  assert.deepEqual(await state(), [0]);
  assert.deepEqual(
    await strip.locator("button:not(:first-child) b").allTextContents(),
    oracle.outcomes,
  );
  assert.equal(await events.count(), oracle.branches.length);
  assert(oracle.branches.length > 0);
  assert(await intel.getByRole("region", { name: "Recent form" }).isVisible());
  const dates = await intel
    .locator(".ec-form-results")
    .evaluateAll((list) =>
      list.map((e) =>
        [...e.querySelectorAll("li")].map((li) => [
          li.querySelector("time").textContent,
          li.querySelector("b").textContent,
        ]),
      ),
    );
  assert.deepEqual(dates, oracle.recent);
  r.form = dates.map((d) => d.length);
  for (const heading of [
    "Counter-Strategy",
    "Similar Round Retrieval",
    "Cumulative rounds won",
  ])
    assert(await intel.getByText(heading, { exact: true }).count());
  const capture = async (loc, name) => {
    if (!r.warm && r.n === 1)
      await loc.screenshot({
        path: path.join(process.env.TEMP, "device-" + name + ".png"),
      });
  };
  await capture(history, "outcomes");
  await capture(intel.locator(".ec-form-results").first(), "form");
  await capture(intel.locator(".ec-branches").first(), "branch");
  const hasLinks = async () => {
    const n = await links.count();
    assert(n <= 5);
    assert.equal(
      await intel
        .locator(".ec-linked-findings")
        .getByText("Next", { exact: true })
        .count(),
      0,
    );
    if (n) {
      await links.first().click();
      const dialog = page.locator("dialog[open]:has(.ec-inspect)");
      await dialog.waitFor();
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await page.waitForFunction(() => !history.state?.finding);
      assert(await links.first().evaluate((e) => document.activeElement === e));
    }
    return n;
  };
  r.links = await hasLinks();
  const visit = async (i, expected, back = false) => {
    await page.evaluate(() => {
      if (!window.traceScroll) {
        const scroll = window.scrollTo.bind(window);
        window.scrollTo = (...args) => {
          scroll(...args);
          window.traceScroll.push([args[1], scrollY]);
        };
      }
      window.traceScroll = [];
    });
    const btn = events.nth(i);
    await btn.evaluate((e) => {
      e.scrollIntoView({ block: "center", behavior: "instant" });
      e.focus({ preventScroll: true });
    });
    const scroll = await page.evaluate(() => [
      scrollY,
      document.querySelector(".ec-round-strip").scrollLeft,
    ]);
    const rounds = await state();
    await btn.press("Enter");
    const ret = page.getByRole("button", { name: /^Return to / }).first();
    await ret.waitFor();
    await page.waitForFunction(
      (i) => Number(document.querySelector(".ec-replay")?.dataset.index) === i,
      expected[1],
    );
    const replay = await snap();
    if (!r.visits) await capture(page.locator(".ec-replay").first(), "replay");
    if (back) await page.goBack();
    else await ret.press("Enter");
    await page.waitForURL(/#analysis\/overview$/);
    await history.waitFor().catch(async (e) => {
      r.returnState = await page.evaluate(() => ({
        hash: location.hash.split("?")[0],
        tab: document.querySelector(".ec-local [aria-selected=true]")
          ?.textContent,
        pending: window.capStats.settled,
        dialogs: document.querySelectorAll("dialog[open]").length,
        error: document.querySelectorAll("[role=alert]").length,
        replay: !!document.querySelector(".ec-replay"),
        intel: !!document.querySelector(".ec-intel"),
      }));
      throw e;
    });
    await snap();
    r.restoration = {
      scroll,
      actual: await page.evaluate(() => [
        scrollY,
        document.querySelector(".ec-round-strip").scrollLeft,
      ]),
      focused: await btn.evaluate((e) => e === document.activeElement),
      rounds,
      actualRounds: await state(),
    };
    assert.deepEqual(await state(), rounds);
    assert.equal(await strip.evaluate((e) => e.scrollLeft), scroll[1]);
    assert(await btn.evaluate((e) => e === document.activeElement));
    r.scrollTrace = await page.evaluate(() => window.traceScroll);
    await page.waitForFunction((y) => scrollY === y, scroll[0], {
      timeout: 1500,
    });
    return replay;
  };
  r.step = "branches";
  r.visits = 0;
  if (!r.warm && r.n === 1) {
    for (const [i, b] of oracle.branches.entries()) {
      await visit(i, b, i === 0);
      r.visits++;
    }
  }
  for (let j = 0; j < (r.warm ? repeat : 1); j++) {
    r.step = "overview";
    await tile(0).press("Enter");
    const before = await snap();
    for (const k of [8, 1, 4]) await tile(k).press("Enter");
    assert.deepEqual(await state(), [1, 4, 8]);
    assert.deepEqual(
      await history
        .locator("dl dd:first-of-type")
        .evaluateAll((a) =>
          a
            .filter(
              (e) => e.parentElement === e.closest("dl").firstElementChild,
            )
            .map((e) => Number(e.textContent)),
        ),
      [1, 4, 8],
    );
    await tile(8).press("Enter");
    await tile(1).press("Enter");
    await strip.evaluate((e) => (e.scrollLeft = e.scrollWidth));
    await snap();
    let chosen = 4,
      desired = oracle.branches.filter((b) => b[0] === chosen);
    assert.equal(await events.count(), desired.length);
    if (!desired.length) {
      assert(
        await intel
          .getByText("No recorded key events in these rounds.")
          .isVisible(),
      );
      r.emptyFourth = true;
      chosen = oracle.branches[0][0];
      await tile(4).press("Enter");
      await tile(chosen).press("Enter");
      desired = oracle.branches.filter((b) => b[0] === chosen);
      assert.equal(await events.count(), desired.length);
    }
    assert(desired.length);
    const prepared = await snap();
    r.step = "round-return";
    const replay = await visit(
      j % desired.length,
      desired[j % desired.length],
      j % 2 === 0,
    );
    await tile(chosen).press("Enter");
    assert.deepEqual(await state(), [0]);
    r.step = "lineups";
    await tabs.nth(2).click();
    await lines.waitFor();
    const rendered = await snap();
    const values = await lines.locator("article").evaluateAll((all) =>
      all
        .filter((e) => !e.innerText.includes("Partial"))
        .map((e) => {
          const dd = e.querySelectorAll("dd");
          return [
            Number(dd[2].innerText),
            dd[3].innerText,
            dd[4].innerText,
            ...[...e.querySelectorAll(".ec-five")].map(
              (n) => n.children.length,
            ),
          ];
        }),
    );
    assert.deepEqual(values.sort(), oracle.groups.slice().sort());
    assert(values.length);
    r.pairs = values.length;
    if (!j) await capture(lines, "lineups");
    r.compositionLinks = await hasLinks();
    const portrait = lines.locator(".ec-five button").first();
    await portrait.focus();
    assert.equal(
      await lines.locator("[role=tooltip]").first().innerText(),
      await portrait.getAttribute("aria-label"),
    );
    await tabs.nth(1).click();
    await intel.locator(".ec-radar").first().waitFor();
    const closed = await snap();
    await tabs.first().click();
    await history.waitFor();
    assert.deepEqual(await state(), [0]);
    r.cycles.push({
      before,
      prepared,
      replay,
      rendered,
      closed,
      returned: await snap(),
      memory: await memory(),
    });
  }
  if (r.warm) {
    r.step = "reset";
    await tile(4).press("Enter");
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
    await history.waitFor();
    await snap();
    assert.deepEqual(await state(), [0]);
    r.reset = true;
  }
}
module.exports = match;
match.instrument = (source) =>
  source.replace(
    "return readFindings(value, key, final, rows, ensure, () => 0, reply);",
    `
const out=await readFindings(value,key,final,rows,ensure,()=>0,reply);
if(value.analysis&&out.head){
 const a=out.head;
 const selected=rows.filter(v=>v.team===a.context.team);
 const current=selected.filter(v=>v.sid===a.sid&&v.mapId===a.mapId).sort((x,y)=>x.round-y.round);
 const outcomes=current.map(v=>v.won==null?"?":v.won?"W":"L");
 const recent=a.teams.map(([id])=>{
 const dates=[];
 for(const s of listing)for(const g of s.maps)if(scope.some(v=>v.team===id&&v.sid===s.id&&v.mapId===g.mapId&&!v.pending)){
 dates.push([s.date.slice(0,10),!g.winner?"?":g.winner===id?"W":"L"]);
 }
 return dates.sort((x,y)=>x[0].localeCompare(y[0]));
 }).filter(list=>list.length);
 const branches=current.flatMap(v=>{
 const keys=new Set();
 for(const f of v.contribution?.facts??[])if(["opening","retake","spike"].includes(f.family)){
 keys.add(f.eventId);if(f.family==="retake")for(const id of f.related)keys.add(id);
 }
 return v.contribution.marks.filter(m=>keys.has(m.eventId)&&m.tick!=null).sort((x,y)=>x.session-y.session||Number(BigInt(x.tick)-BigInt(y.tick))||x.index-y.index).map(m=>[v.round,m.index]);
 });
 const c=current[0],groups=new Map();
 for(const r of selected){
 if(r.map!==c.map||r.patch!==c.patch||!(r.sid===c.sid&&r.mapId===c.mapId||r.date<c.date)||
 r.people.length!==5||r.against.length!==5||!c.people.every(p=>r.people.some(q=>p.id===q.id))||!r.side||r.side==="Unknown")continue;
 const k=[r.opponent,r.side,...r.against.slice().sort(),...r.people.map(p=>p.agent).sort()].join("/");
 const g=groups.get(k)??{maps:new Set(),units:new Set(),wins:0,n:0};
 groups.set(k,g);const unit=[r.sid,r.mapId,r.round].join("/");
 if(g.units.has(unit))continue;
 g.units.add(unit);g.maps.add([r.sid,r.mapId].join("/"));if(r.won!=null)g.n++;if(r.won)g.wins++;
 }
 console.debug("SP09 "+JSON.stringify({outcomes,recent,branches,groups:[...groups.values()].map(({maps,units,wins:w,n})=>[maps.size,n?(100*w/n).toFixed(1)+"% · "+w+"/"+n:"Unknown",w+" W · "+(n-w)+" L · "+n+" eligible"+(units.size>n?" · "+(units.size-n)+" unknown":""),5,5])}));
}
return out;`,
  );
