// Run from frontend. Independent observations only, no source or network access.
const assert = require("node:assert/strict");
const req = require("node:module").createRequire(
  require("node:path").resolve("package.json"),
);
const bundle = req("esbuild").buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
    export {ordered} from "./src/moments"
    export {scale} from "./src/echocore/replay/index"
    export {buildTrack, summarize} from "./src/device-tactics"
    export {compact} from "./src/echocore/spatial/samples"
    export {capture, timeline} from "./src/economy"
    export {bindOutcomes,snapshot,retrieval} from './src/echocore/simulation/history'
    export {observe} from "./src/observed"
    export {collect} from "./src/echocore/findings/observations"
    export {composition} from "./src/scouting"
    export {sample} from "./e2e/intelligenceSample"
    export {analyze,pages,unpack} from "./src/echocore/intelligence/model"`,
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "cjs",
});
const lib = { exports: {} };
new Function("module", "require", bundle.outputFiles[0].text)(lib, req);
const {
  ordered,
  scale,
  buildTrack,
  summarize,
  compact,
  capture,
  timeline,
  observe,
  collect,
  composition,
  sample,
  analyze,
  pages,
  unpack,
} = lib.exports;
const persist = (x) => JSON.parse(JSON.stringify(x));
const participants = ["A", "B"].flatMap((team) =>
  Array.from({ length: 5 }, (_, i) => ({
    id: team + i,
    name: team + i,
    team,
    teamId: team,
    agent: "agent" + i,
  })),
);
const game = { mapId: "M", name: "Valley", patch: "1", participants };
const events = [
  ["round-ended-freezetime", "Start", {}],
  ["player-used-ability", "Cast", { actor: "A0", ability: "Flash" }],
  [
    "player-damaged-player",
    "Damage",
    { actor: "A1", target: "B0", damage: 37, source: "Operator" },
  ],
  ["player-planted-spike", "Spike", { actor: "A1", objective: "Planted" }],
  ["team-won-round", "End", { actor: "A" }],
].map(([type, role, action], i) => ({
  type,
  role,
  action,
  ordinal: i + 10,
  eventId: "obs" + i,
  session: 1,
  sequence: 100 + i,
  tickNs: String(-31536000000000000n + 1000000000n * BigInt(i) + 1n),
  precisionNs: 1,
  time: "1969-01-01T00:00:0" + i + ".000000001Z",
  order: "Verified",
  elapsedMs: 1000 * i,
  lanes: Object.fromEntries(
    participants.map((p) => [
      p.id,
      {
        side: [p.team === "A" ? "Attacker" : "Defender", 0, "Exact"],
        alive: [true, 0, "Exact"],
        position: [[10 + i, 20], 0, "Exact"],
      },
    ]),
  ),
}));
const before = JSON.stringify(events);
const frames = (a) => a.map((event) => ({ event }));
const sorted = ordered({ frames: frames(events.toReversed()) });
assert.deepEqual(sorted, events);
assert.deepEqual(
  scale(sorted).ticks.map((t) => t.fraction),
  [0, 0.25, 0.5, 0.75, 1],
);
const reset = { ...events[0], session: 2, tickNs: "-40000000000000000" };
assert.equal(ordered({ frames: frames([reset, ...events]) }).at(-1), reset);
const duplicate = { ...events[1], eventId: "other", ordinal: 52 };
assert.deepEqual(
  ordered({ frames: frames([duplicate, events[1]]) }).map((e) => e.eventId),
  ["obs1", "other"],
);
assert.equal(
  buildTrack(game, 1, [events[0], reset, events[4]])[0].valid,
  false,
);
const conflict = persist(events);
conflict[2].order = "Conflicting";
conflict[2].precisionNs = 1000000000;
assert.equal(buildTrack(game, 1, conflict)[0].valid, false);
const tracks = persist(buildTrack(game, 1, events)).map((t) => ({
  ...t,
  sid: "A",
}));
assert.deepEqual(
  tracks[0].events.map((p) => [p.eventId, p.t, p.index]),
  events.map((e, i) => ["obs" + i, i * 1e9, i]),
);
const heat = summarize(tracks, {
  team: "A",
  metric: "observations",
  layer: "living",
})(0);
assert.equal(heat.count, 20);
assert(heat.samples.length > 0);
for (const p of heat.samples)
  assert.deepEqual(
    [p.sid, p.mapId, p.round, p.eventId, p.time],
    ["A", "M", 1, "obs" + p.index, events[p.index].time],
  );
assert.deepEqual(
  compact({
    p: { position: [[2, 3], 0, "Carried"], alive: [false, 0, "Exact"] },
  }),
  { p: { alive: [false, 0, "Exact"] } },
);
const [observed] = observe("A", game, 1, events);
observed.contribution = collect(observed, events, [], tracks, participants);
const view = unpack(persist(pages(analyze(persist([observed]), [], {}, true))));
const round = view.rounds[0];
assert.equal(round.lives[1].damage, 37);
assert.equal(round.lives[1].uses, 1);
for (const [e, i] of [
  [round.casts[0].event, 1],
  [round.lives[1].op, 2],
  [round.actions[0].event, 3],
]) {
  assert(e, "missing anchor " + i);
  assert.deepEqual(
    [
      e.sid,
      e.mapId,
      e.round,
      e.eventId,
      e.tick,
      e.ordinal,
      e.sequence,
      e.sourceTime,
      e.session,
      e.precisionNs,
    ],
    [
      "A",
      "M",
      1,
      "obs" + i,
      events[i].tickNs,
      10 + i,
      100 + i,
      events[i].time,
      1,
      1,
    ],
  );
}
assert.equal(JSON.stringify(events), before);
const history = [
  sample(1),
  sample(2, false),
  sample(1, true, "B"),
  sample(1, false, "C"),
];
history[3].date = "2026-02-01";
history[0].contribution.balances[0] = [0, 0];
history[1].contribution.balances[0] = [null, 500];
const query = { sid: "A", mapId: "M", player: "p0" };
const series = unpack(persist(pages(analyze(history, [], query, true))));
assert.deepEqual(
  series.trend.map((t) => t.sid),
  ["B", "A"],
);
assert.deepEqual(
  series.rounds.map((r) => [r.money, r.value, r.change]),
  [
    [0, 0, null],
    [null, 500, 500],
  ],
);
assert.equal(series.groups.eligible, 2);
history[2].people[0].agent = "";
assert.equal(composition(history).excluded, 1);
assert.throws(
  () => analyze(history, [], { ...query, mapId: "missing" }, true),
  /expired/,
);
const ledger = { round: 1, moves: [] };
const add = (i, type, amount) =>
  capture(
    ledger,
    { type, id: "E" + i, includesFullState: true, actor: { id: "A" } },
    {
      teams: [
        {
          players: participants.map((p) => ({
            ...p,
            money: amount,
            loadoutValue: 0,
          })),
        },
      ],
    },
    i,
    events[i].time,
  );
add(0, "game-started-round", 100);
add(1, "round-ended-freezetime", 0);
add(4, "team-won-round", 500);
const money = timeline([persist(ledger)], participants, "A")[0];
assert.deepEqual(
  [money.start, money.freeze, money.change, money.spent, money.outcome],
  [500, 0, -500, null, "Win"],
);
assert.equal(ledger.freeze.id, "E1");
assert.equal(ledger.freeze.time, events[1].time);
add(2, "round-ended-freezetime", 500);
assert.equal(ledger.freeze, null);
console.log(
  "PASS replay, spatial, heat, projections, economy, history and observations",
);
// Verify lifecycle order using one observed series plus empty control slots.
// Neither a workload measurement nor a capacity benchmark.
const src = require("node:fs").readFileSync("src/device-worker.ts", "utf8");
function slice(start, end) {
  const i = src.indexOf(start),
    j = src.indexOf(end, i + 1);
  assert(i >= 0 && j > i);
  return src.slice(i, j);
}
const functions = [
  slice("function indexBytes(", "let universe:"),
  slice("function keepSeries(", "function remember("),
  slice("function rememberTracks(", "async function keepTracks("),
].join("\n");
const indexes = new Function(
  "bindOutcomes",
  `
 const trackCache=new Map(), scouting=new Map(),evidenceIndex=new Map(),histories=new Map(),
  universe=[{sid:"A",team:"A",mapId:"M"}],bytes=new TextEncoder(),
  clearResults=()=>{},invalidateFindings=()=>{},
  cap=96*1024*1024,indexLimit=8*1024*1024;
 ${req("esbuild").transformSync(functions, { loader: "ts" }).code}
 return {keepSeries,rememberTracks,evidenceIndex,scouting}
`,
)(lib.exports.bindOutcomes);
const trigger = persist(events);
trigger[1].action.actor = "B0";
const [response] = observe("A", game, 2, trigger);
response.contribution = collect(response, trigger, [], [], participants);
assert.equal(response.responses[0].outcome, true);
assert(
  response.contribution.facts.some(
    (f) => f.family === "response" && f.related.includes("obs3"),
  ),
);
const original = persist([observed, response]);
const retain = (sid) =>
  indexes.rememberTracks({ sid, version: "v1" }, new Uint8Array());
retain("A");
indexes.keepSeries("A", original);
for (let i = 1; i < 10; i++) {
  retain(String(i));
  indexes.keepSeries(String(i), []);
}
indexes.keepSeries("replacement", []); // restore path loads rows before tracks
retain("replacement");
assert(!indexes.scouting.has("A"));
const saved = indexes.evidenceIndex.get("A");
assert(saved, "restore-order eviction dropped the series");
const back = JSON.parse(new TextDecoder().decode(saved.raw));
assert.deepEqual(
  back.map((r) => r.contribution),
  persist(original.map((r) => r.contribution)),
);
const projection = (a) =>
  persist(unpack(persist(pages(analyze(a, [], {}, true)))));
assert.deepEqual(projection(back), projection(original));
const earlier = [
  { sid: "before", contribution: { history: { end: "1969-12-31T23:59:59Z" } } },
  { sid: "epoch", contribution: { history: { end: "1970-01-01T00:00:00Z" } } },
  { sid: "missing", contribution: { seriesEnd: 123 } },
];
lib.exports.bindOutcomes(earlier);
assert.deepEqual(
  earlier.map((r) => r.contribution.seriesEnd),
  [-1000, 0, undefined],
);
console.log(
  "PASS compact restoration, response witnesses and signed historical cutoffs",
);

const { snapshot, retrieval, bindOutcomes } = lib.exports;
function epochSeries(sid, prefix, end) {
  const r = sample(1, true, sid);
  const h = snapshot(r, [], -1);
  h.end = end;
  h.otherValue = 2500;
  h.prefix = { index: 1, eventId: sid + "1", time: prefix, alive: 1 };
  r.opponent = "opponent";
  r.contribution.history = h;
  return r;
}
const q = epochSeries("Q", "1970-01-02T00:00:00Z", "1970-01-02T01:00:00Z");
const atZero = epochSeries("Z", "1969-12-31T23:00:00Z", "1970-01-01T00:00:00Z");
const pre = epochSeries("P", "1969-12-29T23:00:00Z", "1969-12-31T23:59:59Z");
const same = epochSeries("S", "1970-01-01T23:00:00Z", "1970-01-02T00:00:00Z");
const timelineRows = [q, atZero, pre, same];
bindOutcomes(timelineRows);
assert.deepEqual(
  retrieval(timelineRows)(q)
    .map((m) => m.sid)
    .sort(),
  ["P", "Z"],
);
const overview = series.overview;
assert.deepEqual(
  [
    overview.n,
    overview.series,
    overview.wins.w,
    overview.wins.n,
    overview.wins.value,
    overview.wins.excluded,
  ],
  [2, 1, 1, 2, 0.5, 0],
);
assert.deepEqual(
  [overview.advantage.value, overview.advantage.excluded],
  [null, 2],
);
assert.equal(overview.operator.value, null);
console.log(
  "PASS signed historical retrieval, overview denominators and exclusions",
);
