import type { Scope } from "../selection/state";
import type { Query, Assignment, Game } from "../../device-scope";
import type { Page } from "../replay/model";
import { validatePage } from "../replay";
import type { Reader } from "./transport";
import { get } from "../../api";
import { prepareAxis } from "../replay/prepareAxis";

export type PreparationStage =
  | "resolve"
  | "device.grant"
  | "device.cache"
  | "device.decode"
  | "device.store"
  | "device.scope"
  | "device.open"
  | "device.replay"
  | "server.overview"
  | "server.quality"
  | "server.replay"
  | "commit";

const recovery = {
  timeout: "The request timed out. Check your connection and retry.",
  source: "Couldn’t load match events. Check your connection and retry.",
  quota:
    "The source limit was reached. Wait for the limit to reset or select fewer matches.",
  storage:
    "The browser couldn’t store this match. Free some space or try a smaller selection.",
  integrity: "Match data failed verification. Retry with the original source.",
  access: "Access expired or was denied. Check permissions and sign in again.",
  stale: "The selection changed. Review the matches and refresh the history.",
  invalid:
    "The match data couldn’t be verified. Review your matches or try another selection.",
  server:
    "The analysis service is unavailable. Check your connection and retry.",
  worker: "On-device processing stopped. Retry or reopen the workspace.",
  interrupted: "Preparation was interrupted. Retry to continue.",
};

// Keep exceptions, response bodies, source identifiers and URLs out of diagnostics.
export function preparationFailure(error: unknown, stage: PreparationStage) {
  const code = error instanceof Error ? error.message : "";
  const raw =
    error instanceof Error && "status" in error ? error.status : Number(code);
  const status =
    typeof raw === "number" && Number.isInteger(raw) && raw >= 400 && raw <= 599
      ? raw
      : undefined;
  function classify(): keyof typeof recovery {
    if (error instanceof DOMException && error.name === "TimeoutError")
      return "timeout";
    if (["expired", "rights", "401", "403"].includes(code)) return "access";
    if (
      ["409", "Selection changed", "Scope changed", "Summary changed"].includes(
        code,
      )
    )
      return "stale";
    if (code === "429") return "quota";
    if (["422", "No eligible membership", "Coverage incomplete"].includes(code))
      return "invalid";
    if (Object.hasOwn(recovery, code)) return code as keyof typeof recovery;
    if (stage.startsWith("device.")) return "worker";
    return stage === "commit" ? "interrupted" : "server";
  }
  const category = classify();
  return { category, status, message: recovery[category] };
}

// Give each HTTP read its own deadline, independent of the lifetime of the
// selection. Timing out a request must not look like a user cancellation.
export function preparationSignal(signal: AbortSignal) {
  return AbortSignal.any([signal, AbortSignal.timeout(75000)]);
}
function serverRead<T>(path: string, signal: AbortSignal) {
  return get<T>(path, preparationSignal(signal));
}

export type PreparedSeries = {
  swap?: string;
  compact?: boolean;
  retained: string[];
  index: {
    sid: string;
    version: string;
    frames: number;
    full: number;
    gaps: number;
    stats: Record<string, string>[];
    maps: Game[];
  };
  usage: number;
  received: number;
  attempts: number;
  reused: boolean;
};

export type InitialFrame = { opened: PreparedSeries; page: Page; path: string };
export type Ready = {
  server?: Scope;
  local?: Query;
  roles: Readonly<Record<string, "own" | "opponent">>;
  frame?: InitialFrame;
  target?: { team: string; sid: string; mapId?: string; round?: number };
};

// Transfer the first validated responses to their mounted consumers once.
// A restored scope object never inherits the previous session's handoff.
const handoffs = new WeakMap<
  Scope,
  { until: number; reads: Map<string, unknown> }
>();

export async function preparedRead<T>(
  scope: Scope,
  path: string,
  signal: AbortSignal,
): Promise<T> {
  signal.throwIfAborted();
  const item = handoffs.get(scope);
  if (item && performance.now() < item.until && item.reads.has(path)) {
    const value = item.reads.get(path) as T;
    item.reads.delete(path);
    return value;
  }
  return get<T>(path, signal);
}

export async function stageServer(
  scope: Scope,
  signal: AbortSignal,
  includeReplay: boolean,
  requested?: { team: string; sid: string; mapId?: string },
  stage?: (value: PreparationStage) => void,
  preferred?: { team: string; sid: string; mapId?: string },
) {
  const reads = new Map<string, unknown>();
  let target: Ready["target"];
  const intent = requested ?? preferred;
  let summary: Ready["target"];
  if (includeReplay) {
    outer: for (const team of scope.request.teams) {
      for (const [module, group] of Object.entries(scope.teams[team].modules)) {
        for (const entry of group.selected) {
          if (
            intent &&
            (intent.team !== team ||
              intent.sid !== entry.id ||
              (intent.mapId &&
                !entry.maps?.some((map) => map.id === intent.mapId)))
          )
            continue;
          if (
            entry.source !== "GRID Starter" ||
            entry.coverage.features.positions !== "Available"
          ) {
            if (preferred)
              summary = {
                ...preferred,
                mapId: preferred.mapId ?? entry.maps?.[0]?.id,
              };
            continue;
          }
          const path =
            "/analysis/" +
            scope.id +
            "/quality?" +
            new URLSearchParams({ team, module, matchId: entry.id })
              .toString()
              .replaceAll("+", "%20");
          stage?.("server.quality");
          const quality = await serverRead<{
            scopeId: string;
            matchId: string;
            sourceVersions: string[];
            team: string;
            module: string;
            date: string;
            maps: {
              mapId: string;
              name: string;
              rounds: number[];
              patch?: string;
            }[];
          }>(path, signal);
          if (
            quality.scopeId !== scope.id ||
            quality.matchId !== entry.id ||
            quality.team !== team ||
            quality.module !== module ||
            quality.date !== entry.date ||
            quality.sourceVersions[0] !== entry.source ||
            quality.sourceVersions[1] !== entry.version
          )
            throw Error("Scope changed");
          const game = quality.maps.find(
            (m) =>
              m.rounds.length &&
              (!intent?.mapId || intent.mapId === m.mapId) &&
              (!entry.maps?.length || entry.maps.some((v) => v.id === m.mapId)),
          );
          if (!game) continue;
          const expected = entry.maps?.find((m) => m.id === game.mapId);
          if (
            (expected?.patch && expected.patch !== game.patch) ||
            (expected?.name && expected.name !== game.name)
          )
            throw Error("Scope changed");
          const round = Math.min(...game.rounds);
          const query = new URLSearchParams({
            scopeId: scope.id,
            module,
            team,
            mapId: game.mapId,
            roundId: String(round),
          });
          const windowPath =
            "/matches/" +
            encodeURIComponent(entry.id) +
            "/replay/windows?" +
            query.toString().replaceAll("+", "%20") +
            "&start=0";
          stage?.("server.replay");
          const page = validatePage(
            await serverRead<Page>(windowPath, signal),
            0,
            {
              scopeId: scope.id,
              matchId: entry.id,
              mapId: game.mapId,
              roundId: round,
            },
          );
          if (!page.events.length) continue;
          const participants = expected?.participantIds ?? entry.participants;
          if (
            page.sourceVersions[0] !== entry.source ||
            page.sourceVersions[1] !== entry.version ||
            (participants?.length &&
              (page.participants.some(
                (p) => !p.teamId || !participants.includes(p.teamId),
              ) ||
                participants.some(
                  (id) => !page.participants.some((p) => p.teamId === id),
                )))
          )
            throw Error("Scope changed");
          await prepareAxis(page, windowPath.slice(0, -8), serverRead, signal);
          target = { team, sid: entry.id, mapId: game.mapId, round };
          reads.set(path, quality);
          reads.set(windowPath, page);
          break outer;
        }
      }
    }
  }
  if (intent && !target && !summary) throw Error("Requested map unavailable");
  // An independent summary is not a prerequisite for a validated device replay.
  if (!requested && includeReplay && !target) {
    stage?.("server.overview");
    const first = scope.request.modules[0];
    const overview =
      "/analysis/" + scope.id + "/overview?module=" + encodeURIComponent(first);
    const result = await serverRead<{
      id: string;
      module: string;
      teams: { team: string }[];
    }>(overview, signal);
    if (
      result.id !== scope.id ||
      result.module !== first ||
      result.teams.length !== scope.request.teams.length ||
      result.teams.some((t, i) => t.team !== scope.request.teams[i])
    )
      throw Error("Summary changed");
    reads.set(overview, result);
  }
  signal.throwIfAborted();
  handoffs.set(scope, { until: performance.now() + 5000, reads });
  setTimeout(() => reads.clear(), 5000);
  return target ?? summary;
}

export function teamRoles(own: string, opponent: string): Ready["roles"] {
  if (!opponent || own === opponent) throw Error("Invalid participants");
  return Object.freeze({
    ...(own ? { [own]: "own" as const } : {}),
    [opponent]: "opponent",
  });
}

export function orderedTeams(ids: string[], roles?: Ready["roles"]) {
  return roles
    ? [...ids].sort(
        (a, b) => Number(roles[b] === "own") - Number(roles[a] === "own"),
      )
    : ids;
}

export function initialPath(sid: string, map: string, round: number) {
  const query = new URLSearchParams({
    scopeId: "device",
    module: "device",
    team: "device",
    mapId: map,
    roundId: String(round),
  });
  return (
    "/matches/" +
    encodeURIComponent(sid) +
    "/replay/windows?" +
    query.toString().replaceAll("+", "%20") +
    "&start=0"
  );
}

// Resolve evidence-dependent filters before freezing the final unit count.
// Reuse compact products and keep at most one full series in the Worker.
export async function stageDevice(
  reader: Reader,
  signal: AbortSignal,
  samples: () => Assignment[],
  reports: Map<string, Game[]>,
  serverIds: string[],
  run: Pick<
    ReturnType<Preparation<Ready>["begin"]>,
    "resolve" | "record" | "stage"
  >,
  needsEvents: (member: Assignment) => boolean = (a) => a.module !== "Results",
  requested?: { sid?: string; mapId?: string; round?: number; patch?: string },
) {
  let selected = samples();
  const resolved = new Map<string, PreparedSeries>();
  let probes = 0;
  while (selected.some((a) => a.pending)) {
    const sid = selected.find((a) => a.pending)!.sid;
    if (reports.has(sid) || ++probes > 50) throw Error("Coverage incomplete");
    run.stage("device.scope");
    await reader.call("scope", selected, signal);
    run.stage("device.open");
    const opened = await reader.call<PreparedSeries>(
      "open",
      { sid, compact: true },
      signal,
    );
    signal.throwIfAborted();
    if (opened.index.sid !== sid) throw Error("Selection changed");
    reports.set(sid, opened.index.maps);
    resolved.clear();
    if (!opened.compact) resolved.set(sid, opened);
    selected = samples();
  }
  if (!selected.length) throw Error("No eligible membership");
  const ids = [...new Set(selected.map((a) => a.sid))];
  const compact = new Set(selected.filter(needsEvents).map((a) => a.sid));
  // Keep the first playable series resident. A result from the directory is
  // already complete for a results-only member. Other modules need their own
  // disposition before the workspace is entered.
  run.resolve([
    ...serverIds,
    ...ids.map((id) => "device/" + id),
    "projection",
    ...(serverIds.length ? ["serverProjection"] : []),
  ]);
  serverIds.forEach(run.record);
  run.stage("device.scope");
  await reader.call("scope", selected, signal);
  run.stage("device.open");
  // Latest Actual can use a directory result without full telemetry. Subsequent
  // replay windows are loaded lazily under this same membership.
  const playable = (sid: string, maps: Game[]) =>
    selected
      .filter((a) => a.sid === sid)
      .map((a) => maps.find((m) => m.mapId === a.mapId))
      .find((m) => m?.rounds.length && m.participants.length === 10);
  if (
    requested?.sid &&
    !selected.some(
      (m) =>
        m.sid === requested.sid &&
        (!requested.mapId || m.mapId === requested.mapId),
    )
  )
    throw Error("Selection changed");
  const first =
    requested?.sid ??
    ids.find((sid) => !reports.has(sid) || playable(sid, reports.get(sid)!));
  for (const id of ids) {
    if (compact.has(id) && id !== first && !reports.has(id)) {
      const row = await reader.call<PreparedSeries>(
        "open",
        { sid: id, compact: true },
        signal,
      );
      signal.throwIfAborted();
      if (row.index.sid !== id) throw Error("Selection changed");
      reports.set(id, row.index.maps);
      if (!row.compact) resolved.clear();
    }
    if (!compact.has(id) || id !== first) run.record("device/" + id);
  }
  for (const sid of requested?.sid ? [requested.sid] : ids) {
    if (reports.has(sid) && !playable(sid, reports.get(sid)!)) continue;
    const opened =
      resolved.get(sid) ??
      (await reader.call<PreparedSeries>(
        "open",
        { sid, compact: false, defer: true },
        signal,
      ));
    resolved.clear();
    signal.throwIfAborted();
    if (opened.index.sid !== sid || opened.compact)
      throw Error("Series unavailable");
    reports.set(sid, opened.index.maps);
    run.record("device/" + sid);
    const game = requested?.mapId
      ? opened.index.maps.find((m) => m.mapId === requested.mapId)
      : playable(sid, opened.index.maps);
    if (
      requested?.sid &&
      (!game ||
        (requested.patch !== undefined && game.patch !== requested.patch))
    )
      throw Error("Selection changed");
    if (!game) continue;
    run.stage("device.replay");
    const frame = await stageWindow(
      reader,
      opened,
      game,
      signal,
      requested?.round,
    );
    run.record("projection");
    return frame;
  }
  if (requested?.sid) throw Error("Series unavailable");
  run.record("projection");
  return undefined;
}

export async function stageWindow(
  reader: Reader,
  opened: PreparedSeries,
  game: Game,
  signal: AbortSignal,
  requestedRound?: number,
) {
  if (
    opened.compact ||
    !game.rounds.length ||
    !opened.index.maps.includes(game)
  )
    throw Error("Full replay required");
  const round = requestedRound ?? Math.min(...game.rounds);
  if (!game.rounds.includes(round)) throw Error("Selection changed");
  const path = initialPath(opened.index.sid, game.mapId, round);
  const swap = opened.swap;
  const packet = (path: string) => (swap ? { path, swap } : path);
  try {
    const page = validatePage(
      await reader.call<Page>("view", packet(path), signal),
      0,
      {
        scopeId: "device",
        matchId: opened.index.sid,
        mapId: game.mapId,
        roundId: round,
      },
    );
    signal.throwIfAborted();
    if (!page.events.length || !page.mask) throw Error("Window missing");
    await prepareAxis(
      page,
      path.slice(0, -8),
      (key, abort) => reader.call("view", packet(key), abort),
      signal,
    );
    signal.throwIfAborted();
    if (swap)
      await reader.call("swap", { id: swap, sid: opened.index.sid }, signal);
    return { opened, page, path };
  } catch (error) {
    if (swap)
      void reader.call("swap", { id: swap, drop: true }).catch(() => {});
    throw error;
  }
}

/** Own one pending generation and one authorized presentation per workspace. */
export class Preparation<T> {
  private pending?: AbortController;
  private committed?: { key: string; value: T; allowed: () => boolean };
  private completed = new Set<string>();
  private manifest = "";

  get displayed() {
    if (!this.committed?.allowed()) this.committed = undefined;
    return this.committed?.value;
  }

  cancel() {
    this.pending?.abort();
    this.pending = undefined;
  }

  purge() {
    this.cancel();
    this.committed = undefined;
    this.completed.clear();
    this.manifest = "";
  }

  // key includes rights, environment, scope digest, methods, masks and clocks.
  begin(
    key: string,
    allowed: () => boolean,
    report: (n: number) => void,
    stage: (value: PreparationStage) => void = () => {},
  ) {
    this.cancel();
    const run = new AbortController();
    this.pending = run;
    const check = () => {
      run.signal.throwIfAborted();
      if (!allowed()) {
        this.purge();
        throw new DOMException("Access expired", "NotAllowedError");
      }
    };
    check();
    report(0);
    let units: Set<string> | undefined;
    const update = () => {
      if (!units) throw Error("Resolve membership first");
      report(
        Math.min(
          99,
          Math.floor((100 * (1 + this.completed.size)) / (units.size + 2)),
        ),
      );
    };
    return {
      stage: (value: PreparationStage) => {
        check();
        stage(value);
      },
      cancel: () => {
        if (this.pending === run) this.cancel();
      },
      signal: run.signal,
      resolve: (ids: string[]) => {
        check();
        if (units || !ids.length) throw Error("Invalid membership");
        units = new Set(ids);
        const signature = JSON.stringify([key, [...units]]);
        if (signature !== this.manifest) this.completed.clear();
        this.manifest = signature;
        update();
      },
      record: (id: string) => {
        check();
        if (!units?.has(id)) throw Error("Unexpected unit");
        if (this.completed.has(id)) return;
        this.completed.add(id);
        update();
      },
      commit: (value: T) => {
        check();
        if (
          !units ||
          units.size !== this.completed.size ||
          this.pending !== run
        )
          throw Error("Presentation incomplete");
        this.committed = { key, value, allowed };
        this.pending = undefined;
        run.abort();
        report(100);
      },
    };
  }
}
