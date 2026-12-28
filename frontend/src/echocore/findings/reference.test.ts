import { test, expect } from "vitest";
import { createHash } from "node:crypto";
import {
  prepare,
  ratio,
  score,
  cmp,
  relevance,
  round,
  support,
  type Focus,
} from "./reference";
import { merge, rank, automatic, type Input } from "./merge";
import { collect, type Fact } from "./observations";

test("all 32 masks, including supported zero, exact upper bound and half-even", () => {
  for (let mask = 0; mask < 32; mask++) {
    const [impact, evidence, frequency, relation, quality] = [
      0, 50, 40, 100, 80,
    ].map((n, i) => (mask & (1 << i) ? ratio(n) : null));
    const result = score(
      prepare({ impact, evidence, frequency, quality }),
      relation,
    );
    const total = [0, 10, 8, 15, 12].reduce(
      (s, v, i) => s + (mask & (1 << i) ? v : 0),
      0,
    );
    expect(cmp(result.lower, ratio(total))).toBe(0);
    expect(
      cmp(
        result.upper,
        ratio(
          total +
            [30, 20, 20, 15, 15].reduce(
              (s, v, i) => s + (mask & (1 << i) ? 0 : v),
              0,
            ),
        ),
      ),
    ).toBe(0);
    expect(result.display).toBe(mask & 2 && mask & 5 ? total : null);
  }
  expect([round(ratio(5, 2)), round(ratio(7, 2))]).toEqual([2, 4]);
  expect(cmp(support([2, 2, 2, 2, 2]).evidence!, ratio(50))).toBe(0);
  expect(support([]).evidence).toBeNull();
  expect(() => ratio(NaN)).toThrow();
  const base = {
    evidence: ratio(70),
    frequency: ratio(90),
    quality: ratio(100),
  };
  for (const impact of [null, ratio(20)])
    expect(score(prepare({ ...base, impact }), ratio(80)).display).toBe(
      impact ? 65 : 59,
    );
});
test("direct, contextual, confirmed unrelated, unknown", () => {
  const tags = {
    classified: true,
    direct: ["utility" as Focus],
    contextual: ["attack" as Focus],
  };
  expect(relevance("utility", tags)).toEqual(ratio(100));
  expect(relevance("attack", tags)).toEqual(ratio(50));
  expect(relevance("economy", tags)).toEqual(ratio(0));
  expect(relevance("general", { ...tags, classified: false })).toBeNull();
});
function input(sid: string, n: number, keys: string[]): Input {
  const facts: Fact[] = keys.map((family, index) => ({
    family,
    index,
    subject: "team",
    predicate: family,
    phrase: family,
    phase: "",
    direct: [family === "a" ? "attack" : "economy"],
    contextual: [],
    eventId: family + n,
    tick: String(9007199254740993n + BigInt(n)),
    ordinal: index,
    related: [],
    pool: family === "fact" ? undefined : "round",
  }));
  return {
    sid,
    mapId: sid + "1",
    round: n,
    team: "team",
    map: "Map",
    side: "attack",
    lineup: "five",
    patch: "one",
    casts: [],
    contribution: {
      facts,
      eligible: ["round"],
      tested: ["round"],
      start: String(n),
    },
  } as unknown as Input;
}
test("identical scope, duplicate aliases, contrary cases, deterministic focus and order", async () => {
  const rows = [
    input("1", 1, ["a", "b", "fact"]),
    input("1", 2, ["a", "b"]),
    input("2", 1, ["a"]),
    input("2", 2, []),
  ];
  const merged = await merge([...rows, ...rows]);
  const sorted = rank(merged, "general");
  expect(sorted.map((x) => x.family)).toEqual(["a", "b", "fact"]);
  expect(sorted.map((x) => x.recurring)).toEqual([true, false, false]);
  expect(sorted.map((x) => x.rank)).toEqual([1, 2, null]);
  expect(sorted[0].examples.length).toBe(3);
  expect(sorted[0].opportunities?.size).toBe(4);
  expect(sorted[0].matched).toBeNull();
  expect(rank(merged, "economy")[0].family).toBe("b");
  expect(rank(merged, "general")).toEqual(sorted);
  expect(rank(await merge(rows.reverse()), "general").map((x) => x.id)).toEqual(
    sorted.map((x) => x.id),
  );
  const tie = rank(await merge([input("1", 1, ["b", "a"])]), "general");
  expect(tie[0].id < tie[1].id).toBe(true);
  expect(tie[0].result.display).toBe(tie[1].result.display);
});
test("global winner outside every local prefix, with independent frequency oracle", async () => {
  const rows: Input[] = [];
  for (let i = 0; i < 10; i++) {
    const winners = [0, 1, 2].map((j) => "local" + i + j);
    const local = [
      input(String(i), 1, [...winners, "global"]),
      input(String(i), 2, winners),
    ];
    expect(rank(await merge(local), "general")[3].family).toBe("global");
    rows.push(...local);
  }
  const ranked = rank(await merge([...rows, ...rows.slice(0, 4)]), "general");
  const winner = ranked[0];
  expect(winner.family).toBe("global");
  expect(cmp(winner.base.components.frequency!, ratio(50))).toBe(0);
  // Independently enumerate the full cohort. All local candidates tie.
  const units = rows.map((r) =>
    JSON.stringify([r.sid, r.mapId, r.team, r.round]),
  );
  const expected = new Map<string, string[]>();
  const context = JSON.stringify(["team", "Map", "one", "attack", ["five"]]);
  for (const [i, row] of rows.entries()) {
    for (const f of row.contribution!.facts) {
      const key = JSON.stringify([
        "grid",
        "observed-2",
        context,
        f.family,
        "team",
        "",
        f.family,
      ]);
      // The published ID hashes a JSON string containing the canonical key.
      const id = createHash("sha256").update(JSON.stringify(key)).digest("hex");
      expected.set(id, [...(expected.get(id) ?? []), units[i]]);
    }
  }
  const ids = [...expected.keys()].sort();
  ids.sort((a, b) => expected.get(b)!.length - expected.get(a)!.length);
  expect(ranked.map((item) => item.id)).toEqual(ids);
  for (const item of ranked) {
    expect(item.positive).toEqual(new Set(expected.get(item.id)));
    expect(item.opportunities).toEqual(new Set(units));
    expect(item.examples.map((e) => e.unit).sort()).toEqual(
      expected.get(item.id)!.sort(),
    );
  }
});
test("automatic briefing requires final scored prefix", () => {
  for (const n of [0, 1, 2, 3, 4, 5, 10, 100]) {
    const rows = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      score: i,
      sentence: "Observed play.",
    }));
    const page = { revision: "revision", rows, final: true, next: null };
    expect(automatic(page)).toEqual(rows.slice(0, 5));
    expect(automatic({ ...page, final: false })).toEqual([]);
  }
});
test("signed source ticks preserve cast identity and offsets across the epoch", async () => {
  const row = input("signed", 1, []);
  row.people = [
    {
      id: "p",
      name: "Blue",
      teamId: "team",
      agent: "Agent",
      opIndex: null,
      opening: null,
    } as Input["people"][number],
  ];
  row.actions = [];
  row.responses = [];
  row.casts = [1, 2].map(
    (index) =>
      ({
        index,
        player: "p",
        ability: "Smoke",
        phase: "Unknown",
      }) as Input["casts"][number],
  );
  const events = ["-1000000001", "-1", "999999999"].map((tickNs, index) => ({
    type: index ? "player-used-ability" : "round-ended-freezetime",
    eventId: "event" + index,
    ordinal: index + 10,
    action: { actor: "p" },
    tickNs,
  }));
  const contribution = collect(row, events, [], []);
  expect(contribution.start).toBe("-1000000001");
  expect(contribution.marks?.map((mark) => mark.offset)).toEqual([0, 1, 2]);
  expect(contribution.facts).toContainEqual(
    expect.objectContaining({ eventId: "event1", tick: "-1", ordinal: 11 }),
  );
  row.contribution = contribution;
  const items = rank(await merge([row]), "utility");
  expect(items.flatMap((item) => item.examples)).toContainEqual(
    expect.objectContaining({ eventId: "event1", tick: "-1", ordinal: 11 }),
  );
  for (const tickNs of ["--1", "-", "+1", "1.5", "1e3"]) {
    const invalid = events.slice(0, 2);
    invalid[1] = { ...invalid[1], tickNs };
    const bad = collect(
      { ...row, casts: row.casts.slice(0, 1) },
      invalid,
      [],
      [],
    );
    expect(bad.facts.some((fact) => fact.eventId === "event1")).toBe(false);
    expect(bad.marks?.find((mark) => mark.index === 1)?.offset).toBeUndefined();
  }
});
test("one authorized cast without windows stays unscored and identifiable", async () => {
  const row = input("one", 3, []);
  row.people = [
    {
      id: "p",
      name: "Blue",
      teamId: "team",
      agent: "Agent",
      opIndex: null,
      opening: null,
    } as Input["people"][number],
  ];
  row.actions = [];
  row.responses = [];
  row.casts = [
    {
      index: 0,
      player: "p",
      ability: "Smoke",
      phase: "Unknown",
    } as Input["casts"][number],
  ];
  row.contribution = collect(
    row,
    [{ eventId: "cast", tickNs: "123", ordinal: 7, action: { actor: "p" } }],
    [],
    [],
  );
  const [result] = rank(await merge([row]), "utility");
  expect(result.first).toMatchObject({
    eventId: "cast",
    index: 0,
    tick: "123",
    ordinal: 7,
  });
  expect(result.rank).toBeNull();
  expect(result.result.display).toBeNull();
});

import { runtime } from "./runtime";
test("bounded pages, scope binding, revocation and complete incremental ordering", async () => {
  for (const n of [1, 5, 10, 11, 25, 50, 100, 101, 500, 501]) {
    const inputs = Array.from({ length: n }, (_, i) =>
      input(String(i), 1, ["a", "unique" + i]),
    );
    const engine = runtime();
    const read = (
      request: Parameters<typeof engine.read>[0],
      final = true,
      rows = inputs,
    ) =>
      engine.read(
        request,
        "scope",
        final,
        rows,
        () => {},
        () => 0,
      );
    const pending = await read({ focus: "general" }, false);
    if (!pending.rows) throw Error();
    expect(pending.rows.every((r) => r.score === null)).toBe(true);
    const first = await read({ focus: "general" });
    if (!first.rows) throw Error();
    const rows = [...first.rows];
    let offset = first.next;
    while (offset !== null) {
      const page = await read({
        focus: "general",
        revision: first.revision,
        offset,
      });
      if (!page.rows) throw Error();
      expect(page.rows.length).toBeLessThanOrEqual(100);
      rows.push(...page.rows);
      offset = page.next;
    }
    expect(new Set(rows.map((r) => r.id)).size).toBe(n + 1);
    const restored = await read({ focus: "general" }, true, []);
    expect(restored).toEqual(first);
    await expect(
      read({ focus: "attack", revision: first.revision }),
    ).rejects.toThrow();
    await expect(
      engine.read(
        { focus: "general" },
        "scope",
        true,
        [],
        () => {
          throw Error("expired");
        },
        () => 0,
      ),
    ).rejects.toThrow("expired");
  }
});

test("registered team-map denominator and linked round facts", async () => {
  const roster = ["A", "B", "C", "D", "E"].map((agent, i) => ({
    name: "Player " + i,
    agent,
    id: String(i),
    teamId: "team",
    team: "Sample",
  }));
  const opposing = roster.map((p, i) => ({
    ...p,
    id: String(i + 5),
    teamId: "other",
  }));
  const inputs: Input[] = [];
  for (const sid of ["a", "b"]) {
    const participants = [...structuredClone(roster), ...opposing];
    if (sid === "b") participants[0].agent = "F";
    const lanes = Object.fromEntries(
      participants.map((p) => [
        p.id,
        {
          side: [p.teamId === "team" ? "attacker" : "defender", 0, "Exact"],
          alive: [true, 0, "Exact"],
          loadoutValue: [1000, 0, "Exact"],
        },
      ]),
    );
    const events = [
      { type: "round-ended-freezetime", action: {} },
      {
        type: "player-used-ability",
        role: "Cast",
        action: { actor: "0", ability: "Smoke" },
      },
      {
        type: "player-used-ability",
        role: "Cast",
        action: { actor: "1", ability: "Flash" },
      },
      {
        type: "player-killed-player",
        role: "Elimination",
        action: { actor: "0", target: "5", item: "Operator" },
      },
      {
        type: "player-completed-plantBomb",
        role: "Spike",
        action: { actor: "1", objective: "Planted" },
      },
      {
        type: "player-killed-player",
        role: "Elimination",
        action: { actor: "0", target: "6" },
      },
      { type: "team-won-round", action: { actor: "team" } },
    ].map((x, i) => ({
      ...x,
      session: 1,
      sequence: i,
      lanes,
      eventId: sid + i,
      tickNs: String(i * 1e9),
      time: "2026-01-01",
      ordinal: 0,
      elapsedMs: i * 1000,
    }));
    const game = {
      participants,
      name: "Map",
      mapId: "map" + sid,
      patch: "one",
    };
    const { observe } = await import("../../observed");
    const { buildTrack } = await import("../../device-tactics");
    const [r] = observe(sid, game, 1, events);
    inputs.push({
      ...r,
      contribution: collect(r, events, [], buildTrack(game, 1, events)),
    });
  }
  const entries = rank(await merge(inputs), "composition");
  const lineup = entries.filter((e) => e.family === "lineup");
  expect(lineup).toHaveLength(2);
  expect(lineup.every((e) => e.opportunities?.size === 2)).toBe(true);
  for (const family of [
    "operator",
    "spike",
    "postplant",
    "opening",
    "utility",
    "sequence",
    "loadout",
  ])
    expect(entries.some((e) => e.family === family)).toBe(true);
  const sequences = entries.filter((e) => e.family === "sequence");
  expect(sequences).toHaveLength(2);
  for (const { first } of sequences)
    expect(first.related).toEqual([first.sid + "2"]);
});
