import { test, expect } from "vitest";
import {
  resolve,
  localBrands,
  type Directory,
  type Series,
} from "../device-scope";
import {
  blank,
  query,
  fresh,
  sorted,
  resultRow,
  toggle,
  restored,
  focuses,
} from "./selection/model";
import { asset } from "./selection/Assets";

test("public branding needs a unique dated roster and expires without modifying private data", () => {
  const day = "2026-12-21",
    now = Date.parse(day),
    players = ["a", "b", "c", "d", "e"];
  const game = (id: string) =>
    ({
      date: day,
      maps: [
        {
          sides: { [id]: "Red" },
          participants: players.map((name) => ({
            teamId: id,
            team: "Example",
            name,
          })),
        },
      ],
    }) as Series;
  const row = {
    name: "Example",
    players,
    day,
    until: now + 1,
    confidence: "verified" as const,
    aliases: ["Former"],
    region: "East",
  };
  const local = game("one");
  const before = JSON.stringify(local);
  expect(localBrands([local], [row], now).one.aliases).toEqual(["Former"]);
  expect(localBrands([local], [row, row], now)).toEqual({});
  expect(localBrands([local, game("two")], [row], now)).toEqual({});
  expect(
    localBrands([local], [{ ...row, players: players.slice(0, 4) }], now),
  ).toEqual({});
  expect(localBrands([local], [{ ...row, day: "2026-12-20" }], now)).toEqual(
    {},
  );
  expect(localBrands([local], [row], now + 1)).toEqual({});
  expect(JSON.stringify(local)).toBe(before);
});

test("dated source order survives roster reversal, missing and zero scores", () => {
  const game = {
    id: "one",
    name: "lotus",
    names: ["Former", "Away"],
    participantIds: ["9", "1"],
    scores: [0, 13],
  };
  expect(resultRow(game, ["Away", "Current"]).label).toBe(
    "Lotus · Former 0 – 13 Away",
  );
  expect(
    resultRow({ ...game, scores: [null, 13], score: "10 – 13" }).score,
  ).toBe("");
  expect(resultRow({ ...game, participantIds: ["1", "1"] }).score).toBe("");
  expect(
    resultRow({ ...game, name: "", scores: undefined, score: "13 – 0" }).label,
  ).toBe("Former 13 – 0 Away");
});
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
  const stored = {
    ...pin,
    kind: "team" as const,
    path: "/api/v1/selection/assets/" + "a".repeat(64) + ".png",
  };
  expect(asset(stored, [stored], 9).file).toBe(stored);
  const restricted = { ...stored, source: "GRID Starter · on device" };
  expect(asset(restricted, [restricted], 9).file).toBeUndefined();
  expect(asset(x, [{ ...pin, path: stored.path }], 9).file).toBeUndefined();
  expect(asset(x, [pin], 10).reason).toBe("Expired");
  expect(asset(x, [{ ...pin, until: NaN }], 9).file).toBeUndefined();
  expect(asset(x, [{ ...pin, width: 0 }], 9).file).toBeUndefined();
  expect(
    asset(x, [{ ...pin, path: "https://untrusted.invalid/test.png" }], 9).file,
  ).toBeUndefined();
  expect(
    asset(
      { ...x, asOf: "2026-01-01" },
      [{ ...pin, validFrom: "2026-01-02" }],
      9,
    ).file,
  ).toBeUndefined();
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
