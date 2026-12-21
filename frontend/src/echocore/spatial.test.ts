import { expect, test } from "vitest";
import { aggregate, summarize, type Track } from "../device-tactics";
import {
  initialFilter as q,
  routes,
  formation,
  additional,
} from "./spatial/analysis";
import {
  bound,
  zoom,
  forward,
  inverse,
  indexCells,
  atlasInverse,
} from "./spatial/projection";
import { project, type Atlas } from "../heat-plane";
import type { Tick } from "./replay";
import type { Page, ReplayRead } from "./replay/model";

function track(i: number): Track {
  const events = Array.from({ length: 4 }, (_, j) => ({
    xy: [i <= 4 && (j === 0 || (j === 2 && i < 4)) ? 0 : 200, 0] as [
      number,
      number,
    ],
    state: 2,
    index: j,
    time: String(j),
    t: j * 5e8,
    from: 0,
    until: 2e9,
  }));
  return {
    events,
    sid: i <= 5 ? "s" : "r",
    mapId: "m",
    round: ((i - 1) % 5) + 1,
    pid: "a",
    agent: "A",
    team: "red",
    side: "attacker",
    duration: 2e9,
    buy: null,
    plant: 2e9,
    valid: true,
  };
}
test("seven confirmed entries across four of ten comparable rounds", () => {
  const rows = Array.from({ length: 10 }, (_, i) => track(i + 1));
  for (const r of rows)
    for (const p of r.events) if (p.xy?.[0] === 0) p.entryCellSize = 200;
  const a = summarize(rows, q)(0, 1);
  expect(a.cells[1]).toMatchObject({
    entries: 7,
    count: 7,
    seconds: 3.5,
    share: 7 / 40,
    presence: { hits: 4, total: 10, percent: 40 },
  });
  expect(a.moments).toHaveLength(7);
  const duplicates = rows.map((v) => ({ ...v, pid: "b" }));
  expect(
    summarize([...rows, ...duplicates], q)(0).cells[1].presence?.hits,
  ).toBe(4);
  rows.forEach((r) => (r.events[3].state = 0));
  const b = summarize(rows, q)(0, 1);
  expect(b.cells[1]).toMatchObject({
    entries: 7,
    count: 7,
    seconds: 3.5,
    presence: null,
  });
  expect(b.moments).toHaveLength(7);
});
test("confirmed absence, comparison denominators, page links and censored time", () => {
  const a = track(1),
    b = { ...track(5), team: "blue", pid: "b" };
  const pair = aggregate([a, b], { ...q, team: "red", compare: "blue" }, ["s"])(
    0,
    [1, 0, 0],
  );
  expect(pair.groups[0].cells[0].entries).toBeUndefined();
  expect(pair.groups.map((g) => g.cells[0].share)).toEqual([0.5, 1]);
  expect(pair.groups[1].observable).toBe(1);
  expect(pair.groups[1].moments?.[0].pid).toBe("b");
  const window = summarize([a], { ...q, range: [1, 3] })(0);
  expect(window.observed).toBe(1);
  expect(window.cells.map((c) => c.index)).toEqual([2, 1]);
  expect(() => summarize([a], { ...q, range: [2, 1] })).toThrow();
  expect(
    summarize([a], { ...q, range: [1, 1], metric: "observations" })(0).count,
  ).toEqual(1);
});
test("camera inverse, negative cells, edges, approximate and halo rejection", () => {
  const atlas = {
    xMultiplier: 0.001,
    yMultiplier: -0.001,
    xScalarToAdd: 0.5,
    yScalarToAdd: 0.5,
  } as Atlas;
  expect(
    atlasInverse(atlas, project(atlas, -500, 500) as [number, number]),
  ).toEqual([-500, 500]);
  const pick = indexCells([
    { x: -200, y: 0, l: 400, t: 500, w: 100, h: 100, s: 1, kind: 0 },
  ]);
  for (const z of [1, 1.5, 4, 8]) {
    const v = bound({ z, x: 36, y: -91 });
    for (const p of [
      [0, 0],
      [1000, 1000],
      [500, 500],
      [402, 518],
    ] as [number, number][]) {
      const a = inverse(v, forward(v, p));
      expect(Math.hypot(p[0] - a[0], p[1] - a[1])).toBeLessThan(1e-8);
    }
    expect(pick(v, forward(v, [400, 600]))).toBe(0);
    expect(pick(v, forward(v, [499, 500]))).toBe(-1);
    expect(pick(v, forward(v, [501, 550]))).toBe(-1);
    expect(zoom(v, 0.01)).toEqual({ z: 1, x: 0, y: 0 });
  }
});
function tick(i: number, x: number, state = 2): Tick {
  return {
    sequence: i,
    ordinal: 0,
    session: "s",
    index: i,
    tickNs: String(i * 1e8),
    action: {},
    paused: false,
    order: "Verified",
    lifeSupport: { a: [state, i], b: [2, i] },
    samples: {
      a: { position: [[x, 4], 0, "Exact", 0, 0] },
      b: { position: [[x + 3, 0], 0, "Exact", 0, 0] },
    },
  } as unknown as Tick;
}
test("route endpoints stop at interruptions, death, revival and clock conflicts", () => {
  const t = [
    tick(0, 0),
    tick(1, 202),
    tick(2, 401, -1),
    tick(3, 680),
    { ...tick(4, 900), break: "Sequence gap" },
    tick(5, 0, 1),
    tick(6, 1),
    { ...tick(7, 888), tickNs: "9000000000" },
  ];
  const r = routes(t, ["a"], [0, 7], false);
  expect(r.total).toBe(2);
  expect(r.sorted[0][1][0].ms).toBe(100);
  expect(formation(routes(t, ["a", "b"], [0, 6], true).points, 3).mean).toBe(5);
  expect(formation(r.points, 2).mean).toBeNull();
});
test("multi-round projection fails closed on mismatched selections and abort", async () => {
  const p = {
    matchId: "s",
    mapId: "m",
    roundId: 1,
    scopeId: "r",
    participants: [],
    total: 1,
  } as unknown as Page;
  const read = (async () => ({ ...p, roundId: 3 })) as ReplayRead;
  await expect(
    additional(p, [2], "/?a", read, new AbortController().signal),
  ).rejects.toThrow();
  await expect(
    additional(p, [2], "/?a", read, AbortSignal.abort()),
  ).rejects.toThrow();
});

test("full-map transition counts deduplicate supporting rounds and split at lost life", () => {
  const compare = (rows: Track[]) =>
    aggregate(rows, { ...q, transitions: ["a"] }, ["s"], {
      sid: "s",
      mapId: "m",
    })(0).history!;
  const a = track(1),
    b = track(2);
  const h = compare([a, b, track(7)]);
  expect(h.count).toBe(6);
  expect(h.items[0]).toMatchObject({ rounds: 2, count: 4 });
  expect(h.items[0].examples.map((v) => v.round)).toEqual([1, 2]);
  a.events[1].state = -1;
  a.events[3].from = a.events[3].t;
  b.valid = false;
  expect(compare([a, b]).count).toBe(0);
});

test("tilted surface fits its depth and picks source cells across resizes and zoom", () => {
  const pick = indexCells([
    { l: 400, t: 500, w: 100, h: 100, x: 1, y: 1, s: 1, kind: 0 },
  ]);
  for (const z of [1, 1.7, 8]) {
    const view = bound({ z, x: 52, y: -33 });
    for (const size of [320, 633, 1024, 1440]) {
      const [x, y] = forward(view, [437, 560], true);
      const px = size / 1000;
      const [a, b] = inverse(view, [(x * px) / px, (y * px) / px], true);
      expect(Math.hypot(a - 437, b - 560) * px).toBeLessThan(1);
      expect(pick(view, [x, y], true)).toBe(0);
      expect(pick(view, forward(view, [550, 540], true), true)).toBe(-1);
    }
  }
  for (const x of [0, 1000])
    for (const y of [0, 1000]) {
      const [a, b] = forward({ z: 1, x: 0, y: 0 }, [x, y], true);
      expect(Math.min(a, b, 1000 - a, 1000 - b - 54)).toBeGreaterThan(25);
    }
});

test("projected artwork fit includes extrusion and preserves inverse after pan and zoom", async () => {
  const p = await import("./spatial/projection");
  for (const [l, t, r, b] of [
    [160, 230, 835, 680],
    [270, 80, 710, 840],
  ]) {
    const base = p.reliefFit(l, t, r, b);
    expect(base.z).toBeGreaterThan(1);
    const scene = p.compose({ x: 36, y: -42, z: 1.8 }, base);
    for (const point of [
      [l, t],
      [r, b + p.depth],
    ]) {
      const [x, y] = p.forward(base, [point[0], point[1]]);
      expect(
        Math.max(Math.abs(x - 500), Math.abs(y - 500)),
      ).toBeLessThanOrEqual(456);
    }
    const xy = p.inverse(scene, p.forward(scene, [283, 751], true), true);
    expect(xy[0]).toBeCloseTo(283);
    expect(xy[1]).toBeCloseTo(751);
  }
});
