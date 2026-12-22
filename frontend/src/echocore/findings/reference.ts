// Exact fractions stay inside the analytical worker until presentation.
export type Ratio = readonly [bigint, bigint];
export const ratio = (n: number, d = 1): Ratio => {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d <= 0)
    throw Error("invalid");
  return [BigInt(n), BigInt(d)];
};
const zero = ratio(0);
const add = ([a, b]: Ratio, [c, d]: Ratio): Ratio => [a * d + b * c, b * d];
export const cmp = ([a, b]: Ratio, [c, d]: Ratio) => Number(a * d - b * c);
export const percent = (a: number, b: number): Ratio | null =>
  b > 0 && a >= 0 && a <= b ? ratio(a * 100, b) : null;
export function support(counts: number[]) {
  const total = counts.reduce((a, b) => a + b, 0),
    squares = counts.reduce((a, b) => a + b * b, 0);
  const n = total * total;
  return {
    effective: squares ? ratio(n, squares) : zero,
    evidence: squares ? percent(n, n + 5 * squares) : null,
  };
}
export function round([a, b]: Ratio) {
  const floor = a / b,
    rem = 2n * (a % b);
  return Number(floor + BigInt(rem > b || (rem === b && floor % 2n === 1n)));
}
export type Focus =
  | "general"
  | "attack"
  | "defense"
  | "operator"
  | "utility"
  | "economy"
  | "composition";
export type Relation = {
  direct: Focus[];
  contextual: Focus[];
  classified: boolean;
};
export function relevance(focus: Focus, r: Relation) {
  if (!r.classified) return null;
  if (focus === "general") return ratio(50);
  if (
    ![
      "attack",
      "defense",
      "operator",
      "utility",
      "economy",
      "composition",
    ].includes(focus)
  )
    return null;
  return ratio(
    r.direct.includes(focus) ? 100 : r.contextual.includes(focus) ? 50 : 0,
  );
}
export type Components = {
  impact: Ratio | null;
  evidence: Ratio | null;
  frequency: Ratio | null;
  quality: Ratio | null;
};
const weights = {
  impact: 30,
  evidence: 20,
  frequency: 20,
  quality: 15,
  relevance: 15,
};
export function prepare(c: Components) {
  let lower = zero,
    missing = 100;
  for (const key of Object.keys(c) as (keyof Components)[]) {
    const x = c[key];
    if (x === null) continue;
    if (x[1] <= 0n || x[0] < 0n || x[0] > 100n * x[1]) throw Error("invalid");
    lower = add(lower, [x[0] * BigInt(weights[key]), x[1] * 100n]);
    missing -= weights[key];
  }
  const reasons = {
    impact: c.impact ? null : "No qualified comparison",
    frequency: c.frequency ? null : "Comparable opportunities unavailable",
    quality: c.quality ? null : "Coverage unmeasured",
    evidence: c.evidence ? null : "No positive support",
  };
  return { lower, missing, components: c, reasons };
}
export function score(
  base: ReturnType<typeof prepare>,
  relation: Ratio | null,
) {
  const { evidence, frequency, impact } = base.components;
  const missing = base.missing - (relation ? 15 : 0);
  const lower = relation
    ? add(base.lower, [relation[0] * 15n, relation[1] * 100n])
    : base.lower;
  const rankingScore = evidence && (frequency || impact) ? lower : null;
  return {
    lower,
    upper: add(lower, ratio(missing)),
    missing,
    rankingScore,
    display: rankingScore ? round(rankingScore) : null,
    relation,
    reason: relation ? null : "Unclassified relationship",
  };
}
type Entry = {
  id: string;
  effective: Ratio;
  base: ReturnType<typeof prepare>;
  result: ReturnType<typeof score>;
  first: Clock;
};
export type Clock = {
  start: string;
  sid: string;
  mapId: string;
  round: number;
  tick: string;
  ordinal: number;
};
const ascii = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
export function chronological(a: Clock, b: Clock) {
  return (
    Number(BigInt(a.start) - BigInt(b.start)) ||
    ascii(a.sid, b.sid) ||
    ascii(a.mapId, b.mapId) ||
    a.round - b.round ||
    Number(BigInt(a.tick) - BigInt(b.tick)) ||
    a.ordinal - b.ordinal
  );
}
export function compare(a: Entry, b: Entry) {
  const x = a.result,
    y = b.result,
    f = a.base.components.frequency,
    g = b.base.components.frequency;
  if (!x.rankingScore || !y.rankingScore)
    return (
      Number(!!y.rankingScore) - Number(!!x.rankingScore) ||
      chronological(a.first, b.first) ||
      ascii(a.id, b.id)
    );
  return (
    cmp(y.rankingScore, x.rankingScore) ||
    x.missing - y.missing ||
    cmp(b.effective, a.effective) ||
    Number(!!g) - Number(!!f) ||
    cmp(g ?? zero, f ?? zero) ||
    ascii(a.id, b.id)
  );
}
