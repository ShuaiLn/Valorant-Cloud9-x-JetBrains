import { test, expect } from "vitest";
import { initialCart, budget, receipts, trial } from "./practice-data";
import type { Ledger } from "./economy";

test("catalog restrictions, basket totals, same-slot conflict and cap", () => {
  const option = budget(initialCart).options.find((x) => x.id.includes("__"));
  expect(option?.credits).toBe(150);
  const combo = {
    ...initialCart,
    chosen: [option!.id, "heavy_armor"],
    losses: 2,
  };
  const p = budget(combo);
  expect(p.left).toBe(2350);
  expect(p.next).toEqual({ win: 5350, loss: 5250 });
  expect(budget({ ...combo, exception: true }).next?.loss).toBe(3350);
  expect(budget({ ...combo, cash: "9000" }).next?.win).toBe(9000);
  expect(
    budget({ ...combo, chosen: ["light_armor", "heavy_armor"] }).left,
  ).toBeNull();
  for (const cash of ["", "-1", "2.4", "9001", "100"])
    expect(budget({ ...combo, cash }).next).toBeNull();
  expect(budget({ ...combo, patch: "4.05" }).left).toBeNull();
  expect(budget({ ...initialCart, patch: "1.10" }).next).toBeNull();
});
test("purchase counts need attributable, distinct, comparable earlier receipts", () => {
  const move = {
    action: "Purchase",
    player: "p",
    index: 3,
    id: "x",
    item: "Heavy shields",
    price: 1000,
    time: "fixture",
  };
  const sample = {
    round: 2,
    observedPatch: "4.04",
    start: {
      id: "start",
      time: "fixture",
      index: 0,
      players: {
        p: {
          credits: 3200,
          value: null,
          armor: null,
          items: null,
          abilities: null,
        },
      },
    },
    freeze: { id: "end", time: "fixture", index: 6, players: {} },
    moves: [
      move,
      move,
      { ...move, id: "y", action: "Pickup" },
      { ...move, id: "z", player: "q" },
      { ...move, id: "u", index: 9 },
    ],
  };
  const rows = [
    sample,
    { ...sample, round: 4 },
    { ...sample, observedPatch: "4.03" },
  ] satisfies Ledger[];
  const s = receipts(rows, "p", 4, initialCart);
  expect([s.receipts, s.eligible, s.counts.get("heavy_armor")]).toEqual([
    1, 1, 1,
  ]);
  expect(receipts(rows, "p", 14, initialCart).eligible).toBe(0);
  expect(
    receipts(rows, "p", 4, { ...initialCart, cash: "1000" }).receipts,
  ).toBe(0);
});
test("paired sensitivity, charges and invalid timing", () => {
  const draws = Array.from({ length: 256 }, (_, i) => (i % 2 ? 1 : 3));
  expect(trial(draws, 0, 2, 1)).toEqual({
    onTime: 128,
    coordinated: 256,
    later: 256,
  });
  expect(trial(draws, 1, 2, 1)).toEqual({
    onTime: 128,
    coordinated: 128,
    later: 128,
  });
  expect(trial(draws, 1, 2, 0)).toBeNull();
  expect(trial([], 1, 2, 1)).toBeNull();
  expect(trial(draws, -1, 2, 1)).toBeNull();
});
