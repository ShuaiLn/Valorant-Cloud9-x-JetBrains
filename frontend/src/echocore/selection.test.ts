import { test, expect } from "vitest";
import { resolve, type Directory } from "../device-scope";
import {
  blank,
  query,
  fresh,
  sorted,
  toggle,
  restored,
  focuses,
} from "./selection/model";
import { asset } from "./selection/Assets";
import { selectionRead } from "./services/transport";

const dir: Directory = {
  series: Array.from({ length: 501 }, (_, i) => ({
    id: String(1000 - i),
    date: i ? "2026-12-01T23:59:59.999Z" : "2026-12-02T00:00:00Z",
    teams: "A vs B",
    event: "Fall",
    size: 1,
    maps: ["a", "b"].map((suffix) => ({
      name: "Same name",
      mapId: i + suffix,
      score: "",
      winner: "1",
      sides: { "1": "attacker", [i === 0 ? "3" : "2"]: "defender" },
      patch: "1",
      rounds: [],
      participants: [],
    })),
  })),
  total: 501,
  usage: 0,
};
const a = "device:1",
  b = "device:2";
const presets = { Results: ["results"] };
test.each([1, 100, 101, 500])(
  "requested size %d preserves source order through day edges",
  (n) => {
    const sample = {
      ...fresh(),
      from: "2026-12-01",
      through: "2026-12-01",
      recent: n,
    };
    const q = query(
      { ...blank(), opponent: b, cohorts: { [b]: sample } },
      true,
    )!;
    expect(q.cohorts![b].endAt).toBe("2026-12-02T00:00:00.000Z");
    const result = resolve(dir, q, presets, new Map());
    expect(
      result.samples.filter((_, i) => i % 2 === 0).map((x) => x.sid),
    ).toEqual(dir.series.slice(1, n + 1).map((r) => r.id));
    expect(restored(undefined, q).cohorts[b].through).toBe(sample.through);
  },
);
test("direct requires a shared instance and independent histories retain their own dates", () => {
  const d = {
    ...blank(),
    own: a,
    opponent: b,
    cohorts: {
      [a]: { ...fresh(), from: "2026-12-02" },
      [b]: { ...fresh(), recent: 1 },
    },
  };
  const first = query(d, true)!;
  expect(
    resolve(dir, first, presets, new Map()).samples.map((x) => x.sid),
  ).toEqual(["1000", "1000", "999", "999"]);
  const direct = query(
    { ...d, direct: true, common: toggle(toggle(fresh(), "998"), "999", "1b") },
    true,
  )!;
  expect(
    resolve(dir, direct, presets, new Map()).samples.map((x) => [
      x.sid,
      x.mapId,
      x.team,
    ]),
  ).toEqual([
    ["998", "2a", "1"],
    ["998", "2a", "2"],
    ["998", "2b", "1"],
    ["998", "2b", "2"],
    ["999", "1b", "1"],
    ["999", "1b", "2"],
  ]);
  expect(() =>
    resolve(
      dir,
      query(
        { ...d, direct: true, common: toggle(fresh(), "999", "2b") },
        true,
      )!,
      presets,
      new Map(),
    ),
  ).toThrow();
  expect(query(d, true)).toEqual(first);
});
test("no implicit substitution, no 501 and no cross-boundary fields", () => {
  const d = {
    ...blank(),
    own: a,
    opponent: "vct:A",
    cohorts: {
      [a]: { ...fresh(), filters: { player: "private sentinel" } },
      "vct:A": fresh(),
    },
  };
  const server = query(d, false)!;
  expect(JSON.stringify(server)).not.toMatch(/device:|private sentinel/);
  expect(() =>
    selectionRead("resolve", query(d, true)!, new AbortController().signal),
  ).toThrow("403");
  expect(Object.keys(focuses)).toHaveLength(7);
  for (const recent of [0, 501, NaN, 4.1]) {
    expect(() =>
      query({ ...d, cohorts: { [a]: { ...fresh(), recent } } }, true),
    ).toThrow();
  }
});
test("same names stay separate and unavailable branding never crosses a layout or grant", () => {
  const teams = ["2", "1", "3"].map((id) => ({
    id,
    source: "source",
    name: "Same",
    count: id === "3" ? 2 : 1,
    region: "Americas",
  }));
  expect(sorted(teams, "same").map((t) => t.id)).toEqual(["3", "1", "2"]);
  const x = {
    id: "1",
    kind: "map" as const,
    source: "source",
    patch: "p",
    revision: "1",
  };
  const pin = {
    ...x,
    path: "/brand/asset.png",
    width: 100,
    height: 100,
    variant: "thumb",
    sha256: "0".repeat(64),
    patches: ["p"],
    authorized: true,
    until: 10,
  };
  expect(asset(x, [pin], 9).file).toBe(pin);
  expect(asset(x, [pin], 10).reason).toBe("Expired");
  expect(asset(x, [{ ...pin, authorized: false }], 9).reason).toBe(
    "Permission denied",
  );
  for (const change of [
    { id: "2" },
    { revision: "2" },
    { source: "other" },
    { patch: "q" },
  ])
    expect(asset({ ...x, ...change }, [pin], 9).file).toBeUndefined();
});
