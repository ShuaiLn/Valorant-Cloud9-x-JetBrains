import { test, expect } from "vitest";
import { merge, rank } from "../findings/merge";
import { runtime } from "../findings/runtime";
import { inspect, analyze, pages, unpack } from "./model";
import { segments } from "./Plots";
import { destination } from "./Details";
import { sample } from "../../../e2e/intelligenceSample";
test("detail counts unique units and binds contrary rounds only inside the stratum", async () => {
  const rows = [
    sample(1),
    sample(2, false),
    sample(3, false),
    sample(1, true, "B"),
  ];
  const items = rank(await merge(rows), "general");
  const x = items.find((i) => i.sentence.startsWith("Won"))!;
  const d = inspect(rows, items, x, 0, true);
  expect([
    x.opportunities?.size,
    d.series,
    d.events,
    d.contrary.length,
  ]).toEqual([3, 2, 2, 1]);
  expect(d.contrary[0].moments[0]).toMatchObject({
    round: 2,
    eventId: "e2",
    actor: "P0",
  });
  expect(d.related.length).toBeGreaterThan(0);
});
test("scope, interrupted access and method changes deny detail and analytical pages", async () => {
  const input = [sample(1)];
  const engine = runtime();
  const read = (v: object, scope = "one", ensure = () => {}) =>
    engine.read(
      { focus: "general", ...v },
      scope,
      true,
      input,
      ensure,
      () => 0,
    );
  const page = await read({});
  if (!page.rows) throw Error();
  const v = { revision: page.revision, id: page.rows[0].id };
  await expect(read({ ...v, focus: "attack" })).rejects.toThrow();
  await expect(read(v, "two")).rejects.toThrow();
  await expect(read({ analysis: {} })).rejects.toThrow();
  await expect(
    read({ ...v, analysis: { sid: "missing", mapId: "M" } }),
  ).rejects.toThrow();
  await expect(
    read(v, "one", () => {
      throw Error("expired");
    }),
  ).rejects.toThrow();
});
test("historical rates preserve side, prior dates, player axes, follow-ups and incomplete money", () => {
  const rows = [sample(1), sample(2, false), sample(3), sample(1, true, "B")];
  rows[0].contribution!.balances![0][0] = null;
  const a = analyze(rows, [], { side: "Attack" }, true);
  expect(a.axes[0]).toMatchObject({ w: 1, n: 2 });
  expect(a.priorSeries).toBe(1);
  expect(a.rounds.map((r) => r.money)).toEqual([null, 500]);
  expect(a.windows.map((w) => w.w)).toEqual([0, 2, 2]);
  expect(a.groups.picks.find((p) => p.agent === "A4")?.nonMirror.n).toBe(4);
  const p = analyze(rows, [], { player: "p0" }, true);
  expect(p.axes.map((v) => v.value)).toEqual([0, 1, null, 0, 1, null]);
  expect(p.rounds[0].value).toBe(500);
  expect(segments([0, 1, null, 0])).toEqual([
    [0, 1],
    [3, 0],
  ]);
  expect(segments([null, null, null])).toEqual([]);
  expect(segments([1, 1, 1])).toHaveLength(3);
});
test("linked pages split long rounds without losing events or exceeding the envelope", () => {
  const r = sample(1);
  r.casts = Array.from({ length: 501 }, () => r.casts[0]);
  const a = analyze([r], [], {}, true);
  const parts = pages(a);
  expect(parts.length).toBeGreaterThan(5);
  expect(
    parts.every(
      (p) => new TextEncoder().encode(JSON.stringify(p)).length <= 524288,
    ),
  ).toBe(true);
  expect(unpack(parts)).toEqual(a);
  expect(() => unpack(parts.slice(0, -1))).toThrow();
  expect(() => unpack([parts[0], ...parts.slice(2)])).toThrow();
  expect(() => unpack([...parts.slice(0, -2), parts.at(-1)!])).toThrow();
  expect(() => unpack([parts[0], ...parts])).toThrow();
  expect(() =>
    unpack([parts[0], parts[2], parts[1], ...parts.slice(3)]),
  ).toThrow();
});
test("primary destinations distinguish combat, team and objective branches", () => {
  expect(
    [
      "death",
      "trade",
      "rotation",
      "sequence",
      "loadout",
      "operator",
      "retake",
      "lineup",
    ].map(destination),
  ).toEqual([6, 6, 1, 3, 5, 4, 7, 2]);
});

test("missing sequence leader never redirects a jump to its follower", async () => {
  const r = sample(1);
  const evidence = r.contribution!;
  evidence.facts[0].related = ["follower"];
  evidence.marks![0].eventId = "follower";
  const items = rank(await merge([r]), "general");
  expect(inspect([r], items, items[0], 0, true).support[0].moments).toEqual([]);
});

test("future maps cannot contribute to the selected historical view", () => {
  const past = sample(1, true, "B");
  const a = analyze([sample(1), past], [], { sid: "B", mapId: "M" }, true);
  expect(a.priorSeries).toBe(0);
  expect(a.trend.map((t) => t.sid)).toEqual(["B"]);
  expect(a.groups.eligible).toBe(1);
  expect(a.rounds[0].signals[0]).toBe(true);
});
