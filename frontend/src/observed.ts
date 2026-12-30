import type { Participant } from "./economy";
import type { Link } from "./echocore/replay/identity";
import type { Decision } from "./matching";
type Event = Record<string, any>;
export type Cast = {
  proof?: import("./echocore/intelligence/followup").Coverage;
  priorReady?: boolean;
  player: string;
  ability: string;
  index: number;
  phase: string;
  ms: number | null;
  segment: number;
  windows: (boolean | null)[];
  competing: number;
  target?: string;
  site?: string;
  decision?: Decision;
};
export type Life = Participant & {
  // Round-local indices into the existing ordered Replay events. Keep the
  // scouting and trade counters independent of profile attribution.
  performance?: [number[], number[], number[]];
  incompleteKda?: boolean;
  kills: number;
  deaths: number;
  assists: number;
  damage: number;
  damageRecorded: number;
  damageMissing: number;
  survival: boolean | null;
  opening: boolean | null;
  openingWon: boolean | null;
  clutch: boolean | null;
  first: number;
  held: number;
  uses: number;
  opKills: number;
  opDamage: number;
  opIndex: number | null;
};
export type TeamRound = Link & {
  date: string;
  map: string;
  patch: string;
  team: string;
  name: string;
  opponent: string;
  side: string;
  people: Life[];
  against: string[];
  lineup: string;
  won: boolean | null;
  clean: boolean;
  casts: Cast[];
  controls?: Decision[];
  responses: {
    trigger: string;
    index: number;
    outcome: boolean | null;
    next?: number;
    label?: string;
    delay?: number;
    phase: string;
  }[];
  actions: { label: string; index: number; phase: string }[];
  advantage: boolean | null;
};
export type Game = {
  mapId: string;
  name: string;
  patch: string;
  participants: Participant[];
};
const diff = (a: Event, b: Event) =>
  Number(BigInt(a.tickNs) - BigInt(b.tickNs)) / 1e6;
const exact = (e: Event | undefined, p: string, k: string) =>
  e?.lanes?.[p]?.[k]?.[2] === "Exact" ? e.lanes[p][k][0] : null;
const isBreak = (e: Event) =>
  !!(e.break || e.paused || e.order === "Conflicting");
function follow(rows: Event[], at: number, seconds: number, team: Set<string>) {
  const anchor = rows[at];
  if (anchor.paused || anchor.order === "Conflicting") return null;
  let hit = false;
  for (let j = at + 1; j < rows.length; j++) {
    const e = rows[j],
      t = diff(e, anchor);
    if (isBreak(e) || t < 0) return null;
    if (t > seconds * 1000) return hit;
    if (e.type === "team-won-round") return hit;
    if (e.type === "player-killed-player" && team.has(e.action.actor)) {
      if (t === 0) return null;
      hit = true;
    }
  }
  return null;
}
// Follow a trigger through one uninterrupted segment. Ties cannot establish order.
function response(
  rows: Event[],
  at: number,
  ids: Set<string>,
  trigger: string,
  phase: string,
): TeamRound["responses"][number] {
  const base = { trigger, index: at, phase, outcome: null };
  const anchor = rows[at];
  if (
    anchor.paused ||
    anchor.order === "Conflicting" ||
    anchor.elapsedMs == null ||
    phase === "Unknown"
  )
    return base;
  for (let j = at + 1; j < rows.length; j++) {
    const e = rows[j],
      delay = diff(e, anchor);
    if (isBreak(e) || delay < 0 || e.session !== anchor.session) return base;
    if (delay > 10000 || e.type === "team-won-round")
      return { ...base, outcome: false };
    if (
      !ids.has(e.action.actor) ||
      !["Cast", "Elimination", "Spike"].includes(e.role)
    )
      continue;
    if (
      !delay ||
      (rows[j + 1]?.tickNs === e.tickNs && ids.has(rows[j + 1].action.actor))
    )
      return base;
    return {
      ...base,
      outcome: true,
      next: j,
      delay,
      label: e.role === "Cast" ? "Cast" : e.role,
    };
  }
  return base;
}
export function observe(
  sid: string,
  map: Game,
  round: number,
  rows: Event[],
): TeamRound[] {
  const teams = [...new Set(map.participants.map((p) => p.teamId))];
  if (teams.length !== 2 || !rows.length) return [];
  const starts = rows.filter((e) => e.type === "round-ended-freezetime"),
    wins = rows.filter((e) => e.type === "team-won-round");
  const start = starts.length === 1 ? starts[0] : undefined,
    end = wins.length === 1 ? wins[0] : undefined;
  const clean =
    !!start &&
    !!end &&
    diff(end, start) > 0 &&
    !rows.some(
      (e) =>
        e.order === "Conflicting" ||
        e.break === "Sequence gap" ||
        e.break === "Clock reversal",
    );
  const kills = rows.filter((e) => e.type === "player-killed-player");
  const recorded = new Map<string, number>();
  const conflicts = new Set<string>();
  rows.forEach((event, index) => {
    if (
      event.role !== "Elimination" &&
      event.role !== "Assist" &&
      event.type !== "player-killed-player"
    )
      return;
    const key = event.eventId;
    if (!key || event.paused || event.order === "Conflicting") {
      conflicts.add(key);
      return;
    }
    const first = recorded.get(key);
    if (first === undefined) recorded.set(key, index);
    else {
      const prior = rows[first];
      if (
        prior.type !== event.type ||
        prior.role !== event.role ||
        prior.tickNs !== event.tickNs ||
        prior.action.actor !== event.action.actor ||
        prior.action.target !== event.action.target
      )
        conflicts.add(key);
    }
  });
  const opener =
    clean && kills[0] && kills[0].tickNs !== kills[1]?.tickNs
      ? kills[0]
      : undefined;
  return teams.map((team) => {
    const roster = map.participants.filter((p) => p.teamId === team),
      other = map.participants.filter((p) => p.teamId !== team);
    const ids = new Set(roster.map((p) => p.id));
    const won =
      end && teams.includes(end.action.actor)
        ? end.action.actor === team
        : null;
    const sides = new Set(roster.map((p) => exact(start, p.id, "side")));
    const side = sides.size === 1 ? [...sides][0] || "Unknown" : "Unknown";
    const people: Life[] = roster.map((p) => ({
      ...p,
      kills: 0,
      deaths: 0,
      assists: 0,
      damage: 0,
      damageMissing: 0,
      damageRecorded: 0,
      survival: exact(end, p.id, "alive"),
      opening: opener
        ? [opener.action.actor, opener.action.target].includes(p.id)
        : null,
      openingWon: opener ? opener.action.actor === p.id : null,
      clutch: null,
      first: 0,
      held: 0,
      uses: 0,
      opDamage: 0,
      opKills: 0,
      opIndex: null,
    }));
    const byId = new Map(people.map((p) => [p.id, p]));
    const responses: TeamRound["responses"] = [];
    const opposingIds = new Set(other.map((p) => p.id));
    for (const index of recorded.values()) {
      const e = rows[index];
      if (conflicts.has(e.eventId)) continue;
      const { actor, target } = e.action;
      const source = byId.get(actor),
        victim = byId.get(target);
      function link(life: Life, field: 0 | 1 | 2) {
        (life.performance ??= [[], [], []])[field].push(index);
      }
      if (
        e.type === "player-killed-player" &&
        source &&
        opposingIds.has(target)
      )
        link(source, 0);
      if (e.role === "Elimination" && victim) link(victim, 1);
      if (e.role === "Assist" && source) link(source, 2);
      if (
        (e.type === "player-killed-player" &&
          source &&
          !victim &&
          !opposingIds.has(target)) ||
        (e.role === "Assist" && !actor) ||
        (e.role === "Elimination" && !target)
      )
        for (const life of people) life.incompleteKda = true;
    }
    if (conflicts.size) for (const life of people) life.incompleteKda = true;
    const casts: Cast[] = [],
      actions: TeamRound["actions"] = [];
    let phase = "Unknown",
      segment = 0,
      advantage: boolean | null = null;
    const alive = new Set(
      map.participants
        .filter((p) => exact(start, p.id, "alive") === true)
        .map((p) => p.id),
    );
    let valid = clean && alive.size === 10;
    rows.forEach((e, index) => {
      if (isBreak(e)) segment++;
      if (e === start) phase = "Pre-plant";
      if (e.objectiveConflict) phase = "Unknown";
      const { actor, target, ability, objective, damage, item, source } =
        e.action;
      const p = byId.get(actor),
        victim = byId.get(target);
      for (const l of people)
        if (exact(e, l.id, "possession")) {
          l.held++;
          l.opIndex ??= index;
        }
      if (e.role === "Cast" && opposingIds.has(actor))
        responses.push(response(rows, index, ids, "Opposing cast", phase));
      if (
        e.type === "player-killed-player" &&
        ((p && opposingIds.has(target)) || (victim && opposingIds.has(actor)))
      )
        responses.push(
          response(
            rows,
            index,
            ids,
            p ? "Opponent eliminated" : "Teammate eliminated",
            phase,
          ),
        );
      if (p) {
        if (e.role === "Cast") {
          casts.push({
            priorReady: e.readyBefore === true,
            player: p.id,
            ability: ability || "Unknown",
            index,
            segment,
            phase,
            ms: e.elapsedMs ?? null,
            windows: [3, 5, 10].map((s) => follow(rows, index, s, ids)),
            competing: 0,
          });
        }
        if (e.role === "Spike" && objective)
          actions.push({ label: objective, index, phase });
        if (e.role === "Assist") p.assists++;
        if (e.type === "player-killed-player") p.kills++;
        if (e.type === "player-damaged-player") {
          if (damage > 0) {
            p.damage += damage;
            p.damageRecorded++;
          } else p.damageMissing++;
        }
        if (
          (e.role === "Damage" && source?.toLowerCase() === "operator") ||
          (e.role === "Elimination" && item?.toLowerCase() === "operator")
        ) {
          p.uses++;
          p.opIndex ??= index;
          if (e.type === "player-killed-player") p.opKills++;
          if (e.type === "player-damaged-player") p.opDamage += damage ?? 0;
        }
      }
      if (objective === "Planted" && !e.objectiveConflict) phase = "Post-plant";
      if (e.role === "Elimination") {
        if (victim) {
          victim.deaths++;
          victim.first ||= index;
        }
        if (!alive.delete(target)) {
          valid = false;
          advantage = null;
          people.forEach((l) => (l.clutch = null));
        }
        if (valid) {
          const own = people.filter((l) => alive.has(l.id)),
            opposing = alive.size - own.length;
          if (own.length > opposing && opposing > 0) advantage = won;
          if (own.length === 1 && opposing > 0) own[0].clutch = won;
        }
      }
    });
    for (const life of people)
      if (life.kills || life.deaths || life.assists)
        life.performance ??= [[], [], []];
    for (const c of casts)
      c.competing = casts.filter(
        (o) =>
          o !== c &&
          o.segment === c.segment &&
          Math.abs(diff(rows[o.index], rows[c.index])) <= 5000,
      ).length;
    return {
      sid,
      mapId: map.mapId,
      map: map.name,
      round,
      patch: map.patch,
      team,
      name: roster[0].team,
      opponent: other[0].teamId,
      side,
      people,
      against: other.map((p) => p.agent).sort(),
      lineup: roster
        .map((p) => p.id + "=" + p.agent)
        .sort()
        .join("|"),
      won,
      clean,
      casts,
      responses,
      actions,
      advantage,
      date: rows[0].time.slice(0, 10),
    };
  });
}

export function combos(casts: Cast[], gap = 3) {
  const out: Cast[][] = [];
  for (let i = 0; i < casts.length;) {
    const first = casts[i++],
      group = [first];
    while (i < casts.length) {
      const c = casts[i],
        last = group[group.length - 1];
      if (
        c.segment !== first.segment ||
        c.ms == null ||
        first.ms == null ||
        last.ms == null ||
        c.ms - last.ms < 0 ||
        c.ms - last.ms > gap * 1000 ||
        c.ms - first.ms > 10000 ||
        !(
          (!!first.site && first.site === c.site) ||
          (!!first.target && first.target === c.target)
        )
      )
        break;
      group.push(c);
      i++;
    }
    if (new Set(group.map((v) => v.player)).size > 1) out.push(group);
  }
  return out;
}
