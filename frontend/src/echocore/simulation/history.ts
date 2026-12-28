import type { Input } from "../findings/merge";
import type { Ledger } from "../../economy";
import type { Life } from "../../observed";

type Raw = Record<string, any>;
type Amount = number | null;
const valid = (v: any): Amount =>
  Number.isSafeInteger(v) && v >= 0 ? v : null;
export function sum(values: Amount[]) {
  return values.length === 5 && values.every((v) => valid(v) !== null)
    ? values.reduce<number>((a, v) => a + v!, 0)
    : null;
}
export function snapshot(
  r: Input,
  events: Raw[],
  freeze: number,
  ledger?: Ledger,
) {
  const starts = events.filter((e) => e.type === "game-started-round");
  const first = starts.length === 1 ? starts[0] : undefined;
  const amount = (e: Raw | undefined, id: string, key: string) => {
    const v = e?.lanes?.[id]?.[key];
    return v?.[2] === "Exact" ? valid(v[0]) : null;
  };
  const opening = r.people.map(
    (p) =>
      valid(ledger?.start?.players[p.id]?.credits) ??
      amount(first, p.id, "money"),
  );

  const other = Object.keys(events[freeze]?.lanes ?? {}).filter(
    (id) => !r.people.some((p) => p.id === id),
  );
  const opponentValues = (key: string) =>
    sum(other.map((id) => amount(events[freeze], id, key)));
  const kills = events.filter((e) => e.type === "player-killed-player");
  const k = kills[0],
    i = events.indexOf(k);
  const prefix =
    k?.eventId &&
    freeze >= 0 &&
    i > freeze &&
    k.tickNs !== kills[1]?.tickNs &&
    !events
      .slice(0, i + 1)
      .some(
        (e) =>
          e.paused ||
          e.break === "Sequence gap" ||
          e.break === "Clock reversal" ||
          e.order === "Conflicting" ||
          e.objectiveConflict,
      );
  const living = (ids: string[]) =>
    sum(
      ids.map((id) => {
        const lane = k.lanes?.[id]?.alive;
        return lane?.[2] === "Exact" && typeof lane[0] === "boolean"
          ? Number(lane[0])
          : null;
      }),
    );
  const own = prefix ? living(r.people.map((p) => p.id)) : null,
    enemy = prefix ? living(other) : null;
  const ends = events.filter((e) => e.type === "team-won-round");
  const end = ends.length === 1 ? ends[0] : undefined;
  return {
    opening,
    otherMoney: opponentValues("money"),
    otherValue: opponentValues("loadoutValue"),
    otherStart: sum(other.map((id) => amount(first, id, "money"))),
    end: end?.time,
    prefix: prefix
      ? {
          index: i,
          eventId: String(k.eventId),
          time: k.time as string,
          alive: own != null && enemy != null ? own - enemy : null,
        }
      : undefined,
    spend: sum(r.people.map((p) => valid(ledger?.spend?.[p.id]))),
    openingEquipment: r.people.map(
      (p) => ledger?.start?.players[p.id]?.items ?? null,
    ),
    changes: ledger?.moves
      .filter((m) => r.people.some((p) => p.id === m.player))
      .map((m) => [m.player, m.action, m.item, m.price] as const),
    equipment: r.people.map(
      (p) => ledger?.freeze?.players[p.id]?.items ?? null,
    ),
  };
}
export function bindOutcomes(rows: Input[]) {
  // A partial map selection cannot establish the series cutoff.
  const ends = new Map<string, number>();
  for (const r of rows) {
    const last = Date.parse(r.contribution?.history?.end ?? "");
    ends.set(r.sid, Math.max(ends.get(r.sid) ?? -Infinity, last));
  }
  for (const r of rows) {
    const end = ends.get(r.sid);
    if (!r.contribution) continue;
    if (end != null && Number.isFinite(end)) r.contribution.seriesEnd = end;
    else delete r.contribution.seriesEnd;
  }
}
export function efficiency(
  rows: { kills: Amount; spend: Amount; value: Amount }[],
) {
  const ratio = (key: "spend" | "value") => {
    const paired = rows.filter(
      (r) => valid(r.kills) != null && valid(r[key]) != null,
    );
    const kills = paired.reduce((a, r) => a + r.kills!, 0),
      credits = paired.reduce((a, r) => a + r[key]!, 0);
    const value =
      key === "spend"
        ? kills
          ? credits / kills
          : null
        : credits
          ? (1000 * kills) / credits
          : null;
    return { value, n: paired.length };
  };
  return { actual: ratio("spend"), loadout: ratio("value") };
}
const known = (v: string) => !!v && !/^(unknown|unverified)$/i.test(v);
function identities(a: Life[], field: "id" | "agent") {
  const ids = a.map((p) => p[field]);
  return ids.length === 5 && ids.every(known) ? ids.sort() : null;
}
export function retrieval(rows: Input[]) {
  const games = new Map<string, Input[]>();
  const game = (r: Input) => JSON.stringify([r.sid, r.mapId, r.team]);
  for (const r of rows) {
    const key = game(r);
    if (!games.has(key)) games.set(key, []);
    games.get(key)!.push(r);
  }
  function features(r: Input) {
    const history = r.contribution?.history;
    const prefix = history?.prefix;
    if (
      !history ||
      !prefix?.eventId ||
      !known(r.map) ||
      !Number.isFinite(Date.parse(prefix.time))
    )
      return;
    const prev = games.get(game(r))!.filter((x) => x.round < r.round);
    const margin =
      prev.length === r.round - 1 &&
      new Set(prev.map((x) => x.round)).size === prev.length &&
      prev.every((x) => x.won != null && x.clean)
        ? prev.reduce((a, x) => a + (x.won ? 1 : -1), 0)
        : null;
    const value = sum((r.contribution?.balances ?? []).map((b) => b[1]));
    return {
      r,
      prefix,
      margin,
      value:
        value != null && history.otherValue != null
          ? value - history.otherValue
          : null,
      roster: identities(r.people, "id"),
      agents: identities(r.people, "agent"),
    };
  }
  const candidates = rows.map(features).filter((x) => !!x);
  const indexed = new Map(candidates.map((c) => [c.r, c]));
  return (query: Input) => {
    const q = indexed.get(query);
    if (!q) return [];
    const cutoff = Date.parse(q.prefix.time);
    const ranked = candidates
      .flatMap((c) => {
        const r = c.r,
          end = r.contribution?.seriesEnd;
        if (
          end == null ||
          r.sid === query.sid ||
          r.map.toLowerCase() !== query.map.toLowerCase() ||
          !r.clean ||
          !(end < cutoff && Date.parse(c.prefix.time) <= end)
        )
          return [];
        let support = 20,
          score = 20;
        function add(weight: number, v: number | null) {
          if (v != null) {
            support += weight;
            score += weight * v;
          }
        }
        function numeric(a: Amount, b: Amount, cap: number) {
          return a == null || b == null
            ? null
            : Math.max(0, 1 - Math.abs(a - b) / cap);
        }
        function overlap(a: string[] | null, b: string[] | null) {
          if (!a || !b) return null;
          const rest = b.slice();
          for (const x of a) {
            const i = rest.indexOf(x);
            if (i >= 0) rest.splice(i, 1);
          }
          return (a.length - rest.length) / (a.length + rest.length);
        }
        add(
          15,
          known(query.patch) && known(r.patch)
            ? Number(query.patch === r.patch)
            : null,
        );
        add(15, numeric(q.margin, c.margin, 13));
        add(20, numeric(q.prefix.alive, c.prefix.alive, 8));
        add(15, numeric(q.value, c.value, 30000));
        const roster = overlap(q.roster, c.roster);
        add(10, roster);
        add(5, overlap(q.agents, c.agents));
        if (support < 70) return [];
        const tier =
          !known(r.team) || !known(query.team) || r.team !== query.team
            ? 4
            : roster !== 1
              ? 3
              : known(r.opponent) && r.opponent === query.opponent
                ? 1
                : 2;
        return [
          {
            tier,
            score,
            support,
            end,
            sid: r.sid,
            mapId: r.mapId,
            round: r.round,
            ...c.prefix,
            name: r.name,
            outcome: r.won,
            side: r.side,
            patch: r.patch,
            team: r.team,
            value: c.value,
            date: r.date,
          },
        ];
      })
      .sort(
        (a, b) =>
          a.tier - b.tier ||
          b.score - a.score ||
          b.support - a.support ||
          b.end - a.end ||
          a.eventId.localeCompare(b.eventId),
      );
    const counts = new Map<string, number>(),
      tiers = [0, 0, 0, 0, 0],
      seen = new Set<string>();
    return ranked.filter((x) => {
      const id = JSON.stringify([x.sid, x.mapId, x.round]),
        n = counts.get(x.sid) ?? 0;
      if (n >= 2 || tiers[x.tier] >= 5 || seen.has(id)) return false;
      seen.add(id);
      counts.set(x.sid, n + 1);
      tiers[x.tier]++;
      return true;
    });
  };
}
