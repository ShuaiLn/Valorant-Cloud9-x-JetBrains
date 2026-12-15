import { expect, test } from "vitest";
import { observe } from "./observed";
import { defaults, report } from "./scouting";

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
test("device briefing uses only recurring patterns in the independent opponent sample", () => {
  expect(report(rows, b, a).coaching).toBeUndefined();
  const counter = report(rows, b, a, 0, true);
  expect(counter.coaching?.opponentPatterns[0]).toMatchObject({
    recurring: true,
    series: 2,
    rounds: 4,
  });
  expect(
    report(rows, b, { ...a, n: 1 }, 0, true).coaching?.opponentPatterns,
  ).toEqual([]);
  expect(counter.coaching?.opponentFindings).toEqual([]);
});
