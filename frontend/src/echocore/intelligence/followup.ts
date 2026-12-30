import type { Cast, TeamRound } from "../../observed";

export const horizons = [3, 5, 10] as const;
export const baseline = "utility.followup · 1.0";
export const proposal = "utility.followup · 2.0";
export type Method = typeof baseline | typeof proposal;
type Frame = Record<string, any>;
// The original Replay index resolves identity and location. Store one continuous
// interval and its distinct eliminations, never six copies of the same evidence.
export type Coverage = [
  tick: string | null,
  through: string | null,
  stop: string,
  kills: [index: number, delay: number][],
];
const ns = 1000000000n;
const valid = (e: Frame) =>
  typeof e.tickNs === "string" && /^-?\d+$/.test(e.tickNs);
const uncertain = (e: Frame) =>
  e.paused || e.order === "Conflicting" || !valid(e);
const victory = "team-won-round";
const elimination = "player-killed-player";

export function outcome(
  proof: Coverage,
  w: (typeof horizons)[number],
  method: Method,
) {
  const [tick, through, stop, kills] = proof;
  const limit = tick === null ? null : BigInt(tick) + BigInt(w) * ns;
  const full = limit !== null && through !== null && BigInt(through) > limit;
  const closed = full || stop === "Natural end";
  const links = kills
    .filter(([, delay]) => delay <= w * 1e9)
    .map(([index]) => index);
  const early =
    method === proposal &&
    links.length > 0 &&
    [
      "Pause",
      "Segment",
      "Gap",
      "Truncated",
      "Clock or order conflict",
    ].includes(stop);
  const result = closed || early ? links.length > 0 : null;
  return {
    result,
    links,
    reason: full ? "Complete" : stop,
    closure: full ? String(limit) : stop === "Natural end" ? through : null,
  };
}

// Both ingestion paths call this on the already decoded original round,
// including when scouting-1 was read from encrypted storage.
export function anchorCasts(
  r: TeamRound,
  rows: Frame[],
  participants: { id: string; teamId: string }[],
) {
  if (!r.casts.length) return;
  const teams = new Map<string, string>();
  for (const p of participants)
    teams.set(p.id, teams.has(p.id) ? "" : p.teamId);
  const identities = new Map<string, number>(),
    conflicts = new Set<string>();
  const starts: number[] = [],
    plants: number[] = [],
    ends: number[] = [];
  let disputed = false;
  rows.forEach((e, i) => {
    const id = e.eventId;
    if (e.objectiveConflict) disputed = true;
    if (!id || typeof id !== "string") {
      if (
        e.action.objective === "Planted" ||
        e.type === "round-ended-freezetime"
      )
        disputed = true;
      return;
    }
    const first = identities.get(id);
    if (first !== undefined) {
      const old = rows[first];
      if (
        old.tickNs !== e.tickNs ||
        old.session !== e.session ||
        old.type !== e.type ||
        old.role !== e.role ||
        old.action.actor !== e.action.actor ||
        old.action.target !== e.action.target ||
        old.action.ability !== e.action.ability ||
        old.action.item !== e.action.item ||
        uncertain(e)
      )
        conflicts.add(id);
      return;
    }
    identities.set(id, i);
    if (e.type === "round-ended-freezetime") starts.push(i);
    if (e.action.objective === "Planted") plants.push(i);
    if (e.type === victory) ends.push(i);
  });
  const trusted = (e: Frame) =>
    !uncertain(e) && !!e.eventId && !conflicts.has(e.eventId);
  function phase(index: number) {
    const cast = rows[index];
    if (
      disputed ||
      !trusted(cast) ||
      starts.length !== 1 ||
      plants.length > 1 ||
      starts[0] >= index
    )
      return "Unknown";
    const before = (i: number, j: number) => {
      const a = rows[i],
        b = rows[j];
      if (!trusted(a) || !trusted(b) || a.session !== b.session) return false;
      if (a.tickNs !== b.tickNs) return BigInt(a.tickNs) < BigInt(b.tickNs);
      return (
        Number.isSafeInteger(a.sequence) &&
        Number.isSafeInteger(b.sequence) &&
        (a.sequence < b.sequence ||
          (a.sequence === b.sequence &&
            Number.isSafeInteger(a.ordinal) &&
            Number.isSafeInteger(b.ordinal) &&
            a.ordinal < b.ordinal))
      );
    };
    if (!before(starts[0], index)) return "Unknown";
    if (!plants.length) {
      for (let j = starts[0] + 1; j <= index; j++) {
        const e = rows[j];
        if (
          e.break ||
          e.session !== cast.session ||
          e.order === "Conflicting" ||
          e.action.objective === "Unclassified objective"
        )
          return "Unknown";
      }
      return "Pre-plant";
    }
    const p = plants[0];
    if (!before(starts[0], p)) return "Unknown";
    return before(index, p)
      ? "Pre-plant"
      : before(p, index)
        ? "Post-plant"
        : "Unknown";
  }
  function coverage(c: Cast): Coverage {
    const a = rows[c.index],
      tick = valid(a) ? a.tickNs : null;
    if (
      !trusted(a) ||
      a.session == null ||
      a.break ||
      a.order === "Unknown" ||
      ends.some((i) => i < c.index)
    )
      return [tick, null, "Invalid anchor", []];
    for (let j = c.index - 1; j >= 0 && rows[j].tickNs === tick; j--) {
      const e = rows[j];
      if (
        e.type === elimination &&
        teams.get(e.action.actor) === r.team &&
        !(
          Number.isSafeInteger(e.sequence) &&
          Number.isSafeInteger(a.sequence) &&
          (e.sequence < a.sequence ||
            (e.sequence === a.sequence && e.ordinal < a.ordinal))
        )
      )
        return [tick, null, "Simultaneous elimination", []];
    }
    const base = BigInt(tick),
      kills: Coverage[3] = [];
    let through = base;
    const stop = (reason: string): Coverage => [
      tick,
      String(through),
      reason,
      kills,
    ];
    for (let j = c.index + 1; j < rows.length; j++) {
      const e = rows[j];
      if (!valid(e) || e.order === "Conflicting" || BigInt(e.tickNs) < through)
        return stop("Clock or order conflict");
      if (e.paused) return stop("Pause");
      if (e.session !== a.session || e.segment !== a.segment)
        return stop("Segment");
      if (e.break || e.order === "Unknown") return stop("Gap");
      const t = BigInt(e.tickNs),
        delay = t - base;
      if (delay > 10n * ns) {
        through = t;
        return stop("Complete");
      }
      if (e.type === victory) {
        if (
          !trusted(e) ||
          ends.length !== 1 ||
          ![r.team, r.opponent].includes(e.action.actor)
        )
          return stop("Unverified end");
        through = t;
        return stop("Natural end");
      }
      if (e.type === elimination) {
        const { actor, target } = e.action,
          team = teams.get(actor);
        if (!team || !trusted(e)) return stop("Ambiguous elimination");
        if (team === r.team) {
          if (teams.get(target) !== r.opponent) return stop("Ambiguous victim");
          if (!delay) return stop("Simultaneous elimination");
          if (identities.get(e.eventId) === j) kills.push([j, Number(delay)]);
        }
      }
      through = t;
    }
    return stop("Truncated");
  }
  r.casts = r.casts
    .filter((c) => {
      const a = rows[c.index];
      return (
        a?.role === "Cast" &&
        identities.get(a.eventId) === c.index &&
        a.action.actor === c.player &&
        teams.get(c.player) === r.team
      );
    })
    .map((c) => {
      const proof = coverage(c);
      return {
        ...c,
        phase: phase(c.index),
        proof,
        windows: horizons.map((w) => outcome(proof, w, baseline).result),
      };
    });
}

export function percentage(successes: number, eligible: number) {
  if (!eligible) return "—";
  const n = successes * 1000,
    whole = Math.floor(n / eligible),
    twice = (n % eligible) * 2;
  const tenths =
    whole + Number(twice > eligible || (twice === eligible && whole % 2 === 1));
  return (tenths / 10).toFixed(1) + "%";
}
