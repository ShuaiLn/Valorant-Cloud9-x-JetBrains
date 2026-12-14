import { expect, test } from "vitest";
import { classify, recovery, type BuyEvidence } from "./buy";
function sample(spent = 70): BuyEvidence {
  return {
    patch: "sample",
    catalogPatch: "sample",
    catalogVersion: "fixture",
    overtime: false,
    pistol: false,
    players: Array.from({ length: 5 }, (_, i) => ({
      id: String(i),
      credits: 100,
      spent,
      reference: 100,
      full: false,
      legal: true,
      role: "role",
    })),
  };
}
test("exact buy thresholds and precedence", () => {
  const e = sample();
  expect(classify(e).category).toBe("Force Buy");
  expect(classify(sample(69)).category).toBe("Half Buy");
  expect(classify(sample(20)).category).toBe("Eco");
  expect(classify(sample(21)).category).toBe("Half Buy");
  e.players.slice(0, 4).forEach((p) => (p.full = true));
  expect(classify(e).category).toBe("Full Buy");
  e.pistol = true;
  expect(classify(e).category).toBe("Pistol");
  e.overtime = true;
  expect(classify(e).category).toBe("Overtime");
  e.players.pop();
  expect(classify(e).category).toBe("Unknown");
  expect(classify({ ...sample(), catalogPatch: "other" }).category).toBe(
    "Unknown",
  );
  const zero = sample(0);
  zero.players[0].credits = 0;
  expect(classify(zero).dispersion).toBeNull();
  zero.players[0].reference = 0;
  expect(classify(zero).category).toBe("Unknown");
  const mixed = sample(0);
  mixed.players[0].spent = 100;
  expect(classify(mixed).dispersion).toBeCloseTo(0.4);
});
test("recovery stops at missing, ambiguous or terminal observations", () => {
  const rows = [
    "Loss",
    "Loss",
    "Loss",
    "Win",
    "Loss",
    "Loss",
    "Unknown",
    "Win",
    "Loss",
    "Loss",
  ].map((outcome, i) => ({ outcome, round: i + 1 }));
  const r = recovery(rows);
  expect(r.map((x) => [x.wins, x.n, x.censored])).toEqual([
    [0, 1, 2],
    [1, 1, 2],
    [1, 1, 2],
  ]);
  expect(recovery(rows.filter((x) => x.round !== 3))[0].n).toBe(0);
});
