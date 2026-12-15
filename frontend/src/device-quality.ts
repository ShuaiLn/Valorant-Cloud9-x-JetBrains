import type { Round } from "./device-index";
import { norm, type Game, type Quality } from "./device-scope";

const scalar = {
  position: "Position",
  alive: "Alive",
  money: "Credits",
  currentHealth: "Health",
  currentArmor: "Armor",
  orientation: "Orientation",
  side: "Side",
};
const nested = {
  loadoutValue: "Loadout",
  inventory: "Inventory",
  abilities: "Ability list",
  statusEffects: "Status list",
};
const attributes = {
  equipped: "Equipped flag",
  charges: "Charges",
  ready: "Ready flag",
};
export function emptyQuality(): Quality {
  return {
    categories: {
      Cast: 0,
      Damage: 0,
      Elimination: 0,
      Spike: 0,
      Assist: 0,
      Recovery: 0,
    },
    fields: Object.fromEntries(
      [
        ...Object.values(scalar),
        ...Object.values(nested),
        ...Object.values(attributes),
      ].map((k) => [k, 0]),
    ),
    events: 0,
    expected: 0,
    conflicts: 0,
    gaps: 0,
    rounds: 0,
    completeXY: 0,
    outcomes: 0,
    economy: 0,
    kills: 0,
    snapshots: 0,
    inventory: [],
    actions: {},
    features: {},
    patchVerified: false,
  };
}
export function measure(m: Game, r: Round) {
  const gear = new Map<string, Record<string, string[]>>();
  const q = (m.quality ??= emptyQuality());
  let positions = false,
    freeze = 0,
    balances = false,
    results = 0;
  q.rounds++;
  for (const [i, { event: e, detail }] of r.frames.entries()) {
    q.events++;
    q.expected += 10;
    if (Object.hasOwn(q.categories, e.role)) q.categories[e.role]++;
    if (e.break === "Observation gap") q.gaps++;
    if (e.paused || e.order === "Conflicting" || e.break === "Sequence gap")
      q.conflicts++;
    if (e.type === "team-won-round" && Object.hasOwn(m.sides, e.action.actor))
      results++;
    const full =
      m.participants.length === 10 && Object.keys(e.lanes).length === 10;
    const ten =
      full &&
      m.participants.every((p) => e.lanes[p.id]?.position?.[2] === "Exact");
    positions ||= ten;
    if (e.role === "Elimination") {
      q.kills++;
      if (ten) q.snapshots++;
    }
    if (e.type === "round-ended-freezetime") {
      freeze++;
      balances =
        full &&
        m.participants.every(
          (p) =>
            e.lanes[p.id]?.money?.[2] === "Exact" &&
            detail[p.id]?.loadoutValue?.[1] === i &&
            detail[p.id]?.loadoutValue[0] != null,
        );
    }
    for (const p of m.participants) {
      const lane = e.lanes[p.id],
        details = detail[p.id];
      if (!lane) continue;
      for (const [key, label] of Object.entries(scalar))
        if (lane[key]?.[2] === "Exact") q.fields[label]++;
      for (const [key, label] of Object.entries(nested))
        if (details?.[key]?.[1] === i && details[key][0] != null)
          q.fields[label]++;
      const fresh = (k: string): Record<string, any>[] =>
        details?.[k]?.[1] === i ? Object.values(details[k][0] ?? {}) : [];
      const items = fresh("inventory"),
        abilities = fresh("abilities");
      for (const [key, label] of Object.entries(attributes))
        if (
          (key === "equipped" ? items : abilities).some(
            (x) => x[key]?.[1] === i && x[key][0] != null,
          )
        )
          q.fields[label]++;
      if (
        e.role === "Elimination" &&
        items.length &&
        !q.inventory.includes(p.id)
      )
        q.inventory.push(p.id);
      const tags = (q.actions[p.id] ??= []);
      const record = (kind: string, value?: string) => {
        const key = kind + "/" + norm(value);
        if (value && !tags.includes(key)) tags.push(key);
      };
      for (const item of items)
        if (
          item.name?.[1] === i &&
          item.quantity?.[1] === i &&
          item.quantity[0] > 0 &&
          typeof item.name[0] === "string"
        ) {
          record("item", item.name[0]);
          const at = gear.get(e.eventId) ?? Object.create(null);
          (at[p.id] ??= []).push(item.name[0]);
          gear.set(e.eventId, at);
        }
      if (e.action.actor === p.id) {
        record("cast", e.action.ability);
        record("item", e.action.item);
      }
    }
  }
  if (positions) q.completeXY++;
  if (freeze === 1 && balances) q.economy++;
  if (results === 1) q.outcomes++;
  return gear;
}
export function finish(m: Game, stats: Record<string, string>[]) {
  const q = m.quality!;
  const complete = (n: number, total: number) =>
    total && n === total ? "Available" : n ? "Partial" : "Missing";
  const verified = complete(q.outcomes, q.rounds);
  q.features = {
    rounds: verified,
    results: verified,
    agents: complete(m.participants.filter((p) => p.agent).length, 10),
    players: complete(
      m.participants.filter((p) => Object.hasOwn(q.actions, p.id)).length,
      10,
    ),
    positions: complete(q.completeXY, q.rounds),
    economy: complete(q.economy, q.rounds),
    inventory: complete(q.inventory.length, 10),
    snapshots: complete(q.snapshots, q.kills),
    kills: q.kills ? "Available" : "Unverified",
    utility: stats.some((s) => s.mapId === m.mapId && Number(s.Cast) > 0)
      ? "Available"
      : "Unverified",
    supplement: "Unavailable in device stream",
    vod: "Unverified",
    vodIndex: "Unavailable",
  };
  if (q.conflicts)
    for (const key in q.features)
      if (q.features[key] === "Available") q.features[key] = "Partial";
}
