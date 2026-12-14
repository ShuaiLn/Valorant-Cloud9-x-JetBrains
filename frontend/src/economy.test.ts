import { expect, test } from "vitest";
import { capture, timeline, type Ledger } from "./economy";

const people = Array.from({ length: 10 }, (_, i) => ({
  id: String(i),
  name: "Participant " + i,
  agent: "Unknown",
  teamId: i < 5 ? "a" : "b",
  team: i < 5 ? "A" : "B",
}));
function example() {
  const row: Ledger = { round: 1, moves: [] };
  const event = (i: number, type: string, money: number) =>
    capture(
      row,
      { id: String(i), type, actor: { id: "a" }, includesFullState: true },
      {
        teams: [
          {
            players: people.map((p) => ({
              ...p,
              money,
              loadoutValue: 1000 - money,
              currentArmor: 0,
              inventory: { items: [{ name: "Sample", quantity: 1 }] },
              abilities: [{ name: "Ability", charges: 0 }],
            })),
          },
        ],
      },
      i,
      "time",
    );
  event(0, "game-started-round", 800);
  event(1, "round-ended-freezetime", 100);
  event(2, "team-won-round", 900);
  return row;
}
test("balance changes, inventory, team outcomes and missing versus zero expenditure", () => {
  const row = example();
  const result = timeline([row], people, "a")[0];
  expect(result).toMatchObject({
    start: 4000,
    freeze: 500,
    change: -3500,
    value: 4500,
    spent: null,
    outcome: "Win",
  });
  expect(result.points[0].retained).toBeUndefined();
  expect(result.points[0].freeze?.abilities).toEqual(["Ability ×0"]);
  expect(timeline([row], people, "b")[0].outcome).toBe("Loss");
  row.spend = { "0": 0 };
  expect(timeline([row], people, "a", "0")[0].spent).toBe(0);
  expect(timeline([row], people, "a")[0].spent).toBeNull();
  expect(timeline([row], people, "b", "0")[0].points).toHaveLength(0);
  row.start!.players["0"].credits = null;
  expect(timeline([row], people, "a")[0].change).toBeNull();
  expect(timeline([row], people, "b")[0].change).toBe(-3500);
});
test("direct pickup, drop, transfer and partial purchase never imply total spending", () => {
  const row = example();
  for (const [i, type] of [
    "pickedUp",
    "dropped",
    "transferred",
    "purchased",
  ].entries()) {
    capture(
      row,
      {
        id: "e" + i,
        type: "player-" + type + "-item",
        actor: { id: "0" },
        target: { state: { name: "Sample" } },
        price: 50,
      },
      {},
      i + 3,
      "time",
    );
  }
  const player = timeline([row], people, "a", "0")[0];
  expect(player.moves.map((m) => m.price)).toEqual([null, null, null, 50]);
  expect(player.spent).toBeNull();
  expect(timeline([row], people, "a", "1")[0].moves).toHaveLength(0);
  capture(row, { type: "round-ended-freezetime" }, {}, 8, "time");
  expect(timeline([row], people, "a")[0].value).toBeNull();
});
