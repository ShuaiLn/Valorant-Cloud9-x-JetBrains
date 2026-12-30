import { expect, test } from "vitest";
import { sample } from "../../../e2e/intelligenceSample";
import { analyze, factors, pages } from "./model";
import { geometry } from "./Radar";

const input = (n: number, sid = "A") =>
  Array.from({ length: n }, (_, j) => {
    const r = sample(j + 1, true, sid);
    r.side = "Attack";
    const p = r.people[0];
    p.kills = j < 12 ? 2 : 0;
    p.opening = j < 8;
    p.openingWon = j < 8 ? j < 5 : null;
    if (j >= 19) r.casts = [];
    return r;
  });
test("S16 and S08 use exact independent round counts and clockwise supported axes", () => {
  const rows = input(23),
    h = input(1, "B");
  h[0].people[0].clutch = true;
  const model = analyze([...rows, ...h], [], { player: "p0" }, true);
  expect(model.axes.map((a) => [a.w, a.n])).toEqual([
    [12, 23],
    [8, 23],
    [0, 0],
    [0, 23],
    [19, 23],
    [0, 0],
  ]);
  expect(model.axes[0].events).toBe(24);
  expect(model.axes[1]).toMatchObject({ firstKills: 5, firstDeaths: 3 });
  expect(model.axes[4].events).toBe(19);
  const current = geometry(model.axes, []);
  expect(current.directions).toEqual([0, 1, 3, 4]);
  expect(current.contours[0].fill).toBe(true);
  expect(current.contours[0].vertices[2]).toMatchObject({ x: 0.5, y: 0.5 });
  expect(current.contours[0].vertices[0].y).toBe(0.5 - 6 / 23);
  const shared = geometry(model.axes, model.prior);
  expect(shared.directions).toEqual([0, 1, 3, 4, 5]);
  expect(
    shared.contours[0].edges
      .filter((e) => e.bridge)
      .map((e) => [e.a.index, e.b.index]),
  ).toEqual([[4, 0]]);
  expect(shared.contours[0].fill).toBe(false);
  expect(shared.contours[1].vertices.at(-1)?.index).toBe(5);
  expect(pages(model).flatMap((p) => p.rounds.map((r) => r.round))).toEqual(
    rows.map((r) => r.round),
  );
});
test("all pairs of support masks preserve directions, real endpoints and missing runs", () => {
  const base = factors(input(2), "p0");
  const mask = (k: number) =>
    base.map((a, i) => ({ ...a, n: (k >> i) & 1, w: 1 }));
  for (let a = 0; a < 64; a++)
    for (let b = 0; b < 64; b++) {
      const { directions, contours, at } = geometry(mask(a), mask(b));
      const order = base.map((_, i) => i).filter((i) => (a | b) & (1 << i));
      expect(directions).toEqual(order);
      if (order.length >= 3) expect(at(0, 1)).toEqual({ x: 0.5, y: 0 });
      contours.forEach(({ vertices, edges, fill }, j) => {
        const expected = order.filter((i) => (j ? b : a) & (1 << i));
        expect(vertices.map((v) => v.index)).toEqual(expected);
        expect(fill).toBe(
          expected.length >= 3 && expected.length === order.length,
        );
        expect(edges.length).toBe(expected.length >= 3 ? expected.length : 0);
        edges.forEach(({ a, b, bridge }, k) => {
          expect(b.index).toBe(expected[(k + 1) % expected.length]);
          expect(bridge).toBe(
            order[(order.indexOf(a.index) + 1) % order.length] !== b.index,
          );
        });
      });
    }
});
test("prior opportunity union excludes mismatches, duplicates, same-day, active series and future maps", () => {
  const a = input(2),
    b = input(2, "B"),
    c = input(10, "C");
  b[1].people[0].kills = c[9].people[0].kills = 0;
  const bad = input(10, "X");
  bad[0].patch = "2";
  bad[1].side = "Defense";
  bad[2].team = "U";
  bad[3].lineup = "swap";
  bad[4].people[0].agent = "Y";
  bad[5].people[0].id = "new";
  bad[6].map = "Haven";
  bad[7].date = a[0].date;
  bad[8].date = "2026-02-01";
  bad[9].date = "";
  const secondary = { ...a[0], mapId: "N", date: "2025-01-01" };
  const rows = [
    ...a,
    ...bad,
    ...c,
    ...b,
    secondary,
    ...b.map((r) => structuredClone(r)),
  ];
  for (const order of [
    rows,
    [...rows].reverse(),
    rows.map((_, i) => rows[(i * 7) % rows.length]),
  ]) {
    for (const step of [1, 3, 5]) {
      const received: typeof rows = [];
      for (let i = 0; i < order.length; i += step)
        received.push(...order.slice(i, i + step));
      const m = analyze(
        received,
        [],
        { team: "T", sid: "A", mapId: "M", side: "Attack", player: "p0" },
        true,
      );
      expect(m.priorSeries).toBe(2);
      expect(m.prior[0]).toMatchObject({
        w: 10,
        n: 12,
        value: 10 / 12,
        events: 20,
      });
      expect(m.trend.map((t) => t.sid).sort()).toEqual(["A", "B", "C"]);
    }
  }
});
test("only eligible player events count and team rates remain separate", () => {
  const r = input(3);
  r[0].clean = false;
  r[0].people[0].assists = 4;
  r[1].people[0].assists = 2;
  r[1].people[0].held = 1;
  r[1].advantage = false;
  r[2].people[0].clutch = false;
  r[2].won = false;
  const player = factors(r, "p0");
  expect(player.map((a) => a.events)).toEqual([
    4,
    undefined,
    undefined,
    2,
    2,
    undefined,
  ]);
  expect(player[3]).toMatchObject({ w: 1, n: 2 });
  expect(factors(r).map((a) => [a.label, a.w, a.n])).toEqual([
    ["Win", 2, 3],
    ["Opening", 3, 3],
    ["Lead", 0, 1],
    ["Clutch", 0, 1],
    ["Cast", 2, 2],
    ["Operator", 1, 1],
  ]);
  const zeros = player.map((a) => ({ ...a, n: 2, w: 0 }));
  expect(geometry(zeros, zeros).contours.every((c) => !c.fill)).toBe(true);
});
