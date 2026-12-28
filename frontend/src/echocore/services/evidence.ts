import type { Entry, Scope } from "../selection/state";
import { routeRequest } from "./transport";

export type SeriesRef = Pick<
  Entry,
  "source" | "id" | "version" | "date" | "names" | "evidence"
>;
export type Owner = { team: string; module: string };

const identical = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

function sameSeries(m: Entry, ref: SeriesRef) {
  return (
    m.id === ref.id &&
    m.source === ref.source &&
    !!m.version &&
    m.version === ref.version &&
    m.date === ref.date &&
    m.evidence === ref.evidence &&
    identical(m.names, ref.names)
  );
}

// A link is a reference to one immutable membership. Never fetch its URL.
// The server verifies the owner and effective grant again on each scope read.
export function resolveMember(scope: Scope, ref: SeriesRef, owner?: Owner) {
  if (
    !/^[a-z0-9._-]+$/i.test(ref.id) ||
    ref.id.includes("..") ||
    ref.evidence !== "/api/v1/evidence/" + ref.id
  )
    throw Error("409");
  for (const team of scope.request.teams) {
    if (owner && owner.team !== team) continue;
    const groups = scope.teams[team]?.modules;
    for (const module of Object.keys(groups ?? {})) {
      if (owner && owner.module !== module) continue;
      const sample = groups[module];
      const rows = sample.selected.filter((m) => m.id === ref.id);
      if (!rows.length) continue;
      if (rows.length !== 1 || !sameSeries(rows[0], ref)) throw Error("409");
      return { team, module, sample, row: rows[0] };
    }
  }
  throw Error("409");
}

export async function openMember(
  scope: Scope,
  ref: SeriesRef,
  signal: AbortSignal,
  owner?: Owner,
) {
  const prior = resolveMember(scope, ref, owner);
  const current = await routeRequest(
    { origin: "server", command: "restore", input: { id: scope.id } },
    signal,
  );
  signal.throwIfAborted();
  if (
    current.id !== scope.id ||
    current.request.revision !== scope.request.revision ||
    !identical(current.request.teams, scope.request.teams) ||
    !identical(current.request.modules, scope.request.modules)
  )
    throw Error("409");
  const next = resolveMember(current, ref, prior);
  for (const key of ["mapIds", "games", "orderedMapIds", "teamIds"] as const) {
    if (!identical(next.row[key], prior.row[key])) throw Error("409");
  }
  if (
    !identical(
      next.row.maps?.map((m) => m.id),
      prior.row.maps?.map((m) => m.id),
    )
  )
    throw Error("409");
  return next;
}
