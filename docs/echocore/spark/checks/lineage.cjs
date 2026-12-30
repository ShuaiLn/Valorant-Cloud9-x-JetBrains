// Run from frontend after installing repository dependencies. Synthetic rows only.
const fs = require("fs"),
  path = require("path"),
  req = require("module").createRequire(path.resolve("package.json")),
  assert = require("node:assert/strict");
(async () => {
  const code = await req("esbuild").build({
    stdin: {
      contents:
        'export {Capacity,pack,unpack as expand,cost} from "./src/echocore/findings/capacity";export {observe} from "./src/observed";export {collect} from "./src/echocore/findings/observations";export {sample} from "./e2e/intelligenceSample";export {merge,rank} from "./src/echocore/findings/merge";export {inspect,analyze,pages,unpack} from "./src/echocore/intelligence/model"',
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    platform: "node",
    format: "cjs",
    logLevel: "silent",
  });
  const lib = { exports: {} };
  new Function("module", "require", code.outputFiles[0].text)(lib, req);
  const { sample, merge, rank, inspect, analyze, pages, unpack } = lib.exports;
  const rows = [sample(1), sample(2, false), sample(3), sample(1, true, "B")];
  const a = rows[0],
    b = rows[3];
  a.contribution.start = "-9007199254740995";
  b.contribution.start = "-9007199254740996";
  a.contribution.balances[0][0] = null;
  const [f] = a.contribution.facts,
    [m] = a.contribution.marks;
  f.tick = "-9007199254740993";
  f.ordinal = 11;
  m.time = "1969-09-18T00:00:00.123456789";
  m.gap = true;
  for (const [index, tick, ordinal] of [
    [2, "-9007199254740994", 10],
    [3, f.tick, 12],
  ]) {
    const eventId = "occ" + index;
    a.contribution.facts.push({ ...f, index, eventId, tick, ordinal });
    a.contribution.marks.push({ ...m, index, eventId });
  }

  const immutable = JSON.stringify(rows);
  const items = rank(await merge([...rows, structuredClone(a)]), "general");
  const x = items.find(
    (i) => i.sentence.startsWith("Won") && i.examples.length === 4,
  );
  assert(x);
  assert.equal(x.opportunities.size, 3);
  assert.equal(x.positive.size, 2);
  const order = x.examples.map((e) => [e.sid, e.eventId, e.tick, e.ordinal]);
  assert.deepEqual(order, [
    ["B", "e1", "1", 1],
    ["A", "occ2", "-9007199254740994", 10],
    ["A", "e1", "-9007199254740993", 11],
    ["A", "occ3", "-9007199254740993", 12],
  ]);
  const detail = inspect(rows, items, x, 0, true);
  assert.deepEqual(
    detail.support.flatMap((s) => s.moments.map((m) => [m.sid, m.eventId])),
    order.map((v) => v.slice(0, 2)),
  );
  assert.deepEqual(
    detail.contrary.flatMap((s) => s.moments.map((m) => m.eventId)),
    ["e2"],
  );
  const drop = structuredClone(rows);
  drop[0].contribution.marks = drop[0].contribution.marks.filter(
    (m) => m.index !== 2,
  );
  assert.deepEqual(inspect(drop, items, x, 0, true).support[1].moments, []);
  const analyzeNow = (r) =>
    analyze(r, [], { side: "Attack", sid: "A", mapId: "M" }, true);
  const t = analyzeNow(rows);
  assert.deepEqual(
    t.rounds.map((r) => r.round),
    [1, 2],
  );
  assert.deepEqual([t.axes[0].w, t.axes[0].n, t.priorSeries], [1, 2, 1]);
  assert.deepEqual(
    t.rounds.map((r) => [r.money, r.value]),
    [
      [null, 2500],
      [500, 2500],
    ],
  );
  assert.deepEqual(
    t.windows.map((v) => [v.w, v.n]),
    [
      [0, 2],
      [2, 2],
      [2, 2],
    ],
  );
  assert.deepEqual(
    t.rounds[0].facts.map((v) => v.event.eventId),
    ["e1", "occ2", "occ3"],
  );
  assert.equal(t.rounds[0].anchor.gap, true);
  assert.deepEqual(t.rounds[0].anchor.xy, [0, 1]);
  assert.equal(t.rounds[0].anchor.time, "00:00:00.123");
  assert.equal(t.rounds[0].casts[0].event.eventId, "e1");
  assert.deepEqual(unpack(pages(t)), t);
  assert.deepEqual(
    analyze(rows, [], { player: "p0" }, true).axes.map((x) => x.value),
    [0, 1, null, 0, 1, null],
  );
  const absent = structuredClone(rows);
  absent[0].clean = false;
  assert.equal(analyzeNow(absent).rounds[0].teamKills, null);
  assert.equal(JSON.stringify(rows), immutable);
  // Exercise only the production retention function with synthetic dependencies. No acquisition or capacity measurement.
  const s = fs.readFileSync("src/device-worker.ts", "utf8"),
    fn = s.slice(
      s.indexOf("async function retainEvidence("),
      s.indexOf("let universe:"),
    );
  assert(fn.startsWith("async function retainEvidence("));
  const js = req("esbuild").transformSync(fn, { loader: "ts" }).code;
  const run = new Function(
    "scouting",
    "trackCache",
    "universe",
    "evidenceIndex",
    "invalidateFindings",
    "ensure",
    "meter",
    "expand",
    "pack",
    "cost",
    js + ";return retainEvidence",
  );
  const { observe, collect } = lib.exports;
  const game = {
    mapId: "M",
    name: "Valley",
    patch: "1",
    participants: ["A", "B"].flatMap((teamId) =>
      Array.from({ length: 5 }, (_, i) => ({
        id: teamId + i,
        name: teamId + i,
        agent: "Agent" + i,
        team: teamId,
        teamId,
      })),
    ),
  };
  const testrow = (y, conflict = false) => {
    const epoch = BigInt(Date.UTC(y, 0, 1)) * 1000000n;
    const raw = [
      ["round-ended-freezetime", "Start", {}],
      ["player-used-ability", "Cast", { actor: "A0", ability: "Flash" }],
      ["player-planted-spike", "Spike", { actor: "A1", objective: "Planted" }],
      ["team-won-round", "End", { actor: "A" }],
    ].map(([type, role, action], i) => ({
      type,
      role,
      action,
      eventId: "raw" + i,
      ordinal: i + 11,
      tickNs: String(epoch + BigInt(i) * 1000000000n),
      time: y + "-01-01T00:00:0" + i + ".000000000Z",
      elapsedMs: i * 1000,
      order: conflict && i === 1 ? "Conflicting" : "Ordered",
      lanes: Object.fromEntries(
        game.participants.map((p) => [
          p.id,
          {
            side: [p.teamId === "A" ? "Attacker" : "Defender", 0, "Exact"],
            alive: [true, 0, "Exact"],
            position: [[1, 2, 3], 0, "Exact"],
          },
        ]),
      ),
    }));
    const frozen = JSON.stringify(raw),
      [r] = observe("A", game, 1, raw);
    r.contribution = collect(r, raw, [], [], game.participants);
    assert.equal(JSON.stringify(raw), frozen);
    return r;
  };
  const positive = testrow(2026),
    negative = testrow(1969),
    conflict = testrow(2026, true);
  const actual = new Map();
  const { Capacity, pack, expand, cost } = lib.exports;
  const meter = new Capacity();
  await run(
    new Map([["A", await pack([positive], meter)]]),
    new Map([["A", { index: { version: "synthetic" } }]]),
    [positive],
    actual,
    () => {},
    () => {},
    meter,
    (block) => expand(block, meter),
    pack,
    cost,
  )("A");
  const evicted = await expand(actual.get("A").raw, meter);
  assert.deepEqual(evicted, JSON.parse(JSON.stringify([positive])));
  const round = (rs) => analyze(rs, [], {}, true).rounds[0];
  assert.equal(round([positive]).actions[0].event.eventId, "raw2");
  assert.deepEqual(round(evicted).actions, round([positive]).actions);
  assert.equal(conflict.clean, false);
  assert(!conflict.contribution.marks.some((m) => m.eventId === "raw1"));
  assert.equal(negative.actions.length, 1);
  assert.equal(positive.casts.length, negative.casts.length);
  assert(
    positive.contribution.facts.some(
      (f) =>
        f.eventId === "raw1" &&
        f.tick === "1767225601000000000" &&
        f.ordinal === 12,
    ),
  );
  assert(
    negative.contribution.facts.some(
      (f) =>
        f.eventId === "raw1" &&
        f.tick === "-31535999000000000" &&
        f.ordinal === 12,
    ),
  );
  assert.deepEqual(
    negative.contribution.marks.map((m) => m.offset),
    [0, 1, 2],
  );
  assert.deepEqual(
    negative.contribution.eligible,
    positive.contribution.eligible,
  );
  assert.deepEqual(negative.contribution.tested, positive.contribution.tested);
  console.log(
    "PASS signed clocks, retained action, conflicts, coverage, order and links",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
