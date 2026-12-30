import type { Team, Scope } from "../selection/state";
import { orderedTeams, type Ready } from "../services/preparation";
import {
  historical,
  sourceId,
  type Directory,
  type Query,
  type Criteria,
} from "../../device-scope";

export type GameRow = {
  id: string;
  name: string;
  patch?: string;
  definitionId?: string;
  layoutRevision?: string;
  score?: string;
  names?: string[];
  participantIds?: string[];
  scores?: (number | null)[];
};
export function resultRow(map: GameRow, seriesNames?: string[]) {
  const names = map.names ?? seriesNames ?? [];
  // Versions before the paired projection supplied an ordered score string.
  const legacy = /^(\d+)\s*–\s*(\d+)$/.exec(map.score ?? "");
  const scores = map.scores ?? legacy?.slice(1).map(Number);
  const ids = map.participantIds;
  const paired =
    (!ids || (ids.length === 2 && ids.every(Boolean) && ids[0] !== ids[1])) &&
    names.length === 2 &&
    names.every(Boolean) &&
    scores?.length === 2 &&
    scores.every((n) => n !== null && Number.isSafeInteger(n) && n >= 0);
  const score = paired ? scores!.join(" – ") : "";
  const title = map.name?.trim().replace(/^./, (c) => c.toUpperCase());
  return {
    names,
    score,
    title,
    label: [title, names.join(score ? " " + score + " " : " vs ")]
      .filter(Boolean)
      .join(" · "),
  };
}
export type Row = {
  id: string;
  date: string;
  start?: string;
  names: string[];
  event?: string;
  participants?: string[];
  maps: GameRow[];
  score?: string;
  source: string;
  coverage?: { features: Record<string, string>; sourceAvailability?: string };
  available?: boolean;
};
export const focuses = {
  general: "General Analysis",
  attack: "Attack Patterns",
  defense: "Defensive Patterns",
  operator: "Operator Intelligence",
  utility: "Utility Coordination",
  economy: "Economy",
  composition: "Agent Composition",
};
export type Sample = {
  recent: number;
  // Navigation only. The query serializes the frozen membership separately.
  foreground?: { sid: string; mapId: string };
  from: string;
  through: string;
  series: string[];
  instances: Record<string, string[]>;
  filters: Record<string, string>;
  policy: Criteria["policy"];
  modules: string[];
};
export const fresh = (): Sample => ({
  recent: 3,
  from: "",
  through: "",
  series: [],
  instances: {},
  filters: {},
  policy: "Latest Actual",
  modules: [],
});
export type Draft = {
  own: string;
  opponent: string;
  direct: boolean;
  focus: keyof typeof focuses;
  cohorts: Record<string, Sample>;
  common: Sample;
  shared: boolean;
  custom: string[];
};
export const blank = (): Draft => ({
  own: "",
  opponent: "",
  direct: false,
  focus: "general",
  cohorts: {},
  common: fresh(),
  shared: false,
  custom: [],
});
export const device = (id: string) => id.startsWith("device:");
export const keys = (d: Draft) => [d.own, d.opponent].filter(Boolean);
export const relationship = (d: Draft) =>
  d.direct ? "Head-to-head" : d.own ? "Independent histories" : "Opponent only";
export function sorted(teams: Team[], search: string) {
  const needle = search.normalize("NFKC").trim().toLowerCase();
  return teams
    .filter((t) =>
      [t.name, t.source, t.region ?? "", ...(t.aliases ?? [])].some((s) =>
        s.normalize("NFKC").toLowerCase().includes(needle),
      ),
    )
    .sort(
      (a, b) =>
        (a.region || "~").localeCompare(b.region || "~") ||
        (b.count ?? -1) - (a.count ?? -1) ||
        a.name.localeCompare(b.name, "en", { sensitivity: "base" }) ||
        a.id.localeCompare(b.id, "en"),
    );
}
export function localRows(d: Directory, id: string): Row[] {
  return historical(d, id).map((s) => ({
    id: s.id,
    start: s.date,
    date: new Date(s.date).toISOString().slice(0, 10),
    event: s.event,
    participants: (
      s.maps[0].participantIds ?? Object.keys(s.maps[0].sides)
    ).map((k) => "device:" + k),
    names:
      s.maps[0].names ??
      Object.keys(s.maps[0].sides).map(
        (k) =>
          s.maps[0].participants.find((p) => p.teamId === k)?.team ??
          "Unknown team",
      ),
    source: "GRID Starter · on device",
    maps: s.maps.map((m) => ({
      id: m.mapId,
      name: m.name,
      score: m.score,
      patch: m.patch,
      names: m.names,
      scores: m.scores,
      participantIds: m.participantIds,
    })),
  }));
}
// An omitted map list means the whole series. Expand it before removing a chip.
export function toggle(
  s: Sample,
  id: string,
  map?: string,
  maps: GameRow[] = [],
) {
  const instances = { ...s.instances };
  const old =
    instances[id] ?? (s.series.includes(id) ? maps.map((m) => m.id) : []);
  const next = map
    ? old.includes(map)
      ? old.filter((m) => m !== map)
      : [...old, map]
    : [];
  if (next.length) instances[id] = next;
  else delete instances[id];
  const series = next.length
    ? [...new Set([...s.series, id])]
    : s.series.includes(id)
      ? s.series.filter((x) => x !== id)
      : [...s.series, id];
  const target =
    map && next.length
      ? { sid: id, mapId: next.includes(map) ? map : next[0] }
      : s.foreground?.sid === id
        ? undefined
        : s.foreground;
  return { ...s, series, instances, foreground: target };
}
function boundary(day: string, offset = 0) {
  if (!day) return;
  const t = new Date(day + "T00:00:00Z");
  if (t.toISOString().slice(0, 10) !== day) throw Error("Invalid day");
  t.setUTCDate(t.getUTCDate() + offset);
  return t.toISOString();
}
export function query(d: Draft, local: boolean): Query | undefined {
  const teams = keys(d).filter((k) => device(k) === local);
  if (!teams.length) return;
  const cohorts: Record<string, Criteria> = {};
  const modules = new Set<string>();
  for (const key of teams) {
    const s = d.direct ? d.common : d.cohorts[key];
    if (
      (s.from && s.through && s.from > s.through) ||
      s.series.length > 500 ||
      Object.values(s.instances).flat().length > 500 ||
      (!s.series.length &&
        (!Number.isInteger(s.recent) || s.recent < 1 || s.recent > 500))
    )
      throw Error("Invalid range");
    const presets = [...s.modules, ...(d.custom.length ? ["Custom"] : [])];
    if (!presets.length)
      presets.push(s.policy === "Latest Complete" ? "Default" : "Results");
    presets.forEach((m) => modules.add(m));
    cohorts[key] = {
      ...(s.series.length ? { seriesIds: s.series } : { recent: s.recent }),
      instances: s.instances,
      startAt: boundary(s.from),
      endAt: boundary(s.through, 1),
      policy: s.policy,
      modules: presets,
      filters: Object.fromEntries(
        Object.entries(s.filters).filter(([, v]) => v.trim()),
      ),
    };
  }
  const n = Math.max(
    ...Object.values(cohorts).map((c) => c.recent ?? c.seriesIds!.length),
  );
  return {
    teams,
    relationship:
      teams.length === 1 ? "opponent" : d.direct ? "direct" : "independent",
    mode: Object.values(cohorts).some((c) => c.policy === "Latest Complete")
      ? "Latest Complete"
      : "Latest Actual",
    cohorts,
    n: local ? n : Math.min(100, n),
    modules: [...modules],
    shared: d.shared,
    custom: d.custom,
    focus: d.focus,
  };
}
export function restored(scope?: Scope, q?: Query, roles?: Ready["roles"]) {
  const d = blank();
  const all = orderedTeams(
    [...(scope?.request.teams ?? []), ...(q?.teams ?? [])],
    roles,
  );
  d.opponent = all.at(-1) ?? "";
  d.own = all.length === 2 ? all[0] : "";
  for (const key of all) {
    const request = (device(key) ? q : scope?.request) as Query;
    const c = request.cohorts?.[key];
    d.focus = (request.focus ?? "general") as Draft["focus"];
    d.shared = request.shared;
    d.custom = request.custom ?? [];
    d.direct = request.relationship === "direct";
    const s = {
      ...fresh(),
      recent: c?.recent ?? request.n,
      from: c?.startAt?.slice(0, 10) ?? request.start ?? "",
      through: c?.endAt
        ? new Date(Date.parse(c.endAt) - 1).toISOString().slice(0, 10)
        : (request.end ?? ""),
      series:
        c?.seriesIds ??
        (c && Object.keys(c.instances).length
          ? Object.keys(c.instances)
          : request.exact
            ? [request.exact]
            : []),
      instances:
        c?.instances ??
        (request.exact && request.game
          ? { [request.exact]: [request.game] }
          : {}),
      filters:
        c?.filters ??
        Object.fromEntries(
          [
            "season",
            "patch",
            "role",
            "player",
            "agent",
            "ability",
            "composition",
            "side",
            "tournament",
            "map_name",
            "region",
            "equipment",
          ].flatMap((k) => {
            const value = request[k as keyof Query];
            return value ? [[k, String(value)]] : [];
          }),
        ),
      policy: c?.policy ?? (request.mode as Criteria["policy"]),
      modules: (c?.modules ?? request.modules).filter((m) => m !== "Custom"),
    };
    d.cohorts[key] = s;
    if (d.direct) d.common = s;
  }
  return d;
}
export function unavailable(r: Row) {
  if (
    !r.id ||
    !r.source ||
    r.available === false ||
    ["Denied", "Unavailable", "Blocked", "Revoked"].includes(
      r.coverage?.sourceAvailability ?? "",
    )
  )
    return "Match unavailable for this selection";
  if (!r.maps.length && r.coverage?.features.results !== "Available")
    return "No eligible games or results";
  if (
    r.maps.some((m) => !m.id) ||
    new Set(r.maps.map((m) => m.id)).size !== r.maps.length
  )
    return "Game identity unavailable";
  return "";
}

// Recent is a user action. Freeze the visible series in order, without
// silently skipping a newer unavailable contest in favor of an older one.
export function shortcut(s: Sample, rows: Row[], n: number) {
  if (!Number.isInteger(n) || n < 1 || n > 500) return;
  const candidates = rows.slice(0, n);
  if (!candidates.length || candidates.some(unavailable)) return;
  return {
    ...s,
    recent: n,
    foreground: undefined,
    series: candidates.map((r) => r.id),
    instances: {},
  };
}

export function preferredGame(s: Sample, team: string) {
  const picked = s.foreground;
  if (
    picked &&
    s.series.includes(picked.sid) &&
    s.instances[picked.sid]?.includes(picked.mapId)
  )
    return { team, ...picked };
  const sid = s.series[0];
  const mapId = s.instances[sid]?.[0];
  if (sid && (mapId || !device(team))) return { team, sid, mapId };
}

export function explicitDraft(d: Draft, history: Record<string, Row[]>) {
  if (!d.opponent) return false;
  return keys(d).every((id) => {
    const sample = d.direct ? d.common : d.cohorts[id];
    if (!sample?.series.length || !history[id]) return false;
    const inventory = new Map(history[id].map((r) => [r.id, r]));
    return sample.series.every((sid) => {
      const row = inventory.get(sid);
      return (
        row &&
        !unavailable(row) &&
        (!sample.instances[sid] ||
          (sample.instances[sid].length > 0 &&
            sample.instances[sid].every((game) =>
              row.maps.some((m) => m.id === game),
            )))
      );
    });
  });
}
export { sourceId };

// Use the same membership and query checks as the complete draft, one side at a time.
export function nextHistory(
  d: Draft,
  active: string,
  history: Record<string, Row[]>,
) {
  const other =
    active === d.own ? d.opponent : active === d.opponent ? d.own : "";
  if (d.direct || !other || !active || !history[other] || !history[active])
    return;
  function valid(id: string) {
    const one = { ...d, own: "", opponent: id };
    if (!explicitDraft(one, history)) return false;
    const { from, through, series } = one.cohorts[id];
    if (
      (from || through) &&
      history[id].some(
        (row) =>
          series.includes(row.id) &&
          ((from && row.date < from) || (through && row.date > through)),
      )
    )
      return false;
    try {
      return !!query(one, device(id));
    } catch {
      return false;
    }
  }
  return valid(active) && !valid(other) ? other : undefined;
}
