import {
  buildTrack,
  CELL,
  origin,
  type Track,
  type HeatFilter,
} from "../../device-tactics";
import { change, exactXY, type Point } from "../../spatial";
import type { Mark, Tick } from "../replay";
import type { Page } from "../replay/model";
import { validatePage } from "../replay";
import type { ReplayRead } from "../replay/model";
import { home } from "./projection";

export const initialFilter: HeatFilter = {
  team: "",
  pid: "",
  compare: "",
  agent: "",
  side: "",
  phase: "",
  round: 0,
  ability: "",
  item: "",
  all: false,
  layer: "living",
  detail: true,
  metric: "exposure",
  cell: CELL,
  step: 500,
};
export const spatialState = {
  filter: initialFilter,
  cameras: {} as Record<
    string,
    { key: string; view: typeof home; depth: boolean }
  >,
  ranges: {} as Record<string, [number, number, number]>,
  inspect:undefined as {panel:string;key:string;id:string}|undefined,
  filtersOpen:false,
  smooth: true,
  radius: 3,
  opacity: 85,
  scale: "Square root",
  more: false,
  formation: false,
  teams: undefined as string[] | undefined,
  team: undefined as string | undefined,
  pids: [] as string[],
  exact: false,
};
export type State = typeof spatialState;
export function tracks(p: Page, events: Mark[], round = p.roundId) {
  if (events.some((e) => !e.samples)) return [];
  return buildTrack(
    { mapId: p.mapId, participants: p.participants },
    round,
    events.map((e) => ({ ...e, lanes: e.samples })),
  ).map((t) => ({ ...t, sid: p.matchId }));
}

// Expand only on request, through the same scoped, bounded reader. No full-frame copies.
export async function additional(
  p: Page,
  rounds: number[],
  path: string,
  read: ReplayRead,
  signal: AbortSignal,
) {
  const result: Track[] = [];
  let count = (p.total ?? 0) * p.participants.length;
  for (const round of new Set(rounds)) {
    if (round === p.roundId) continue;
    const query = new URLSearchParams(path.split("?")[1]);
    query.set("roundId", String(round));
    query.set("timeline", "true");
    query.set("spatial", "true");
    let base: Page<Mark> | undefined;
    const rows: Mark[] = [];
    do {
      signal.throwIfAborted();
      const next: Page<Mark> = validatePage(
        await read<Page<Mark>>(path.split("?")[0] + "?" + query, signal),
        rows.length,
        {
          matchId: p.matchId,
          mapId: p.mapId,
          roundId: round,
          scopeId: p.scopeId,
        },
        base,
      );
      if (
        !next.total ||
        JSON.stringify(p.sourceVersions) !==
          JSON.stringify(next.sourceVersions) ||
        JSON.stringify(p.participants) !== JSON.stringify(next.participants)
      )
        throw Error("Changed");
      base ??= next;
      rows.push(...next.events);
      count += next.events.length * p.participants.length;
      if (count > 300000) throw Error("Storage");
      if (!next.nextCursor) break;
      query.set("cursor", next.nextCursor);
    } while (true);
    if (
      rows.some((e) => !e.samples) ||
      new Set(rows.map((e) => e.eventId)).size !== rows.length
    )
      throw Error("Incomplete");
    result.push(...tracks(p, rows, round));
  }
  return result;
}

export type Observation = {
  i: number;
  xy: Point;
  pid: string;
  state: number;
  cell: string;
  floor?: string;
};
export function routes(
  ticks: Tick[],
  ids: string[],
  [start, end]: Point,
  exact: boolean,
) {
  const links: [Observation, Observation][] = [];
  const points: Observation[] = [],
    transitions = new Map<
      string,
      { a: Observation; b: Observation; ms: number }[]
    >();
  const last = new Map<string, Observation>();
  // Conflicting measurements of the same instant invalidate both endpoints.
  const invalid = new Set<string>();
  const seen = new Map<string, string>();
  for (const t of ticks)
    for (const id of ids) {
      const xy = exactXY(t.samples?.[id]?.position);
      if (!xy) continue;
      const k = JSON.stringify([id, t.tickNs]),
        value = JSON.stringify([xy, (t.lifeSupport?.[id]?.[0] ?? 0) > 0]);
      if (seen.has(k) && seen.get(k) !== value) invalid.add(k);
      seen.set(k, value);
    }
  let cuts = 0;
  for (let i = start; i <= end; i++) {
    const t = ticks[i];
    if (i > start && change(ticks[i - 1], t)?.stop) {
      cuts += last.size;
      last.clear();
    }
    for (const pid of ids) {
      const state = t.lifeSupport?.[pid]?.[0] ?? 0;
      if (
        t.full ||
        t.lifeBreaks?.includes(pid) ||
        state <= 0 ||
        t.paused ||
        t.order === "Conflicting" ||
        !t.samples?.[pid]
      ) {
        if (last.delete(pid)) cuts++;
        if (state <= 0 || t.paused || t.order === "Conflicting") continue;
      }
      const xy = exactXY(t.samples?.[pid]?.position);
      if (
        !xy ||
        (exact && state !== 2) ||
        invalid.has(JSON.stringify([pid, t.tickNs])) ||
        (t.role === "Elimination" && t.action.target === pid)
      ) {
        if (last.delete(pid)) cuts++;
        continue;
      }
      const measure = t.samples?.[pid]?.floor;
      const floor = measure?.[2] === "Exact" ? String(measure[0]) : undefined;
      const cell = xy.map(origin).join(", ");
      const b = { i, xy, pid, state, cell, floor };
      points.push(b);
      const a = last.get(pid);
      if (a) {
        const ms = Number(BigInt(t.tickNs) - BigInt(ticks[a.i].tickNs)) / 1e6;
        if (a.floor !== floor) {
          cuts++;
          last.set(pid, b);
          continue;
        }
        if (ms > 0 && ms <= 3000) links.push([a, b]);
        if (ms > 0 && ms <= 3000 && cell !== a.cell) {
          const key = a.cell + " → " + cell;
          const list = transitions.get(key) ?? [];
          list.push({ a, b, ms });
          transitions.set(key, list);
        } else if (
          ms > 3000 ||
          (ms <= 0 && (a.xy[0] !== xy[0] || a.xy[1] !== xy[1]))
        ) {
          cuts++;
          if (ms <= 0) {
            last.delete(pid);
            continue;
          }
        }
      }
      last.set(pid, b);
    }
  }
  const sorted = [...transitions].sort((a, b) => b[1].length - a[1].length);
  return {
    points,
    links,
    sorted,
    cuts,
    total: sorted.reduce((n, [, v]) => n + v.length, 0),
  };
}
export function formation(points: Observation[], index: number) {
  const group = points.filter((p) => p.i === index);
  const pairs = group
    .flatMap((a, i) =>
      group.slice(i + 1).map((b) => ({
        a,
        b,
        gap: Math.hypot(a.xy[0] - b.xy[0], a.xy[1] - b.xy[1]),
      })),
    )
    .filter((v) => Number.isFinite(v.gap))
    .sort((a, b) => a.gap - b.gap);
  return {
    group,
    pairs,
    mean: pairs.length
      ? pairs.reduce((sum, p) => sum + p.gap, 0) / pairs.length
      : null,
  };
}
