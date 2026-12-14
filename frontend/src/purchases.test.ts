import { test, expect } from "vitest";
import { precedents, alternatives, type Bundle } from "./purchases";
const option: Bundle = {
  key: "A",
  map: "M",
  patch: "v",
  role: "r",
  agent: "p",
  slots: ["one"],
  cost: 100,
  legal: true,
  retained: ["existing"],
  abilities: ["required"],
  history: { eligible: 3, wins: 2, opponent: 1 },
  evidence: "fixture",
};
const b = {
  id: "p",
  role: "r",
  agent: "p",
  credits: 100,
  keep: ["existing"],
  required: ["required"],
  options: [option],
};
test("individual and team budgets, retained items and deterministic ties", () => {
  const team = Array.from({ length: 5 }, (_, i) => ({ ...b, id: String(i) }));
  expect(alternatives(team, 499, "M", "v")).toHaveLength(0);
  expect(alternatives(team, 500, "M", "v")[0].remaining).toEqual([
    0, 0, 0, 0, 0,
  ]);
  expect(alternatives([{ ...b, credits: 99 }], 100, "M", "v")).toHaveLength(0);
  expect(
    alternatives(
      [{ ...b, options: [{ ...option, key: "B" }, option] }],
      100,
      "M",
      "v",
    )[0].choices[0].key,
  ).toBe("A");
});
test("missing prices, stale catalog, slots and ability requirements fail closed", () => {
  for (const change of [
    { cost: NaN },
    { retained: [] },
    { patch: "other" },
    { abilities: [] },
    { slots: ["one", "one"] },
    { legal: false },
  ])
    expect(
      alternatives(
        [{ ...b, options: [{ ...option, ...change }] }],
        100,
        "M",
        "v",
      ),
    ).toHaveLength(0);
});

test("historical comparisons exclude later rounds and missing balances", () => {
  const p = { id: "one", agent: "A", name: "n", team: "T", teamId: "t" };
  const point = {
    credits: 100,
    value: null,
    armor: null,
    items: null,
    abilities: null,
  };
  const boundary = { players: { one: point }, id: "e", time: "", index: 1 };
  const row = { round: 1, start: boundary, freeze: boundary, moves: [] };
  expect(
    precedents(
      [row, { ...row, round: 2 }, { ...row, freeze: null }],
      [p],
      2,
      100,
    ),
  ).toHaveLength(1);
  expect(precedents([row], [p], 2, 99)).toHaveLength(0);
});
