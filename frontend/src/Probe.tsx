import { useEffect, useState, useMemo } from "react";
import { ReplayBoard, initialCamera, type Person } from "./ReplayBoard";
import type { SpatialMap } from "./heat-plane";
import { framing, pair } from "./spatial";
import { type useUpdates } from "./Activity";
import { get } from "./api";
import { SourceGrid, usePlane } from "./Heatmap";
import { resolutions, windowCells } from "./device-tactics";
type Entry = {
  id: string;
  ms: number;
  teams: string[];
  wins: number[];
  rounds: number;
};
type Window = { observations: Entry[]; next: number | null };
function RoundSequence({ job, entry }: { job: string; entry: Entry }) {
  type Round = [number, string, number, number, string | null, string | null];
  const [offset, setOffset] = useState(0);
  const [step, seek] = useState(0);
  const [rows, setRows] = useState<{ items: Round[]; next: number | null }>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    const ac = new AbortController();
    setRows(undefined);
    seek(0);
    fail(false);
    get<{ items: Round[]; next: number | null }>(
      "/jobs/" + job + "/rounds?series=" + entry.id + "&cursor=" + offset,
      ac.signal,
    )
      .then(setRows)
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [job, entry.id, offset]);
  const row = rows?.items[step];
  if (!rows || !row)
    return (
      <p>
        {failed
          ? "Round observations unavailable."
          : "Loading recorded rounds…"}
      </p>
    );
  return (
    <section aria-label="Recorded rounds">
      <h3>
        {entry.teams.join(" vs ")} · {row[1]} · Round {row[2]}
      </h3>
      <input
        aria-label="Round observation"
        type="range"
        min="0"
        max={rows.items.length - 1}
        value={step}
        onChange={(e) => seek(+e.target.value)}
      />
      <p>
        {offset + step + 1} of {entry.rounds} · Winner {entry.teams[row[3]]} ·{" "}
        {row[5] ?? "Outcome unavailable"}
      </p>
      <button disabled={!offset} onClick={() => setOffset(offset - 25)}>
        Earlier rounds
      </button>{" "}
      <button
        disabled={rows.next === null}
        onClick={() => setOffset(rows.next ?? 0)}
      >
        Later rounds
      </button>
      <p>
        Rounds are ordered within each map. Only series start times are
        available. Player positions and intra-round timing are unavailable.
      </p>
    </section>
  );
}
export function Probe({ feed }: { feed: ReturnType<typeof useUpdates> }) {
  const { jobs, changed: refresh } = feed;
  const [error, show] = useState(false);
  const [pending, load] = useState(false);
  const [cursor, seek] = useState(0);
  const [page, update] = useState<Window>();
  const [selected, select] = useState(0);
  const job = jobs.find((j) => !j.scope_id),
    anchor = job?.result?.matches[0]?.ms;
  useEffect(() => {
    update(undefined);
    select(0);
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
    <>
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
        {job && page && (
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
                      <td>
                        <button
                          aria-pressed={i === selected}
                          onClick={() => select(i)}
                        >
                          {row.teams.join(" vs ")}
                        </button>
                      </td>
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
            {page.observations[selected] && (
              <RoundSequence
                key={page.observations[selected].id}
                entry={page.observations[selected]}
                job={job.id}
              />
            )}
            <small>Source · VCT Reference at vct-reference.com</small>
          </>
        )}
      </section>
    </>
  );
}
export function Replay({
  sid,
  index,
  map,
  mapId,
  participants,
}: {
  sid: string;
  index: number;
  map?: SpatialMap;
  mapId?: string;
  participants?: Person[];
}) {
  const [camera, update] = useState(initialCamera);
  const [playing, play] = useState(false),
    [speed, rate] = useState(1);
  const [radius, setRadius] = useState(10);
  const [size, resize] = useState(200);
  const [cursor, seek] = useState(0);
  const [i, pick] = useState(0);
  const [error, show] = useState(false);
  const [page, set] = useState<{
    map: string;
    center: number;
    observations: {
      ms: number;
      session: string | number;
      sequence: number;
      ordinal: number;
      players: [string, number[]][];
    }[];
    next: number | null;
  }>();
  useEffect(() => {
    const ac = new AbortController();
    set(undefined);
    play(false);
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
        if (!ac.signal.aborted) {
          pick(0);
          set(w);
        }
      })
      .catch(() => {
        if (!ac.signal.aborted) show(true);
      });
    return () => ac.abort();
  }, [radius, sid, index, cursor]);
  const sample = page?.observations[i];
  const density = useMemo(
    () => page && windowCells(page.observations, size),
    [page, size],
  );
  const frame = useMemo(
    () =>
      page &&
      framing(
        page.observations.flatMap((e) =>
          e.players.map(([, xy]) => xy).filter(pair),
        ),
      ),
    [page],
  );
  const next = page?.observations[i + 1];
  const dt = next && sample ? next.ms - sample.ms : NaN;
  const canPlay =
    !!sample &&
    !!next &&
    Number.isFinite(dt) &&
    dt >= 0 &&
    dt <= 3000 &&
    next.session === sample.session &&
    (next.sequence === sample.sequence + 1 ||
      (next.sequence === sample.sequence && next.ordinal > sample.ordinal));
  useEffect(() => {
    if (!playing) return;
    if (!canPlay) {
      play(false);
      return;
    }
    const timer = setTimeout(() => pick(i + 1), Math.max(16, dt / speed));
    return () => clearTimeout(timer);
  }, [i, playing, speed, canPlay, dt]);
  const spatial = mapId && page?.map === mapId ? map : undefined;
  const reference = usePlane(spatial);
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
          <div className="record">
            <button
              disabled={!i}
              onClick={() => {
                play(false);
                pick(i - 1);
              }}
            >
              Previous observation
            </button>
            <button disabled={!canPlay} onClick={() => play(!playing)}>
              {playing ? "Pause" : "Play"}
            </button>
            <button
              disabled={i + 1 === page.observations.length}
              onClick={() => {
                play(false);
                pick(i + 1);
              }}
            >
              Next observation
            </button>
            <label>
              Observation speed
              <select value={speed} onChange={(e) => rate(+e.target.value)}>
                {[0.5, 1, 2, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}×
                  </option>
                ))}
              </select>
            </label>
          </div>
          {!canPlay && (
            <small>
              {i + 1 === page.observations.length
                ? "End of page"
                : "Observation gap · step to continue"}
            </small>
          )}
          <input
            aria-label="Replay observation"
            type="range"
            min="0"
            max={page.observations.length - 1}
            value={i}
            onChange={(e) => {
              play(false);
              pick(+e.target.value);
            }}
          />
          <p>
            {sample.ms - page.center > 0 ? "+" : ""}
            {sample.ms - page.center} ms · {sample.players.length} measured
            positions · {i + 1} / {page.observations.length}
          </p>
          <ReplayBoard
            legacy
            scope="Page"
            map={spatial}
            reference={reference}
            participants={[
              ...(participants ?? []),
              ...sample.players
                .filter(([id]) => !participants?.some((p) => p.id === id))
                .map(([id]) => ({ id })),
            ]}
            row={{
              tickNs: String(BigInt(sample.ms) * 1000000n),
              session: sample.session,
              sequence: sample.sequence,
              ordinal: sample.ordinal,
              type: "",
              order: "Unknown",
              paused: false,
              action: {},
              lanes: Object.fromEntries(
                sample.players.map(([id, xy]) => [
                  id,
                  { position: [xy, 0, "Exact"] },
                ]),
              ),
            }}
            history={[]}
            frame={frame}
            selected={camera.follow}
            camera={camera}
            update={update}
            select={(id) => {
              play(false);
              update({ ...camera, follow: id === camera.follow ? "" : id });
            }}
          />
          <div className="points">
            {sample.players.map(([id, xy]) => (
              <small key={id}>
                #{id} · {xy.join(", ")}
              </small>
            ))}
          </div>
          {density && (
            <details>
              <summary>Reported XY · current replay page</summary>
              <p>
                {density.total} distinct player timestamps · {density.conflicts}{" "}
                conflicting samples excluded. Millisecond precision. Alive state
                and elapsed exposure are unavailable. Page gaps stay empty.
              </p>
              <label>
                Grid resolution
                <select value={size} onChange={(e) => resize(+e.target.value)}>
                  {resolutions.map((n) => (
                    <option key={n} value={n}>
                      {n} units
                    </option>
                  ))}
                </select>
              </label>
              <SourceGrid cells={density.cells} size={size} map={spatial} />
              <ol>
                {density.cells.map((c) => (
                  <li key={[c.x, c.y].join(",")}>
                    {c.x}, {c.y} · {c.count} observations
                  </li>
                ))}
              </ol>
            </details>
          )}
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
