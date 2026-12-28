import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { routeRequest } from "./transport";
import type { Job, Match } from "../services/updates";
import type { Scope } from "../selection/state";

export function activeJob(jobs: Job[], selected: string, scope?: string) {
  return (
    jobs.find((j) => j.id === selected) ??
    jobs.find((j) => scope && j.scope_id === scope) ??
    jobs.find((j) => j.scope_id) ??
    jobs[0]
  );
}

// Only retain reader fields. Retry logs, failures and raw worker parameters
// must not enter React state, accessible text or cross-tab messages.
function project(job: Job): Job {
  const {
    id,
    revision,
    changed,
    created,
    scope_id,
    state,
    actions,
    label,
    completed,
    total,
  } = job;
  const samples = job.samples?.map(
    ({ team, module, requested, eligible, selected, reason }) => ({
      team,
      module,
      requested,
      eligible,
      selected,
      reason,
    }),
  );
  const matches = job.matches?.map((m) => {
    const {
      step,
      source,
      id,
      game,
      mapIds,
      names,
      version,
      state,
      date,
      samples,
      evidence,
      missing,
    } = m;
    const result = m.result && {
      cache: m.result.cache,
      scores: m.result.scores,
      dependencies: m.result.dependencies,
      maps: m.result.maps?.map(
        ({ map, wins, rounds, observations, roundWinsByTeam }) => ({
          map,
          wins,
          rounds,
          observations,
          roundWinsByTeam,
        }),
      ),
    };
    return {
      step,
      source,
      id,
      game,
      mapIds,
      names,
      version,
      state,
      date,
      samples,
      evidence,
      missing,
      result,
    };
  });
  const result = Array.isArray(job.result?.matches)
    ? {
        rounds: job.result.rounds,
        matches: job.result.matches.map(({ id, ms, teams, wins, rounds }) => ({
          id,
          ms,
          teams,
          wins,
          rounds,
        })),
      }
    : undefined;
  return {
    id,
    revision,
    changed,
    created,
    scope_id,
    state,
    actions,
    label,
    completed,
    total,
    matches,
    samples,
    result,
    ...("scenario" in job ? { scenario: true } : {}),
  };
}
export function mergeJobs(current: Job[], delta: Job[]) {
  const jobs = new Map(current.map((j) => [j.id, j]));
  for (const next of delta) {
    const prior = jobs.get(next.id);
    if (
      prior &&
      next.revision != null &&
      prior.revision != null &&
      next.revision < prior.revision
    )
      continue;
    if (prior?.changed && next.changed && next.changed < prior.changed)
      continue;
    jobs.set(next.id, project(next));
  }
  return [...jobs.values()].sort((a, b) => b.created.localeCompare(a.created));
}

export async function readJob(id: string, signal: AbortSignal, expected?: Job) {
  const revision = expected?.revision;
  const job = await routeRequest(
    { origin: "server", command: "job", input: { id, revision } },
    signal,
  );
  if (job.id !== id || job.label === "Source unavailable") throw Error("403");
  if (
    expected &&
    (job.scope_id !== expected.scope_id ||
      job.changed !== expected.changed ||
      job.revision !== revision)
  )
    throw Error("409");
  return project(job);
}
export function member(scope: Scope, job: Job, m: Match) {
  const groups = Object.entries(m.samples ?? {});
  return (
    job.scope_id === scope.id &&
    groups.length > 0 &&
    groups.every(
      ([team, modules]) =>
        modules.length > 0 &&
        modules.every((module) =>
          scope.teams[team]?.modules[module]?.selected.some(
            (row) =>
              row.date === m.date &&
              JSON.stringify(row.names) === JSON.stringify(m.names) &&
              row.id === m.id &&
              row.version === m.version &&
              row.source === m.source &&
              row.evidence === m.evidence &&
              JSON.stringify(row.mapIds ?? []) ===
                JSON.stringify(m.mapIds ?? []) &&
              (m.game ? row.games?.includes(m.game) : !row.games?.length),
          ),
        ),
    )
  );
}
export async function frozen(job: Job, signal: AbortSignal) {
  if (!job.scope_id) throw Error("403");
  const scope = await routeRequest(
    { origin: "server", command: "restore", input: { id: job.scope_id } },
    signal,
  );
  if (
    scope.id !== job.scope_id ||
    !job.matches?.length ||
    !job.matches.every((m) => member(scope, job, m))
  )
    throw Error("409");
  return scope;
}
export async function evidence(job: Job, match: Match, signal: AbortSignal) {
  const latest = await readJob(job.id, signal, job);
  const row = latest.matches?.find((r) => r.step === match.step);
  if (
    !row?.result ||
    row.date !== match.date ||
    JSON.stringify(row.names) !== JSON.stringify(match.names) ||
    row.id !== match.id ||
    row.version !== match.version ||
    row.game !== match.game ||
    row.source !== match.source ||
    row.evidence !== match.evidence ||
    row.evidence !== "/api/v1/evidence/" + row.id ||
    !/^\/api\/v1\/evidence\/[a-z0-9._-]+$/i.test(row.evidence) ||
    row.evidence.includes("..")
  )
    throw Error("409");
  await frozen(latest, signal);
  signal.throwIfAborted();
  return row;
}

type Read = (signal: AbortSignal) => Promise<void | (() => void)>;
export function useAction(identity: string) {
  const current = useRef<AbortController | null>(null);
  const [state, set] = useState<{
    label: string;
    error?: string;
    retry?: () => void;
    stop?: () => void;
  }>();
  useLayoutEffect(() => {
    set(undefined);
    return () => {
      current.current?.abort();
      current.current = null;
    };
  }, [identity]);
  function start(label: string, run: Read, write = false) {
    if (current.current) {
      if (write) return;
      current.current.abort();
    }
    const origin = document.activeElement;
    const restore = () => {
      if (origin instanceof HTMLElement && origin.isConnected)
        origin.focus({ preventScroll: true });
    };
    const controller = new AbortController();
    current.current = controller;
    const { signal } = controller;
    set({
      label,
      stop: write
        ? undefined
        : () => {
            controller.abort();
            current.current = null;
            restore();
            set({
              label: "Read cancelled",
              retry: () => {
                restore();
                start(label, run);
              },
            });
          },
    });
    void run(signal)
      .then((commit) => {
        if (signal.aborted) return;
        current.current = null;
        set(undefined);
        commit?.();
      })
      .catch((e) => {
        if (signal.aborted) return;
        current.current = null;
        const denied = [
          "401",
          "403",
          "404",
          "410",
          "invalid",
          "rights",
          "expired",
        ].includes(e.message);
        set({
          label,
          error:
            e.message === "cancelled"
              ? "Read cancelled."
              : denied
                ? "Access unavailable. Review source permissions."
                : e.message === "409"
                  ? "This result has changed. Refresh analysis history."
                  : "Connection interrupted. Your saved steps are safe.",
          retry:
            denied || e.message === "409"
              ? undefined
              : () => {
                  restore();
                  start(label, run, write);
                },
        });
      });
  }
  function cancel() {
    current.current?.abort();
    current.current = null;
    set(undefined);
  }
  return {
    cancel,
    start,
    busy: !!current.current,
    status: state && (
      <div className="ec-action">
        <span role="status">{state.error ?? state.label}</span>
        {state.stop && <button onClick={state.stop}>Cancel read</button>}
        {state.retry && <button onClick={state.retry}>Retry</button>}
      </div>
    ),
  };
}

// Keep the workspace mounted. A change of identity invalidates both the
// outstanding request and the value, including the render before effects run.
export function useReading<T>(
  key: string | null,
  label: string,
  load: (signal: AbortSignal) => Promise<T>,
) {
  const [item, save] = useState<{ key: string; value: T }>();
  const action = useAction(key ?? "");
  useEffect(() => {
    save(undefined);
    if (key == null) return;
    action.start(label, async (signal) => {
      const value = await load(signal);
      return () => save({ key, value });
    });
  }, [key]);
  return {
    data: key != null && item?.key === key ? item.value : undefined,
    status: action.status,
  };
}
