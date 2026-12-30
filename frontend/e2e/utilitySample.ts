import { sample } from "./intelligenceSample";
import { anchorCasts } from "../src/echocore/intelligence/followup";
import { annotate } from "../src/echocore/findings/observations";
import { observe } from "../src/observed";

export const cases = [
  [2],
  [4],
  [7],
  [0, 2],
  [0, 4],
  [1, 2],
  [0, -2],
  [1, -2],
  [3],
  [5],
  [10],
];
export const expected = [
  "SSS",
  "FSS",
  "FFS",
  "UUU",
  "FUU",
  "UUU",
  "FFF",
  "SSS",
  "SSS",
  "FSS",
  "FFS",
];
export const start = 1800000000123456789n;
export function event(
  type: string,
  ns: number,
  id = type,
  props: Record<string, any> = {},
): Record<string, any> {
  const cast = type === "cast",
    kill = type === "kill";
  return {
    eventId: id,
    tickNs: String(start + BigInt(ns)),
    session: 1,
    ordinal: 0,
    precisionNs: 1,
    order: "Verified",
    type: cast ? "player-used-ability" : kill ? "player-killed-player" : type,
    role: cast ? "Cast" : kill ? "Elimination" : null,
    time: "2026-01-03T00:00:00Z",
    lanes: {},
    action: cast
      ? { actor: "p0", ability: "Flash" }
      : kill
        ? { actor: "p1", target: "v", item: "Rifle" }
        : { actor: "T" },
    ...props,
  };
}
export function frames(i: number) {
  const [hit, stop] = cases[i];
  return [
    event("round-ended-freezetime", -1e9),
    event("cast", 0),
    ...(hit ? [event("kill", hit * 1e9)] : []),
    ...(stop === 4 ? [event("marker", 3e9 + 1)] : []),
    stop
      ? stop < 0
        ? event("team-won-round", -stop * 1e9)
        : event("gap", stop * 1e9, "gap", { break: "Sequence gap" })
      : event("end", 10e9 + 1),
  ];
}
export function observed(
  events: Record<string, any>[],
  n = 1,
  sid = "A",
  enrich = true,
) {
  const participants = [
    ...sample(1).people,
    { id: "v", name: "Opponent", agent: "V", teamId: "U", team: "Other" },
  ];
  const r = observe(
    sid,
    { name: "Valley", mapId: "M", patch: "1", participants },
    n,
    events,
  )[0];
  if (enrich) anchorCasts(r, events, participants);
  return { ...r, contribution: annotate(r, events, [], [], participants) };
}
export function cards() {
  return Array.from({ length: 24 }, (_, j) => {
    const row = sample(j + 1);
    row.side = j < 12 ? "Attack" : "Defense";
    row.casts = Array.from({ length: 16 }, (_, k) => {
      const i = 16 * j + k;
      return {
        ...row.casts[0],
        index: k,
        player: "p" + (k % 2),
        ability: k % 3 ? "Flash" : "Smoke",
        phase: i < 227 ? "Pre-plant" : i < 260 ? "Post-plant" : "Unknown",
      };
    });
    row.contribution!.marks = row.casts.map((c) => ({
      index: c.index,
      eventId: "a" + c.index,
      actor: c.player,
    }));
    return row;
  });
}
