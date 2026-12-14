// Strict 5-second decision windows. All matching information predates the outcome.
export type Decision = {
  series: string;
  round: string;
  team: string;
  ability: string;
  map: string;
  version: string;
  side: string;
  patch: string;
  roster: string;
  economy: string;
  phase: string;
  site: string;
  band: string;
  alive: number; // Own survivors minus opposing survivors at the decision clock.
  seconds: number;
  exposed: boolean;
  eligible: boolean;
  complete: boolean;
  crossed: boolean;
  covariates: number[];
  outcome: boolean | null;
  key: string;
};
function stratum(d: Decision) {
  const fields = [
    d.team,
    d.map,
    d.version,
    d.patch,
    d.side,
    d.roster,
    d.economy,
    d.phase,
    d.site,
    d.band,
    d.ability,
  ];
  if (
    !d.eligible ||
    !d.series ||
    !d.round ||
    !d.key ||
    Math.abs(d.alive) > 4 ||
    fields.some((x) => !x || x === "Unknown") ||
    !Number.isFinite(d.seconds) ||
    d.seconds < 0 ||
    !Number.isInteger(d.alive)
  )
    return null;
  return JSON.stringify([...fields, d.alive, Math.floor(d.seconds / 5)]);
}
export function match(input: Decision[]) {
  const seen = new Set<string>();
  const rows = [...input]
    .sort((a, b) => b.seconds - a.seconds || a.key.localeCompare(b.key))
    .filter((d) => {
      const k = JSON.stringify([
        d.series,
        d.team,
        d.round,
        d.ability,
        Math.floor(d.seconds / 5),
        d.exposed,
      ]);
      if (seen.has(k) || !stratum(d)) return false;
      seen.add(k);
      return true;
    });
  const pool = rows.filter((d) => !d.exposed),
    pairs: [Decision, Decision][] = [];
  const exposed = rows.filter((d) => d.exposed);
  for (const a of exposed) {
    const candidates = pool.filter(
      (b) => b.series !== a.series && stratum(a) === stratum(b),
    );
    candidates.sort(
      (b, c) =>
        Math.abs(a.seconds - b.seconds) - Math.abs(a.seconds - c.seconds) ||
        b.key.localeCompare(c.key),
    );
    if (candidates.length) {
      const b = candidates[0];
      pool.splice(pool.indexOf(b), 1);
      pairs.push([a, b]);
    }
  }
  return { pairs, exposed: exposed.length, unused: pool.length };
}
const average = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
export function imbalance(a: number[], b: number[]) {
  if (!a.length || !b.length || ![...a, ...b].every(Number.isFinite))
    return Infinity;
  const x = average(a),
    y = average(b),
    s = Math.sqrt(
      (average(a.map((n) => (n - x) ** 2)) +
        average(b.map((n) => (n - y) ** 2))) /
        2,
    );
  return s ? Math.abs(x - y) / s : x === y ? 0 : Infinity;
}
function contrast(pairs: [Decision, Decision][]) {
  return pairs.length
    ? average(pairs.map(([a, b]) => Number(a.outcome) - Number(b.outcome)))
    : null;
}
const complete = ([a, b]: [Decision, Decision]) =>
  a.complete && b.complete && a.outcome !== null && b.outcome !== null;
export function compare(input: Decision[]) {
  const m = match(input),
    pairs = m.pairs.filter(complete);
  const meta = {
    eligible: pairs.length,
    exposed: m.exposed,
    matched: m.pairs.length,
    unused: m.unused,
    crossed: pairs.filter(([, c]) => c.crossed).length,
    links: pairs.map((pair) => pair.map((d) => d.key)),
  };
  const width = pairs[0]?.[0].covariates.length;
  if (
    !width ||
    pairs.length < 20 ||
    pairs.length < m.exposed * 0.8 ||
    pairs.length < (m.pairs.length + m.unused) * 0.8 ||
    [0, 1].some((j) => new Set(pairs.map((p) => p[j].series)).size < 5) ||
    pairs.some((p) => p.some((d) => d.covariates.length !== width))
  )
    return { ...meta, estimate: null };
  const balance = Array.from({ length: width }, (_, j) =>
    imbalance(
      pairs.map((p) => p[0].covariates[j]),
      pairs.map((p) => p[1].covariates[j]),
    ),
  );
  if (Math.max(...balance) > 0.1) return { ...meta, balance, estimate: null };
  const ids = [...new Set(input.map((x) => x.series))].sort(),
    samples: number[] = [];
  let seed = 501;
  const redo = (groups: string[]) => {
    // Keep the source series for self-match exclusion, distinguish repeated clusters by round.
    const copy = groups.flatMap((id, i) =>
      input
        .filter((r) => r.series === id)
        .map((r) => ({ ...r, round: i + "/" + r.round })),
    );
    return contrast(match(copy).pairs.filter(complete));
  };
  for (let k = 0; k < 1000; k++) {
    const sample = redo(
      ids.map(
        () =>
          ids[
            Math.floor(
              ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) /
                2 ** 32) *
                ids.length,
            )
          ],
      ),
    );
    if (sample !== null) samples.push(sample);
  }
  const leaveOut = ids.map((id) => redo(ids.filter((v) => v !== id)));
  const effect = contrast(pairs)!;
  const stable =
    samples.length >= 950 &&
    leaveOut.every((v) => v !== null && Math.sign(v) === Math.sign(effect));
  samples.sort((a, b) => a - b);
  const equal = ([0, 1] as const).map((j) =>
    average(
      [...new Set(pairs.map((p) => p[j].series))].map((id) =>
        average(
          pairs
            .filter((p) => p[j].series === id)
            .map((p) => Number(p[j].outcome)),
        ),
      ),
    ),
  );
  return {
    ...meta,
    balance,
    estimate: stable
      ? {
          effect,
          lower: samples[Math.floor(0.025 * samples.length)],
          upper: samples[Math.floor(0.975 * samples.length)],
          equal: equal[0] - equal[1],
          leaveOut,
        }
      : null,
  };
}
