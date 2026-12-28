import { get } from "../../api";
import type { Job } from "../services/updates";
import type { Scope } from "../selection/state";
import type { Link } from "../replay/identity";
import type { Page, HeatFilter } from "../../device-tactics";
import type { Observations } from "../../phase7";

// Named death links originate in the authorized compact opportunity index.
// Plain round and heat links carry only an ordinal, checked against the round size.
export function validReference(
  link: Link,
  rows: readonly Link[] | undefined,
  events: number,
) {
  const { sid, mapId, round, index, eventId } = link;
  if (!Number.isSafeInteger(events) || events < 1) return false;
  if (
    index != null &&
    (!Number.isSafeInteger(index) || index < 0 || index >= events)
  )
    return false;
  if (eventId == null) return true;
  return (
    !!eventId &&
    index != null &&
    !!rows?.some(
      (r) =>
        r.sid === sid &&
        r.mapId === mapId &&
        r.round === round &&
        r.index === index &&
        r.eventId === eventId,
    )
  );
}

export type Stamp = {
  origin: "device";
  runId: string;
  generation: number;
  policyRevision: string;
  scopeRevision: string | null;
};
export function sameRun(expected: Stamp, actual: Stamp | undefined) {
  return (
    !!actual &&
    actual.origin === "device" &&
    expected.generation === actual.generation &&
    expected.policyRevision === actual.policyRevision &&
    expected.runId === actual.runId &&
    expected.scopeRevision === actual.scopeRevision
  );
}
export type Command =
  | "swap"
  | "scope"
  | "open"
  | "clear"
  | "view"
  | "connect"
  | "health"
  | "repair"
  | "renew"
  | "directory"
  | "findings"
  | "observations"
  | "scout"
  | "tactics"
  | "phase7"
  | "economy"
  | "moment";
export type Reader = {
  call<T>(cmd: Command, value: unknown, signal?: AbortSignal): Promise<T>;
};

type DeviceOperations = {
  moment: [Link, Link];
  tactics: [
    {
      sid: string;
      mapId: string;
      filter: HeatFilter;
      offset: number;
      branch?: number[];
    },
    Page,
  ];
  phase7: [Record<string, never>, Observations];
};
type ServerOperations = {
  job: [{ id: string; revision?: number }, Job];
  restore: [{ id: string }, Scope];
  submit: [{ id: string; key: string }, { id: string }];
  cancel: [{ id: string; revision?: number }, unknown];
  retry: [{ id: string; revision?: number }, unknown];
};
type Local = {
  [K in keyof DeviceOperations]: {
    origin: "device";
    client: Reader;
    command: K;
    input: DeviceOperations[K][0];
  };
}[keyof DeviceOperations];
type Server = {
  [K in keyof ServerOperations]: {
    origin: "server";
    command: K;
    input: ServerOperations[K][0];
  };
}[keyof ServerOperations];
type Result<R extends Local | Server> = R extends Local
  ? DeviceOperations[R["command"]][1]
  : R extends Server
    ? ServerOperations[R["command"]][1]
    : never;
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

// Construct the server projection here. Never spread a device request into a URL or body.
export async function routeRequest<R extends Local | Server>(
  request: R,
  signal?: AbortSignal,
): Promise<Result<R>> {
  signal?.throwIfAborted();
  const r: Local | Server = request;
  if (r.origin === "device") {
    if (!["moment", "tactics", "phase7"].includes(r.command))
      throw Error("403");
    return r.client.call<Result<R>>(r.command, r.input, signal);
  }
  if (r.origin !== "server" || "client" in r || !uuid.test(r.input.id))
    throw Error("403");
  const id = r.input.id;
  const path = "/jobs/" + id;
  const rev = "revision" in r.input ? r.input.revision : undefined;
  if (rev != null && (!Number.isSafeInteger(rev) || rev < 0))
    throw Error("409");
  const query = rev == null ? "" : "?revision=" + rev;
  switch (r.command) {
    case "submit":
      if (!uuid.test(r.input.key)) throw Error("403");
      return get("/jobs", signal, { scope_id: id, request_key: r.input.key });
    case "restore":
      return get("/scopes/" + id, signal);
    case "job":
      return get(path + query, signal);
    case "cancel":
    case "retry":
      return get(path + "/" + r.command + query, signal, {});
    default:
      throw Error("403");
  }
}

import type { Query } from "../../device-scope";
import type { Row } from "../selection/model";
export type Preview = {
  revision: string;
  samples: Record<
    string,
    Record<
      string,
      {
        requested: number;
        available: number;
        unresolved: number;
        selected: {
          id: string;
          date: string;
          maps: string[];
          missing: Record<string, string>;
        }[];
      }
    >
  >;
};
export async function historyRows(team: string, signal: AbortSignal) {
  if (!team || team.startsWith("device:")) throw Error("403");
  let cursor: string | null = null;
  const rows: Row[] = [];
  do {
    const page: { matches: Row[]; nextCursor: string | null } = await get(
      "/scouting/matches",
      signal,
      { team, limit: 25, cursor },
    );
    rows.push(...page.matches);
    cursor = page.nextCursor;
  } while (cursor);
  return rows;
}
export function selectionRead<T extends "preview" | "resolve">(
  operation: T,
  q: Query,
  signal: AbortSignal,
) {
  const {
    teams,
    cohorts,
    modules,
    n,
    mode,
    custom,
    shared,
    relationship,
    focus,
    search_id,
    revision,
  } = q;
  if (
    !cohorts ||
    teams.some((k) => k.startsWith("device:") || !Object.hasOwn(cohorts, k)) ||
    Object.keys(cohorts).length !== teams.length
  )
    throw Error("403");
  return get<T extends "preview" ? Preview : Scope>(
    operation === "preview" ? "/selection/preview" : "/scopes/resolve",
    signal,
    {
      teams,
      cohorts,
      modules,
      n,
      mode,
      custom,
      shared,
      relationship,
      focus,
      search_id,
      revision,
    },
  );
}
