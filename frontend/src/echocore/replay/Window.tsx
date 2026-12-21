import { Picker } from "../design-system/Picker";
import { useEffect, useState, useMemo } from "react";
import { ReplayBoard, initialCamera, type Person } from "../replay/Board";
import type { SpatialMap } from "../../heat-plane";
import { framing, pair } from "../../spatial";
import { type useUpdates } from "../services/updates";
import { get } from "../../api";
import { SourceGrid, usePlane } from "../spatial/Atlas";
import { resolutions, windowCells } from "../../device-tactics";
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
  function toggle() {
    if (!next) return;
    if (canPlay) play(!playing);
    else {
      play(false);
      pick(i + 1);
    }
  }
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
        <div
          className="replay"
          tabIndex={0}
          role="group"
          aria-label="Observation playback"
          aria-keyshortcuts="Space"
          onKeyDown={(e) => {
            if (
              e.target === e.currentTarget &&
              e.key === " " &&
              !e.altKey &&
              !e.ctrlKey &&
              !e.metaKey
            ) {
              e.preventDefault();
              if (!e.repeat) toggle();
            }
          }}
        >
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
            <button disabled={!next} onClick={toggle}>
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
              <Picker
                value={speed}
                choose={(picked, position) => rate(+picked)}
              >
                {[0.5, 1, 2, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}×
                  </option>
                ))}
              </Picker>
            </label>
          </div>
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
                <Picker
                  value={size}
                  choose={(picked, position) => resize(+picked)}
                >
                  {resolutions.map((n) => (
                    <option key={n} value={n}>
                      {n} units
                    </option>
                  ))}
                </Picker>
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
