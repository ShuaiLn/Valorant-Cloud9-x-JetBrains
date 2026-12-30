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

export type Input = TeamRound & {
  weapon?: import("../intelligence/weapons").Book;
  contribution?: Contribution;
};
type Example = Required<Link> & {
  start: string;
  tick: string;
  ordinal: number;
  related: string[];
  unit: string;
  aliases?: string[];
};
type Group = {
  r: Input;
  f: Fact;
  examples: Map<string, Example>;
  context: Set<Focus>;
  direct: Set<Focus>;
  unavailable?: boolean;
  earliest?: Example;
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
// Multiple deliveries of one round can contain complementary evidence.
// Keep the original scope, and never count a second delivery as a new trial.
export function unionRounds(rows: Input[]) {
  const units = new Map<string, Input>();
  for (const row of rows) {
    const id = key([row.sid, row.mapId, row.team, row.round]);
    const old = units.get(id),
      c = row.contribution;
    if (!old?.contribution) {
      units.set(id, row);
      continue;
    }
    if (!c || old === row) continue;
    const a = old.contribution;
    if (
      old.map !== row.map ||
      old.side !== row.side ||
      old.patch !== row.patch ||
      key(old.lineup?.split("|").sort()) !==
        key(row.lineup?.split("|").sort()) ||
      a.start !== c.start
    )
      throw Error("stale");
    const union = <T>(list: T[], by: (x: T) => string) => {
      const result = new Map<string, T>();
      for (const x of list) {
        const k = by(x);
        if (result.has(k) && key(result.get(k)) !== key(x))
          throw Error("stale");
        result.set(k, x);
      }
      return [...result.values()];
    };
    units.set(id, {
      ...old,
      casts: union([...old.casts, ...row.casts], (x) => String(x.index)),
      contribution: {
        ...a,
        eligible: [...new Set([...a.eligible, ...c.eligible])],
        tested: [...new Set([...a.tested, ...c.tested])],
        facts: union([...a.facts, ...c.facts], key),
        marks: union(
          [...(a.marks ?? []), ...(c.marks ?? [])],
          (m) => m.eventId,
        ).sort((a, b) => a.index - b.index),
      },
    });
  }
  return [...units.values()];
}
function normalized(f: Fact) {
  if (f.family !== "lineup") return f.predicate;
  const agents: unknown = JSON.parse(f.predicate);
  if (
    !Array.isArray(agents) ||
    agents.length !== 5 ||
    new Set(agents).size !== 5 ||
    agents.some((a) => typeof a !== "string" || !a.trim())
  )
    throw Error("invalid");
  return key(agents.sort());
}
export async function merge(input: Input[]) {
  const rows = unionRounds(input);
  const outcomes = new Map<string, string>(),
    conflicts = new Set<string>();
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

    if (!strata.has(context)) strata.set(context, []);
    strata.get(context)!.push(r);
    for (const pool of c.eligible)
      remember(pools, key([partition(pool), pool]), unit(pool));
    for (const pool of c.tested)
      remember(tested, key([partition(pool), pool]), unit(pool));
    for (const f of c.facts) {
      if (
        !f.subject ||
        !f.eventId ||
        !f.predicate ||
        !f.phrase.trim() ||
        !Number.isSafeInteger(f.index) ||
        f.index < 0 ||
        !/^-?\d+$/.test(f.tick)
      )
        continue;
      const predicate = normalized(f);
      if (
        f.family === "lineup" ||
        (f.family === "opening" && ["true", "false"].includes(predicate)) ||
        (["death", "trade"].includes(f.family) && f.pool)
      ) {
        const k = key([unit(f.family), f.pool ?? f.family, f.subject]);
        if (outcomes.has(k) && outcomes.get(k) !== predicate) conflicts.add(k);
        outcomes.set(k, predicate);
      }
      families.add(f.family);
      const identity = key([
        "grid",
        "observed-2",
        partition(f.family),
        f.family,
        f.subject,
        f.phase,
        predicate,
      ]);
      let g = groups.get(identity);
      if (!g) {
        g = {
          r,
          f: { ...f, predicate },
          examples: new Map(),
          context: new Set(),
          direct: new Set(),
        };
        groups.set(identity, g);
      }
      if (f.pool) {
        const pool = key([partition(f.pool), f.pool]);
        if (g.pool && g.pool !== pool) throw Error("invalid");
        g.pool = pool;
      }
      f.direct.forEach((tag) => g!.direct.add(tag));
      f.contextual.forEach((tag) => g!.context.add(tag));
      const { index, eventId, tick, ordinal, related } = f;
      const { sid, mapId, round } = r;
      const ek = key([sid, mapId, round, eventId]);
      const previous = g.examples.get(ek);
      if (
        previous &&
        (previous.index !== index ||
          previous.tick !== tick ||
          previous.ordinal !== ordinal)
      )
        throw Error("stale");
      if (
        c.marks &&
        !c.marks.some((m) => m.eventId === eventId && m.index === index)
      )
        g.unavailable = true;
      const aliases = new Set(previous?.aliases);
      if (previous) for (const a of [g.f.phrase, f.phrase]) aliases.add(a);
      const example: Example = {
        sid,
        mapId,
        round,
        index,
        eventId,
        tick,
        ordinal,
        related: previous
          ? [...new Set([...previous.related, ...related])].sort()
          : related,
        ...(aliases.size > 1 && { aliases: [...aliases].sort() }),
        start: starts.get(sid)!,
        unit: unit(f.family === "lineup" ? "lineup" : undefined),
      };
      if (
        !g.earliest ||
        chronological(example, g.earliest) < 0 ||
        (chronological(example, g.earliest) === 0 && f.phrase < g.f.phrase)
      ) {
        g.earliest = example;
        g.f = { ...f, predicate };
        g.r = r;
      }
      g.examples.set(ek, example);
    }
  }
  const finish = async ([identity, g]: [string, Group]) => {
    const { f, r } = g,
      examples = [...g.examples.values()].sort(
        (a, b) =>
          chronological(a, b) ||
          (a.eventId < b.eventId ? -1 : a.eventId > b.eventId ? 1 : 0),
      ),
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
    const conflict =
      conflicts.size > 0 &&
      examples.some((e) =>
        conflicts.has(key([e.unit, f.pool ?? f.family, f.subject])),
      );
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
    // The value screen is independent of the reference weights.
    const reason = conflict
      ? "Conflicting observations"
      : g.unavailable
        ? "Missing event reference"
        : f.family === "loadout" || f.family === "position"
          ? "Recorded context only"
          : f.family === "lineup" && known < 2
            ? "Single observed lineup"
            : f.family === "utility" && !matched && (known < 2 || !f.phase)
              ? "Isolated cast or unknown phase"
              : null;
    const when = f.phase && f.phase !== "during live play" ? " " + f.phase : "";
    const side =
      f.family === "lineup"
        ? ""
        : /^attack/i.test(r.side)
          ? " while attacking"
          : /^defen/i.test(r.side)
            ? " while defending"
            : "";
    const where =
      positive.size === 1
        ? " in round " + first.round
        : counts.size === 1
          ? " in multiple rounds of one series"
          : " across " + counts.size + " series";
    const sentence = conflict
      ? "Records disagree about " +
        (f.family === "lineup" ? "the lineup" : "the event") +
        " on " +
        r.map +
        "."
      : f.family === "lineup" && known >= 2 && !conflict
        ? r.name +
          " used the same five-agent lineup in " +
          known +
          " of " +
          opportunities!.size +
          " observed " +
          r.map +
          " maps."
        : f.phrase +
          when +
          side +
          (side ? " " : " on ") +
          r.map +
          (f.family === "lineup"
            ? positive.size === 1
              ? ""
              : " across multiple maps"
            : where) +
          ".";
    const relation = {
      direct: [...g.direct].sort(),
      contextual: [...g.context].sort(),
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
      reason,
      relation,
      base,
      effective,
      first,
      examples,
      positive,
      opportunities,
      matched,
      recurring:
        !reason &&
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
    .map((item) => {
      const result = score(item.base, relevance(focus, item.relation));
      return {
        ...item,
        result: item.reason
          ? { ...result, rankingScore: null, display: null }
          : result,
      };
    })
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
  ranked?: number;
  population?: number;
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
      page.ranked !== prior.ranked ||
      page.population !== prior.population ||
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
  if (page.ranked !== undefined || page.population !== undefined) {
    const end = offset + page.rows.length;
    if (
      page.ranked == null ||
      page.population == null ||
      !Number.isSafeInteger(page.ranked) ||
      !Number.isSafeInteger(page.population) ||
      page.ranked < 0 ||
      page.ranked > page.population ||
      end > page.population ||
      (!page.final && page.ranked !== 0) ||
      (end === page.population) !== (page.next === null)
    )
      throw Error("invalid");
  }
  for (const [index, row] of page.rows.entries()) {
    if (
      !validDigest(row?.id) ||
      (page.ranked !== undefined &&
        offset + index < page.ranked !== (row.score !== null)) ||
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
