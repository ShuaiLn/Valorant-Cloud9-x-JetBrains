import { wilson } from "./buy";
import { norm } from "./device-scope";
import { compare, contrastKey, supported } from "./matching";
import { combos, type TeamRound as R } from "./observed";
type Bool = boolean | null;
export type Filter = {
  team: string;
  n: number;
  from: string;
  to: string;
  exact: string;
  map: string;
  side: string;
  patch: string;
  agent: string;
  player: string;
  opponent: string;
  lineup: string;
};
export const defaults: Filter = {
  team: "",
  n: 5,
  from: "",
  to: "",
  exact: "",
  map: "",
  side: "",
  patch: "",
  agent: "",
  player: "",
  opponent: "",
  lineup: "",
};
function group<T>(rows: T[], key: (v: T) => string) {
  const out = new Map<string, T[]>();
  for (const r of rows) {
    const k = key(r);
    if (!out.has(k)) out.set(k, []);
    out.get(k)!.push(r);
  }
  return [...out.values()];
}
const uniq = (a: string[]) => [...new Set(a)];
const count = (rows: R[]) => new Set(rows.map((r) => r.sid)).size;
const link = (r: R, index = 0) => ({
  sid: r.sid,
  mapId: r.mapId,
  round: r.round,
  index,
});
const sum = (a: number[]) => a.reduce((n, v) => n + v, 0);
export function rate(a: Bool[]) {
  const w = a.filter((x) => x === true).length,
    n = a.filter((x) => typeof x === "boolean").length;
  return {
    w,
    n,
    excluded: a.length - n,
    value: n ? w / n : null,
    text: wilson(w, n),
  };
}
export function cohort(rows: R[], q: Filter) {
  const all = rows.filter(
    (r) =>
      r.team === q.team &&
      (!q.from || r.date >= q.from) &&
      (!q.to || r.date <= q.to) &&
      (!q.exact || r.sid === q.exact) &&
      (!q.map || r.map === q.map) &&
      (!q.side || r.side === q.side) &&
      (!q.patch || r.patch === q.patch) &&
      (!q.opponent || r.opponent === q.opponent) &&
      (!q.lineup || r.lineup === q.lineup) &&
      ((!q.player && !q.agent) ||
        r.people.some(
          (p) =>
            (!q.player || p.id === q.player) &&
            (!q.agent || p.agent === q.agent),
        )),
  );
  const unique = group(all, (r) =>
    JSON.stringify([r.sid, r.mapId, r.round]),
  ).map((g) => g[0]);
  const ordered = unique.sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      b.sid.localeCompare(a.sid) ||
      a.mapId.localeCompare(b.mapId) ||
      a.round - b.round,
  );
  const ids = uniq(ordered.map((r) => r.sid)),
    recent = ids.slice(0, q.n),
    previous = ids.slice(q.n, 2 * q.n);
  return {
    current: ordered.filter((r) => recent.includes(r.sid)),
    previous: ordered.filter((r) => previous.includes(r.sid)),
    total: ids.length,
  };
}
function quantile(v: number[], q: number) {
  if (!v.length) return null;
  const a = v.slice().sort((a, b) => a - b),
    i = (a.length - 1) * q;
  return a[Math.floor(i)] + (a[Math.ceil(i)] - a[Math.floor(i)]) * (i % 1);
}
export function utility(rows: R[]) {
  const casts = rows.flatMap((r) => r.casts.map((c) => ({ c, r })));
  const unique = group(casts, (v) =>
    [v.r.sid, v.r.mapId, v.r.round, v.c.index].join("/"),
  ).map((g) => g[0]);
  const by = group(unique, ({ c, r }) =>
    JSON.stringify([
      r.map,
      r.patch,
      r.side,
      c.phase,
      c.player,
      r.people.find((p) => p.id === c.player)?.agent,
      c.ability,
      r.lineup,
      r.against,
    ]),
  );
  const opportunities = rows.flatMap((r) =>
    [
      ...(r.controls ?? []).filter((d) => !d.exposed),
      ...r.casts.flatMap((c) =>
        c.decision?.exposed &&
        c.priorReady &&
        c.decision.agent === r.people.find((p) => p.id === c.player)?.agent &&
        c.decision.ability === c.ability
          ? [c.decision]
          : [],
      ),
    ].filter(
      (d) =>
        supported(d) &&
        d.round === r.mapId + "/" + r.round &&
        d.composition === JSON.stringify(r.against) &&
        d.team === r.team &&
        d.series === r.sid &&
        d.map === r.map &&
        d.patch === r.patch &&
        d.roster === r.lineup &&
        d.side === r.side,
    ),
  );
  const strata = group(opportunities, contrastKey).map((g) => ({
    label: [g[0].agent, g[0].ability, g[0].map, g[0].patch, g[0].side].join(
      " · ",
    ),
    result: compare(g),
  }));
  // Never pool distinct patch/agent contrasts to clear a minimum.
  const strict = strata.length === 1 ? strata[0].result : compare([]);
  const descriptive = group(unique, ({ r, c }) =>
    JSON.stringify([
      r.team,
      r.lineup,
      r.map,
      r.patch,
      r.side,
      c.ability,
      r.people.find((p) => p.id === c.player)?.agent,
    ]),
  );
  return {
    descriptiveGroups: descriptive.length,
    repeatedGroups: descriptive.filter((g) => count(g.map((v) => v.r)) >= 5)
      .length,
    series: count(rows),
    priorReady: unique.filter(({ c }) => c.priorReady).length,
    missingContext: unique.filter(
      ({ c }) => !c.decision || !supported(c.decision),
    ).length,
    strata,
    casts: unique.length,
    rounds: rows.filter((r) => r.casts.length).length,
    combos: [2, 3, 5].map((g) =>
      sum(rows.map((r) => combos(r.casts, g).length)),
    ),
    strict,
    abilities: by
      .map((a) => {
        const { c, r } = a[0],
          p = r.people.find((v) => v.id === c.player)!;
        const times = a.flatMap((v) =>
          v.c.ms === null ? [] : [v.c.ms / 1000],
        );
        const distinct = [...new Set(a.map((v) => v.r))];
        return {
          ability: c.ability,
          name: p.name,
          agent: p.agent,
          phase: c.phase,
          patch: r.patch,
          side: r.side,
          map: r.map,
          series: count(distinct),
          opposing: r.against,
          castRounds: distinct.length,
          casts: a.length,
          times: [0.25, 0.5, 0.75].map((q) => quantile(times, q)),
          timed: times.length,
          windows: [0, 1, 2].map((i) => rate(a.map((v) => v.c.windows[i]))),
          competing: a.filter((v) => v.c.competing).length,
          castWins: rate(a.map((v) => v.r.won)),
          roundWins: rate(distinct.map((v) => v.won)),
          example: link(r, c.index),
        };
      })
      .sort((a, b) => b.casts - a.casts),
  };
}
export function patterns(rows: R[]) {
  type Occ = {
    r: R;
    kind: string;
    index: number;
    context: string;
    phase: string;
  };
  const occurrences: Occ[] = [];
  for (const r of rows) {
    if (
      !r.clean ||
      !r.patch ||
      !r.side ||
      r.side === "Unknown" ||
      r.people.length !== 5
    )
      continue;
    const context = JSON.stringify([
      "sequences-1",
      r.team,
      r.map,
      r.patch,
      r.side,
      r.lineup,
    ]);
    const emit = (kind: string, phase: string, index: number) =>
      occurrences.push({ r, kind, index, phase, context });
    const used = new Map<string, number>();
    for (let i = 0; i < r.casts.length; i++) {
      for (let n = 2; n <= 5 && i + n <= r.casts.length; n++) {
        const run = r.casts.slice(i, i + n),
          first = run[0];
        if (
          run.some(
            (c, j) =>
              c.ability === "Unknown" ||
              c.phase === "Unknown" ||
              c.segment !== first.segment ||
              c.phase !== first.phase ||
              c.ms === null ||
              (j > 0 && c.ms <= run[j - 1].ms!),
          )
        )
          break;
        const key = run
          .map(
            (c) =>
              r.people.find((p) => p.id === c.player)?.agent +
              " · " +
              c.ability,
          )
          .join(" → ");
        if ((used.get(key) ?? -1) >= i) continue;
        used.set(key, i + n - 1);
        emit(key, first.phase, first.index);
      }
    }
    const linked = new Set<number>();
    for (const a of r.responses) {
      if (a.next === undefined || linked.has(a.next)) continue;
      linked.add(a.next);
      emit(a.trigger + " → " + a.label + " within 10 s", a.phase, a.index);
    }
    for (const a of r.actions)
      if (a.phase !== "Unknown") emit("Spike · " + a.label, a.phase, a.index);
    for (const p of r.people)
      if (p.held) emit("Operator observed · " + p.agent, "Round", p.opIndex!);
  }
  return group(occurrences, (o) => JSON.stringify([o.context, o.kind, o.phase]))
    .map((g) => {
      const { r, kind, phase, index } = g[0];
      const covered = rows.filter(
        (v) =>
          v.clean &&
          v.map === r.map &&
          v.patch === r.patch &&
          v.side === r.side &&
          v.lineup === r.lineup &&
          v.team === r.team,
      );
      const unique = [...new Set(g.map((o) => o.r))],
        series = count(unique);
      const against = covered.find((v) => !unique.includes(v)),
        loss = g.find((o) => o.r.won === false);
      return {
        kind,
        phase,
        map: r.map,
        patch: r.patch,
        side: r.side,
        series,
        total: g.length,
        omitted: rows.length - covered.length,
        share: rate(covered.map((v) => unique.includes(v))),
        rounds: unique.length,
        eligible: covered.length,
        recurring: g.length >= 3 && series >= 2,
        wins: rate(unique.map((v) => v.won)),
        example: link(r, index),
        loss: loss && link(loss.r, loss.index),
        other: against && link(against),
      };
    })
    .sort(
      (a, b) =>
        Number(b.recurring) - Number(a.recurring) ||
        b.series - a.series ||
        b.total - a.total ||
        a.kind.localeCompare(b.kind),
    );
}
export function percentile(value: number | null, peers: Map<string, number>) {
  const v = [...peers.values()].filter(Number.isFinite);
  if (value === null || !Number.isFinite(value) || v.length < 30) return null;
  return (
    (100 *
      (v.filter((n) => n < value).length +
        0.5 * v.filter((n) => n === value).length)) /
    v.length
  );
}
export function player(rows: R[], id: string) {
  const lives = rows.flatMap((r) =>
    r.people.filter((p) => p.id === id).map((p) => ({ p, r })),
  );
  const first = lives[0].p;
  const total = (
    key:
      | "kills"
      | "deaths"
      | "assists"
      | "damage"
      | "opKills"
      | "opDamage"
      | "uses"
      | "held",
  ) => sum(lives.map((v) => v.p[key]));
  const possession = lives.filter((v) => v.p.held),
    uses = lives.filter((v) => v.p.uses);
  const sample = possession[0] ?? uses[0];
  const eligible = lives.filter((v) => v.r.clean);
  const k = total("kills"),
    d = total("deaths");
  const trend = group(lives, (v) => v.r.sid + "/" + v.r.mapId).map((g) => ({
    date: g[0].r.date,
    map: g[0].r.map,
    agent: g[0].p.agent,
    patch: g[0].r.patch,
    kills: sum(g.map((v) => v.p.kills)),
    deaths: sum(g.map((v) => v.p.deaths)),
    n: g.length,
    wins: rate(g.map((v) => v.r.won)),
    example: link(g[0].r),
  }));
  const scores = trend.map((t) => t.kills / t.n),
    mean = sum(scores) / scores.length;
  const consistency =
    trend.length < 2
      ? null
      : Math.sqrt(sum(scores.map((x) => (x - mean) ** 2)) / scores.length);
  return {
    id,
    name: first.name,
    agents: uniq(lives.map((v) => v.p.agent)),
    n: lives.length,
    series: count(lives.map((v) => v.r)),
    k,
    d,
    assists: total("assists"),
    kd: d ? k / d : null,
    damage: lives.some((v) => v.p.damageRecorded) ? total("damage") : null,
    damageMissing: sum(lives.map((v) => v.p.damageMissing)),
    preferences: group(trend, (t) => t.agent).map((g) => ({
      agent: g[0].agent,
      share: rate(trend.map((t) => t.agent === g[0].agent)),
    })),
    consistency,
    trend,
    example: link(lives[0].r, lives[0].p.first),
    axes: [
      rate(eligible.map((v) => v.p.kills > 0)),
      rate(lives.map((v) => v.p.opening)),
      rate(lives.map((v) => v.p.survival)),
      rate(eligible.map((v) => v.p.assists > 0)),
      rate(eligible.map((v) => v.r.casts.some((c) => c.player === id))),
      rate(lives.map((v) => v.p.clutch)),
    ],
    openingWins: rate(
      lives.filter((v) => v.p.opening).map((v) => v.p.openingWon),
    ),
    held: total("held"),
    opRounds: possession.length,
    uses: total("uses"),
    opKills: total("opKills"),
    opDamage: total("opDamage"),
    heldWins: rate(possession.map((v) => v.r.won)),
    useWins: rate(uses.map((v) => v.r.won)),
    heldSurvival: rate(possession.map((v) => v.p.survival)),
    opExample: sample && link(sample.r, sample.p.opIndex ?? 0),
  };
}
// Unit identities include the ordered roles even for a mirror match.
function lineupIdentity(r: R) {
  return JSON.stringify([
    norm(r.map),
    r.patch,
    r.team,
    r.opponent,
    norm(r.side),
    r.people.map((p) => p.id).sort(),
    r.people.map((p) => p.agent).sort(),
    [...r.against].sort(),
  ]);
}
export function completePair(r: R) {
  const known = (s: string) => Boolean(s?.trim()) && !/^unknown$/i.test(s);
  return (
    [r.team, r.opponent, r.map, r.patch, r.side].every(known) &&
    r.team !== r.opponent &&
    r.people.length === 5 &&
    new Set(r.people.map((p) => p.id)).size === 5 &&
    r.people.every((p) => known(p.id) && known(p.agent)) &&
    r.against.length === 5 &&
    r.against.every(known)
  );
}
export function composition(rows: R[], side?: string) {
  const maps = group(rows, (r) => JSON.stringify([r.sid, r.mapId, r.team]));
  const valid = maps.filter(
    (g) =>
      g[0].patch &&
      g.every(
        (v) =>
          v.lineup === g[0].lineup &&
          v.people.length === 5 &&
          v.against.length === 5 &&
          v.people.every((p) => p.agent) &&
          v.against.every(Boolean) &&
          new Set(v.people.map((p) => p.agent)).size === 5 &&
          new Set(v.against).size === 5,
      ),
  );
  const units = group(
    rows.filter((r) => !side || r.side === side),
    (r) => JSON.stringify([r.sid, r.mapId, r.team, r.round]),
  );
  const distinct = units.map((g) => {
    const r = g[0];
    const conflict = g.some((v) => lineupIdentity(v) !== lineupIdentity(r));
    const outcomes = new Set(g.map((v) => v.won).filter((v) => v != null));
    return {
      row: { ...r, won: outcomes.size === 1 ? [...outcomes][0] : null },
      partial: conflict || !completePair(r),
    };
  });
  const comps = group(
    distinct.filter((v) => !v.partial).map((v) => v.row),
    lineupIdentity,
  ).sort((a, b) => lineupIdentity(a[0]).localeCompare(lineupIdentity(b[0])));
  return {
    partial: group(
      distinct.filter((v) => v.partial).map((v) => v.row),
      lineupIdentity,
    ).map((g) => ({
      agents: g[0].people.map((p) => p.agent).sort(),
      vs: [...g[0].against].sort(),
      side: g[0].side,
      rounds: g.length,
      example: link(g[0]),
    })),
    excluded: maps.length - valid.length,
    eligible: valid.length,
    groups: comps.map((g) => {
      const r = g[0],
        agents = r.people.map((p) => p.agent).sort(),
        mirror =
          JSON.stringify(agents) === JSON.stringify([...r.against].sort());
      return {
        agents,
        vs: [...r.against].sort(),
        side: r.side,
        team: r.team,
        opponent: r.opponent,
        mirror,
        map: r.map,
        patch: r.patch,
        players: r.people.map((p) => p.name + " · " + p.agent),
        n: new Set(g.map((v) => JSON.stringify([v.sid, v.mapId]))).size,
        wins: rate(g.map((v) => v.won)),
        example: link(r),
        other: valid
          .filter(
            (m) =>
              m[0].map === r.map &&
              m[0].patch === r.patch &&
              m[0].people
                .map((p) => p.id)
                .sort()
                .join(",") ===
                r.people
                  .map((p) => p.id)
                  .sort()
                  .join(",") &&
              m[0].lineup !== r.lineup,
          )
          .slice(0, 3)
          .map((m) => ({
            agents: m[0].people.map((p) => p.agent),
            example: link(m[0]),
          })),
      };
    }),
    picks: uniq(valid.flatMap((g) => g[0].people.map((p) => p.agent))).map(
      (agent) => {
        const examples = valid.filter((g) =>
          g[0].people.some((p) => p.agent === agent),
        );
        return {
          agent,
          pick: rate(
            valid.map((g) => g[0].people.some((p) => p.agent === agent)),
          ),
          nonMirror: rate(
            examples
              .filter((g) => !g[0].against.includes(agent))
              .flatMap((g) => g.map((r) => r.won)),
          ),
          players: uniq(
            examples.flatMap((g) =>
              g[0].people.filter((p) => p.agent === agent).map((p) => p.name),
            ),
          ),
        };
      },
    ),
  };
}

const mean = (v: number[]) => sum(v) / v.length;
export function finding(current: R[], prior: R[], metric: (r: R) => Bool) {
  const a = rate(current.map(metric)),
    b = rate(prior.map(metric));
  const groups = (rows: R[]) =>
    group(rows, (r) => r.sid)
      .map((g) => g.map(metric).filter((x): x is boolean => x !== null))
      .filter((g) => g.length);
  const left = groups(current),
    right = groups(prior);
  const ids = new Set(prior.map((r) => r.sid));
  const context = (r: R) => JSON.stringify([r.map, r.patch, r.lineup, r.side]);
  const domain = new Set([...current, ...prior].map(context));
  const eligible =
    a.n >= 20 &&
    b.n >= 20 &&
    left.length >= 5 &&
    right.length >= 5 &&
    a.n >= 0.8 * current.length &&
    b.n >= 0.8 * prior.length &&
    !current.some((r) => ids.has(r.sid)) &&
    domain.size === 1 &&
    current.every((r) => r.patch && r.side !== "Unknown");
  const positive = (a.value ?? 0) >= (b.value ?? 0);
  const support = current.find((r) => metric(r) === positive),
    against = current.find((r) => metric(r) === !positive);
  const base = {
    a,
    b,
    support: support && link(support),
    against: against && link(against),
    left: left.length,
    right: right.length,
  };
  if (!eligible)
    return {
      ...base,
      label: "Insufficient comparable evidence",
      effect: null,
      interval: null,
    };
  let seed = 505;
  const sample = (g: boolean[][]) =>
    mean(
      g
        .flatMap(
          () =>
            g[
              Math.floor(
                ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) /
                  2 ** 32) *
                  g.length,
              )
            ],
        )
        .map(Number),
    );
  const effects = Array.from(
    { length: 1000 },
    () => sample(left) - sample(right),
  ).sort((x, y) => x - y);
  const lower = effects[24],
    upper = effects[974];
  return {
    ...base,
    effect: a.value! - b.value!,
    interval: [lower, upper],
    label:
      lower > 0
        ? "Observed strength"
        : upper < 0
          ? "Observed weakness"
          : "Mixed",
  };
}
export function style(rows: R[]) {
  const sides = group(rows, (r) => r.side).map((g) => ({
    side: g[0].side,
    wins: rate(g.map((r) => r.won)),
  }));
  const first = rows.flatMap((r) =>
    r.casts[0]?.ms != null ? [r.casts[0].ms / 1000] : [],
  );
  const repertoire = ["No observed cast", "Single cast", "Multiple casts"];
  const bins = repertoire.map(
    (_, i) =>
      rows.filter((r) => Math.min(2, r.casts.length) === i && r.clean).length,
  );
  const n = sum(bins),
    p = bins.filter(Boolean).map((v) => v / n);
  return {
    n: rows.length,
    series: count(rows),
    dates: uniq(rows.map((r) => r.date)),
    patches: uniq(rows.map((r) => r.patch)),
    lineups: uniq(rows.map((r) => r.lineup)).length,
    maps: uniq(rows.map((r) => r.map)),
    byMap: group(rows, (r) => JSON.stringify([r.map, r.patch])).map((g) => ({
      map: g[0].map,
      patch: g[0].patch,
      wins: rate(g.map((r) => r.won)),
      series: count(g),
    })),
    operator: rate(
      rows.filter((r) => r.people.some((p) => p.held)).map((r) => r.won),
    ),
    sides,
    wins: rate(rows.map((r) => r.won)),
    advantage: rate(rows.map((r) => r.advantage)),
    first: quantile(first, 0.5),
    timed: first.length,
    clutch: rate(
      rows.flatMap((r) =>
        r.people.map((p) => p.clutch).filter((x) => x !== null),
      ),
    ),
    opening: rate(
      rows.map((r) =>
        r.people.every((p) => p.opening === null)
          ? null
          : r.people.some((p) => p.openingWon),
      ),
    ),
    utility: rate(rows.map((r) => (r.clean ? r.casts.length > 0 : null))),
    bins,
    topShare: n ? Math.max(...p) : null,
    diversity: n ? -sum(p.map((v) => v * Math.log(v))) / Math.log(3) : null,
  };
}
function findings(rows: R[], previous: R[]) {
  const metrics: [string, (r: R) => Bool][] = [
    ["Round result", (r) => r.won],
    [
      "Opening",
      (r) =>
        r.people.every((p) => p.opening === null)
          ? null
          : r.people.some((p) => p.openingWon),
    ],
    ["Advantage conversion", (r) => r.advantage],
    ["When a cast was observed · wins", (r) => (r.casts.length ? r.won : null)],
    [
      "With observed Operator possession · wins",
      (r) => (r.people.some((p) => p.held) ? r.won : null),
    ],
    [
      "With an assist recorded · wins",
      (r) => (r.people.some((p) => p.assists) ? r.won : null),
    ],
    [
      "After conceding opening · wins",
      (r) => (r.people.some((p) => p.opening && !p.openingWon) ? r.won : null),
    ],
    [
      "Clutch conversion",
      (r) => r.people.find((p) => p.clutch !== null)?.clutch ?? null,
    ],
  ];
  const team = metrics.map(([metric, f]) => ({
    metric,
    ...finding(rows, previous, f),
  }));
  const players = uniq(rows.flatMap((r) => r.people.map((p) => p.id))).flatMap(
    (id) => {
      const p = (r: R) => r.people.find((v) => v.id === id);
      const tests: [string, (r: R) => Bool][] = [
        ["Survival", (r) => p(r)?.survival ?? null],
        ["Opening won", (r) => (p(r)?.opening ? p(r)!.openingWon : null)],
        [
          "Round with an assist",
          (r) => (p(r) && r.clean ? p(r)!.assists > 0 : null),
        ],
        ["Clutch", (r) => p(r)?.clutch ?? null],
        [
          "Round with elimination",
          (r) => (r.clean && p(r) ? p(r)!.kills > 0 : null),
        ],
        [
          "After recorded cast · wins",
          (r) => (r.casts.some((c) => c.player === id) ? r.won : null),
        ],
        [
          "With observed Operator possession · wins",
          (r) => (p(r)?.held ? r.won : null),
        ],
      ];
      return tests.map(([metric, f]) => ({
        metric: p(rows.find((r) => p(r))!)!.name + " · " + metric,
        ...finding(
          rows.filter((r) => p(r)),
          previous.filter((r) => p(r)),
          f,
        ),
      }));
    },
  );
  return [...team, ...players];
}
export function report(
  all: R[],
  q: Filter,
  other: Filter,
  page = 0,
  coaching = false,
) {
  const { current, previous, total } = cohort(all, q);
  const opposite = cohort(all, other);
  const matches = new Set(
    opposite.current.map((r) => r.sid + "/" + r.mapId + "/" + r.round),
  );
  const meetings = current.filter(
    (r) =>
      r.opponent === other.team &&
      matches.has(r.sid + "/" + r.mapId + "/" + r.round),
  );
  const profiles = uniq(current.flatMap((r) => r.people.map((p) => p.id))).map(
    (id) => player(current, id),
  );
  const sequences = patterns(current),
    u = utility(current);
  const list = <T>(a: T[]) => a.slice(page * 12, page * 12 + 12);
  const scopes = group(all, (r) => r.team).map((g) => ({
    id: g[0].team,
    name: g[0].name,
    ids: uniq(g.map((r) => r.sid)),
    maps: uniq(g.map((r) => r.map)),
    sides: uniq(g.map((r) => r.side)),
    patches: uniq(g.map((r) => r.patch)),
    lineups: uniq(g.map((r) => r.lineup)),
    players: group(
      g.flatMap((r) => r.people),
      (p) => p.id,
    ).map((a) => ({ id: a[0].id, name: a[0].name })),
    agents: uniq(g.flatMap((r) => r.people.map((p) => p.agent))),
  }));
  const op = current.filter((r) => r.people.some((p) => p.held));
  const year = Number(current[0]?.date.slice(0, 4));
  const season = cohort(all, {
    ...q,
    from: year - 1 + "-01-01",
    to: year - 1 + "-12-31",
    exact: "",
  }).current.filter((r) => !current.some((v) => v.sid === r.sid));
  return {
    coaching: coaching
      ? {
          opponentPatterns: patterns(opposite.current)
            .filter((v) => v.recurring)
            .slice(0, 48),
          opponentFindings: findings(
            opposite.current,
            opposite.previous,
          ).filter((v) => v.effect != null),
        }
      : undefined,
    scopes,
    total,
    profiles,
    op: op.length,
    opWins: rate(op.map((r) => r.won)),
    present: style(current),
    past: style(previous),
    season: style(season),
    opponent: style(opposite.current),
    opponentPast: style(opposite.previous),
    meetings: style(meetings),
    responses: group(
      current.flatMap((r) => r.responses.map((a) => ({ a, r }))),
      (v) => v.a.trigger,
    ).map((g) => {
      const hit = g.find((v) => v.a.outcome === true);
      const delays = g.flatMap((v) =>
        v.a.delay === undefined ? [] : [v.a.delay / 1000],
      );
      return {
        trigger: g[0].a.trigger,
        rate: rate(g.map((v) => v.a.outcome)),
        median: quantile(delays, 0.5),
        example: hit && link(hit.r, hit.a.index),
        next: hit && link(hit.r, hit.a.next),
      };
    }),
    findings: findings(current, previous),
    composition: composition(current),
    patterns: list(sequences),
    patternCount: sequences.length,
    recurring: sequences.filter((s) => s.recurring).length,
    abilityCount: u.abilities.length,
    utility: { ...u, strata: list(u.strata), abilities: list(u.abilities) },
  };
}
export type Report = ReturnType<typeof report>;
