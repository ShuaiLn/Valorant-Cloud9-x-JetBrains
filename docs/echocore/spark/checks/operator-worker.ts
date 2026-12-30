// Injected into each independent Worker. The same ordered provider fixture
// drives the protected predecessor and the implementation under test.
import { input, make, oracle } from "operator-fixture";
import { wireBytes } from "./echocore/services/envelope";
import { unpack as assemble } from "./echocore/intelligence/model";
const reader = READER;
const check = (v, msg) => {
  if (!v) throw Error(msg);
};
const timing = () => performance.now();
function fixture(i) {
  const plan = [
    2, 3, 4, 5, 6, 7, 8, 16, 1, 9, 10, 11, 12, 13, 13, 14, 14, 15, 2, 2,
  ];
  if (overtime) plan.push(8, 6, 7, 1, 11, 12, 4, 10);
  return plan.map((k, j) => {
    const x = input(k, j + 1);
    x.sid = "s" + i;
    if (advancedRun)
      for (const f of x.frames)
        f.event.time = new Date(
          Date.parse(f.event.time) - i * 86400000 + j * 60000,
        ).toISOString();
    if (j === 14) x.ledger.retained = { p0: ["Operator"] };
    const r = make(x, reader);
    r.contribution = annotate(
      r,
      x.frames.map((f) => f.event),
      [],
      [],
      x.map.participants,
      x.ledger,
    );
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
      check(
        !(
          await requestPage({
            observations: true,
            analysis: { sid, mapId: "M", team: "T", operator: true },
          })
        ).final,
        "premature",
      );
    check(scouting.size <= 10 && trackCache.size <= 10, "resident");
  }
  check(evidenceIndex.size === Math.max(0, n - 10), "eviction");

  const cycles = [],
    orderKey = JSON.stringify(ids),
    width = overtime ? 28 : 20;
  let reads = 0,
    verified = 0;
  async function read(sid = "s0", op = true) {
    const parts = [];
    let offset = 0,
      snapshot;
    do {
      const q = {
        focus: "general",
        analysis: { sid, mapId: "M", team: "T", ...(op && { operator: true }) },
        offset,
        snapshot,
      };
      maxRequest = Math.max(
        maxRequest,
        wireBytes(boundedRequest({ cmd: "observations", value: q })),
      );
      const part = await findings({ ...q, observations: true });
      reads++;
      maxResponse = Math.max(maxResponse, wireBytes(boundedReply(reply(part))));
      parts.push(part);
      snapshot = part.snapshot;
      offset = part.next;
    } while (offset != null);
    const a = assemble(parts);
    check(
      a.rounds.length === width && a.sid === sid && a.maps.length === n,
      "scope",
    );
    if (op && reader) {
      const plan = [
        2, 3, 4, 5, 6, 7, 8, 16, 1, 9, 10, 11, 12, 13, 13, 14, 14, 15, 2, 2, 8,
        6, 7, 1, 11, 12, 4, 10,
      ];
      a.rounds.forEach((r, j) => {
        const v = r.records[0],
          k = plan[j],
          expected = [...oracle[k - 1]];
        if (k === 13 || k === 14) expected[0] = 1;
        const actual = [
          v.held == null ? null : +v.held,
          v.kills,
          v.op,
          v.other,
          v.deaths,
          v.damage,
        ];
        check(
          JSON.stringify(expected) === JSON.stringify(actual) &&
            r.round === j + 1,
          "OP" + k,
        );
        verified++;
      });
    }
    return JSON.stringify(
      a.rounds.map((r) => [r.round, r.records, r.weaponEvents]),
    );
  }
  const advancedCycles = [];
  const expected = [];
  if (advancedRun) {
    // Independent pre-round calculation from the uncompressed fixture.
    const source = ids.map(fixture);
    const features = (rows, r) => {
      const v = r.weapon.records[0],
        e = r.weapon.events.find((e) => e.kind === "Held" && e.player === "p0");
      const prior = rows.slice(0, r.round - 1);
      return {
        held: v.held,
        time: e?.seconds,
        value: v.value,
        margin: prior.some((p) => p.won == null)
          ? null
          : prior.reduce((n, p) => n + (p.won ? 1 : -1), 0),
      };
    };
    const a = features(source[0], source[0][0]);
    const all = [];
    for (let i = 1; i < n; i++)
      for (const r of source[i]) {
        const b = features(source[i], r);
        const clocks = [source[0][0], r].map((v) => {
          const x = input(
            v.round === 1
              ? 2
              : [
                  2, 3, 4, 5, 6, 7, 8, 16, 1, 9, 10, 11, 12, 13, 13, 14, 14, 15,
                  2, 2,
                ][v.round - 1],
            v.round,
          );
          const e = x.frames.map((f) => f.event);
          const start = e.find((f) => f.type === "round-ended-freezetime");
          const end = e.find((f) => f.type === "team-won-round");
          return e.some((f) => f.break === "Sequence gap")
            ? null
            : Number(BigInt(end.tickNs) - BigInt(start.tickNs)) / 1e9;
        });
        if (
          !b.held ||
          clocks.includes(null) ||
          Math.max(a.time, b.time) > Math.min(30, ...clocks)
        )
          continue;
        let score = 65,
          coverage = 65;
        for (const [x, y, weight, cap] of [
          [a.value, b.value, 15, 6000],
          [a.margin, b.margin, 5, 13],
          [a.time, b.time, 15, 30],
        ])
          if (x != null && y != null) {
            coverage += weight;
            score += weight * Math.max(0, 1 - Math.abs(x - y) / cap);
          }
        if (coverage >= 70) all.push({ i, round: r.round, score, coverage });
      }
    for (const c of all.sort(
      (x, y) =>
        y.score - x.score ||
        y.coverage - x.coverage ||
        y.i - x.i ||
        x.round - y.round,
    )) {
      if (
        expected.length < 5 &&
        expected.filter((x) => x[0] === "s" + c.i).length < 2
      )
        expected.push(["s" + c.i, c.round, c.score, c.coverage]);
    }
  }
  async function sections() {
    const begin = timing(),
      base = meter.total;
    const heads = [];
    let references = 0,
      requests = 0;
    for (const module of [
      "tendencies",
      "economy",
      "insights",
      "comparison",
      "similar",
    ]) {
      const advanced = {
        module,
        team: "T",
        sid: "s0",
        mapId: "M",
        player: "p0",
        round: 1,
        scope: "Historical",
      };
      let snapshot,
        offset = 0,
        head;
      const refs = [];
      do {
        const page = await requestPage({ advanced, snapshot, offset });
        requests++;
        check(
          page.refs.length <= 100 && (!offset || page.snapshot === snapshot),
          "advanced page",
        );
        snapshot = page.snapshot;
        offset = page.next;
        refs.push(...page.refs);
        head ??= page.head;
      } while (offset != null);
      references += refs.length;
      if (module === "similar") {
        const actual = head.data.same.map((c) => [
          refs[c.ref].sid,
          refs[c.ref].round,
          c.score,
          c.coverage,
        ]);
        check(JSON.stringify(actual) === JSON.stringify(expected), "order");
      }
      if (module === "comparison")
        check(refs.length === n * width, "missing membership");
      heads.push(JSON.stringify([head, refs]));
      check(meter.total === base && !meter.scratch, "inactive retention");
    }
    const fingerprint = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(heads.join("")),
    );
    advancedCycles.push({
      ms: timing() - begin,
      requests,
      references,
      digest: Array.from(new Uint8Array(fingerprint)).join("."),
      retained: meter.total - base,
    });
    check(
      advancedCycles.at(-1).digest === advancedCycles[0].digest,
      "reconstruction",
    );
  }
  const loaded = timing();
  let ref;
  for (let j = 0; j < (mode === "split" ? 21 : 1); j++) {
    const before = meter.snapshot(),
      start = timing();
    const page = await read();
    ref ??= page;
    check(page === ref, "same");
    const prepared = meter.snapshot();
    if (postAdvanced) await sections();
    check((await read()) === ref, "warm");
    const rendered = meter.snapshot();
    if (n > 1) await read("s1");
    check((await read()) === ref, "switch");
    const switched = meter.snapshot();
    await read("s0", false);
    const closed = meter.snapshot();
    check(!closed.scratch, "scratch");
    cycles.push({
      before,
      prepared,
      rendered,
      switched,
      closed,
      ms: timing() - start,
    });
  }
  for (const fault of ["expired", "cancelled"]) {
    cancelled = fault === "cancelled";
    grant.until = now() + (cancelled ? 600 : -1);
    try {
      if (postAdvanced) await sections();
      else await read();
      throw Error("published");
    } catch (e) {
      check(e.message === fault, "denial");
    } finally {
      cancelled = false;
      grant.until = now() + 600;
    }
  }
  check((await read()) === ref, "retry");
  if (postAdvanced) await sections();
  return {
    before,
    n,
    mode,
    cycles,
    verified,
    advancedCycles,
    expected,
    measuredRounds: width,
    settled: meter.snapshot(),
    maxRequest,
    maxResponse,
    reads,
    evictions: evidenceIndex.size,
    idsHash: orderKey,
    ms: { load: loaded - start, pages: timing() - loaded },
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
