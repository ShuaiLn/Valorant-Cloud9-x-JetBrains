// Experimental Operator method. Only pre-cutoff features participate in ordering.
export const method = "operator-round-v1 / operator-player-v1";
export type Profile = {
  share: number | null;
  attack: number | null;
  defense: number | null;
  median: number | null;
  agents: Record<string, number> | null;
};
type Point = number | null;
function continuous(a: Point, b: Point, cap: number): Point {
  return a == null || b == null ? null : Math.max(0, 1 - Math.abs(a - b) / cap);
}
function weighted(features: [number, Point][]) {
  let score = 0,
    coverage = 0;
  for (const [weight, value] of features) {
    if (value == null) continue;
    if (!Number.isFinite(value) || value < 0 || value > 1)
      throw Error("invalid");
    coverage += weight;
    score += weight * value;
  }
  return { score, coverage };
}
export function playerSimilarity(a: Profile, b: Profile) {
  const overlap =
    a.agents && b.agents
      ? Math.min(
          1,
          Object.entries(a.agents).reduce(
            (n, [k, v]) => n + Math.min(v, b.agents![k] ?? 0),
            0,
          ),
        )
      : null;
  return weighted([
    [30, continuous(a.share, b.share, 1)],
    [20, continuous(a.attack, b.attack, 1)],
    [20, continuous(a.defense, b.defense, 1)],
    [15, continuous(a.median, b.median, 30)],
    [15, overlap],
  ]);
}
type Features = {
  value: Point;
  agent?: string;
  role?: string;
  ot: boolean;
  margin: Point;
  time: Point;
};
export function roundSimilarity(a: Features, b: Features, holder: number) {
  // Same map, side and stage are hard gates at the call site.
  const agent =
    !a.agent || !b.agent
      ? null
      : a.agent === b.agent
        ? 1
        : a.role && b.role
          ? a.role === b.role
            ? 0.5
            : 0
          : null;
  const result = weighted([
    [15, 1],
    [15, 1],
    [20, holder],
    [15, continuous(a.value, b.value, 6000)],
    [10, agent],
    [5, Number(a.ot === b.ot)],
    [5, continuous(a.margin, b.margin, 13)],
    [15, continuous(a.time, b.time, 30)],
  ]);
  return holder > 0 && result.coverage >= 70 ? result : null;
}
export type Candidate = {
  score: number;
  coverage: number;
  start: number;
  sid: string;
  mapId: string;
  round: number;
  player: string;
};
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
export function ordered<T extends Candidate>(rows: T[]) {
  const series = new Map<string, number>();
  const result: T[] = [];
  for (const c of rows.sort(
    (a, b) =>
      b.score - a.score ||
      b.coverage - a.coverage ||
      a.start - b.start ||
      cmp(a.sid, b.sid) ||
      cmp(a.mapId, b.mapId) ||
      a.round - b.round ||
      cmp(a.player, b.player),
  )) {
    const count = series.get(c.sid) ?? 0;
    if (count === 2) continue;
    series.set(c.sid, count + 1);
    result.push(c);
    if (result.length === 5) break;
  }
  return result;
}
