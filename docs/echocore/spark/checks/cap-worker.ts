// Appended to device-worker.ts by the offline harness only. No service calls.
import { sample } from "../e2e/intelligenceSample";
import { wireBytes } from "./echocore/services/envelope";
const check = (b: boolean, msg: string) => {
  if (!b) throw Error(msg);
};
const timing = () => performance.now();
function fixture(i: number) {
  return Array.from({ length: overtime ? 28 : 20 }, (_, j) => {
    const r = sample(j + 1, j % 5 < 2, "s" + i);
    r.side = "Attack";
    if (measureRadar) {
      if (overtime) {
        r.side = j < 12 || (j >= 24 && j % 2 === 0) ? "Attack" : "Defense";
        r.won = j % 2 === 0 || j === 27;
        r.people.slice(1).forEach((p) => (p.openingWon = false));
      }
      if (!i) r.date = "2026-01-03";
      r.people[0].kills = j % 2;
      r.people[0].opening = j % 4 === 0;
      r.people[0].openingWon = r.people[0].opening ? j % 8 === 0 : null;
      r.people[0].survival = j % 4 !== 1;
      r.people[0].clutch = j === 0 ? true : null;
      if (measureProfile) {
        // Drive both source trees with the same recorded actions. Keep the
        // existing independent factor fixture and scoped round identities.
        const events = r.people.flatMap(p => [
          ...Array.from({length:p.kills}, () => ({actor:p.id,target:"enemy"})),
          {actor:"enemy",target:p.id}
        ]).map((action,k) => ({
          action, eventId:"k"+k, tickNs:String(k), role:"Elimination",
          time:r.date, type:"player-killed-player"
        }));
        const [row] = observe(r.sid, {mapId:"M",name:r.map,patch:r.patch,
          participants:[...r.people,{...r.people[0],id:"enemy",teamId:"other"}]},r.round,events);
        row.people.forEach((p,i) => {
          check(p.kills === r.people[i].kills && p.deaths === 1, "events");
          if (p.performance) r.people[i].performance = p.performance;
        });
      }
    }
    const c = r.contribution!;
    const fact = c.facts[0];
    c.facts = Array.from({ length: 12 }, (_, k) => ({
      ...fact,
      predicate: "local-" + i + "-" + j + "-" + k,
      phrase: "Pattern " + i + "-" + j + "-" + k,
      tick: String(BigInt(9007199254740991) + BigInt(j)),
      related: [fact.eventId],
    }));
    if (j % 5 < 2)
      c.facts.push({ ...fact, predicate: "shared", phrase: "Shared" });
    if(measureMatch) {
      r.opponent="Other";
      if(i%2) {r.against.reverse();r.people.reverse();}
      c.marks[0].tick="100";
      if(j===3){
        c.marks.push({...c.marks[0],tick:"200",index:2,eventId:"plant"},
          {...c.marks[0],tick:"300",index:3,eventId:"defuse"});
        c.facts.push({...fact,predicate:"Planted",family:"spike",phrase:"P0 planted the Spike",index:2,eventId:"plant",tick:"200"},
          {...fact,predicate:"Defused",family:"retake",phrase:"P1 defused the Spike",index:3,eventId:"defuse",tick:"300",related:["plant"]});
      }
    }
    return r;
  });
}
async function scale(n: number, mode: string) {
  const start = timing(),
    before = meter.snapshot();
  grant = {
    enabled: true,
    revision: rev,
    audience: "evaluation",
    material: "fixture",
    namespace: "fixture",
    until: now() + 600,
    cacheUntil: now() + 600,
  };
  const ids = Array.from({ length: n }, (_, i) => i);
  universe = scope = ids.map((i) => ({
    sid: "s" + i,
    mapId: "M",
    team: "T",
    pending: false,
  }));
  const order =
    mode === "split"
      ? ids.filter((i) => i % 2).concat(ids.filter((i) => !(i % 2)))
      : [...ids];
  const batch = mode === "shuffle" ? 5 : mode === "reverse" ? 3 : 1;
  if (mode === "reverse") order.reverse();
  if (mode === "shuffle") {
    let seed = 641;
    for (let end = n - 1; end > 0; end--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const i = seed % (end + 1);
      [order[i], order[end]] = [order[end], order[i]];
    }
  }
  const snapshots = [];
  let maxRequest = 0,
    maxResponse = 0;
  async function requestPage(value) {
    const q = { focus: "general", ...value };
    maxRequest = Math.max(
      maxRequest,
      wireBytes(boundedRequest({ cmd: "findings", value: q })),
    );
    const out = await findings(q);
    maxResponse = Math.max(maxResponse, wireBytes(boundedReply(reply(out))));
    return out;
  }
  const boundaries = [];
  for (let start = 0; start < n; start += batch) {
  for (const i of order.slice(start, start + batch)) {
    const rows = fixture(i),
      sid = rows[0].sid;
    files.set("val/events_" + sid + "_grid.jsonl.zst", { sha: sid });
    await rememberTracks(
      {
        sid,
        version: sid,
        maps: [{ mapId: "M", rounds: rows.map((x) => x.round) }],
      },
      await pack([], meter),
    );
    await keepSeries(sid, rows);
    if (finalRun && start === 0 && i === order[0] && mode !== "cold") {
      const total = meter.total;
      await keepSeries(sid, fixture(i));
      check(total === meter.total, "duplicate");
    }
    if (i === order[0] && mode === "split" && n > 1)
      check(!(await requestPage({})).final, "premature");
    check(scouting.size <= 10 && trackCache.size <= 10, "resident");
  }
    if (finalRun) {
      check(scouting.size + evidenceIndex.size === Math.min(start + batch,n), "batch");
      boundaries.push(meter.total);
      await new Promise(resolve=>setTimeout(resolve,0));
    }
  }
  check(evidenceIndex.size === Math.max(0, n - 10), "eviction");
  const loaded = timing();
  snapshots.push(meter.snapshot());
  if (measureRadar) {
    const cycles = [];
    let head,
      reads = 0;
    const read = async (player?: string, sid = "s0") => {
      let offset = 0,
        snapshot,
        result;
      do {
        const q = {
          focus: "general",
          observations: true,
          analysis: { sid, mapId: "M", team: "T", player },
          offset,
          snapshot,
        };
        const { observations, ...value } = q;
        maxRequest = Math.max(
          maxRequest,
          wireBytes(boundedRequest({ cmd: "observations", value })),
        );
        const part = await findings(q);
        reads++;
        maxResponse = Math.max(
          maxResponse,
          wireBytes(boundedReply(reply(part))),
        );
        if (!offset) result = part.head;
        snapshot = part.snapshot;
        offset = part.next;
      } while (offset != null);
      return result;
    };
    let verified;
    for (let j = 0; j < (mode === "split" ? 21 : 1); j++) {
      const before = meter.snapshot(),
        t = timing();
      const a = await read("p0"),
        prepared = meter.snapshot(),
        u = timing();
      check(a.priorSeries === n - 1, "history");
      if(measureProfile && a.profile) {
        const list = a.profile.rounds;
        check(list.length === (overtime ? 28 : 20) &&
          list.every((r,i) => r.round === i+1 && r.complete &&
            r.counts.join() === [i%2,1,0].join()), "profile");
      }
      for (const [axes, count] of [
        [a.axes, 1],
        [a.prior, n - 1],
      ]) {
        check(axes.length === (count ? 6 : 0), "support");
        const independent = overtime
          ? [14, 7, 21, 0, 28, 1]
          : [10, 5, 15, 0, 20, 1];
        axes.forEach(({ w, n }, k) =>
          check(
            w === independent[k] * count &&
              n === (k === 5 ? 1 : independent[4]) * count,
            "pool",
          ),
        );
      }
      if (!head) head = a;
      check(JSON.stringify(head) === JSON.stringify(await read("p0")), "warm");
      const rendered = meter.snapshot(),
        v = timing();
      if (n > 1) await read("p0", "s1");
      check(
        JSON.stringify(head) === JSON.stringify(await read("p0")),
        "switch",
      );
      const switched = meter.snapshot(),
        w = timing();
      const team = await read();
      if(measureMatch && team.scoped){
        const g=team.groups.groups;
        check(g.length===(overtime?2:1)&&g.every(v=>v.n===n),"games");
        const sides=g.map(v=>[v.side,v.wins.w,v.wins.n]);
        const expected=overtime?[["Attack",8*n,14*n],["Defense",7*n,14*n]]:[["Attack",8*n,20*n]];
        check(JSON.stringify(sides)===JSON.stringify(expected),"lineup");
        check(team.scoped.rounds.length===(overtime?28:20)&&team.scoped.rounds.every((r,i)=>r.round===i+1&&r.paired&&r.links.length<=5),"membership");
        verified={sides,unique:team.scoped.links.length};
      }
      if (overtime)
        check(
          team.axes[0].w === 15 &&
            team.axes[0].n === 28 &&
            team.prior[0].n === 28 * (n - 1) &&
            team.prior[0].w === 15 * (n - 1),
          "OT",
        );
      const closed = meter.snapshot();
      check(!closed.scratch, "cleanup");
      cycles.push({
        before,
        prepared,
        rendered,
        switched,
        closed,
        ms: [u - t, v - u, w - v, timing() - w],
      });
    }
    for (const field of ["cancelled", "expired"]) {
      cancelled = field === "cancelled";
      grant.until = now() + (cancelled ? 600 : -1);
      try {
        await read("p0");
        throw Error("published");
      } catch (e) {
        check(e.message === field, "denial " + e.message);
      } finally {
        cancelled = false;
        grant.until = now() + 600;
      }
    }
    check(JSON.stringify(head) === JSON.stringify(await read("p0")), "retry");
    const settled = meter.snapshot();
    check(!settled.scratch, "settled");
    return {
      n,
      mode,
      before,
      cycles,
      settled,
      maxRequest,
      maxResponse,
      reads,
      verified, measuredRounds:head.profile?.rounds.length,
      evictions: evidenceIndex.size,
      idsHash: JSON.stringify([
        head.axes,
        head.prior,
        head.trend.map((t) => t.sid).sort(),
      ]),
      ms: { load: loaded - start, pages: timing() - loaded },
      workerHeap: performance.memory?.usedJSHeapSize ?? null,
    };
  }
  const first = await requestPage({});
  check(first.final, "partial");
  const ranked = timing();
  snapshots.push(meter.snapshot());
  const revision = first.revision,
    all = [...first.rows];
  let offset = first.next;
  while (offset !== null) {
    const p = await requestPage({ revision, offset });
    all.push(...p.rows);
    offset = p.next;
  }
  const restored = timing();
  const detail = await requestPage({ revision, id: first.rows[0].id });
  check(
    detail.total === 20 * n &&
      detail.observed === 8 * n &&
      detail.known === 8 * n,
    "pool",
  );
  check(
    all.length === n * 240 + 1 &&
      new Set(all.map((r) => r.id)).size === all.length,
    "population",
  );
  // Independent enumeration of every identity and expected tie order.
  const ctx = '["T","Valley","1","Attack",["A0","A1","A2","A3","A4"]]';
  const identity = async (predicate: string) => {
    const id = JSON.stringify([
      "grid",
      "observed-2",
      ctx,
      "opening",
      "p0",
      "",
      predicate,
    ]);
    const hash = await crypto.subtle.digest(
      "SHA-256",
      bytes.encode(JSON.stringify(id)),
    );
    return Array.from(new Uint8Array(hash), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
  };
  const expected = [];
  for (const i of ids)
    expected.push(
      ...(await Promise.all(
        Array.from({ length: 240 }, (_, k) =>
          identity("local-" + i + "-" + Math.floor(k / 12) + "-" + (k % 12)),
        ),
      )),
    );
  expected.sort();
  expected.unshift(await identity("shared"));
  check(
    expected.every((id, i) => id === all[i].id),
    "order",
  );
  // Walk both cursors to exhaustion, including pages with contrary rows only.
  const support = new Set<string>(),
    contrary = new Set<string>();
  let part = detail,
    detailPages = 0;
  const began = timing();
  while (true) {
    detailPages++;
    for (const [list, set, positive] of [
      [part.support, support, true],
      [part.contrary, contrary, false],
    ] as const) {
      for (const e of list) {
        const k = JSON.stringify([e.sid, e.mapId, e.round]);
        check(
          !set.has(k) &&
            (e.round - 1) % 5 < 2 === positive &&
            e.moments[0]?.eventId === "e" + e.round,
          "evidence",
        );
        set.add(k);
      }
    }
    if (part.more == null) break;
    part = await requestPage({
      revision,
      id: first.rows[0].id,
      offset: part.more,
    });
  }
  for (const i of ids)
    for (let j = 0; j < 20; j++) {
      check(
        (j % 5 < 2 ? support : contrary).has(
          JSON.stringify(["s" + i, "M", j + 1]),
        ),
        "missing",
      );
    }
  const evidence = {
    detailPages,
    support: support.size,
    contrary: contrary.size,
    ms: timing() - began,
  };
  const integrated = [];
  if (finalRun) {
    // Keep the complete ranking resident while replacing real projections.
    for (const sid of n === 1 ? ["s0"] : ["s0","s1","s0"]) {
      for (const view of [{player:"p0"}, {operator:true}, {utility:true}, {}]) {
        const t = timing();
        const analysis = {sid, mapId:"M", team:"T", ...view};
        const page = await requestPage({revision, analysis});
        const hit = await requestPage({revision, analysis});
        check(JSON.stringify(page) === JSON.stringify(hit), "cached projection");
        const h = page.head;
        check(h.sid === sid && h.maps.length === n, "wrong selection");
        check(JSON.stringify(h.windows.map(v=>[v.w,v.n])) ===
          JSON.stringify([[0,20],[20,20],[20,20]]), "window counts");
        integrated.push({sid,view,ms:timing()-t,bytes:meter.total,delta:meter.total-snapshots[1].total});
      }
    }
  }
  const projected = await requestPage({
    revision,
    analysis: { sid: "s0", mapId: "M", team: "T" },
  });
  check(!!projected.head, "projection");
  snapshots.push(meter.snapshot());
  const done = timing();
  const warm = await requestPage({});
  check(JSON.stringify(warm) === JSON.stringify(first), "warm");
  const end = timing();
  // Future costs use real allocated buffers, distinct from current products.
  const future = [];
  for (const [name, kib] of Object.entries(finalRun ? {} : {
    profile: 256,
    overview: 192,
    composition: 128,
    operator: 384,
    utility: 512,
    spatial: 384,
    sequence: 192,
  })) {
    const a = new Uint8Array(kib * 1024);
    a.fill(1);
    future.push(a);
    meter.set(name, a.byteLength);
  }
  const forecast = finalRun ? undefined : meter.snapshot();
  for (const name of [
    "profile",
    "overview",
    "composition",
    "operator",
    "utility",
    "spatial",
    "sequence",
  ])
    meter.set(name, 0);
  future.length = 0;
  // Stale and expired reads must not destroy prior checked products.
  for (const field of ["cancelled", "expired"]) {
    cancelled = field === "cancelled";
    grant.until = cancelled ? now() + 600 : now() - 1;
    try {
      await requestPage({});
      throw Error("published");
    } catch (e) {
      check(e.message === field, "denial");
    }
    cancelled = false;
    grant.until = now() + 600;
  }
  const settled = meter.snapshot();
  check(
    settled.scratch === 0 && settled.total === snapshots.at(-1).total,
    "settled",
  );
  check(
    JSON.stringify(first) === JSON.stringify(await requestPage({})),
    "retry",
  );
  const cycles = [];
  if (n === 11 && mode === "split") {
    for (let iteration = 0; iteration < 20; iteration++) {
      const before = meter.snapshot();
      // Rehydrate the oldest evicted member from its pinned input. Reissue
      // only the lost series, then verify all evidence and the active ranking.
      const sid = evidenceIndex.keys().next().value;
      const rows = fixture(Number(sid.slice(1)));
      const saved = await expand(evidenceIndex.get(sid).raw);
      check(JSON.stringify(saved) === JSON.stringify(rows), "evicted input");
      await rememberTracks(
        {
          sid,
          version: sid,
          maps: [{ mapId: "M", rounds: rows.map((x) => x.round) }],
        },
        await pack([], meter),
      );
      await keepSeries(sid, saved);
      const prepared = meter.snapshot();
      const page = await requestPage({});
      const selected = await requestPage({ revision, id: page.rows[0].id });
      check(
        selected.total === 20 * n &&
          JSON.stringify(first) === JSON.stringify(page),
        "restored",
      );
      const rendered = meter.snapshot();
      for (const s of ["s0", "s1", "s0"]) {
        const part = await requestPage({
          revision,
          analysis: { sid: s, mapId: "M", team: "T", player: "p0" },
        });
        check(!!part.head, "map");
      }
      const switched = meter.snapshot();
      await requestPage({
        revision,
        analysis: { sid: "s0", mapId: "M", team: "T" },
      });
      const closed = meter.snapshot();
      check(
        !closed.scratch && scouting.size === 10 && evidenceIndex.size === 1,
        "release",
      );
      cycles.push({ before, prepared, rendered, switched, closed });
    }
  }
  const idsHash = Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", bytes.encode(JSON.stringify(all))),
    ),
  ).join(".");
  return {
    n,
    mode,
    cycles,
    before,
    snapshots,
    settled,
    forecast,
    maxRequest,
    maxResponse,
    ranked: all.length,
    integrated,
    batch,
    boundaries,
    order,
    evidence,
    idsHash,
    evictions: evidenceIndex.size,
    ms: {
      load: loaded - start,
      ranking: ranked - loaded,
      pages: restored - ranked,
      detailOracleProjection: done - restored,
      warm: end - done,
    },
    workerHeap: performance.memory?.usedJSHeapSize ?? null,
  };
}
self.onmessage = async ({ data }) => {
  try {
    self.postMessage({ result: await scale(data.n, data.mode) });
  } catch (e) {
    self.postMessage({
      error: e.message,
      stack: e.stack?.slice(0, 400),
      meter: meter.snapshot(),
    });
  }
};
