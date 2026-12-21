import { useEffect, useRef, useState } from "react";
import { get } from "../../api";
import { Feedback } from "../design-system/Data";

type Point = {
  label: string;
  point: [number, number];
  world: [number, number];
};
type MapData = {
  map: string;
  reason: string;
  landmarks: Point[];
  patch?: string;
  catalogVersion?: string;
  axes?: string;
  scale?: number[];
  origin?: number[];
  plane?: string;
};
type Field = {
  value: unknown;
  at: string;
  offsetMs: number;
  precisionNs: number;
  status: string;
};
type Lane = { id: string; fields: Record<string, Field> };
type Frame = { time: string; offsetMs: number; lanes: Lane[] };
type Row = {
  type: string;
  time: string | null;
  roundId: number;
  order: string;
  players: number | null;
  eventId?: string;
  sequence?: number;
  ordinal?: number;
  break?: string;
  full?: boolean;
  precisionNs?: number;
  elapsedMs?: number;
  paused?: boolean;
};
export type WindowData = {
  reason: string;
  events: Row[];
  nextCursor: string | null;
  detail: null | Record<string, Frame | null>;
};

function Atlas({ data }: { data: MapData }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [view, move] = useState({ zoom: 1, x: 0, y: 0 });
  const [labels, toggle] = useState(true);
  const [markers, setMarkers] = useState(true);
  const [highlight, pick] = useState(0);
  const pan = (x: number, y: number) =>
    move((p) => ({
      ...p,
      x: Math.max(-2, Math.min(2, p.x + x)),
      y: Math.max(-2, Math.min(2, p.y + y)),
    }));
  const zoom = (n: number) =>
    move((p) => ({ ...p, zoom: Math.min(6, Math.max(1, p.zoom * n)) }));
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    function paint() {
      if (!c) return;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const scale = window.devicePixelRatio || 1;
      const size = Math.floor(c.getBoundingClientRect().width);
      if (!size) return;
      c.width = c.height = Math.round(size * scale);
      ctx.scale(scale, scale);
      const style = getComputedStyle(c);
      ctx.fillStyle = style.getPropertyValue("--color-page");
      ctx.fillRect(0, 0, size, size);
      ctx.translate(size * (0.5 + view.x), size * (0.5 + view.y));
      const side = size * 0.94 * view.zoom;
      ctx.strokeStyle = style.getPropertyValue("--interaction");
      ctx.strokeRect(-side / 2, -side / 2, side, side);
      ctx.textAlign = "center";
      ctx.font = "bold 13px system-ui";
      data.landmarks.forEach(({ point: [u, v] }, i) => {
        const x = (u - 0.5) * side,
          y = (v - 0.5) * side;
        ctx.fillStyle = style.getPropertyValue(
          i === highlight ? "--series-one" : "--series-two",
        );
        if (markers) {
          ctx.beginPath();
          ctx.arc(x, y, i === highlight ? 7 : 4, 0, 2 * Math.PI);
          ctx.fill();
        }
        if (labels) ctx.fillText(String(i + 1), x, y - 9);
      });
    }
    const resize = new ResizeObserver(paint);
    resize.observe(c);
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributes: true });
    paint();
    return () => {
      resize.disconnect();
      theme.disconnect();
    };
  }, [data, labels, markers, highlight, view]);
  return (
    <>
      <p role="status">{data.reason}</p>
      {data.landmarks.length > 0 && (
        <section aria-label="Catalog landmark reference">
          <h4>{data.map} · Catalog landmarks only</h4>
          <p>
            Valorant-API {data.catalogVersion} · historical patch{" "}
            {data.patch || "unknown"} · {data.plane}. {data.axes}. No verified
            floor or walkable boundaries.
          </p>
          <div className="record">
            <button onClick={() => zoom(1.25)}>Zoom in</button>
            <button onClick={() => zoom(0.8)}>Zoom out</button>
            {(["Left", "Right", "Up", "Down"] as const).map((s, i) => (
              <button
                key={s}
                onClick={() => pan([-0.1, 0.1, 0, 0][i], [0, 0, -0.1, 0.1][i])}
              >
                Pan {s.toLowerCase()}
              </button>
            ))}
            <button onClick={() => move({ x: 0, y: 0, zoom: 1 })}>
              Reset view
            </button>
            <button aria-pressed={markers} onClick={() => setMarkers(!markers)}>
              Markers
            </button>
            <button aria-pressed={labels} onClick={() => toggle(!labels)}>
              Numbers
            </button>
          </div>
          <div className="reference-grid">
            <canvas
              ref={canvas}
              tabIndex={0}
              aria-label="Catalog points. Arrow keys pan, plus and minus zoom."
              onKeyDown={(e) => {
                const actions: Record<string, () => void> = {
                  ArrowLeft: () => pan(-0.1, 0),
                  ArrowRight: () => pan(0.1, 0),
                  ArrowUp: () => pan(0, -0.1),
                  ArrowDown: () => pan(0, 0.1),
                  "+": () => zoom(1.25),
                  "-": () => zoom(0.8),
                };
                if (Object.hasOwn(actions, e.key)) {
                  e.preventDefault();
                  actions[e.key]();
                }
              }}
            />
            <div>
              <p>
                Red marks the selected callout. Blue marks other callouts. Zoom{" "}
                {view.zoom.toFixed(2)}×.
              </p>
              <ol>
                {data.landmarks.map(({ label, world }, i) => (
                  <li key={i}>
                    <button
                      aria-pressed={i === highlight}
                      onClick={() => pick(i)}
                    >
                      {label || "Unnamed point"} · {world.join(", ")}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

export function Snapshot({
  detail,
}: {
  detail: NonNullable<WindowData["detail"]>;
}) {
  const [choice, set] = useState("at");
  const frame = detail[choice];
  return (
    <section aria-label="State at an observation">
      <h4>State in feed order</h4>
      <div className="record">
        {["before", "at", "after"].map((k) => (
          <button key={k} aria-pressed={choice === k} onClick={() => set(k)}>
            {k === "at"
              ? "At event"
              : k === "before"
                ? "Previous observation"
                : "Next observation"}
          </button>
        ))}
      </div>
      {frame ? (
        <>
          <p>
            {frame.time} · {frame.offsetMs} ms relative to selection ·{" "}
            {frame.lanes.length}/10 records. Field offsets below are relative to
            this observation.
          </p>
          {frame.lanes.map((lane, index) => (
            <details key={lane.id}>
              <summary>
                {String(lane.fields.name?.value ?? "Player " + (index + 1))} ·{" "}
                {String(lane.fields.character?.value ?? "Agent unknown")} ·{" "}
                {String(lane.fields.team?.value ?? "Team unknown")}
              </summary>
              <dl>
                {Object.entries(lane.fields).map(([name, f]) => (
                  <div key={name}>
                    <dt>
                      {name} · {f.status} · {f.offsetMs} ms
                    </dt>
                    <dd>
                      {f.value == null ? "Unknown" : JSON.stringify(f.value)}
                      <br />
                      <small>
                        Source {f.at} · precision {f.precisionNs} ns
                      </small>
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </>
      ) : (
        <p>No adjacent state across this boundary.</p>
      )}
    </section>
  );
}

export function Observations({
  scopeId,
  filters,
  mapId,
  roundId,
}: {
  scopeId: string;
  filters: Record<string, string>;
  mapId: string;
  roundId?: string;
}) {
  const [active, open] = useState(false),
    [cursor, page] = useState(""),
    [event, select] = useState("");
  const [data, show] = useState<WindowData>(),
    [selected, inspect] = useState<WindowData>(),
    [atlas, draw] = useState<MapData>();
  const [failed, fail] = useState(false),
    [missing, unavailable] = useState(false),
    [detailError, detailFail] = useState(false);
  const { matchId, team, module } = filters;
  const common = new URLSearchParams({ scopeId, team, module });
  const mapPath =
    "/maps/" +
    encodeURIComponent(mapId) +
    "/calibration?" +
    new URLSearchParams({
      ...Object.fromEntries(common),
      matchId,
      reference: "true",
    })
      .toString()
      .replaceAll("+", "%20");
  common.set("mapId", mapId);
  if (roundId) common.set("roundId", roundId);
  const path =
    "/matches/" +
    encodeURIComponent(matchId) +
    "/observations?" +
    common.toString().replaceAll("+", "%20");
  useEffect(() => {
    if (!active) return;
    const ac = new AbortController();
    unavailable(false);
    get<MapData>(mapPath, ac.signal)
      .then((v) => {
        if (!ac.signal.aborted) draw(v);
      })
      .catch(() => {
        if (!ac.signal.aborted) unavailable(true);
      });
    return () => ac.abort();
  }, [active, mapPath]);
  useEffect(() => {
    if (!active) return;
    const ac = new AbortController();
    fail(false);
    show(undefined);
    select("");
    get<WindowData>(
      path +
        "&limit=10" +
        (cursor ? "&cursor=" + encodeURIComponent(cursor) : ""),
      ac.signal,
    )
      .then((v) => {
        if (!ac.signal.aborted) show(v);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [active, path, cursor]);
  useEffect(() => {
    inspect(undefined);
    detailFail(false);
    if (!active || !event) return;
    const ac = new AbortController();
    get<WindowData>(path + "&eventId=" + encodeURIComponent(event), ac.signal)
      .then((v) => {
        if (!ac.signal.aborted) inspect(v);
      })
      .catch(() => {
        if (!ac.signal.aborted) detailFail(true);
      });
    return () => ac.abort();
  }, [active, path, event]);
  return (
    <div className="native-view">
      <button aria-expanded={active} onClick={() => open(!active)}>
        {active ? "Close observations" : "Inspect map and observations"}
      </button>
      {active && (
        <>
          <h3>Map and observations</h3>
          {atlas && <Atlas data={atlas} />}
          {missing && (
            <Feedback error>
              Catalog unavailable. Historical tables remain accessible.
            </Feedback>
          )}
          {failed ? (
            <Feedback error>
              Observation page unavailable. Return to the first page or refresh
              coverage.
            </Feedback>
          ) : data ? (
            <>
              <p role="status">{data.reason}</p>
              <ol>
                {data.events.map((row, i) => (
                  <li key={row.eventId ?? i}>
                    <strong>
                      Round {row.roundId} · {row.type}
                    </strong>{" "}
                    · {row.order}
                    {row.eventId && (
                      <>
                        {" "}
                        · {row.time} · {row.players}/10 ·{" "}
                        {row.full ? "Full" : "Delta"} · sequence {row.sequence}.
                        {row.ordinal} · {row.precisionNs} ns{" "}
                        {row.paused ? "· Paused" : ""}{" "}
                        {row.break && <strong> · {row.break}</strong>}{" "}
                        <button
                          aria-pressed={event === row.eventId}
                          onClick={() => select(row.eventId!)}
                        >
                          Inspect event {i + 1}
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p role="status">Reading observations…</p>
          )}
          <div className="record">
            <button disabled={!cursor} onClick={() => page("")}>
              First page
            </button>
            <button
              disabled={!data?.nextCursor}
              onClick={() => page(data!.nextCursor!)}
            >
              Next observations
            </button>
          </div>
          {detailError && (
            <Feedback error>State detail is unavailable.</Feedback>
          )}
          {selected?.detail && (
            <Snapshot key={event} detail={selected.detail} />
          )}
        </>
      )}
    </div>
  );
}
