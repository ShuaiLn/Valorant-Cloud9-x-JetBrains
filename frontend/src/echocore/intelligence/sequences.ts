import type { Analysis, Moment } from "./model";
import { horizons } from "./followup";

export type EventNode = Moment & {
  role: "Cast" | "Kill" | "Objective";
  agent?: string;
  partition?: string;
};
type Edge = [number, number, string];
export type Candidate = {
  handle: string;
  scope: string;
  rule: "motif" | "response" | "ordered" | "follow";
  anchor?: string;
  nodes: EventNode[];
  edges: Edge[];
};
const json = JSON.stringify;
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const tick = (e: EventNode) => BigInt(e.tick!);
export const seconds = (ns: bigint) => {
  const n = (ns + 5000000n) / 10000000n;
  return String(n / 100n) + "." + String(n % 100n).padStart(2, "0") + "s";
};
const order = (a: EventNode, b: EventNode) =>
  Number(tick(a) - tick(b)) ||
  (a.sequence ?? Infinity) - (b.sequence ?? Infinity) ||
  (a.ordinal ?? Infinity) - (b.ordinal ?? Infinity) ||
  cmp(a.eventId ?? "", b.eventId ?? "") ||
  a.index - b.index;
function identity(e: EventNode, handle: string, i: number) {
  const locator = e.eventId
    ? ["event", e.eventId]
    : e.partition &&
        Number.isSafeInteger(e.ordinal) &&
        Number.isSafeInteger(e.sequence)
      ? ["locator", e.partition, e.ordinal, e.sequence, e.tick, e.role]
      : ["ambiguous", handle, i];
  return json([e.sid, e.mapId, e.round, e.session, locator]);
}
type Arc = { from: string; to: string; kind: string };
type Group = {
  key: string;
  ids: string[];
  arcs: Arc[];
  sources: Candidate[];
  anchor?: string;
};
const arcKey = (e: Arc) => json([e.from, e.to, e.kind]);
function group(
  ids: string[],
  arcs: Arc[],
  sources: Candidate[],
  anchor?: string,
): Group {
  const links = [...new Map(arcs.map((e) => [arcKey(e), e])).values()].sort(
    (a, b) => cmp(arcKey(a), arcKey(b)),
  );
  return {
    ids,
    arcs: links,
    sources: sources.sort((a, b) => cmp(a.handle, b.handle)),
    anchor,
    key: json([ids, links, anchor]),
  };
}
export type Graph = {
  key: string;
  nodes: EventNode[];
  sources: Candidate[];
  edges: { from: number; to: number; kind: string; delay: string }[];
  intervals: (string | null)[];
};
// Work only on immutable producer handles. Scope includes revision, game, segment,
// team, phase and producer context. A coincident event is never an anchor.
export function normalize(input: readonly (Candidate | Graph)[]) {
  const atoms = new Map<string, Candidate>(),
    rejected = new Map<string, Candidate>();
  const partitions = new Map<string, Candidate[]>();
  for (const v of input)
    for (const c of "sources" in v ? v.sources : [v]) {
      const key = json([c.scope, c.rule, c.handle]);
      const old = atoms.get(key);
      if (old && json(old) !== json(c)) {
        rejected.set(json(old), old);
        rejected.set(json(c), c);
      }
      atoms.set(key, c);
    }
  for (const c of atoms.values()) {
    const key = json([c.scope, c.rule]);
    const list = partitions.get(key) ?? [];
    list.push(c);
    partitions.set(key, list);
  }
  const graphs: Graph[] = [];
  for (const [scope, list] of [...partitions].sort(([a], [b]) => cmp(a, b))) {
    const events = new Map<string, EventNode>(),
      conflicts = new Set<string>();
    const payload = (e: EventNode) =>
      json([
        e.tick,
        e.role,
        e.actor,
        e.player,
        e.target,
        e.item,
        e.xy,
        e.seconds,
      ]);
    const sets = new Map<Candidate, string[]>();
    for (const c of list.sort((a, b) => cmp(a.handle, b.handle))) {
      sets.set(
        c,
        c.nodes.map((e, i) => {
          const id = identity(e, c.handle, i),
            old = events.get(id);
          if (old && payload(e) !== payload(old)) conflicts.add(id);
          else if (!old) events.set(id, e);
          return id;
        }),
      );
    }
    const node = (id: string) => events.get(id)!;
    const byTime = (a: string, b: string) =>
      order(node(a), node(b)) || cmp(a, b);
    const groups = new Map<string, Group>();
    const valid = (g: Group) => {
      const nodes = g.ids.map(node),
        first = nodes[0],
        rule = g.sources[0].rule;
      if (
        nodes.length < 2 ||
        nodes.some(
          (e) =>
            !e.tick ||
            !/^[-]?\d+$/.test(e.tick) ||
            e.gap ||
            e.sid !== first.sid ||
            e.mapId !== first.mapId ||
            e.round !== first.round ||
            e.session !== first.session,
        )
      )
        return false;
      if (tick(nodes.at(-1)!) - tick(first) > 10000000000n) return false;
      if (
        rule === "motif" &&
        (nodes.length > 5 ||
          new Set(nodes.map((n) => n.player)).size < 2 ||
          nodes.some(
            (e, i) =>
              e.role !== "Cast" ||
              !e.player ||
              !e.item ||
              (i > 0 &&
                (tick(e) <= tick(nodes[i - 1]) ||
                  tick(e) - tick(nodes[i - 1]) > 3000000000n)),
          ))
      )
        return false;
      return g.arcs.every((e) => {
        const a = node(e.from),
          b = node(e.to);
        return (
          a &&
          b &&
          e.from !== e.to &&
          (tick(a) < tick(b) ||
            (rule === "ordered" &&
              tick(a) === tick(b) &&
              byTime(e.from, e.to) < 0))
        );
      });
    };
    for (const [c, ids] of sets) {
      if (
        rejected.has(json(c)) ||
        ids.some(
          (id, i) =>
            conflicts.has(id) ||
            !c.nodes[i].tick ||
            !/^[-]?\d+$/.test(c.nodes[i].tick!) ||
            (!c.nodes[i].eventId &&
              (!c.nodes[i].partition ||
                !Number.isSafeInteger(c.nodes[i].ordinal) ||
                !Number.isSafeInteger(c.nodes[i].sequence))),
        )
      ) {
        rejected.set(json(c), c);
        continue;
      }
      const g = group(
        [...new Set(ids)].sort(byTime),
        c.edges.map(([a, b, kind]) => ({ from: ids[a], to: ids[b], kind })),
        [c],
        c.anchor,
      );
      if (!valid(g)) {
        rejected.set(json(c), c);
        continue;
      }
      const existing = groups.get(g.key);
      if (existing) existing.sources.push(c);
      else groups.set(g.key, g);
    }
    // Consider only overlapping candidates in the same fixed producer window.
    const index = new Map<string, Set<Group>>();
    function add(g: Group) {
      groups.set(g.key, g);
      if (g.anchor)
        for (const id of g.ids) {
          const k = json([g.anchor, id]),
            s = index.get(k) ?? new Set();
          s.add(g);
          index.set(k, s);
        }
    }
    function remove(g: Group) {
      groups.delete(g.key);
      for (const id of g.ids) index.get(json([g.anchor, id]))?.delete(g);
    }
    for (const g of groups.values()) add(g);
    const priority = (a: Group, b: Group) =>
      b.ids.length - a.ids.length ||
      byTime(a.ids[0], b.ids[0]) ||
      cmp(a.key, b.key);
    for (;;) {
      let best:
        { a: Group; b: Group; merged: Group; contained: boolean } | undefined;
      for (const a of [...groups.values()].sort(priority)) {
        if (!a.anchor) continue;
        const nearby = new Set<Group>();
        for (const id of a.ids)
          for (const b of index.get(json([a.anchor, id]))!)
            if (priority(a, b) < 0) nearby.add(b);
        for (const b of [...nearby].sort(priority)) {
          const ids = [...new Set([...a.ids, ...b.ids])].sort(byTime);
          const merged = group(
            ids,
            [...a.arcs, ...b.arcs],
            [...a.sources, ...b.sources],
            a.anchor,
          );
          if (!valid(merged)) continue;
          const contained = merged.key === a.key;
          if (
            contained ||
            !best ||
            byTime(ids[0], best.merged.ids[0]) < 0 ||
            (byTime(ids[0], best.merged.ids[0]) === 0 &&
              cmp(
                json([a.key, b.key].sort()),
                json([best.a.key, best.b.key].sort()),
              ) < 0)
          )
            best = { a, b, merged, contained };
          if (contained) break;
        }
        if (best?.contained) break;
      }
      if (!best) break;
      remove(best.a);
      remove(best.b);
      const old = groups.get(best.merged.key);
      if (old) old.sources.push(...best.merged.sources);
      else add(best.merged);
    }
    for (const g of groups.values()) {
      const nodes = g.ids.map(node);
      graphs.push({
        key: json([scope, g.key]),
        nodes,
        sources: g.sources.sort((a, b) => cmp(a.handle, b.handle)),
        edges: g.arcs.map((e) => ({
          from: g.ids.indexOf(e.from),
          to: g.ids.indexOf(e.to),
          kind: e.kind,
          delay: seconds(tick(node(e.to)) - tick(node(e.from))),
        })),
        intervals: nodes
          .slice(1)
          .map((e, i) =>
            tick(e) > tick(nodes[i]) ? seconds(tick(e) - tick(nodes[i])) : null,
          ),
      });
    }
  }
  graphs.sort(
    (a, b) =>
      a.nodes[0].round - b.nodes[0].round ||
      order(a.nodes[0], b.nodes[0]) ||
      cmp(a.key, b.key),
  );
  return {
    graphs,
    rejected: [...rejected.values()].sort((a, b) => cmp(a.handle, b.handle)),
  };
}

// Windows already have distinct, ordered proof records. Retain only a small
// reference per successful cast. Resolve the active fan-out on demand.
export function windowIndexOf(a: Analysis, windowIndex: number) {
  const entries: { key: string; open: () => Graph }[] = [];
  let missing = 0;
  for (const r of a.rounds) {
    const marks = new Map(r.events.map((e) => [e.index, e]));
    for (const c of r.casts) {
      if (!c.windows[windowIndex]) continue;
      const root = c.event;
      const links = c.links?.filter(
        ([, ns]) => ns <= horizons[windowIndex] * 1e9,
      );
      if (
        !root?.tick ||
        root.gap ||
        !root.eventId ||
        !links?.length ||
        links.some(([index, ns]) => {
          const e = marks.get(index);
          return (
            !e?.tick ||
            !e.eventId ||
            e.gap ||
            e.session !== root.session ||
            ns <= 0 ||
            tick(e) - BigInt(root.tick!) !== BigInt(ns)
          );
        })
      ) {
        missing++;
        continue;
      }
      const key = json([
        a.sid,
        a.mapId,
        r.round,
        a.context.team,
        r.side,
        c.segment,
        c.phase,
        root.eventId,
      ]);
      entries.push({
        key,
        open() {
          const nodes: EventNode[] = [
            {
              ...root,
              role: "Cast",
              agent: a.roster.find((p) => p.id === root.player)?.agent,
            },
            ...links.map(([i]) => marks.get(i)!),
          ];
          const source: Candidate = {
            scope: key,
            handle: key,
            rule: "follow",
            nodes,
            edges: links.map((_, i) => [0, i + 1, "follow"]),
          };
          return {
            key,
            nodes,
            sources: [source],
            edges: links.map(([, ns], i) => ({
              from: 0,
              to: i + 1,
              kind: "follow",
              delay: seconds(BigInt(ns)),
            })),
            intervals: nodes
              .slice(1)
              .map((e, i) =>
                tick(e) > tick(nodes[i])
                  ? seconds(tick(e) - tick(nodes[i]))
                  : null,
              ),
          };
        },
      });
    }
  }
  return { entries, missing, original: entries.length + missing };
}

export function sequences(a: Analysis, windowIndex: number | null) {
  if (windowIndex !== null) {
    const { entries, ...counts } = windowIndexOf(a, windowIndex);
    return { ...counts, graphs: entries.map((e) => e.open()) };
  }
  const atoms: Candidate[] = [];
  let missing = 0;
  for (const r of a.rounds) {
    const marks = new Map(r.events.map((e) => [e.index, e]));
    const prefix = [a.sid, a.mapId, r.round, a.context.team, r.side];
    for (const v of r.relations) {
      const nodes = v.indices.map((i) => marks.get(i)!);
      if (nodes.some((n) => !n)) {
        missing++;
        continue;
      }
      const scope = json([...prefix, v.segment, v.phase, v.context]);
      atoms.push({
        scope,
        rule: v.rule,
        handle: json([scope, v.indices, v.ordinal]),
        anchor: v.anchor,
        nodes,
        edges: nodes.slice(1).map((_, i) => [i, i + 1, v.rule]),
      });
    }
    // The filter is applied below, after all producer graphs have been resolved.
  }
  const { graphs, rejected } = normalize(atoms);
  const selected = new Set(
    a.rounds.flatMap((r) =>
      r.casts.map((c) => json([r.round, c.event?.index])),
    ),
  );
  return {
    graphs: graphs.filter((g) =>
      g.nodes.some(
        (e) => e.role === "Cast" && selected.has(json([e.round, e.index])),
      ),
    ),
    missing: missing + rejected.length,
    original: atoms.length,
  };
}
