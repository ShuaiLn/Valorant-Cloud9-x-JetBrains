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
    roundWinsByTeam?: Record<string, number>;
    observations?: Record<string, number>;
  }[];
  scores?: (number | null)[];
};
export type Match = {
  version: string;
  mapIds?: string[];
  samples: Record<string, string[]>;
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
  revision?: number;
  changed?: string;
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
  state: string;
  announced: boolean;
  created: string;
};
const states = new Map([
  ["QUEUED", "Waiting for a worker"],
  ["FETCHING", "Fetching inputs"],
  ["VERIFYING", "Verifying inputs"],
  ["PROCESSING", "Processing"],
  ["ANALYZING", "Analyzing"],
  ["WAITING_RETRY", "Waiting to retry"],
  ["PAUSED_BUDGET", "Paused to protect capacity"],
  ["COMPLETED", "Completed"],
  ["PARTIALLY_COMPLETED", "Partially completed"],
  ["CANCELLED", "Cancelled"],
  ["FAILED", "Failed"],
]);
export function jobStatus(state: string) {
  return states.get(state) ?? "Status unavailable";
}
type Feed = {
  jobs: Job[];
  notifications: Notice[];
  since: string;
  unread: number;
  more: boolean;
};
import type { Selection } from "./Explorer";
import { Manager } from "./echocore/services/Manager";
import {
  activeJob,
  mergeJobs,
  readJob,
  useAction,
} from "./echocore/services/activity";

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
export function useUpdates() {
  const [loaded, ready] = useState(false);
  const [opened, markOpen] = useState(false);
  const [jobs, set] = useState<Job[]>([]),
    [notes, save] = useState<Notice[]>([]),
    [unread, count] = useState(0),
    [popup, announce] = useState<Notice[]>([]),
    [offline, fail] = useState(false);
  const cursor = useRef(""),
    inflight = useRef<Promise<void> | null>(null),
    queued = useRef(false);
  const submission = useRef<{ scope: string; key: string } | undefined>(
    undefined,
  );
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
        ready(true);
        if (data.jobs.length) set((old) => mergeJobs(old, data.jobs));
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
    submission,
    loaded,
    jobs,
    notes,
    unread,
    popup,
    offline,
    refresh,
    changed,
    opened,
    markOpen,
    open: () => {
      markOpen(true);
      announce([]);
      void refresh();
    },
    quiet: (id: string) => {
      if (popup.some((n) => n.job === id))
        announce((old) => old.filter((n) => n.job !== id));
    },
    dismiss: () => announce([]),
    save,
    set,
  };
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
  const { notes, popup, changed, dismiss, save, set } = feed;
  const [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [selected, select] = useState("");
  const [older, more] = useState(true);
  const { opened, markOpen } = feed;
  const current = activeJob(feed.jobs, selected, selection.scope?.id);
  const visiblePopup = popup.filter((n) => !active || n.job !== current?.id);
  useEffect(() => {
    if (active && current) feed.quiet(current.id);
  }, [active, current?.id, popup]);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (opened) dialog.current?.showModal();
  }, [opened]);
  const read = useAction(String(opened));
  async function act(fn: () => Promise<void>) {
    wait(true);
    fail("");
    try {
      await fn();
    } catch {
      fail("Could not update notifications. Try again.");
    } finally {
      wait(false);
    }
  }
  function openJob(id: string) {
    read.start("Opening analysis", async (signal) => {
      const detail = await readJob(
        id,
        signal,
        feed.jobs.find((j) => j.id === id),
      );
      return () => {
        if (!dialog.current?.open) return;
        set((old) => mergeJobs(old, [detail]));
        select(id);
        location.hash = "analysis";
        dialog.current?.close();
      };
    });
  }
  return (
    <section
      className={active ? "activity ec-manager" : "activity idle"}
      aria-label="Advanced analysis"
    >
      {active && <Manager {...{ feed, selection, selected, select }} />}
      <dialog
        ref={dialog}
        aria-label="Notification center"
        onClose={() => {
          markOpen(false);
          document.getElementById("history-button")?.focus();
        }}
      >
        <header>
          <h2>Notifications</h2>
          {opened && <Appearance />}
          <button onClick={() => dialog.current?.close()}>Close</button>
        </header>
        {!notes.length && <Feedback>No notifications yet.</Feedback>}
        {error && <Feedback error>{error}</Feedback>}
        {read.status}
        {notes.map((n) => (
          <div className="record" key={n.id}>
            <div>
              <strong>Analysis · {jobStatus(n.state)}</strong>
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
              <button disabled={busy} onClick={() => openJob(n.job)}>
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
        {visiblePopup.length > 0 && (
          <aside className="toast">
            <div>
              {visiblePopup.slice(0, 3).map((n) => (
                <div key={n.id}>Analysis · {jobStatus(n.state)}</div>
              ))}
              {visiblePopup.length > 3 && (
                <small>
                  And {visiblePopup.length - 3} more in notification history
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
