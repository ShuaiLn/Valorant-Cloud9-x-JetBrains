import { expect, test } from "vitest";
import {
  align,
  nextInput,
  sampleSize,
  eligibleMap,
  forRoute,
  resolve,
  type Query,
  type Game,
  type Series,
} from "./device-scope";
import {
  buildTrack,
  origin,
  summarize,
  aggregate,
  type HeatFilter,
} from "./device-tactics";
import { emptyQuality, measure, finish } from "./device-quality";
import { calibration, project } from "./Heatmap";
import type { Entry } from "./Explorer";

const people = Array.from({ length: 10 }, (_, i) => ({
  id: String(i),
  name: "P" + i,
  team: i < 5 ? "A" : "B",
  teamId: i < 5 ? "a" : "b",
  agent: i === 0 ? "Agent 1" : "Other",
}));
const map: Game = {
  name: "haven",
  mapId: "map",
  participants: people,
  rounds: [1],
  sides: { a: "attacker", b: "defender" },
  patch: "13.04",
  score: "",
  winner: "a",
};
const series: Series = {
  id: "first",
  maps: [map],
  date: "2026-01-01T10:00:00Z",
  teams: "A B",
  event: "event",
  size: 1,
};
const directory = {
  series: [series, { ...series, id: "second", date: "2025-12-12T10:00:00Z" }],
  usage: 0,
  total: 2,
};
const request: Query = {
  teams: ["device:a", "device:b"],
  n: 1,
  modules: ["Results", "Heatmaps"],
  mode: "Latest Complete",
  shared: false,
  custom: [],
};
const presets = { Results: ["results"], Heatmaps: ["positions"] };
test("exact provider alignment requires both rosters and ordered maps", () => {
  const r = {
    start: series.date,
    mapNames: ["Haven"],
    names: ["B", "A"],
    rosters: [
      people.slice(5).map((p) => p.name),
      people.slice(0, 5).map((p) => p.name),
    ],
  } as Entry;
  expect(align(series, r)).toEqual(["b", "a"]);
  expect(align(series, { ...r, rosters: undefined })).toBeUndefined();
  expect(align(series, { ...r, mapNames: ["Other"] })).toBeUndefined();
  expect(
    align(series, { ...r, start: "2026-01-01T09:59:59Z" }),
  ).toBeUndefined();
});
test("module eligibility, shared intersections and latest actual use distinct samples", () => {
  const games = (value: string) => [
    {
      ...map,
      quality: {
        ...emptyQuality(),
        features: { results: "Available", positions: value },
      },
    },
  ];
  const reports = new Map([
    ["first", games("Partial")],
    ["second", games("Available")],
  ]);
  const scope = resolve(directory, request, presets, reports);
  expect(scope.samples.map((a) => a.sid)).toEqual([
    "first",
    "second",
    "first",
    "second",
  ]);
  expect(
    forRoute(scope.samples, "tactical/heatmaps").every(
      (a) => a.sid === "second",
    ),
  ).toBe(true);
  expect(forRoute(scope.samples, "economy", ["Economy"])).toHaveLength(0);
  expect(
    resolve(
      directory,
      { ...request, shared: true },
      presets,
      reports,
    ).samples.every((a) => a.sid === "second"),
  ).toBe(true);
  expect(
    resolve(
      directory,
      { ...request, mode: "Latest Actual" },
      presets,
      reports,
    ).samples.every((a) => a.sid === "first"),
  ).toBe(true);
  expect(
    resolve(
      directory,
      { ...request, exact: "first", shared: true },
      presets,
      reports,
    ).samples,
  ).toHaveLength(0);
  expect(resolve(directory, request, presets, new Map()).unverified).toBe(2);
});
test("an agent and a player must occur on the same historical roster row", () => {
  expect(
    eligibleMap(map, "a", { ...request, agent: "Agent 1", player: "P1" }, {}),
  ).toBe(false);
  expect(
    eligibleMap(
      map,
      "a",
      { ...request, agent: "agent 1", player: "P0", side: "attack" },
      {},
    ),
  ).toBe(true);
  expect(eligibleMap(map, "b", { ...request, player: "P0" }, {})).toBe(false);
});
test("an explicit history preserves the opponent default and separate scouting counts", () => {
  const q = {
    ...request,
    modules: ["Results"],
    chosen: { "device:a": ["first", "second"] },
  };
  const { samples } = resolve(directory, q, presets, new Map());
  expect(samples.map((a) => a.team)).toEqual(["a", "a", "b"]);
  expect([sampleSize(q, "a"), sampleSize(q, "b")]).toEqual([2, 1]);
});
test("batch resume skips completed and evicted series and prefers the encrypted input", () => {
  const entries = Array.from({ length: 12 }, (_, i) => ({
    sid: String(i),
    team: "a",
    mapId: "map",
    module: "Results",
    pending: false,
  }));
  const done = new Map<string, Game[]>(
    entries.slice(0, 10).map((a) => [a.sid, [map]]),
  );
  expect(nextInput(entries, done, "11", true)).toBeUndefined();
  expect(nextInput(entries, done, "11", false)).toBe("11");
  done.set("11", [map]);
  expect(nextInput(entries, done, "11", false)).toBe("10");
  done.set("10", [map]);
  expect(nextInput(entries, done, undefined, false)).toBeUndefined();
});
const row = (
  ms: number,
  x: number,
  alive: boolean | null = true,
  type = "tick",
) => ({
  type,
  tickNs: String(ms * 1e6),
  time: String(ms),
  action: {},
  lanes: {
    "0": {
      position: [[x, 200], 0, "Exact"],
      alive: alive === null ? null : [alive, 0, "Exact"],
      side: ["attacker", 0, "Exact"],
    },
  },
});
const start = row(0, -0.25, true, "round-ended-freezetime"),
  end = row(2200, 900, false, "team-won-round");
const q = { team: "a", pid: "0", layer: "living" } as HeatFilter;
test("half-open source cells retain sub-unit precision and exclude dead and unknown states", () => {
  expect([-200.01, -200, -0.01, 0, 199.99, 200].map(origin)).toEqual([
    -400, -200, -200, 0, 0, 200,
  ]);
  const tracks = buildTrack(map, 1, [
    start,
    row(500, 200),
    row(630, 400, false),
    row(1500, -300, null),
    end,
  ]);
  const r = summarize(tracks, q)(0);
  expect(r.samples[0].x).toBe(-0.25);
  expect(r.observed).toBeCloseTo(0.63);
  expect(r.unknown).toBe(1);
  expect(r.cells.map((c) => c.x)).toEqual([-200, 200]);
  expect(r.cells.reduce((a, c) => a + c.share, 0)).toBeCloseTo(1);
  expect(summarize(tracks, { ...q, layer: "observations" })(0).count).toBe(4);
});
test("coincident conflicts and broken boundaries receive no density", () => {
  const tracks = buildTrack(map, 1, [start, row(0, 5), row(1000, 200), end]);
  expect(summarize(tracks, q)(0).count).toBe(1);
  expect(
    summarize(
      buildTrack(map, 1, [
        start,
        { ...row(250, 90), break: "Sequence gap" },
        end,
      ]),
      q,
    )(0).count,
  ).toBe(0);
});
test("comparisons share scales and keep their own denominators", () => {
  const r = buildTrack(map, 1, [start, row(500, 400), end])[0];
  const g = aggregate(
    [r, { ...r, team: "b", events: r.events.slice(0, 1) }],
    { ...q, compare: "b" },
    ["one"],
  )(0).groups;
  expect(g.map((x) => x.observed)).toEqual([1, 0.5]);
  expect(g.map((x) => x.cells[0].share)).toEqual([0.5, 1]);
});
test("presence counters do not turn absent fields into zero-valued observations", () => {
  const m = { ...map };
  measure(m, {
    mapId: "map",
    roundId: 1,
    bounds: null,
    frames: [{ event: start, detail: {} }],
  });
  finish(m, []);
  expect(m.quality?.fields.Position).toBe(1);
  expect(m.quality?.expected).toBe(10);
  expect(m.quality?.features.positions).toBe("Missing");
  expect(m.quality?.features.kills).toBe("Unverified");
});
test("catalog orientation does not authorize an unmatched historical plane", () => {
  const a = {
    uuid: "map",
    displayName: "test",
    displayIcon: "",
    mapUrl: "test",
    xMultiplier: 0.01,
    yMultiplier: -0.01,
    xScalarToAdd: 0.5,
    yScalarToAdd: 0.5,
    callouts: [{ location: { x: 0, y: 0 } }],
  };
  expect(project(a, 10, 20)).toEqual([0.7, 0.4]);
  expect(project(a, 100, 20)).toBeUndefined();
  const b = {
    uuid: "map",
    version: "13.04.1",
    patch: "13.04",
    units: true,
    floor: "f",
    controls: [
      [0, 0, 0.5, 0.5],
      [10, 0, 0.5, 0.4],
      [0, 10, 0.6, 0.5],
    ],
    holdouts: [[10, 10, 0.6, 0.4]],
  } as Parameters<typeof calibration>[3];
  expect(calibration(a, "13.04.1", "13.04", b)).toBe("Verified");
  expect(calibration(a, "13.04.1", "13.03", b)).toBe("Provisional");
  expect(calibration(a, "13.04.1", "13.04")).toBe("Provisional");
  expect(calibration(undefined, "", "")).toBe("Unavailable");
});
