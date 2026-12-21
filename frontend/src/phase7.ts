import type { TeamRound } from "./observed";
import type { Link } from "./echocore/replay/identity";

// One descriptive example per covered team-round. Keep actual evidence on the
// authorized device. No edited values are sent to the scenario service.
function recordedWindow(r: TeamRound) {
  if (!r.clean || r.casts.length < 2) return;
  const actors = new Map(r.people.map((p) => [p.id, p.name || p.id]));
  const times = r.casts.map((c) => c.ms);
  if (
    times.some(
      (ms, i) =>
        ms == null ||
        !Number.isFinite(ms) ||
        ms < 0 ||
        (i > 0 &&
          (ms <= times[i - 1]! || r.casts[i].index <= r.casts[i - 1].index)),
    )
  )
    return;
  for (let i = 0; i + 1 < r.casts.length; i++) {
    const start = r.casts[i];
    if (!["Pre-plant", "Post-plant"].includes(start.phase)) continue;
    const steps = [];
    const participants = new Set<string>();
    for (const c of r.casts.slice(i, i + 8)) {
      const ms = c.ms! - start.ms!;
      if (
        ms > 20000 ||
        c.segment !== start.segment ||
        c.phase !== start.phase ||
        !actors.has(c.player) ||
        !c.ability ||
        c.ability === "Unknown"
      )
        break;
      participants.add(c.player);
      steps.push({
        ms,
        ability: c.ability,
        player: actors.get(c.player)!,
        agent: r.people.find((p) => p.id === c.player)?.agent,
        priorReady: c.priorReady === true,
        index: c.index,
      });
    }
    if (participants.size < 2) continue;
    return {
      sid: r.sid,
      mapId: r.mapId,
      round: r.round,
      team: r.name || r.team,
      date: r.date,
      side: r.side,
      patch: r.patch,
      map: r.map,
      phase: start.phase,
      elapsed: start.ms!,
      participants: participants.size,
      steps,
    };
  }
}

export function shiftInterval(
  steps: { ms: number }[],
  from: number,
  shift: number,
) {
  if (
    !Number.isInteger(from) ||
    from < 1 ||
    from >= steps.length ||
    !Number.isInteger(shift) ||
    Math.abs(shift) > 20000 ||
    steps[0].ms !== 0
  )
    return null;
  const offsets = steps.map(({ ms }, i) => ms + (i >= from ? shift : 0));
  if (
    offsets.some(
      (t, i) =>
        !Number.isFinite(t) ||
        t > 20000 ||
        (i > 0 && (steps[i].ms <= steps[i - 1].ms || t <= offsets[i - 1])),
    )
  )
    return null;
  return offsets;
}

export function observations(input: TeamRound[]) {
  const rows = Array.from(
    new Map(
      input.map((r) => [JSON.stringify([r.team, r.sid, r.mapId, r.round]), r]),
    ).values(),
  );
  const map = new Map<string, TeamRound[]>();
  const hits = rows
    .flatMap((r) => {
      const id = JSON.stringify([r.team, r.sid, r.mapId, r.lineup, r.side]);
      if (!map.has(id)) map.set(id, []);
      map.get(id)!.push(r);
      return r.people
        .filter((p) => p.kills >= 2 || p.clutch === true)
        .map((p) => ({
          player: p.name || p.id,
          team: r.name || r.team,
          date: r.date,
          map: r.map,
          kills: p.kills,
          clutch: p.clutch === true,
          points: p.kills + (p.clutch === true ? 2 : 0),
          clean: r.clean,
          link: {
            sid: r.sid,
            mapId: r.mapId,
            round: r.round,
            index: 0,
          } as Link,
        }));
    })
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.date.localeCompare(a.date) ||
        a.player.localeCompare(b.player),
    );
  const history = [...map.values()]
    .map((group) => {
      const r = group[0],
        covered = group.filter((x) => x.clean),
        advantages = covered.filter((x) => x.advantage != null);
      const losses = advantages.filter((x) => x.advantage === false);
      return {
        team: r.name || r.team,
        date: r.date,
        map: r.map,
        patch: r.patch,
        side: r.side,
        players: r.people.map((p) => p.name),
        agents: r.people.map((p) => p.agent),
        lineup: r.lineup,
        rounds: group.length,
        covered: covered.length,
        lost: losses.length,
        advantages: advantages.length,
        casts: covered.reduce((n, x) => n + x.casts.length, 0),
        evidence: losses.slice(0, 3).map((x) => ({
          sid: x.sid,
          mapId: x.mapId,
          round: x.round,
          index: 0,
        })),
      };
    })
    .sort(
      (a, b) => b.date.localeCompare(a.date) || a.team.localeCompare(b.team),
    );
  const sequences = rows
    .map(recordedWindow)
    .filter((x) => !!x)
    .sort((a, b) => b.date.localeCompare(a.date) || b.round - a.round);
  const result = {
    teamRounds: rows.length,
    eligibleWindows: sequences.length,
    windows: sequences.slice(0, 20),
    hits: hits.slice(0, 20),
    history: history.slice(0, 40),
    groups: history.length,
    ranked: hits.length,
  };
  const encoder = new TextEncoder();
  while (
    result.windows.length &&
    encoder.encode(JSON.stringify(result)).length > 524288
  )
    result.windows.length = Math.floor(result.windows.length / 2);
  return result;
}
export type Observations = ReturnType<typeof observations>;
