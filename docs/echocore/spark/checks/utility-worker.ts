// Injected into both the predecessor and current device Workers.
import { frames, observed, cases, expected } from "utility-fixture";
import { wireBytes } from "./echocore/services/envelope";
const enabled = SP12_READER;
async function measure(n: number, mode: string) {
  const start = performance.now();
  grant = {
    enabled: true,
    revision: rev,
    audience: "evaluation",
    material: "fixture",
    namespace: "fixture",
    until: now() + 600,
    cacheUntil: now() + 600,
  };
  const ids = Array.from(
    { length: n },
    (_, i) => "s" + String(i).padStart(2, "0"),
  );
  universe = scope = ids.map((sid) => ({
    sid,
    mapId: "M",
    team: "T",
    pending: false,
  }));
  let maxRequest = 0,
    maxResponse = 0;
  const request = async (value) => {
    const q = { focus: "utility", ...value };
    maxRequest = Math.max(
      maxRequest,
      wireBytes(boundedRequest({ cmd: "findings", value: q })),
    );
    const page = await findings(q);
    maxResponse = Math.max(maxResponse, wireBytes(boundedReply(reply(page))));
    return page;
  };
  for (const sid of mode === "cold" ? ids : [...ids].reverse()) {
    const rows = cases.map((_, i) => observed(frames(i), i + 1, sid, enabled));
    files.set("val/events_" + sid + "_grid.jsonl.zst", { sha: sid });
    await rememberTracks(
      {
        sid,
        version: sid,
        maps: [{ mapId: "M", rounds: rows.map((r) => r.round) }],
      },
      await pack([], meter),
    );
    await keepSeries(sid, rows);
    if (scouting.size > 10) throw Error("resident");
  }
  const pre = meter.snapshot(),
    loaded = performance.now(),
    traces = [];
  if (enabled) {
    for (const method of ["utility.followup · 1.0", "utility.followup · 2.0"]) {
      for (const [i, window] of [3, 5, 10].entries()) {
        const utility = { team: "T", window, method };
        let offset = 0,
          snapshot,
          roots = 0,
          edges = 0,
          count = 0,
          unknown = 0;
        const before = performance.now();
        do {
          const page = await request({ utility, offset, snapshot });
          if (
            !page.detailComplete ||
            page.items.reduce((n, x) => n + 1 + x.links.length, 0) > 100
          )
            throw Error("detail");
          for (const c of page.items) {
            const j = count % 11,
              want = (j === 5 && method.endsWith("2.0") ? "SSS" : expected[j])[
                i
              ];
            if (
              c.sid !== ids[Math.floor(count / 11)] ||
              c.round !== j + 1 ||
              c.classification !== want ||
              c.links.length !==
                Number(!!cases[j][0] && cases[j][0] <= window) ||
              c.links.some((e) => e.eventId !== "kill" || e.victim !== "v")
            )
              throw Error("oracle");
            roots += Number(want === "S");
            unknown += Number(want === "U");
            edges += c.links.length;
            count++;
          }
          if (
            page.next == null &&
            (roots !== page.successes ||
              count !== 11 * n ||
              unknown !== page.unknown ||
              page.eligible !== count - unknown)
          )
            throw Error("counts");
          offset = page.next;
          snapshot = page.snapshot;
        } while (offset != null);
        traces.push({
          method,
          window,
          roots,
          unknown,
          edges,
          count,
          ms: performance.now() - before,
          bytes: meter.total - pre.total,
        });
      }
    }
  }
  let offset = 0,
    snapshot,
    viewPages = 0,
    casts = 0;
  do {
    const p = await request({
      observations: true,
      analysis: { sid: ids[0], mapId: "M", team: "T", utility: true },
      offset,
      snapshot,
    });
    viewPages++;
    snapshot = p.snapshot;
    offset = p.next;
    casts += p.rounds.reduce((n, r) => n + r.casts.length, 0);
    if (
      p.head &&
      JSON.stringify(p.head.windows.map((w) => [w.w, w.n])) !==
        JSON.stringify([
          [3, 9],
          [5, 8],
          [7, 8],
        ])
    )
      throw Error("window");
  } while (offset !== null);
  if (casts !== 11) throw Error("casts");
  if (
    evidenceIndex.size !== Math.max(0, n - 10) ||
    meter.scratch ||
    meter.total > 7340032
  )
    throw Error("capacity");
  return {
    pre,
    n,
    mode,
    traces,
    viewPages,
    casts,
    settled: meter.snapshot(),
    maxRequest,
    maxResponse,
    evictions: evidenceIndex.size,
    idsHash: JSON.stringify([
      ids,
      traces.map((x) => [x.roots, x.unknown, x.edges]),
    ]),
    ms: { load: loaded - start, pages: performance.now() - loaded },
    workerHeap: performance.memory?.usedJSHeapSize ?? null,
  };
}
// Lost-worker replacement. A synthetic vault holds only raw case inputs and a
// pre-existing reservation. Neither the key nor event contents leave the test.
async function recovery({ mode, material, namespace, until }) {
  await connect({
    enabled: true,
    revision: rev,
    audience: "evaluation",
    material,
    namespace,
    until,
    cacheUntil: until,
    cutoff: until,
    existingBudget: mode === "restart",
  });
  const check = (v) => {
    if (!v) throw Error("recovery");
  };
  if (mode === "interrupt") {
    await hold(4096);
    await put(
      "rounds",
      bytes.encode(JSON.stringify(cases.map((_, i) => frames(i)))),
    );
  }
  const before = await budget(),
    block = await read("rounds");
  check(block && before.attempts === 1 && before.received === 4096);
  const raw = json(block),
    rows = raw.map((e, i) => observed(e, i + 1, "demo", true));
  const q = { team: "T", window: 3, method: "utility.followup · 1.0" };
  const calculate = (utility, input = rows, check = ensure) =>
    readFindings(
      { focus: "utility", utility },
      "frozen",
      true,
      input,
      check,
      () => 0,
      reply,
    );
  const old = await calculate(q);
  check(old.successes === 3 && old.eligible === 9);
  const other = { ...q, method: "utility.followup · 2.0" };
  const many = Array.from({ length: 12 }, (_, i) =>
    rows.map((r) => ({ ...r, sid: "m" + i })),
  ).flat();
  if (mode === "interrupt") {
    let cancelled = false;
    try {
      await calculate(other, many, () => {
        ensure();
        if (meter.snapshot().owners["utility/pending"])
          throw Error("cancelled");
      });
    } catch (e) {
      cancelled = e.message === "cancelled";
    }
    check(cancelled && meter.snapshot().owners["utility/pending"] > 0);
    check((await calculate(q)).snapshot === old.snapshot);
  } else {
    const p = await calculate(other, many);
    check(p.successes === 48 && p.eligible === 120 && p.next === 1);
    const stale = await seal("expired", block, now() - 1);
    await commit((s) => s.put(stale));
    check(!(await read("expired")));
    const damaged = await seal("damaged", block, until);
    new Uint8Array(damaged.body)[0] ^= 1;
    await commit((s) => s.put(damaged));
    let denied = false;
    try {
      await read("damaged");
    } catch (e) {
      denied = e.message === "corrupt";
    }
    check(denied && !(await read("damaged")));
    denied = false;
    try {
      await connect({
        ...grant,
        namespace: namespace.replace(/^./, (x) => (x === "a" ? "b" : "a")),
      });
    } catch (e) {
      denied = e.message === "expired";
    }
    check(denied);
    grant.enabled = false;
    denied = false;
    try {
      await calculate(other, many);
    } catch (e) {
      denied = e.message === "expired";
    }
    check(denied);
  }
  const after = await budget();
  check(JSON.stringify(before) === JSON.stringify(after));
  db.close();
  return {
    mode,
    snapshot: old.snapshot,
    attempts: after.attempts,
    held: after.received,
    meter: meter.snapshot(),
  };
}
self.onmessage = async ({ data }) => {
  try {
    self.postMessage({
      result: await (data.material
        ? recovery(data)
        : measure(data.n, data.mode)),
    });
  } catch (e) {
    self.postMessage({
      error: e.message,
      stack: e.stack?.slice(0, 400),
      meter: meter.snapshot(),
    });
  }
};
