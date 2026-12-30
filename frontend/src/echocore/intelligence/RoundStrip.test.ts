import { expect, test } from "vitest";
import { sample } from "../../../e2e/intelligenceSample";
import { observe } from "../../observed";
import { merge, rank } from "../findings/merge";
import { analyze, pages, unpack } from "./model";
import { linked, pool, ratio, revalidate, toggleRound } from "./RoundStrip";

const query = { sid: "A", mapId: "M", team: "T", player: "p0" };
test("S21 pools unique whole-game observations across sides, independent of arrival and pagination", () => {
  const game = Array.from({ length: 28 }, (_, i) => {
    const r = sample(i + 1);
    Object.assign(r.people[0], {
      kills: i < 19 ? 1 : 0,
      deaths: i < 3 ? 1 : 0,
      assists: i < 6 ? 1 : 0,
    });
    return r;
  });
  const other = { ...sample(1), mapId: "other" };
  for (const order of [
    game,
    game.slice().reverse(),
    game.slice().sort((x, y) => ((x.round * 17) % 29) - ((y.round * 17) % 29)),
  ])
    for (const size of [1, 3, 5]) {
      const list = [other, sample(1, true, "B")];
      for (let i = 0; i < order.length; i += size)
        list.push(...order.slice(i, i + size), structuredClone(order[i]));
      const result = unpack(
        pages(analyze(list, [], { ...query, side: "Attack" }, true)),
      );
      const rows = result.profile!.rounds;
      expect(result.rounds.length).toBe(27);
      expect(rows.map((r) => r.round)).toEqual(game.map((r) => r.round));
      expect(pool(rows)).toEqual({ counts: [19, 3, 6], complete: true });
      expect(ratio(pool(rows))).toBe("8.33");
      expect(ratio(rows[19])).toBe("— · no deaths");
      expect(rows[19].counts).toEqual([0, 0, 0]);
    }
});
test("unknown, partial, absent and zero are separate", () => {
  const rows = [sample(1), sample(2), sample(3), sample(4)];
  rows[0].clean = false;
  rows[1].people[0].assists = undefined as unknown as number;
  rows[2].people.shift();
  const list = analyze(rows, [], query, true).profile!.rounds;
  expect(list.map((r) => r.counts)).toEqual([
    [null, 1, null],
    [0, 1, null],
    [null, null, null],
    [0, 1, 0],
  ]);
  expect(list.map(ratio)).toEqual(["Unknown", "Unknown", "Unknown", "0.00"]);
  expect(ratio(pool(list))).toBe("Unknown");
  expect(ratio(pool([]))).toBe("Unknown");
});
test("round-local evidence indices exclude repeated events and friendly kills while retaining recorded deaths and assists", () => {
  const game = sample(1);
  const enemy = { ...game.people[1], id: "e", teamId: "E" };
  const map = {
    mapId: "M",
    name: "Valley",
    patch: "1",
    participants: [...game.people, enemy],
  };
  const event = (
    eventId: string,
    type: string,
    actor = "",
    target = "",
    role = "Elimination",
  ) => ({
    eventId,
    type,
    role,
    time: game.date,
    tickNs: eventId,
    action: { actor, target },
  });
  const events = [
    event("1", "round-ended-freezetime", "", "", "Start"),
    event("2", "player-killed-player", "p0", "e"),
    event("2", "player-killed-player", "p0", "e"),
    event("3", "player-killed-player", "p0", "p1"),
    event("4", "player-killed-player", "e", "p0"),
    event("5", "assist", "p0", "e", "Assist"),
    event("6", "team-won-round", "T", "", "Win"),
  ];
  const [team] = observe("A", map, 1, events);
  expect(team.people[0].performance).toEqual([[1], [4], [5]]);
  expect(team.responses.some((x) => x.index === 4)).toBe(true);
  expect(analyze([team], [], query, true).profile!.rounds[0]).toMatchObject({
    counts: [1, 1, 1],
    complete: true,
  });
  const [conflict] = observe("A", map, 1, [
    ...events,
    event("2", "player-killed-player", "p2", "e"),
  ]);
  expect(analyze([conflict], [], query, true).profile!.rounds[0]).toMatchObject(
    { counts: [null, 1, 1], complete: false },
  );
});
test("sticky Overview, independent toggles, revalidated scope and participation", () => {
  let current: number[] = [];
  const expected = [[8], [1, 8], [1, 4, 8], [1, 8], [1], []];
  for (const [i, n] of [8, 1, 4, 4, 8, 1].entries()) {
    current = toggleRound(current, n);
    expect(current).toEqual(expected[i]);
  }
  expect(toggleRound([8, 1])).toEqual([]);
  const saved = {
    game: "scope",
    sid: "A",
    mapId: "M",
    rounds: [1, 8],
    scroll: 331,
  };
  const rows = [sample(1), sample(8)];
  const check = (sid = "A", map = "M", scope = "scope") =>
    revalidate(
      saved,
      scope,
      sid,
      map,
      analyze(rows, [], query, true).profile!.rounds,
    );
  expect(check()).toEqual(saved);
  for (const next of [check("B"), check("A", "N"), check("A", "M", "new")])
    expect(next).toMatchObject({ rounds: [], scroll: 0 });
  rows[0].people.shift();
  expect(check().rounds).toEqual([8]);
  expect(revalidate(saved, "scope", "A", "M", []).rounds).toEqual([]);
});
test("ranked union filters direct subjects and round membership before limiting, never the current eight-row page", async () => {
  const rows = Array.from({ length: 12 }, (_, i) => sample(i + 1));
  for (const [i, r] of rows.entries()) {
    const c = r.contribution!,
      f = c.facts[0];
    c.facts = Array.from({ length: 23 }, (_, k) => ({
      ...f,
      subject: k < 16 ? (k % 2 ? "p1" : "T") : "p0",
      predicate: "case" + k,
      phrase: "Action " + k,
    }));
    if (i === 7) c.facts = c.facts.filter((f) => f.predicate === "case22");
  }
  const items = rank(
    await merge([...rows, ...structuredClone(rows)]),
    "general",
  );
  const direct = items.filter(
    (x) => x.subject === "p0" && x.result.display != null,
  );
  expect(direct.length).toBeGreaterThanOrEqual(7);
  const profile = analyze(rows, items, { ...query, page: 2 }, true).profile!;
  for (const set of [[], [1], [8], [1, 8], [99]]) {
    const oracle = direct
      .filter(
        (x) => !set.length || x.examples.some((e) => set.includes(e.round)),
      )
      .slice(0, 5);
    expect(linked(profile, set).map((x) => x.id)).toEqual(
      oracle.map((x) => x.id),
    );
  }
  expect(linked(profile, [8])).toHaveLength(1);
  expect(linked(analyze(rows, items, query, false).profile!, [])).toEqual([]);
});
