// Sport event evidence. Only temporally and directionally linked events can qualify.
type Row = Record<string, any>;
type Player = { id: string; teamId: string; agent: string; name: string };
export type Opportunity = {
  sid: string;
  mapId: string;
  map: string;
  patch: string;
  player: string;
  team: string;
  agent: string;
  round: number;
  side: string;
  won: boolean | null;
  observed: boolean;
  eventId?: string;
  index?: number;
  trade?: string;
  responder?: number;
  time?: string;
};
const dt = (a: Row, b: Row) =>
  Number(BigInt(b.tickNs) - BigInt(a.tickNs)) / 1e6;
const fresh = (e: Row | undefined, id: string, k: string) =>
  e?.lanes[id]?.[k]?.[2] === "Exact" ? e.lanes[id][k][0] : null;
const boundary = (a: Row, b: Row) =>
  !!(
    b.break ||
    b.paused ||
    a.paused ||
    a.session !== b.session ||
    a.order === "Conflicting" ||
    b.order === "Conflicting" ||
    dt(a, b) < 0 ||
    dt(a, b) > 3000
  );
export function isolation(
  distances: { low: number; high: number }[],
  expected: number,
) {
  if (
    expected < 1 ||
    distances.length !== expected ||
    distances.some(
      (x) =>
        !Number.isFinite(x.low) ||
        !Number.isFinite(x.high) ||
        x.low < 0 ||
        x.high < x.low,
    )
  )
    return null;
  return distances.every((x) => x.low > 15)
    ? true
    : distances.some((x) => x.high <= 15)
      ? false
      : null;
}
export function death(
  rows: Row[],
  index: number,
  people: Player[],
  calibrated?: {
    distances: { low: number; high: number }[];
    living: number;
    opportunity: boolean;
  },
) {
  const anchor = rows[index];
  if (anchor?.role !== "Elimination") throw Error("invalid");
  const { actor, target } = anchor.action;
  const person = (id: string) => people.find((p) => p.id === id);
  const team = person(target)?.teamId;
  const eligible =
    !!team && !!person(actor)?.teamId && person(actor)?.teamId !== team;
  const stamp = (j: number) => {
    const e = rows[j];
    return {
      index: j,
      eventId: e.eventId,
      offsetMs: dt(anchor, e),
      label: e.role ?? e.type,
      actor: e.action.actor ?? null,
      target: e.action.target ?? null,
      amount: e.action.damage ?? null,
      source: e.action.source ?? null,
    };
  };
  const prior = [],
    damage = [],
    movement = [],
    attempts = [];
  let previous: Row | undefined;
  for (let i = index - 1; i >= 0; i--) {
    const r = rows[i];
    if (
      boundary(r, rows[i + 1]) ||
      dt(r, anchor) > 10000 ||
      fresh(r, target, "alive") === false
    )
      break;
    if (i === index - 1 && dt(r, anchor) > 0) previous = r;
    if (r.action.target === target && r.role === "Damage")
      damage.push(stamp(i));
    if (r.action.actor === target || r.action.target === target)
      prior.push(stamp(i));
    const xy = fresh(r, target, "position");
    if (xy && movement.length < 5)
      movement.push({ xy, offsetMs: dt(anchor, r), index: i });
  }
  const alive = people.map((p) => fresh(previous, p.id, "alive"));
  const complete =
    !!previous &&
    people.length === 10 &&
    new Set(people.map((p) => p.id)).size === 10 &&
    people.filter((p) => p.teamId === team).length === 5 &&
    alive.every((x) => typeof x === "boolean");
  const count = (same: boolean) =>
    people.filter((p, i) => (p.teamId === team) === same && alive[i] === true)
      .length;
  const own = complete ? count(true) : null,
    opposing = complete ? count(false) : null;
  let follow = false,
    converted = null,
    tied = false;
  if (eligible)
    for (let j = index + 1; j < rows.length; j++) {
      const r = rows[j],
        gap = dt(anchor, r);
      if (boundary(rows[j - 1], r)) break;
      const same =
        person(r.action.actor)?.teamId === team && r.action.actor !== target;
      if (
        gap <= 5000 &&
        same &&
        r.action.target === actor &&
        ["Damage", "Elimination"].includes(r.role)
      ) {
        if (!gap) {
          tied = true;
          continue;
        }
        if (r.role === "Elimination") {
          converted = stamp(j);
          break;
        }
        attempts.push(stamp(j));
      }
      if (gap >= 5000 || r.type === "team-won-round") {
        if (gap === 5000 && rows[j + 1]?.tickNs === r.tickNs) continue;
        follow = true;
        break;
      }
      if (r.role === "Elimination" && r.action.target === actor) break;
    }
  const trade = !eligible
    ? "Not opposing"
    : converted
      ? "Actual trade"
      : !follow || tied
        ? "Unknown"
        : attempts.length
          ? "Unsuccessful attempt"
          : "No observed trade";
  const state = (id: string) => ({
    health: fresh(previous, id, "currentHealth"),
    armor: fresh(previous, id, "currentArmor"),
    possession: fresh(previous, id, "possession"),
    credits: fresh(previous, id, "money"),
  });
  return {
    eventId: anchor.eventId,
    actor,
    target,
    trade,
    converted,
    attempts,
    followUp: follow || !!converted,
    own,
    opposing,
    previousMs: previous ? dt(anchor, previous) : null,
    victimState: state(target),
    actorState: state(actor),
    damage: damage.reverse(),
    prior: prior.reverse(),
    movement: movement.reverse(),
    isolated: calibrated
      ? isolation(calibrated.distances, calibrated.living)
      : null,
    potential: calibrated?.opportunity ?? null,
  };
}
export function opportunities(
  rows: Row[],
  people: Player[],
  sid: string,
  mapId: string,
  map: string,
  patch: string,
  round: number,
): Opportunity[] {
  const wins = rows.filter((r) => r.type === "team-won-round");
  const start = rows.find((e) => e.type === "round-ended-freezetime");
  return people.map((p) => {
    const index = rows.findIndex(
      (r) => r.role === "Elimination" && r.action.target === p.id,
    );
    const hit = rows[index];
    const side = fresh(start, p.id, "side");
    const won =
      wins.length === 1 && wins[0].action.actor
        ? wins[0].action.actor === p.teamId
        : null;
    const observed = !!(
      side &&
      patch &&
      p.teamId &&
      p.agent &&
      won !== null &&
      rows.every(
        (e) =>
          !["Clock reversal", "Sequence gap", "Invalid input"].includes(
            e.break,
          ),
      )
    );
    return {
      sid,
      mapId,
      map,
      patch,
      round,
      team: p.teamId,
      player: p.id,
      agent: p.agent,
      side,
      won,
      observed,
      ...(hit
        ? {
            eventId: hit.eventId,
            index,
            ...(() => {
              const result = death(rows, index, people);
              return {
                trade: result.trade,
                responder: result.converted?.index,
              };
            })(),
            time: hit.time,
          }
        : {}),
    };
  });
}
export function patterns(rows: Opportunity[], player: string) {
  const groups = new Map<string, Opportunity[]>();
  const seen = new Set<string>();
  let excluded = 0;
  for (const o of rows) {
    if (o.player !== player) continue;
    const key = [o.sid, o.mapId, o.round].join("/");
    if (seen.has(key)) continue;
    seen.add(key);
    if (!o.observed) {
      excluded++;
      continue;
    }
    const stratum = JSON.stringify([
      "first-death-1",
      o.team,
      o.player,
      o.agent,
      o.map,
      o.patch,
      o.side,
    ]);
    if (!groups.has(stratum)) groups.set(stratum, []);
    groups.get(stratum)!.push(o);
  }
  const patterns = [];
  for (const group of groups.values()) {
    for (const tag of [
      "Recorded death",
      "Actual trade",
      "Unsuccessful attempt",
      "No observed trade",
    ]) {
      const possible = group.filter(
        (o) =>
          tag === "Recorded death" ||
          !o.eventId ||
          !["Unknown", "Not opposing"].includes(o.trade ?? ""),
      );
      const hits = possible.filter(
        (o) => o.eventId && (tag === "Recorded death" || o.trade === tag),
      );
      if (!hits.length) continue;
      const series = new Set(hits.map((o) => o.sid)).size;
      const other = possible.filter((o) => !hits.includes(o));
      patterns.push({
        tag,
        sample: hits[0],
        count: hits.length,
        eligible: possible.length,
        excluded: group.length - possible.length,
        series,
        recurring: hits.length >= 3 && series >= 2,
        wins: hits.filter((o) => o.won).length,
        hits,
        other,
      });
    }
  }
  return {
    excluded,
    patterns: patterns.sort(
      (a, b) => Number(b.recurring) - Number(a.recurring) || b.count - a.count,
    ),
  };
}
