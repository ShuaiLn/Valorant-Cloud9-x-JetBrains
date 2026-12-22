import { test, expect } from "vitest";
import { sample } from "../../../e2e/intelligenceSample";
import {
  uniform,
  wilson,
  runWhatIf,
  compareEconomy,
  type Trial,
} from "./timing";
import { retrieval, snapshot, efficiency, bindOutcomes } from "./history";
const trial: Trial = {
  method: "paired",
  earliest: 0,
  latest: 10000,
  deadline: 7000,
  delay: 0,
  remaining: 8000,
  charges: 1,
  reserved: 0,
  original: 1,
  draws: 256,
  seed: 1,
  connections: [
    [100, 5000, 9000],
    [200, 4500, 8200],
  ],
  synchrony: false,
};
test("uniform formula, point mass and standalone eligibility", () => {
  expect(uniform(3000, 10000, 7000)).toBeCloseTo(400 / 7, 10);
  expect(uniform(10, 10, 10)).toBe(100);
  expect(uniform(10, 10, 9)).toBe(0);
  expect(
    runWhatIf({ ...trial, original: null, method: "uniform" }),
  ).toMatchObject({
    draws: null,
    changePp: null,
    baselinePct: null,
    intervalPct: null,
    baselineIntervalPct: null,
  });
});
test("one draw stream across arms and the sensitivity grid", () => {
  const original = runWhatIf(trial);
  expect(original.changePp).toBe(0);
  const edited = runWhatIf({ ...trial, delay: 4000 });
  expect(edited.baselinePct).toBe(original.editedPct);
  expect(edited.changePp).toBeLessThan(0);
  expect(edited.draws).toBe(256);
  expect(edited.baselineIntervalPct).toEqual(original.intervalPct);
  expect(edited.intervalPct).not.toEqual(edited.baselineIntervalPct);
  expect(edited.grid.every((g, i, a) => i < 3 || g.pct >= a[i - 3].pct)).toBe(
    true,
  );
  expect(
    runWhatIf({
      ...trial,
      connections: [
        [10, 20],
        [2010, 2020],
      ],
      synchrony: true,
    }).editedPct,
  ).toBe(0);
  expect(wilson(0, 20)[0]).toBeCloseTo(0, 10);
  expect(wilson(20, 20)[1]).toBeCloseTo(100, 10);
  expect(wilson(5, 10)[0]).toBeCloseTo(23.6593, 4);
});
test("xorshift first nonzero word 270369 maps to index zero for two items", () => {
  expect(
    runWhatIf({ ...trial, connections: [[0, 9000]], draws: 1 }).editedPct,
  ).toBe(100);
});
test("reject invalid charges, missing observations, exhausted windows and unbounded runs", () => {
  for (const patch of [
    { reserved: 1 },
    { charges: 0 },
    { charges: 1.1 },
    { draws: 0 },
    { draws: 257 },
    { seed: 0 },
    { connections: [[10]] },
    { remaining: 6999 },
    { latest: -1 },
    { delay: NaN },
  ]) {
    expect(() => runWhatIf({ ...trial, ...patch })).toThrow();
  }
});
test("receipt and loadout ratios use separate common rows", () => {
  const a = efficiency([
    { kills: 2, spend: 0, value: 4000 },
    { kills: 1, spend: null, value: 1000 },
    { kills: null, spend: 100, value: 500 },
  ]);
  expect(a.actual).toEqual({ value: 0, n: 1 });
  expect(a.loadout).toEqual({ value: 0.6, n: 2 });
  expect(
    efficiency([{ kills: 0, spend: null, value: 0 }]).actual.value,
  ).toBeNull();
});
test("payer, slots, unknown prices and team cap", () => {
  const line = { price: 500, recipient: "B", slot: "primary", quantity: 1 };
  expect(compareEconomy(499, 1000, [line], [])).toBeNull();
  expect(compareEconomy(500, 499, [line], [])).toBeNull();
  expect(compareEconomy(500, 500, [line, line], [])).toBeNull();
  expect(
    compareEconomy(500, 500, [line], [JSON.stringify(["B", "primary"])]),
  ).toBeNull();
  expect(compareEconomy(500, 500, [{ ...line, price: null }], [])).toBeNull();
  expect(compareEconomy(500, 500, [line], [])).toEqual({
    cost: 500,
    remaining: 0,
  });
});
function series(sid: string, day: number, round = 1) {
  const r = sample(round, true, sid);
  r.opponent = "opponent";
  const h = snapshot(r, [], -1);
  h.end = "2026-01-0" + day + "T23:00:00Z";
  h.otherValue = 2500;
  h.prefix = {
    index: 1,
    eventId: sid + round,
    time: "2026-01-0" + day + "T12:00:00Z",
    alive: 1,
  };
  r.contribution!.history = h;
  return r;
}
test("first elimination is a prefix, never an outcome filter", () => {
  const q = series("Q", 6),
    past = series("B", 2),
    future = series("F", 7);
  const rows = [q, series("Q", 1, 2), past, future, series("C", 6)];
  bindOutcomes(rows);
  expect(retrieval(rows)(q)).toMatchObject([
    { score: 100, support: 100, sid: "B", tier: 1 },
  ]);
  past.won = false;
  expect(retrieval(rows)(q)[0].score).toBe(100);
  past.contribution!.history!.prefix = undefined;
  expect(retrieval(rows)(q)).toEqual([]);
  expect(retrieval(rows)(past)).toEqual([]);
});
test("series and tier limits, missing feature weights, distinct roster tier", () => {
  const q = series("Q", 8);
  const rows = [
    q,
    ...["A", "B", "C", "D"].flatMap((s, i) =>
      [1, 2, 3].map((n) => series(s, i + 1, n)),
    ),
  ];
  bindOutcomes(rows);
  const result = retrieval(rows)(q);
  expect(result).toHaveLength(5);
  expect(result.filter((x) => x.sid === "D").length).toBeLessThanOrEqual(2);
  q.people[0].id = "new";
  expect(retrieval(rows)(q)[0].tier).toBe(3);
  q.patch = "";
  q.contribution!.history!.prefix!.alive = null;
  expect(retrieval(rows)(q)).toEqual([]);
});
