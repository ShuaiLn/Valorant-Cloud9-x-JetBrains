import { expect, test } from "vitest";
import {
  aggregate,
  buildTrack,
  summarize,
  windowCells,
  type HeatFilter,
} from "./device-tactics";
import {
  fits,
  gaussian,
  intensity,
  layout,
  raster,
  referenceFor,
  type Registration,
} from "./heat-plane";
import type { Game } from "./device-scope";

test("diagnostic replay pages preserve gaps and conflicting ticks", () => {
  const page = windowCells(
    [
      {
        ms: 0,
        players: [
          ["a", [-0.5, 3]],
          ["b", [100, 100]],
        ],
      },
      {
        ms: 0,
        players: [
          ["a", [-0.5, 3]],
          ["b", [101, 100]],
        ],
      },
      { ms: 10_000, players: [["a", [203, 401]]] },
    ],
    100,
  );
  expect(page.total).toBe(2);
  expect(page.conflicts).toBe(1);
  expect(page.cells.map((c) => c.x)).toEqual([-100, 200]);
});

const map = {
  name: "Museum",
  mapId: "m",
  patch: "1.07",
  quality: { patchVerified: true },
  participants: [
    { id: "a", name: "One", teamId: "left", team: "L", agent: "A" },
    { id: "b", name: "Two", teamId: "right", team: "R", agent: "B" },
  ],
} as Game;
function frame(
  t: number,
  x: number | null,
  alive: boolean | null = null,
  hp?: number,
  type = "point",
) {
  return {
    type,
    time: String(t),
    tickNs: String(t * 1e6),
    session: 1,
    action: {},
    lanes: {
      a: {
        alive: alive === null ? null : [alive, 0, "Exact"],
        position: x === null ? null : [[x, 20], 0, "Exact"],
        currentHealth: hp == null ? null : [hp, 0, "Exact"],
        side: ["attacker", 0, "Exact"],
      },
      b: { position: [[999, 101], 0, "Exact"], side: ["defender", 0, "Exact"] },
    },
  };
}
const start = frame(0, -1, true, 100, "round-ended-freezetime");
test("a same-time health invalidation cannot earn the rest of a window", () => {
  const tracks = buildTrack(map, 1, [start, frame(0, -1, null, 0), end]);
  expect(summarize(tracks, q)(0).observed).toBe(0);
  expect(summarize(tracks, { ...q, metric: "observations" })(0).count).toBe(1);
});
const end = frame(5000, 99, null, undefined, "team-won-round");
const q = { team: "left", layer: "living", metric: "exposure" } as HeatFilter;
test("fresh health, true flags and unknowns stay distinct, with no time credited before recovery", () => {
  const rows = buildTrack(map, 1, [
    start,
    frame(600, 1, null, 0),
    frame(700, 2),
    frame(1350, 201, null, 55),
    frame(1999, 203),
    frame(4500, 1),
    end,
  ]);
  const result = summarize(rows, q)(0);
  expect(result.samples.map((p) => p.index)).toEqual([0, 3, 4]);
  expect(result.samples[2].source).toBe(3);
  expect(result.observed).toBeCloseTo(0.5 + 0.15 + 0.5);
  expect(result.reconstructed).toBe(2);
  expect(result.gapsShown.map((g) => [g.startMs, g.endMs, g.empty])).toEqual([
    [500, 1000, 1],
    [2000, 5000, 6],
  ]);
  expect(summarize(rows, { ...q, layer: "exact" })(0).observed).toBe(0.5);
  const raw = summarize(rows, { ...q, metric: "observations" })(0);
  expect([raw.count, raw.observed]).toEqual([6, 0]);
  expect(summarize(rows, { ...q, metric: "visits" })(0).count).toBe(2);
});
test("positive health cannot resurrect, null and full updates invalidate, and old positions are never used", () => {
  const rows = buildTrack(map, 1, [
    start,
    frame(125, 5, false),
    frame(180, 15, null, 70),
    frame(625, 22, true),
    { ...frame(670, 3), lifeBreaks: ["a"] },
    frame(800, 11),
    frame(1010, 13, null, 80),
    { ...frame(1030, 500), full: true },
    frame(1400, null, true),
    frame(4600, 9),
    end,
  ]);
  expect(summarize(rows, q)(0).samples.map((s) => s.index)).toEqual([0, 3, 6]);
  expect(summarize(rows, q)(0).observed).toBeCloseTo(0.125 + 0.045 + 0.02);
});
test("coincident damage, kill, death and cast locations come from the named event", () => {
  const action = { actor: "a", target: "b", damage: 25, ability: "Fog" };
  const rows = buildTrack(map, 1, [
    start,
    { ...frame(300, 301), role: "Damage", action },
    {
      ...frame(300, 301, null, undefined, "player-killed-player"),
      role: "Elimination",
      action,
    },
    { ...frame(300, 301), role: "Cast", action },
    { ...frame(400, null), role: "Cast", action },
    end,
  ]);
  for (const [metric, index] of [
    ["kills", 2],
    ["damage", 1],
    ["casts", 3],
  ] as const) {
    const r = summarize(rows, { ...q, metric })(0);
    expect([r.count, r.cells[0].index, r.cells[0].x, r.observed]).toEqual([
      1,
      index,
      200,
      0,
    ]);
    expect(r.eligibleActions).toBe(metric === "casts" ? 2 : 1);
  }
  const death = summarize(rows, { ...q, team: "right", metric: "deaths" })(0);
  expect(death.cells[0].x).toBe(800);
  expect(death.samples[0].state).toBe("Dead");
});
test("buy and plant partition the clock even when the boundary is inside a bin", () => {
  const rows = buildTrack(map, 1, [
    frame(-210, 10, true, 100, "round-started-freezetime"),
    start,
    {
      ...frame(250, 402, true, 90, "player-completed-plantBomb"),
      action: { actor: "a" },
    },
    end,
  ]);
  const g = summarize(rows, q)(0);
  expect([g.requested, g.count, g.observed]).toEqual([5, 2, 0.75]);
  expect(summarize(rows, { ...q, phase: "Pre-plant" })(0).observed).toBe(0.25);
  expect(
    summarize(rows, { ...q, phase: "Buy", includeBuy: true })(0).observed,
  ).toBe(0.21);
  expect(summarize(rows, { ...q, includeBuy: true })(0).requested).toBe(5.21);
  expect(summarize(rows, { ...q, metric: "plants" })(0).samples[0].index).toBe(
    2,
  );
  expect(
    summarize(rows, { ...q, metric: "occupancy", cell: 100 })(0).cells[0].share,
  ).toBe(0.5);
});
test("an independent map comparison never contaminates the primary player sample", () => {
  const first = buildTrack(map, 1, [start, end])[0];
  const other = {
    ...first,
    sid: "other",
    mapId: "m2",
    round: 2,
    pid: "y",
    agent: "C",
    side: "defender",
  };
  const groups = aggregate(
    [first, other],
    {
      ...q,
      compare: "left",
      side: "attacker",
      against: {
        focus: other,
        side: "defender",
        pid: "y",
        agent: "C",
        phase: "",
        round: 2,
      },
    },
    ["", "other"],
    first,
  )(0).groups;
  expect(groups.map((g) => g.samples.map((s) => s.pid))).toEqual([
    ["a"],
    ["y"],
  ]);
  expect(groups.map((g) => g.observed)).toEqual([0.5, 0.5]);
});
test("binned Gaussian adds neighboring mass only in display space and truncates the kernel", () => {
  const box = { l: 450, t: 450, w: 100, h: 100, x: 0, y: 0, s: 0.5, kind: 0 };
  const field = gaussian([box, { ...box, l: 650 }], 2);
  const at = (fraction: number) =>
    (raster * raster) / 2 + Math.floor(fraction * raster);
  expect(field.pixels[at(0.6)]).toBeGreaterThan(0);
  expect(field.pixels[at(0.6)]).toBeLessThan(field.pixels[at(0.5)]);
  expect(field.pixels[at(0.25)]).toBe(0);
  expect(gaussian([box], 3).pixels[at(0.25)]).toBeGreaterThan(0);
  expect(box.s).toBe(0.5);
  expect(intensity(0.01, 1, "Logarithmic")).toBeGreaterThan(
    intensity(0.01, 1, "Linear"),
  );
});
test("registration requires matching source, confirmed patch, landmarks, signed axes and in-bounds cells", () => {
  const uuid = "00000000-0000-0000-0000-000000000000";
  const a = {
    uuid,
    displayName: "Museum",
    displayIcon:
      "https://media.valorant-api.com/maps/" + uuid + "/displayicon.png",
    mapUrl: "test",
    xMultiplier: 0.001,
    yMultiplier: -0.001,
    xScalarToAdd: 0.5,
    yScalarToAdd: 0.5,
    callouts: [{ location: { x: 0, y: 0 } }],
  };
  const catalog = { version: "1.07.1", maps: [a], roles: {} };
  const proof: Registration = {
    name: "Museum",
    version: catalog.version,
    uuid,
    patch: map.patch,
    source: "GRID Starter",
    revision: "af2355877299e99b27e247951415e6fb5a40fc82",
    evidence: "fixture",
    sha256: "1".repeat(64),
    floor: "test",
    units: true,
    controls: [
      [0, 0, 0.5, 0.5],
      [100, 0, 0.5, 0.4],
      [0, 100, 0.6, 0.5],
    ],
    holdouts: [[100, 100, 0.6, 0.4]],
  };
  const confirmed = { ...map, source: proof.source, revision: proof.revision };
  expect(referenceFor(confirmed, catalog, [proof]).basis).toBe(proof);
  for (const bad of [
    { floor: "" },
    { holdouts: [] },
    { revision: "other" },
    { holdouts: [[100, 100, 0.6, 0.5]] as Registration["holdouts"] },
  ])
    expect(
      referenceFor(confirmed, catalog, [{ ...proof, ...bad }]).basis,
    ).toBeUndefined();
  expect(referenceFor(map, catalog).basis).toBeUndefined();
  const cells = { density: [[0, 0, 0.3, 0]], landmarks: [] };
  expect(layout(cells, [cells], 100, a).boxes[0]).toMatchObject({
    l: 500,
    t: 400,
  });
  expect(fits(a, cells, 600)).toBe(false);
});
