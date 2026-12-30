import { input, make } from "../../../e2e/operatorSample";
import { weaponRecord } from "./weapons";
import { expect, it } from "vitest";
import { series, target, eight } from "../../../e2e/advancedSample";
import {
  advanced,
  sample,
  retrieve,
  type Anchor,
  type Module,
  type Request,
  type Result,
  streaks,
} from "./advanced";
import { playerSimilarity, roundSimilarity, ordered } from "./similarity";
import type { Input } from "../findings/merge";
import { runtime } from "../findings/runtime";
const run = async <K extends Module>(
  module: K,
  rows: Input[],
  patch: Partial<Request> = {},
  final = true,
) =>
  (await advanced(rows, { ...target, module, ...patch }, final)) as Extract<
    Result,
    { kind: K }
  >;
const line = (r: Input) => r.weapon!.records[0];
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

it("T5 uses side opportunities, observed phases, OT, separate Agent samples and unknown endings", async () => {
  const list = series("A", 5, [...range(9), 13, 14, 15], 26);
  const earlier = series("B", 2);
  earlier.forEach((r) => (r.people[0].agent = "Omen"));
  for (const [i, r] of list.entries()) {
    const n = i >= 24 ? 10 : i % 12,
      def = i < 12;
    Object.assign(line(r), {
      first: n < (def ? 5 : 1),
      op: n === 0 ? (def ? 13 : 4) : 0,
      damage: n === 0 ? (def ? 1950 : 600) : 0,
    });
    r.won = n < (def ? 6 : 1);
  }
  const d = (await run("tendencies", [...list, ...earlier])).data;
  expect(
    d.sides.map((s) => [
      s.h,
      s.kills.value,
      s.first.value,
      s.damage.value,
      s.held.n,
      s.held.d,
    ]),
  ).toEqual([
    [3, 4, 1, 600, 1, 3],
    [9, 13, 5, 1950, 6, 9],
  ]);
  expect(d.stages?.map((s) => s.h)).toEqual([2, 6, 3, 3, 0, 0]);
  expect(d.agents.length).toBeGreaterThan(1);
  expect(d.positions).toBeNull();
  expect((await run("tendencies", list.slice(0, 6))).data.stages).toBeNull();
  expect(streaks([3, 4, 6, 7, 8])).toEqual([
    { first: 3, last: 4 },
    { first: 6, last: 8 },
  ]);
});
it("T6 and T7 keep duel, conversion, recovery and absence populations independent", async () => {
  const xs = series("A", 5, range(7));
  for (const i of [3, 4, 5, 6])
    Object.assign(line(xs[i]), {
      first: i === 6 ? null : false,
      opening: i < 5 ? "death" : i === 5 ? "other" : "unknown",
    });
  xs[4].won = true;
  xs[3].won = false;
  xs[7].won = null;
  line(xs[8]).held = null;
  xs[1].weapon!.records[2].value = null;
  const t = (await run("tendencies", xs)).data;
  expect([t.duels, t.conversion, t.recovery].map((v) => [v.n, v.d])).toEqual([
    [3, 5],
    [2, 3],
    [1, 2],
  ]);
  expect([t.other, t.unknown]).toEqual([1, 1]);
  const e = (await run("economy", xs)).data;
  expect(e.summary).toMatchObject({
    h: 7,
    n: 16,
    unknown: 1,
    absent: { d: 15, excluded: 1 },
  });
  expect(e.points[1].team).toBeNull();
  expect(e.points[0].retained).toBe(false);
});
it("T8 excludes 445 unrelated facts, deduplicates rounds, requires corroboration and a complete selection", async () => {
  const a = series(),
    b = series("B", 1);
  a[0].contribution!.facts = Array.from(
    { length: 445 },
    () => ({ family: "trade", subject: "p2" }) as never,
  );
  const one = series("A", 5, [8]);
  one[7].weapon!.events.splice(1);
  one[0].contribution = a[0].contribution;
  expect((await run("insights", one)).data.map((x) => x.phrase)).toEqual([
    "Rune held the Operator",
  ]);
  expect((await run("insights", a)).data.some((v) => v.counter)).toBe(false);
  expect(
    (await run("insights", [...a, ...b], {}, false)).data.some(
      (v) => v.counter,
    ),
  ).toBe(false);
  const r = await run("insights", [...a, ...a, ...b]);
  const counters = r.data.filter((v) => v.counter);
  expect(r.data).toHaveLength(6);
  expect(counters).toHaveLength(1);
  expect(counters[0].active.map((i) => r.refs[i].round)).toEqual(eight);
  expect(counters[0].sampleSize).toBe(12);
  expect((await run("insights", a, { player: "p2" })).data).toEqual([]);
});
it("T9 keeps pooled denominators, per-map means and strict eligibility with traceable sources", async () => {
  const current = series("A", 5, range(5), 20);
  const b = series("B", 1, range(30), 60),
    c = series("C", 2, range(8), 40);
  for (const list of [current, b, c])
    list.forEach((r, i) => {
      const now = list === current;
      Object.assign(line(r), {
        op: i === 0 ? (now ? 5 : 7) : 0,
        first: i < (now ? 3 : 2),
        damage: i === 0 ? (now ? 750 : 1050) : 0,
      });
      r.won = now
        ? i < 3
        : list === b
          ? i < 9
            ? true
            : i < 20
              ? false
              : null
          : i < 4
            ? true
            : i < 5
              ? false
              : null;
    });
  const future = series("F", 7),
    alias = series("D", 1),
    wrong = series("E", 2);
  alias.forEach((r) => (r.team = "X"));
  wrong.forEach((r) => (r.patch = "11"));
  const rows = [...current, ...b, ...c, ...future, ...alias, ...wrong, ...b];
  const d = await run("comparison", rows, { scope: "Historical" });
  expect(d.data.groups).toHaveLength(1);
  const g = d.data.groups[0];
  expect(
    g.values.map((v, i) => d.data.current.values[i].value! - v.value!),
  ).toEqual([-13, -2, 1, 8, -300]);
  expect(g.series).toBe(2);
  expect(new Set(g.refs.map((i) => d.refs[i].sid))).toEqual(
    new Set(["B", "C"]),
  );
  expect(d.data.excluded.Patch).toBe(24);
  expect(
    (await run("comparison", rows, { scope: "Selected Matches" })).data.groups,
  ).toHaveLength(2);
  line(c[2]).damage = null;
  expect(
    (await run("comparison", rows, { scope: "Historical" })).data.groups[0]
      .values[4].maps,
  ).toBe(1);
});
it("scores player and round dimensions independently, without redistribution", () => {
  const a = {
    attack: 0.25,
    defense: 0.5,
    share: 0.375,
    median: 2,
    agents: { Jett: 1 },
  };
  for (const [patch, score] of [
    [{}, 100],
    [{ defense: 0.25 }, 95],
    [{ median: null }, 85],
    [{ attack: 0.75 }, 90],
    [{ agents: { Neon: 1 } }, 85],
    [{ share: 0.875 }, 85],
    [{ median: 17 }, 92.5],
  ] as const)
    expect(playerSimilarity(a, { ...a, ...patch }).score).toBe(score);
  const b = {
    ot: false,
    margin: 0,
    value: 5000,
    agent: "Jett",
    role: "Duelist",
    time: 2,
  };
  for (const [patch, score] of [
    [{}, 100],
    [{ value: 2000 }, 92.5],
    [{ time: null }, 85],
    [{ agent: "Raze" }, 95],
    [{ margin: 13 }, 95],
    [{ time: 17 }, 92.5],
    [{ agent: "Omen", role: "Controller" }, 90],
  ] as const)
    expect(roundSimilarity(b, { ...b, ...patch }, 1)?.score).toBe(score);
  expect(
    roundSimilarity(b, { ...b, time: null, value: null, margin: null }, 1),
  ).toBeNull();
  expect(roundSimilarity(b, b, 0.95)?.score).toBe(99);
  expect(roundSimilarity(b, b, 0)).toBeNull();
  expect(
    ordered(
      [3, 2, 1].map((round) => ({
        round,
        sid: "B",
        mapId: "X",
        start: 0,
        score: 80,
        coverage: round === 3 ? 100 : 85,
        player: "A",
      })),
    ).map((x) => x.round),
  ).toEqual([3, 1]);
});
it("R8 default, deterministic earlier ordering, fallback denial, affirmative cross-team gate and missing timing", async () => {
  const a = series("A", 5, [8]),
    other = series("X", 2),
    f = series("F", 6),
    b = series("B", 1),
    c = series("C", 2),
    d = series("D", 3);
  other.forEach((r) => {
    r.team = "U";
    r.people.forEach((p) => (p.teamId = "U"));
  });
  const rows = [...a, ...f, ...other, ...b, ...c, ...d, ...b];
  const response = await run("similar", rows);
  expect(
    response.data!.same.map((v) => [
      response.refs[v.ref].sid,
      response.refs[v.ref].round,
    ]),
  ).toEqual([
    ["B", 4],
    ["B", 6],
    ["C", 4],
    ["C", 6],
    ["D", 4],
  ]);
  expect(response.data!.other).toEqual([]);
  expect(
    (await run("similar", rows.reverse(), { external: true })).data,
  ).toEqual({ ...response.data, blocked: true });
  expect((await run("similar", rows, { round: 1 })).data).toBeNull();
  delete a[7].weapon!.events[0].seconds;
  expect((await run("similar", rows)).data!.same[0]).toMatchObject({
    coverage: 85,
    score: 85,
  });
  const conflict = structuredClone(b[0]);
  line(conflict).held = true;
  await expect(run("similar", [...rows, conflict])).rejects.toThrow("stale");
});
it("revalidates rights and input binding after asynchronous worker reconstruction", async () => {
  const engine = runtime();
  const rows = [...series(), ...series("B", 1, eight, 120)];
  const request = {
    focus: "operator" as const,
    advanced: { ...target, module: "comparison" as const, scope: "Historical" },
  };
  const page = await engine.dispatch(
    request,
    "a",
    true,
    rows,
    () => {},
    () => 0,
  );
  if (!("refs" in page)) throw Error("binding");
  expect(page.refs).toHaveLength(100);
  await expect(
    engine.dispatch(
      { ...request, snapshot: page.snapshot, offset: 100 },
      "b",
      true,
      rows,
      () => {},
      () => 0,
    ),
  ).rejects.toThrow("cancelled");
  let calls = 0;
  await expect(
    engine.dispatch(
      request,
      "a",
      true,
      rows,
      () => {
        if (++calls === 3) throw Error("expired");
      },
      () => 0,
    ),
  ).rejects.toThrow("expired");
  expect(engine.meter.total).toBe(0);
});

it("controlled cross-team sensitivity uses only profiles from before the candidate series", () => {
  const origin = series("A", 5, [8]),
    candidate = series("C", 3),
    left = series("L", 1),
    right = series("R", 1),
    later = series("Z", 4, []);
  for (const r of [...right, ...candidate, ...later]) {
    r.team = "U";
    r.people.forEach((p) => (p.teamId = "U"));
  }
  const current = sample(origin[7], "p0")!;
  const rows = [...candidate, ...origin, ...left, ...right];
  const trial = (data: Input[]) => {
    const refs: Anchor[] = [];
    const d = retrieve(data, current, true, refs, true);
    return d.other.map((c) => [
      refs[c.ref].sid,
      refs[c.ref].round,
      c.score,
      c.coverage,
    ]);
  };
  expect(trial(rows)).toEqual([
    ["C", 4, 100, 100],
    ["C", 6, 100, 100],
  ]);
  expect(trial([...rows, ...later])).toEqual(trial(rows));
  expect(trial([...candidate, ...origin, ...left])).toEqual([]);
  for (const r of right.slice(0, 4)) line(r).held = false;
  expect(trial(rows)[0][2]).toBeLessThan(100);
  expect(retrieve(rows, current, true, []).other).toEqual([]);
});
it("adversarial membership order, feature loss, stale patches, participation and rejected scope", async () => {
  const a = series(),
    b = series("B", 1),
    rows = [...a, ...b];
  const ref = await run("similar", rows);
  for (const batch of [1, 3, 5]) {
    const chunks = Array.from(
      { length: Math.ceil(rows.length / batch) },
      (_, j) => rows.slice(j * batch, j * batch + batch),
    );
    const mixed = chunks.map((_, i) => chunks[(i * 7) % chunks.length]).flat();
    expect(await run("similar", [...mixed, ...mixed])).toEqual(ref);
  }
  await expect(
    run("comparison", rows, { scope: "Everything" }),
  ).rejects.toThrow("invalid");
  await expect(run("tendencies", rows, { player: "alias" })).rejects.toThrow(
    "invalid",
  );
  b.forEach((r) => (r.patch = "11.3"));
  expect((await run("similar", rows)).data!.same).toEqual([]);
  b.forEach((r) => {
    r.patch = a[0].patch;
    r.map = "Lotus";
  });
  expect((await run("similar", rows)).data!.same).toEqual([]);
  b.forEach((r) => {
    r.map = a[0].map;
    r.contribution!.seriesEnd = undefined;
  });
  expect((await run("similar", rows)).data!.same).toEqual([]);
  expect(
    (await run("comparison", rows, { scope: "Historical" })).data.groups,
  ).toEqual([]);
});

it("targets the opposing opener after an earlier self elimination and revive", async () => {
  const x = input(1, 8);
  const earlier = x.frames[2].event;
  earlier.type = "player-selfkilled-player";
  earlier.action.target = "p0";
  const opener = x.frames[3].event;
  opener.action.actor = "p5";
  opener.action.target = "p0";
  const r = make(x, weaponRecord);
  const result = await run("insights", [r]);
  const death = result.data.find((v) => v.phrase.includes("died first"))!;
  expect(result.refs[death.active[0]].eventId).toBe(opener.eventId);
});

it("limits both feature windows to the earlier supported endpoint", async () => {
  const a = series("A", 5, [8]),
    b = series("B", 1, [4]);
  a[7].weapon!.events[0].seconds = 12;
  b[3].weapon!.observationEnd = 8;
  expect((await run("similar", [...a, ...b])).data!.same).toHaveLength(0);
  b[3].weapon!.observationEnd = 12;
  expect((await run("similar", [...a, ...b])).data!.same[0].common).toBe(12);
  delete b[3].weapon!.observationEnd;
  expect((await run("similar", [...a, ...b])).data!.same).toHaveLength(0);
});
