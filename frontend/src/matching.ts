// Strict 5-second decision windows. All matching information predates the outcome.
export type Decision = {
  agent?: string;
  teamBand?: string;
  allies?: number;
  enemies?: number;
  available?: number;
  composition?: string;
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
// The old numeric comparator remains usable for its unit fixtures. Live inputs
// additionally require verified pre-decision fields, including both live counts.
export function supported(d: Decision) {
  return (
    !!stratum(d) &&
    [d.agent, d.teamBand, d.composition].every(
      (x) => !!x?.trim() && x !== "Unknown",
    ) &&
    [d.allies, d.enemies].every(
      (x) => Number.isInteger(x) && x! >= 1 && x! <= 5,
    ) &&
    d.allies! - d.enemies! === d.alive &&
    Number.isSafeInteger(d.available) &&
    d.available! > 0 &&
    d.covariates.length > 0 &&
    d.covariates.every(Number.isFinite)
  );
}
export function contrastKey(d: Decision) {
  return JSON.stringify([
    d.team,
    d.map,
    d.version,
    d.side,
    d.patch,
    d.roster,
    d.agent,
    d.ability,
  ]);
}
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
    fields.some((x) => !x?.trim() || x === "Unknown") ||
    !Number.isFinite(d.seconds) ||
    d.seconds < 0 ||
    !Number.isInteger(d.alive)
  )
    return null;
  return JSON.stringify([
    ...fields,
    d.agent,
    d.teamBand,
    d.allies,
    d.enemies,
    d.available,
    d.composition,
    d.alive,
    Math.floor(d.seconds / 5),
  ]);
}
export function match(input: Decision[]) {
  const seen = new Set<string>();
  const keys = new Set<string>();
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
      const identity = JSON.stringify([d.series, d.key]);
      if (seen.has(k) || keys.has(identity) || !stratum(d)) return false;
      seen.add(k);
      keys.add(identity);
      return true;
    });
  const pool = rows.filter((d) => !d.exposed),
    pairs: [Decision, Decision][] = [];
  const exposed = rows.filter((d) => d.exposed);
  const credited = new Set<string>();
  const roundKey = (d: Decision) =>
    JSON.stringify([d.series, d.round, d.team, d.ability]);
  for (const a of exposed) {
    if (credited.has(roundKey(a))) continue;
    const candidates = pool.filter(
      (b) =>
        b.series !== a.series &&
        !credited.has(roundKey(b)) &&
        stratum(a) === stratum(b),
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
      credited.add(roundKey(a));
      credited.add(roundKey(b));
    }
  }
  return { rows, pairs, exposed: exposed.length, unused: pool.length };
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
  a.complete &&
  b.complete &&
  typeof a.outcome === "boolean" &&
  typeof b.outcome === "boolean";
export function compare(input: Decision[]) {
  const m = match(input),
    pairs = m.pairs.filter(complete);
  const width = m.rows[0]?.covariates.length ?? 0;
  const differences = (a: Decision[], b: Decision[]) =>
    !a.length || !b.length
      ? []
      : Array.from({ length: width }, (_, j) =>
          imbalance(
            a.map((d) => d.covariates[j]),
            b.map((d) => d.covariates[j]),
          ),
        );
  const balance = differences(
    pairs.map((p) => p[0]),
    pairs.map((p) => p[1]),
  );
  const meta = {
    before: differences(
      m.rows.filter((r) => r.exposed),
      m.rows.filter((r) => !r.exposed),
    ),
    balance,
    rejected: input.length - m.rows.length,
    incomplete: m.pairs.length - pairs.length,
    matchRate: m.exposed ? m.pairs.length / m.exposed : null,
    series: [0, 1].map((j) => new Set(pairs.map((p) => p[j].series)).size),
    rounds: [0, 1].map(
      (j) =>
        new Set(pairs.map((p) => JSON.stringify([p[j].series, p[j].round])))
          .size,
    ),
    eligible: pairs.length,
    exposed: m.exposed,
    matched: m.pairs.length,
    unused: m.unused,
    crossed: pairs.filter(([, c]) => c.crossed).length,
    links: pairs.map((pair) => pair.map((d) => d.key)),
  };
  if (
    !width ||
    new Set(m.rows.map(contrastKey)).size !== 1 ||
    pairs.length < 20 ||
    pairs.length < m.exposed * 0.8 ||
    pairs.length < (m.pairs.length + m.unused) * 0.8 ||
    [0, 1].some((j) => new Set(pairs.map((p) => p[j].series)).size < 5) ||
    m.rows.some(
      (d) =>
        d.covariates.length !== width || !d.covariates.every(Number.isFinite),
    )
  )
    return { ...meta, estimate: null };
  if (Math.max(...balance) > 0.1) return { ...meta, balance, estimate: null };
  const ids = [...new Set(m.rows.map((x) => x.series))].sort(),
    samples: number[] = [];
  let seed = 501;
  const redo = (groups: string[]) => {
    // Keep the source series for self-match exclusion, distinguish repeated clusters by round.
    const copy = groups.flatMap((id, i) =>
      m.rows
        .filter((r) => r.series === id)
        .map((r) => ({ ...r, key: i + "/" + r.key, round: i + "/" + r.round })),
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
          rates: [0, 1].map((j) =>
            average(pairs.map((p) => Number(p[j].outcome))),
          ),
          draws: samples.length,
          lower: samples[Math.floor(0.025 * samples.length)],
          upper: samples[Math.floor(0.975 * samples.length)],
          equal: equal[0] - equal[1],
          leaveOut,
        }
      : null,
  };
}
