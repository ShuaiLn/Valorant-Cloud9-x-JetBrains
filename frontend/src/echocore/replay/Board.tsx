import { layers } from "../spatial/plane";
import { surface, cameraPlane } from "../spatial/plane";
import { fan, ink as playerInk, badgeLayout, TeamMark } from "./Marks";
import "./marks.css";
import { Dialog } from "../design-system/controls";
import { Picker } from "../design-system/Picker";
import { forward, home, compose } from "../spatial/projection";
import { reliefBase, Relief, lightDevice } from "../spatial/Relief";
import { useCallback, useLayoutEffect } from "react";
import { useState, useMemo, useEffect, useRef } from "react";
import { type usePlane, Attribution, Fullscreen } from "../spatial/Atlas";
import { portrait, project, type SpatialMap } from "../../heat-plane";
import { norm } from "../../device-scope";
import { lifeLabel } from "../../device-tactics";
import { playerTip } from "./identity";
import {
  exactXY,
  inside,
  trail,
  type Bounds,
  type Point,
  type SequenceFrame,
  type framing,
} from "../../spatial";

import { type Person, type Camera, initialCamera } from "./identity";
export { type Person, type Camera, initialCamera } from "./identity";
// Share the existing validated public portrait across concurrent consumers
// and short navigation transitions. Never retain an analysis or player key.
type IconResource = {
  pending: Promise<string>;
  src?: string;
  users: number;
  timer?: number;
};
const portraits = new Map<string, IconResource>();
function acquireIcon(url: string) {
  let resource = portraits.get(url);
  if (!resource) {
    const created: IconResource = {
      users: 0,
      pending: portrait(url)
        .then((blob) => {
          if (portraits.get(url) !== created) throw Error("cancelled");
          return (created.src = URL.createObjectURL(blob));
        })
        .catch((error) => {
          if (portraits.get(url) === created) portraits.delete(url);
          throw error;
        }),
    };
    portraits.set(url, created);
    resource = created;
  }
  clearTimeout(resource.timer);
  resource.users++;
  return resource;
}
export function AgentIcon({ name, url }: { name: string; url?: string }) {
  const [image, set] = useState<{ url: string; src: string } | undefined>(
    () => {
      const src = url && portraits.get(url)?.src;
      return url && src ? { url, src } : undefined;
    },
  );
  useLayoutEffect(() => {
    if (!url) return;
    const resource = acquireIcon(url);
    let active = true;
    void resource.pending
      .then((src) => {
        if (active)
          set((current) =>
            current?.url === url && current.src === src
              ? current
              : { url, src },
          );
      })
      .catch(() => {});
    return () => {
      active = false;
      if (!--resource.users && portraits.get(url) === resource) {
        resource.timer = window.setTimeout(() => {
          if (resource.users || portraits.get(url) !== resource) return;
          portraits.delete(url);
          if (resource.src) URL.revokeObjectURL(resource.src);
        }, 1000);
      }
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
  branches = [],
  scenario,
  legacy = false,
  scope = "Round",
  mode = "Replay",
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
  branches?: string[];
  scenario?: { point?: Point; move: (point: Point) => void };
  legacy?: boolean;
  scope?: string;
  mode?: "Replay" | "Routes" | "Formation";
}) {
  const [notices, notice] = useState(false);
  const { info, layer: overlay, data } = reference;
  const [hint, identify] = useState("");
  const [planePin, pin] = useState<string>();
  const [weak, drop] = useState(lightDevice);
  const lose = useCallback(() => drop(true), []);
  const drag = useRef<Point | null>(null);
  const { layer, seconds, names } = camera;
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
  const players = participants.flatMap((p, index) => {
    const xy = allowed(p.id) && exactXY(row.lanes?.[p.id]?.position);
    const team = teams.findIndex(([id]) => id === (p.teamId || p.team));
    return xy
      ? [
          {
            ...p,
            xy,
            teamIndex: team,
            ring: color(team),
            ink: playerInk(index),
          },
        ]
      : [];
  });
  const paths = useMemo(
    () =>
      participants.map((p) => ({
        id: p.id,
        samples: legacy ? [] : trail(history, p.id, seconds, layer === "exact"),
      })),
    [participants, history, seconds, layer, legacy],
  );
  const evidence = [...players, ...paths.flatMap((p) => p.samples)].map(
    (p) => p.xy,
  );
  const scene = surface(
    map?.name ?? "",
    info,
    !!overlay.art && overlay.aligned,
    evidence,
    bounds ?? frame?.full,
    overlay.error,
  );
  const plane = scene.atlas;
  const key = JSON.stringify([mode, scene.signature]);
  // A pin switch must not expose old hits for a single intervening paint.
  const changed = !!planePin && planePin !== key && !overlay.pending;
  const zoom = changed ? 1 : camera.zoom,
    follow = changed ? "" : camera.follow;
  useLayoutEffect(() => {
    if (overlay.pending) return;
    pin(key);
    if (changed) {
      identify("");
      if (!scenario) {
        set({ zoom: 1, panX: 0, panY: 0, follow: "" });
        if (selected) select("");
      }
    }
  }, [key, overlay.pending]);
  const art = plane ? overlay.art : undefined;
  const loading = overlay.pending && !evidence.length;
  const raised = !!art && !weak && camera.depth;
  const fitted = raised ? reliefBase(art) : home;
  const base =
    raised &&
    (
      [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ] as const
    ).some((uv) => {
      return !inside(forward(fitted, [uv[0] * 1000, uv[1] * 1000], true), [
        [0, 0],
        [1000, 1000],
      ]);
    })
      ? home
      : fitted;
  const focus = players.find((p) => p.id === follow)?.xy;
  const center = focus && scene.normalized(focus);
  const origin =
    center && forward(base, [center[0] * 1000, center[1] * 1000], raised);
  const limit = 300 * (zoom - 1);
  const clamp = (v: number) =>
    follow ? 0 : Math.min(limit, Math.max(-limit, v));
  const panX = clamp(camera.panX),
    panY = clamp(camera.panY);
  const offsetX = panX / 0.6 + zoom * (500 - (origin?.[0] ?? 500)),
    offsetY = panY / 0.6 + zoom * (500 - (origin?.[1] ?? 500));
  const view = compose({ z: zoom, x: offsetX, y: offsetY }, base);
  const display = cameraPlane(scene, view, raised, 600);
  const scale = display.at;
  const transform: Point = [
    300 + 0.6 * (offsetX - zoom * 500),
    300 + 0.6 * (offsetY - zoom * 500),
  ];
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
  const canvas = useRef<SVGSVGElement>(null);
  const [size, resize] = useState(600);
  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return;
    function measure() {
      const box = el!.getBoundingClientRect();
      const size = Math.min(box.width, box.height);
      if (size > 0) resize(size);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    document.addEventListener("fullscreenchange", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("fullscreenchange", measure);
    };
  }, [!!players.length, !!art, loading]);
  const { width, height, ratio, labels, conflict } = badgeLayout(
    plotted.map((p) => p.anchor),
    size,
    names,
  );
  const showNames = width > 40;
  const selectedLabel = labels[plotted.findIndex((p) => p.id === selected)];
  const detail = !changed && plotted.find((p) => p.id === selected);
  const hover = !changed && plotted.find((p) => p.id === hint);
  const anchorId = useRef<SVGGElement | null>(null);
  function toggle(id: string, node: SVGGElement) {
    if (id !== selected) anchorId.current = node;
    node.focus({ preventScroll: true });
    select(id === selected && !scenario ? "" : id);
  }
  function close() {
    identify("");
    if (!selected || scenario) return;
    select("");
    anchorId.current?.focus({ preventScroll: true });
  }
  const spokes =
    detail && selectedLabel && !conflict
      ? fan(
          selectedLabel,
          labels,
          plotted.map((p) => p.anchor),
          ratio,
          width,
          [
            detail.name || "Player",
            detail.agent || "Unknown",
            lifeLabel(state(detail.id)),
          ],
        )
      : [];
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
    <div
      className="spatial-board"
      data-layers={layers[scenario ? "What-If" : mode].join(",")}
      onKeyDown={(e) => {
        if (e.key === "Escape" && selected && !scenario) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <div className="ec-map-tools" inert={!!scenario} data-glass="control">
        <span>
          {overlay.pending ? "Loading map · " : ""}
          {scene.metadata.confidence}
          {scene.metadata.donor && " · " + scene.metadata.donor}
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
      <div className="board-legend" inert={!!scenario}>
        {teams.map(([key, name], i) => (
          <strong key={key} style={{ color: color(i) }}>
            <TeamMark
              id={participants.find((p) => p.teamId === key)?.teamId ?? ""}
              name={name}
            />
            {i === 0 ? "● " : "■ "}
            {name}
          </strong>
        ))}
        <span>{Number(zoom.toFixed(2))}×</span>
        <details className="ec-player-options">
          <summary>Players</summary>
          <div className="board-controls">
            {" "}
            <label>
              Follow player
              <Picker
                value={follow}
                adornment={(i) => {
                  const p = participants[i - 1];
                  return (
                    p && (
                      <span className="ec-player-mark">
                        <TeamMark id={p.teamId ?? ""} name={p.team || "Team"} />
                        <i
                          className="roster-ink"
                          style={{ background: playerInk(i - 1) }}
                        />
                      </span>
                    )
                  );
                }}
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
      {conflict && plotted.length > 0 && (
        <details className="ec-grouped">
          <summary>Choose player · {plotted.length}</summary>
          {plotted.map((p) => (
            <button
              key={p.id}
              aria-pressed={p.id === selected}
              onClick={() => select(p.id === selected ? "" : p.id)}
            >
              {p.name || p.id} · {p.agent} · {p.team}
            </button>
          ))}
        </details>
      )}
      {follow && (!focus || (plane && !center)) && (
        <p className="ec-map-note" role="status">
          Follow paused. No selected position on this layer.
        </p>
      )}
      {!loading && (!art || plane) && plotted.length < players.length && (
        <p className="ec-map-note" role="status">
          {players.length - plotted.length}{" "}
          {players.length - plotted.length === 1 ? "position" : "positions"}{" "}
          outside view. Use Fit to inspect.
        </p>
      )}
      {art || (!loading && players.length) ? (
        <svg
          ref={canvas}
          onClick={(e) => {
            if (
              !(e.target as Element).closest(".player-badge,.ec-observation")
            ) {
              e.stopPropagation();
              close();
            }
          }}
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
            <rect
              width="600"
              height="600"
              rx="12"
              fill="var(--ec-page)"
              opacity=".55"
            />
          )}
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
          {!conflict &&
            plotted.map(({ id, anchor, ink }, i) => (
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
          {selectedLabel &&
            spokes.map(({ x, y }, i) => (
              <line
                key={i}
                pointerEvents="none"
                x1={selectedLabel[0]}
                y1={selectedLabel[1]}
                x2={x}
                y2={y}
                stroke={detail ? detail.ink : "currentColor"}
                strokeWidth={2}
              />
            ))}
          {selectedLabel &&
            spokes.map(({ x, y, label }, i) => (
              <g key={i} className="ec-spoke" pointerEvents="none">
                <g
                  transform={
                    "translate(" + x + " " + y + ") scale(" + ratio + ")"
                  }
                >
                  <rect
                    x={-49}
                    y={-12}
                    width={98}
                    height={24}
                    rx={12}
                    fill="var(--ec-raised)"
                    stroke="var(--ec-rule)"
                  />
                  <text
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight="bold"
                    y={4}
                    fill="var(--ec-ink)"
                  >
                    {label}
                  </text>
                </g>
              </g>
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
          {!conflict &&
            plotted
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
                  selected === p.id ? "Selected" : "",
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
                    onPointerEnter={() => identify(p.id)}
                    onPointerLeave={() => identify("")}
                    onFocus={() => identify(p.id)}
                    onBlur={() => identify("")}
                    onClick={(e) => toggle(p.id, e.currentTarget)}
                    onKeyDown={(e) => {
                      if (["Enter", " "].includes(e.key)) {
                        e.stopPropagation();
                        e.preventDefault();
                        toggle(p.id, e.currentTarget);
                      }
                    }}
                  >
                    {tooltip && <title>{tooltip}</title>}
                    {active && (
                      <rect
                        x={-width / 2 - 3}
                        y={-height / 2 - 3}
                        width={width + 6}
                        height={height + 6}
                        rx={p.teamIndex === 0 ? 23 : 8}
                        fill="none"
                        stroke="var(--ec-selected)"
                        strokeWidth={2}
                      />
                    )}
                    <rect
                      className="badge-shell"
                      x={-width / 2}
                      y={-height / 2}
                      width={width}
                      height={height}
                      rx={p.teamIndex === 0 ? 20 : 5}
                      fill="var(--color-surface)"
                      stroke={p.ring}
                      strokeWidth={3}
                      strokeDasharray={
                        life > 0 && life !== 2 ? "6 4" : undefined
                      }
                    />
                    <g
                      transform={"translate(" + (showNames ? -46 : 0) + " 0)"}
                      opacity={row.lifeSupport && life <= 0 ? 0.5 : 1}
                    >
                      <AgentIcon
                        name={agent || label}
                        url={data?.portraits?.[norm(agent)]}
                      />
                    </g>
                    <circle
                      cx={width / 2 - 4}
                      cy={height / 2 - 4}
                      r={5}
                      fill={p.ink}
                      stroke="var(--ec-page)"
                    />
                    {life <= 0 && (
                      <text
                        textAnchor="middle"
                        y={16}
                        fontWeight={700}
                        fontSize={life < 0 ? 11 : 9}
                        fill="var(--ec-ink)"
                        stroke="var(--ec-page)"
                        strokeWidth={3}
                        paintOrder="stroke"
                      >
                        {life < 0 ? "Dead" : "Unknown"}
                      </text>
                    )}
                    {showNames && (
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
                        <text x={-23} y={16} fontSize={14} fill="var(--ec-ink)">
                          {role || (life < 0 ? "Out" : agent.slice(0, 10))}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
          {plotted.map(({ id, anchor: [x, y], ink, teamIndex, ring }) => (
            <g
              key={id}
              transform={"translate(" + x + " " + y + ")"}
              fill={ink}
              stroke={ring}
              opacity={state(id) <= 0 ? 0.6 : 1}
              strokeDasharray={
                state(id) > 0 && state(id) !== 2 ? "4 2" : undefined
              }
              strokeWidth={2}
              pointerEvents="none"
            >
              {selected === id && (
                <circle r={10} fill="none" stroke="var(--ec-selected)" />
              )}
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
                const xy = display.pick([p.x, p.y]);
                if (xy) scenario.move(xy);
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
      {!scenario && (
        <div className="ec-identify" aria-live="polite">
          {hover && hover.id !== selected && (
            <span>
              {playerTip(hover) || hover.id} · {lifeLabel(state(hover.id))}
            </span>
          )}
          {detail && (
            <div
              className="ec-fan"
              style={{ borderColor: detail.ink }}
              key={selected}
            >
              <TeamMark id={detail.teamId ?? ""} name={detail.team || "Team"} />
              <strong>Selected · {detail.name || detail.id}</strong>
              <span>
                {detail.agent || "Agent unknown"} · {detail.team}
              </span>
              <span>{lifeLabel(state(detail.id))}</span>
              {["health", "kills", "weapon"].map((k) => {
                const v = (row.lanes?.[detail.id] as Record<string, unknown>)?.[
                  k
                ];
                return Array.isArray(v) &&
                  v[2] === "Exact" &&
                  ["number", "string"].includes(typeof v[0]) ? (
                  <span key={k}>
                    {k} · {v[0]}
                  </span>
                ) : null;
              })}
              {branches.length > 0 && (
                <span>
                  {branches[0]}
                  {branches.length > 1
                    ? " · " + (branches.length - 1) + " more in player details"
                    : ""}
                </span>
              )}
            </div>
          )}
        </div>
      )}
      {!scenario && (
        <div className="ec-observation-tools">
          {row.lifeSupport && !legacy && (
            <label>
              Positions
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
          {!legacy && (
            <label>
              Trails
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
          )}
          {art && (
            <>
              <small>Riot Games · Valorant-API</small>
              <button onClick={() => notice(true)}>Attribution</button>
            </>
          )}
          {!art && !loading && (
            <small>{scene.metadata.reason} · Floor unknown</small>
          )}
          <a href="#analysis/limits">Limitations</a>
        </div>
      )}
      {notices && (
        <Dialog title="Map attribution" close={() => notice(false)}>
          <Attribution />
        </Dialog>
      )}
    </div>
  );
}
