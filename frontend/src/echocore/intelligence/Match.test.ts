import { expect, test } from "vitest";
import { sample } from "../../../e2e/intelligenceSample";
import { composition } from "../../scouting";
import { analyze, pages, unpack } from "./model";
import { branches, progression } from "./Match";
import { linked } from "./RoundStrip";
import { merge, rank } from "../findings/merge";
const row = (i: number, sid = "A") => ({
  ...sample(i, i !== 2, sid),
  opponent: "O",
  side: "Attack",
});
test("pool distinct game-round identities over permutations and retransmissions", () => {
  const rows = [
    row(1),
    row(2),
    ...Array.from({ length: 10 }, (_, i) => row(i + 1, "B")),
  ];
  for (const r of rows.filter((r) => r.sid === "B")) {
    const [p, q] = r.people;
    [p.agent, q.agent] = [q.agent, p.agent];
    r.against.reverse();
  }
  for (const order of [
    rows,
    rows.slice().reverse(),
    rows.slice().sort((a, b) => ((a.round * 7) % 11) - ((b.round * 7) % 11)),
  ])
    for (const step of [1, 3, 5]) {
      const pool = order.flatMap((v, i) =>
        i % step ? [v] : [v, structuredClone(v)],
      );
      const a = unpack(
        pages(analyze(pool, [], { team: "T", sid: "A", mapId: "M" }, true)),
      );
      expect(a.groups.groups).toHaveLength(1);
      expect(a.groups.groups[0]).toMatchObject({
        n: 2,
        wins: { w: 10, n: 12, value: 10 / 12 },
      });
    }
  const r = row(3);
  const other = composition([
    ...rows,
    { ...r, won: null },
    { ...r, side: "Defense", round: 4 },
    { ...r, team: "O", opponent: "T" },
    { ...r, against: r.against.slice(1), round: 5 },
    { ...r, round: 6, against: r.people.map((p) => p.agent).reverse() },
  ]);
  expect(other.groups).toHaveLength(4);
  expect(other.groups.find((g) => g.n === 2)?.wins).toMatchObject({
    w: 10,
    n: 12,
    excluded: 1,
  });
  expect(other.partial).toHaveLength(1);
  expect(other.groups.filter((g) => g.mirror)).toHaveLength(1);
  expect(composition([r, { ...r, won: !r.won }]).groups[0].wins.n).toBe(0);
});
test("known scores across a gap, unknown result and actual OT sides", () => {
  const parts = progression([
    { ...row(1) },
    { ...row(2), won: null },
    row(4),
    { ...row(25), side: "Defense" },
  ]);
  expect(parts.map((r) => [r.w, r.l, r.missing])).toEqual([
    [1, 0, 0],
    [1, 0, 1],
    [2, 0, 2],
    [3, 0, 22],
  ]);
});
test("source order, simultaneous ticks, related duplicates, missing clocks and non-events", () => {
  const r = row(4),
    c = r.contribution!,
    f = c.facts[0],
    m = c.marks![0];
  c.facts = ["retake", "opening", "spike", "rotation", "opening"].map(
    (family, index) => ({
      ...f,
      eventId: "m" + index,
      index,
      family,
      related: index ? [] : ["m2"],
    }),
  );
  c.marks = [2, 1, 0, 3, 4].map((index) => ({
    ...m,
    index,
    eventId: "m" + index,
    tick:
      index === 4 ? undefined : String(9007199254740992n + BigInt(index === 0)),
  }));
  const b = branches(unpack(pages(analyze([r], [], {}, true))).rounds[0]);
  expect(b.ordered.map((e) => [e.event.index, e.tie])).toEqual([
    [1, true],
    [2, true],
    [0, false],
  ]);
  expect(b.unknown.map((e) => e.event.index)).toEqual([4]);
});
test("direct team and round before truncation with seven qualifying patterns", async () => {
  const rows = Array.from({ length: 8 }, (_, i) => row(i + 1));
  for (const r of rows) {
    const c = r.contribution!,
      f = c.facts[0];
    c.facts = Array.from({ length: r.round === 4 ? 7 : 9 }, (_, i) => ({
      ...f,
      predicate: (r.round === 4 ? "active" : "inactive") + i,
    }));
  }
  const items = rank(await merge(rows), "general");
  const all = items.filter(
    (x) => x.examples.some((e) => e.round === 4) && x.result.display != null,
  );
  expect(all.length).toBe(7);
  const a = analyze(rows, [...items, ...items], {}, true);
  expect(linked(a.scoped!, [4]).map((r) => r.id)).toEqual(
    all.slice(0, 5).map((r) => r.id),
  );
  expect(linked(a.scoped!, [9])).toEqual([]);
  expect(analyze(rows, items, {}, false).scoped?.links).toEqual([]);
});
