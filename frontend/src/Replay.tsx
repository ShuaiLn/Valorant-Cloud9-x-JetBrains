import { useState, useEffect, useRef, useMemo } from "react";
import {
  catalog,
  project,
  referenceFor,
  hasRegistration,
  type Catalog,
} from "./heat-plane";
import { useArt } from "./Heatmap";
import type { Game } from "./device-scope";
import { Death, type Link } from "./Death";
import { get } from "./api";
import { Feedback } from "./Access";
import { Snapshot, type WindowData } from "./Observations";
import { Table } from "./Shell";
import "./replay.css";
import { lifeLabel, separation, teamSpread } from "./device-tactics";

type Point = [number, number];
type Measure = [unknown, number, string, number, number] | null;
type Person = { id: string; name: string; team: string; agent: string };
type Frame = {
  eventId: string;
  time: string;
  precisionNs: number;
  tickNs: string;
  type: string;
  order: string;
  sequence: number;
  ordinal: number;
  session: string;
  role?: string;
  elapsedMs: number | null;
  clockSeconds: number | null;
  break?: string;
  paused: boolean;
  action: Record<string, string | number>;
  lastSpikeEvent?: {
    time: string;
    action: string;
    actor?: string;
    eventId: string;
  };
  objectiveConflict: boolean;
  lanes: Record<string, Record<string, Measure>>;
  lifeSupport?: Record<string, [number, number | null]>;
};
type Page = {
  kills?: {
    eventId: string;
    index: number;
    time: string;
    actor: string;
    target: string;
  }[];
  scopeId: string;
  mapId: string;
  matchId: string;
  roundId: number;
  mask: string;
  events: Frame[];
  participants: Person[];
  reason: string;
  start: number;
  total: number | null;
  nextCursor: string | null;
  bounds: [Point, Point] | null;
  sourceVersions: string[];
  hasFacts: boolean;
};
export type ReplayRead = <T>(path: string, signal: AbortSignal) => Promise<T>;
type Props = {
  game?: Game;
  read?: ReplayRead;
  participant?: string;
  initial?: Link;
  visit?: (entry: Link) => void;
  filters: Record<string, string>;
  scopeId: string;
  mapId: string;
  round: number;
  rounds: number[];
  choose: (n: number) => void;
};
const value = (v: Measure) =>
  v == null
    ? "Unknown"
    : (Array.isArray(v[0])
        ? v[0].join(", ")
        : typeof v[0] === "boolean"
          ? v[0]
            ? "Alive"
            : "Out"
          : typeof v[0] === "object"
            ? JSON.stringify(v[0])
            : String(v[0])) +
      (v[2] === "Exact" ? "" : " · " + v[2] + " " + v[1] + " ms");
function point(v: Measure) {
  return v?.[2] === "Exact" && Array.isArray(v[0])
    ? (v[0] as Point)
    : undefined;
}
function change(a: Frame | undefined, b: Frame | undefined) {
  if (!a || !b) return null;
  const delta = Number(BigInt(b.tickNs) - BigInt(a.tickNs)) / 1e6;
  return {
    ms: delta,
    stop:
      delta > 3000 ||
      delta < 0 ||
      a.session !== b.session ||
      !!b.break ||
      a.paused ||
      b.paused ||
      b.order === "Conflicting",
  };
}
function Detail({ path, read }: { path: string; read: ReplayRead }) {
  const [response, set] = useState<WindowData>(),
    [error, fail] = useState(false);
  useEffect(() => {
    const ac = new AbortController();
    read<WindowData>(path, ac.signal)
      .then((r) => {
        if (!ac.signal.aborted) set(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [path]);
  return response?.detail ? (
    <Snapshot detail={response.detail} />
  ) : (
    <Feedback>
      {error || response
        ? "This observation is unavailable."
        : "Loading field clocks…"}
    </Feedback>
  );
}
type Focused = { eventId: string; index: number };
type Slice = { event: Frame; index: number; offsetMs: number };
type MomentData = {
  low: number;
  high: number;
  lowerMs: number;
  upperMs: number;
  before: Slice | null;
  at: Slice;
  after: Slice | null;
  index: number;
  eventId: string;
};
function role(row: Frame, pid: string) {
  if (row.role !== "Elimination") return "";
  const a = row.action.actor === pid,
    b = row.action.target === pid;
  return a && b ? "Self elimination" : a ? "Killer" : b ? "Victim" : "";
}
function Moment({
  event,
  query,
  read,
  jump,
  current,
}: {
  event: Focused;
  query: string;
  read: ReplayRead;
  jump: (n: number) => void;
  current: number;
}) {
  const [seconds, set] = useState(10),
    [data, save] = useState<MomentData>(),
    [error, fail] = useState(false);
  useEffect(() => {
    const ac = new AbortController();
    fail(false);
    save(undefined);
    read<MomentData>(
      "/kills/" +
        encodeURIComponent(event.eventId) +
        "/snapshot?" +
        query +
        "&seconds=" +
        seconds,
      ac.signal,
    )
      .then((r) => {
        if (ac.signal.aborted) return;
        if (r.eventId !== event.eventId || r.index !== event.index)
          throw Error("Changed event");
        save(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [seconds, query, event.eventId]);
  if (error) return <Feedback error>Kill evidence unavailable.</Feedback>;
  if (!data) return <p role="status">Reading kill moment…</p>;
  const sign = (x: number) => (x > 0 ? "+" : "") + x + " ms";
  return (
    <section aria-label="Kill evidence">
      <h4>Kill anchor · {data.at.event.time}</h4>
      <p>
        {event.eventId} · {data.at.event.order} order · requested ±{seconds} s ·
        observed continuous range {sign(data.lowerMs)} to {sign(data.upperMs)}.
        Gaps, clock conflicts and round boundaries limit context.
      </p>
      <div className="record">
        <button disabled={seconds <= 5} onClick={() => set(seconds - 5)}>
          Narrow by 5 s
        </button>
        <button disabled={seconds >= 3600} onClick={() => set(seconds + 5)}>
          Extend by 5 s
        </button>
        <button onClick={() => jump(data.low)}>Window start</button>
        {(["before", "at", "after"] as const).map((key, i) => {
          const sample = data[key];
          return (
            <button
              key={key}
              disabled={!sample}
              aria-pressed={sample?.index === current}
              onClick={() => sample && jump(sample.index)}
            >
              {["Before kill", "Kill event", "After kill"][i]} ·{" "}
              {sample ? sign(sample.offsetMs) : "Unavailable"}
            </button>
          );
        })}
        <button onClick={() => jump(data.high)}>Window end</button>
      </div>
      <p>
        Inspect the participant list below at the displayed event. Positions are
        recorded observations. Physical proximity cannot be confirmed without a
        calibrated plane.
      </p>
    </section>
  );
}
function Stage({
  game,
  page,
  row,
  selected,
  select,
}: {
  game?: Game;
  page: Page;
  row: Frame;
  selected: string;
  select: (id: string) => void;
}) {
  const [[x, y], [right, top]] = page.bounds ?? [
    [0, 0],
    [1, 1],
  ];
  const span = Math.max(right - x, top - y, 1);
  const [reference, load] = useState<Catalog>();
  useEffect(() => {
    if (!game || !hasRegistration(game)) return;
    let active = true;
    void catalog()
      .then((c) => {
        if (active) load(c);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [game]);
  const info = useMemo(
    () => game && referenceFor(game, reference),
    [game, reference],
  );
  const bitmap = useArt(info);
  const plane =
    bitmap &&
    info?.atlas &&
    page.bounds?.every((p) => project(info.atlas!, p[0], p[1]))
      ? info.atlas
      : undefined;
  const backdrop = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [layer, setLayer] = useState("all");
  const state = (id: string) => row.lifeSupport?.[id]?.[0] ?? 0;
  const supported = (id: string) =>
    layer === "all" ||
    (!row.paused &&
      row.order !== "Conflicting" &&
      (layer === "exact" ? state(id) === 2 : state(id) > 0));
  const current = supported(selected) && point(row.lanes[selected]?.position);
  const center =
    plane && current && zoom > 1 ? project(plane, ...current) : undefined;
  const translate = [
    200 - 400 * zoom * (center?.[0] ?? 0.5),
    200 - 400 * zoom * (center?.[1] ?? 0.5),
  ];
  const scale = (p: Point) =>
    plane
      ? project(plane, ...p)!.map((v, i) => translate[i] + 400 * zoom * v)
      : [
          200 +
            (320 *
              (p[0] - (current && zoom > 1 ? current[0] : (right + x) / 2)) *
              zoom) /
              span,
          200 -
            (320 *
              (p[1] - (current && zoom > 1 ? current[1] : (y + top) / 2)) *
              zoom) /
              span,
        ];
  const [tooltip, hint] = useState("");
  const positions = page.participants.map((p) =>
    supported(p.id) ? point(row.lanes[p.id]?.position) : undefined,
  );
  const plotted = positions.filter(Boolean).length;
  useEffect(() => {
    if (plane && bitmap)
      backdrop.current?.getContext("2d")?.drawImage(bitmap, 0, 0, 1000, 1000);
  }, [bitmap, plane, plotted]);
  return (
    <div className="replay-stage">
      <div>
        <h4>
          {plane
            ? "Verified historical plane · " + info?.basis?.floor
            : "Observed XY · source units"}
        </h4>
        {row.lifeSupport && (
          <>
            <label>
              Replay position layer
              <select value={layer} onChange={(e) => setLayer(e.target.value)}>
                <option value="all">Reported XY · all states</option>
                <option value="living">Exact + reconstructed alive</option>
                <option value="exact">Exact alive only</option>
              </select>
            </label>
            <p>
              Dashed markers use reconstructed alive evidence up to three
              seconds old. Faded markers have dead or unverified state.
              Positions always come from this event.
            </p>
          </>
        )}
        <p>
          {plane
            ? "Catalog axes · +Y right, −X down."
            : "Round extent · X right, Y up. Floor unknown."}{" "}
          {plotted} of {page.participants.length} displayed positions. No
          inferred geometry or interpolation. The last column measures
          straight-line differences in reported XY from the selected participant
          at this event. Source units only. Positions may be stale or on
          different levels.
        </p>
        {page.bounds && positions.some(Boolean) ? (
          <>
            <svg
              viewBox="0 0 400 400"
              role="img"
              aria-label="Exact event coordinates by participant number. Values in the participant table."
            >
              {plane && (
                <foreignObject
                  x={translate[0]}
                  y={translate[1]}
                  width={400 * zoom}
                  height={400 * zoom}
                >
                  <canvas
                    ref={backdrop}
                    width={1000}
                    height={1000}
                    style={{ width: "100%", height: "100%" }}
                  />
                </foreignObject>
              )}
              {!plane &&
                [40, 120, 200, 280, 360].map((n) => (
                  <path
                    key={n}
                    d={"M 20 " + n + " h 360 M " + n + " 20 v 360"}
                    stroke="currentColor"
                    opacity=".15"
                  />
                ))}
              {positions.map((pos, i) => {
                if (!pos) return null;
                const p = page.participants[i];
                const [cx, cy] = scale(pos);
                const first = p.team === page.participants[0].team;
                return (
                  <g
                    key={p.id}
                    transform={"translate(" + cx + " " + cy + ")"}
                    fill="none"
                    stroke={first ? "var(--series-one)" : "var(--series-two)"}
                    strokeWidth="2"
                  >
                    <title>
                      {p.name +
                        " · " +
                        pos.join(", ") +
                        " · " +
                        lifeLabel(state(p.id))}
                    </title>
                    {role(row, p.id) && (
                      <>
                        <circle
                          r="16"
                          stroke="currentColor"
                          strokeDasharray={
                            role(row, p.id) === "Victim" ? "3 3" : "none"
                          }
                        />
                        <text
                          fill="currentColor"
                          y="-19"
                          textAnchor="middle"
                          stroke="none"
                        >
                          {role(row, p.id)}
                        </text>
                      </>
                    )}
                    {p.id === selected && (
                      <circle r="19" stroke="currentColor" />
                    )}
                    <g
                      strokeDasharray={
                        state(p.id) > 0 && state(p.id) !== 2 ? "4 3" : undefined
                      }
                      opacity={row.lifeSupport && state(p.id) <= 0 ? 0.45 : 1}
                    >
                      {first ? (
                        <circle r="12" />
                      ) : (
                        <rect x="-12" y="-12" width="24" height="24" />
                      )}
                    </g>
                    <text
                      stroke="none"
                      y="5"
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize="14"
                      fontWeight="bold"
                    >
                      {i + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
            <button onClick={() => setZoom(zoom === 1 ? 2 : 1)}>
              {zoom === 1 ? "Zoom 2×" : "Reset zoom"}
            </button>
          </>
        ) : (
          <Feedback>
            No exact coordinates for the selected layer at this event.
          </Feedback>
        )}
      </div>
      <div>
        <h4>
          {row.role ?? "Observation"} · {row.type}
        </h4>
        <p>
          {row.time} · precision {row.precisionNs} ns · {row.order} order
        </p>
        <p>
          Feed clock {row.clockSeconds ?? "unknown"} · elapsed from freeze end{" "}
          {row.elapsedMs ?? "unknown"} ms
        </p>
        <p>
          Session {row.session} · sequence {row.sequence} · ordinal{" "}
          {row.ordinal} · {row.eventId}
        </p>
        {Object.entries(row.action).map(([k, v]) => (
          <p key={k}>
            {k} · {page.participants.find((p) => p.id === v)?.name ?? v}
          </p>
        ))}
        {!page.hasFacts && <p>Event annotations unavailable</p>}
        {page.scopeId === "device" && (
          <>
            <h4>Five-player XY spread</h4>
            <p>
              Mean of ten pairwise coordinate differences, in source units. All
              five players need exact living and position observations.
            </p>
            {[...new Set(page.participants.map((p) => p.team))].map((team) => {
              const spread =
                row.order === "Conflicting" || row.paused
                  ? null
                  : teamSpread(
                      page.participants
                        .filter((p) => p.team === team)
                        .map((p) => row.lanes[p.id]),
                    );
              return (
                <p key={team}>
                  {team} · {spread?.toFixed(1) ?? "Incomplete"}
                </p>
              );
            })}
          </>
        )}
        <h4>Spike · last observed event</h4>
        {row.lastSpikeEvent ? (
          <p>
            {row.lastSpikeEvent.action} · {row.lastSpikeEvent.time} ·{" "}
            {page.participants.find((p) => p.id === row.lastSpikeEvent?.actor)
              ?.name ?? "Unknown actor"}{" "}
            · {row.lastSpikeEvent.eventId}
          </p>
        ) : (
          <p>No observed event in this segment</p>
        )}
        {row.objectiveConflict && <p>Conflicting objective evidence</p>}
      </div>
      <Table
        label="Replay participants"
        columns={[
          "Player",
          "Team / side",
          "Agent",
          "Last alive flag",
          "Spatial life evidence",
          "XY",
          "Health",
          "Armor",
          "Credits",
          "Orientation",
          "Operator possession",
          "XY separation",
        ]}
      >
        {page.participants.map((p, i) => {
          const lane = row.lanes[p.id] ?? {};
          return (
            <tr key={p.id} className={role(row, p.id) ? "moment-role" : ""}>
              <td>
                <button
                  data-participant={p.id}
                  onFocus={() => hint(p.id)}
                  onBlur={() => hint("")}
                  onPointerEnter={() => hint(p.id)}
                  onPointerLeave={() => hint("")}
                  aria-describedby={tooltip === p.id ? "moment-tip" : undefined}
                  aria-pressed={p.id === selected}
                  onClick={() => select(p.id)}
                >
                  {i + 1} · {p.name ?? p.id} {role(row, p.id)}
                </button>
                {tooltip === p.id && (
                  <span role="tooltip" id="moment-tip">
                    {p.agent} · {lifeLabel(state(p.id))} · XY{" "}
                    {value(lane.position)} · Health {value(lane.currentHealth)}{" "}
                    · {row.time}
                  </span>
                )}
              </td>
              <td>
                {p.team ?? "Unknown"} · {value(lane.side)}
              </td>
              <td>{p.agent ?? "Unknown"}</td>
              <td>{value(lane.alive)}</td>
              <td>
                {lifeLabel(state(p.id))}
                {row.lifeSupport?.[p.id]?.[1] != null && (
                  <> · event {row.lifeSupport[p.id][1]! + 1}</>
                )}
              </td>
              {[
                "position",
                "currentHealth",
                "currentArmor",
                "money",
                "orientation",
                "possession",
              ].map((k) => (
                <td key={k}>{value(lane[k])}</td>
              ))}
              <td>
                {row.order === "Conflicting" || row.paused
                  ? "Unknown"
                  : (separation(row.lanes[selected], lane)?.toFixed(1) ??
                    "Unknown")}
              </td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}
export function Replay({
  game,
  filters,
  scopeId,
  mapId,
  round,
  rounds,
  choose,
  read = get,
  participant,
  initial,
  visit,
}: Props) {
  const [anchor, pick] = useState<Focused | undefined>(
    initial?.eventId && initial.index != null
      ? { eventId: initial.eventId, index: initial.index }
      : undefined,
  );
  const origin = useRef<HTMLButtonElement | null>(null);
  const close = () => {
    focus("");
    origin.current?.focus();
  };
  const [page, setPage] = useState<Page>(),
    [adjacent, buffer] = useState<Page>(),
    [index, setIndex] = useState(initial?.index ?? 0),
    [playing, play] = useState(false),
    [speed, rate] = useState(1),
    [player, focus] = useState(participant ?? ""),
    [error, fail] = useState(false),
    [retry, reload] = useState(0),
    [request, seek] = useState({ start: initial?.index ?? 0, cursor: "" }),
    [notice, tell] = useState("");
  const count = useRef(0);
  const identity = useRef("");
  const query = new URLSearchParams({
    scopeId,
    module: filters.module,
    team: filters.team,
    mapId,
    roundId: String(round),
  })
    .toString()
    .replaceAll("+", "%20");
  const root = "/matches/" + encodeURIComponent(filters.matchId);
  const path = root + "/replay/windows?" + query;
  const valid = (r: Page, start: number) => {
    if (
      r.scopeId !== scopeId ||
      r.matchId !== filters.matchId ||
      r.mapId !== mapId ||
      r.roundId !== round ||
      r.start !== start ||
      (identity.current && identity.current !== r.mask) ||
      (r.total &&
        (!r.events.length ||
          r.events.length > 100 ||
          start + r.events.length > r.total))
    )
      throw Error("Changed evidence");
    return r;
  };
  useEffect(() => {
    const ac = new AbortController();
    fail(false);
    setPage(undefined);
    buffer(undefined);
    read<Page>(
      path +
        (request.cursor
          ? "&cursor=" + request.cursor
          : "&start=" + request.start),
      ac.signal,
    )
      .then((r) => {
        if (ac.signal.aborted) return;
        valid(r, request.start);
        identity.current = r.mask;
        count.current = r.total ?? 0;
        setPage(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) {
          fail(true);
          play(false);
        }
      });
    return () => ac.abort();
  }, [path, request, retry]);
  useEffect(() => {
    if (!page?.nextCursor || !playing || adjacent) return;
    const ac = new AbortController();
    read<Page>(path + "&cursor=" + page.nextCursor, ac.signal)
      .then((r) => {
        if (!ac.signal.aborted)
          buffer(valid(r, page.start + page.events.length));
      })
      .catch(() => {
        if (!ac.signal.aborted)
          tell("Adjacent page unavailable. Loading on demand.");
      });
    return () => ac.abort();
  }, [page, playing, path, adjacent]);
  const i = page ? index - page.start : -1;
  const row = page?.events[i];
  const next = page?.events[i + 1] ?? adjacent?.events[0];
  const jump = (n: number, auto = false) => {
    if (n < 0 || n >= count.current) return;
    if (!auto) {
      play(false);
      tell("");
    }
    focus("");
    setIndex(n);
    if (page && n >= page.start && n < page.start + page.events.length) return;
    if (
      adjacent &&
      n >= adjacent.start &&
      n < adjacent.start + adjacent.events.length
    ) {
      setPage(adjacent);
      buffer(undefined);
      return;
    }
    const cursor =
      page && n === page.start + page.events.length ? page.nextCursor : "";
    buffer(undefined);
    setPage(undefined);
    seek({ start: n, cursor: cursor ?? "" });
  };
  useEffect(() => {
    if (!playing || !row || !page?.total) return;
    if (index + 1 >= page.total) {
      play(false);
      tell("");
      return;
    }
    const gap = change(row, next);
    if (!gap && page.nextCursor) {
      const timer = setTimeout(() => {
        play(false);
        tell("Buffering interrupted. Step forward to retry.");
      }, 4000);
      return () => clearTimeout(timer);
    }
    if (!gap || gap.stop) {
      play(false);
      tell("");
      return;
    }
    const timer = setTimeout(
      () => jump(index + 1, true),
      Math.max(16, gap.ms / speed),
    );
    return () => clearTimeout(timer);
  }, [playing, index, page, next, speed]);
  const position = rounds.indexOf(round);
  const last = count.current - 1;
  const delta = change(row, next);
  const detail =
    row && player
      ? root +
        "/observations?" +
        query +
        "&eventId=" +
        encodeURIComponent(row.eventId) +
        "&playerId=" +
        encodeURIComponent(player)
      : "";
  return (
    <section
      aria-label="Historical replay"
      className="replay"
      onKeyDown={(e) => {
        if (e.key === "Escape" && player) close();
      }}
    >
      <h3>
        Round {round} · {rounds.length} recorded rounds
      </h3>
      <div className="record">
        <button
          disabled={position <= 0}
          onClick={() => choose(rounds[position - 1])}
        >
          Previous round
        </button>
        <button
          disabled={position >= rounds.length - 1}
          onClick={() => choose(rounds[position + 1])}
        >
          Next round
        </button>
      </div>
      {page && (
        <p>
          {page.sourceVersions[0]} · {page.reason}
        </p>
      )}
      {error ? (
        <Feedback error>
          Replay read interrupted.{" "}
          <button
            onClick={() => {
              seek({ start: index, cursor: "" });
              reload((n) => n + 1);
            }}
          >
            Retry window
          </button>
        </Feedback>
      ) : !page ? (
        <p role="status">Loading replay window…</p>
      ) : null}
      {last >= 0 && (
        <>
          <div className="record">
            <button
              disabled={!row || index === last}
              onClick={() => {
                focus("");
                tell("");
                play(!playing);
              }}
            >
              {playing ? "Pause" : "Play"}
            </button>
            <button disabled={!index} onClick={() => jump(index - 1)}>
              Previous event
            </button>
            <button disabled={index >= last} onClick={() => jump(index + 1)}>
              Next event
            </button>
            <label>
              Playback speed
              <select
                value={speed}
                onChange={(e) => rate(Number(e.target.value))}
              >
                {[0.25, 0.5, 1, 2, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}×
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Seek event · {index + 1} of {last + 1}
            <input
              type="range"
              min={0}
              max={last}
              step={1}
              value={index}
              onChange={(e) => jump(Number(e.target.value))}
            />
          </label>
          <p role="status">
            {playing ? "Playing" : "Paused"}{" "}
            {index === last ? "· End of round" : notice && "· " + notice}{" "}
            {delta && "· Next observation " + delta.ms + " ms later"}{" "}
            {delta?.stop &&
              "· Observation gap or feed boundary. Step forward to continue."}
          </p>
          {page && row && (
            <>
              {page.kills?.length ? (
                <label>
                  Kill moment
                  <select
                    value={anchor?.eventId ?? ""}
                    onChange={(e) => {
                      const v = page.kills?.find(
                        (k) => k.eventId === e.target.value,
                      );
                      pick(v);
                      if (v) jump(v.index);
                    }}
                  >
                    <option value="">Choose an elimination</option>
                    {page.kills.map((k, i) => (
                      <option key={k.eventId} value={k.eventId}>
                        {i + 1} · {k.time} ·{" "}
                        {page.participants.find((p) => p.id === k.actor)
                          ?.name ?? "Unknown"}{" "}
                        →{" "}
                        {page.participants.find((p) => p.id === k.target)
                          ?.name ?? "Unknown"}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <p>No indexed eliminations in this round.</p>
              )}
              {anchor && (
                <Moment
                  key={anchor.eventId}
                  event={anchor}
                  query={
                    query + "&matchId=" + encodeURIComponent(filters.matchId)
                  }
                  jump={jump}
                  current={index}
                  read={read}
                />
              )}
              <label>
                Event timeline · current window
                <select
                  value={index}
                  onChange={(e) => jump(Number(e.target.value))}
                >
                  {page.events.map((e, j) => (
                    <option key={e.eventId} value={page.start + j}>
                      {page.start + j + 1} · {e.time} · {e.role ?? e.type}
                    </option>
                  ))}
                </select>
              </label>
              <p>
                Event steps preserve order. Playback pauses at gaps over three
                seconds and feed breaks. Only exact positions are plotted. Other
                fields show their own offsets.
              </p>
              {anchor && (
                <Death
                  key={"death" + anchor.eventId}
                  people={page.participants}
                  read={read}
                  jump={jump}
                  eventId={anchor.eventId}
                  query={
                    query + "&matchId=" + encodeURIComponent(filters.matchId)
                  }
                  visit={visit}
                />
              )}
              <Stage
                game={game}
                page={page}
                row={row}
                selected={player}
                select={(id) => {
                  play(false);
                  origin.current =
                    document.activeElement
                      ?.closest(".replay")
                      ?.querySelector<HTMLButtonElement>(
                        'button[data-participant="' + CSS.escape(id) + '"]',
                      ) ?? null;
                  focus(id === player ? "" : id);
                }}
              />
              {player && <button onClick={close}>Close field detail</button>}
              {detail && <Detail key={detail} path={detail} read={read} />}
            </>
          )}
        </>
      )}
    </section>
  );
}
