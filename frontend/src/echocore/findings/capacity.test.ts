import { test, expect } from "vitest";
import { createHash } from "node:crypto";
import { Capacity, hard, level, target, pack, unpack } from "./capacity";
import {
  boundedRequest,
  boundedReply,
  eventRequests,
  wireBytes,
} from "../services/envelope";
import { merge, rank, type Input } from "./merge";
import { runtime } from "./runtime";
import { sample } from "../../../e2e/intelligenceSample";

test("AT-BUDGET independent wire, page and analytical boundaries", () => {
  for (const guard of [boundedRequest, boundedReply]) {
    const at = { value: "é".repeat(262138) };
    expect(wireBytes(at)).toBe(524288);
    expect(guard(at)).toBe(at);
    expect(() => guard({ value: at.value + "!" })).toThrow("storage");
  }
  for (const n of [99, 100, 101]) {
    const rows = Array.from({ length: n }, (_, index) => ({ index }));
    const pages = [...eventRequests({ round: 3 }, rows)];
    expect(pages.map((p) => p.events.length)).toEqual(
      n === 101 ? [100, 1] : [n],
    );
    expect(pages.flatMap((p) => p.events)).toEqual(rows);
  }
  expect([
    ...eventRequests({}, ["a".repeat(300000), "b".repeat(300000)]),
  ]).toHaveLength(2);
  expect(() => [...eventRequests({}, ["a".repeat(524288)])]).toThrow("storage");
  expect([7340032, 7340033, 8388608].map(level)).toEqual([
    "within",
    "investigate",
    "investigate",
  ]);
  expect(() => level(8388609)).toThrow("storage");
  const c = new Capacity();
  c.set("A", target);
  c.set("index", target, "A");
  expect(c.total).toBe(target);
  c.set("B", hard - target);
  expect(() => c.set("B", hard - target + 1)).toThrow("storage");
  expect(c.snapshot()).toMatchObject({
    peak: hard,
    headroom: 0,
    owners: { index: target, B: hard - target },
  });
});
test("short and compressed evidence both round trip with counted storage", async () => {
  for (const len of [10, 254, 255, 1000]) {
    const meter = new Capacity(),
      value = "x".repeat(len),
      block = await pack(value, meter);
    expect(block[0]).toBe(len <= 254 ? 34 : 31);
    meter.set("evidence", block.byteLength);
    expect(await unpack(block, meter)).toBe(value);
    expect(meter.snapshot()).toMatchObject({
      total: block.byteLength,
      scratch: 0,
    });
  }
});
test("Economy overflow blocks publication, retains the input and admits only lossless reconstruction", async () => {
  const meter = new Capacity();
  meter.set("rank", 7643072);
  expect(7643072 + 998571 - hard).toBe(253035);
  expect(() => meter.set("projection", 998571)).toThrow("storage");
  expect(meter.total).toBe(7643072);
  const rows = Array.from({ length: 31 }, (_, i) => ({
    i,
    values: Array(120).fill("Economy"),
  }));
  const block = await pack(rows, meter);
  meter.set("projection", block.byteLength);
  expect(await unpack(block, meter)).toEqual(rows);
  const engine = runtime();
  const read = (base: number) =>
    engine.read(
      { focus: "general" },
      "scope",
      true,
      [sample(1)],
      () => {},
      () => base,
    );
  await expect(read(hard)).rejects.toThrow("storage");
  expect(engine.meter.snapshot()).toMatchObject({
    owners: { evidence: hard },
    scratch: 0,
  });
  expect((await read(0)).rows).toHaveLength(1);
});

function row(s: number, n: number, patterns: string[]) {
  const r = sample(n, true, "S" + s);
  r.side = "Attack";
  const c = r.contribution!;
  c.facts = patterns.map((predicate) => ({
    ...c.facts[0],
    predicate,
    phrase: predicate,
  }));
  return r;
}
// Independent identities, support and scores for the registered population.
// No local top-k filter can find the shared winner.
function identity(predicate: string) {
  const context = JSON.stringify([
    "T",
    "Valley",
    "1",
    "Attack",
    ["A0", "A1", "A2", "A3", "A4"],
  ]);
  const key = JSON.stringify([
    "grid",
    "observed-2",
    context,
    "opening",
    "p0",
    "",
    predicate,
  ]);
  return createHash("sha256").update(JSON.stringify(key)).digest("hex");
}
test("five-series exact rank, pooled units, interruptions, duplicates and replay", async () => {
  const rivals = Array.from({ length: 15 }, (_, i) => "r" + i);
  const groups = Array.from({ length: 5 }, (_, s) =>
    Array.from({ length: 10 }, (_, i) =>
      row(s, i + 1, [
        ...(i < 4 ? ["shared"] : []),
        ...(i < 5 ? rivals.slice(3 * s, 3 * s + 3) : []),
      ]),
    ),
  );
  const expected = [identity("shared"), ...rivals.map(identity).sort()];
  for (const g of groups)
    expect(rank(await merge(g), "general")[3].id).toBe(expected[0]);
  for (const order of [
    [0, 1, 2, 3, 4],
    [4, 3, 2, 1, 0],
    [2, 0, 4, 1, 3],
  ]) {
    for (const step of [1, 3, 5]) {
      const rows: Input[] = [];
      let engine = runtime();
      const read = (final: boolean, ensure = () => {}, extra = {}) =>
        engine.read(
          { focus: "general", ...extra },
          String(rows.length),
          final,
          rows,
          ensure,
          () => 0,
        );
      for (let i = 0; i < order.length; i += step) {
        const part = order.slice(i, i + step).flatMap((s) => groups[s]);
        rows.push(...part, ...part);
        const pending = await read(false);
        expect(pending.rows?.every((x) => x.score === null)).toBe(true);
        await expect(
          read(true, () => {
            throw Error("cancelled");
          }),
        ).rejects.toThrow("cancelled");
        if (i === 0) engine = runtime();
      }
      const actual = rank(await merge(rows), "general");
      const a = actual[0].result.lower,
        b = actual[1].result.lower;
      expect(3n * (a[0] * b[1] - b[0] * a[1])).toBe(38n * a[1] * b[1]);
      const units = groups
        .flat()
        .map((r) => JSON.stringify([r.sid, "M", "T", r.round]));
      for (const entry of actual) {
        expect(entry.opportunities).toEqual(new Set(units));
        expect(entry.positive.size).toBe(entry.id === expected[0] ? 20 : 5);
      }
      const page = await read(true);
      expect(page.rows?.map((x) => x.id)).toEqual(expected);
      expect(await read(true)).toEqual(page);
      const detail = await read(true, () => {}, {
        id: expected[0],
        revision: page.revision,
      });
      expect(detail).toMatchObject({
        known: 20,
        total: 50,
        observed: 20,
        next: 8,
      });
      const pool = [
        row(1, 1, ["p"]),
        row(1, 2, []),
        ...groups[0].map((_, i) => row(2, i + 1, i < 9 ? ["p"] : [])),
      ];
      if (order[0] !== 0) pool.reverse();
      const [pooled] = await merge([...pool, ...pool]);
      expect([pooled.positive.size, pooled.opportunities!.size]).toEqual([
        10, 12,
      ]);
      expect(pooled.base.components.frequency).toEqual([1000n, 12n]);
      expect(10 / 12).not.toBe((1 / 2 + 9 / 10) / 2);
    }
  }
});

test("cached reconstruction matches the uncompressed reader for every focus and evidence link", async () => {
  const { analyze, inspect, pages } = await import("../intelligence/model");
  const input = [sample(1), sample(2, false), sample(3), sample(1, true, "B")];
  input[1].contribution!.balances![0][0] = null;
  const population = await merge(input);
  const engine = runtime();
  let dictionary = 0;
  for (const focus of [
    "general",
    "attack",
    "defense",
    "operator",
    "utility",
    "economy",
    "composition",
  ] as const) {
    const original = rank(population, focus);
    const read = (q: object) =>
      engine.read(
        { focus, ...q },
        "group",
        true,
        input,
        () => {},
        () => 0,
      );
    const first = await read({});
    if (!first.rows) throw Error();
    const revision = first.revision;
    expect(first.rows).toEqual(
      original.map((x) => ({
        id: x.id,
        sentence: x.sentence,
        score: x.result.display,
      })),
    );
    const owners = engine.meter.snapshot().owners;
    dictionary ||= owners.dictionary;
    expect(owners.dictionary).toBe(dictionary);
    for (const item of original) {
      const detail = await read({ revision, id: item.id });
      const wire = (v: unknown) => JSON.parse(JSON.stringify(v));
      expect(wire(detail)).toMatchObject(
        wire(inspect(input, original, item, 0, true)),
      );
      expect(detail).toMatchObject({
        links: item.examples.map(({ sid, mapId, round, index, eventId }) => ({
          sid,
          mapId,
          round,
          index,
          eventId,
        })),
      });
    }
    for (const analysis of [{}, { player: "p0" }, { side: "Attack" }]) {
      const expected = pages(analyze(input, original, analysis, true));
      for (const [offset, part] of expected.entries()) {
        const request = { focus, revision, analysis, offset };
        const got = await (engine.cached(
          request,
          "group",
          () => {},
          () => 0,
        ) ?? read(request));
        expect(JSON.stringify(got)).toBe(JSON.stringify({ ...part, revision }));
        expect(
          engine.cached(
            request,
            "other",
            () => {},
            () => 0,
          ),
        ).toBeUndefined();
        expect(() =>
          engine.cached(
            request,
            "group",
            () => {
              throw Error("expired");
            },
            () => 0,
          ),
        ).toThrow("expired");
      }
    }
  }
  engine.invalidateFindings();
  expect(engine.meter.snapshot()).toMatchObject({
    total: 0,
    scratch: 0,
    owners: {},
  });
});
