import { expect, test } from "vitest";
import { sample } from "../../../e2e/intelligenceSample";
import { merge, rank, validatePage, automatic, type Page } from "./merge";
import { inspect } from "../intelligence/model";
import { runtime } from "./runtime";
import { ratio, compare, score, prepare } from "./reference";
import { bookmark, empty, purge } from "../briefing/draft";
import { createHash } from "node:crypto";

test("AT-SCORE compares exact fractions before half-even presentation and preserves zero", () => {
  const entry = (value: number, id: string) => {
    const base = prepare({
      impact: ratio(20),
      evidence: ratio(50),
      frequency: ratio(50),
      quality: ratio(100),
    });
    const result = score(base, ratio(value, 15));
    return {
      id,
      base,
      result,
      effective: ratio(5),
      first: {
        start: "0",
        sid: "s",
        mapId: "m",
        round: 1,
        tick: "0",
        ordinal: 0,
      },
    };
  };
  const a = entry(701, "a"),
    b = entry(749, "b");
  expect([a.result.display, b.result.display]).toEqual([48, 48]);
  expect(compare(a, b)).toBeGreaterThan(0);
  const known = entry(0, "z"),
    missing = entry(0, "a");
  missing.base.components.frequency = null;
  expect(compare(known, missing)).toBeLessThan(0);
  const base = prepare({
    impact: null,
    evidence: ratio(50),
    frequency: ratio(40),
    quality: null,
  });
  expect(score(base, null).display).toBe(18);
  for (const mask of Array.from({ length: 32 }, (_, i) => i)) {
    const [impact, evidence, frequency, relevance, quality] = [
      20, 70, 90, 80, 100,
    ].map((v, i) => (mask & (1 << i) ? ratio(v) : null));
    const actual = score(
      prepare({ impact, evidence, frequency, quality }),
      relevance,
    );
    const sum = [6, 14, 18, 12, 15].reduce(
      (a, v, i) => a + ((mask >> i) & 1) * v,
      0,
    );
    const missing = [30, 20, 20, 15, 15].reduce(
      (a, v, i) => a + (1 - ((mask >> i) & 1)) * v,
      0,
    );
    expect(actual.display).toBe(mask & 2 && mask & 5 ? sum : null);
    expect(actual.upper[0]).toBe(BigInt(sum + missing) * actual.upper[1]);
  }
});
test("AT-TOP seven eligible, aliases and two contextual observations survive order and paging", async () => {
  const rounds = Array.from({ length: 7 }, (_, i) => {
    const r = sample(i + 1);
    r.side = "Attack";
    const c = r.contribution!,
      f = c.facts[0];
    c.facts = Array.from({ length: 7 - i }, (_, j) => ({
      ...f,
      predicate: "p" + j,
      phrase: "Pattern " + j,
    }));
    return r;
  });
  const first = rounds[0],
    extra = structuredClone(first),
    c = extra.contribution!,
    f = c.facts[0];
  c.facts = [
    { ...f, phrase: "Pattern 0 alias" },
    { ...f, family: "loadout", phrase: "Team equipment", predicate: "4000" },
    { ...f, family: "operator", phrase: "Held an Operator", pool: undefined },
  ];
  const entries = [...rounds, extra, extra];
  const expected = Array.from({ length: 7 }, (_, i) => {
    const ctx = JSON.stringify([
      "T",
      "Valley",
      "1",
      "Attack",
      ["A0", "A1", "A2", "A3", "A4"],
    ]);
    const id = JSON.stringify([
      "grid",
      "observed-2",
      ctx,
      "opening",
      "p0",
      "",
      "p" + i,
    ]);
    return createHash("sha256").update(JSON.stringify(id)).digest("hex");
  });
  for (const rows of [
    entries,
    [...entries].reverse(),
    [extra, ...rounds.slice(3), ...rounds.slice(0, 3)],
  ]) {
    const all = await merge(rows),
      items = rank(all, "general");
    expect(items.filter((i) => i.rank).map((i) => i.id)).toEqual(expected);
    expect(items.slice(7).map((x) => x.result.display)).toEqual([null, null]);
    expect(items[0].examples).toHaveLength(7);
    expect(items[0].first.aliases).toContain("Pattern 0 alias");
    const engine = runtime();
    const page = validatePage(
      (await engine.read(
        { focus: "general" },
        "scope",
        true,
        rows,
        () => {},
        () => 0,
      )) as Page,
    );
    expect([page.population, page.ranked]).toEqual([9, 7]);
    expect(automatic(page).map((r) => r.id)).toEqual(expected.slice(0, 5));
    expect(() => validatePage({ ...page, ranked: 8 })).toThrow("invalid");
    expect(rank(all, "attack").map((i) => [i.id, i.positive])).toEqual(
      items.map((i) => [i.id, i.positive]),
    );
  }
});
test("a lineup counts distinct team maps even with duplicate round anchors", async () => {
  const make = (sid: string, n: number) => {
    const r = sample(n, true, sid);
    r.map = "Lotus";
    r.name = "Cloud9";
    const c = r.contribution!,
      f = c.facts[0];
    c.eligible = c.tested = ["lineup"];
    c.facts = ["ABCDE", "EDCBA"].map((a) => ({
      ...f,
      family: "lineup",
      subject: "T",
      pool: "lineup",
      predicate: JSON.stringify([...a]),
      phrase: "Cloud9 fielded five agents",
    }));
    return r;
  };
  const a = make("a", 1),
    b = make("a", 2),
    c = make("b", 1);
  expect(rank(await merge([a, b]), "general")[0].rank).toBeNull();
  const items = rank(await merge([a, b, c]), "general");
  expect(items).toHaveLength(1);
  expect(items[0].sentence).toBe(
    "Cloud9 used the same five-agent lineup in 2 of 2 observed Lotus maps.",
  );
  expect(inspect([a, b, c], items, items[0], 0, true)).toMatchObject({
    events: 3,
    maps: 2,
    rounds: 3,
    series: 2,
    recurring: false,
  });
});
test("conflicts, gaps, incomplete batches and unsupported relationships cannot publish a priority", async () => {
  const a = sample(1),
    b = sample(1, false);
  expect(
    rank(await merge([a, b]), "general").every(
      (i) => !i.rank && i.reason === "Conflicting observations",
    ),
  ).toBe(true);
  const c = sample(2, false);
  c.contribution!.eligible = [];
  const items = rank(await merge([a, c]), "general");
  const d = inspect([a, c], items, items[0], 0, true);
  expect(d.contrary).toEqual([]);
  expect(d.related).toEqual([]);
  const engine = runtime();
  const pending = (await engine.read(
    { focus: "general" },
    "k",
    false,
    [a, c],
    () => {},
    () => 0,
  )) as Page;
  expect(automatic(pending)).toEqual([]);
  const row = {
    id: items[0].id,
    sentence: items[0].sentence,
    score: items[0].result.display,
  };
  const ref = {
    scope: "test",
    revision: "rev",
    anchor: d.support[0].moments[0],
    until: 5,
    qualifier: "One series",
  };
  const draft = bookmark(
    bookmark(empty("test"), row, undefined, ref),
    row,
    undefined,
    ref,
  );
  expect(draft.items).toHaveLength(1);
  expect(draft.items[0].evidence).toEqual(ref);
  expect(purge(draft, 5).items).toHaveLength(0);
  expect(purge({ ...draft, scope: "other" }, 1).items).toHaveLength(0);
});

test("AT-SCORE grounded opportunity prose across illustrative families", async () => {
  const review = async (
    family: string,
    predicate: string,
    positive: number,
    total: number,
  ) => {
    const rows = Array.from({ length: total }, (_, i) => {
      const r = sample(i + 1);
      r.side = family === "opening" ? "Attack" : "Defense";
      const c = r.contribution!,
        f = c.facts[0];
      const pool = family === "operator" ? undefined : family;
      c.eligible = c.tested = pool ? [pool] : [];
      c.facts =
        i < positive
          ? [{ ...f, family, predicate, pool, phase: "after the plant" }]
          : [];
      if (family === "utility") r.casts[0].windows[0] = i < 4;
      if (family === "operator" && i === 0)
        c.history = {
          changes: [["p0", "Purchase", "Operator", 4700]],
        } as unknown as typeof c.history;
      return r;
    });
    const items = rank(await merge(rows), "general");
    return inspect(rows, items, items[0], 0, true);
  };
  expect((await review("opening", "false", 4, 6)).observation).toBe(
    "P0 was the first player eliminated in 4 of 6 comparable attack rounds.",
  );
  expect((await review("retake", "Defused", 2, 5)).observation).toBe(
    "P0 defused the Spike in 2 of 5 observed defending post-plants.",
  );
  expect((await review("trade", "converted", 3, 5)).observation).toBe(
    "Teammates traded 3 of 5 classifiable deaths of P0.",
  );
  const space = await review("convergence", "cell", 3, 6);
  expect(space.observation).toBe(
    "Two teammates converged within two seconds in 3 of 6 comparable rounds.",
  );
  expect(space.contrary.map((c) => c.round)).toEqual([4, 5, 6]);
  expect((await review("utility", "Flash", 10, 10)).observation).toBe(
    "A team kill followed 4 of 10 eligible casts within three seconds.",
  );
  expect((await review("operator", "held", 2, 2)).observation).toBe(
    "P0 held an Operator in 2 observed rounds. Confirmed purchases in those rounds · 1.",
  );
});
