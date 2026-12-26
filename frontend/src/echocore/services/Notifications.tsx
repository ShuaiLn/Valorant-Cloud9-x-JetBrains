import { useEffect, useState } from "react";
import { get } from "../../api";
import { Dialog } from "../design-system/controls";
import { Feedback } from "../design-system/Data";
import { merge, jobStatus, type Notice, type useUpdates } from "./updates";
import { Manager } from "./Manager";
import type { Selection } from "../selection/state";
import { activeJob, mergeJobs, readJob, useAction } from "./activity";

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
  const grid = selection.device;
  const [hidden, hide] = useState(false);
  const [retrying, retry] = useState(false);
  const unavailable = grid.phase === "unavailable";
  const reconnect = grid.phase === "reconnect" || grid.phase === "revoked";
  const problem = unavailable || reconnect || (retrying && grid.loading);
  useEffect(() => {
    if (!grid.loading) retry(false);
    if (!problem) hide(false);
  }, [problem, grid.loading]);
  const recovery = (
    <>
      <div>
        <strong>
          {reconnect ? "Reconnect GRID" : "GRID data unavailable"}
        </strong>
        <p>
          {grid.loading
            ? "Restoring GRID..."
            : reconnect
              ? "Check your access to continue."
              : "Your GRID data is no longer available. Reload it to continue analyzing matches."}
        </p>
      </div>
      <button
        className="primary"
        disabled={grid.loading}
        onClick={() => {
          retry(true);
          hide(false);
          if (reconnect) grid.review();
          else grid.reload();
        }}
      >
        {reconnect ? "Reconnect" : "Reload GRID"}
      </button>
    </>
  );
  const showGrid = problem && !hidden && !opened;
  const current = activeJob(feed.jobs, selected, selection.scope?.id);
  const starts = new Map(feed.jobs.map((j) => [j.id, j.created]));
  const visiblePopup = popup.filter((n) => !active || n.job !== current?.id);
  useEffect(() => {
    if (active && current) feed.quiet(current.id);
  }, [active, current?.id, popup]);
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
        if (!opened) return;
        set((old) => mergeJobs(old, [detail]));
        select(id);
        location.hash = "settings/jobs";
        markOpen(false);
      };
    });
  }
  return (
    <section
      className={active ? "activity ec-manager" : "activity idle"}
      aria-label="Advanced analysis"
    >
      {active && <Manager {...{ feed, selection, selected, select }} />}
      {opened && (
        <Dialog title="Notifications" close={() => markOpen(false)}>
          <p>{feed.unread} unread · Analysis history</p>
          {problem && <div className="notice-row">{recovery}</div>}
          {!problem && !notes.length && (
            <Feedback>
              {feed.loaded
                ? "No notifications yet."
                : "Checking notifications…"}
            </Feedback>
          )}
          {error && <Feedback error>{error}</Feedback>}
          {read.status}
          {notes.map((n) => (
            <div className="notice-row" key={n.id}>
              <div>
                <strong>Analysis · {jobStatus(n.state)}</strong>
                {starts.has(n.job) && (
                  <small>
                    Started{" "}
                    {new Date(starts.get(n.job)!).toLocaleString("en-US")}
                  </small>
                )}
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
        </Dialog>
      )}
      <div role="status" aria-live="polite">
        {showGrid && (
          <aside className="toast grid-notice" data-glass="control">
            {recovery}
            <button onClick={() => hide(true)}>Dismiss</button>
          </aside>
        )}
        {!showGrid && visiblePopup.length > 0 && (
          <aside className="toast" data-glass="control">
            <div>
              {visiblePopup.slice(0, 3).map((n) => (
                <div key={n.id}>
                  Analysis · {jobStatus(n.state)}
                  {starts.has(n.job) && (
                    <small>
                      {" "}
                      · Started{" "}
                      {new Date(starts.get(n.job)!).toLocaleTimeString("en-US")}
                    </small>
                  )}
                </div>
              ))}
              {visiblePopup.length > 3 && (
                <small>
                  And {visiblePopup.length - 3} more in notification history
                </small>
              )}
            </div>
            <button onClick={feed.open}>History</button>
            <button onClick={dismiss}>Dismiss</button>
          </aside>
        )}
      </div>
    </section>
  );
}
