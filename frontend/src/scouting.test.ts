import { expect, test } from "vitest";
import { observe, combos, type TeamRound } from "./observed";
import {
  defaults,
  patterns,
  cohort,
  composition,
  percentile,
  report,
  utility,
  finding,
} from "./scouting";

function fixture(
  sid: string,
  round: number,
  adjust?: (rows: Record<string, any>[]) => void,
) {
  const participants = Array.from({ length: 10 }, (_, i) => ({
    id: String(i),
    teamId: i < 5 ? "A" : "B",
    team: i < 5 ? "One" : "Two",
    name: "Player " + i,
    agent: "Agent " + i,
  }));
  const lanes = Object.fromEntries(
    participants.map((p) => [
      p.id,
      { alive: [true, 0, "Exact"], side: ["attack", 0, "Exact"] },
    ]),
  );
  const event = (
    i: number,
    type: string,
    role: string | null,
    actor: string,
    target = "",
    ability = "",
  ) => ({
    tickNs: String(i * 1000000000),
    elapsedMs: i * 1000,
    time: "2025-01-0" + sid + "T00:00:00Z",
    lanes,
    action: { actor, target, ability },
    type,
    role,
  });
  const rows = [
    event(0, "round-ended-freezetime", null, ""),
    event(1, "player-used-ability", "Cast", "0", "", "X"),
    event(2, "player-used-ability", "Cast", "1", "", "Y"),
    event(3, "player-killed-player", "Elimination", "0", "7"),
    event(4, "team-won-round", null, "A"),
  ];
  adjust?.(rows);
  return observe(
    sid,
    { name: "Map", mapId: "game", patch: "v", participants },
    round,
    rows,
  );
}
const rows = [
  ...fixture("1", 1),
  ...fixture("1", 2),
  ...fixture("1", 3),
  ...fixture("2", 1),
];
const a = { ...defaults, team: "A" },
  b = { ...defaults, team: "B" };
const team = cohort(rows, a).current;
test("ordered recurrence requires distinct series, unchanged lineup and nonduplicated rounds", () => {
  expect(patterns(cohort([...rows, ...rows], a).current)[0]).toMatchObject({
    series: 2,
    recurring: true,
    total: 4,
  });
  expect(patterns(team.slice(1))[0].recurring).toBe(false);
  expect(
    patterns(team.map((r, i) => (i ? r : { ...r, lineup: "changed" }))).some(
      (p) => p.recurring,
    ),
  ).toBe(false);
  const gap = structuredClone(team[0]);
  gap.casts[1].segment = 1;
  expect(patterns([gap])).toHaveLength(0);
  expect(combos(team[0].casts)).toHaveLength(0);
  expect(
    combos(team[0].casts.map((c) => ({ ...c, site: "test" }))),
  ).toHaveLength(1);
});
test("distinct cast and round outcomes, censoring and sparse comparisons", () => {
  const r = structuredClone(team[0]);
  r.casts.push({ ...r.casts[0], index: 12, windows: [null, null, null] });
  const x = utility([r]);
  expect(x.abilities[0]).toMatchObject({
    casts: 2,
    castWins: { w: 2 },
    roundWins: { w: 1 },
    windows: [
      { n: 1, w: 1 },
      { n: 1, w: 1 },
      { n: 1, w: 1 },
    ],
  });
  expect(x.strict.estimate).toBeNull();
});
test("profiles with zero deaths, withheld ranks and role ties", () => {
  const r = report(rows, a, b);
  expect(r.profiles[0]).toMatchObject({ k: 4, kd: null, d: 0 });
  expect(r.profiles[0].axes[2].value).toBe(1);
  expect(r.profiles[0].damage).toBeNull();
  const peers = new Map(Array.from({ length: 29 }, (_, i) => [String(i), 4]));
  expect(percentile(4, peers)).toBeNull();
  peers.set("last", 4);
  expect(percentile(4, peers)).toBe(50);
});
test("unequal independent dates, missing meetings and disjoint recent history", () => {
  const r = report(rows, { ...a, n: 1 }, { ...b, exact: "1" });
  expect([r.present.n, r.past.n, r.opponent.n, r.meetings.n]).toEqual([
    1, 3, 3, 0,
  ]);
  expect(report(rows, a, b).meetings.n).toBe(4);
  expect(report(rows, { ...a, from: "2030-01-01" }, b).present.n).toBe(0);
});
test("mirror picks excluded from non-mirror outcomes, ambiguous lineups excluded", () => {
  const sample = structuredClone(team[0]);
  sample.against = sample.people.map((p) => p.agent);
  const r = composition([sample]);
  expect(r.groups[0].mirror).toBe(true);
  expect(r.picks[0].nonMirror.n).toBe(0);
  expect(composition([sample, { ...sample, lineup: "change" }]).eligible).toBe(
    0,
  );
  expect(composition([{ ...sample, patch: "" }]).eligible).toBe(0);
});
test("response window includes ten seconds, censors ties and missing segments", () => {
  const next = (seconds: number, gap = false) =>
    fixture("1", 1, (a) => {
      a[1].action.actor = "8";
      a[2].tickNs = String((seconds + 1) * 1e9);
      if (gap) a[2].break = "Observation gap";
    })[0].responses[0];
  expect(next(10)).toMatchObject({ outcome: true, delay: 10000, next: 2 });
  expect(next(10.01).outcome).toBe(false);
  expect(next(1, true).outcome).toBeNull();
  expect(next(0).outcome).toBeNull();
});
test("positive, negative, mixed, overlapping and insufficient clustered findings", () => {
  const arm = (tag: string, won: boolean): TeamRound[] =>
    Array.from({ length: 20 }, (_, i) => ({
      ...team[0],
      round: i + 1,
      sid: tag + (i % 5),
      won,
    }));
  const x = arm("a", true),
    y = arm("b", false),
    metric = (r: TeamRound) => r.won;
  expect(finding(x, y, metric).label).toBe("Observed strength");
  expect(finding(y, x, metric).label).toBe("Observed weakness");
  expect(finding(x, arm("c", true), metric).label).toBe("Mixed");
  expect(finding(x, x, metric).effect).toBeNull();
  expect(finding(x.slice(1), y, metric).effect).toBeNull();
});
