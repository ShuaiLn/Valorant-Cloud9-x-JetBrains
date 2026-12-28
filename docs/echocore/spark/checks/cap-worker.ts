// Appended to device-worker.ts by the offline harness only. No service calls.
import { sample } from "../e2e/intelligenceSample";
import { wireBytes } from "./echocore/services/envelope";
const check = (b: boolean, msg: string) => {
  if (!b) throw Error(msg);
};
const timing = () => performance.now();
function fixture(i: number) {
  return Array.from({ length: 20 }, (_, j) => {
    const r = sample(j + 1, j % 5 < 2, "s" + i);
    r.side = "Attack";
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
      : ids;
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
  for (const i of order) {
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
    if (i === order[0] && mode === "split" && n > 1)
      check(!(await requestPage({})).final, "premature");
    check(scouting.size <= 10 && trackCache.size <= 10, "resident");
  }
  check(evidenceIndex.size === Math.max(0, n - 10), "eviction");
  const loaded = timing();
  snapshots.push(meter.snapshot());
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
  const support=new Set<string>(), contrary=new Set<string>();
  let part=detail, detailPages=0;
  const began=timing();
  while(true){
    detailPages++;
    for(const [list,set,positive] of [[part.support,support,true],[part.contrary,contrary,false]] as const){
      for(const e of list){
        const k=JSON.stringify([e.sid,e.mapId,e.round]);
        check(!set.has(k) && ((e.round-1)%5<2)===positive &&
          e.moments[0]?.eventId==="e"+e.round,"evidence");
        set.add(k);
      }
    }
    if(part.more==null)break;
    part=await requestPage({revision,id:first.rows[0].id,offset:part.more});
  }
  for(const i of ids)for(let j=0;j<20;j++){
    check((j%5<2?support:contrary).has(JSON.stringify(["s"+i,"M",j+1])),"missing");
  }
  const evidence={detailPages,support:support.size,contrary:contrary.size,ms:timing()-began};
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
  for (const [name, kib] of Object.entries({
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
  const forecast = meter.snapshot();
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
