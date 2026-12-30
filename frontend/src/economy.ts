// The worker records only direct observations. A change of balance or inventory is never a receipt.
type Raw = Record<string, any>;
type Amount = number | null;
export type Participant = {
  id: string;
  name: string;
  teamId: string;
  team: string;
  agent: string;
};
type Point = {
  credits: Amount;
  value: Amount;
  armor: Amount;
  items: string[] | null;
  abilities: string[] | null;
};
type Stamp = { id: string; index: number; time: string };
type Boundary = Stamp & { players: Record<string, Point>; winner?: string };
export type Movement = Stamp & {
  // Optional verified instance, never a catalog weapon identifier.
  instance?: string;
  player: string;
  action: string;
  item: string | null;
  price: Amount;
};
export type Ledger = {
  round: number;
  observedPatch?: string | null;
  start?: Boundary | null;
  freeze?: Boundary | null;
  end?: Boundary | null;
  moves: Movement[];
  // Only an independently verified, exhaustive transaction source can supply round totals.
  spend?: Record<string, Amount>;
  retained?: Record<string, string[]>;
};
const amount = (n: unknown): Amount =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0 ? n : null;
function list(rows: Raw[] | undefined, field: string) {
  if (
    !Array.isArray(rows) ||
    rows.some((r) => typeof r?.name !== "string" || !r.name)
  )
    return null;
  return rows
    .filter((r) => !r.deleted && (field !== "quantity" || r.quantity !== 0))
    .map((r) => r.name + " ×" + (amount(r[field]) ?? "?"));
}
const actions = new Map([
  ["player-pickedUp-item", "Pickup"],
  ["player-dropped-item", "Drop"],
  ["player-purchased-item", "Purchase"],
  ["player-sold-item", "Sale"],
  ["player-transferred-item", "Transfer"],
]);
export function capture(
  row: Ledger,
  e: Raw,
  game: Raw,
  index: number,
  time: string,
) {
  const version = game.titleVersion?.name;
  if (version !== undefined) {
    if (
      typeof version !== "string" ||
      (row.observedPatch !== undefined && row.observedPatch !== version)
    )
      row.observedPatch = null;
    else row.observedPatch = version;
  }
  const phase =
    e.type === "game-started-round"
      ? "start"
      : e.type === "round-ended-freezetime"
        ? "freeze"
        : e.type === "team-won-round"
          ? "end"
          : undefined;
  const action = actions.get(e.type);
  if (!phase && !action) return;
  const stamp = { id: e.id, index, time };
  if (phase) {
    if (row[phase] !== undefined) {
      row[phase] = null;
      return;
    }
    const players: Record<string, Point> = Object.create(null);
    for (const team of game.teams ?? []) {
      for (const p of team.players ?? []) {
        if (p.deleted || !p.id) continue;
        players[p.id] = {
          credits: amount(p.money),
          value: amount(p.loadoutValue),
          armor: amount(p.currentArmor),
          items:
            e.includesFullState === true
              ? list(p.inventory?.items, "quantity")
              : null,
          abilities:
            e.includesFullState === true ? list(p.abilities, "charges") : null,
        };
      }
    }
    row[phase] = {
      ...stamp,
      players,
      winner: phase === "end" ? e.actor?.id : undefined,
    };
  } else if (action && e.actor?.id) {
    const name = e.target?.state?.name;
    row.moves.push({
      ...stamp,
      player: e.actor.id,
      action,
      item: typeof name === "string" ? name : null,
      price:
        action === "Purchase" || action === "Sale" ? amount(e.price) : null,
    });
  }
}
export function timeline(
  rows: Ledger[],
  people: Participant[],
  team: string,
  player = "",
) {
  const members = people.filter(
    (p) => p.teamId === team && (!player || p.id === player),
  );
  const complete =
    members.length === (player ? 1 : 5) &&
    new Set(members.map((p) => p.id)).size === members.length;
  const sum = (get: (id: string) => Amount | undefined) => {
    if (!complete) return null;
    let total = 0;
    for (const p of members) {
      const n = amount(get(p.id));
      if (n === null) return null;
      total += n;
    }
    return amount(total);
  };
  return rows.map((row) => {
    const start = sum((id) => row.start?.players[id]?.credits);
    const freeze = sum((id) => row.freeze?.players[id]?.credits);
    const winner = row.end?.winner;
    return {
      round: row.round,
      start,
      freeze,
      end: sum((id) => row.end?.players[id]?.credits),
      change: start === null || freeze === null ? null : freeze - start,
      value: sum((id) => row.freeze?.players[id]?.value),
      spent: sum((id) => row.spend?.[id]),
      outcome:
        !winner || !people.some((p) => p.teamId === winner)
          ? "Unknown"
          : winner === team
            ? "Win"
            : "Loss",
      moves: row.moves.filter((m) => members.some((p) => p.id === m.player)),
      points: members.map((p) => ({
        person: p,
        start: row.start?.players[p.id],
        freeze: row.freeze?.players[p.id],
        end: row.end?.players[p.id],
        retained: row.retained?.[p.id],
      })),
      evidence: row,
    };
  });
}
