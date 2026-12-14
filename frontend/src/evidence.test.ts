import { expect, test } from "vitest";
import { Profile } from "./device-tactics";
import { isolation, death } from "./deaths";

function frame(ms: number, type: string, x: number, alive = true) {
  return {
    type,
    tickNs: String(BigInt(ms) * 1000000n),
    session: 1,
    time: "sample",
    action: {},
    lanes: {
      p: { position: [[x, 10], 0, "Exact"], alive: [alive, 0, "Exact"] },
    },
  };
}
const start = frame(0, "round-ended-freezetime", 0);
const end = frame(3500, "team-won-round", 1000);
test("one nearest sample per bin with equal-time conflicts, missing bins and a partial last bin", () => {
  const profile = new Profile();
  profile.add(
    [
      start,
      frame(400, "position", -1),
      frame(600, "position", 700),
      frame(1100, "position", 550),
      frame(1100, "position", 650),
      frame(3100, "position", 510),
      frame(3300, "position", 510, false),
      end,
    ],
    2,
    "p",
  );
  const result = profile.page(0);
  expect(result.requested).toBe(3.5);
  expect(result.observed).toBeCloseTo(1.3);
  expect(result.cells.map((r) => [r.x, r.round, r.index])).toEqual([
    [-500, 2, 1],
    [500, 2, 5],
  ]);
});
test("exclude broken clocks from density while separating cast, possession and recorded use", () => {
  const profile = new Profile();
  profile.add(
    [
      start,
      {
        ...frame(200, "cast", 600),
        role: "Cast",
        break: "Sequence gap",
        action: { actor: "p", ability: "test" },
      },
      {
        ...frame(500, "damage", 200),
        role: "Damage",
        action: { actor: "p", source: "Operator" },
      },
      { ...end, lanes: { p: { possession: ["Operator", 0, "Exact"] } } },
    ],
    1,
    "p",
  );
  expect(profile.page(0)).toMatchObject({
    excluded: 1,
    observed: 0,
    markCount: 3,
    casts: 1,
    held: 1,
    uses: 1,
  });
});
test("isolation requires complete calibrated distance bounds", () => {
  expect(isolation([{ low: 16, high: 17 }], 1)).toBe(true);
  expect(isolation([{ low: 13, high: 15 }], 1)).toBe(false);
  expect(isolation([{ low: 15, high: 16 }], 1)).toBeNull();
  expect(isolation([{ low: 20, high: 21 }], 2)).toBeNull();
});
test("trade evidence never bridges an observation gap", () => {
  const players = ["p", "q", "r"].map((id, i) => ({
    id,
    teamId: i === 1 ? "a" : "b",
    name: id,
    agent: id,
  }));
  const anchor = {
    ...start,
    role: "Elimination",
    action: { actor: "q", target: "p" },
  };
  const reply = {
    ...frame(1500, "elimination", 0),
    role: "Elimination",
    action: { actor: "r", target: "q" },
  };
  expect(death([anchor, reply], 0, players).trade).toBe("Actual trade");
  expect(
    death([anchor, { ...reply, break: "Sequence gap" }], 0, players).trade,
  ).toBe("Unknown");
});
