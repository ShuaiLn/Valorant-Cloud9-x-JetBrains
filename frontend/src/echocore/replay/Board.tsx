import { Picker } from "../design-system/Picker";
import { inverse, forward, home } from "../spatial/projection";
import { reliefBase, Relief, lightDevice } from "../spatial/Relief";
import { useCallback } from "react";
import { useState, useMemo, useEffect, useRef } from "react";
import { type usePlane, Reference, Fullscreen } from "../spatial/Atlas";
import {
  portrait,
  project,
  replayCheck,
  type SpatialMap,
} from "../../heat-plane";
import { norm } from "../../device-scope";
import { lifeLabel } from "../../device-tactics";
import { playerTip } from "./identity";
import {
  exactXY,
  frameCamera,
  inside,
  placeLabels,
  trail,
  type Bounds,
  type Point,
  type SequenceFrame,
  type framing,
} from "../../spatial";

import { type Person, type Camera, initialCamera } from "./identity";
export { type Person, type Camera, initialCamera } from "./identity";
export function AgentIcon({ name, url }: { name: string; url?: string }) {
  const [image, set] = useState<{ url: string; src: string }>();
  useEffect(() => {
    if (!url) return;
    let active = true,
      src = "";
    void portrait(url)
      .then((blob) => {
        if (!active) return;
        src = URL.createObjectURL(blob);
        set({ url, src });
      })
      .catch(() => {});
    return () => {
      active = false;
      if (src) URL.revokeObjectURL(src);
    };
  }, [url]);
  return image && image.url === url ? (
    <image
      href={image.src}
      x={-16}
      y={-16}
      width={32}
      height={32}
      onError={() => set(undefined)}
    />
  ) : (
    <text
      y={7}
      textAnchor="middle"
      fontWeight="bold"
      fontSize={18}
      fill="currentColor"
    >
      {name.slice(0, 2).toUpperCase() || "?"}
    </text>
  );
}

export function ReplayBoard({
  map,
  reference,
  participants,
  row,
  history,
  frame,
  bounds,
  camera,
  update,
  select,
  selected,
  linked,
  trailPoints,
  inspectPoint,
  branches = [],
  scenario,
  legacy = false,
  scope = "Round",
}: {
  map?: SpatialMap;
  reference: ReturnType<typeof usePlane>;
  participants: Person[];
  row: SequenceFrame;
  history: SequenceFrame[];
  frame: ReturnType<typeof framing>;
  bounds?: Bounds | null;
  camera: Camera;
  update: (c: Camera) => void;
  select: (id: string) => void;
  selected: string;
  linked?: string[];
  trailPoints?: (import("../spatial/analysis").Observation & {
    label: string;
    active: boolean;
  })[];
  inspectPoint?: (i: number, pid: string) => void;
  branches?: string[];
  scenario?: { point?: Point; move: (point: Point) => void };
  legacy?: boolean;
  scope?: string;
}) {
  const { info, layer: overlay, data } = reference;
  const { art } = overlay;
  const [weak, drop] = useState(lightDevice);
  const lose = useCallback(() => drop(true), []);
  const drag = useRef<Point | null>(null);
  const { layer, seconds, follow, names, zoom, full } = camera;
  const set = (patch: Partial<Camera>) => update({ ...camera, ...patch });
  const state = (id: string) => row.lifeSupport?.[id]?.[0] ?? 0;
  const allowed = (id: string) =>
    layer === "all" ||
    (!row.paused &&
      row.order !== "Conflicting" &&
      (layer === "exact" ? state(id) === 2 : state(id) > 0));
  const teams = [
    ...new Map(
      participants
        .filter((p) => p.teamId || p.team)
        .map((p) => [
          p.teamId || p.team,
          p.team ||
            (p.teamId === participants[0]?.teamId ? "Team 1" : "Team 2"),
        ]),
    ).entries(),
  ];
  const color = (team: number) =>
    team === 0
      ? "var(--ec-team-a)"
      : team === 1
        ? "var(--ec-team-b)"
        : "var(--color-text-primary)";
  const players = participants.flatMap((p) => {
    const xy = allowed(p.id) && exactXY(row.lanes?.[p.id]?.position);
    const team = teams.findIndex(([id]) => id === (p.teamId || p.team));
    return xy ? [{ ...p, xy, teamIndex: team, ink: color(team) }] : [];
  });
  const fullBounds = bounds ?? frame?.full;
  const atlas = info?.atlas;
  const extent = legacy ? frame?.full : bounds;
  const check = replayCheck(
    info,
    extent,
    frame,
    players.map((p) => p.xy),
  );
  const plane = overlay.aligned && !check.reason && art ? atlas : undefined;
  const raised = !!art && !weak && camera.depth;
  const base = raised ? reliefBase(art) : home;
  const ground = (p: number[]) =>
    forward(base, [p[0] * 1000, p[1] * 1000], raised);
  const loading = overlay.pending;
  const box = (!full && frame?.outside ? frame.fit : fullBounds) ?? [
    [0, 0],
    [1, 1],
  ];
  const raw = frameCamera(box);
  const focus = players.find((p) => p.id === follow)?.xy;
  const center = plane && focus ? project(plane, ...focus) : undefined;
  const origin = center && ground(center);
  const limit = 300 * (zoom - 1);
  const clamp = (v: number) =>
    follow ? 0 : Math.min(limit, Math.max(-limit, v));
  const panX = clamp(camera.panX),
    panY = clamp(camera.panY);
  const transform: Point = [
    300 + panX - 0.6 * zoom * (origin?.[0] ?? 500),
    300 + panY - 0.6 * zoom * (origin?.[1] ?? 500),
  ];
  function scale(xy: Point): Point | undefined {
    if (plane) {
      const uv = project(plane, ...xy);
      if (!uv) return;
      const [x, y] = ground(uv);
      return [transform[0] + 0.6 * zoom * x, transform[1] + 0.6 * zoom * y];
    }
    if (art || loading) return;
    const [x, y] = raw.at(xy, focus);
    return [300 + panX + 500 * x * zoom, 300 + panY + 500 * y * zoom];
  }
  const visible = (xy: Point) => {
    const p = scale(xy);
    return p &&
      inside(p, [
        [0, 0],
        [600, 600],
      ])
      ? p
      : undefined;
  };
  const plotted = players.flatMap((p) => {
    const anchor = visible(p.xy);
    return anchor ? [{ ...p, anchor }] : [];
  });
  const trailDots = useMemo(() => {
    if (!trailPoints) return [];
    const seen = new Map<string, (typeof trailPoints)[number]>();
    for (const p of trailPoints) {
      const key = p.pid + "|" + p.xy.join(",");
      if (p.active || !seen.get(key)?.active) seen.set(key, p);
    }
    return [...seen.values()].sort(
      (a, b) => Number(a.active) - Number(b.active),
    );
  }, [trailPoints]);
  const canvas = useRef<SVGSVGElement>(null);
  const [size, resize] = useState(600);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      resize(Math.min(entry.contentRect.height, entry.contentRect.width)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [!!players.length, !!art, loading]);
  const ratio =
    names || legacy ? 1 : Math.min(2.2, Math.max(1, 460 / Math.max(1, size)));
  const width = names ? 140 : 44,
    height = 44;
  const labels = placeLabels(
    plotted.map((p) => p.anchor),
    width * ratio,
    height * ratio,
  );
  const selectedLabel = labels[plotted.findIndex((p) => p.id === selected)];
  const paths = useMemo(
    () =>
      participants.map((p) => ({
        id: p.id,
        samples: legacy ? [] : trail(history, p.id, seconds, layer === "exact"),
      })),
    [participants, history, seconds, layer, legacy],
  );
  const geometry = scenario && plane && info?.basis ? plane : undefined;
  const edited =
    geometry && (scenario?.point ?? players.find((p) => p.id === selected)?.xy);
  const marker = edited && scale(edited);
  const reset = () =>
    set({ zoom: 1, follow: "", full: false, panX: 0, panY: 0 });
  const magnify = (factor: number) => {
    const next = Math.max(1, Math.min(8, zoom * factor));
    set({
      zoom: next,
      panX: next === 1 ? 0 : (panX * next) / zoom,
      panY: next === 1 ? 0 : (panY * next) / zoom,
    });
  };
  return (
    <div className="spatial-board">
      <div className="ec-map-tools" inert={!!scenario} data-glass="control">
        <span>
          {plane
            ? info?.basis
              ? "Verified Overlay"
              : "Approximate"
            : art
              ? "Reference"
              : loading
                ? "Loading map"
                : "Raw XY"}
        </span>
        {art && (
          <button
            disabled={weak}
            aria-label="Toggle map depth"
            aria-pressed={!weak && camera.depth}
            onClick={() => set({ depth: !camera.depth })}
          >
            {weak || !camera.depth ? "2D" : "2.5D"}
          </button>
        )}
        <button
          aria-label="Zoom in"
          disabled={zoom >= 8}
          onClick={() => magnify(1.5)}
        >
          +
        </button>
        <button
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => magnify(1 / 1.5)}
        >
          −
        </button>
        <button onClick={reset}>Fit</button>
        <Fullscreen />
      </div>
      <div className="board-legend">
        {teams.map(([key, name], i) => (
          <strong key={key} style={{ color: color(i) }}>
            {i === 0 ? "● " : "■ "}
            {name}
          </strong>
        ))}
        <span>{zoom}×</span>
        <details className="ec-player-options">
          <summary>Players</summary>
          <div className="board-controls">
            {" "}
            <label>
              Follow player
              <Picker
                value={follow}
                choose={(picked, position) =>
                  set({
                    follow: picked,
                    panX: 0,
                    panY: 0,
                    zoom: picked ? Math.max(2, zoom) : 1,
                  })
                }
              >
                <option value="">Overview</option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name ||
                      "Player " +
                        (participants.findIndex(
                          (person) => person.id === p.id,
                        ) +
                          1)}
                    {p.agent && " · " + p.agent}
                  </option>
                ))}
              </Picker>
            </label>{" "}
            <button aria-pressed={names} onClick={() => set({ names: !names })}>
              Names
            </button>
          </div>
        </details>
      </div>
      {!art && !loading && (
        <small>
          {frame?.outside && !full
            ? scope +
              " fit · " +
              frame.outside +
              (frame.outside === 1
                ? " distant XY location"
                : " distant XY locations") +
              " outside fitted bounds. "
            : scope + " extent. "}
          Floor unknown.
        </small>
      )}
      {follow && (!focus || (plane && !center)) && (
        <p role="status">Follow paused. No selected position on this layer.</p>
      )}
      {!loading && (!art || plane) && plotted.length < players.length && (
        <p role="status">
          {players.length - plotted.length}{" "}
          {players.length - plotted.length === 1 ? "position" : "positions"}{" "}
          outside view. Use{" "}
          {plane && check.omitted
            ? "Raw XY and Full XY extent"
            : plane
              ? "Fit view"
              : "Full XY extent"}{" "}
          to inspect.
        </p>
      )}
      {art || (!loading && (players.length || trailDots.length)) ? (
        <svg
          ref={canvas}
          viewBox="0 0 600 600"
          tabIndex={0}
          style={{
            touchAction: limit && !follow ? "none" : "auto",
            cursor: limit && !follow ? "grab" : "auto",
          }}
          onKeyDown={(e) => {
            if (
              e.target !== e.currentTarget ||
              !e.key.startsWith("Arrow") ||
              !limit ||
              follow
            )
              return;
            e.preventDefault();
            e.stopPropagation();
            set({
              panX: clamp(
                panX +
                  (e.key === "ArrowLeft"
                    ? 40
                    : e.key === "ArrowRight"
                      ? -40
                      : 0),
              ),
              panY: clamp(
                panY +
                  (e.key === "ArrowUp" ? 40 : e.key === "ArrowDown" ? -40 : 0),
              ),
            });
          }}
          onPointerDown={(e) => {
            if (
              !limit ||
              follow ||
              (e.target as Element).closest(".player-badge")
            )
              return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = [e.clientX, e.clientY];
          }}
          onPointerMove={(e) => {
            if (
              !drag.current ||
              !e.currentTarget.hasPointerCapture(e.pointerId)
            )
              return;
            const scale = 1 / (e.currentTarget.getScreenCTM()?.a || 1);
            set({
              panX: clamp(panX + scale * (e.clientX - drag.current[0])),
              panY: clamp(panY + scale * (e.clientY - drag.current[1])),
            });
            drag.current = [e.clientX, e.clientY];
          }}
          onLostPointerCapture={() => (drag.current = null)}
          role="group"
          aria-label={
            legacy
              ? "Reported player positions. Select a badge to follow."
              : "Reported player positions. Select a badge for player details."
          }
        >
          {art ? (
            <foreignObject
              x={transform[0] + 0.6 * zoom * (500 + base.x - 500 * base.z)}
              y={transform[1] + 0.6 * zoom * (500 + base.y - 500 * base.z)}
              width={600 * zoom * base.z}
              height={600 * zoom * base.z}
            >
              <Relief art={art!} raised={raised} lose={lose} />
            </foreignObject>
          ) : (
            Array.from({ length: 11 }, (_, i) => (
              <path
                key={i}
                d={"M 0 " + i * 60 + " h 600 M " + i * 60 + " 0 v 600"}
                stroke="currentColor"
                opacity=".12"
              />
            ))
          )}
          {trailDots.map((p, i) => {
            const pos = visible(p.xy);
            if (!pos) return null;
            const ink = color(
              teams.findIndex(([id]) =>
                participants.some(
                  (person) => person.id === p.pid && person.teamId === id,
                ),
              ),
            );
            return (
              <circle
                className="ec-observation"
                key={i}
                cx={pos[0]}
                cy={pos[1]}
                r={p.active ? 9 : 5}
                stroke={ink}
                strokeWidth={p.active ? 4 : 2}
                fill={p.state === 2 ? ink : "var(--ec-page)"}
                opacity={p.active ? 1 : 0.54}
                onClick={() => inspectPoint?.(p.i, p.pid)}
              >
                {p.label && <title>{p.label}</title>}
              </circle>
            );
          })}
          {plotted.map((p) =>
            paths
              .find((v) => v.id === p.id)
              ?.samples.map(({ xy, age, state }, i) => {
                const tooltip = playerTip(p);
                const pt = visible(xy);
                if (!pt) return null;
                return (
                  <circle
                    className="breadcrumb"
                    key={p.id + "-" + i}
                    cx={pt[0]}
                    cy={pt[1]}
                    r={4}
                    opacity={0.85 - (0.65 * age) / seconds}
                    stroke={p.ink}
                    strokeWidth={2}
                    fill={state === 2 ? p.ink : "var(--color-surface)"}
                  >
                    {tooltip && <title>{tooltip}</title>}
                  </circle>
                );
              }),
          )}
          {plotted.map(({ id, anchor, ink }, i) => (
            <line
              key={id}
              x1={anchor[0]}
              y1={anchor[1]}
              x2={labels[i][0]}
              y2={labels[i][1]}
              stroke={ink}
              strokeWidth={2}
            />
          ))}
          {selectedLabel && branches.length > 0 && (
            <path
              pointerEvents="none"
              className="ec-leader"
              d={"M" + selectedLabel[0] + " " + selectedLabel[1] + " H 600"}
              stroke="var(--ec-selected)"
              strokeWidth={2}
              strokeDasharray="6 6"
              fill="none"
            />
          )}
          {plotted
            .map((p, i) => ({ p, i }))
            .sort(
              (a, b) =>
                Number(a.p.id === selected) - Number(b.p.id === selected),
            )
            .map(({ p, i }) => {
              const [x, y] = labels[i],
                life = state(p.id),
                active =
                  selected === p.id ||
                  follow === p.id ||
                  !!linked?.includes(p.id);
              const label =
                  p.name ||
                  "Player " +
                    (participants.findIndex((person) => person.id === p.id) +
                      1),
                agent = p.agent || "";
              const role =
                row.role !== "Elimination" && row.action.actor === p.id
                  ? String(
                      row.action.ability ||
                        row.action.objective ||
                        row.role ||
                        "",
                    )
                  : row.role === "Elimination"
                    ? row.action.actor === p.id
                      ? "Killer"
                      : row.action.target === p.id
                        ? "Victim"
                        : ""
                    : "";
              const tooltip = playerTip(p);
              const description = [
                label,
                agent || "",
                p.team,
                role,
                p.xy.join(", "),
                lifeLabel(life),
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <g
                  data-anchor={p.anchor.join(",")}
                  key={p.id}
                  transform={
                    "translate(" + x + " " + y + ") scale(" + ratio + ")"
                  }
                  role="button"
                  tabIndex={0}
                  aria-label={description}
                  aria-pressed={selected === p.id}
                  className="player-badge"
                  data-player={participants.findIndex(
                    (person) => person.id === p.id,
                  )}
                  onClick={() => select(p.id === selected ? "" : p.id)}
                  onKeyDown={(e) => {
                    if (["Enter", " "].includes(e.key)) {
                      e.stopPropagation();
                      e.preventDefault();
                      select(p.id === selected ? "" : p.id);
                    }
                  }}
                >
                  {tooltip && <title>{tooltip}</title>}
                  <rect
                    className="badge-shell"
                    x={-width / 2}
                    y={-height / 2}
                    width={width}
                    height={height}
                    rx={p.teamIndex === 0 ? 18 : 5}
                    fill="var(--color-surface)"
                    stroke={p.ink}
                    strokeWidth={active ? 5 : 3}
                    strokeDasharray={life > 0 && life !== 2 ? "6 4" : undefined}
                  />
                  <g
                    transform={"translate(" + (names ? -46 : 0) + " 0)"}
                    opacity={row.lifeSupport && life <= 0 ? 0.5 : 1}
                  >
                    <AgentIcon
                      name={agent}
                      url={data?.portraits?.[norm(agent)]}
                    />
                  </g>
                  {names && (
                    <g
                      fill="var(--color-text-primary)"
                      fontWeight={700}
                      fontSize={17}
                    >
                      <text x={-23} y={-1}>
                        {Array.from(label).length > 8
                          ? Array.from(label).slice(0, 7).join("") + "…"
                          : label}
                      </text>
                      <text x={-23} y={16} fontSize={14} fill={p.ink}>
                        {role || (life < 0 ? "Out" : agent.slice(0, 10))}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          {plotted.map(({ id, anchor: [x, y], ink, teamIndex }) => (
            <g
              key={id}
              transform={"translate(" + x + " " + y + ")"}
              fill={ink}
              stroke="var(--color-page)"
              strokeWidth={2}
              pointerEvents="none"
            >
              {teamIndex === 0 ? (
                <circle r={6} />
              ) : (
                <rect x={-5} y={-5} width={10} height={10} />
              )}
            </g>
          ))}
          {marker && geometry && edited && scenario && (
            <g
              role="button"
              tabIndex={0}
              aria-label="Hypothetical position. Drag or use arrow keys."
              transform={"translate(" + marker.join(" ") + ")"}
              style={{ touchAction: "none", cursor: "move" }}
              onKeyDown={(e) => {
                const d = (
                  {
                    ArrowUp: [1, 0],
                    ArrowDown: [-1, 0],
                    ArrowLeft: [0, -1],
                    ArrowRight: [0, 1],
                  } as Record<string, number[]>
                )[e.key];
                if (!d) return;
                e.preventDefault();
                e.stopPropagation();
                const next: Point = [
                  edited[0] + d[0] * 10,
                  edited[1] + d[1] * 10,
                ];
                if (project(geometry, ...next)) scenario.move(next);
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                e.stopPropagation();
                const matrix = canvas.current?.getScreenCTM();
                if (!matrix) return;
                const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
                  matrix.inverse(),
                );
                const [u, v] = inverse(
                  base,
                  [
                    (p.x - transform[0]) / (0.6 * zoom),
                    (p.y - transform[1]) / (0.6 * zoom),
                  ],
                  raised,
                );
                if (u >= 0 && v >= 0 && u <= 1000 && v <= 1000)
                  scenario.move([
                    (v / 1000 - geometry.yScalarToAdd) / geometry.yMultiplier,
                    (u / 1000 - geometry.xScalarToAdd) / geometry.xMultiplier,
                  ]);
              }}
            >
              <circle
                r={25}
                fill="transparent"
                stroke="var(--ec-selected)"
                strokeWidth={4}
                strokeDasharray="6 3"
              />
              <text y={-31} textAnchor="middle" fill="var(--ec-ink)">
                Edit
              </text>
            </g>
          )}
        </svg>
      ) : (
        <p role="status">
          {loading ? "Loading map…" : "No positions at this event."}
        </p>
      )}
      {selectedLabel && branches.length > 0 && (
        <div
          className="ec-map-branch"
          key={selected}
          style={{
            top: Math.max(22, Math.min(68, selectedLabel[1] / 6)) + "%",
          }}
        >
          <strong>{participants.find((p) => p.id === selected)?.name}</strong>
          <span>{branches[0]}</span>
          {branches.length > 1 && (
            <small>{branches.length - 1} more in player details</small>
          )}
        </div>
      )}
      <details>
        <summary>Position key</summary>
        <div className="board-controls">
          {row.lifeSupport && !trailPoints && (
            <label>
              Replay position layer
              <Picker
                value={layer}
                choose={(picked, position) => set({ layer: picked })}
              >
                <option value="all">Reported XY · all states</option>
                <option value="living">Exact + reconstructed alive</option>
                <option value="exact">Exact alive only</option>
              </Picker>
            </label>
          )}
          {!legacy && !trailPoints && (
            <label>
              Observation trails
              <Picker
                value={seconds}
                choose={(picked, position) => set({ seconds: +picked })}
              >
                {[0, 1, 3, 5, 10].map((n) => (
                  <option key={n} value={n}>
                    {n ? n + " s" : "Off"}
                  </option>
                ))}
              </Picker>
            </label>
          )}{" "}
        </div>
        <div className="record">
          {!art && !loading && (
            <button
              aria-pressed={full}
              onClick={() =>
                set({ full: !full, zoom: 1, follow: "", panX: 0, panY: 0 })
              }
            >
              Full XY extent
            </button>
          )}
        </div>{" "}
        {map && info ? (
          <Reference info={info} map={map} layer={overlay} check={check} />
        ) : (
          <p>Raw XY · Map identity unavailable.</p>
        )}
        <small>
          Zoom in and drag or focus the map and use arrow keys to pan in
          Overview. Dots and squares mark reported XY. Lines point to movable
          labels.{" "}
          {row.lifeSupport &&
            "Dashed borders indicate reconstructed life. Faded icons indicate dead or unknown state. "}
          {!legacy &&
            !trailPoints &&
            seconds > 0 &&
            "Fading trails show up to 40 earlier observations per player within the available window. Gaps interrupt trails. "}
          No interpolation. Different levels may overlap.
        </small>
      </details>
    </div>
  );
}
