import { expect, test, vi } from "vitest";
import { inventory, reconcile, readInventory, type Member } from "./inventory";
import { resultRow } from "./model";
import type { Scope } from "./state";

const corrode = { id: "a", name: "Corrode" };
const icebox = { id: "b", name: "Icebox" };
const lotus = {
  id: "c",
  name: "Lotus",
  names: ["NRG", "Sentinels"],
  scores: [13, 4],
};
const second = { id: "d", name: "Ascent" };
const gameIds = ["a", "b", "c", "d"];
const start = "2026-01-02T12:00:00Z";
function scope() {
  const row = {
    start,
    source: "GRID Starter",
    version: "test",
    id: "one",
    date: "2026-01-02",
    names: lotus.names,
    games: gameIds,
    maps: [corrode, second],
  };
  const cloud = {
    ...row,
    id: "two",
    names: ["Cloud9", "NRG"],
    games: ["c"],
    maps: [{ ...lotus, names: ["Cloud9", "NRG"], scores: [10, 13] }],
  };
  return {
    id: "sample",
    request: { revision: "one" },
    teams: {
      NRG: {
        modules: { Results: { selected: [row] }, Replay: { selected: [row] } },
      },
      Cloud9: { modules: { Results: { selected: [cloud] } } },
    },
  } as unknown as Scope;
}
const member: Member = {
  team: "NRG",
  module: "Results",
  order: 0,
  start,
  series: "one",
  map: icebox,
};
test("combine selected module pages in stable play order and never overwrite a neighboring Lotus", () => {
  const input = scope();
  const first = reconcile(input, "NRG", [member, member]);
  expect(inventory(input, "NRG")[0].maps).toEqual([corrode, second]);
  expect(inventory(first, "NRG")[0].missing).toEqual(["c"]);
  expect(reconcile(first, "NRG", [member])).toBe(first);
  const current = reconcile(first, "NRG", [
    { ...member, module: "Replay", map: lotus },
  ]);
  expect(inventory(current, "NRG")[0].maps).toEqual([
    corrode,
    icebox,
    lotus,
    second,
  ]);
  expect(resultRow(inventory(current, "Cloud9")[0].maps[0]).label).toBe(
    "Lotus · Cloud9 10 – 13 NRG",
  );
  expect(resultRow(inventory(current, "NRG")[0].maps[2]).label).toBe(
    "Lotus · NRG 13 – 4 Sentinels",
  );
});
test("reject mismatched pages and withheld map instances", () => {
  for (const patch of [
    { series: "two" },
    { team: "Cloud9" },
    { order: 1 },
    { start: "yesterday" },
    { module: "Random" },
    { map: { id: "other", name: "Lotus" } },
    { map: { ...corrode, name: "Lotus" } },
  ]) {
    expect(() =>
      reconcile(scope(), "NRG", [{ ...member, ...patch }]),
    ).toThrow();
  }
  const limited = scope();
  for (const group of Object.values(limited.teams.NRG.modules)) {
    const entry = group.selected[0];
    entry.games = undefined;
    entry.orderedMapIds = gameIds;
    entry.mapIds = ["a", "d"];
  }
  expect(inventory(limited, "NRG")[0].missing).toEqual([]);
  expect(() => reconcile(limited, "NRG", [member])).toThrow();
});
test("a stale revision or an aborted membership page cannot publish", async () => {
  for (const abort of [false, true]) {
    const control = new AbortController();
    const publish = vi.fn();
    const mock = vi
      .spyOn(globalThis, "fetch")
      .mockImplementationOnce(async () =>
        Response.json({
          revision: "r1",
          members: [member],
          nextCursor: "next",
        }),
      )
      .mockImplementationOnce(async () => {
        if (abort) control.abort();
        return Response.json({
          revision: abort ? "r1" : "r2",
          members: [{ ...member, map: lotus }],
          nextCursor: null,
        });
      });
    try {
      await expect(
        readInventory(scope(), "NRG", control.signal, publish),
      ).rejects.toThrow();
      expect(publish).toHaveBeenCalledTimes(1);
      expect(inventory(publish.mock.calls[0][1], "NRG")[0].missing).toEqual([
        "c",
      ]);
    } finally {
      mock.mockRestore();
    }
  }
});
