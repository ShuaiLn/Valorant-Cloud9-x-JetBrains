import { useEffect, useRef, useState } from "react";
import { get } from "./api";
import { Feedback } from "./Access";
import { Reference, SourceGrid, usePlane } from "./Heatmap";
import type { SpatialMap } from "./heat-plane";
import { resolutions, intervals, lifeLabel } from "./device-tactics";

type Point = [number, number];
type Observation = {
  lifeSupport?: [number, number | null];
  id?: string;
  team?: string;
  eventId: string;
  time: string;
  tickNs: string;
  point?: Point | null;
  xy?: Point;
  phase?: string;
  segment: number;
  linked?: boolean;
  break?: string;
  action: string;
  role?: string;
  actor?: string;
  target?: string;
  damage?: number;
  objective?: string;
  attempt?: number;
  item?: string;
  source?: string;
  tradeOf?: string[];
  elapsedAfterPlantMs?: number;
  defuseEngagement?: boolean;
  orientation?: unknown;
  before?: unknown;
  after?: unknown;
};
type Cell = {
  x: number;
  y: number;
  fraction: number;
  seconds: number;
  reconstructed?: number;
};
type TracksData = {
  reason: string;
  scopeId: string;
  matchId: string;
  roundId: number;
  records: Observation[];
  nextCursor: string | null;
  coverage: { records: number | null };
  summary: {
    cells?: Cell[];
    rawCells?: Cell[];
    anchors?: [string, number, number][];
    stepMs?: number;
    emptyBins?: number;
    openings?: Record<string, { opening: boolean; offsetMs: number }>;
    players?: string[];
    teams?: string[];
    observedSeconds?: number;
    requestedSeconds?: number;
    mappedSeconds?: number;
    bins?: number;
    opening?: string;
    firstContact?: string;
    multi?: unknown[];
    clutches?: unknown[];
    conflict?: boolean;
    terminal?: string;
    plantTickNs?: string;
  };
};
const modes = ["movement", "heatmaps", "combat", "spike"] as const;
const labels = ["Movement", "Heatmap", "Combat events", "Spike timeline"];
const bands = ["<1%", "1–<5%", "5–<10%", "10–<25%", "≥25%"];

function Density({
  cells,
  rows,
  spatial,
}: {
  cells: Cell[];
  rows: Observation[];
  spatial?: SpatialMap;
}) {
  // Already normalized cells require their own verified registration.
  // Only the raw source grid above can opt in to an approximate projection.
  const { info, layer } = usePlane(spatial);
  const art =
    info?.basis &&
    layer.art &&
    cells.every((c) =>
      [c.x, c.y].every((v) => Number.isInteger(v) && v >= 0 && v < 20),
    ) &&
    rows.every((r) => !r.point || r.point.every((v) => v >= 0 && v <= 1))
      ? layer.art
      : undefined;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [layers, set] = useState([true, true, true, true, true, true]);
  const [scale, zoom] = useState(1);
  const [x, pan] = useState(0),
    [y, rise] = useState(0);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const paint = () => {
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const size = c.getBoundingClientRect().width;
      if (!size) return;
      const ratio = window.devicePixelRatio || 1;
      c.width = c.height = Math.round(size * ratio);
      ctx.scale(ratio, ratio);
      const css = getComputedStyle(c);
      const color = (v: string) => css.getPropertyValue(v);
      ctx.fillStyle = color("--color-page");
      ctx.fillRect(0, 0, size, size);
      const span = size * scale;
      ctx.translate(size * (0.5 + x) - span / 2, size * (0.5 + y) - span / 2);
      if (art) ctx.drawImage(art, 0, 0, span, span);
      if (layers[0]) {
        for (const cell of cells) {
          const i = [0.01, 0.05, 0.1, 0.25].filter(
            (b) => cell.fraction >= b,
          ).length;
          ctx.fillStyle = color("--series-one");
          ctx.globalAlpha = [0.16, 0.32, 0.5, 0.72, 0.95][i];
          ctx.fillRect(
            (cell.x * span) / 20,
            (cell.y * span) / 20,
            span / 20,
            span / 20,
          );
        }
        ctx.globalAlpha = 1;
      }
      const prev = new Map<string, Observation>();
      for (const r of rows) {
        if (!r.point || !r.id) continue;
        const [px, py] = r.point.map((v) => v * span);
        const last = prev.get(r.id);
        if (
          layers[2] &&
          r.linked &&
          last?.point &&
          last.segment === r.segment
        ) {
          ctx.setLineDash([4, 5]);
          ctx.strokeStyle = color("--color-text-primary");
          ctx.beginPath();
          ctx.moveTo(last.point[0] * span, last.point[1] * span);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        const special =
          (layers[3] && r.action.includes("killed")) ||
          (layers[4] && r.action.includes("ability")) ||
          (layers[5] && r.action.includes("Bomb"));
        if (layers[1] || special) {
          ctx.beginPath();
          ctx.arc(px, py, special ? 6 : 3, 0, Math.PI * 2);
          ctx.fillStyle = color(
            special ? "--color-text-primary" : "--series-two",
          );
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = color("--color-page");
          ctx.stroke();
        }
        prev.set(r.id, r);
      }
    };
    const ro = new ResizeObserver(paint);
    ro.observe(c);
    const mo = new MutationObserver(paint);
    mo.observe(document.documentElement, { attributes: true });
    paint();
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [cells, rows, layers, scale, x, y, art]);
  return (
    <section aria-label="Calibrated density">
      {art && spatial && info && (
        <Reference map={spatial} info={info} layer={layer} fits />
      )}
      <p>
        Share of mapped sample time · {bands.join(" / ")}. Dashed associations
        connect observations only within a segment. Empty cells have no
        evidence.
      </p>
      <div className="record">
        {[
          "Density",
          "Observed points",
          "Associations",
          "Eliminations",
          "Ability uses",
          "Spike events",
        ].map((v, i) => (
          <button
            key={v}
            aria-pressed={layers[i]}
            onClick={() => set(layers.map((on, j) => (j === i ? !on : on)))}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="record">
        {[
          ["Scale", scale, zoom],
          ["Horizontal", x, pan],
          ["Vertical", y, rise],
        ].map(([label, value, set], i) => (
          <label key={String(label)}>
            {String(label)}
            <input
              type="range"
              min={i ? -1 : 1}
              max={i ? 1 : 5}
              step=".1"
              value={Number(value)}
              onChange={(e) =>
                (set as (v: number) => void)(Number(e.target.value))
              }
            />
          </label>
        ))}
      </div>
      <canvas
        ref={canvas}
        style={{ width: "100%", maxWidth: 660, aspectRatio: 1 }}
        aria-label="Observed position and density layers"
      />
      <details>
        <summary>Cell values</summary>
        {cells.map((c) => (
          <p key={c.x + "-" + c.y}>
            {c.x}, {c.y} · {c.seconds} s · {(c.fraction * 100).toFixed(2)}%
          </p>
        ))}
      </details>
    </section>
  );
}

function CoverageStrip({
  anchors,
  step,
  name,
}: {
  anchors: [string, number, number][];
  step: number;
  name: (id: string) => string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [zoom, scale] = useState(1),
    [shift, pan] = useState(0);
  const players = Array.from(new Set(anchors.map((a) => a[0]))).sort();
  const first = Math.min(0, ...anchors.map((a) => Math.floor(a[1] / step)));
  const count =
    anchors.reduce((n, r) => Math.max(n, Math.floor(r[1] / step) + 1), 1) -
    first;
  const width = Math.ceil(count / zoom);
  const start = first + Math.round(((count - width) * shift) / 100);
  const end = start + width;
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const paint = () => {
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const box = c.getBoundingClientRect(),
        d = window.devicePixelRatio || 1;
      c.width = Math.ceil(box.width * d);
      c.height = Math.ceil(box.height * d);
      ctx.scale(d, d);
      const css = getComputedStyle(c);
      ctx.fillStyle = css.getPropertyValue("--color-page");
      ctx.fillRect(0, 0, box.width, box.height);
      const dy = box.height / players.length,
        dx = (box.width - 30) / width;
      ctx.font = "13px system-ui";
      ctx.fillStyle = css.getPropertyValue("--color-text-primary");
      players.forEach((_, i) =>
        ctx.fillText(String(i + 1), 5, i * dy + dy * 0.7),
      );
      for (const [id, t, duration] of anchors) {
        const col = Math.floor(t / step);
        if (col < start || col >= end) continue;
        ctx.fillStyle = css.getPropertyValue(
          duration < step ? "--series-one" : "--series-two",
        );
        ctx.fillRect(
          30 + dx * (col - start),
          dy * players.indexOf(id) + 2,
          dx * 0.9,
          dy - 4,
        );
      }
    };
    const resize = new ResizeObserver(paint);
    resize.observe(c);
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributes: true });
    paint();
    return () => {
      resize.disconnect();
      theme.disconnect();
    };
  }, [anchors, step, zoom, shift]);
  return (
    <section aria-label="Position sampling coverage">
      <h4>
        Observation bins · {(start * step) / 1000}–{(end * step) / 1000} s
      </h4>
      <p>
        Blue marks a sampled bin, red a shortened one. Gaps have no qualifying
        sample. Rows show participants, not paths.
      </p>
      <div className="fields">
        <label>
          Time zoom
          <input
            type="range"
            min="1"
            max="8"
            value={zoom}
            onChange={(e) => scale(Number(e.target.value))}
          />
        </label>
        <label>
          Pan timeline
          <input
            type="range"
            value={shift}
            min="0"
            max="100"
            onChange={(e) => pan(Number(e.target.value))}
          />
        </label>
      </div>
      <canvas
        ref={ref}
        aria-label="Position samples by time bin"
        style={{ width: "100%", height: Math.max(28, players.length * 24) }}
      />
      <details>
        <summary>Participant rows and sampled times</summary>
        <ol>
          {players.map((pid) => (
            <li key={pid}>
              {name(pid)} ·{" "}
              {anchors
                .filter((a) => a[0] === pid)
                .map((a) => a[1])
                .join(", ")}{" "}
              ms
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
export function Tracks({
  spatial,
  scopeId,
  filters,
  mapId,
  roundId,
  players,
}: {
  spatial?: SpatialMap;
  scopeId: string;
  filters: Record<string, string>;
  mapId: string;
  roundId?: string;
  players: { id: string; name: string }[];
}) {
  const [mode, switchTo] = useState(-1),
    [cursor, seek] = useState(""),
    [player, choose] = useState(""),
    [phase, limit] = useState(""),
    [step, rate] = useState("500"),
    [unit, resize] = useState("200"),
    [team, side] = useState("");
  const [data, save] = useState<TracksData>(),
    [error, fail] = useState(false);
  const active = modes[mode];
  const params = new URLSearchParams({
    scopeId,
    team: filters.team,
    module: filters.module,
    mapId,
    limit: "25",
  });
  const match = filters.matchId;
  if (roundId) params.set("roundId", roundId);
  if (player) params.set("playerId", player);
  if (mode < 2) {
    params.set("matchId", match);
    params.set("stepMs", step);
    params.set("cell", unit);
    if (phase) params.set("phase", phase);
    if (team) params.set("historicalTeam", team);
  }
  if (cursor) params.set("cursor", cursor);
  const url =
    mode < 0
      ? ""
      : (mode < 2
          ? "/analysis/" + scopeId
          : "/matches/" + encodeURIComponent(match)) +
        "/" +
        active +
        "?" +
        params.toString().replaceAll("+", "%20");
  useEffect(() => {
    save(undefined);
    fail(false);
    if (!url) return;
    const ac = new AbortController();
    get<TracksData>(url, ac.signal)
      .then((result) => {
        if (ac.signal.aborted) return;
        if (result.scopeId !== scopeId || result.matchId !== match)
          throw Error("Selection changed");
        save(result);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [url]);
  const name = (id?: string) =>
    players.find((p) => p.id === id)?.name || id || "Unknown";
  const summary = data?.summary;
  return (
    <section aria-label="Round analysis" className="native-view">
      <div className="record">
        {labels.map((label, i) => (
          <button
            key={label}
            aria-pressed={mode === i}
            onClick={() => {
              seek("");
              switchTo(mode === i ? -1 : i);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {mode >= 0 && (
        <>
          <h3>{labels[mode]}</h3>
          <div className="fields">
            {players.length > 0 && (
              <label>
                Participant
                <select
                  value={player}
                  onChange={(e) => {
                    seek("");
                    choose(e.target.value);
                  }}
                >
                  <option value="">All participants</option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {mode < 2 && players.length > 0 && (
              <>
                <label>
                  Sampling bin
                  <select
                    value={step}
                    onChange={(e) => {
                      seek("");
                      rate(e.target.value);
                    }}
                  >
                    {intervals.map((n) => (
                      <option key={n} value={n}>
                        {n} ms
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Grid resolution
                  <select
                    value={unit}
                    onChange={(e) => {
                      seek("");
                      resize(e.target.value);
                    }}
                  >
                    {resolutions.map((n) => (
                      <option key={n} value={n}>
                        {n} units
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Round phase
                  <select
                    value={phase}
                    onChange={(e) => {
                      seek("");
                      limit(e.target.value);
                    }}
                  >
                    <option value="">Live exposure · exclude buy</option>
                    {["Freeze", "Active", "Post-plant", "Unknown"].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Historical team
                  <select
                    value={team}
                    onChange={(e) => {
                      seek("");
                      side(e.target.value);
                    }}
                  >
                    <option value="">Both teams</option>
                    {Array.from(new Set([...(summary?.teams || []), team]))
                      .filter(Boolean)
                      .map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                  </select>
                </label>
              </>
            )}
          </div>
          {error ? (
            <Feedback error>
              Analysis unavailable. Refresh the selected evidence.
            </Feedback>
          ) : !data ? (
            <p role="status">Reading selected round…</p>
          ) : (
            <>
              <p role="status">
                Round {data.roundId} · {data.reason}
              </p>
              {summary?.cells && (
                <>
                  <p>
                    Observed bins {summary.bins} · {summary.observedSeconds} s
                    sampled · {summary.requestedSeconds ?? "unknown"} s
                    requested · {summary.mappedSeconds} s mapped. Sample density
                    cannot establish continuous occupancy.
                  </p>
                  {!!summary.anchors?.length && (
                    <CoverageStrip
                      anchors={summary.anchors}
                      step={summary.stepMs!}
                      name={name}
                    />
                  )}
                  {!!summary.rawCells?.length && (
                    <details>
                      <summary>
                        Source grid · sample density by {unit}-unit cell
                      </summary>
                      <SourceGrid
                        cells={summary.rawCells}
                        size={+unit}
                        map={spatial}
                      />
                      <p>
                        Source coordinates. Lower bounds X and Y. Share of
                        sample time · {bands.join(" / ")}. Empty player-time
                        bins {summary.emptyBins ?? "unknown"}.
                      </p>
                      <ol>
                        {summary.rawCells.map((r) => (
                          <li key={r.x + "-" + r.y}>
                            <span
                              className="density-chip"
                              style={{
                                opacity: [0.16, 0.32, 0.5, 0.72, 0.95][
                                  [0.01, 0.05, 0.1, 0.25].filter(
                                    (v) => r.fraction >= v,
                                  ).length
                                ],
                              }}
                              aria-hidden="true"
                            />{" "}
                            X {r.x} Y {r.y} · {r.seconds.toFixed(3)} s ·{" "}
                            {(100 * r.fraction).toFixed(2)}% ·{" "}
                            {(r.reconstructed ?? 0).toFixed(3)} s with
                            reconstructed alive state
                          </li>
                        ))}
                      </ol>
                    </details>
                  )}
                  {mode === 0 && summary.openings && (
                    <details>
                      <summary>Opening and later first sightings</summary>
                      {Object.entries(summary.openings).map(([p, v]) => (
                        <p key={p}>
                          {name(p)} ·{" "}
                          {v.opening ? "Opening" : "Later first observation"} ·
                          +{v.offsetMs} ms
                        </p>
                      ))}
                    </details>
                  )}
                  {!!summary.mappedSeconds && (
                    <Density
                      spatial={spatial}
                      cells={summary.cells}
                      rows={mode === 0 ? data.records : []}
                    />
                  )}
                </>
              )}
              {data.coverage.records != null && mode === 2 && (
                <>
                  <p>
                    First opposing damage {summary?.firstContact ?? "unknown"} ·
                    opening elimination {summary?.opening ?? "unknown"}.
                    Round-wide sequences {summary?.multi?.length} · clutch
                    entries {summary?.clutches?.length}.
                  </p>
                  <details>
                    <summary>Sequence evidence</summary>
                    <p>{JSON.stringify(summary?.multi)}</p>
                    <p>{JSON.stringify(summary?.clutches)}</p>
                  </details>
                </>
              )}
              {data.coverage.records != null && mode === 3 && (
                <p>
                  Recorded terminal state ·{" "}
                  {summary?.conflict
                    ? "Conflicting"
                    : (summary?.terminal ?? "Unknown")}
                  . Missing progress, location and transfers remain unknown.
                </p>
              )}
              {mode !== 1 && (
                <ol>
                  {data.records.map((r) => (
                    <li key={r.eventId + "-" + r.id}>
                      <strong>{r.objective || r.role || name(r.id)}</strong> ·{" "}
                      {r.time} · {r.action}
                      {r.xy ? (
                        <>
                          {" "}
                          · {r.phase} · X {r.xy[0]} Y {r.xy[1]}{" "}
                          {r.lifeSupport && " · " + lifeLabel(r.lifeSupport[0])}
                          {r.break && " · " + r.break}
                        </>
                      ) : (
                        <>
                          {" "}
                          · {name(r.actor)}{" "}
                          {mode === 2 && " → " + name(r.target)}{" "}
                          {r.role === "Damage" &&
                            " · damage " + (r.damage ?? "unknown")}{" "}
                          {r.item || r.source}{" "}
                          {r.attempt && " · attempt " + r.attempt}{" "}
                          {r.elapsedAfterPlantMs != null &&
                            " · " + r.elapsedAfterPlantMs + " ms since plant"}
                        </>
                      )}
                      <details>
                        <summary>Event evidence</summary>
                        {r.eventId}
                        {mode === 2 && (
                          <>
                            <p>Before · {JSON.stringify(r.before)}</p>
                            <p>After · {JSON.stringify(r.after)}</p>
                            <p>
                              Trade links ·{" "}
                              {r.tradeOf?.join(", ") || "None verified"}
                            </p>
                          </>
                        )}
                      </details>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
          {(cursor || data?.nextCursor) && (
            <div className="record">
              <button disabled={!cursor} onClick={() => seek("")}>
                Restart records
              </button>
              <button
                disabled={!data?.nextCursor}
                onClick={() => seek(data!.nextCursor!)}
              >
                More records
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
