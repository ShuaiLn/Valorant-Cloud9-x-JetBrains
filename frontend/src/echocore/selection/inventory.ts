import type { Entry, Scope } from "./state";
import type { GameRow, Row } from "./model";
import { get } from "../../api";

export type Inventory = Row & { missing?: string[]; conflict?: boolean };

function ordered(entry: Entry) {
  const membership = entry.mapIds ?? entry.games;
  return (
    entry.orderedMapIds?.filter(
      (id) => !membership || membership.includes(id),
    ) ??
    membership ??
    entry.maps?.map((map) => map.id) ??
    []
  );
}

function signature(game: GameRow) {
  return JSON.stringify([
    game.name,
    game.patch,
    game.participantIds,
    game.names,
    game.scores,
    game.score,
  ]);
}

// A module can contribute a subset of a series. Only the frozen membership
// defines eligible IDs. Neither the foreground page nor the asset list does.
export function inventory(scope: Scope, team: string): Inventory[] {
  const series = new Map<string, Entry[]>();
  for (const group of Object.values(scope.teams[team]?.modules ?? {})) {
    for (const row of group.selected) {
      const rows = series.get(row.id) ?? [];
      rows.push(row);
      series.set(row.id, rows);
    }
  }
  return Array.from(series.values(), (rows) => {
    const [first] = rows;
    const games = new Map<string, GameRow>();
    const expected = new Set(rows.flatMap(ordered));
    let conflict = false;
    for (const row of rows) {
      if (
        first.source !== row.source ||
        first.version !== row.version ||
        first.start !== row.start ||
        first.date !== row.date ||
        JSON.stringify(first.names) !== JSON.stringify(row.names)
      )
        conflict = true;
      for (const game of row.maps ?? []) {
        const seen = games.get(game.id);
        if (
          !expected.has(game.id) ||
          (seen && signature(seen) !== signature(game))
        )
          conflict = true;
        games.set(game.id, game);
      }
    }
    const order = [
      ...new Set([
        ...rows.flatMap((row) => row.orderedMapIds ?? []),
        ...expected,
      ]),
    ].filter((id) => expected.has(id));
    return {
      ...first,
      conflict,
      maps: conflict ? [] : order.flatMap((id) => games.get(id) ?? []),
      missing: order.filter((id) => !games.has(id)),
    };
  });
}

export type Member = {
  team: string;
  module: string;
  order: number;
  series: string;
  start: string;
  map: GameRow | null;
};

export function reconcile(scope: Scope, team: string, members: Member[]) {
  const group = scope.teams[team];
  const modules = { ...group.modules };
  let changed = false;
  for (const member of members) {
    const sample = modules[member.module];
    const entry = sample?.selected[member.order];
    const game = member.map;
    if (
      member.team !== team ||
      !Number.isSafeInteger(member.order) ||
      !entry ||
      entry.id !== member.series ||
      entry.start !== member.start ||
      (game && (!game.name || !ordered(entry).includes(game.id)))
    )
      throw Error("Selection changed");
    if (!game) continue;
    const existing = entry.maps?.find((m) => m.id === game.id);
    if (existing) {
      if (signature(existing) !== signature(game))
        throw Error("Selection changed");
      continue;
    }
    const selected = [...sample.selected];
    const byId = new Map((entry.maps ?? []).map((m) => [m.id, m]));
    byId.set(game.id, game);
    selected[member.order] = {
      ...entry,
      maps: ordered(entry).flatMap((id) => byId.get(id) ?? []),
    };
    modules[member.module] = { ...sample, selected };
    changed = true;
  }
  return changed
    ? { ...scope, teams: { ...scope.teams, [team]: { ...group, modules } } }
    : scope;
}

export async function readInventory(
  scope: Scope,
  team: string,
  signal: AbortSignal,
  publish: (from: Scope, to: Scope) => void,
) {
  const revision = scope.request.revision;
  if (!revision) throw Error("No frozen revision");
  const params = new URLSearchParams({ revision, team, limit: "100" });
  let version: string | undefined;
  const seen = new Set<string>();
  let current = scope;
  while (true) {
    const page = await get<{
      revision: string;
      members: Member[];
      nextCursor: string | null;
    }>(
      "/scopes/" +
        scope.id +
        "/members?" +
        params.toString().replaceAll("+", "%20"),
      AbortSignal.any([signal, AbortSignal.timeout(75000)]),
    );
    signal.throwIfAborted();
    if (
      !page.revision ||
      (version && page.revision !== version) ||
      page.members.length > 100 ||
      (page.nextCursor && (!page.members.length || seen.has(page.nextCursor)))
    )
      throw Error("Selection changed");
    version = page.revision;
    const next = reconcile(current, team, page.members);
    if (next !== current) publish(current, next);
    current = next;
    if (
      !page.nextCursor ||
      !inventory(current, team).some((row) => row.missing?.length)
    )
      return;
    seen.add(page.nextCursor);
    params.set("cursor", page.nextCursor);
  }
}
