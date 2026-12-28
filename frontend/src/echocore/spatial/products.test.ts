import { expect, test } from "vitest";
import { product, panels } from "./products";
import { hull } from "./Movement";
import { routes, initialFilter as q, formation } from "./analysis";
import { reconcile, relative, snap, label } from "./Interval";
import { surface } from "./plane";
import {
  buildTrack,
  metrics,
  type Metric,
  type Track,
} from "../../device-tactics";
import type { Tick } from "../replay";
import type { Point } from "../../spatial";

const scene = surface("fixture", undefined, false, []);
function history(i = 0, mapId = "A"): Track {
  return {
    sid: "series-" + i,
    mapId,
    team: "red",
    round: 1,
    pid: "a",
    agent: "Agent",
    duration: 15e8,
    valid: true,
    buy: null,
    plant: 15e8,
    side: "attacker",
    events: [0, 1, 2].map((j) => ({
      time: "",
      eventId: "e" + j,
      index: j,
      t: j * 5e8,
      state: 2,
      from: 0,
      until: 15e8,
      xy: [(j - 1) * 200, 0],
      kill: true,
      death: true,
      damage: true,
      ability: "Flash",
      plant: true,
    })),
  };
}
test("independent full membership, order, denominators and exclusion for each core population", () => {
  for (const n of [1, 3, 5, 11]) {
    const raw = Array.from({ length: n }, (_, i) => [
      history(i),
      history(i, "B"),
    ]).flat();
    const expected = raw
      .flatMap((r) =>
        [0, 1, 2].map((j) =>
          JSON.stringify([r.sid, r.mapId, 1, "a", "e" + j, j]),
        ),
      )
      .sort();
    for (const order of [
      raw,
      [...raw].reverse(),
      [...raw].sort(
        (a, b) => ((+a.sid.slice(7) * 7) % 13) - ((+b.sid.slice(7) * 7) % 13),
      ),
    ]) {
      for (const batch of [1, 3, 5]) {
        const staged = new Map<string, Track>();
        const apply = (slice: Track[]) =>
          slice.forEach((r) =>
            staged.set(JSON.stringify([r.sid, r.mapId, r.round, r.pid]), r),
          );
        for (let i = 0; i < order.length; i += batch) {
          const part = order.slice(i, i + batch);
          if (!i) {
            apply(part);
            staged.clear();
          }
          apply(part);
          apply(part);
        }
        for (const metric of Object.keys(metrics) as Metric[]) {
          const result = product([...staged.values()], { ...q, metric }, scene);
          expect(result.anchors.map((a) => a.id)).toEqual(expected);
          expect(result.summary.rounds).toBe(n * 2);
          expect(result.summary.series).toBe(n);
          expect(result.total).toBe(n * (metric === "exposure" ? 3 : 6));
          expect(result.anchors.every((a) => a.weight === 1 / (6 * n))).toBe(
            true,
          );
          expect([...result.cells.keys()]).toEqual(["-200,0", "0,0", "200,0"]);
        }
      }
    }
  }
});
test("range resamples with earlier midpoint ties, independent denominators, exact life and full retrieval", () => {
  const r = history();
  const two = product([r], { ...q, metric: "deaths", range: [1, 2] }, scene);
  expect(two.anchors.map((a) => [a.eventId, a.weight])).toEqual([
    ["e1", 0.5],
    ["e2", 0.5],
  ]);
  const one = product([r], { ...q, metric: "deaths", range: [1, 1] }, scene);
  const pair = panels([two, one], 200, 3, "Linear");
  expect(pair.map((p) => p.peak)).toEqual([1, 1]);
  expect(pair.map((p) => p.prepared.peak)).toEqual([0.5, 1]);
  expect(
    product([r], { ...q, step: 1000, range: [0, 2] }, scene).anchors.map(
      (a) => a.index,
    ),
  ).toEqual([1]);
  r.events[0].t = 1e8;
  r.events[1].t = 4e8;
  expect(product([r], q, scene).anchors[0].index).toBe(0);
  r.events[0].state = 1;
  expect(product([r], { ...q, layer: "exact" }, scene).anchors[0].index).toBe(
    1,
  );
  expect(
    product([r], { ...q, phase: "Pre-plant", side: "defender" }, scene).summary
      .rounds,
  ).toBe(0);
  r.events[1].t = r.events[0].t;
  expect(product([r], q, scene).summary.conflicts).toBe(1);
  const long = history();
  long.events = Array.from({ length: 4097 }, (_, index) => ({
    ...r.events[2],
    t: index * 1000,
    index,
    xy: [index * 200, 0],
  }));
  const all = product(
    [long],
    { ...q, metric: "deaths" },
    surface("", undefined, false, [[1e6, 0]]),
  );
  expect(all.cells.size).toBe(4097);
  expect(panels([all], 200, 3, "Log")[0].prepared.eligible).toHaveLength(4097);
});
function sample(t: number, i: number, state = 2): Tick {
  return {
    index: i,
    tickNs: String(t * 1e6),
    session: "s",
    ordinal: 0,
    sequence: i,
    order: "Verified",
    paused: false,
    lifeSupport: { a: [state, i] },
    samples: { a: { position: [[i, 0], 0, "Exact", 0, 0] } },
    action: {},
  } as unknown as Tick;
}
test("same-cell links, interruption and excluded-point boundaries", () => {
  const ticks = [0, 3000, 6001, 6300, 6500, 6900, 7000, 7100].map((v, i) =>
    sample(v, i, i === 3 ? 1 : i === 5 ? -1 : 2),
  );
  const links = (exact: boolean) =>
    routes(ticks, ["a"], [0, 7], exact).links.map(([a, b]) => [a.i, b.i]);
  expect(links(false)).toEqual([
    [0, 1],
    [2, 3],
    [3, 4],
    [6, 7],
  ]);
  expect(links(true)).toEqual([
    [0, 1],
    [6, 7],
  ]);
  ticks[1].full = true;
  ticks[7].samples!.a.floor = ["upper", 0, "Exact", 0, 0];
  expect(links(true)).toEqual([]);
  ticks[3].samples = {};
  expect(links(false)).toEqual([]);
  ticks[1].tickNs = ticks[0].tickNs;
  expect(routes(ticks, ["a"], [0, 1], false).points).toEqual([]);
});
test("one frame only with independent simultaneous support and closed range", () => {
  const marks = (
    [
      [0, 0],
      [3, 4],
      [5, 0],
      [3, 1],
    ] as Point[]
  ).map((xy, j) => ({
    id: String(j),
    pid: String(j),
    xy,
    i: j === 3 ? 1 : 0,
    state: 2,
    cell: "",
  }));
  expect(hull(marks)).toHaveLength(3);
  expect(formation(marks.slice(0, 2), 0).mean).toBe(5);
  expect(formation(marks, 1).mean).toBeNull();
  expect(hull(marks.map((m, i) => ({ ...m, xy: [i, i] })))).toEqual([]);
  const valid = [15, 30, 65];
  expect(snap(valid, 47.5)).toBe(30);
  expect(reconcile(valid, [30, 30, 65])).toEqual([30, 30, 30]);
  expect(reconcile(valid, [31, 44, 31])).toEqual([15, 65, 30]);
  expect(reconcile([], [15, 30, 15])).toBeUndefined();
  expect(valid.map((t) => label(t * 1e9))).toEqual(["0:15", "0:30", "1:05"]);
  expect(relative([sample(1, 1)])).toEqual([]);
});
test("explicit life horizon, event roles, dead segments and unknown actions", () => {
  const frames = [0, 1, 3, 3.001, 4, 5, 6, 7, 8, 9].map((t, i) => ({
    type:
      i === 0
        ? "round-ended-freezetime"
        : i === 9
          ? "team-won-round"
          : i === 4
            ? "player-killed-player"
            : "observation",
    role: i === 4 ? "Elimination" : i === 5 ? "Cast" : i === 7 ? "Damage" : "",
    tickNs: String(Math.round(t * 1e9)),
    sequence: i,
    action: { actor: i === 4 ? "b" : "a", target: "a", damage: 0 },
    lanes: {
      a: {
        ...([0, 8].includes(i) ? { alive: [true, 0, "Exact"] } : {}),
        position: [[i, 0], 0, "Exact"],
      },
      b: { position: [[100, 0], 0, "Exact"] },
    },
  }));
  const rows = buildTrack(
    {
      mapId: "game",
      participants: [
        { id: "a", teamId: "red" },
        { id: "b", teamId: "blue" },
      ],
    },
    1,
    frames,
  ).map((r) => ({ ...r, sid: "s" }));
  expect(rows[0].events.slice(0, 5).map((p) => p.state)).toEqual([
    2, 1, 1, 0, -1,
  ]);
  expect(rows[0].events.slice(5, 8).every((p) => p.state <= 0)).toBe(true);
  for (const [metric, x] of [
    ["deaths", 4],
    ["kills", 100],
    ["casts", 5],
  ] as const)
    expect(
      product(rows, { ...q, metric }, scene).anchors.map((a) => a.xy[0]),
    ).toEqual([x]);
  expect(product(rows, { ...q, metric: "damage" }, scene).total).toBe(0);
});
