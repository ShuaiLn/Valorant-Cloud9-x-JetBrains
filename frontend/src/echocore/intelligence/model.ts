import { baseline } from "./followup";
import { retrieval } from "../simulation/history";
import { norm } from "../../device-scope";
import { unionRounds, type Input, type rank } from "../findings/merge";
import type { Mark } from "../findings/observations";
import type { Link } from "../replay/identity";
import {
  player,
  style,
  rate,
  composition,
  finding,
  completePair,
} from "../../scouting";

type Ranked = ReturnType<typeof rank>;
type Item = Ranked[number];
export type Query = {
  operator?: boolean;
  utility?: boolean;
  ability?: string;
  team?: string;
  sid?: string;
  mapId?: string;
  side?: string;
  player?: string;
  family?: string;
  page?: number;
};
const key = JSON.stringify;
const game = (r: Link) => key([r.sid, r.mapId]);
export const same = (a: Link, b: Link) =>
  game(a) === game(b) && a.round === b.round;
const unit = (r: Input, map: boolean) =>
  key([r.sid, r.mapId, r.team, map ? null : r.round]);
const marks = (r: Input) => r.contribution?.marks ?? [];
function moment(r: Input, m: Mark) {
  const person = (id?: string) => r.people.find((p) => p.id === id);
  const cast = r.casts.find((c) => c.index === m.index);
  return {
    sid: r.sid,
    mapId: r.mapId,
    round: r.round,
    index: m.index,
    eventId: m.eventId,
    time: m.time?.slice(11, 23),
    ...(m.tick !== undefined && {
      sourceTime: m.time,
      tick: m.tick,
      ordinal: m.ordinal,
      sequence: m.sequence,
      session: m.session,
      precisionNs: m.precisionNs,
    }),
    seconds: m.offset,
    actor: m.actorName ?? person(m.actor)?.name,
    player: person(m.actor)?.id,
    target: m.targetName ?? person(m.target)?.name,
    item: cast?.ability ?? m.item,
    xy: m.xy,
    gap: !!m.gap,
  };
}
export type Moment = ReturnType<typeof moment>;
const context = (r: Input) => ({
  team: r.team,
  name: r.name,
  date: r.date,
  side: r.side,
  map: r.map,
  patch: r.patch,
  lineup: r.lineup,
  won: r.won,
});
const summary = (x: Item, final: boolean) => ({
  id: x.id,
  sentence: x.sentence,
  family: x.family,
  known: x.opportunities
    ? [...x.positive].filter((v) => x.opportunities!.has(v)).length
    : 0,
  total: x.opportunities?.size,
  score: final ? x.result.display : null,
});
export function inspect(
  rows: Input[],
  items: Ranked,
  x: Item,
  offset: number,
  final: boolean,
) {
  const map = x.family === "lineup";
  const lookup = new Map(
    unionRounds(rows)
      .filter((r) => r.team === x.team)
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          game(a).localeCompare(game(b)) ||
          a.round - b.round,
      )
      .map((r) => [unit(r, false), r]),
  );
  function example(
    r: Input,
    eventId: string,
    related: string[],
    subject: string,
    phrase?: string,
  ) {
    const joined = [eventId, ...related].flatMap((id) =>
      marks(r)
        .filter((m) => m.eventId === id)
        .map((m) => moment(r, m)),
    );
    // A missing primary event must never resolve to the next link in a sequence.
    const moments = joined[0]?.eventId === eventId ? joined : [];
    const actor = r.people.find((p) => p.id === subject);
    const equipment = actor
      ? r.contribution?.balances?.[r.people.indexOf(actor)]?.[1]
      : undefined;
    return {
      ...context(r),
      opponent: rows.find(
        (other) =>
          other.sid === r.sid &&
          other.mapId === r.mapId &&
          other.team === r.opponent,
      )?.name,
      sid: r.sid,
      mapId: r.mapId,
      round: r.round,
      moments,
      equipment,
      phrase,
      subject: actor?.id,
      person: actor?.name,
      agent: actor?.agent,
    };
  }
  const support = x.examples.slice(offset, offset + 8).map((e) => {
    const r = lookup.get(key([e.sid, e.mapId, x.team, e.round]));
    if (!r) throw Error("expired");
    const fact = r.contribution?.facts.find(
      (f) =>
        f.eventId === e.eventId &&
        f.subject === x.subject &&
        f.family === x.family &&
        f.phase === x.phase &&
        (map || f.predicate === x.predicate),
    );
    return example(r, e.eventId, e.related, x.subject, fact?.phrase);
  });
  const contrary: typeof support = [];
  const visited = new Set<string>();
  for (const r of lookup.values()) {
    const id = unit(r, map);
    if (!x.opportunities?.has(id) || x.positive.has(id) || visited.has(id))
      continue;
    const alt = r.contribution?.facts.find(
      (f) =>
        (f.family === x.family ||
          (["trade", "death"].includes(x.family) &&
            ["death", "trade"].includes(f.family))) &&
        (f.subject === x.subject || !["death", "trade"].includes(x.family)),
    );
    const mark = marks(r)[0];
    if (!alt && !mark) throw Error("evidence");
    visited.add(id);
    if (visited.size > offset && contrary.length < 8)
      contrary.push(
        example(
          r,
          alt?.eventId ?? mark.eventId,
          alt?.related ?? [],
          alt?.subject ?? r.team,
          alt?.phrase ??
            "The pattern was absent in this comparable " +
              (map ? "map" : "round"),
        ),
      );
  }
  const shared = (other: Item) => {
    if (
      !final ||
      other.rank === null ||
      other.team !== x.team ||
      other.id === x.id
    )
      return false;
    if (other.family === x.family && other.predicate === x.predicate)
      return true;
    if (other.subject !== x.subject || other.phase !== x.phase) return false;
    return other.examples.some(
      (e) =>
        x.positive.has(e.unit) ||
        (x.opportunities?.has(e.unit) &&
          (other.family === x.family ||
            (["trade", "death"].includes(x.family) &&
              ["trade", "death"].includes(other.family)))),
    );
  };
  const summaries = new Set([x.sentence]);
  const value = (v: readonly [bigint, bigint] | null) =>
    v ? Number(v[0]) / Number(v[1]) : null;
  const components = { ...x.base.components, relevance: x.result.relation };
  const reasons = { ...x.base.reasons, relevance: x.result.reason };
  const dates = [
    ...new Set(
      x.examples.map(
        (e) => lookup.get(key([e.sid, e.mapId, x.team, e.round]))!.date,
      ),
    ),
  ].sort();
  return {
    support,
    contrary,
    more:
      offset + 8 < Math.max(x.examples.length, visited.size)
        ? offset + 8
        : null,
    family: x.family,
    phase: x.phase,
    series: new Set(x.examples.map((e) => e.sid)).size,
    maps: new Set(x.examples.map(game)).size,
    rounds: new Set(x.examples.map((e) => key([game(e), e.round]))).size,
    reason: x.reason,
    observation: reviewObservation(x, lookup),
    audit: {
      components: (Object.keys(components) as (keyof typeof components)[]).map(
        (name) => ({
          name,
          value: value(components[name]),
          reason: reasons[name],
        }),
      ),
      lower: value(x.result.lower),
      upper: value(x.result.upper),
      complete: 100 - x.result.missing,
    },
    events: x.examples.length,
    dates: [...new Set([dates[0], dates.at(-1)])].join(" – "),
    recurring: x.recurring,
    related: items
      .filter((i) => {
        if (!shared(i) || summaries.has(i.sentence)) return false;
        summaries.add(i.sentence);
        return true;
      })
      .slice(0, 4)
      .map((i) => summary(i, final)),
  };
}
// Detail uses the registered opportunity for each sentence. Never infer
// purchases from possession, or per-cast outcomes from a team-round rate.
function reviewObservation(x: Item, lookup: Map<string, Input>) {
  if (
    x.reason === "Conflicting observations" ||
    x.reason === "Missing event reference"
  )
    return null;
  const anchor = lookup.get(
    key([x.first.sid, x.first.mapId, x.team, x.first.round]),
  )!;
  const person = anchor.people.find((p) => p.id === x.subject)?.name;
  const known = x.opportunities
    ? [...x.positive].filter((id) => x.opportunities!.has(id)).length
    : 0;
  const total = x.opportunities?.size;
  if (x.family === "utility") {
    const windows = x.examples
      .map(
        (e) =>
          lookup
            .get(key([e.sid, e.mapId, x.team, e.round]))
            ?.casts.find(
              (c) =>
                c.index === e.index &&
                c.player === x.subject &&
                c.ability === x.predicate,
            )?.windows[0],
      )
      .filter((v) => typeof v === "boolean");
    if (windows.length)
      return (
        "A team kill followed " +
        windows.filter(Boolean).length +
        " of " +
        windows.length +
        " eligible casts within three seconds."
      );
  }
  if (x.family === "operator" && x.predicate === "held" && person) {
    const purchases = [...x.positive].reduce(
      (n, id) =>
        n +
        (lookup
          .get(id)
          ?.contribution?.history?.changes?.filter(
            ([player, action, item]) =>
              player === x.subject &&
              action === "Purchase" &&
              item?.toLowerCase() === "operator",
          ).length ?? 0),
      0,
    );
    return (
      person +
      " held an Operator in " +
      x.positive.size +
      (x.positive.size === 1 ? " observed round." : " observed rounds.") +
      (purchases
        ? " Confirmed purchases in those rounds · " + purchases + "."
        : "")
    );
  }
  if (!total || !known) return null;
  const fraction = known + " of " + total;
  if (
    x.family === "opening" &&
    x.predicate === "false" &&
    person &&
    /^attack/i.test(anchor.side)
  )
    return (
      person +
      " was the first player eliminated in " +
      fraction +
      " comparable attack rounds."
    );
  if (x.family === "retake" && x.predicate === "Defused" && person)
    return (
      person +
      " defused the Spike in " +
      fraction +
      " observed defending post-plants."
    );
  if (x.family === "trade" && person)
    return (
      "Teammates traded " + fraction + " classifiable deaths of " + person + "."
    );
  if (x.family === "convergence")
    return (
      "Two teammates converged within two seconds in " +
      fraction +
      " comparable rounds."
    );
  return null;
}
// Keep the existing scouting denominators. Event totals describe those same opportunities.
export type Factor = ReturnType<typeof rate> & {
  label: string;
  events?: number;
  firstKills?: number;
  firstDeaths?: number;
};
export function factors(rows: Input[], id?: string): Factor[] {
  if (id) {
    const lives = rows.filter((r) => r.people.some((p) => p.id === id));
    if (!lives.length) return [];
    let kills = 0,
      assists = 0,
      casts = 0,
      firstKills = 0,
      firstDeaths = 0;
    for (const r of lives) {
      const p = r.people.find((p) => p.id === id)!;
      if (r.clean) {
        kills += p.kills;
        assists += p.assists;
        casts += r.casts.filter((c) => c.player === id).length;
      }
      if (p.opening && p.openingWon === true) firstKills++;
      if (p.opening && p.openingWon === false) firstDeaths++;
    }
    const extra = [
      { events: kills },
      { firstKills, firstDeaths },
      {},
      { events: assists },
      { events: casts },
      {},
    ];
    return player(lives, id).axes.map((v, i) => ({
      ...extra[i],
      label: ["Kill", "Opening", "Survival", "Assist", "Cast", "Clutch"][i],
      ...v,
    }));
  }
  const s = style(rows);
  return [s.wins, s.opening, s.advantage, s.clutch, s.utility, s.operator].map(
    (v, i) => ({
      label: ["Win", "Opening", "Lead", "Clutch", "Cast", "Operator"][i],
      ...v,
    }),
  );
}
function total(a: (number | null)[]) {
  return a.length === 5 && a.every((x) => x !== null)
    ? a.reduce<number>((n, x) => n + x!, 0)
    : null;
}
// Filtering a ranked union to any set of rounds needs at most the first
// five distinct candidates per round. Store each summary once, in rank order.
function linkIndex(
  match: Input[],
  id: string | undefined,
  items: Ranked,
  final: boolean,
) {
  const byRound = new Map(match.map((r) => [r.round, [] as number[]]));
  const links: { id: string; sentence: string; score: number }[] = [];
  const seen = new Set<string>();
  const first = match[0];
  if (final)
    for (const x of items) {
      if (
        x.team !== first.team ||
        (id !== undefined && x.subject !== id) ||
        x.result.display == null ||
        seen.has(x.id)
      )
        continue;
      const supported = new Set<number>();
      for (const e of x.examples)
        if (game(e) === game(first) && (byRound.get(e.round)?.length ?? 5) < 5)
          supported.add(e.round);
      if (!supported.size) continue;
      seen.add(x.id);
      const index =
        links.push({
          id: x.id,
          sentence: x.sentence,
          score: x.result.display,
        }) - 1;
      for (const round of supported) byRound.get(round)!.push(index);
    }
  return { links, byRound };
}

export function playerProfile(
  match: Input[],
  id: string,
  items: Ranked,
  final: boolean,
) {
  const { links, byRound } = linkIndex(match, id, items, final);
  const rounds = match.map((r) => {
    const life = r.people.find((p) => p.id === id);
    const counts = life?.performance?.map((indices) => indices.length) ?? [
      life?.kills,
      life?.deaths,
      life?.assists,
    ];
    const known = r.clean && !life?.incompleteKda;
    return {
      round: r.round,
      participating: !!life,
      links: life ? byRound.get(r.round)! : [],
      complete:
        known && counts.every((n) => Number.isSafeInteger(n) && n! >= 0),
      counts: counts.map((n) =>
        Number.isSafeInteger(n) && n! >= 0 && (known || n) ? n! : null,
      ),
    };
  });
  return { rounds, links };
}

// Filter the entire pre-ranked reference-v2 population. Require an actual
// selected cast in the example, not just a shared round or team name.
export function utilityLinks(
  items: Ranked,
  rows: Input[],
  accepts: (c: Input["casts"][number]) => boolean,
  final: boolean,
) {
  if (!final || !rows.length) return [];
  const support = new Map(
    rows.map((r) => {
      const indices = new Set(r.casts.filter(accepts).map((c) => c.index));
      return [
        r.round,
        new Set(
          marks(r)
            .filter((m) => indices.has(m.index))
            .map((m) => m.eventId),
        ),
      ];
    }),
  );
  const seen = new Set<string>(),
    found: Ranked = [];
  for (const x of items) {
    if (
      x.team !== rows[0].team ||
      x.result.display == null ||
      seen.has(x.id) ||
      !(
        x.relation.direct.includes("utility") ||
        x.relation.contextual.includes("utility")
      )
    )
      continue;
    if (
      !x.examples.some(
        (e) =>
          sameGame(e) &&
          [e.eventId, ...e.related, ...(e.aliases ?? [])].some((id) =>
            support.get(e.round)?.has(id),
          ),
      )
    )
      continue;
    const pattern = key([x.family, x.subject, x.predicate, x.phase]);
    if (seen.has(pattern)) continue;
    seen.add(pattern);
    seen.add(x.id);
    found.push(x);
    if (found.length === 5) break;
  }
  return found;
  function sameGame(e: Link) {
    return e.sid === rows[0].sid && e.mapId === rows[0].mapId;
  }
}
export function analyze(
  rows: Input[],
  items: Ranked,
  q: Query,
  final: boolean,
) {
  if (!rows.length) throw Error("expired");
  if (q.operator) {
    const seen = new Map<string, Input>();
    for (const row of rows) {
      const k = unit(row, false),
        old = seen.get(k);
      if (
        old &&
        (key(old.weapon) !== key(row.weapon) ||
          old.patch !== row.patch ||
          old.side !== row.side ||
          old.lineup !== row.lineup ||
          old.won !== row.won)
      )
        throw Error("stale");
      seen.set(k, row);
    }
  }
  rows = unionRounds(rows);
  const teams = [...new Map(rows.map((r) => [r.team, r.name]))];
  const pool = rows.filter(
    (r) =>
      r.team ===
      (q.team ??
        rows.find((v) => v.sid === q.sid && v.mapId === q.mapId)?.team ??
        teams[0]?.[0]),
  );
  const maps = [
    ...new Map(
      pool.map((r) => [
        game(r),
        {
          sid: r.sid,
          mapId: r.mapId,
          date: r.date,
          map: r.map,
          patch: r.patch,
        },
      ]),
    ).values(),
  ];
  const current =
    q.sid && q.mapId
      ? pool.find((r) => r.sid === q.sid && r.mapId === q.mapId)
      : pool[0];
  if (!current) throw Error("expired");
  const match = pool
    .filter((r) => game(r) === game(current))
    .sort((a, b) => a.round - b.round);
  const roster = [
    ...new Map(
      match.flatMap((r) => r.people.map((p) => [p.id, p] as const)),
    ).values(),
  ].map(({ name, id, agent }) => ({
    name,
    id,
    agent,
  }));
  if (q.side && !match.some((r) => r.side === q.side)) throw Error("invalid");
  const id = roster.find((p) => p.id === q.player)?.id;
  if (q.player && !id) throw Error("invalid");
  const selected = match.filter((r) => !q.side || r.side === q.side);
  const comparable = pool.filter(
    (r) => current.patch && r.patch === current.patch && r.map === current.map,
  );
  const prior = comparable.filter(
    (r) =>
      r.sid !== current.sid &&
      !!r.date &&
      r.date < current.date &&
      !!current.map &&
      !!current.lineup &&
      r.lineup === current.lineup &&
      (!q.side || q.side === r.side) &&
      (!id ||
        r.people.some(
          (p) =>
            p.id === id &&
            !!p.agent &&
            p.agent === roster.find((v) => v.id === id)?.agent,
        )),
  );
  const trend = [
    ...new Map([...prior, ...selected].map((r) => [game(r), r])).values(),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => {
      const sample = (game(r) === game(current) ? selected : prior).filter(
        (t) => game(t) === game(r),
      );
      return {
        sid: r.sid,
        mapId: r.mapId,
        date: r.date,
        axes: factors(sample, id),
        // Do not compare an earlier trend point to later observations.
        isCurrent: game(r) === game(current),
      };
    });
  const overview = style(selected);
  const available = selected.flatMap((r) =>
    r.casts.filter((c) => !id || c.player === id),
  );
  const abilities = [
    ...new Set(
      available
        .map((c) => c.ability)
        .filter((a) => a && !/^(unknown|unverified)$/i.test(a)),
    ),
  ].sort();
  const accepts = (c: Input["casts"][number]) =>
    (!id || id === c.player) &&
    (!q.ability || (abilities.includes(q.ability) && q.ability === c.ability));
  const casts = available.filter(accepts);
  const windows = [0, 1, 2].map((i) => rate(casts.map((c) => c.windows[i])));
  const findSimilar = q.operator ? undefined : retrieval(rows);
  const rounds = selected.map((r) => {
    const book = q.operator ? r.weapon : undefined;
    const compatibleWeapon = book?.patch === r.patch;
    const list = q.operator ? [] : marks(r);
    const events = list.map((m) => moment(r, m));
    const people = q.operator ? [] : r.people.filter((p) => !id || p.id === id);
    const balances = r.contribution?.balances ?? [];
    const amount = (i: number) =>
      id
        ? (balances[r.people.findIndex((p) => p.id === id)]?.[i] ?? null)
        : total(balances.map((v) => v[i]));
    const last = match.find((v) => v.round === r.round - 1);
    const earlier = last?.contribution?.balances;
    const priorValue =
      last && earlier
        ? id
          ? (earlier[last.people.findIndex((p) => p.id === id)]?.[1] ?? null)
          : total(earlier.map((v) => v[1]))
        : null;
    const change =
      priorValue != null && amount(1) != null ? amount(1)! - priorValue : null;
    const facts = q.operator ? [] : (r.contribution?.facts ?? []);
    const life = id ? r.people.find((p) => p.id === id) : undefined;
    const signals = life
      ? [
          r.clean ? life.kills > 0 : null,
          life.opening,
          life.survival,
          r.clean ? life.assists > 0 : null,
          r.clean ? r.casts.some((c) => c.player === id) : null,
          life.clutch,
        ]
      : [
          r.won,
          r.people.every((p) => p.opening === null)
            ? null
            : r.people.some((p) => p.openingWon),
          r.advantage,
          r.people.find((p) => p.clutch != null)?.clutch ?? null,
          r.clean ? r.casts.length > 0 : null,
          r.people.some((p) => p.held) ? r.won : null,
        ];
    const indexMap = new Map(events.map((e) => [e.index, e]));
    const event = (index: number) => indexMap.get(index);
    const graphEvents = new Map<number, import("./sequences").EventNode>();
    const relations: {
      indices: number[];
      ordinal: number;
      segment?: number;
      phase: string;
      context: string;
      rule: "motif" | "response";
      anchor?: string;
    }[] = [];
    if (q.utility) {
      const castMap = new Map(r.casts.map((c) => [c.index, c]));
      const byId = new Map(events.map((e) => [e.eventId, e.index]));
      const include = (
        index: number,
        role: import("./sequences").EventNode["role"],
      ) => {
        const m = event(index);
        if (m)
          graphEvents.set(index, {
            ...m,
            role,
            agent: r.people.find((p) => p.id === m.player)?.agent,
          });
      };
      for (const c of r.casts)
        if (accepts(c))
          for (const [index] of c.proof?.[3] ?? []) include(index, "Kill");
      for (const [ordinal, f] of facts.entries()) {
        const motif = f.family === "sequence";
        if (
          !motif &&
          !(f.family === "response" && f.contextual.includes("utility"))
        )
          continue;
        const indices = [f.index, ...f.related.map((k) => byId.get(k) ?? -1)];
        const response = motif
          ? undefined
          : r.responses.find(
              (x) => x.index === f.index && x.next === indices[1],
            );
        indices.forEach((j, k) =>
          include(
            j,
            motif ||
              castMap.has(j) ||
              (!k && response?.trigger === "Opposing cast")
              ? "Cast"
              : k && response?.label === "Spike"
                ? "Objective"
                : "Kill",
          ),
        );
        const root = castMap.get(indices[0]) ?? castMap.get(indices[1]);
        relations.push({
          indices,
          ordinal,
          rule: motif ? "motif" : "response",
          phase: root?.phase ?? f.phase,
          segment: root?.segment,
          context: motif ? "coordinated" : f.predicate,
        });
      }
      // A producer-emitted longer motif proves only the exact contiguous subruns
      // it contains. Never extend a motif merely because two endpoints coincide.
      const containers = new Map<string, string>();
      for (const v of [...relations]
        .filter((v) => v.rule === "motif")
        .sort(
          (a, b) =>
            b.indices.length - a.indices.length || a.indices[0] - b.indices[0],
        )) {
        for (let j = 0; j < v.indices.length; j++)
          for (let k = j + 2; k <= v.indices.length; k++) {
            const sub = key(v.indices.slice(j, k));
            if (!containers.has(sub)) containers.set(sub, key(v.indices));
          }
      }
      for (const v of relations)
        if (v.rule === "motif") v.anchor = containers.get(key(v.indices));
    }
    return {
      round: r.round,
      side: r.side,
      won: r.won,
      clean: r.clean,
      signals,
      events: [...graphEvents.values()],
      relations,
      records: book?.records.map((v, i) => ({
        ...v,
        id: r.people[i].id,
        ...(!compatibleWeapon && {
          held: null,
          op: null,
          other: null,
          damage: null,
          first: null,
          retained: undefined,
        }),
      })),
      weaponEvents: !book
        ? []
        : compatibleWeapon
          ? book.events
          : book.events
              .filter((e) => ["Kill", "Death", "Assist"].includes(e.kind))
              .map((e) => ({ ...e, weapon: undefined })),
      earliest: book?.anchor,
      teamKills: r.clean ? r.people.reduce((n, p) => n + p.kills, 0) : null,
      members: r.people.map((p) => ({ id: p.id, name: p.name })),
      history: r.contribution?.history,
      balances,
      similar: findSimilar?.(r) ?? [],
      anchor: events[0] as Moment | undefined,
      money: amount(0),
      value: amount(1),
      change,
      casts: (q.operator ? [] : r.casts).filter(accepts).map((c) => ({
        phase: c.phase,
        ability: c.ability,
        ms: c.ms,
        windows: c.windows,
        segment: q.utility ? c.segment : undefined,
        links: q.utility ? c.proof?.[3] : undefined,
        continuation: undefined as number | undefined,
        event: event(c.index),
        name: r.people.find((p) => p.id === c.player)?.name,
      })),
      actions: (q.operator ? [] : r.actions).map((a) => ({
        ...a,
        event: event(a.index),
      })),
      facts: (q.utility ? [] : facts)
        .filter((f) => !id || f.subject === id || f.subject === r.team)
        .map((f) => ({
          family: f.family,
          keyEvent:
            f.family === "opening"
              ? f.predicate === "false"
                ? "death"
                : "kill"
              : f.family === "retake" || f.family === "spike"
                ? f.predicate === "Defused" || f.family === "retake"
                  ? "defuse"
                  : "plant"
                : undefined,
          subject: f.subject,
          phrase: f.phrase,
          phase: f.phase,
          event: event(f.index),
          related: f.related.map((k) => events.find((e) => e.eventId === k)),
        })),
      lives: people.map((p) => ({
        name: p.name,
        k: p.kills,
        d: p.deaths,
        a: p.assists,
        held: p.held,
        uses: p.uses,
        opKills: p.opKills,
        damage: p.opDamage,
        opening: p.opening,
        op: p.opIndex == null ? undefined : event(p.opIndex),
      })),
    };
  });
  const compatible = (r: Input) =>
    key(r.people.map((p) => p.id).sort()) ===
    key(roster.map((p) => p.id).sort());
  const groups = composition(
    pool.filter(
      (r) =>
        game(r) === game(current) ||
        (!!current.map &&
          !!current.patch &&
          norm(r.map) === norm(current.map) &&
          r.patch === current.patch &&
          !!r.date &&
          r.date < current.date &&
          compatible(r)),
    ),
    q.side,
  );
  const page = q.page ?? 0;
  if (!Number.isSafeInteger(page) || page < 0) throw Error("invalid");
  const patterns = q.utility
    ? utilityLinks(items, selected, accepts, final)
    : items.filter(
        (x) =>
          x.team === current.team &&
          (!q.family || q.family === x.family) &&
          (!id || x.subject === id || x.subject === current.team) &&
          x.examples.some((e) => selected.some((r) => same(e, r))),
      );
  const lineups = comparable.filter(
    (r) =>
      r.people.length === 5 &&
      r.people.every((p) => p.id && p.agent) &&
      key(r.people.map((p) => p.id).sort()) ===
        key(roster.map((p) => p.id).sort()),
  );
  const alternatives = Array.from(
    new Map(lineups.map((r) => [game(r), r])).values(),
  )
    .filter((r) => r.date < current.date && r.sid !== current.sid)
    .map((r) => ({
      date: r.date,
      retained: r.lineup === current.lineup,
      agents: r.people.map((p) => p.agent),
      sid: r.sid,
      mapId: r.mapId,
    }));
  // References index the existing global ranking. No additional candidate cache.
  const scoped =
    !id && !q.utility
      ? linkIndex(selected, undefined, items, final)
      : undefined;
  const result = {
    scoped: scoped && {
      links: scoped.links,
      rounds: selected.map((r) => ({
        round: r.round,
        links: scoped.byRound.get(r.round)!,
        paired: completePair(r),
      })),
    },
    outcomes: match.map(({ round, side, won }) => ({ round, side, won })),
    profile:
      id && !q.utility ? playerProfile(match, id, items, final) : undefined,
    alternatives,
    maps,
    teams,
    roster,
    opponent: q.operator
      ? current.weapon?.opponent ||
        rows.find(
          (r) => game(r) === game(current) && r.team === current.opponent,
        )?.name
      : undefined,
    context: context(current),
    sid: current.sid,
    mapId: current.mapId,
    rounds,
    trend,
    axes: factors(selected, id),
    prior: factors(prior, id),
    priorSeries: new Set(prior.map((r) => r.sid)).size,
    overview,
    windows,
    followup: {
      method: baseline,
      total: casts.length,
      pre: casts.filter((c) => c.phase === "Pre-plant").length,
      post: casts.filter((c) => c.phase === "Post-plant").length,
      partial:
        !final ||
        selected.some((r) =>
          r.casts.some(
            (c) => accepts(c) && !marks(r).some((m) => m.index === c.index),
          ),
        ),
    },
    abilities,
    groups,
    comparison: finding(selected, prior, (r) => r.won),
    sides: [...new Set(match.map((r) => r.side))],
    patterns: patterns.slice(page * 8, page * 8 + 8).map((x) => {
      const row = summary(x, final);
      if (q.utility)
        row.sentence = row.sentence.replace(
          / (?:across \d+ series|in multiple rounds of one series|in round \d+)\.$/,
          ".",
        );
      return row;
    }),
    total: patterns.length,
  };

  return result;
}
export type Analysis = ReturnType<typeof analyze>;
type Round = Analysis["rounds"][number];
export type Batch = {
  offset: number;
  head?: Omit<Analysis, "rounds">;
  rounds: Round[];
  next: number | null;
};
// Count each linked event reference against the page budget, including duplicates.
export function pages({ rounds, ...head }: Analysis) {
  const bytes = (x: unknown) =>
    new TextEncoder().encode(JSON.stringify(x)).length;
  const batches: Batch[] = [{ head, rounds: [], next: null, offset: 0 }];
  let count = 0,
    size = bytes(head);
  if (size > 500000) throw Error("storage");
  function append(row: Round) {
    const n =
      Number(!!row.earliest) +
      row.events.length +
      row.relations.reduce((n, v) => n + v.indices.length, 0) +
      row.casts.reduce((n, c) => n + (c.links?.length ?? 0), 0) +
      row.weaponEvents.length +
      Number(!!row.anchor) +
      row.similar.length +
      row.lives.length +
      row.actions.length +
      row.casts.length +
      row.facts.reduce((v, f) => v + 1 + f.related.length, 0);
    const used = bytes(row) + 1;
    if (n > 100 || used > 500000) {
      // A synthetic dense fan-out may itself cross the event limit. Keep
      // each continuation fenced by the original cast and exact offset.
      if (row.casts.length === 1 && (row.casts[0].links?.length ?? 0) > 80) {
        const cast = row.casts[0],
          links = cast.links!;
        append({ ...row, casts: [{ ...cast, links: links.slice(0, 80) }] });
        for (let offset = 80; offset < links.length; offset += 80) {
          append({
            ...row,
            anchor: undefined,
            earliest: undefined,
            events: [],
            facts: [],
            actions: [],
            relations: [],
            weaponEvents: [],
            lives: [],
            casts: [
              {
                ...cast,
                links: links.slice(offset, offset + 80),
                continuation: offset,
              },
            ],
          });
        }
        return;
      }
      if (
        row.events.length +
          row.relations.length +
          row.weaponEvents.length +
          row.facts.length +
          row.lives.length +
          row.casts.length +
          row.actions.length <=
        1
      )
        throw Error("storage");
      const parts = {
        ...row,
        events: [],
        relations: [],
        facts: [],
        weaponEvents: [],
        earliest: undefined,
        lives: [],
        casts: [],
        actions: [],
        anchor: undefined,
      };
      if (row.earliest) append({ ...parts, earliest: row.earliest });
      if (row.anchor) append({ ...parts, anchor: row.anchor });
      for (const k of [
        "events",
        "relations",
        "facts",
        "lives",
        "casts",
        "actions",
        "weaponEvents",
      ] as const) {
        const step = Math.max(1, Math.min(12, Math.ceil(row[k].length / 2)));
        for (let i = 0; i < row[k].length; i += step)
          append({ ...parts, [k]: row[k].slice(i, i + step) });
      }
      return;
    }
    if (count + n > 100 || size + used > 500000) {
      batches.at(-1)!.next = batches.length;
      batches.push({ rounds: [], next: null, offset: batches.length });
      size = count = 0;
    }
    batches.at(-1)!.rounds.push(row);
    size += used;
    count += n;
  }
  rounds.forEach(append);
  return batches;
}
export function unpack(parts: Batch[]): Analysis {
  const head = parts[0]?.head;
  if (
    !head ||
    parts.some(
      (part, i) =>
        part.offset !== i ||
        (i > 0 && part.head !== undefined) ||
        part.next !== (i === parts.length - 1 ? null : i + 1),
    )
  )
    throw Error("invalid");
  const rounds: Round[] = [];
  for (const part of parts)
    for (const r of part.rounds) {
      const last = rounds.at(-1);
      if (last?.round !== r.round) {
        if (r.casts.some((c) => c.continuation !== undefined))
          throw Error("invalid");
        rounds.push({ ...r, casts: r.casts.slice() });
      } else {
        last.earliest ??= r.earliest;
        last.weaponEvents = last.weaponEvents.concat(r.weaponEvents);
        last.anchor ??= r.anchor;
        last.actions = last.actions.concat(r.actions);
        last.lives = last.lives.concat(r.lives);
        last.events = last.events.concat(r.events);
        last.relations = last.relations.concat(r.relations);
        last.facts = last.facts.concat(r.facts);
        for (const c of r.casts) {
          if (c.continuation === undefined) {
            last.casts.push(c);
            continue;
          }
          const prior = last.casts.at(-1);
          if (
            !prior?.links ||
            !c.links?.length ||
            prior.links.length !== c.continuation ||
            !prior.event?.eventId ||
            prior.event.eventId !== c.event?.eventId ||
            prior.event.index !== c.event.index
          )
            throw Error("invalid");
          last.casts[last.casts.length - 1] = {
            ...prior,
            links: prior.links.concat(c.links),
          };
        }
      }
    }
  return { ...head, rounds };
}

// Both readers reject discontinuities before following a continuation.
export async function readProjection(
  request: { analysis: Query; revision?: string },
  read: (
    offset: number,
    snapshot?: string,
  ) => Promise<
    Batch & { revision?: string; snapshot?: string; final?: boolean }
  >,
  signal: AbortSignal,
) {
  const parts: Batch[] = [];
  let snapshot: string | undefined;
  do {
    signal.throwIfAborted();
    const part = await read(parts.length, snapshot);
    signal.throwIfAborted();
    if (request.revision) {
      if (part.revision !== request.revision) throw Error("stale");
    } else {
      if (
        typeof part.snapshot !== "string" ||
        !/^[0-9a-f]{64}$/.test(part.snapshot) ||
        (snapshot && part.snapshot !== snapshot) ||
        part.revision !== undefined ||
        part.head?.patterns.length ||
        part.head?.total
      )
        throw Error("invalid");
      snapshot = part.snapshot;
    }
    if (
      part.offset !== parts.length ||
      (part.next !== null && part.next !== parts.length + 1) ||
      !Array.isArray(part.rounds) ||
      !parts.length !== !!part.head ||
      (parts.length > 0 && !part.rounds.length)
    )
      throw Error("invalid");
    parts.push(part);
  } while (parts.at(-1)!.next !== null);
  const a = unpack(parts),
    q = request.analysis;
  if (
    !a.rounds.length ||
    !a.sid ||
    !a.mapId ||
    !a.context.team ||
    (q.sid && q.sid !== a.sid) ||
    (q.mapId && q.mapId !== a.mapId) ||
    (q.team && q.team !== a.context.team) ||
    (q.player && !a.roster.some((p) => p.id === q.player)) ||
    a.rounds.some(
      (r, i) =>
        (q.side && r.side !== q.side) ||
        (i > 0 && r.round <= a.rounds[i - 1].round),
    )
  )
    throw Error("invalid");
  return a;
}
