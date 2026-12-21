import type { Frame, Page } from "./model";
export type Mark = Pick<
  Frame,
  | "eventId"
  | "tickNs"
  | "time"
  | "sequence"
  | "ordinal"
  | "type"
  | "role"
  | "action"
  | "session"
  | "order"
  | "paused"
  | "break"
  | "elapsedMs"
> & {
  positions?: string[];
  samples?: Frame["lanes"];
  lifeSupport?: Frame["lifeSupport"];
  full?: boolean;
  lifeBreaks?: string[];
  objectiveConflict?: boolean;
};
export type Tick = Mark & { index: number; fraction: number };
export function label(e: Mark) {
  const words = String(
    e.action.objective || e.action.ability || e.role || e.type,
  )
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_ ]+/g, " ")
    .trim();
  return words.charAt(0).toUpperCase() + words.slice(1).toLowerCase();
}
export const category = (e: Mark) =>
  e.type === "team-won-round"
    ? "Outcome"
    : e.role ||
      (/equip|purchase|weapon/i.test(e.type) ? "Equipment" : "Observation");
export function scale(events: Mark[]) {
  const first = BigInt(events[0].tickNs);
  const span = Number(BigInt(events.at(-1)!.tickNs) - first);
  const ordered =
    span > 0 &&
    events.every(
      (x, i) => !i || BigInt(events[i - 1].tickNs) <= BigInt(x.tickNs),
    );
  const ticks = events.map((x, index) => ({
    ...x,
    index,
    fraction: ordered ? Number(BigInt(x.tickNs) - first) / span : 0,
  }));
  const phases = [{ name: "Recorded interval", start: 0 }];
  for (const t of ticks) {
    const name =
      t.type === "round-ended-freezetime"
        ? "Live round"
        : t.action.objective === "Planted"
          ? "Post-plant"
          : t.type === "team-won-round"
            ? "Round decided"
            : null;
    if (!name || t.order === "Conflicting" || t.paused) continue;
    if (phases.at(-1)!.start === t.fraction) phases.pop();
    phases.push({ name, start: t.fraction });
  }
  return { ticks, ordered, phases, span };
}
export function nearest(ticks: Tick[], fraction: number) {
  const t = Math.min(1, Math.max(0, fraction));
  let a = 0,
    b = ticks.length - 1;
  while (a < b) {
    const mid = (a + b) >> 1;
    if (ticks[mid].fraction < t) a = mid + 1;
    else b = mid;
  }
  return a && t - ticks[a - 1].fraction < ticks[a].fraction - t ? a - 1 : a;
}
export function clusters(
  ticks: Tick[],
  width: number,
  chosen?: number,
  linked?: number,
) {
  const tier = (t: Tick) =>
    t.index === chosen
      ? 0
      : t.index === linked
        ? 1
        : ["Spike", "Outcome"].includes(category(t))
          ? 2
          : t.role === "Elimination"
            ? 3
            : ["Cast", "Equipment"].includes(category(t))
              ? 4
              : 5;
  const groups: { winner: Tick; items: Tick[] }[] = [];
  for (const t of ticks
    .filter((x) => tier(x) < 5)
    .sort(
      (a, b) =>
        tier(a) - tier(b) ||
        a.fraction - b.fraction ||
        a.ordinal - b.ordinal ||
        a.eventId.localeCompare(b.eventId),
    )) {
    const neighbor = groups.find(
      (g) => Math.abs(g.winner.fraction - t.fraction) * width < 44,
    );
    if (neighbor) neighbor.items.push(t);
    else groups.push({ winner: t, items: [t] });
  }
  for (const g of groups) g.items.sort((a, b) => a.index - b.index);
  return groups.sort((a, b) => a.winner.index - b.winner.index);
}
export function validatePage<T extends Mark>(
  p: Page<T>,
  start: number,
  identity: Pick<Page, "matchId" | "mapId" | "roundId" | "scopeId">,
  base?: Page<Mark>,
) {
  if (
    Object.entries(identity).some(([k, v]) => p[k as keyof Page<T>] !== v) ||
    p.start !== start ||
    (base &&
      (p.mask !== base.mask ||
        p.total !== base.total ||
        JSON.stringify(p.sourceVersions) !==
          JSON.stringify(base.sourceVersions) ||
        JSON.stringify(p.participants) !==
          JSON.stringify(base.participants))) ||
    (p.total != null &&
      (!Number.isSafeInteger(p.total) ||
        !p.events.length ||
        p.events.length > 100 ||
        start + p.events.length > p.total ||
        !!p.nextCursor !== start + p.events.length < p.total))
  )
    throw Error("Replay changed");
  return p;
}
