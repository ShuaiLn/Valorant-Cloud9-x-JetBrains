import { expect, test } from "vitest";
import { match, compare, imbalance, type Decision } from "./matching";
const a: Decision = {
  series: "A",
  team: "T",
  round: "1",
  ability: "C",
  map: "m",
  version: "v",
  side: "s",
  patch: "p",
  roster: "r",
  economy: "e",
  phase: "f",
  site: "x",
  band: "B",
  alive: 0,
  seconds: 61,
  exposed: true,
  eligible: true,
  complete: true,
  crossed: false,
  covariates: [1],
  outcome: true,
  key: "a",
};
const b = { ...a, exposed: false, series: "B", key: "b", outcome: false };
test("strict pairs prohibit same-series, widened strata, duplicated controls and outcome selection", () => {
  expect(
    match([a, { ...b, series: "A" }, { ...b, seconds: 59 }, { ...b, site: "" }])
      .pairs,
  ).toHaveLength(0);
  expect(match([a, a, { ...a, round: "2" }, b]).pairs).toHaveLength(1);
  expect(match([a, { ...b, team: "other" }]).pairs).toHaveLength(0);
  expect(
    match([
      { ...a, alive: -2 },
      { ...b, alive: -2 },
    ]).pairs,
  ).toHaveLength(1);
  expect(compare([a, b]).estimate).toBeNull();
  expect(compare([a, { ...b, complete: false }]).eligible).toBe(0);
  expect(imbalance([1], [1])).toBe(0);
  expect(imbalance([1], [0])).toBe(Infinity);
});
test("series clusters and balance control comparative output", () => {
  const rows = Array.from({ length: 20 }, (_, i) =>
    [a, b].map((d) => ({
      ...d,
      series: d.series + (i % 5),
      round: String(i),
      key: d.key + i,
    })),
  ).flat();
  expect(compare(rows).estimate?.effect).toBe(1);
  expect(
    compare(rows.map((r) => ({ ...r, covariates: [+r.exposed] }))).estimate,
  ).toBeNull();
});
