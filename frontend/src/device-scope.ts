import type { Scope, Entry } from "./echocore/selection/state";
import type { RecordRow } from "./device-index";

export type Person = {
  id: string;
  name: string;
  team: string;
  teamId: string;
  agent: string;
};
export type Game = {
  mapId: string;
  name: string;
  patch: string;
  participants: Person[];
  rounds: number[];
  sides: Record<string, string>;
  winner: string;
  score: string;
  participantIds?: [string, string];
  scores?: [number | null, number | null];
  names?: string[];
  quality?: Quality;
};
export type Series = {
  id: string;
  date: string;
  teams: string;
  event: string;
  size: number;
  maps: Game[];
};
export type Directory = {
  series: Series[];
  total: number;
  usage: number;
  cached?: string;
};

// Input is a complete authorized public batch. The matching operation and
// all local identifiers stay in the device Worker. No series link is implied.
export type PublicRoster = {
  day: string;
  name: string;
  players: string[];
  confidence: "verified" | "high";
  until: number;
  aliases?: string[];
  region?: string;
};
export function localBrands(
  series: Series[],
  batch: PublicRoster[],
  now = Date.now(),
) {
  const candidates = new Map<string, PublicRoster[]>();
  const key = (day: string, name: string, names: string[]) => {
    const roster = new Set(names.map(norm).filter(Boolean));
    if (!norm(name) || names.length !== 5 || roster.size !== 5) return;
    return JSON.stringify([day, norm(name), [...roster].sort()]);
  };
  for (const row of batch) {
    if (
      !Number.isFinite(row.until) ||
      now >= row.until ||
      !["verified", "high"].includes(row.confidence)
    )
      continue;
    const k = key(row.day, row.name, row.players);
    if (k) candidates.set(k, [...(candidates.get(k) ?? []), row]);
  }
  const matched: Record<
    string,
    { aliases: string[]; region?: string; until: number }
  > = Object.create(null);
  const seen = new Map<string, string>();
  const ambiguous = new Set<string>();
  for (const s of series) {
    const time = Date.parse(s.date);
    if (!Number.isFinite(time)) continue;
    const day = new Date(time).toISOString().slice(0, 10);
    for (const map of s.maps)
      for (const id of Object.keys(map.sides)) {
        const players = map.participants.filter((p) => p.teamId === id);
        const name = players[0]?.team;
        if (!name || players.some((p) => p.team !== name)) continue;
        const k = key(
          day,
          name,
          players.map((p) => p.name),
        );
        const rows = k && candidates.get(k);
        if (!k || !rows || rows.length !== 1) continue;
        const previous = seen.get(k);
        if (previous && previous !== id) {
          ambiguous.add(previous);
          ambiguous.add(id);
        }
        seen.set(k, id);
        const row = rows[0];
        const aliases = [
          ...new Set([...(matched[id]?.aliases ?? []), ...(row.aliases ?? [])]),
        ];
        // A past region cannot be displayed as a current affiliation.
        const region =
          day === new Date(now).toISOString().slice(0, 10)
            ? row.region
            : undefined;
        if (region && matched[id]?.region && matched[id].region !== region)
          ambiguous.add(id);
        matched[id] = {
          aliases,
          region: region ?? matched[id]?.region,
          until: Math.min(row.until, matched[id]?.until ?? Infinity),
        };
      }
  }
  ambiguous.forEach((id) => delete matched[id]);
  return matched;
}
export type Quality = {
  categories: Record<string, number>;
  fields: Record<string, number>;
  events: number;
  expected: number;
  conflicts: number;
  gaps: number;
  rounds: number;
  completeXY: number;
  outcomes: number;
  economy: number;
  kills: number;
  snapshots: number;
  inventory: string[];
  actions: Record<string, string[]>;
  features: Record<string, string>;
  patchVerified: boolean;
};
export type Criteria = {
  recent?: number;
  startAt?: string;
  endAt?: string;
  policy: "Latest Actual" | "Latest Complete";
  seriesIds?: string[];
  instances: Record<string, string[]>;
  modules?: string[];
  filters: Record<string, string>;
};
export type Query = Scope["request"] & {
  custom: string[];
  exact?: string;
  game?: string;
  instances?: Record<string, string[]>;
  chosen?: Record<string, string[]>;
  search_id?: string;
  start?: string;
  end?: string;
  season?: string;
  tournament?: string;
  region?: string;
  patch?: string;
  player?: string;
  agent?: string;
  role?: string;
  map_name?: string;
  side?: string;
  ability?: string;
  equipment?: string;
  composition?: string;
};
export type Assignment = {
  sid: string;
  mapId: string;
  team: string;
  module: string;
  pending: boolean;
};
export type LocalScope = {
  id: string;
  query: Query;
  samples: Assignment[];
  checked: number;
  unverified: number;
  excluded: number;
  more: boolean;
};
export const norm = (s?: string) =>
  s?.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ") ?? "";
export const deviceId = (id: string) => "device:" + id;
export const sourceId = (id: string) => id.replace(/^device:/, "");

export function sampleSize(q: Query | undefined, id = "") {
  return (
    q?.cohorts?.[deviceId(sourceId(id))]?.seriesIds?.length ||
    q?.cohorts?.[deviceId(sourceId(id))]?.recent ||
    q?.chosen?.[deviceId(sourceId(id))]?.length ||
    q?.n ||
    10
  );
}

// Completed reports survive eviction of full replay and compact history.
export function nextInput(
  entries: Assignment[],
  reports: ReadonlyMap<string, Game[]>,
  cached: string | undefined,
  pendingOnly: boolean,
) {
  const remaining = entries.filter(
    (a) => !reports.has(a.sid) && (!pendingOnly || a.pending),
  );
  return (
    remaining.find((a) => a.sid === cached) ??
    remaining.find((a) => a.pending) ??
    remaining[0]
  )?.sid;
}

export function directoryMaps(games: RecordRow[], roster: RecordRow[]) {
  const byGame = new Map<string, Person[]>();
  for (const p of roster) {
    if (p.participation_status !== "active") continue;
    const key = p.series_id + "/" + p.game_id;
    const people = byGame.get(key) ?? [];
    people.push({
      id: p.player_id,
      name: p.player_name,
      team: p.team_name,
      teamId: p.team_id,
      agent: p.character_name,
    });
    byGame.set(key, people);
  }
  const result = new Map<string, Game[]>();
  for (const g of games) {
    const maps = result.get(g.series_id) ?? [];
    const participants = byGame.get(g.series_id + "/" + g.game_id) ?? [];
    maps.push({
      mapId: g.game_id,
      name: g.map,
      patch: g.patch,
      participants,
      rounds: [],
      sides: { [g.team1_id]: g.team1_side, [g.team2_id]: g.team2_side },
      winner: g.winner_team_id,
      names: [g.team1_name, g.team2_name],
      participantIds: [g.team1_id, g.team2_id],
      scores: [scoreValue(g.team1_score), scoreValue(g.team2_score)],
      score:
        g.team1_score && g.team2_score
          ? g.team1_score + " – " + g.team2_score
          : "",
    });
    result.set(g.series_id, maps);
  }
  return result;
}
function scoreValue(raw: string) {
  return /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw))
    ? Number(raw)
    : null;
}
export function teamOptions(
  d: Directory,
  brands: ReturnType<typeof localBrands> = {},
) {
  const unique = new Map<string, string>();
  const aliases = new Map<string, Set<string>>();
  const counts = new Map<string, Set<string>>();
  for (const s of d.series)
    for (const m of s.maps)
      for (const p of m.participants)
        if (p.teamId && p.team) {
          if (!unique.has(p.teamId)) unique.set(p.teamId, p.team);
          else if (unique.get(p.teamId) !== p.team) {
            const names = aliases.get(p.teamId) ?? new Set<string>();
            names.add(p.team);
            aliases.set(p.teamId, names);
          }
        }
  for (const s of d.series)
    for (const m of s.maps)
      for (const id of Object.keys(m.sides)) {
        const ids = counts.get(id) ?? new Set<string>();
        ids.add(s.id);
        counts.set(id, ids);
      }
  return [...unique]
    .map(([id, name]) => ({
      id: deviceId(id),
      aliases: [
        ...new Set([
          ...(aliases.get(id) ?? []),
          ...(brands[id]?.aliases ?? []),
        ]),
      ],
      region: brands[id]?.region,
      count: counts.get(id)?.size ?? 0,
      name,
      source: "GRID Starter · on device",
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
export function historical(d: Directory, id: string) {
  return d.series.filter((s) =>
    s.maps.some((m) => Object.hasOwn(m.sides, sourceId(id))),
  );
}
// Mirror backend.fusion.align inside the trust boundary. A name or fixture date alone never links a series.
export function align(s: Series, r: Entry) {
  if (
    r.source === "GRID Starter" &&
    r.id === s.id &&
    r.version === "af2355877299e99b27e247951415e6fb5a40fc82"
  )
    return Object.keys(s.maps[0].sides);
  if (
    !r.start ||
    Date.parse(s.date) !== Date.parse(r.start) ||
    !r.rosters ||
    r.rosters.length !== 2 ||
    r.names.length !== 2 ||
    r.mapNames?.length !== s.maps.length ||
    !s.maps.every((m, i) => norm(m.name) === norm(r.mapNames?.[i]))
  )
    return;
  const people = s.maps.flatMap((m) => m.participants);
  const order = r.names.map((name, i) => {
    const ids = Object.keys(s.maps[0].sides).filter((id) => {
      const players = people.filter((p) => p.teamId === id);
      const roster = new Set(players.map((p) => norm(p.name)).filter(Boolean));
      return (
        players.some((p) => norm(p.team) === norm(name)) &&
        new Set(r.rosters![i].map(norm).filter((x) => roster.has(x))).size >= 4
      );
    });
    return ids.length === 1 ? ids[0] : "";
  });
  return order.every(Boolean) && new Set(order).size === 2 ? order : undefined;
}
export function linkedScope(d: Directory, scope: Scope) {
  const samples: Assignment[] = [];
  let failed = 0;
  for (const id of scope.request.teams)
    for (const [module, group] of Object.entries(scope.teams[id].modules)) {
      for (const r of group.selected) {
        const links = d.series
          .map((s) => ({ s, order: align(s, r) }))
          .filter((x) => x.order);
        if (links.length !== 1) {
          failed++;
          continue;
        }
        const { s, order } = links[0];
        const team =
          r.source === "GRID Starter"
            ? id
            : order![
                r.teamIds?.indexOf(id) ??
                  r.names.indexOf(id.replace(/^vct:/, ""))
              ];
        if (!team) {
          failed++;
          continue;
        }
        for (const [i, m] of s.maps.entries()) {
          if (
            (r.games && !r.games.includes(m.mapId)) ||
            (r.mapIds && !r.mapIds.includes(r.orderedMapIds?.[i] ?? ""))
          )
            continue;
          samples.push({
            sid: s.id,
            mapId: m.mapId,
            team,
            module,
            pending: false,
          });
        }
      }
    }
  return { samples, failed };
}
export function eligibleMap(
  m: Game,
  team: string,
  q: Query,
  roles: Record<string, string>,
) {
  const p = m.participants.filter((p) => p.teamId === team);
  return (
    Object.hasOwn(m.sides, team) &&
    (!q.game || q.game === m.mapId) &&
    (!q.patch || q.patch === m.patch) &&
    (!q.map_name || norm(q.map_name) === norm(m.name)) &&
    (!q.side ||
      m.sides[team] === (q.side === "attack" ? "attacker" : "defender")) &&
    (!q.composition ||
      q.composition
        .split(",")
        .every((a: string) => p.some((v) => norm(v.agent) === norm(a)))) &&
    (!(q.player || q.agent || q.role) ||
      p.some(
        (v) =>
          (!q.player || q.player === v.id || norm(q.player) === norm(v.name)) &&
          (!q.agent || norm(q.agent) === norm(v.agent)) &&
          (!q.role || norm(roles[norm(v.agent)]) === norm(q.role)),
      ))
  );
}
export function resolve(
  d: Directory,
  q: Query,
  presets: Record<string, string[]>,
  reports: Map<string, Game[]>,
  limit = 2 * q.n,
  roles: Record<string, string> = {},
  cached: ReadonlySet<string> = new Set(reports.keys()),
): LocalScope {
  if (q.cohorts) {
    const direct = q.relationship === "direct";
    const groups = q.teams.map((key) => {
      const c = q.cohorts![key];
      const ids = c.seriesIds ?? Object.keys(c.instances);
      const rows = historical(d, key)
        .filter(
          (s) =>
            (!c.startAt || Date.parse(s.date) >= Date.parse(c.startAt)) &&
            (!c.endAt || Date.parse(s.date) < Date.parse(c.endAt)),
        )
        .sort(
          (a, b) =>
            Date.parse(b.date) - Date.parse(a.date) || b.id.localeCompare(a.id),
        );
      const index = new Map(rows.map((s) => [s.id, s]));
      const ordered = ids.length ? ids.map((id) => index.get(id)!) : rows;
      if (
        ordered.some(
          (s) =>
            !s ||
            c.instances[s.id]?.some(
              (id) => !s.maps.some((m) => m.mapId === id),
            ),
        )
      )
        throw Error("Exact membership unavailable");
      const query: Query = {
        ...q,
        cohorts: undefined,
        teams: [key],
        modules: c.modules ?? q.modules,
        mode: c.policy,
        ...c.filters,
        n: direct ? 500 : sampleSize(q, key),
      };
      const source = { ...d, series: ordered };
      return resolve(
        source,
        { ...query, cohorts: undefined, instances: c.instances },
        presets,
        reports,
        limit,
        roles,
        cached,
      );
    });
    let joined = groups.flatMap((g) => g.samples);
    if (direct) {
      const bindings = new Map<string, Assignment[]>();
      for (const a of joined) {
        const key = JSON.stringify([a.module, a.sid, a.mapId]);
        const list = bindings.get(key) ?? [];
        list.push(a);
        bindings.set(key, list);
      }
      const used = new Map<string, Set<string>>();
      joined = [];
      for (const list of bindings.values()) {
        if (list.length !== 2) continue;
        const a = list[0],
          ids = used.get(a.module) ?? new Set<string>();
        if (!ids.has(a.sid) && ids.size >= sampleSize(q, q.teams[0])) continue;
        ids.add(a.sid);
        used.set(a.module, ids);
        joined.push(
          ...list.map((x) => ({ ...x, pending: list.some((y) => y.pending) })),
        );
      }
    }
    return {
      query: q,
      id: q.search_id ?? "",
      samples: joined,
      checked: groups.reduce((n, g) => n + g.checked, 0),
      excluded: groups.reduce((n, g) => n + g.excluded, 0),
      more: groups.some((g) => g.more),
      unverified: new Set(
        joined
          .filter((a) => a.pending)
          .map((a) => [a.team, a.module, a.sid].join("/")),
      ).size,
    };
  }
  const samples: Assignment[] = [];
  const unchecked = new Set<string>(),
    checked = new Set<string>(),
    excluded = new Set<string>();
  let more = false;
  for (const key of q.teams) {
    const team = sourceId(key),
      chosen = q.chosen?.[key];
    const candidates = historical(d, key).filter((s) => {
      const day = s.date.slice(0, 10);
      return (
        (!chosen?.length || chosen.includes(s.id)) &&
        (!q.start || day >= q.start) &&
        (!q.end || day <= q.end) &&
        (!q.season || day.startsWith(String(q.season))) &&
        (!q.tournament || norm(s.event) === norm(q.tournament)) &&
        (!q.region ||
          norm(s.event)
            .split(/[\s-]+/)
            .includes(norm(q.region))) &&
        (!q.exact || s.id === q.exact)
      );
    });
    for (const module of q.modules) {
      const required = (q.shared ? q.modules : [module]).flatMap(
        (k) => presets[k] ?? q.custom,
      );
      let taken = 0,
        probes = 0;
      for (const s of candidates) {
        if (taken >= sampleSize(q, key)) break;
        const known = reports.get(s.id);
        const maps = (known ?? s.maps).filter(
          (m) =>
            (!q.instances?.[s.id] || q.instances[s.id].includes(m.mapId)) &&
            eligibleMap(m, team, q, roles),
        );
        if (!maps.length) continue;
        const needsEvidence = !!(
          q.ability ||
          q.equipment ||
          (q.mode === "Latest Complete" &&
            required.some((k) => !["results", "agents"].includes(k)))
        );
        const pending = !known && needsEvidence;
        if (
          needsEvidence &&
          !cached.has(s.id) &&
          probes++ >= Math.max(limit, chosen?.length ?? 0)
        ) {
          more = true;
          break;
        }
        const label = key + "/" + module + "/" + s.id;
        if (pending) unchecked.add(label);
        else checked.add(label);
        const retained = maps.filter(
          (m) =>
            pending ||
            !(q.ability || q.equipment) ||
            m.participants.some((p) => {
              if (
                p.teamId !== team ||
                (q.player &&
                  p.id !== q.player &&
                  norm(p.name) !== norm(q.player)) ||
                (q.agent && norm(p.agent) !== norm(q.agent)) ||
                (q.role && norm(q.role) !== norm(roles[norm(p.agent)]))
              )
                return false;
              const actions = m.quality?.actions[p.id] ?? [];
              return (
                (!q.ability || actions.includes("cast/" + norm(q.ability))) &&
                (!q.equipment || actions.includes("item/" + norm(q.equipment)))
              );
            }),
        );
        const complete = retained.every((m) =>
          required.every((k) =>
            m.quality
              ? m.quality.features[k] === "Available"
              : k === "results"
                ? !!m.winner
                : k === "agents" &&
                  m.participants.length === 10 &&
                  m.participants.every((p) => p.agent),
          ),
        );
        if (
          !retained.length ||
          (!pending && q.mode === "Latest Complete" && !complete)
        ) {
          excluded.add(label);
          continue;
        }
        for (const m of retained)
          samples.push({ sid: s.id, mapId: m.mapId, module, team, pending });
        taken++;
      }
    }
  }
  return {
    id: q.search_id ?? "",
    query: q,
    samples,
    checked: checked.size,
    unverified: unchecked.size,
    excluded: excluded.size,
    more,
  };
}
export function forRoute(
  samples: Assignment[],
  route: string,
  modules: string[] = [],
) {
  const aliases: Record<string, string[]> = {
    "match/match-replay": ["Replay"],
    "match/kill-moments": ["Kill Moment Analysis", "Kills"],
    "match/death-analysis": ["Death Analysis"],
    "match/major-events": ["Kills", "Round Outcomes"],
    "tactical/heatmaps": ["Heatmaps", "Tactical Map", "Movement"],
    tactical: ["Tactical Map", "Heatmaps"],
    "tactical/utility-analysis": ["Utility Analysis"],
    "tactical/operator-profiler": ["Operator Analysis"],
    player: ["Player Profiles", "Player Statistics"],
    economy: ["Economy"],
    agents: ["Agent Composition"],
    opponent: ["Opponent Intelligence"],
    team: ["Team Analysis"],
    overview: ["Results", "Team Analysis"],
  };
  const selected = aliases[route]?.find(
    (k) => modules.includes(k) || samples.some((a) => a.module === k),
  );
  return selected ? samples.filter((a) => a.module === selected) : samples;
}
