import { useEffect, useRef, useState } from "react";
import { get } from "./api";
type Entry = { ms: number; teams: string[]; wins: number[]; rounds: number };
type Job = {
  id: string;
  state: string;
  result?: { matches: Entry[]; rounds: number };
};
type Window = { observations: Entry[]; next: number | null };
export function Probe() {
  const [jobs, store] = useState<Job[]>([]);
  const [error, show] = useState(false);
  const [pending, load] = useState(false);
  const [cursor, seek] = useState(0);
  const [page, update] = useState<Window>();
  const job = jobs[0],
    anchor = job?.result?.matches[0]?.ms;
  const since = useRef<string | null>(null);
  const latestRequest = useRef(0);
  async function refresh() {
    const request = ++latestRequest.current;
    const query = since.current
      ? "?since=" + encodeURIComponent(since.current)
      : "";
    const data = await get<{ jobs: Job[]; since: string | null }>(
      "/jobs/updates" + query,
    );
    if (request !== latestRequest.current) return;
    since.current = data.since;
    const changed = new Set(data.jobs.map((entry) => entry.id));
    const newest = data.jobs.reverse();
    store((prev) =>
      [...newest, ...prev.filter((entry) => !changed.has(entry.id))].slice(
        0,
        50,
      ),
    );
    show(false);
  }
  useEffect(() => {
    const sync = () => refresh().catch(() => show(true));
    sync();
    window.addEventListener("focus", sync);
    return () => window.removeEventListener("focus", sync);
  }, []);
  useEffect(() => {
    if (!jobs.some((entry) => !["COMPLETED", "FAILED"].includes(entry.state)))
      return;
    let timer: number;
    let stopped = false;
    function schedule() {
      if (stopped) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () =>
          refresh().catch(() => {
            show(true);
            schedule();
          }),
        document.hidden ? 60000 : 5000,
      );
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [jobs]);
  useEffect(() => {
    update(undefined);
    if (!anchor) return;
    const ac = new AbortController();
    get<Window>(
      "/jobs/" +
        job.id +
        "/replay?start=" +
        (anchor - 7 * 86400000) +
        "&end=" +
        anchor +
        "&cursor=" +
        cursor,
      ac.signal,
    )
      .then(update)
      .catch(() => {
        if (!ac.signal.aborted) show(true);
      });
    return () => ac.abort();
  }, [anchor, job?.id, cursor]);
  async function run() {
    load(true);
    try {
      await get("/jobs", undefined, { request_key: crypto.randomUUID() });
      seek(0);
      await refresh();
    } catch {
      show(true);
    } finally {
      load(false);
    }
  }
  return (
    <section className="probe">
      <header>
        <div>
          <h2>Reference workload</h2>
          <small>VCT Reference · Historical series and recorded rounds</small>
        </div>
        <button disabled={pending} onClick={run}>
          Run reference job
        </button>
      </header>
      {error && (
        <p role="alert">
          Workload unavailable.{" "}
          <button onClick={() => refresh().catch(() => show(true))}>
            Retry
          </button>
        </p>
      )}
      {job && (
        <p role="status">
          {job.state} ·{" "}
          {job.result ? job.result.rounds + " rounds" : "Awaiting result"}
        </p>
      )}
      {page && (
        <>
          <p>Seven days ending at the most recent series start · UTC</p>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Series</th>
                  <th>Start</th>
                  <th>Round wins</th>
                </tr>
              </thead>
              <tbody>
                {page.observations.map((row, i) => (
                  <tr key={i}>
                    <td>{row.teams.join(" vs ")}</td>
                    <td>
                      {new Date(row.ms)
                        .toISOString()
                        .slice(0, 16)
                        .replace("T", " ")}
                    </td>
                    <td>{row.wins.join(" / ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <button disabled={!cursor} onClick={() => seek(cursor - 5)}>
              Previous
            </button>{" "}
            <button
              disabled={page.next === null}
              onClick={() => seek(page.next ?? 0)}
            >
              Next
            </button>
          </p>
          <p>
            Only series start times are available. Player positions and
            intra-round timing are unavailable.
          </p>
        </>
      )}
    </section>
  );
}
export function Replay({ sid, index }: { sid: string; index: number }) {
  const [radius, setRadius] = useState(10);
  const [cursor, seek] = useState(0);
  const [i, pick] = useState(0);
  const [error, show] = useState(false);
  const [page, set] = useState<{
    center: number;
    observations: { ms: number; players: [string, number[]][] }[];
    next: number | null;
  }>();
  useEffect(() => {
    const ac = new AbortController();
    set(undefined);
    show(false);
    get<NonNullable<typeof page>>(
      "/matches/" +
        sid +
        "/replay?index=" +
        index +
        "&radius=" +
        radius +
        "&cursor=" +
        cursor,
      ac.signal,
    )
      .then((w) => {
        pick(0);
        set(w);
      })
      .catch(() => {
        if (!ac.signal.aborted) show(true);
      });
    return () => ac.abort();
  }, [radius, sid, index, cursor]);
  const sample = page?.observations[i];
  return (
    <section className="probe">
      <header>
        <h2>Observation window</h2>
        <div className="toggle">
          <button
            disabled={radius <= 5}
            onClick={() => {
              seek(0);
              setRadius(radius - 5);
            }}
          >
            −5 s
          </button>
          <span>±{radius} s</span>
          <button
            disabled={radius >= 30}
            onClick={() => {
              seek(0);
              setRadius(radius + 5);
            }}
          >
            +5 s
          </button>
        </div>
      </header>
      {error ? (
        <p>Replay unavailable.</p>
      ) : page && sample ? (
        <div className="replay">
          <input
            aria-label="Replay observation"
            type="range"
            min="0"
            max={page.observations.length - 1}
            value={i}
            onChange={(e) => pick(+e.target.value)}
          />
          <p>
            {sample.ms - page.center > 0 ? "+" : ""}
            {sample.ms - page.center} ms · {sample.players.length} measured
            positions · {i + 1} / {page.observations.length}
          </p>
          <div className="points">
            {sample.players.map(([id, xy]) => (
              <small key={id}>
                #{id} · {xy.map(Math.round).join(", ")}
              </small>
            ))}
          </div>
          {cursor > 0 && (
            <button onClick={() => seek(cursor - 100)}>Previous page</button>
          )}
          {page.next !== null && (
            <button onClick={() => seek(page.next ?? 0)}>Next page</button>
          )}
        </div>
      ) : (
        <p>
          {page
            ? "No position samples in this window."
            : "Loading observations…"}
        </p>
      )}
    </section>
  );
}
