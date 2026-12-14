import { timeline, type Ledger, type Participant } from "./economy";
export const categories = [
  "Overtime",
  "Pistol",
  "Full Buy",
  "Eco",
  "Force Buy",
  "Half Buy",
  "Unknown",
] as const;
type Category = (typeof categories)[number];
export type BuyEvidence = {
  patch: string;
  catalogPatch: string;
  catalogVersion: string;
  overtime: boolean;
  pistol: boolean;
  players: {
    id: string;
    credits: number;
    spent: number;
    reference: number;
    full: boolean;
    role: string;
    legal: boolean;
  }[];
};
export function classify(e?: BuyEvidence): {
  category: Category;
  dispersion: number | null;
  spent: number | null;
} {
  const unknown = {
    category: "Unknown" as const,
    dispersion: null,
    spent: null,
  };
  if (
    !e?.patch ||
    e.patch !== e.catalogPatch ||
    !e.catalogVersion ||
    typeof e.overtime !== "boolean" ||
    typeof e.pistol !== "boolean"
  )
    return unknown;
  const p = e.players;
  if (
    p.length !== 5 ||
    new Set(p.map((v) => v.id)).size !== 5 ||
    p.some(
      (v) =>
        !v.id ||
        !v.role ||
        !v.legal ||
        typeof v.full !== "boolean" ||
        ![v.credits, v.spent, v.reference].every(
          (n) => Number.isSafeInteger(n) && n >= 0,
        ) ||
        !v.reference ||
        v.spent > v.credits,
    )
  )
    return unknown;
  const sum = (k: "credits" | "spent" | "reference") =>
    p.reduce((a, b) => a + b[k], 0);
  const spent = sum("spent"),
    credits = sum("credits"),
    reference = sum("reference");
  if (![spent * 10, credits * 7, reference].every(Number.isSafeInteger))
    return unknown;
  const shares = p.map((v) => v.spent / v.credits),
    mean = shares.reduce((a, b) => a + b, 0) / 5;
  const dispersion = Number.isFinite(mean)
    ? Math.sqrt(shares.reduce((s, v) => s + (v - mean) ** 2, 0) / 5)
    : null;
  const category = e.overtime
    ? "Overtime"
    : e.pistol
      ? "Pistol"
      : p.filter((v) => v.full).length >= 4
        ? "Full Buy"
        : spent * 5 <= reference
          ? "Eco"
          : credits > 0 && spent * 10 >= credits * 7
            ? "Force Buy"
            : "Half Buy";
  return { category, dispersion, spent };
}
export function wilson(w: number, n: number) {
  if (!n) return "Insufficient data";
  const z = 1.96,
    p = w / n,
    f = 1 + (z * z) / n,
    c = (p + (z * z) / (2 * n)) / f,
    h = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / f;
  const pct = (r: number) =>
    (Math.max(0, Math.min(1, r)) * 100).toFixed(1) + "%";
  return (
    w + "/" + n + " · " + pct(p) + " (" + pct(c - h) + "–" + pct(c + h) + ")"
  );
}
export function recovery(rows: { round: number; outcome: string }[]) {
  let streak = 0;
  const trials: { round: number; follow: number; win: number | null }[] = [];
  rows.forEach((r, i) => {
    if (i && rows[i - 1].round !== r.round - 1) streak = 0;
    streak = r.outcome === "Loss" ? streak + 1 : 0;
    if (streak !== 2) return;
    let follow = 0,
      win = null;
    for (let j = 1; j <= 3; j++) {
      const next = rows[i + j];
      if (
        !next ||
        next.round !== r.round + j ||
        !["Win", "Loss"].includes(next.outcome)
      )
        break;
      follow = j;
      if (next.outcome === "Win") {
        win = j;
        break;
      }
    }
    trials.push({ round: r.round, follow, win });
  });
  return [1, 2, 3].map((h) => {
    const eligible = trials.filter((t) => t.follow >= h || t.win !== null);
    return {
      h,
      wins: eligible.filter((t) => t.win !== null && t.win <= h).length,
      n: eligible.length,
      censored: trials.length - eligible.length,
      trials,
    };
  });
}
export function strategies(
  rows: Ledger[],
  people: Participant[],
  team: string,
  patch: string,
  proofs: Map<number, BuyEvidence> = new Map(),
) {
  const rounds = timeline(rows, people, team).map((r) => {
    const proof = proofs.get(r.round);
    const supported =
      proof?.patch === patch &&
      proof.players.every((p) =>
        r.points.some(
          (s) =>
            s.person.id === p.id &&
            s.start?.credits === p.credits &&
            s.freeze?.items != null &&
            r.evidence.spend?.[p.id] === p.spent,
        ),
      );
    return {
      ...classify(supported ? proof : undefined),
      round: r.round,
      outcome: r.outcome,
    };
  });
  return {
    rounds,
    follow: recovery(rounds),
    groups: categories.map((category) => {
      const cohort = rounds.filter((r) => r.category === category),
        eligible = cohort.filter((r) => r.outcome !== "Unknown");
      const spend = eligible.reduce((s, v) => s + (v.spent ?? 0), 0),
        wins = eligible.filter((r) => r.outcome === "Win").length;
      const spread = cohort.flatMap((r) =>
        r.dispersion === null ? [] : [r.dispersion],
      );
      return {
        category,
        total: cohort.length,
        n: eligible.length,
        wins,
        spend,
        efficiency: spend ? (wins * 10000) / spend : null,
        deviation: spread.length
          ? spread.reduce((a, b) => a + b, 0) / spread.length
          : null,
        measured: spread.length,
      };
    }),
  };
}
