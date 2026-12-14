import type { Participant, Ledger } from "./economy";

// Every candidate is a complete legal bundle for a specific historical ruleset.
export type Bundle = {
  key: string;
  patch: string;
  map: string;
  agent: string;
  role: string;
  legal: boolean;
  slots: string[];
  retained: string[];
  abilities: string[];
  cost: number;
  history: { eligible: number; wins: number; opponent: number };
  evidence: string;
};
export type Buyer = {
  id: string;
  agent: string;
  role: string;
  credits: number;
  keep: string[];
  required: string[];
  options: Bundle[];
};
type Plan = {
  cost: number;
  held: number;
  choices: Bundle[];
  remaining: number[];
  support: number;
  opponent: number;
  role: number;
};
const money = (n: number) => Number.isSafeInteger(n) && n >= 0;
function rank(a: Plan, b: Plan) {
  return (
    b.role - a.role ||
    b.opponent - a.opponent ||
    b.support - a.support ||
    a.cost - b.cost ||
    JSON.stringify(a.choices.map((c) => c.key)).localeCompare(
      JSON.stringify(b.choices.map((c) => c.key)),
    )
  );
}
export function alternatives(
  buyers: Buyer[],
  cap: number,
  map: string,
  patch: string,
) {
  if (
    !map ||
    !patch ||
    !money(cap) ||
    ![1, 5].includes(buyers.length) ||
    new Set(buyers.map((b) => b.id)).size !== buyers.length
  )
    return [];
  let plans: Plan[] = [
    {
      cost: 0,
      held: cap,
      choices: [],
      remaining: [],
      support: 0,
      opponent: 0,
      role: 0,
    },
  ];
  for (const b of buyers) {
    if (!b.id || !b.agent || !money(b.credits) || b.options.length > 64)
      return [];
    const options = b.options.filter(
      (o) =>
        o.patch === patch &&
        o.map === map &&
        o.agent === b.agent &&
        o.key &&
        o.evidence &&
        o.legal &&
        money(o.cost) &&
        o.cost <= b.credits &&
        o.slots.length === new Set(o.slots).size &&
        b.keep.every((k) => o.retained.includes(k)) &&
        o.retained.every((k) => b.keep.includes(k)) &&
        b.required.every((k) => o.abilities.includes(k)) &&
        Object.values(o.history).every(money) &&
        o.history.wins <= o.history.eligible &&
        o.history.opponent <= o.history.eligible,
    );
    if (new Set(options.map((o) => o.key)).size !== options.length) return [];
    const buckets = new Map<number, Plan[]>();
    for (const plan of plans)
      for (const o of options) {
        const cost = plan.cost + o.cost;
        if (cost > cap) continue;
        const next = {
          cost,
          held: cap - cost,
          choices: [...plan.choices, o],
          remaining: [...plan.remaining, b.credits - o.cost],
          support: plan.support + o.history.eligible,
          opponent: plan.opponent + o.history.opponent,
          role: plan.role + Number(!!b.role && b.role === o.role),
        };
        const bucket = buckets.get(cost) ?? [];
        buckets.set(cost, [...bucket, next].sort(rank).slice(0, 3));
        if (buckets.size > 4096) return [];
      }
    plans = [...buckets.values()].flat();
  }
  return plans.sort(rank).slice(0, 3);
}
export function buyers(
  members: Participant[],
  row: Ledger,
  options: Map<string, Bundle[]>,
) {
  return members.map((p) => ({
    id: p.id,
    agent: p.agent,
    role: "",
    credits: row.start?.players[p.id]?.credits ?? NaN,
    keep: row.start?.players[p.id]?.items ?? [],
    required: [],
    options: row.start?.players[p.id]?.items ? (options.get(p.id) ?? []) : [],
  }));
}

// Compare credit constraints without pricing an item.
export function precedents(
  rows: Ledger[],
  members: Participant[],
  before: number,
  cap: number,
) {
  if (!money(cap) || ![1, 5].includes(members.length)) return [];
  return rows
    .flatMap((r) => {
      if (r.round >= before || !r.start || !r.freeze) return [];
      let credits = 0,
        frozen = 0;
      const inventory: string[] = [];
      for (const p of members) {
        const x = r.start.players[p.id],
          y = r.freeze.players[p.id];
        if (
          x?.credits == null ||
          y?.credits == null ||
          !money(x.credits) ||
          !money(y.credits)
        )
          return [];
        credits += x.credits;
        frozen += y.credits;
        inventory.push(p.name + " · " + (y.items?.join(", ") ?? "Unavailable"));
      }
      return credits <= cap
        ? [{ round: r.round, credits, frozen, inventory }]
        : [];
    })
    .sort((a, b) => b.credits - a.credits || b.round - a.round)
    .slice(0, 3);
}
