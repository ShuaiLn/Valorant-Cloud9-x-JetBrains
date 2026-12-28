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

// Only the heatmap projection uses reconstructed health evidence. The original
// replay field stamps and the frozen Profile above are independent of it.
import { norm } from "./device-scope";
export const CELL = 200;
export const STEP = 500;
export const resolutions = [50, 100, 200, 300, 400, 500];
export const intervals = [100, 250, 500, 1000];
const gridOrigin = (value: number, size: number) =>
  Math.floor(value / size) * size;
// Legacy replay pages supply only player, millisecond and XY. Never infer
// a life interval or count two conflicting readings as movement.
export function windowCells(
  rows: { ms: number; players: [string, number[]][] }[],
  size: number,
) {
  if (!resolutions.includes(size)) throw Error("invalid");
  const ticks = new Map<string, number[] | null>();
  for (const row of rows)
    for (const [id, xy] of row.players) {
      if (
        !id ||
        !Number.isFinite(row.ms) ||
        xy.length !== 2 ||
        !xy.every(Number.isFinite)
      )
        continue;
      const key = id + "/" + row.ms,
        prior = ticks.get(key);
      if (prior === undefined) ticks.set(key, xy);
      else if (prior && (prior[0] !== xy[0] || prior[1] !== xy[1]))
        ticks.set(key, null);
    }
  const grid = new Map<string, { x: number; y: number; count: number }>();
  let total = 0;
  for (const xy of ticks.values()) {
    if (!xy) continue;
    const [x, y] = xy.map((v) => gridOrigin(v, size)),
      key = x + "," + y;
    const cell = grid.get(key) ?? { x, y, count: 0 };
    cell.count++;
    total++;
    grid.set(key, cell);
  }
  return {
    total,
    conflicts: ticks.size - total,
    cells: [...grid.values()].map((c) => ({ ...c, fraction: c.count / total })),
  };
}
export const origin = (v: number) => Math.floor(v / CELL) * CELL;
export const metrics = {
  exposure: "Estimated exposure time",
  occupancy: "Sampled occupancy",
  visits: "Visit frequency",
  observations: "Reported XY · all states",
  kills: "Opposing kills",
  deaths: "Deaths",
  casts: "Ability casts",
  damage: "Damage dealt events",
  plants: "Completed plants",
};
export type Metric = keyof typeof metrics;
export const usesLife = (m: Metric) =>
  m === "exposure" || m === "occupancy" || m === "visits";
export const sampled = (m: Metric) => m === "exposure" || m === "occupancy";
const labels = [
  "Unverified",
  "Alive · recent flag",
  "Alive · exact",
  "Alive · positive health",
  "Alive · recent positive health",
];
export const lifeLabel = (n: number) => (n < 0 ? "Dead" : labels[n]);
type Point = {
  // Only explicit entry evidence at this raw grid resolution qualifies.
  // A position or a change of sampled cell is insufficient.
  entryCellSize?: number;
  eventId?: string;
  t: number;
  index: number;
  xy: [number, number] | null;
  state: number;
  time: string;
  ability?: string;
  item?: string;
  held?: boolean;
  role?: string;
  inventory?: string[];
  kill?: boolean;
  death?: boolean;
  plant?: boolean;
  damage?: boolean;
  from?: number;
  until?: number;
  source?: number;
};
export type Track = {
  sid: string;
  mapId: string;
  team: string;
  pid: string;
  agent: string;
  round: number;
  side: string;
  duration: number;
  buy: number | null;
  plant: number | null;
  valid: boolean;
  events: Point[];
};
export type Slice = {
  pid: string;
  agent: string;
  side: string;
  phase: string;
  round: number;
};
export type Focus = { sid: string; mapId: string };
export type HeatFilter = Slice & {
  team: string;
  compare: string;
  against?: Slice & { focus?: Focus };
  ability: string;
  item: string;
  all: boolean;
  layer: string;
  metric?: Metric;
  cell?: number;
  step?: number;
  includeBuy?: boolean;
  range?: [number, number];
  detail?: boolean;
  transitions?: string[];
};
export function buildTrack(
  map: {
    mapId: string;
    participants: { id: string; teamId?: string; agent?: string }[];
  },
  round: number,
  rows: Row[],
  gear?: Map<string, Record<string, string[]>>,
): Track[] {
  const anchors = (type: string) => rows.filter((e) => e.type === type);
  const freeze = anchors("round-ended-freezetime"),
    end = anchors("team-won-round"),
    buying = anchors("round-started-freezetime"),
    planted = anchors("player-completed-plantBomb");
  const start = BigInt(freeze[0]?.tickNs ?? 0);
  const relative = (e: Row) => Number(BigInt(e.tickNs) - start);
  const duration = end.length === 1 ? relative(end[0]) : 0;
  const valid =
    freeze.length === 1 &&
    duration > 0 &&
    duration <= 3600e9 &&
    !rows.some(
      (e, i) =>
        e.paused ||
        e.order === "Conflicting" ||
        e.break === "Sequence gap" ||
        e.break === "Clock reversal" ||
        e.session !== rows[0].session ||
        (i > 0 &&
          (relative(e) < relative(rows[i - 1]) ||
            e.sequence > rows[i - 1].sequence + 1)),
    );
  const buy =
    buying.length === 1 &&
    relative(buying[0]) < 0 &&
    relative(buying[0]) >= -3600e9
      ? relative(buying[0])
      : null;
  const plant =
    rows.some((e) => e.objectiveConflict) ||
    planted.length > 1 ||
    (planted.length &&
      (relative(planted[0]) < 0 || relative(planted[0]) >= duration))
      ? null
      : planted.length
        ? relative(planted[0])
        : duration;
  const teams = new Map(map.participants.map((p) => [p.id, p.teamId]));
  return map.participants.map((p) => {
    // One causal pass. A lane's continued presence, a cast or an unchanged XY
    // never renews the three-second evidence horizon.
    let life:
      { flag: boolean; at: number; from: number; index: number } | undefined;
    let deadAt: number | undefined;
    let previous: number | undefined;
    const events: Point[] = rows.map((e, index) => {
      const t = relative(e),
        lane = e.lanes[p.id];
      const pos = exact(lane, "position");
      const xy =
        Array.isArray(pos) && pos.length === 2 && pos.every(Number.isFinite)
          ? (pos as [number, number])
          : null;
      const actor = e.action.actor === p.id,
        target = e.action.target === p.id;
      const point: Point = {
        t,
        index,
        xy,
        state: 0,
        time: e.time,
        ...(e.eventId && { eventId: e.eventId }),
      };
      if (actor && e.role === "Cast")
        point.ability = e.action.ability || "Unverified";
      if (actor && e.role) point.role = e.role;
      if (actor && (e.action.item || e.action.source))
        point.item = e.action.item || e.action.source;
      if (exact(lane, "possession")) point.held = true;
      const items = gear?.get(e.eventId)?.[p.id];
      if (items?.length) point.inventory = items;
      if (actor && e.role === "Damage" && e.action.damage > 0)
        point.damage = true;
      if (e.role === "Elimination") {
        if (target) point.death = true;
        const other = teams.get(e.action.target);
        if (
          actor &&
          other &&
          other !== p.teamId &&
          e.type === "player-killed-player"
        )
          point.kill = true;
      }
      if (actor && e.type === "player-completed-plantBomb") point.plant = true;

      const cut =
        !lane ||
        e.break ||
        e.paused ||
        e.full ||
        previous === undefined ||
        t - previous > 3e9 ||
        t < previous;
      previous = t;
      if (cut) {
        life = undefined;
        deadAt = undefined;
      }
      const flag = exact(lane, "alive"),
        hp = exact(lane, "currentHealth");
      const stop = e.lifeBreaks?.includes(p.id) || (hp != null && hp <= 0);
      if (point.death || flag === false) {
        life = undefined;
        deadAt = t;
      } else if (stop || !lane) {
        life = undefined;
      } else if (flag === true || (hp > 0 && deadAt === undefined)) {
        const from: number = life && t <= life.at + 3e9 ? life.from : t;
        life = { flag: flag === true, at: t, from, index };
        deadAt = undefined;
      }
      if (point.death || lane?.alive?.[0] === false) point.state = -1;
      else if (life && t - life.at <= 3e9) {
        point.state = life.flag
          ? life.index === index
            ? 2
            : 1
          : life.index === index
            ? 3
            : 4;
        point.from = life.from;
        point.until = life.at + 3e9;
        point.source = life.index;
      }
      // Replay pages carry the validated life ledger, including explicit breaks.
      if (e.lifeSupport) {
        const [state, source] = e.lifeSupport[p.id] ?? [0, null];
        point.state = state;
        if (state > 0 && source != null && rows[source] && source <= index) {
          point.source = source;
          point.until = relative(rows[source]) + 3e9;
          if (!life || life.index !== source)
            point.from = relative(rows[source]);
        } else if (state > 0) {
          point.from = t;
          point.until = t;
        }
      }
      return point;
    });
    return {
      sid: "",
      mapId: map.mapId,
      team: p.teamId ?? "",
      pid: p.id,
      agent: p.agent ?? "",
      round,
      side: freeze[0]?.lanes[p.id]?.side?.[0] ?? "",
      duration,
      buy,
      plant,
      valid,
      events,
    };
  });
}
type Evidence = {
  eventId?: string;
  sid: string;
  mapId: string;
  pid: string;
  round: number;
  index: number;
  time: string;
};
type Sample = Evidence & {
  x: number;
  y: number;
  state: string;
  source?: number;
};
type Bin = Evidence & {
  entries?: number;
  x: number;
  y: number;
  seconds: number;
  count: number;
  reconstructed: number;
};
type Window = [number, number];
function windows(r: Track, q: HeatFilter): Window[] {
  if (!r.valid) return [];
  if (q.phase === "Buy")
    return q.includeBuy && r.buy != null ? [[r.buy, 0]] : [];
  if (q.phase && r.plant == null) return [];
  const parts: Window[] = [];
  if (!q.phase && q.includeBuy && r.buy != null) parts.push([r.buy, 0]);
  if (r.plant == null) parts.push([0, r.duration]);
  else {
    if (q.phase !== "Post-plant" && r.plant > 0) parts.push([0, r.plant]);
    if (q.phase !== "Pre-plant" && r.plant < r.duration)
      parts.push([r.plant, r.duration]);
  }
  return parts;
}
// Round presence v1. Only fully supported player-time windows establish
// negative evidence. A partial round still contributes to measured share.
export type Presence = {
  hits: number;
  total: number;
  percent: number;
  links: Evidence[];
  more: boolean;
};
type Budget = { remaining: number };
function charge(b: Budget, n: number) {
  b.remaining -= n;
  if (b.remaining < 0) throw Error("storage");
}
const allowance = () => ({ remaining: 8 * 1024 * 1024 });
export function summarize(
  rows: Track[],
  q: HeatFilter,
  step = q.step ?? STEP,
  budget = allowance(),
  collect?:(r: Track,p: Point,seconds:number,cell:string)=>void,
) {
  const size = q.cell ?? CELL;
  if (!intervals.includes(step) || !resolutions.includes(size))
    throw Error("invalid");
  const metric =
    q.metric ?? (q.layer === "observations" ? "observations" : "exposure");
  const timed = sampled(metric),
    living = usesLife(metric);
  const incomplete = new Set<string>();
  const visits = new Map<string, Map<string, Evidence>>();
  const details = new Map<
    string,
    (Evidence & {
      state: number;
      seconds: number;
      agent: string;
      side: string;
      role: string;
      xy: [number, number];
    })[]
  >();
  const grid = new Map<string, Bin>(),
    samples: Sample[] = [],
    marks: (Evidence & { xy: string; label: string })[] = [];
  const matches = new Set<string>(),
    rounds = new Set<string>();
  const context = new Map<string, [number, number, string]>();
  const gapsShown: {
    sid: string;
    round: number;
    pid: string;
    startMs: number;
    endMs: number;
    empty: number;
  }[] = [];
  let emptyRuns = 0;
  let observed = 0,
    requested = 0,
    excluded = 0,
    events = 0,
    fresh = 0,
    alive = 0,
    bounded = 0,
    health = 0,
    unknown = 0,
    dead = 0,
    conflicts = 0,
    aliveSeconds = 0,
    expected = 0,
    missingBuy = 0,
    gaps = 0,
    eligibleActions = 0,
    reconstructed = 0,
    count = 0;
  const span = step * 1e6;
  for (const r of rows) {
    if (
      (q.team && r.team !== q.team) ||
      (q.pid && r.pid !== q.pid) ||
      (q.agent && norm(q.agent) !== norm(r.agent)) ||
      (q.round && r.round !== q.round)
    )
      continue;
    const rid = JSON.stringify([r.sid, r.mapId, r.round]);
    if (q.side && !r.side) incomplete.add(rid);
    if (q.side && !r.side) {
      excluded++;
      continue;
    }
    if (q.side && r.side !== q.side) continue;
    if (q.includeBuy && (!q.phase || q.phase === "Buy") && r.buy == null)
      missingBuy++;
    let parts = windows(r, q);
    if (q.range) {
      const [lo, hi] = q.range,
        start = r.events[lo]?.t,
        end = r.events[hi]?.t;
      if (
        !Number.isInteger(lo) ||
        !Number.isInteger(hi) ||
        lo < 0 ||
        hi < lo ||
        end == null ||
        start == null
      )
        throw Error("invalid");
      // A selected event is inclusive. Never charge time beyond the end tick.
      parts = parts
        .map(([a, b]): Window => [
          Math.max(start, a),
          Math.min(end + (timed ? 0 : 1), b),
        ])
        .filter(([a, b]) => a < b);
    }
    if (
      !parts.length ||
      !timed ||
      !Number.isSafeInteger(r.round) ||
      r.round < 1 ||
      !r.sid ||
      !r.mapId ||
      (q.includeBuy && !q.phase && r.buy == null)
    )
      incomplete.add(rid);
    if (!parts.length) {
      if (!r.valid || (q.phase === "Buy" ? r.buy == null : r.plant == null))
        excluded++;
      continue;
    }
    rounds.add(rid);
    const anchor = (p: Point) => ({
      sid: r.sid,
      mapId: r.mapId,
      ...(p.eventId ? { eventId: p.eventId } : {}),
      round: r.round,
      pid: r.pid,
      index: p.index,
      time: p.time,
    });
    const visited = new Set<string>();
    const matchesFilters = (p: Point) =>
      (!q.ability || norm(q.ability) === norm(p.ability)) &&
      (!q.item ||
        norm(q.item) === norm(p.item) ||
        (p.held && norm(q.item) === "operator") ||
        p.inventory?.some((v) => norm(v) === norm(q.item)));
    const hit = (p: Point) =>
      metric === "kills"
        ? p.kill
        : metric === "deaths"
          ? p.death
          : metric === "casts"
            ? !!p.ability
            : metric === "damage"
              ? p.damage
              : metric === "plants"
                ? p.plant
                : true;
    for (const [begin, finish] of parts) {
      requested += (finish - begin) / 1e9;
      expected += Math.ceil((finish - begin) / span);
      const ticks = new Map<number, Point[]>(),
        stops: number[] = [];
      let last: number | undefined;
      for (const p of r.events) {
        if (q.range && (p.index < q.range[0] || p.index > q.range[1])) continue;
        if (p.t < begin || p.t >= finish) continue;
        if (last !== undefined && p.t - last > 3e9) gaps++;
        last = p.t;
        events++;
        if (p.state <= 0) stops.push(p.t);
        const group = ticks.get(p.t) ?? [];
        group.push(p);
        ticks.set(p.t, group);
        if (p.xy) {
          fresh++;
          if (p.state === 2) alive++;
          else if (p.state === 1) bounded++;
          else if (p.state > 2) health++;
          else if (p.state < 0) dead++;
          else unknown++;
        }
        if (!matchesFilters(p)) continue;
        if (!living && metric !== "observations" && hit(p)) eligibleActions++;
        const mark = (label: string) =>
          marks.push({
            ...anchor(p),
            label,
            xy: p.xy?.join(", ") ?? "Unknown",
          });
        if (p.ability) mark("Cast · " + p.ability);
        if (p.held) mark("Operator held");
        if (
          q.item &&
          p.inventory?.some((v) => norm(v) === norm(q.item)) &&
          !p.held
        )
          mark("Recorded inventory · " + q.item);
        if (p.item) mark(p.role + " · " + p.item);
      }
      const bins = new Map<number, Point>(),
        liveBins = new Map<number, Point>();
      const contribute = (p: Point, seconds: number) => {
        const [x, y] = p.xy!.map((v) => gridOrigin(v, size));
        const key = x + "," + y;
        if (metric === "visits" && visited.has(key)) return;
        if (metric === "visits") visited.add(key);
        collect?.(r,p,seconds,key);
        if (q.detail) {
          const records = details.get(key) ?? [];
          charge(budget, 320);
          records.push({
            ...anchor(p),
            state: p.state,
            seconds,
            agent: r.agent,
            side: r.side,
            xy: p.xy!,
            role: p.death
              ? "Victim"
              : p.kill
                ? "Killer"
                : p.ability
                  ? "Cast · " + p.ability
                  : p.damage
                    ? "Damage dealt"
                    : p.plant
                      ? "Plant"
                      : p.role || "Position",
          });
          details.set(key, records);
        }
        if (!grid.has(key)) charge(budget, 384);
        if (timed) {
          let refs = visits.get(key);
          if (!refs) visits.set(key, (refs = new Map()));
          if (!refs.has(rid)) {
            charge(
              budget,
              256 + 2 * (rid.length + r.pid.length + p.time.length),
            );
            refs.set(rid, anchor(p));
          }
        }
        const cell: Bin = grid.get(key) ?? {
          ...anchor(p),
          x,
          y,
          seconds: 0,
          count: 0,
          reconstructed: 0,
        };
        if (living && p.state !== 2) {
          cell.reconstructed++;
          reconstructed++;
        }
        if (p.entryCellSize === size) cell.entries = (cell.entries ?? 0) + 1;
        cell.seconds += seconds;
        cell.count++;
        count++;
        observed += seconds;
        grid.set(key, cell);
        matches.add(r.sid);
      };
      const baseOf = (t: number) =>
        begin + Math.floor((t - begin) / span) * span;
      function insert(entries: Map<number, Point>, p: Point) {
        const base = baseOf(p.t),
          center = (base + Math.min(finish, base + span)) / 2;
        const prev = entries.get(base);
        if (!prev || Math.abs(p.t - center) < Math.abs(prev.t - center))
          entries.set(base, p);
      }
      for (const group of ticks.values()) {
        const first = group.find((p) => p.xy);
        const conflict =
          first &&
          group.some(
            (p) =>
              p.xy && (first.xy![0] !== p.xy[0] || first.xy![1] !== p.xy[1]),
          );
        // A later invalidation at this same instant closes support even if
        // the source reports no explicit death. Keep the underlying event XY.
        const positive = group.findIndex((p) => p.state > 0);
        const opposed =
          positive >= 0 &&
          group.some((p, i) => p.state < 0 || (i > positive && p.state === 0));
        if (conflict || opposed) incomplete.add(rid);
        if (conflict || opposed) conflicts++;
        if (conflict || (opposed && living)) continue;
        // Event metrics use the named actor/target on the event itself. Several
        // verified events can share a timestamp, unlike a position sample.
        let candidate: Point | undefined;
        for (const p of group) {
          if (p.state > 0 && !opposed) insert(liveBins, p);
          if (!p.xy) continue;
          if (!opposed && p.state === 2 && (p.plant || (p.t === 0 && r.side))) {
            const kind = p.plant ? "Plant" : r.side;
            context.set([kind, ...p.xy].join(","), [...p.xy, kind]);
          }
          if (!matchesFilters(p) || !hit(p)) continue;
          if (
            living &&
            (p.state <= 0 || (q.layer === "exact" && p.state !== 2))
          )
            continue;
          if (!living && metric !== "observations") accept(p);
          else if (!candidate || (candidate.state !== 2 && p.state === 2))
            candidate = p;
        }
        if (candidate) accept(candidate);
      }
      function accept(p: Point) {
        const [x, y] = p.xy!;
        samples.push({
          ...anchor(p),
          x,
          y,
          state: lifeLabel(p.state),
          source: p.source,
        });
        if (timed) insert(bins, p);
        else contribute(p, 0);
      }
      function weight(base: number, p: Point) {
        const stop = stops.find((t) => t > p.t) ?? finish;
        const left = Math.max(base, p.from ?? p.t),
          right = Math.min(finish, base + span, stop, p.until ?? p.t);
        return Math.max(0, right - left) / 1e9;
      }
      for (const [base, p] of liveBins) aliveSeconds += weight(base, p);
      // Record whole empty windows only. Partial weights stay in the
      // exposure denominator and never fill a missing window.
      let cursor = begin;
      const gapUntil = (end: number) => {
        if (!timed || end <= cursor) return;
        emptyRuns++;
        if (gapsShown.length < 12)
          gapsShown.push({
            sid: r.sid,
            round: r.round,
            pid: r.pid,
            startMs: cursor / 1e6,
            endMs: end / 1e6,
            empty: Math.ceil((end - cursor) / span),
          });
      };
      let supported = 0;
      for (const [base, p] of bins) {
        const seconds = weight(base, p);
        if (seconds > 0) {
          gapUntil(base);
          cursor = Math.min(base + span, finish);
          supported += Math.round(seconds * 1e9);
          contribute(p, seconds);
        }
      }
      if (finish <= begin || supported !== finish - begin) incomplete.add(rid);
      gapUntil(finish);
    }
  }
  const total = [...rounds].filter((id) => !incomplete.has(id)).length;
  const presence = (c: Bin, from: number): Presence | null => {
    if (!total) return null;
    const links: Evidence[] = [];
    let hits = 0;
    for (const [id, ref] of visits.get(c.x + "," + c.y) ?? []) {
      if (incomplete.has(id)) continue;
      if (hits >= from && links.length < 20) links.push(ref);
      hits++;
    }
    return {
      hits,
      total,
      percent: (100 * hits) / total,
      links,
      more: from + links.length < hits,
    };
  };
  const cells = [...grid.values()]
    .map((c) => ({
      ...c,
      share: metric === "exposure" ? c.seconds / observed : c.count / count,
    }))
    .sort((a, b) => b.share - a.share || a.x - b.x || a.y - b.y);
  const density = cells
    .slice(0, 4096)
    .map(({ x, y, share, reconstructed, count }) => [
      x,
      y,
      share,
      reconstructed === 0 ? 0 : reconstructed === count ? 2 : 1,
    ]);
  const landmarks = [...context.values()].slice(0, 512);
  return (offset: number, selected = -1, from = 0) => ({
    density,
    observable: total,
    ...(q.detail && selected >= 0 && cells[selected]
      ? (() => {
          const c = cells[selected],
            rows = details.get(c.x + "," + c.y) ?? [];
          return {
            moments: rows.slice(from, from + 20),
            momentCount: rows.length,
          };
        })()
      : {}),
    landmarks,
    contextCount: context.size,
    cells: cells.slice(offset, offset + 20).map((cell, i) => ({
      ...cell,
      presence: presence(cell, offset + i === selected ? from : 0),
    })),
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
    health,
    unknown,
    dead,
    conflicts,
    observed,
    requested,
    excluded,
    aliveSeconds,
    expected,
    missingBuy,
    gaps,
    gapsShown,
    emptyRuns,
    eligibleActions,
    reconstructed,
    series: matches.size,
    rounds: rounds.size,
    team: q.team,
  });
}
// Distinct rounds and recorded changes of cell are different units. No missing
// interval, life reset or ambiguous same-tick position can supply a transition.
export function routeHistory(rows: Track[], ids: string[], exactOnly: boolean) {
  const edges = new Map<
    string,
    {
      count: number;
      rounds: Set<string>;
      examples: (Evidence & { start: number; ms: number; side: string })[];
    }
  >();
  let count = 0;
  const budget = allowance();
  for (const r of rows) {
    if (!r.valid || !ids.includes(r.pid)) continue;
    let prev: Point | undefined;
    for (let i = 0; i < r.events.length;) {
      const first = r.events[i++];
      let p = first,
        unclear = p.state <= 0;
      while (i < r.events.length && r.events[i].t === first.t) {
        const q = r.events[i++];
        if (
          q.state <= 0 ||
          (p.xy && q.xy && (p.xy[0] !== q.xy[0] || p.xy[1] !== q.xy[1]))
        )
          unclear = true;
        if (q.xy && (!p.xy || q.state === 2)) p = q;
      }
      if (unclear || first.t < 0 || first.t >= r.duration) {
        prev = undefined;
        continue;
      }
      if (!p.xy || (exactOnly && p.state !== 2)) continue;
      const a = prev;
      prev = p;
      if (
        !a?.xy ||
        p.t - a.t > 3e9 ||
        p.t <= a.t ||
        p.from == null ||
        p.from > a.t
      )
        continue;
      const source = a.xy.map(origin).join(", "),
        target = p.xy.map(origin).join(", ");
      if (source === target) continue;
      const key = source + " → " + target;
      if (!edges.has(key)) {
        charge(budget, 512);
        edges.set(key, { count: 0, rounds: new Set(), examples: [] });
      }
      const edge = edges.get(key)!;
      edge.count++;
      count++;
      const id = JSON.stringify([r.sid, r.mapId, r.round]);
      if (edge.rounds.has(id)) continue;
      charge(budget, 384);
      edge.rounds.add(id);
      edge.examples.push({
        sid: r.sid,
        mapId: r.mapId,
        round: r.round,
        pid: r.pid,
        side: r.side,
        index: p.index,
        eventId: p.eventId,
        time: p.time,
        start: a.index,
        ms: (p.t - a.t) / 1e6,
      });
    }
  }
  const ranked = [...edges.entries()].sort(
    (a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]),
  );
  return (offset: number) => ({
    count,
    distinct: ranked.length,
    items: ranked
      .slice(offset, offset + 12)
      .map(([key, edge]) => ({
        key,
        count: edge.count,
        rounds: edge.rounds.size,
        examples: edge.examples,
      })),
  });
}

export function aggregate(
  rows: Track[],
  q: HeatFilter,
  sources: string[],
  focus?: Focus,
) {
  const teams = [...new Set(rows.map((r) => r.team))],
    ability = new Set<string>(),
    item = new Set<string>();
  for (const r of rows)
    for (const p of r.events) {
      if (p.ability) ability.add(p.ability);
      if (p.item) item.add(p.item);
      if (p.held) item.add("Operator");
      for (const v of p.inventory ?? []) item.add(v);
    }
  const subset = (f?: Focus) =>
    f ? rows.filter((r) => r.sid === f.sid && r.mapId === f.mapId) : rows;
  const budget = allowance();
  const history =
    q.transitions && focus && !q.all
      ? routeHistory(subset(focus), q.transitions, q.layer === "exact")
      : undefined;
  const left = summarize(
    history ? [] : subset(q.all ? undefined : focus),
    q,
    q.step,
    budget,
  );
  const right = q.compare
    ? summarize(
        subset(q.against?.focus ?? (q.all ? undefined : focus)),
        {
          ...q,
          team: q.compare,
          pid: "",
          ...q.against,
        },
        q.step,
        budget,
      )
    : undefined;
  return (offset: number, branch?: number[]) => ({
    sources,
    history: history?.(offset),
    teams,
    ability: [...ability].sort(),
    item: [...item].sort(),
    groups: [
      left(offset, branch?.[0] === 0 ? branch[1] : -1, branch?.[2]),
      ...(right
        ? [right(offset, branch?.[0] === 1 ? branch[1] : -1, branch?.[2])]
        : []),
    ],
  });
}
export type Page = ReturnType<ReturnType<typeof aggregate>>;
