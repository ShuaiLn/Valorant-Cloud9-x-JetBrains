// Statistical summaries of recorded game events, scoped to one player and map.
type Row = Record<string, any>;
type Anchor = { round: number; index: number };
type Cell = Anchor & { x: number; y: number; seconds: number };
type Mark = Anchor & { label: string; xy: string; time: string };
const second = 1_000_000_000n;
const abs = (x: bigint) => (x < 0n ? -x : x);
const exact = (lane: Row | undefined, field: string) =>
  lane?.[field]?.[2] === "Exact" ? lane[field][0] : null;

// Distances here describe differences in reported coordinates at one source event.
// No conversion to metres, contact, line of sight or floor membership.
export function separation(a: Row | undefined, b: Row | undefined) {
  const p = exact(a, "position"),
    q = exact(b, "position");
  if (
    ![p, q].every(
      (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite),
    )
  )
    return null;
  const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
  return Number.isFinite(d) ? d : null;
}

export function teamSpread(lanes: (Row | undefined)[]) {
  if (lanes.length !== 5 || lanes.some((l) => exact(l, "alive") !== true))
    return null;
  const gaps = lanes.flatMap((lane, i) =>
    lanes.slice(i + 1).map((other) => separation(lane, other)),
  );
  return gaps.every((n) => n !== null)
    ? gaps.reduce((a, b) => a + b, 0) / gaps.length
    : null;
}

// Frozen S1 baseline for historical evidence tests and the sampling benchmark only.
// Live clients use aggregate() below. No worker or UI instantiates this class.
export class Profile {
  private grid = new Map<string, Cell>();
  private marks: Mark[] = [];
  private excluded = 0;
  private requested = 0;
  private observed = 0;
  private casts = 0;
  private held = 0;
  private uses = 0;
  private samples: (Anchor & { x: number; y: number; time: string })[] = [];

  add(rows: Row[], round: number, pid: string) {
    const freeze = rows.filter((e) => e.type === "round-ended-freezetime");
    const won = rows.filter((e) => e.type === "team-won-round");
    const start = BigInt(freeze[0]?.tickNs ?? 0);
    const end = BigInt(won[0]?.tickNs ?? 0);
    const valid =
      freeze.length === 1 &&
      won.length === 1 &&
      end > start &&
      end - start <= 3600n * second &&
      !rows.some(
        (e) =>
          e.paused ||
          e.order === "Conflicting" ||
          e.break === "Sequence gap" ||
          e.session !== rows[0].session,
      );
    const points = new Map<bigint, { index: number; xy: number[] } | null>();
    const stops: bigint[] = [];
    rows.forEach((e, index) => {
      const lane = e.lanes[pid];
      const xy: number[] | null = exact(lane, "position");
      const tick = BigInt(e.tickNs);
      const mark = (label: string) =>
        this.marks.push({
          round,
          index,
          time: e.time,
          label,
          xy: xy?.join(", ") ?? "Unknown",
        });
      if (exact(lane, "possession")) {
        mark("Operator held");
        this.held++;
      }
      if (e.action.actor === pid) {
        if (e.role === "Cast") {
          this.casts++;
          mark("Cast · " + (e.action.ability || "Unknown ability"));
        }
        if (
          (e.role === "Damage" &&
            e.action.source?.toLowerCase() === "operator") ||
          (e.role === "Elimination" &&
            e.action.item?.toLowerCase() === "operator")
        ) {
          this.uses++;
          mark("Operator · " + e.role);
        }
      }
      if (!valid || tick < start || tick >= end) return;
      if (exact(lane, "alive") === false) stops.push(tick);
      if (!xy || lane?.alive?.[0] !== true) return;
      const previous = points.get(tick);
      if (previous === undefined) points.set(tick, { index, xy });
      else if (
        previous &&
        (previous.xy[0] !== xy[0] || previous.xy[1] !== xy[1])
      )
        points.set(tick, null);
    });
    if (!valid) {
      this.excluded++;
      return;
    }
    this.requested += Number(end - start) / 1e9;
    const bins = new Map<
      bigint,
      {
        index: number;
        tick: bigint;
        xy: number[];
        distance: bigint;
        length: bigint;
      }
    >();
    for (const [tick, p] of points) {
      if (!p) continue;
      const origin = start + ((tick - start) / second) * second;
      const length = end - origin < second ? end - origin : second;
      const distance = abs(tick - (origin + length / 2n));
      const previous = bins.get(origin);
      if (
        !previous ||
        distance < previous.distance ||
        (distance === previous.distance && tick < previous.tick)
      )
        bins.set(origin, { ...p, tick, distance, length });
    }
    for (const [origin, b] of bins) {
      this.samples.push({
        round,
        index: b.index,
        x: b.xy[0],
        y: b.xy[1],
        time: rows[b.index].time,
      });
      const [x, y] = b.xy.map((v) => Math.floor(v / 500) * 500);
      const key = x + "," + y;
      const cell = this.grid.get(key) ?? {
        x,
        y,
        seconds: 0,
        round,
        index: b.index,
      };
      const stop = stops.find((t) => t > b.tick);
      const seconds =
        Number(stop && stop - origin < b.length ? stop - origin : b.length) /
        1e9;
      this.observed += seconds;
      cell.seconds += seconds;
      this.grid.set(key, cell);
    }
  }
  page(offset: number) {
    const cells = [...this.grid.values()].sort(
      (a, b) => b.seconds - a.seconds || a.x - b.x || a.y - b.y,
    );
    return {
      excluded: this.excluded,
      requested: this.requested,
      observed: this.observed,
      casts: this.casts,
      held: this.held,
      uses: this.uses,
      cellCount: cells.length,
      markCount: this.marks.length,
      sampleCount: this.samples.length,
      samples: this.samples.slice(offset, offset + 20),
      density: cells
        .slice(0, 512)
        .map(({ x, y, seconds }) => ({ x, y, seconds })),
      cells: cells.slice(offset, offset + 20),
      marks: this.marks.slice(offset, offset + 20),
    };
  }
}
export type TacticalPage = ReturnType<Profile["page"]>;

// Time is relative to freeze end in integer nanoseconds. Retain exact event XY,
// including observations whose living state cannot support a time estimate.
import { norm, type Game } from "./device-scope";
export const CELL = 200;
export const STEP = 500;
export const origin = (v: number) => Math.floor(v / CELL) * CELL;
type Point = [
  tick: number,
  index: number,
  x: number | null,
  y: number | null,
  state: number,
  time: string,
  side: string,
  ability: string,
  item: string,
  held: boolean,
  role: string,
  inventory?: string[],
];
export type Track = {
  sid: string;
  mapId: string;
  team: string;
  pid: string;
  agent: string;
  round: number;
  duration: number;
  plant: number | null;
  valid: boolean;
  events: Point[];
};
export type HeatFilter = {
  team: string;
  compare: string;
  pid: string;
  agent: string;
  ability: string;
  item: string;
  side: string;
  phase: string;
  round: number;
  all: boolean;
  layer: string;
};
export function buildTrack(
  map: Game,
  round: number,
  rows: Row[],
  gear?: Map<string, Record<string, string[]>>,
): Track[] {
  const freeze = rows.filter((e) => e.type === "round-ended-freezetime"),
    end = rows.filter((e) => e.type === "team-won-round");
  const start = BigInt(freeze[0]?.tickNs ?? 0),
    duration = Number(BigInt(end[0]?.tickNs ?? 0) - start);
  const valid =
    freeze.length === 1 &&
    end.length === 1 &&
    duration > 0 &&
    duration <= 3600e9 &&
    !rows.some(
      (e) =>
        e.paused ||
        e.order === "Conflicting" ||
        e.break === "Sequence gap" ||
        e.session !== rows[0].session,
    );
  const planted = rows.find((e) => e.type === "player-completed-plantBomb");
  const plant = rows.some((e) => e.objectiveConflict)
    ? null
    : planted
      ? Number(BigInt(planted.tickNs) - start)
      : duration;
  return map.participants.map((p) => {
    const events: Point[] = rows.map((e, i) => {
      const lane = e.lanes[p.id],
        xy = exact(lane, "position"),
        alive = lane?.alive,
        actor = e.action.actor === p.id;
      const state =
        alive?.[0] === true
          ? alive[2] === "Exact"
            ? 2
            : 1
          : alive?.[0] === false
            ? -1
            : 0;
      const observation: Point = [
        Number(BigInt(e.tickNs) - start),
        i,
        xy?.[0] ?? null,
        xy?.[1] ?? null,
        state,
        e.time,
        lane?.side?.[0] ?? "",
        actor && e.role === "Cast" ? e.action.ability || "Unverified" : "",
        actor ? (e.action.item ?? e.action.source ?? "") : "",
        !!exact(lane, "possession"),
        e.role ?? "",
      ];
      const items = gear?.get(e.eventId)?.[p.id];
      if (items?.length) observation.push(items);
      return observation;
    });
    return {
      sid: "",
      mapId: map.mapId,
      team: p.teamId,
      pid: p.id,
      agent: p.agent,
      round,
      duration,
      plant,
      valid,
      events,
    };
  });
}
type Evidence = {
  sid: string;
  mapId: string;
  pid: string;
  round: number;
  index: number;
  time: string;
};
type Sample = Evidence & { x: number; y: number; state: string };
type Bin = Evidence & { x: number; y: number; seconds: number; count: number };
export function summarize(rows: Track[], q: HeatFilter, step = STEP) {
  const grid = new Map<string, Bin>(),
    samples: Sample[] = [],
    marks: (Evidence & { xy: string; label: string })[] = [];
  const matches = new Set<string>(),
    rounds = new Set<string>();
  let observed = 0,
    requested = 0,
    excluded = 0,
    events = 0,
    fresh = 0,
    alive = 0,
    bounded = 0,
    unknown = 0,
    dead = 0,
    conflicts = 0,
    aliveSeconds = 0;
  const window = step * 1e6;
  for (const r of rows) {
    if (
      (q.team && r.team !== q.team) ||
      (q.pid && r.pid !== q.pid) ||
      (q.agent && norm(q.agent) !== norm(r.agent)) ||
      (q.round && r.round !== q.round)
    )
      continue;
    const side = r.events.find((e) => e[0] === 0 && e[6])?.[6];
    if (q.side && side !== q.side) continue;
    if (!r.valid || (q.phase && r.plant == null)) excluded++;
    const begin = q.phase === "Post-plant" ? (r.plant ?? 0) : 0,
      finish = q.phase === "Pre-plant" ? (r.plant ?? 0) : r.duration;
    const valid =
      r.valid &&
      (!q.phase || r.plant != null) &&
      begin >= 0 &&
      finish <= r.duration &&
      finish > begin;
    if (valid) {
      requested += (finish - begin) / 1e9;
      rounds.add([r.sid, r.mapId, r.round].join("/"));
    }
    const anchor = (p: Point) => ({
      sid: r.sid,
      mapId: r.mapId,
      round: r.round,
      pid: r.pid,
      index: p[1],
      time: p[5],
    });
    const times = new Map<number, Point | null>(),
      stops: number[] = [],
      liveBins = new Set<number>();
    for (const p of r.events) {
      const [t, , x, y, state, , , ability, item, held, role, items] = p;
      const match =
        (!q.ability || norm(q.ability) === norm(ability)) &&
        (!q.item ||
          norm(q.item) === norm(item) ||
          (held && norm(q.item) === "operator") ||
          items?.some((v) => norm(v) === norm(q.item)));
      const inside = valid && t >= begin && t < finish;
      if (match && (!q.phase || inside)) {
        const mark = (label: string) =>
          marks.push({
            ...anchor(p),
            label,
            xy: x == null ? "Unknown" : x + ", " + y,
          });
        if (ability) mark("Cast · " + ability);
        if (held) mark("Operator held");
        if (q.item && items?.some((v) => norm(v) === norm(q.item)) && !held)
          mark("Recorded inventory · " + q.item);
        if (item) mark(role + " · " + item);
      }
      if (!inside) continue;
      events++;
      if (state < 0) stops.push(t);
      if (state > 0)
        liveBins.add(begin + Math.floor((t - begin) / window) * window);
      if (x == null || y == null) continue;
      fresh++;
      if (state === 2) alive++;
      else if (state === 1) bounded++;
      else if (state < 0) dead++;
      else unknown++;
      const prior = times.get(t);
      if (prior === null) continue;
      if (prior && (prior[2] !== x || prior[3] !== y || prior[4] * state < 0)) {
        times.set(t, null);
        conflicts++;
        continue;
      }
      if (!prior || match) times.set(t, p);
    }
    const weight = (base: number, t: number) => {
      const stop = stops.find((s) => s > t) ?? finish;
      return Math.max(0, Math.min(finish, stop, base + window) - base) / 1e9;
    };
    for (const base of liveBins) aliveSeconds += weight(base, base - 1);
    const bins = new Map<number, Point>();
    for (const p of times.values()) {
      if (!p) continue;
      const [t, , x, y, state, , , ability, item, held, , items] = p;
      if (
        (q.ability && norm(q.ability) !== norm(ability)) ||
        (q.item &&
          norm(q.item) !== norm(item) &&
          !(held && norm(q.item) === "operator") &&
          !items?.some((v) => norm(v) === norm(q.item)))
      )
        continue;
      if (
        q.layer !== "observations" &&
        (state <= 0 || (q.layer === "exact" && state !== 2))
      )
        continue;
      const base =
        q.layer === "observations"
          ? t
          : begin + Math.floor((t - begin) / window) * window;
      const center = (base + Math.min(finish, base + window)) / 2,
        prior = bins.get(base);
      const sample = {
        ...anchor(p),
        x: x!,
        y: y!,
        state:
          state === 2
            ? "Alive · exact"
            : state === 1
              ? "Alive · bounded"
              : state === -1
                ? "Dead"
                : "Unverified",
      };
      samples.push(sample);
      matches.add(r.sid);
      if (!prior || Math.abs(t - center) < Math.abs(prior[0] - center))
        bins.set(base, p);
    }
    for (const [base, p] of bins) {
      const x = origin(p[2]!),
        y = origin(p[3]!),
        key = x + "," + y,
        seconds = q.layer === "observations" ? 0 : weight(base, p[0]);
      const cell = grid.get(key) ?? {
        ...anchor(p),
        x,
        y,
        seconds: 0,
        count: 0,
      };
      cell.seconds += seconds;
      cell.count++;
      observed += seconds;
      grid.set(key, cell);
    }
  }
  const count = [...grid.values()].reduce((s, c) => s + c.count, 0);
  const cells = [...grid.values()]
    .map((c) => ({
      ...c,
      share:
        q.layer === "observations"
          ? c.count / count
          : observed
            ? c.seconds / observed
            : 0,
    }))
    .sort((a, b) => b.share - a.share || a.x - b.x || a.y - b.y);
  const density = cells.map(({ x, y, share }) => [x, y, share]);
  return (offset: number) => ({
    density: density.slice(0, 4096),
    cells: cells.slice(offset, offset + 20),
    samples: samples.slice(offset, offset + 20),
    marks: marks.slice(offset, offset + 20),
    cellCount: cells.length,
    sampleCount: samples.length,
    markCount: marks.length,
    count,
    events,
    fresh,
    alive,
    bounded,
    unknown,
    dead,
    conflicts,
    observed,
    requested,
    excluded,
    aliveSeconds,
    series: matches.size,
    rounds: rounds.size,
    team: q.team,
  });
}
export function aggregate(rows: Track[], q: HeatFilter, sources: string[]) {
  const teams = [...new Set(rows.map((r) => r.team))],
    ability = new Set<string>(),
    item = new Set<string>();
  for (const r of rows)
    for (const p of r.events) {
      if (p[7]) ability.add(p[7]);
      if (p[8]) item.add(p[8]);
      if (p[9]) item.add("Operator");
      for (const v of p[11] ?? []) item.add(v);
    }
  const left = summarize(rows, q),
    right = q.compare
      ? summarize(rows, { ...q, team: q.compare, pid: "" })
      : undefined;
  return (offset: number) => ({
    sources,
    teams,
    ability: [...ability].sort(),
    item: [...item].sort(),
    groups: [left(offset), ...(right ? [right(offset)] : [])],
  });
}
export type Page = ReturnType<ReturnType<typeof aggregate>>;
