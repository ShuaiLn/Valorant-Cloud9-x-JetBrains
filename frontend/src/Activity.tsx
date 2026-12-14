import { useEffect, useRef, useState, useCallback } from "react";
import { get } from "./api";
import { Appearance, Feedback } from "./Access";

type Entry = {
  id: string;
  ms: number;
  teams: string[];
  wins: number[];
  rounds: number;
};
type Result = {
  cache?: { reused: number; processed: number };
  dependencies?: Record<string, { missing: string[] }>;
  maps?: {
    map: string;
    rounds: number;
    wins?: number[];
    observations?: Record<string, number>;
  }[];
  scores?: (number | null)[];
};
type Match = {
  id: string;
  game?: string;
  source: string;
  date: string;
  names: string[];
  state: string;
  evidence: string;
  missing: Record<string, string>;
  result?: Result;
  step: number;
};
export type Job = {
  id: string;
  state: string;
  label: string;
  actions: string[];
  created: string;
  scope_id?: string;
  samples?: {
    team: string;
    module: string;
    eligible: number;
    requested: number;
    selected: number;
    reason: string;
  }[];
  matches?: Match[];
  completed?: number;
  total?: number;
  result?: { matches: Entry[]; rounds: number };
};
type Notice = {
  id: string;
  job: string;
  issued: number;
  seen: boolean;
  message: string;
  announced: boolean;
  created: string;
};
type Feed = {
  jobs: Job[];
  notifications: Notice[];
  since: string;
  unread: number;
  more: boolean;
};
import type { Selection, Scope } from "./Explorer";

export function delay(jobs: Job[], hidden: boolean, now = Date.now()) {
  const active = jobs.filter(
    (j) => j.actions.includes("cancel") && j.state !== "PAUSED_BUDGET",
  );
  if (!active.length) return 0;
  if (hidden) return 60000;
  return active.some((j) => now - Date.parse(j.created) < 120000)
    ? 5000
    : 15000;
}
function merge<T extends { id: string }>(current: T[], delta: T[]) {
  const changed = new Map(delta.map((r) => [r.id, r]));
  return [...changed.values(), ...current.filter((r) => !changed.has(r.id))];
}
function sortJobs(rows: Job[]) {
  return rows.sort((a, b) => b.created.localeCompare(a.created));
}
export function useUpdates() {
  const [jobs, set] = useState<Job[]>([]),
    [notes, save] = useState<Notice[]>([]),
    [unread, count] = useState(0),
    [popup, announce] = useState<Notice[]>([]),
    [offline, fail] = useState(false);
  const cursor = useRef(""),
    inflight = useRef<Promise<void> | null>(null),
    queued = useRef(false);
  const channel = useRef<BroadcastChannel | null>(null);
  const refresh = useCallback((again = false) => {
    if (inflight.current) {
      if (again) queued.current = true;
      return inflight.current;
    }
    async function poll() {
      do {
        queued.current = false;
        const data = await get<Feed>(
          "/jobs/updates" + (cursor.current ? "?since=" + cursor.current : ""),
        );
        if (data.jobs.length) set((old) => sortJobs(merge(old, data.jobs)));
        if (data.notifications.length)
          save((old) =>
            merge(old, data.notifications).sort((a, b) => b.issued - a.issued),
          );
        count(data.unread);
        const items = data.notifications.filter((n) => !n.announced && !n.seen);
        if (items.length && !document.hidden) {
          const { accepted } = await get<{ accepted: string[] }>(
            "/notifications/read",
            undefined,
            { ids: items.map((n) => n.id), announce: true },
          );
          const winners = items.filter((n) => accepted.includes(n.id));
          if (winners.length) announce((old) => merge(old, winners));
        }
        if (items.length && document.hidden) {
          queued.current = false;
          break;
        }
        cursor.current = data.since;
        fail(false);
        if (data.more) queued.current = true;
      } while (queued.current);
    }
    inflight.current = poll()
      .catch(() => fail(true))
      .finally(() => {
        inflight.current = null;
      });
    return inflight.current;
  }, []);
  const changed = useCallback(() => {
    channel.current?.postMessage("refresh");
    return refresh(true);
  }, [refresh]);
  useEffect(() => {
    const check = () => {
      if (!document.hidden) void refresh();
    };
    const bus =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("match-room-updates")
        : null;
    channel.current = bus;
    if (bus) bus.onmessage = () => void refresh(true);
    void refresh();
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    window.addEventListener("popstate", check);
    return () => {
      bus?.close();
      channel.current = null;
      window.removeEventListener("focus", check);
      window.removeEventListener("online", check);
      window.removeEventListener("popstate", check);
    };
  }, [refresh]);
  useEffect(() => {
    let timer = 0,
      closed = false;
    const schedule = () => {
      clearTimeout(timer);
      if (closed) return;
      const interval =
        delay(jobs, document.hidden) ||
        (offline ? (document.hidden ? 60000 : 15000) : 0);
      if (interval)
        timer = window.setTimeout(
          () => void refresh().finally(schedule),
          interval,
        );
    };
    const visibility = () => {
      if (!document.hidden) void refresh();
      schedule();
    };
    schedule();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      closed = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [jobs, refresh, offline]);
  return {
    jobs,
    notes,
    unread,
    popup,
    offline,
    refresh,
    changed,
    dismiss: () => announce([]),
    save,
    set,
  };
}

function DataRows({ job }: { job: Job }) {
  return (
    <div
      className="scroll"
      tabIndex={0}
      role="region"
      aria-label="Match progress"
    >
      <table>
        <thead>
          <tr>
            <th>Match / source</th>
            <th>Date · UTC</th>
            <th>Progress</th>
            <th>Map · rounds · wins</th>
            <th>Cache reuse</th>
            <th>Evidence</th>
          </tr>
        </thead>
        <tbody>
          {job.matches?.map((m) => (
            <tr key={m.step}>
              <td>
                {m.names.join(" vs ")}
                <small>{m.source}</small>
              </td>
              <td>{m.date}</td>
              <td>
                {m.state.replaceAll("_", " ")}
                {Object.entries(m.missing).map(([k, v]) => (
                  <small key={k}>
                    {k} · {v}
                  </small>
                ))}
              </td>
              <td>
                {m.result?.maps?.map((g, i) => (
                  <div key={i}>
                    {g.map} · {g.rounds} ·{" "}
                    {g.wins?.join(" / ") ?? "See evidence"}
                    {g.observations && (
                      <small>
                        {Object.entries(g.observations)
                          .map(([k, n]) => k + " " + n)
                          .join(" · ")}
                      </small>
                    )}
                  </div>
                )) ??
                  m.result?.scores?.map((v) => v ?? "Unknown").join(" / ") ??
                  "Unavailable"}
              </td>
              <td>
                {m.result?.cache
                  ? m.result.cache.reused +
                    " reused · " +
                    m.result.cache.processed +
                    " processed"
                  : "Unknown"}
                {Object.entries(m.result?.dependencies || {}).map(
                  ([name, d]) => (
                    <small key={name}>
                      {name} ·{" "}
                      {d.missing.length
                        ? "Missing " + d.missing.join(", ")
                        : "Complete"}
                    </small>
                  ),
                )}
              </td>
              <td>
                <a href={m.evidence} target="_blank" rel="noreferrer">
                  Source record
                  <span className="sr"> for {m.names.join(" and ")}</span>
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Activity({
  feed,
  active,
  selection,
}: {
  selection: Selection;
  feed: ReturnType<typeof useUpdates>;
  active: boolean;
}) {
  const {
    jobs,
    notes,
    unread,
    popup,
    offline,
    refresh,
    changed,
    dismiss,
    save,
    set,
  } = feed;
  const [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [selected, select] = useState("");
  const [older, more] = useState(true);
  const [opened, markOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const job =
    jobs.find((j) => j.id === selected) ??
    jobs.find((j) => j.scope_id) ??
    jobs[0];
  const teams = selection.failed ? [] : selection.catalog?.teams;
  async function act(fn: () => Promise<void>) {
    wait(true);
    fail("");
    try {
      await fn();
    } catch {
      fail(
        "Could not complete this action. Check the available sources and try again.",
      );
    } finally {
      wait(false);
    }
  }
  async function submit(form: FormData) {
    const ids = [String(form.get("first")), String(form.get("second"))].filter(
      Boolean,
    );
    if (new Set(ids).size !== ids.length) {
      fail("Choose different teams or leave the second team empty.");
      return;
    }
    const scope = await get<{ id: string }>("/scopes/resolve", undefined, {
      teams: ids,
      n: Number(form.get("size")),
      modules: [
        "Results",
        "Round Outcomes",
        ...(form.has("utility") ? ["Utility Analysis"] : []),
      ],
    });
    const result = await get<Job>("/jobs", undefined, {
      scope_id: scope.id,
      request_key: crypto.randomUUID(),
    });
    select(result.id);
    await changed();
  }
  const submission = useRef<{ scope: string; key: string } | undefined>(
    undefined,
  );
  const scope = selection.scope;
  async function launch(id: string) {
    if (submission.current?.scope !== id)
      submission.current = { scope: id, key: crypto.randomUUID() };
    const result = await get<Job>("/jobs", undefined, {
      scope_id: id,
      request_key: submission.current.key,
    });
    submission.current = undefined;
    select(result.id);
    await changed();
  }
  async function openJob(id: string) {
    if (!jobs.some((j) => j.id === id)) {
      const detail = await get<Job>("/jobs/" + id);
      set((old) => sortJobs(merge(old, [detail])));
    }
    select(id);
    location.hash = "analysis";
    dialog.current?.close();
  }
  return (
    <section
      className={active ? "panel activity" : "activity idle"}
      aria-label="Advanced analysis"
    >
      <div hidden={!active}>
        <header>
          <div>
            <small className="eyebrow">Background jobs</small>
            <h2>Advanced analysis</h2>
          </div>
          <button
            id="notice-trigger"
            ref={trigger}
            aria-haspopup="dialog"
            onClick={() => {
              markOpen(true);
              dialog.current?.showModal();
              dismiss();
              void refresh();
            }}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M5 10a7 7 0 1 1 14 0v5l2 3H3l2-3zm5 11h4" />
            </svg>{" "}
            Notifications · {unread}
          </button>
        </header>
        {scope ? (
          <div className="record">
            <div>
              <strong>Selected scope · {scope.id.slice(0, 8)}</strong>
              <p>{scope.request.modules.join(" · ")}</p>
              <a href="#data">Review coverage</a>
            </div>
            <button
              className="primary"
              disabled={
                busy ||
                !Object.values(scope.teams).some((t) =>
                  Object.values(t.modules).some((m) => m.selected.length),
                )
              }
              onClick={() => act(() => launch(scope.id))}
            >
              Run Advanced Analysis
            </button>
          </div>
        ) : (
          <p>
            <a href="#explorer">Select a scope</a> or start a separate quick
            analysis below.
          </p>
        )}
        <details open={!scope}>
          <summary>Quick analysis · Separate selection</summary>
          {!teams ? (
            <Feedback>Loading eligible teams…</Feedback>
          ) : !teams.length ? (
            <Feedback error>No eligible teams available.</Feedback>
          ) : (
            <form
              className="inline"
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                void act(() => submit(form));
              }}
            >
              {["first", "second"].map((key, i) => (
                <label key={key}>
                  {i ? "Second team" : "First team"}
                  <select name={key} defaultValue={i ? "" : teams[0].id}>
                    {i === 1 && <option value="">None</option>}
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} · {t.source}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label>
                Latest actual
                <select name="size" defaultValue="3">
                  {[1, 3, 5, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} per team
                    </option>
                  ))}
                </select>
              </label>
              <label className="check">
                <input type="checkbox" name="utility" /> Include utility
              </label>
              <button disabled={busy} className="primary">
                {busy ? "Working…" : "Run analysis"}
              </button>
            </form>
          )}
          <p className="caption">
            Results and round outcomes · Each team keeps its own sample. Missing
            observations stay visible.
          </p>
        </details>
        {(offline || error) && (
          <Feedback error>
            {offline ? "Updates interrupted. Reconnecting…" : error}{" "}
            <button
              onClick={() => {
                fail("");
                void refresh();
              }}
            >
              Refresh
            </button>
          </Feedback>
        )}
        {job ? (
          <>
            <label>
              Analysis history
              <select value={job.id} onChange={(e) => select(e.target.value)}>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.scope_id ? "Analysis" : "Reference"} {j.id.slice(0, 8)} ·{" "}
                    {j.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="record">
              <div>
                <strong aria-live="polite">
                  {job.label}
                  {job.total
                    ? " · " +
                      job.completed +
                      " of " +
                      job.total +
                      " steps saved"
                    : ""}
                </strong>
                {job.scope_id && (
                  <small> · Frozen scope {job.scope_id.slice(0, 8)}</small>
                )}
              </div>
              {job.actions.map((action) => (
                <button
                  key={action}
                  disabled={busy}
                  onClick={() =>
                    act(async () => {
                      await get(
                        "/jobs/" + job.id + "/" + action,
                        undefined,
                        {},
                      );
                      await changed();
                    })
                  }
                >
                  {action === "cancel" ? "Cancel job" : "Retry unfinished work"}
                </button>
              ))}
            </div>
            {job.total != null && (
              <progress
                aria-label="Saved steps"
                value={job.completed || 0}
                max={job.total}
              />
            )}
            {job.state === "PAUSED_BUDGET" && (
              <Feedback>
                Budget pause · Saved results remain accessible. Processing
                resumes when capacity returns.{" "}
                <button onClick={() => refresh(true)}>Check progress</button>
              </Feedback>
            )}
            {job.scope_id && job.scope_id !== scope?.id && (
              <p>
                This job keeps its original scope.{" "}
                <button
                  disabled={busy}
                  onClick={() =>
                    act(async () => {
                      selection.setScope(
                        await get<Scope>("/scopes/" + job.scope_id),
                      );
                    })
                  }
                >
                  Restore job selection
                </button>
              </p>
            )}
            {job.samples?.length ? (
              <ul className="samples">
                {job.samples.map((s) => (
                  <li key={s.team + "/" + s.module}>
                    <strong>
                      {teams?.find((t) => t.id === s.team)?.name || s.team}
                    </strong>{" "}
                    · {s.module} · {s.eligible}/{s.requested} eligible
                    {s.eligible < s.requested
                      ? " · " + s.selected + " selected · " + s.reason
                      : ""}
                  </li>
                ))}
              </ul>
            ) : null}
            {job.matches && <DataRows job={job} />}
          </>
        ) : (
          <Feedback>No analysis history yet.</Feedback>
        )}
      </div>
      <dialog
        ref={dialog}
        aria-label="Notification center"
        onClose={() => {
          markOpen(false);
          if (active) trigger.current?.focus();
          else
            document.querySelector<HTMLButtonElement>("#areas button")?.focus();
        }}
      >
        <header>
          <h2>Notifications</h2>
          {opened && <Appearance />}
          <button onClick={() => dialog.current?.close()}>Close</button>
        </header>
        {!notes.length && <Feedback>No notifications yet.</Feedback>}
        {error && <Feedback error>{error}</Feedback>}
        {notes.map((n) => (
          <div className="record" key={n.id}>
            <div>
              <strong>{n.message}</strong>
              <p>
                {n.seen ? "Read" : "Unread"} ·{" "}
                {new Date(n.created)
                  .toISOString()
                  .slice(0, 16)
                  .replace("T", " ")}{" "}
                UTC
              </p>
            </div>
            <div className="toggle">
              <button disabled={busy} onClick={() => act(() => openJob(n.job))}>
                View job
              </button>
              <button
                disabled={busy || n.seen}
                onClick={() =>
                  act(async () => {
                    await get("/notifications/read", undefined, {
                      ids: [n.id],
                    });
                    await changed();
                  })
                }
              >
                {n.seen ? "Read" : "Mark read"}
              </button>
            </div>
          </div>
        ))}
        {older && notes.length >= 50 && (
          <button
            disabled={busy}
            onClick={() =>
              act(async () => {
                const page = await get<{
                  notifications: Notice[];
                  next: number | null;
                }>("/notifications?before=" + notes.at(-1)!.issued);
                save((old) =>
                  merge(old, page.notifications).sort(
                    (a, b) => b.issued - a.issued,
                  ),
                );
                more(page.next !== null);
              })
            }
          >
            Older notifications
          </button>
        )}
      </dialog>
      <div role="status" aria-live="polite">
        {popup.length > 0 && (
          <aside className="toast">
            <div>
              {popup.slice(0, 3).map((n) => (
                <div key={n.id}>{n.message}</div>
              ))}
              {popup.length > 3 && (
                <small>
                  And {popup.length - 3} more in notification history
                </small>
              )}
            </div>
            <button onClick={dismiss}>Dismiss</button>
          </aside>
        )}
      </div>
    </section>
  );
}
