import type { TeamRound } from "../../observed";
import type { Fact, Contribution } from "./observations";
import {
  chronological,
  compare,
  percent,
  prepare,
  relevance,
  score,
  support,
  type Focus,
  type Ratio,
} from "./reference";
import { utility } from "../../scouting";
import type { Link } from "../replay/identity";

export type Input = TeamRound & { contribution?: Contribution };
type Example = Required<Link> & {
  start: string;
  tick: string;
  ordinal: number;
  related: string[];
  unit: string;
};
type Group = {
  r: Input;
  f: Fact;
  examples: Map<string, Example>;
  context: Set<Focus>;
  pool?: string;
};
const key = JSON.stringify;
export async function digest(value: unknown) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(key(value)),
  );
  return Array.from(new Uint8Array(bytes), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
function association(rows: Input[], f: Fact) {
  if (
    f.family !== "utility" ||
    !rows.some((r) =>
      r.casts.some(
        (c) =>
          c.player === f.subject && c.ability === f.predicate && c.decision,
      ),
    )
  )
    return null;
  const subset = rows.map((r) => ({
    ...r,
    casts: r.casts.filter(
      (c) => c.player === f.subject && c.ability === f.predicate,
    ),
    controls: r.controls?.filter((c) => c.ability === f.predicate),
  }));
  const result = utility(subset).strict;
  if (!result.estimate) return null;
  const [a, b] = result.estimate.rates.map((rate) =>
    Math.round(rate * result.eligible),
  );
  return {
    result,
    signed: a - b,
    impact: percent(Math.abs(a - b), result.eligible),
  };
}
export async function merge(rows: Input[]) {
  const starts = new Map<string, string>(),
    groups = new Map<string, Group>();
  const pools = new Map<string, Set<string>>(),
    tested = new Map<string, Set<string>>();
  const strata = new Map<string, Input[]>();
  const remember = (map: typeof pools, k: string, v: string) => {
    if (!map.has(k)) map.set(k, new Set());
    map.get(k)!.add(v);
  };
  const families = new Set<string>();
  const seen = new Set<string>();
  for (const r of rows) {
    const c = r.contribution;
    if (!c) continue;
    const previous = starts.get(r.sid);
    if (!previous || BigInt(c.start) < BigInt(previous))
      starts.set(r.sid, c.start);
  }
  for (const r of rows) {
    const c = r.contribution;
    if (!c || !r.team || !r.mapId || !r.sid) continue;
    const context = key([
      r.team,
      r.map,
      r.patch || [r.sid, r.mapId],
      r.side === "Unknown" ? [r.sid, r.mapId, r.round] : r.side,
      r.lineup?.split("|").sort(),
    ]);
    // A lineup is the predicate for a team-map, never its own denominator.
    const composition = key([r.team, r.map, r.patch || [r.sid, r.mapId]]);
    const partition = (pool?: string) =>
      pool === "lineup" ? composition : context;
    const unit = (pool?: string) =>
      key([r.sid, r.mapId, r.team, pool === "lineup" ? null : r.round]);
    if (seen.has(unit())) continue;
    seen.add(unit());
    if (!strata.has(context)) strata.set(context, []);
    strata.get(context)!.push(r);
    for (const pool of c.eligible)
      remember(pools, key([partition(pool), pool]), unit(pool));
    for (const pool of c.tested)
      remember(tested, key([partition(pool), pool]), unit(pool));
    for (const f of c.facts) {
      families.add(f.family);
      const identity = key([
        "grid",
        "observed-2",
        partition(f.family),
        f.family,
        f.subject,
        f.phase,
        f.predicate,
      ]);
      let g = groups.get(identity);
      if (!g) {
        g = { r, f, examples: new Map(), context: new Set() };
        groups.set(identity, g);
      }
      if (f.pool) g.pool = key([partition(f.pool), f.pool]);
      f.contextual.forEach((tag) => g!.context.add(tag));
      const { index, eventId, tick, ordinal, related } = f;
      const { sid, mapId, round } = r;
      g.examples.set(key([sid, mapId, round, eventId]), {
        sid,
        mapId,
        round,
        index,
        eventId,
        tick,
        ordinal,
        related,
        start: starts.get(sid)!,
        unit: unit(f.family === "lineup" ? "lineup" : undefined),
      });
    }
  }
  const finish = async ([identity, g]: [string, Group]) => {
    const { f, r } = g,
      examples = [...g.examples.values()].sort(chronological),
      first = examples[0];
    const counts = new Map<string, number>(),
      positive = new Set<string>();
    const opportunities = g.pool ? pools.get(g.pool) : undefined;
    for (const e of examples) {
      if (!positive.has(e.unit))
        counts.set(e.sid, (counts.get(e.sid) ?? 0) + 1);
      positive.add(e.unit);
    }
    const known = opportunities
      ? [...positive].filter((u) => opportunities.has(u)).length
      : 0;
    const frequency =
      opportunities && known ? percent(known, opportunities.size) : null;
    const quality =
      g.pool && opportunities
        ? percent(opportunities.size, tested.get(g.pool)?.size ?? 0)
        : null;
    const { effective, evidence } = support([...counts.values()]);
    const matched =
      f.family === "utility"
        ? association(strata.get(JSON.parse(identity)[2])!, f)
        : null;
    const impact: Ratio | null = matched?.impact ?? null;
    const base = prepare({ impact, evidence, frequency, quality });
    const when = f.phase ? " " + f.phase : "";
    const side =
      f.family === "lineup"
        ? ""
        : /^attack/i.test(r.side)
          ? " on attack"
          : /^defen/i.test(r.side)
            ? " on defense"
            : "";
    const where =
      positive.size === 1
        ? " in round " + first.round
        : counts.size === 1
          ? " in multiple rounds of one series"
          : " across several series";
    const sentence =
      f.phrase +
      when +
      side +
      " on " +
      r.map +
      (f.family === "lineup"
        ? positive.size === 1
          ? ""
          : " across multiple maps"
        : where) +
      ".";
    const relation = {
      direct: f.direct,
      contextual: [...g.context],
      classified: !!f.family,
    };
    return {
      id: await digest(identity),
      team: r.team,
      subject: f.subject,
      predicate: f.predicate,
      phase: f.phase,
      family: f.family,
      sentence,
      relation,
      base,
      effective,
      first,
      examples,
      positive,
      opportunities,
      matched,
      recurring:
        positive.size >= 3 &&
        counts.size >= 2 &&
        !!frequency &&
        known >= 3 &&
        !!r.patch &&
        !!r.side &&
        r.side !== "Unknown" &&
        new Set(
          examples.filter((e) => opportunities?.has(e.unit)).map((e) => e.sid),
        ).size >= 2,
    };
  };
  const entries = [...groups.entries()],
    out: Awaited<ReturnType<typeof finish>>[] = [];
  for (let i = 0; i < entries.length; i += 256)
    out.push(...(await Promise.all(entries.slice(i, i + 256).map(finish))));
  const missing = [
    "lineup",
    "loadout",
    "opening",
    "trade",
    "death",
    "operator",
    "postplant",
    "retake",
    "spike",
    "utility",
    "sequence",
    "response",
    "position",
    "convergence",
    "rotation",
    "hold",
  ]
    .filter((f) => !families.has(f))
    .map((family) => ({
      family,
      reason: rows.length
        ? "No qualifying anchored observation"
        : "No permitted observations",
    }));
  return Object.assign(out, { missing });
}
export type Merged = Awaited<ReturnType<typeof merge>>;
export function rank(entries: Merged[number][], focus: Focus) {
  return entries
    .map((item) => ({
      ...item,
      result: score(item.base, relevance(focus, item.relation)),
    }))
    .sort(compare)
    .map((item, i) => ({
      ...item,
      rank: item.result.rankingScore ? i + 1 : null,
    }));
}
export type Row = { id: string; sentence: string; score: number | null };
export type Page = {
  revision: string;
  final: boolean;
  incomplete?: boolean;
  rows: Row[];
  next: number | null;
};
export type Detail = ReturnType<
  typeof import("../intelligence/model").inspect
> & {
  revision: string;
  links: Link[];
  next: number | null;
  observed: number;
  known: number | null;
  total: number | null;
  association: number | null;
};
export function automatic(page: Page) {
  return page.final
    ? page.rows.filter((row) => row.score !== null).slice(0, 5)
    : [];
}

export const validDigest = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{64}$/.test(v);

export function validatePage(
  page: Page,
  prior?: Page,
  offset = 0,
  seen = new Set<string>(),
) {
  if (!validDigest(page?.revision)) throw Error("revision");
  if (
    prior &&
    (page.revision !== prior.revision ||
      page.final !== prior.final ||
      page.incomplete !== prior.incomplete)
  )
    throw Error("stale");
  if (
    (page.incomplete !== undefined &&
      (page.incomplete !== true || page.final)) ||
    typeof page.final !== "boolean" ||
    !Array.isArray(page.rows) ||
    page.rows.length > 100 ||
    (offset > 0 && !page.rows.length) ||
    (page.next !== null &&
      (!page.rows.length || page.next !== offset + page.rows.length))
  )
    throw Error("invalid");
  for (const row of page.rows) {
    if (
      !validDigest(row?.id) ||
      seen.has(row.id) ||
      typeof row.sentence !== "string" ||
      !row.sentence.trim() ||
      (row.score !== null &&
        (!page.final ||
          !Number.isInteger(row.score) ||
          row.score < 0 ||
          row.score > 100))
    )
      throw Error("invalid");
    seen.add(row.id);
  }
  return page;
}
