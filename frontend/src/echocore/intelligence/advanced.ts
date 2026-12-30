import { unionRounds, merge, rank, type Input } from "../findings/merge";
import type { Fact } from "../findings/observations";
import { sum } from "../simulation/history";
import {
  ordered,
  roundSimilarity,
  playerSimilarity,
  type Profile,
} from "./similarity";
import { positionScope, type Stamp } from "./weapons";
import { deviceMap, positionSurvey } from "../../heat-plane";

export type Module =
  "tendencies" | "economy" | "insights" | "comparison" | "similar";
export type Request = {
  module: Module;
  sid: string;
  mapId: string;
  team: string;
  player: string;
  side?: string;
  scope?: string;
  round?: number;
  external?: boolean;
};
const key = JSON.stringify;
const game = (r: Input) => key([r.sid, r.mapId]);
const valid = (s?: string) =>
  !!s?.trim() && !/^(unverified|unknown|none)$/i.test(s);
const side = (r: Input) =>
  /^attack(er)?$/i.test(r.side)
    ? "Attack"
    : /^defen(se|der)$/i.test(r.side)
      ? "Defense"
      : "Unknown";
const sort = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const group = <T>(rows: T[], id: (v: T) => string) => {
  const m = new Map<string, T[]>();
  for (const r of rows) {
    const k = id(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k)!.push(r);
  }
  return [...m.values()];
};
export function sample(r: Input, id: string) {
  const i = r.people.findIndex((p) => p.id === id),
    p = r.people[i];
  if (
    !p ||
    p.teamId !== r.team ||
    r.people.filter((v) => v.id === id).length !== 1
  )
    return;
  const book =
    r.weapon?.patch === r.patch &&
    valid(r.patch) &&
    r.weapon.records.length === r.people.length
      ? r.weapon
      : undefined;
  const v = book?.records[i];
  const events =
    book?.events.filter(
      (e) => e.player === id && e.weapon?.toLowerCase() === "operator",
    ) ?? [];
  const held = events.find((e) => e.kind === "Held");
  const lineup = r.lineup?.split("|").sort();
  return {
    r,
    id,
    p,
    v,
    book,
    events,
    held,
    side: side(r),
    lineup:
      lineup?.length === 5 &&
      lineup.every(
        (v) => v.split("=").length === 2 && v.split("=").every(valid),
      ) &&
      new Set(lineup).size === 5
        ? key(lineup)
        : undefined,
  };
}
type Sample = NonNullable<ReturnType<typeof sample>>;
function link(
  x: Sample,
  stamp: Stamp | undefined = x.held ?? x.events[0] ?? x.book?.anchor,
) {
  const { r, id } = x;
  return {
    sid: r.sid,
    mapId: r.mapId,
    team: r.team,
    player: id,
    round: r.round,
    map: r.map,
    date: r.date,
    ...(stamp && {
      index: stamp.index,
      eventId: stamp.eventId,
      tick: stamp.tick,
      seconds: stamp.seconds,
    }),
  };
}
export type Anchor = ReturnType<typeof link>;
const byMap = (x: Sample) => game(x.r);
const held = (x: Sample) => x.v?.held === true;
const known = (x: Sample) => x.v?.held != null;
const ended = (x: Sample) => x.r.won != null;
const wins = (xs: Sample[]) => xs.filter((x) => x.r.won === true).length;
const ratio = (n: number, d: number) => (d ? n / d : null);
const series = (xs: Sample[]) => new Set(xs.map((x) => x.r.sid)).size;
function rate(xs: Sample[]) {
  const d = xs.filter(ended).length;
  return { n: wins(xs), d, excluded: xs.length - d };
}
function summary(xs: Sample[]) {
  const h = xs.filter(held),
    n = xs.filter((x) => x.v?.held === false);
  const count = (field: "first" | "op" | "damage") => {
    const values = xs.flatMap((x) =>
      x.v?.[field] == null ? [] : [Number(x.v[field])],
    );
    return {
      value:
        values.length === xs.length && xs.length
          ? values.reduce((a, b) => a + b, 0)
          : null,
      known: values.length,
    };
  };
  return {
    total: xs.length,
    h: h.length,
    n: n.length,
    unknown: xs.length - h.length - n.length,
    held: rate(h),
    absent: rate(n),
    kills: count("op"),
    first: count("first"),
    damage: count("damage"),
  };
}
function comparison(xs: Sample[], refs: Anchor[]) {
  const groups = group(xs, byMap);
  const s = summary(xs);
  const field = (n: number, d: number, rounds: number, maps: number) => ({
    value: ratio(n, d),
    n,
    d,
    rounds,
    maps,
  });
  const count = (k: "kills" | "first" | "damage") => {
    const supported = groups.filter((g) => summary(g)[k].value != null);
    return field(
      supported.reduce((n, g) => n + summary(g)[k].value!, 0),
      supported.length,
      supported.flat().length,
      supported.length,
    );
  };
  return {
    series: series(xs),
    games: groups.length,
    summary: s,
    values: [
      field(
        100 * s.h,
        s.h + s.n,
        s.h + s.n,
        groups.filter((g) => g.some(known)).length,
      ),
      count("kills"),
      count("first"),
      field(
        100 * s.held.n,
        s.held.d,
        s.held.d,
        groups.filter((g) => g.some((x) => held(x) && ended(x))).length,
      ),
      count("damage"),
    ],
    refs: xs.map((x) => refs.push(link(x)) - 1),
  };
}
export function streaks(rounds: number[]) {
  const runs: { first: number; last: number }[] = [];
  for (const round of rounds) {
    const last = runs.at(-1);
    if (last && round === last.last + 1) last.last = round;
    else runs.push({ first: round, last: round });
  }
  return runs;
}
// Verify the regulation switch against the actual map before assigning MR12.
function regulation(rows: Input[]) {
  const at = (n: number) => rows.find((r) => r.round === n);
  const a = at(12),
    b = at(13);
  return (
    !!a &&
    !!b &&
    side(a) !== "Unknown" &&
    side(b) !== "Unknown" &&
    side(a) !== side(b) &&
    rows.every(
      (r) => r.round > 24 || side(r) === (r.round <= 12 ? side(a) : side(b)),
    )
  );
}
function positions(
  xs: Sample[],
  pool: Sample[],
  refs: Anchor[],
  final: boolean,
) {
  const current = xs[0].r;
  const survey =
    valid(current.patch) &&
    valid(current.map) &&
    positionSurvey(
      deviceMap({
        name: current.map,
        patch: current.patch,
        quality: {
          patchVerified: xs.some(
            (x) => x.book?.observedPatch === current.patch,
          ),
        },
      }),
    );
  if (!survey) return null;
  if (!final) return [];
  const hits = pool.flatMap((x) => {
    const { r, book } = x;
    if (
      !r.clean ||
      !held(x) ||
      !book?.positions ||
      book.observedPatch !== r.patch ||
      !xs.some((y) => compatible(x, y))
    )
      return [];
    return book.positions.flatMap((e) => {
      if (
        e.scope !== positionScope(r) ||
        e.registration !== survey.identity ||
        e.player !== x.id ||
        !valid(e.zone) ||
        !survey.zones.includes(e.zone) ||
        !valid(e.eventId) ||
        !/^\d+$/.test(e.tick) ||
        !Number.isSafeInteger(e.index) ||
        e.index < 0 ||
        e.seconds == null ||
        !Number.isFinite(e.seconds) ||
        e.seconds < 0 ||
        book.observationEnd == null ||
        !(e.seconds < book.observationEnd) ||
        !["Freeze end", "Live play", "Post-plant"].includes(e.phase) ||
        (e.phase === "Freeze end") !== (e.seconds === 0)
      )
        return [];
      return [{ x, e }];
    });
  });
  return group(hits, ({ x, e }) =>
    key([x.side, x.lineup, x.p.agent, e.phase, e.zone]),
  ).flatMap((g) => {
    // One opportunity per round, regardless of the number of exact samples.
    const distinct = group(g, ({ x }) => key([x.r.sid, x.r.mapId, x.r.round]))
      .map((v) => v[0])
      .sort(
        (a, b) =>
          start(a.x.r) - start(b.x.r) ||
          sort(game(a.x.r), game(b.x.r)) ||
          a.x.r.round - b.x.r.round,
      );
    const n = series(distinct.map((v) => v.x));
    if (
      distinct.length < 3 ||
      n < 2 ||
      !distinct.some(({ x }) => game(x.r) === game(current))
    )
      return [];
    const { x, e } = distinct[0];
    return [
      {
        side: x.side,
        agent: x.p.agent,
        phase: e.phase,
        zone: e.zone,
        floor: survey.floor,
        series: n,
        refs: distinct.map(({ x, e }) => refs.push(link(x, e)) - 1),
      },
    ];
  });
}
function tendencies(
  xs: Sample[],
  pool: Sample[],
  format: boolean,
  refs: Anchor[],
  final: boolean,
) {
  const h = xs.filter(held),
    k = xs.filter((x) => x.v?.first),
    w = h.filter((x) => x.v?.first),
    d = h.filter((x) => x.v?.opening === "death");
  const parts = [
    (n: number) => n === 2 || n === 14,
    (n: number) => n <= 6,
    (n: number) => n > 6 && n <= 12,
    (n: number) => n > 12 && n <= 18,
    (n: number) => n > 18 && n <= 24,
    (n: number) => n > 24,
  ];
  return {
    positions: positions(xs, pool, refs, final),
    sides: ["Attack", "Defense"].map((s) =>
      summary(xs.filter((x) => x.side === s)),
    ),
    unknownSide: xs.filter((x) => x.side === "Unknown").length,
    stages: format
      ? parts.map((test) => summary(xs.filter((x) => test(x.r.round))))
      : null,
    kills: xs.some((x) => x.v?.first != null) ? k.length : null,
    deaths: h.some((x) => x.v?.first != null) ? d.length : null,
    other: h.filter((x) => x.v?.opening === "other").length,
    unknown: h.filter((x) => x.v?.first == null && x.v?.opening !== "death")
      .length,
    duels: {
      n: w.length,
      d: w.length + d.length,
      excluded: h.length - w.length - d.length,
    },
    conversion: rate(k),
    recovery: rate(d),
    agents:
      series(pool) > 1
        ? group(
            pool.filter((x) => valid(x.p.agent)),
            (x) => x.p.agent,
          ).map((g) => ({
            name: g[0].p.agent,
            series: series(g),
            ...summary(g),
          }))
        : [],
  };
}
function economy(xs: Sample[]) {
  return {
    summary: summary(xs),
    runs: streaks(xs.filter(held).map((x) => x.r.round)),
    points: xs.map((x) => {
      const { r, v, events, book } = x;
      const team =
        book?.records.length === 5 &&
        new Set(r.people.map((p) => p.id)).size === 5
          ? sum(book.records.map((p) => p.value))
          : null;
      return {
        round: r.round,
        held: v?.held ?? null,
        team,
        value: v?.value ?? null,
        actions: [
          ...new Set(
            events.map((e) => (e.recovered ? "Recovered by pickup" : e.kind)),
          ),
        ],
        retained: !!v?.retained,
      };
    }),
  };
}
function start(r: Input) {
  const first = r.contribution?.start;
  const ms =
    first && /^\d+$/.test(first) ? Number(BigInt(first) / 1000000n) : NaN;
  return Number.isFinite(ms) &&
    Math.abs(ms) <= 8640000000000000 &&
    new Date(ms).toISOString().startsWith(r.date)
    ? ms
    : Date.parse(r.date);
}
const earlier = (r: Input, cut: number) =>
  Number.isFinite(r.contribution?.seriesEnd) &&
  r.contribution!.seriesEnd! < cut &&
  start(r) <= r.contribution!.seriesEnd!;
function compatible(x: Sample, y: Sample) {
  return (
    valid(y.r.map) &&
    x.r.map === y.r.map &&
    valid(y.r.patch) &&
    x.r.patch === y.r.patch &&
    !!y.lineup &&
    x.lineup === y.lineup &&
    valid(y.p.agent) &&
    x.p.agent === y.p.agent &&
    x.side === y.side &&
    x.side !== "Unknown"
  );
}
function history(xs: Sample[], pool: Sample[], scope: string, refs: Anchor[]) {
  const current = comparison(xs, refs);
  const excluded: Record<string, number> = {};
  const selected = scope === "Selected Matches";
  const candidates =
    scope === "Current Map"
      ? []
      : pool.filter((x) => {
          if (selected || xs.some((y) => compatible(x, y))) return true;
          const reason = !xs.some((y) => x.r.map === y.r.map)
            ? "Map"
            : !xs.some((y) => x.side === y.side)
              ? "Side"
              : !xs.some((y) => x.r.patch === y.r.patch)
                ? "Patch"
                : !xs.some((y) => x.lineup === y.lineup)
                  ? "Lineup"
                  : "Agent or incomplete identity";
          excluded[reason] = (excluded[reason] ?? 0) + 1;
          return false;
        });
  const groups = group(candidates, (x) =>
    key([
      x.r.map,
      x.r.patch,
      x.lineup,
      x.p.agent,
      !x.lineup || !valid(x.p.agent) || !valid(x.r.patch) || !valid(x.r.map)
        ? game(x.r)
        : null,
    ]),
  );
  return {
    current,
    excluded,
    groups: groups.map((g) => {
      const x = g[0];
      return {
        label: [
          x.r.map,
          x.r.patch,
          x.p.agent,
          x.r.people.map((p) => p.name + " (" + p.agent + ")").join(", "),
        ].join(" · "),
        compatible: g.every((v) => xs.some((y) => compatible(v, y))),
        ...comparison(g, refs),
      };
    }),
  };
}

function horizon(x: Sample) {
  const end = x.book?.observationEnd;
  return end != null && Number.isFinite(end) && end >= 0
    ? Math.min(30, end)
    : null;
}
function timing(x: Sample) {
  const t = x.held?.seconds;
  const cutoff = horizon(x);
  return cutoff != null && t != null && Number.isFinite(t) && t <= cutoff
    ? t
    : null;
}
function profile(rows: Sample[]): Profile {
  const h = rows.filter(held);
  const share = (xs: Sample[]) =>
    ratio(xs.filter(held).length, xs.filter(known).length);
  const times = h
    .map(timing)
    .filter((v): v is number => v != null)
    .sort((a, b) => a - b);
  const agents = rows.every((x) => valid(x.p.agent))
    ? Object.fromEntries(
        group(rows, (x) => x.p.agent).map((g) => [
          g[0].p.agent,
          g.length / rows.length,
        ]),
      )
    : null;
  return {
    share: share(rows),
    attack: share(rows.filter((x) => x.side === "Attack")),
    defense: share(rows.filter((x) => x.side === "Defense")),
    agents,
    median:
      times.length && times.length === h.length
        ? (times[Math.floor(times.length / 2)] +
            times[Math.floor((times.length - 1) / 2)]) /
          2
        : null,
  };
}
export function retrieve(
  rows: Input[],
  origin: Sample,
  external: boolean,
  refs: Anchor[],
  validatedPlayer = false,
) {
  const games = new Map(
    group(rows, (r) => key([r.sid, r.mapId, r.team])).map((g) => [
      key([g[0].sid, g[0].mapId, g[0].team]),
      g,
    ]),
  );
  const members = (r: Input) => games.get(key([r.sid, r.mapId, r.team]))!;
  const starts = new Map<string, number>();
  for (const r of rows)
    starts.set(r.sid, Math.min(starts.get(r.sid) ?? Infinity, start(r)));
  const begin = (r: Input) => starts.get(r.sid)!;
  function features(x: Sample) {
    const prior = members(x.r).filter((v) => v.round < x.r.round);
    return {
      agent: valid(x.p.agent) ? x.p.agent : undefined,
      ot: x.r.round > 24,
      value: x.v?.value ?? null,
      margin:
        prior.length === x.r.round - 1 && prior.every((v) => v.won != null)
          ? prior.reduce((n, r) => n + (r.won ? 1 : -1), 0)
          : null,
      time: timing(x),
    };
  }
  const cutoff = begin(origin.r),
    a = features(origin);
  const eligible = (x: Sample) =>
    held(x) &&
    !!x.held &&
    valid(x.id) &&
    valid(x.p.name) &&
    valid(x.r.team) &&
    valid(x.r.map) &&
    valid(x.r.patch) &&
    x.side !== "Unknown" &&
    horizon(x) != null &&
    regulation(members(x.r)) &&
    (timing(x) != null || x.held.seconds == null);
  const empty = { same: [], other: [], blocked: false };
  if (!eligible(origin) || !Number.isFinite(cutoff))
    return {
      ...empty,
      reason: "Insufficient comparable features or pre-cutoff custody.",
    };
  let blocked = false;
  const candidates = rows.flatMap((r) => {
    const cross = r.team !== origin.r.team;
    if (
      (cross && !external) ||
      r.sid === origin.r.sid ||
      !earlier(r, cutoff) ||
      r.map !== origin.r.map ||
      r.patch !== origin.r.patch ||
      side(r) !== origin.side ||
      r.round > 24 !== a.ot
    )
      return [];
    return r.people.flatMap((p) => {
      if (!cross && p.id !== origin.id) return [];
      const x = sample(r, p.id);
      if (!x || !eligible(x)) return [];
      const common = Math.min(horizon(origin)!, horizon(x)!);
      if (
        (origin.held!.seconds ?? -Infinity) > common ||
        (x.held!.seconds ?? -Infinity) > common
      )
        return [];
      let holder = 1;
      if (cross) {
        // A grant never qualifies a model. No external evaluation is registered in production.
        if (!validatedPlayer) {
          blocked = true;
          return [];
        }
        const cut = begin(r);
        const prior = (y: Sample) =>
          rows.flatMap((v) => {
            if (
              v.team !== y.r.team ||
              v.map !== r.map ||
              v.patch !== r.patch ||
              v.sid === r.sid ||
              !earlier(v, cut)
            )
              return [];
            const s = sample(v, y.id);
            return s ? [s] : [];
          });
        const left = prior(origin),
          right = prior(x);
        if (!left.some(held) || !right.some(held)) return [];
        const match = playerSimilarity(profile(left), profile(right));
        if (match.coverage < 70 || !match.score) return [];
        holder = match.score / 100;
      }
      const score = roundSimilarity(a, features(x), holder);
      return score
        ? [
            {
              ...score,
              common,
              start: begin(r),
              sid: r.sid,
              mapId: r.mapId,
              round: r.round,
              player: p.id,
              cross,
              x,
            },
          ]
        : [];
    });
  });
  function tier(other: boolean) {
    return ordered(candidates.filter((c) => c.cross === other)).map(
      ({ x, score, coverage, common }) => ({
        common,
        ref: refs.push(link(x)) - 1,
        score,
        coverage,
        side: x.side,
        match: x.r.name + " vs " + (x.book?.opponent || "Unknown opponent"),
        name: x.p.name,
        kills: x.v?.op ?? null,
        won: x.r.won,
      }),
    );
  }
  return { same: tier(false), other: tier(true), blocked, reason: "" };
}
async function insights(
  xs: Sample[],
  active: string,
  refs: Anchor[],
  final: boolean,
) {
  const observations = xs.map((x) => {
    const { r, v, events, id } = x;
    const facts: Fact[] = [],
      eligible: string[] = [],
      tested: string[] = [];
    function add(
      predicate: string,
      phrase: string,
      eligibleRound: boolean,
      e?: Stamp,
    ) {
      tested.push(predicate);
      if (eligibleRound) eligible.push(predicate);
      if (e)
        facts.push({
          family: "operator",
          subject: id,
          predicate,
          phrase: x.p.name + " " + phrase,
          phase: "",
          direct: ["operator"],
          contextual: [],
          index: e.index,
          eventId: e.eventId,
          tick: e.tick,
          ordinal: e.index,
          related: [],
          pool: predicate,
        });
    }
    const kill = events.find((e) => e.kind === "Kill");
    add("held", "held the Operator", known(x), x.held);
    add("kill", "recorded an Operator kill", v?.op != null, kill);
    add(
      "first",
      "secured Operator First Blood",
      v?.first != null,
      v?.first ? kill : undefined,
    );
    add(
      "damage",
      "dealt Operator damage",
      v?.damage != null,
      events.find((e) => e.kind === "Damage" && !!e.amount),
    );
    add(
      "death",
      "died first in a holder round",
      held(x) && v?.first != null,
      held(x) && v?.opening === "death"
        ? x.book?.events.find(
            (e) =>
              e.kind === "Death" &&
              e.player === id &&
              (v.deaths === 1 || e.eventId === v.openingDeathId),
          )
        : undefined,
    );
    add(
      "won",
      "held the Operator in a team win",
      held(x) && ended(x),
      r.won ? x.held : undefined,
    );
    add(
      "purchase",
      "bought an Operator",
      false,
      events.find((e) => e.kind === "Purchase"),
    );
    add(
      "recovery",
      "recovered a dropped Operator",
      false,
      events.find((e) => e.recovered),
    );
    return {
      ...r,
      contribution: {
        facts,
        eligible,
        tested,
        start: r.contribution?.start ?? x.book?.anchor?.tick ?? "0",
      },
    };
  });
  const ranked = rank(await merge(observations), "operator");
  const lookup = new Map(
    xs.map((x) => [key([x.r.sid, x.r.mapId, x.r.round]), x]),
  );
  return ranked.flatMap((item) => {
    const examples = item.examples.map((e) => ({
      e,
      x: lookup.get(key([e.sid, e.mapId, e.round]))!,
    }));
    const current = examples.filter((v) => game(v.x.r) === active);
    if (!current.length || item.reason) return [];
    const x = current[0].x;
    const sampleSize = xs.filter(
      (v) => game(v.r) === active && x.side === v.side && known(v),
    ).length;
    const counter =
      final &&
      sampleSize > 0 &&
      item.recurring &&
      item.predicate === "held" &&
      x.side === "Defense" &&
      !!x.lineup;
    const anchors = examples.map(
      ({ e, x }) => refs.push(link(x, { ...e })) - 1,
    );
    return [
      {
        id: item.id,
        phrase: observations
          .find(
            (r) =>
              r.sid === x.r.sid &&
              r.mapId === x.r.mapId &&
              r.round === x.r.round,
          )!
          .contribution.facts.find((f) => f.predicate === item.predicate)!
          .phrase,
        side: x.side,
        score: final ? item.result.display : null,
        series: series(examples.map((v) => v.x)),
        anchors,
        active: anchors.filter((_, i) => game(examples[i].x.r) === active),
        sampleSize,
        known: item.opportunities?.size ?? null,
        tested: xs.filter((v) => x.side === v.side).length,
        counter,
      },
    ];
  });
}
export async function advanced(input: Input[], q: Request, final: boolean) {
  const refs: Anchor[] = [];
  const active = key([q.sid, q.mapId]);
  const seen = new Map<string, Input>();
  for (const r of input) {
    const k = key([r.sid, r.mapId, r.team, r.round]),
      old = seen.get(k);
    if (
      old &&
      old !== r &&
      key([
        r.weapon,
        r.people.map((p) => [p.id, p.teamId, p.agent]),
        r.won,
        r.side,
        r.patch,
        r.map,
        r.lineup,
        r.date,
        r.contribution?.seriesEnd,
      ]) !==
        key([
          old.weapon,
          old.people.map((p) => [p.id, p.teamId, p.agent]),
          old.won,
          old.side,
          old.patch,
          old.map,
          old.lineup,
          old.date,
          old.contribution?.seriesEnd,
        ])
    )
      throw Error("stale");
    seen.set(k, r);
  }
  const rows = unionRounds(input)
    .filter(
      (r) =>
        r.round > 0 &&
        Number.isSafeInteger(r.round) &&
        valid(r.sid) &&
        valid(r.mapId),
    )
    .sort(
      (a, b) =>
        sort(a.date, b.date) ||
        sort(game(a), game(b)) ||
        a.round - b.round ||
        sort(a.team, b.team),
    );
  const team = rows.filter((r) => r.team === q.team);
  const match = team.filter((r) => game(r) === active);
  const selected = (r: Input) =>
    ((!q.side || q.side === r.side) && sample(r, q.player)) || undefined;
  if (
    q.module === "comparison" &&
    q.scope != null &&
    !["Current Map", "Selected Matches", "Historical"].includes(q.scope)
  )
    throw Error("invalid");
  const xs = match.flatMap((r) => selected(r) ?? []);
  if (!xs.length || !valid(q.player) || !valid(q.team)) throw Error("invalid");
  const cut = Math.min(...rows.filter((r) => r.sid === q.sid).map(start));
  const exclusions = { order: 0, identity: 0, side: 0, self: 0 };
  const prior = team.flatMap((r) => {
    if (r.sid === q.sid) {
      if (game(r) !== active) exclusions.self++;
      return [];
    }
    if (!earlier(r, cut)) {
      exclusions.order++;
      return [];
    }
    if (q.side && r.side !== q.side) {
      exclusions.side++;
      return [];
    }
    const x = selected(r);
    if (!x) {
      exclusions.identity++;
      return [];
    }
    return [x];
  });
  const strict = prior.filter((x) => xs.some((y) => compatible(x, y)));
  const result = { refs, final, exclusions };
  switch (q.module) {
    case "tendencies":
      return {
        ...result,
        kind: q.module,
        data: tendencies(
          xs,
          [
            ...xs,
            ...prior.filter(
              (x) =>
                x.r.map === xs[0].r.map &&
                x.r.patch === xs[0].r.patch &&
                valid(x.r.patch),
            ),
          ],
          regulation(match),
          refs,
          final,
        ),
      };
    case "economy":
      return { ...result, kind: q.module, data: economy(xs) };
    case "comparison":
      return {
        ...result,
        kind: q.module,
        data: history(xs, prior, q.scope ?? "Current Map", refs),
      };
    case "insights":
      return {
        ...result,
        kind: q.module,
        data: await insights([...xs, ...strict], active, refs, final),
      };
    case "similar": {
      const origin =
        q.round == null ? xs.find(held) : xs.find((x) => x.r.round === q.round);
      return {
        ...result,
        kind: q.module,
        data:
          origin && held(origin)
            ? retrieve(rows, origin, q.external === true, refs)
            : null,
      };
    }
    default:
      throw Error("invalid");
  }
}
export type Result = Awaited<ReturnType<typeof advanced>>;
