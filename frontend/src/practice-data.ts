import { catalogOptions, patchKey, quote } from "./prices";
import type { Ledger } from "./economy";

export type Cart = {
  patch: string;
  agent: string;
  cash: string;
  chosen: string[];
  losses: number;
  exception: boolean;
};
export const initialCart: Cart = {
  patch: "4.04",
  agent: "Omen",
  cash: "3500",
  chosen: [],
  losses: 0,
  exception: false,
};
export function slot(id: string) {
  if (id.includes("__")) return id;
  if (["heavy_armor", "light_armor", "regen_shield"].includes(id))
    return "Armor";
  return ["classic", "shorty", "frenzy", "ghost", "sheriff", "bandit"].includes(
    id,
  )
    ? "Sidearm"
    : "Primary";
}
export function budget(c: Cart) {
  const options = catalogOptions(c.patch, c.agent);
  const picked = options.filter((v) => c.chosen.includes(v.id));
  const total = picked.reduce((s, v) => s + v.credits, 0);
  const available = Number(c.cash);
  const valid =
    options.length > 0 &&
    /^\d+$/.test(c.cash) &&
    available <= 9000 &&
    picked.length === c.chosen.length &&
    new Set(picked.map((v) => slot(v.id))).size === picked.length &&
    Number.isInteger(c.losses) &&
    c.losses >= 0 &&
    c.losses <= 2;
  const left = valid && total <= available ? available - total : null;
  const next =
    left === null || (patchKey(c.patch) ?? 0) < 111
      ? null
      : {
          win: Math.min(9000, left + 3000),
          loss: Math.min(
            9000,
            left + (c.exception ? 1000 : 1900 + 500 * c.losses),
          ),
        };
  return { options, picked, valid, total, left, next };
}
export function receipts(rows: Ledger[], pid: string, round: number, c: Cart) {
  const counts = new Map<string, number>(),
    seen = new Set<string>();
  let eligible = 0,
    receipts = 0;
  if (!pid || !budget(c).valid) return { counts, eligible, receipts };
  for (const r of rows) {
    const cash = r.start?.players[pid]?.credits;
    if (
      r.observedPatch !== c.patch ||
      r.round >= round ||
      r.round < 1 ||
      !r.start ||
      !r.freeze ||
      r.start.index >= r.freeze.index ||
      Math.floor((r.round - 1) / 12) !== Math.floor((round - 1) / 12) ||
      cash == null ||
      Math.abs(cash - Number(c.cash)) > 500
    )
      continue;
    eligible++;
    for (const m of r.moves) {
      if (
        m.action !== "Purchase" ||
        m.player !== pid ||
        !m.id ||
        seen.has(m.id) ||
        !m.item ||
        m.index <= r.start.index ||
        m.index >= r.freeze.index
      )
        continue;
      const item = quote(c.patch, m.item, c.agent) || quote(c.patch, m.item);
      if (!item) continue;
      seen.add(m.id);
      counts.set(item.id, (counts.get(item.id) ?? 0) + 1);
      receipts++;
    }
  }
  return { counts, eligible, receipts };
}
export function trial(
  times: number[],
  offset: number,
  deadline: number,
  charges: number,
) {
  if (
    ![offset, deadline, charges].every(Number.isFinite) ||
    offset < 0 ||
    offset > 20 ||
    deadline < 0 ||
    deadline > 40 ||
    !Number.isInteger(charges) ||
    charges < 1 ||
    charges > 2 ||
    times.length !== 256 ||
    times.some((v) => !Number.isFinite(v) || v <= 0)
  )
    return null;
  const arrives = times.map((t) => t + offset);
  return {
    onTime: arrives.filter((t) => t <= deadline).length,
    coordinated: arrives.filter((t) => Math.abs(t - deadline) <= 1).length,
    later: arrives.filter((t) => t <= deadline + 1).length,
  };
}
export const pct = (n: number) => (n * 100).toFixed(1) + "%";
export const pp = (n: number) =>
  (n > 0 ? "+" : "") + (n * 100).toFixed(1) + " pp";
export type Swing = {
  id: string;
  before: number;
  after: number;
  delta: number;
};
export type Edge = {
  target: string;
  count: number;
  rounds: number;
  median: number;
  draws: number[];
  example: {
    sid: string;
    game: string;
    name: string;
    number: number;
    tags: string[];
    plant?: string;
  };
  event: {
    start: string;
    end: string;
    player: string;
    seconds: number;
    forecast?: { event: string; origin: number[]; estimates: number[][] };
  };
};
export type Routes = {
  starts: string[];
  total: number;
  source: string;
  edges: Edge[];
  teams: {
    team: string;
    n: number;
    players: number;
    holds: number;
    moves: number;
    tags: Record<string, number>;
  }[];
};
type Team = {
  team: string;
  ids: string[];
  agents: string[];
  history: { n: number; wins: number };
  style: {
    covered: number;
    first: number;
    actions: number;
    median: number | null;
    sequences: number;
  };
};
type Proposal = { number: number; proposal: string[] };
type Event = Swing & {
  tick: number;
  player: string;
  points: number;
  multi: number;
  kind: string;
  valueChange: number;
  alive: number;
  value: number;
  margin: number;
};
type Cast = {
  ability: string;
  ms: number;
  player: string;
  agent?: string;
  team?: string;
  id: string;
};
export type Study = {
  row: {
    sid: string;
    game: string;
    number: number;
    patch: string;
    map: string;
    ref: number;
    events: Event[];
    teams: Team[];
    exposure: number;
    mapEstimate: number | null;
    recovery?: { chance: number; team: string };
    utility?: {
      recorded: Cast[];
      first: string;
      prior: number;
      proposal: string[];
      recent?: Proposal;
    };
  };
  neighbors: {
    label: string;
    series: number;
    eligible: number;
    examples: {
      ref: number;
      coverage: number;
      score: number;
      parts: Record<string, number>;
      missing: string[];
      end: number;
    }[];
  }[];
  pattern: {
    n: number;
    swing: number;
    multi: number;
    total: number;
    frequencies: [string, number, number][];
  };
};
export type Overview = {
  stats: Record<string, number>;
  catalog: {
    ref: number;
    map: string;
    patch: string;
    team: string;
    number: number;
    tick: number;
    casts: boolean;
  }[];
  rank: (Pick<Event, "points" | "multi" | "id" | "delta" | "valueChange"> & {
    ref: number;
  })[];
  groups: { id: number; map: string; patch: string; side: string; n: number }[];
  checks: {
    horizons: Record<string, { n: number; rounds: number; means: number[] }>;
  };
  audit: {
    series: number;
    n: number;
    copy: number[];
    last: number[];
    range: number[];
  };
  trained: number;
};
