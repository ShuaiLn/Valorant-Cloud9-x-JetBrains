import { expect, test } from "vitest";
import { patchKey, quote, catalogOptions, inventoryPrices } from "./prices";
import { capture, type Ledger } from "./economy";
import { Profile, separation, teamSpread } from "./device-tactics";
import { budgetCheck } from "./prices";
import { supported, match, compare, type Decision } from "./matching";

test("catalog applies inclusive starts, exclusive ends and strict IDs", () => {
  for (const v of [
    "",
    "0.49",
    "6.02a",
    "06.02",
    "13.12",
    "6.002",
    "6.2.0",
    " 6.02",
    "14.00",
  ])
    expect(patchKey(v)).toBeNull();
  expect(patchKey("3.0")).toBe(patchKey("3.00"));
  expect(quote("6.01", "stinger")?.credits).toBe(950);
  expect(quote("6.02", "Stinger")).toMatchObject({
    credits: 1100,
    basis: "Riot change checked",
  });
  expect(quote("6.03", "stinger")?.basis).toBe("Inferred continuity");
  expect(quote("9.09", "Regen Shield")).toBeNull();
  expect(quote("9.10", "regenShield")?.credits).toBe(650);
  expect(quote("13.05", "Warden")).toBeNull();
  expect(quote("13.06", "Warden")?.credits).toBe(2900);
  expect(quote("12.07", "heavyShield")?.basis).toBe("Reconstructed");
  expect(quote("12.07", "classic")?.credits).toBe(0);
  expect(quote("12.07", "constructor")).toBeNull();
  expect(catalogOptions("13.11", "")).toHaveLength(23);
});
test("exact paid-charge observations never propagate to another patch, owner or free charge", () => {
  expect(quote("10.06", "Fakeout", "Yoru")).toMatchObject({
    credits: 200,
    unit: "per_paid_charge",
  });
  expect(quote("10.07", "Fakeout", "Yoru")).toBeNull();
  expect(quote("10.06", "Fakeout", "Omen")).toBeNull();
  expect(quote("10.06", "Fakeout")).toBeNull();
  expect(quote("5.03", "Headhunter", "Chamber")?.unit).toBe("per_bullet");
});
test("missing and conflicting inventory evidence never supplies a cost or receipt", () => {
  const row: Ledger = { round: 1, moves: [] };
  for (const name of ["11.00", "12.02", "11.00"])
    capture(row, { type: "test" }, { titleVersion: { name } }, 1, "time");
  expect(row.observedPatch).toBeNull();
  expect(row.spend).toBeUndefined();
  expect(
    inventoryPrices("11.00", [
      "Classic ×1",
      "Vandal ×1",
      "heavyShield ×1",
      "Melee ×1",
      "Spike ×1",
    ]).total,
  ).toBe(3900);
  for (const items of [null, [], ["Classic ×?"], ["Unknown ×1", "Vandal ×1"]])
    expect(inventoryPrices("11.00", items).total).toBeNull();
});
test("screen only exact XY, exclude ambiguous duplicate times and preserve evidence indices", () => {
  const lane = (x: number, status = "Exact") => ({
    position: [[x, 4], 0, status],
    alive: [true, 0, "Exact"],
  });
  expect(separation(lane(0), lane(3))).toBe(3);
  expect(separation(lane(0), lane(3, "Nearby"))).toBeNull();
  const team = [0, 1, 2, 3, 4].map((x) => lane(x));
  expect(teamSpread(team)).toBe(2);
  expect(teamSpread(team.slice(1))).toBeNull();
  expect(teamSpread([...team.slice(1), lane(0, "Faded")])).toBeNull();
  const p = new Profile();
  p.add(
    [0, 100, 100, 1100, 2100].map((ms, i) => ({
      tickNs: String(ms * 1e6),
      lanes: { p: lane(500 * i) },
      time: String(i),
      action: {},
      type:
        i === 0
          ? "round-ended-freezetime"
          : i === 4
            ? "team-won-round"
            : "test",
    })),
    2,
    "p",
  );
  const page = p.page(0);
  expect(page.samples.map((p) => p.index)).toEqual([0, 3]);
  expect(page.density).toHaveLength(2);
  expect(page.observed).toBe(2);
});
test("a shared budget limits simultaneous hypothetical units", () => {
  const credits = [100, 200, 300, 400, 500];
  expect(budgetCheck(credits, 450, 200)).toEqual({
    individual: 4,
    together: 2,
    left: 50,
  });
  expect(budgetCheck(credits, 0, 0)?.together).toBe(5);
  expect(budgetCheck(credits, 1501, 100)).toBeNull();
  expect(budgetCheck([NaN], 0, 0)).toBeNull();
});
const d: Decision = {
  series: "s",
  round: "g/1",
  team: "A",
  ability: "test",
  map: "m",
  version: "v",
  side: "attacker",
  patch: "11.00",
  roster: "five",
  economy: "class",
  phase: "phase",
  site: "verified",
  band: "B",
  teamBand: "C",
  allies: 4,
  enemies: 3,
  alive: 1,
  available: 1,
  agent: "test",
  composition: "opponents",
  seconds: 11,
  exposed: true,
  eligible: true,
  complete: true,
  crossed: false,
  covariates: [1, 2],
  outcome: true,
  key: "1",
};
test("matching requires the same pre-state, preserves crossovers and never optimizes on outcomes", () => {
  const control = { ...d, series: "c", exposed: false, crossed: true };
  expect(supported(d)).toBe(true);
  for (const change of [
    { site: "" },
    { teamBand: "Unknown" },
    { available: 0 },
    { allies: 3 },
    { covariates: [NaN] },
  ])
    expect(supported({ ...d, ...change })).toBe(false);
  for (const change of [
    { agent: "other" },
    { patch: "12.01" },
    { allies: 3, enemies: 2 },
    { available: 2 },
    { teamBand: "A" },
    { composition: "other" },
  ])
    expect(match([d, { ...control, ...change }]).pairs).toHaveLength(0);
  const result = compare([
    d,
    { ...d, round: "g/2" },
    control,
    { ...control, seconds: 12, key: "2", series: "q", outcome: false },
  ]);
  expect(result).toMatchObject({
    crossed: 1,
    rejected: 1,
    series: [1, 1],
    rounds: [1, 1],
    matchRate: 1,
    unused: 1,
    estimate: null,
  });
  expect(result.balance).toEqual([0, 0]);
  expect(
    compare([
      d,
      { ...control, complete: false },
      { ...control, series: "q", seconds: 12 },
    ]).eligible,
  ).toBe(0);
});
test("mixed patch contrasts cannot jointly meet a statistical minimum", () => {
  const groups = Array.from({ length: 20 }, (_, i) =>
    [true, false].map((exposed) => ({
      ...d,
      exposed,
      series: String(exposed) + (i % 5),
      key: String(i),
      round: "m/" + i,
      patch: i < 10 ? "11.00" : "12.00",
    })),
  ).flat();
  expect(compare(groups).estimate).toBeNull();
});
