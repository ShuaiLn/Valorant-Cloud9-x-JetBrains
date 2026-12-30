import { expect, test } from "vitest";
import {
  blank,
  fresh,
  explicitDraft,
  nextHistory,
  preferredGame,
  toggle,
  shortcut,
  unavailable,
  query,
  type Row,
  type Sample,
} from "./model";

const maps = ["a", "b"].map((id) => ({ id, name: "Lotus" }));
const history: Row[] = Array.from({ length: 5 }, (_, i) => ({
  id: String(i),
  date: "2026-02-0" + (5 - i),
  source: "VCT Reference",
  names: ["A", "B"],
  maps,
}));
test("an explicit series includes every game before chip removal and deselects on the last chip", () => {
  const whole = toggle(fresh(), "0");
  const second = toggle(whole, "0", "a", maps);
  expect(second.instances["0"]).toEqual(["b"]);
  expect(toggle(second, "0", "a", maps).instances["0"]).toEqual(["b", "a"]);
  expect(toggle(second, "0", "b", maps).series).toEqual([]);
  expect(whole.instances).toEqual({});
});
test("ready requires an opponent and explicit compatible membership per role", () => {
  const d = { ...blank(), opponent: "a", cohorts: { a: fresh(), b: fresh() } };
  const inventory = { a: history, b: history };
  expect(explicitDraft(d, inventory)).toBe(false);
  d.cohorts.a = shortcut(d.cohorts.a, history, 3)!;
  expect(explicitDraft(d, inventory)).toBe(true);
  d.own = "b";
  expect(explicitDraft(d, inventory)).toBe(false);
  d.cohorts.b = toggle(fresh(), "4", "b");
  expect(explicitDraft(d, inventory)).toBe(true);
  expect(query(d, false)!.cohorts!.a.seriesIds).toEqual(["0", "1", "2"]);
  expect(query(d, false)!.cohorts!.b.instances).toEqual({ "4": ["b"] });
  expect(
    explicitDraft(d, { ...inventory, b: [{ ...history[4], maps: [maps[0]] }] }),
  ).toBe(false);
  d.direct = true;
  expect(explicitDraft(d, inventory)).toBe(false);
  d.common = toggle(fresh(), "0");
  expect(explicitDraft(d, inventory)).toBe(true);
  expect(explicitDraft(d, { ...inventory, b: history.slice(1) })).toBe(false);
});
test("shortcuts cannot silently substitute older series, missing maps or duplicate identifiers", () => {
  const blocked = { ...history[0], available: false };
  expect(shortcut(fresh(), [blocked, ...history.slice(1)], 1)).toBeUndefined();
  expect(shortcut(fresh(), history, 10)?.series).toEqual([
    "0",
    "1",
    "2",
    "3",
    "4",
  ]);
  expect(unavailable({ ...history[0], maps: [] })).toBeTruthy();
  expect(unavailable({ ...history[0], maps: [maps[0], maps[0]] })).toBeTruthy();
  for (const n of [0, -1, 501, 3.2, NaN])
    expect(shortcut(fresh(), history, n)).toBeUndefined();
});

test("the last deliberately checked game wins without reordering the series", () => {
  const first = toggle(fresh(), "0", "a", maps);
  const second = toggle(first, "1", "b", maps);
  expect(preferredGame(second, "device:x")).toEqual({
    team: "device:x",
    sid: "1",
    mapId: "b",
  });
  expect(second.series).toEqual(["0", "1"]);
  expect(
    preferredGame(toggle(second, "1", "b", maps), "device:x"),
  ).toMatchObject({ sid: "0", mapId: "a" });
  expect(preferredGame(toggle(fresh(), "1"), "device:x")).toBeUndefined();
  expect(preferredGame(toggle(fresh(), "1"), "vct:x")).toMatchObject({
    team: "vct:x",
    sid: "1",
  });
});

test("only an independently valid committed side advances to a missing configured side", () => {
  const a: Sample = shortcut(fresh(), history, 3)!;
  const d = { ...blank(), own: "a", opponent: "b", cohorts: { a, b: fresh() } };
  const inventory = { a: history, b: history };
  expect(nextHistory(d, "a", inventory)).toBe("b");
  expect(nextHistory(d, "b", inventory)).toBeUndefined();
  expect(nextHistory({ ...d, own: "" }, "b", inventory)).toBeUndefined();
  expect(nextHistory(d, "a", { a: history })).toBeUndefined();
  expect(nextHistory({ ...d, direct: true }, "a", inventory)).toBeUndefined();
  expect(
    nextHistory(
      { ...d, cohorts: { a: { ...a, from: "2026-02-30" } } },
      "a",
      inventory,
    ),
  ).toBeUndefined();
  d.cohorts.b = toggle(fresh(), "0", "a");
  expect(nextHistory(d, "a", inventory)).toBeUndefined();
  d.cohorts.a = fresh();
  expect(nextHistory(d, "b", inventory)).toBe("a");
});
