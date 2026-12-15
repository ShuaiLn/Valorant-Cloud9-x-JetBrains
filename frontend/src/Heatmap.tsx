import { useEffect, useMemo, useRef, useState } from "react";
import {
  CELL,
  STEP,
  resolutions,
  intervals,
  metrics,
  sampled,
  usesLife,
  type Metric,
  type HeatFilter,
  type Slice,
  type Page,
} from "./device-tactics";
import { type Game } from "./device-scope";
import {
  catalog,
  referenceFor,
  verifiedArt,
  fits,
  layout,
  gaussian,
  raster,
  intensity,
  type Catalog,
  type Scale,
} from "./heat-plane";
export { catalog, project, calibration } from "./heat-plane";
import type { Workspace } from "./Device";
import { Table } from "./Shell";
import type { Link } from "./Death";

const fmt = (n: number) => n.toFixed(2);
const pct = (n: number, total: number) =>
  total ? fmt((n * 100) / total) + "%" : "Unavailable";
type View = { z: number; x: number; y: number };
const initial = { z: 1, x: 0, y: 0 };
type Style = {
  smooth: boolean;
  radius: number;
  opacity: number;
  scale: Scale;
  context: boolean;
};
const palette = [
  [49, 81, 172],
  [25, 166, 219],
  [57, 213, 181],
  [253, 220, 90],
  [251, 123, 52],
  [221, 41, 72],
];
const ramp = Array.from({ length: 256 }, (_, i) => {
  const t = (i * (palette.length - 1)) / 255,
    j = Math.min(palette.length - 2, Math.floor(t));
  return palette[j].map((v, k) =>
    Math.round(v + (t - j) * (palette[j + 1][k] - v)),
  );
});
const color = (v: number) => "rgb(" + ramp[Math.round(255 * v)].join(",") + ")";
function Density({
  plan,
  style,
  peak,
  view,
  move,
  inspect,
  art,
  selected,
}: {
  plan: ReturnType<typeof layout> & { field?: ReturnType<typeof gaussian> };
  style: Style;
  peak: number;
  view: View;
  move: (v: View) => void;
  inspect: (i: number) => void;
  art?: ImageBitmap;
  selected: number;
}) {
  const { boxes, symbols, field } = plan;
  const canvas = useRef<HTMLCanvasElement>(null),
    drag = useRef<{ x: number; y: number; view: View } | null>(null);
  const [hover, hint] = useState("");
  const image = useMemo(() => {
    if (!field) return;
    const off = document.createElement("canvas");
    off.width = off.height = raster;
    const ctx = off.getContext("2d");
    if (!ctx) return;
    const frame = ctx.createImageData(raster, raster);
    field.pixels.forEach((v, i) => {
      if (!v) return;
      const f = intensity(v, peak, style.scale);
      frame.data.set(ramp[Math.round(f * 255)], i * 4);
      frame.data[4 * i + 3] = 255 * Math.min(1, f * 3);
    });
    ctx.putImageData(frame, 0, 0);
    return off;
  }, [field, peak, style.scale]);
  useEffect(() => {
    const el = canvas.current,
      ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const paint = () => {
      const css = getComputedStyle(el);
      const ink = css.getPropertyValue("--color-text-primary");
      ctx.resetTransform();
      ctx.clearRect(0, 0, 1000, 1000);
      ctx.setTransform(
        view.z,
        0,
        0,
        view.z,
        500 * (1 - view.z) + view.x,
        500 * (1 - view.z) + view.y,
      );
      ctx.globalAlpha = 1;
      if (art) ctx.drawImage(art, 0, 0, 1000, 1000);
      ctx.globalAlpha = style.opacity / 100;
      if (image) ctx.drawImage(image, 0, 0, 1000, 1000);
      for (const { l, t, w, h, s, kind } of boxes) {
        if (!image) {
          const f = intensity(s, peak, style.scale);
          ctx.fillStyle = color(Math.round(f * 10) / 10);
          ctx.fillRect(l, t, Math.max(0.1, w - 0.65), Math.max(0.1, h - 0.65));
        }
        // Glyphs denote underlying occupied cells only. KDE pixels have no
        // source links of their own.
        const x = l + w / 2,
          y = t + h / 2;
        const radius = Math.min(w / 4, h / 4, 3.5 / view.z);
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        if (kind !== 2) {
          ctx.fillStyle = "#fff";
          ctx.fill();
        }
        ctx.lineWidth = 1.3 / view.z;
        ctx.strokeStyle = "#111a29";
        ctx.stroke();
        if (kind !== 0) {
          ctx.strokeStyle = ink;
          ctx.beginPath();
          ctx.moveTo(l + w * 0.18, t + h * 0.82);
          ctx.lineTo(l + w * 0.82, t + h * 0.18);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      if (style.context)
        for (const {
          point: [x, y],
          kind,
        } of symbols) {
          const r = (kind === "Plant" ? 8 : 5) / view.z;
          ctx.lineWidth = 2 / view.z;
          ctx.strokeStyle = ink;
          ctx.beginPath();
          if (kind === "Plant") {
            ctx.moveTo(x, y - r);
            ctx.lineTo(x + r, y);
            ctx.lineTo(x, y + r);
            ctx.lineTo(x - r, y);
            ctx.closePath();
          } else if (kind === "attacker") {
            ctx.moveTo(x, y - r);
            ctx.lineTo(x + r, y + r);
            ctx.lineTo(x - r, y + r);
            ctx.closePath();
          } else if (kind === "defender") ctx.rect(x - r, y - r, 2 * r, 2 * r);
          ctx.stroke();
        }
      const box = boxes[selected];
      if (box) {
        ctx.lineWidth = 3 / view.z;
        ctx.strokeStyle = ink;
        ctx.strokeRect(box.l, box.t, box.w, box.h);
      }
    };
    paint();
    const observer = new MutationObserver(paint);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, [plan, image, style, peak, view, art, selected, boxes, symbols]);
  if (!boxes.length) return <p>No supported density for these filters.</p>;
  function cellAt(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x =
      (((e.clientX - rect.left) * 1000) / rect.width - 500 - view.x) / view.z +
      500;
    const y =
      (((e.clientY - rect.top) * 1000) / rect.height - 500 - view.y) / view.z +
      500;
    return boxes.findIndex(
      (b) => x >= b.l && x < b.l + b.w && y >= b.t && y < b.t + b.h,
    );
  }
  const describe = (i: number) => {
    const b = boxes[i];
    return b
      ? b.x +
          ", " +
          b.y +
          " · " +
          fmt(b.s * 100) +
          "% raw share · " +
          ["Direct", "Mixed evidence", "Reconstructed alive"][b.kind]
      : "";
  };
  return (
    <figure className="density">
      <canvas
        ref={canvas}
        width="1000"
        height="1000"
        role="img"
        tabIndex={0}
        aria-label={
          (image ? "Gaussian estimate" : "Raw grid") +
          " with underlying cells. Arrow keys pan. Inspect cells in the table."
        }
        onKeyDown={(e) => {
          if (!e.key.startsWith("Arrow")) return;
          e.preventDefault();
          move({
            ...view,
            x:
              view.x +
              (e.key === "ArrowLeft" ? 50 : e.key === "ArrowRight" ? -50 : 0),
            y:
              view.y +
              (e.key === "ArrowUp" ? 50 : e.key === "ArrowDown" ? -50 : 0),
          });
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, view };
        }}
        onPointerCancel={() => (drag.current = null)}
        onPointerLeave={() => hint("")}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) {
            hint(describe(cellAt(e)));
            return;
          }
          const rect = e.currentTarget.getBoundingClientRect();
          move({
            ...d.view,
            x: d.view.x + (1000 * (e.clientX - d.x)) / rect.width,
            y: d.view.y + (1000 * (e.clientY - d.y)) / rect.height,
          });
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d || Math.hypot(d.x - e.clientX, d.y - e.clientY) > 5) return;
          const i = cellAt(e);
          if (i >= 0) inspect(i);
        }}
      />
      <figcaption>
        {hover ||
          describe(selected) ||
          "Select a marked cell to locate its source in the table."}
      </figcaption>
      <div
        className="scale"
        style={{
          background:
            "linear-gradient(to right," +
            Array.from({ length: 11 }, (_, i) => color(i / 10)).join(",") +
            ")",
        }}
      />
      <small>
        {image
          ? "Low to peak · Gaussian estimate"
          : "0 to " + fmt(peak * 100) + "% · raw share"}{" "}
        · {style.scale} scale
      </small>
    </figure>
  );
}

export function useArt(ref?: ReturnType<typeof referenceFor>) {
  const [loaded, set] = useState<{
    icon: string;
    sha: string;
    bitmap: ImageBitmap;
  }>();
  useEffect(() => {
    let disposed = false,
      bitmap: ImageBitmap | undefined;
    set(undefined);
    if (!ref) return;
    const basis = ref.basis;
    if (!basis) return;
    void verifiedArt(ref)
      .then((b) => {
        if (disposed) {
          b.close();
          return;
        }
        bitmap = b;
        set({ icon: ref.icon, sha: basis.sha256, bitmap: b });
      })
      .catch(() => {});
    return () => {
      disposed = true;
      bitmap?.close();
    };
  }, [ref]);
  return ref && loaded?.icon === ref.icon && loaded.sha === ref.basis?.sha256
    ? loaded.bitmap
    : undefined;
}
function Reference({
  info,
  map,
  overlay,
}: {
  info: ReturnType<typeof referenceFor>;
  map: Game;
  overlay: boolean;
}) {
  const [failed, fail] = useState(false);
  if (overlay)
    return (
      <p>
        Verified historical overlay · {info.version} · {info.basis?.floor} ·{" "}
        {info.basis?.controls.length} anchors and {info.basis?.holdouts.length}{" "}
        holdouts.
      </p>
    );
  return (
    <>
      <p>
        <strong>Raw XY · X right, Y up</strong> · {map.name} {map.patch}.{" "}
        {info.basis
          ? "Artwork or extent check pending or unavailable."
          : !map.quality?.patchVerified
            ? "Historical patch unverified."
            : info.version &&
                info.version.split(".").slice(0, 2).join(".") !== map.patch
              ? "Catalog patch differs. Historical alignment unavailable."
              : "No verified historical floor and independent control pairs."}
      </p>
      {info.icon && !failed ? (
        <details>
          <summary>
            Separate {map.name} reference · Valorant-API {info.version}
          </summary>
          <p>
            Current catalog · +Y right, −X down. Layout compatibility is
            unverified.
          </p>
          <img
            src={info.icon}
            alt={map.name + " catalog minimap"}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="atlas"
            onError={() => fail(true)}
          />
        </details>
      ) : (
        <small>Map artwork unavailable.</small>
      )}
    </>
  );
}
const defaults: Style = {
  smooth: false,
  radius: 3,
  opacity: 85,
  scale: "Square root",
  context: false,
};
function Appearance({
  style,
  update,
  view,
  move,
  size,
}: {
  style: Style;
  update: (s: Style) => void;
  view: View;
  move: (v: View) => void;
  size: number;
}) {
  return (
    <>
      <div className="heat-controls fields">
        <label>
          Visualization
          <select
            value={style.smooth ? "kde" : "grid"}
            onChange={(e) =>
              update({ ...style, smooth: e.target.value === "kde" })
            }
          >
            <option value="grid">Raw grid</option>
            <option value="kde">Gaussian density (KDE)</option>
          </select>
        </label>
        <label>
          Intensity scaling
          <select
            value={style.scale}
            onChange={(e) =>
              update({ ...style, scale: e.target.value as Scale })
            }
          >
            {["Linear", "Square root", "Logarithmic"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Opacity · {style.opacity}%
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={style.opacity}
            onChange={(e) => update({ ...style, opacity: +e.target.value })}
          />
        </label>
        {style.smooth && (
          <label>
            Smoothing radius · {style.radius * size} units
            <input
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={style.radius}
              onChange={(e) => update({ ...style, radius: +e.target.value })}
            />
          </label>
        )}
      </div>
      <div className="heat-tools">
        <button onClick={() => move({ ...view, z: Math.min(8, view.z * 1.5) })}>
          Zoom in
        </button>
        <button onClick={() => move({ ...view, z: Math.max(1, view.z / 1.5) })}>
          Zoom out
        </button>
        <button onClick={() => move(initial)}>Reset view</button>
        <small>{view.z.toFixed(1)}× · Drag or use arrow keys</small>
      </div>
      <p>
        {style.smooth
          ? "Gaussian estimate from cell centers · radius covers three standard deviations. Color between markers is smoothing only and can cross walls or missing areas."
          : "Raw cell totals · blank cells have no displayed contribution."}{" "}
        No paths or continuous movement inferred.
      </p>
    </>
  );
}
export function SourceGrid({
  cells,
  size,
}: {
  cells: {
    x: number;
    y: number;
    fraction: number;
    seconds?: number;
    reconstructed?: number;
  }[];
  size: number;
}) {
  const [style, update] = useState(defaults),
    [view, move] = useState(initial),
    [selected, select] = useState(-1);
  const plan = useMemo(() => {
    const group = {
      density: cells
        .slice(0, 4096)
        .map((c) => [
          c.x,
          c.y,
          c.fraction,
          !c.reconstructed ? 0 : c.reconstructed === c.seconds ? 2 : 1,
        ]),
      landmarks: [],
    };
    const plane = layout(group, [group], size);
    return {
      ...plane,
      field: style.smooth ? gaussian(plane.boxes, style.radius) : undefined,
    };
  }, [cells, size, style.smooth, style.radius]);
  const peak = plan.field?.peak ?? Math.max(0, ...plan.boxes.map((b) => b.s));
  return (
    <section className="heat" aria-label="Source density">
      <Appearance {...{ style, update, view, move, size }} />
      <p>
        Source XY · X right, Y up. Dots mark direct contributions. Slashes mark
        reconstructed alive support. Historical geometry and floor unverified.
      </p>
      <Density
        {...{ style, view, move, peak, plan, selected }}
        inspect={select}
      />
      {cells.length > 4096 && (
        <small>First 4,096 supplied cells shown. Full evidence below.</small>
      )}
    </section>
  );
}
export function Heatmap({
  sid,
  map,
  d,
  team,
  player,
  round,
}: {
  sid: string;
  map: Game;
  d: Workspace;
  team: string;
  player?: string;
  round: number;
}) {
  const [filter, set] = useState<HeatFilter>({
    team,
    compare: "",
    pid: player ?? "",
    agent: d.filters?.agent ?? "",
    side: "",
    phase: "",
    round: 0,
    ability: d.filters?.ability ?? "",
    item: d.filters?.equipment ?? "",
    all: false,
    layer: "living",
    metric: "exposure",
    cell: CELL,
    step: STEP,
    includeBuy: false,
  });
  const [offset, page] = useState(0),
    [selected, select] = useState([-1, -1]),
    [data, save] = useState<Page>(),
    [message, tell] = useState(""),
    [view, move] = useState(initial),
    [style, update] = useState(defaults);
  const [reference, load] = useState<Catalog>(),
    [enabled, enable] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const parent = root.current?.closest("details");
    if (!parent) return;
    const toggle = () => {
      if (parent.open) enable(true);
    };
    toggle();
    parent.addEventListener("toggle", toggle);
    return () => parent.removeEventListener("toggle", toggle);
  }, []);
  useEffect(() => {
    if (!enabled) return;
    let valid = true;
    catalog()
      .then((c) => {
        if (valid) load(c);
      })
      .catch(() => {});
    return () => {
      valid = false;
    };
  }, [enabled]);
  useEffect(() => {
    if (!enabled || !d.client) return;
    const ac = new AbortController();
    tell("Reading indexed observations…");
    d.client
      .call<Page>(
        "tactics",
        { sid, mapId: map.mapId, filter, offset },
        ac.signal,
      )
      .then((r) => {
        if (!ac.signal.aborted) {
          save(r);
          tell("");
        }
      })
      .catch(() => {
        if (!ac.signal.aborted) {
          save(undefined);
          tell(
            "Evidence unavailable. Narrow the sample or renew device access.",
          );
        }
      });
    return () => ac.abort();
  }, [filter, offset, enabled, d.client, sid, map.mapId, d.assignments]);
  const change = (p: Partial<HeatFilter>) => {
    set({ ...filter, ...p });
    page(0);
    select([-1, -1]);
    save(undefined);
    move(initial);
  };

  const size = filter.cell ?? CELL,
    step = filter.step ?? STEP,
    metric = filter.metric ?? "exposure";
  const indexed = [...d.reports].flatMap(([id, games]) =>
    games
      .filter(
        (m) =>
          d.retained.includes(id) &&
          d.ready.some((a) => a.sid === id && a.mapId === m.mapId),
      )
      .map((m) => ({ sid: id, map: m })),
  );
  const peer = filter.compare ? filter.against?.focus : undefined;
  const other =
    indexed.find((x) => x.sid === peer?.sid && x.map.mapId === peer.mapId)
      ?.map ?? map;
  const compatible = indexed.filter(
    (x) =>
      x.map.quality?.patchVerified &&
      x.map.name === map.name &&
      x.map.patch === map.patch,
  );
  const maps = filter.all ? compatible.map((x) => x.map) : [map];
  const right = filter.all ? maps : [other];
  const people = [...maps, ...right].flatMap((m) => m.participants);
  const names = new Map(people.map((p) => [p.teamId, p.team]));
  const leftInfo = useMemo(
    () => referenceFor(map, reference),
    [map, reference],
  );
  const rightInfo = useMemo(
    () => (other === map ? leftInfo : referenceFor(other, reference)),
    [other, map, leftInfo, reference],
  );
  const leftArt = useArt(leftInfo),
    rightArt = useArt(rightInfo === leftInfo ? undefined : rightInfo);
  const consistent =
    map === other ||
    (map.name === other.name &&
      map.patch === other.patch &&
      !!map.quality?.patchVerified &&
      !!other.quality?.patchVerified);
  const charts = useMemo(() => {
    if (!data) return [];
    const panels = data.groups.map((group, i) => {
      const info = i ? rightInfo : leftInfo,
        bitmap = i && rightInfo !== leftInfo ? rightArt : leftArt;
      const show =
        bitmap &&
        info.atlas &&
        (!consistent ||
          data.groups.length === 1 ||
          (leftArt && (leftInfo === rightInfo || rightArt))) &&
        (consistent ? data.groups : [group]).every((g) =>
          fits(info.atlas!, g, size),
        );
      const plane = layout(
        group,
        consistent ? data.groups : [group],
        size,
        show ? info.atlas : undefined,
      );
      const field = style.smooth
        ? gaussian(plane.boxes, style.radius)
        : undefined;
      return {
        info,
        art: show ? bitmap : undefined,
        plan: { ...plane, field },
        maximum: field?.peak ?? Math.max(0, ...plane.boxes.map((b) => b.s)),
      };
    });
    return panels;
  }, [
    data,
    leftInfo,
    rightInfo,
    leftArt,
    rightArt,
    size,
    consistent,
    style.smooth,
    style.radius,
  ]);
  const peak = Math.max(0, ...charts.map((c) => c.maximum));
  const against = filter.against ?? {
    pid: "",
    agent: "",
    side: "",
    phase: "",
    round: 0,
  };
  function options(
    label: string,
    value: string,
    values: string[],
    onChange: (v: string) => void,
  ) {
    return (
      <label>
        {label}
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">All</option>
          {[...new Set([...values, value])].filter(Boolean).map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
    );
  }
  function slice(second: boolean) {
    const a = second ? against : filter,
      pool = second ? right : maps;
    const label = (s: string) => (second ? "Comparison " + s.toLowerCase() : s);
    const roster = pool
      .flatMap((m) => m.participants)
      .filter((p) => p.teamId === (second ? filter.compare : filter.team));
    const setSlice = (v: Partial<Slice>) =>
      change(second ? { against: { ...against, ...v } } : v);
    return (
      <>
        <label>
          {label("Historical participant")}
          <select
            value={a.pid}
            onChange={(e) => setSlice({ pid: e.target.value })}
          >
            <option value="">All team members</option>
            {[...new Map(roster.map((p) => [p.id, p.name]))].map(([id, n]) => (
              <option key={id} value={id}>
                {n}
              </option>
            ))}
          </select>
        </label>
        {options(
          label("Agent"),
          a.agent,
          roster.map((p) => p.agent),
          (agent) => setSlice({ agent }),
        )}
        {options(
          label("Round side"),
          a.side,
          ["attacker", "defender"],
          (side) => setSlice({ side }),
        )}
        <label>
          {label("Round filter")}
          <select
            value={a.round}
            onChange={(e) => setSlice({ round: +e.target.value })}
          >
            <option value={0}>All eligible rounds</option>
            {[...new Set(pool.flatMap((m) => m.rounds))]
              .sort((a, b) => a - b)
              .map((n) => (
                <option key={n} value={n}>
                  {n}
                  {n === round && !second ? " · focused" : ""}
                </option>
              ))}
          </select>
        </label>
        {options(
          label("Round phase"),
          a.phase,
          [...(filter.includeBuy ? ["Buy"] : []), "Pre-plant", "Post-plant"],
          (phase) => setSlice({ phase }),
        )}
      </>
    );
  }
  const jump = (r: Link) => (
    <button onClick={() => d.visit(r)}>
      {r.sid} · Round {r.round} · event {(r.index ?? 0) + 1}
    </button>
  );
  const pages = Math.max(
    1,
    ...(data?.groups.map((g) =>
      Math.ceil(Math.max(g.sampleCount, g.markCount, g.cellCount) / 20),
    ) ?? []),
  );
  const descriptions: Record<Metric, string> = {
    exposure:
      "Share of estimated player-seconds. Time is clipped at phase, life and evidence boundaries.",
    occupancy:
      "Share of nonempty player windows. Each contributes once, regardless of window length.",
    visits:
      "One visit per player, round and cell, including repeat appearances only once. Re-entry across gaps is unknown.",
    observations:
      "Share of distinct timestamps per player. Includes dead and unknown living states. No time assigned.",
    kills: "Killer XY at a recorded opposing elimination.",
    deaths:
      "Victim XY at a recorded elimination, including self and team deaths.",
    casts:
      "Caster XY at attributed use. Landing and effect locations are unknown.",
    damage: "Actor XY at an attributed positive damage event.",
    plants: "Planter XY at completion. Site boundaries are unknown.",
  };
  const chooseTeam = (second: boolean) => (
    <label>
      {second ? "Compare with" : "Team heatmap"}
      <select
        value={second ? filter.compare : filter.team}
        onChange={(e) => {
          if (second)
            change({
              compare: e.target.value,
              against: e.target.value
                ? { ...against, pid: "", agent: "" }
                : undefined,
            });
          else change({ team: e.target.value, pid: "", agent: "" });
        }}
      >
        {second && <option value="">No comparison</option>}
        {[
          ...new Set(
            (second ? right : maps).flatMap((m) =>
              m.participants.map((p) => p.teamId),
            ),
          ),
        ].map((id) => (
          <option value={id} key={id}>
            {names.get(id)}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <section className="heat" ref={root} aria-label="Position heatmap">
      <h3>
        {map.name} · {map.patch || "Unverified patch"} · {size} × {size} source
        units
      </h3>
      <div className="fields">
        <label>
          Heatmap metric
          <select
            value={metric}
            onChange={(e) => change({ metric: e.target.value as Metric })}
          >
            {Object.entries(metrics).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Grid resolution
          <select
            value={size}
            onChange={(e) => change({ cell: +e.target.value })}
          >
            {resolutions.map((v) => (
              <option value={v} key={v}>
                {v} units
              </option>
            ))}
          </select>
        </label>
        {sampled(metric) && (
          <label>
            Sampling interval
            <select
              value={step}
              onChange={(e) => change({ step: +e.target.value })}
            >
              {intervals.map((v) => (
                <option value={v} key={v}>
                  {v} ms
                </option>
              ))}
            </select>
          </label>
        )}
        {usesLife(metric) && (
          <label>
            Evidence layer
            <select
              value={filter.layer}
              onChange={(e) => change({ layer: e.target.value })}
            >
              <option value="living">Exact + reconstructed alive</option>
              <option value="exact">Exact alive only</option>
            </select>
          </label>
        )}
      </div>
      <div className="fields">
        {chooseTeam(false)}
        {slice(false)}
        {chooseTeam(true)}
      </div>
      <div className="heat-tools">
        <label className="check">
          <input
            type="checkbox"
            checked={!filter.includeBuy}
            onChange={(e) =>
              change({
                includeBuy: !e.target.checked,
                phase: filter.phase === "Buy" ? "" : filter.phase,
                against: {
                  ...against,
                  phase: against.phase === "Buy" ? "" : against.phase,
                },
              })
            }
          />
          Exclude buy phase
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={filter.all}
            disabled={!map.patch || !map.quality?.patchVerified}
            onChange={(e) =>
              change({
                all: e.target.checked,
                team,
                compare: "",
                against: undefined,
                pid: player ?? "",
                round: 0,
              })
            }
          />
          Combine indexed {map.name} series with confirmed patch {map.patch}
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={style.context}
            onChange={(e) => update({ ...style, context: e.target.checked })}
          />
          Show round starts and plants
        </label>
      </div>
      {filter.compare && (
        <fieldset>
          <legend>Comparison filters</legend>
          <div className="fields">
            {!filter.all && (
              <label>
                Comparison series and map
                <select
                  value={peer ? JSON.stringify([peer.sid, peer.mapId]) : ""}
                  onChange={(e) => {
                    const target = indexed.find(
                      (x) =>
                        JSON.stringify([x.sid, x.map.mapId]) === e.target.value,
                    );
                    const m = target?.map ?? map;
                    const primary =
                      m.participants.find((p) => p.teamId === filter.compare)
                        ?.teamId ??
                      d.ready.find(
                        (a) =>
                          a.sid === (target?.sid ?? sid) && a.mapId === m.mapId,
                      )?.team;
                    change({
                      compare: primary ?? "",
                      against: {
                        ...against,
                        pid: "",
                        agent: "",
                        round: 0,
                        focus: target
                          ? { sid: target.sid, mapId: m.mapId }
                          : undefined,
                      },
                    });
                  }}
                >
                  <option value="">Focused series and map</option>
                  {indexed
                    .filter((x) => x.sid !== sid || x.map.mapId !== map.mapId)
                    .map((x) => (
                      <option
                        key={x.sid + x.map.mapId}
                        value={JSON.stringify([x.sid, x.map.mapId])}
                      >
                        {x.sid} · {x.map.name} {x.map.patch}
                      </option>
                    ))}
                </select>
              </label>
            )}
            {slice(true)}
          </div>
          <small>
            {consistent
              ? "Shared extent and scale."
              : "Separate map extents. Positions are not comparable across different versions or maps."}{" "}
            Each panel uses its own sample denominator.
          </small>
        </fieldset>
      )}
      <details>
        <summary>
          Action filters · {filter.ability || "All abilities"} ·{" "}
          {filter.item || "All equipment"}
        </summary>
        <div className="fields">
          {options(
            "Recorded ability",
            filter.ability,
            data?.ability ?? [],
            (ability) => change({ ability }),
          )}
          {options(
            "Recorded equipment",
            filter.item,
            data?.item ?? [],
            (item) => change({ item }),
          )}
        </div>
        <small>
          Equipment matches inventory or attributed use. Possession alone cannot
          establish use. Filters apply to both panels.
        </small>
      </details>
      <Appearance {...{ style, update, view, move, size }} />
      <p>
        {descriptions[metric]}{" "}
        {usesLife(metric)
          ? "Dot = explicit alive. Slash = reconstructed alive. Both = mixed. All XY are reported."
          : "Dots mark reported event cells."}
      </p>
      {style.context && (
        <p>
          Round starts at freeze end · △ attacker · □ defender · ◇ recorded
          plant. Markers use the selected roster and phases before action
          filters.
        </p>
      )}
      <p role="status">{message}</p>
      {data && !message && (
        <>
          <div className={data.groups.length > 1 ? "pair" : ""}>
            {data.groups.map((g, i) => {
              const chart = charts[i],
                m = i ? other : map;
              const pos = selected[0] === i ? selected[1] : -1;
              return (
                <article key={i}>
                  <h3>
                    {names.get(g.team)} · {m.name} {m.patch} ·{" "}
                    {filter.all
                      ? g.series + " contributing series"
                      : i && peer
                        ? peer.sid
                        : sid}
                  </h3>
                  <div className="heat-stats">
                    <div>
                      <strong>{g.sampleCount}</strong>filtered observations
                    </div>
                    <div>
                      <strong>{g.count}</strong>contributions
                    </div>
                    <div>
                      <strong>{g.cellCount}</strong>occupied cells
                    </div>
                    <div>
                      <strong>{pct(g.fresh, g.events)}</strong>reported XY
                    </div>
                  </div>
                  {sampled(metric) ? (
                    <p>
                      Estimated exposure{" "}
                      <strong>{pct(g.observed, g.requested)}</strong> ·{" "}
                      {fmt(g.observed)} s from {fmt(g.requested)} s eligible
                      player-time. {g.expected - g.count} of {g.expected}{" "}
                      windows empty.
                    </p>
                  ) : metric === "observations" || metric === "visits" ? (
                    <p>No time assigned. {g.rounds} eligible rounds.</p>
                  ) : (
                    <p>
                      {g.count} of {g.eligibleActions} recorded events with
                      usable XY. Event recall unknown.
                    </p>
                  )}
                  <Reference
                    key={m.mapId}
                    info={chart.info}
                    map={m}
                    overlay={!!chart.art}
                  />
                  <Density
                    plan={chart.plan}
                    {...{ style, view, move, peak }}
                    art={chart.art}
                    selected={pos}
                    inspect={(j) => {
                      select([i, j]);
                      page(20 * Math.floor(j / 20));
                    }}
                  />
                  {g.cellCount > g.density.length && (
                    <p>
                      Showing the highest {g.density.length} cells. Full table
                      below.
                    </p>
                  )}
                  {style.context && g.contextCount > g.landmarks.length && (
                    <p>
                      Showing the first {g.landmarks.length} of {g.contextCount}{" "}
                      reference points.
                    </p>
                  )}
                  <p>
                    {g.alive} exact alive · {g.bounded} recent flag · {g.health}{" "}
                    supported by health · {g.dead} dead · {g.unknown} unknown
                    among reported XY. {g.conflicts} conflicting timestamps.
                  </p>
                  <details>
                    <summary>
                      Coverage and uncertainty · {g.rounds} eligible rounds
                    </summary>
                    <p>
                      {g.fresh} explicit XY across {g.events} player-events.{" "}
                      {g.excluded} excluded player-rounds · {g.gaps} player gaps
                      over three seconds within phases · {g.missingBuy} missing
                      buy intervals. Repeated coordinates may be stale.
                    </p>
                    <p>
                      {usesLife(metric) &&
                        g.reconstructed +
                          " contributions with reconstructed living state. "}
                      A recent flag or positive health supports at most three
                      seconds, ending on a break, invalidation or death.
                      Continuous time alive is unknown.
                    </p>
                    {sampled(metric) && (
                      <p>
                        One observation nearest each {step} ms midpoint per
                        player. Missing windows stay empty. Requested time
                        includes unknown and eliminated players. Changing window
                        length changes the estimate.
                      </p>
                    )}
                  </details>
                  {sampled(metric) && g.emptyRuns > 0 && (
                    <details>
                      <summary>
                        Gaps in sampled time · {g.emptyRuns} intervals
                      </summary>
                      <p>
                        First {g.gapsShown.length} runs of empty windows for
                        these filters. Times are relative to freeze end. Missing
                        support cannot establish inactivity.
                      </p>
                      <Table
                        label="Empty sampling windows"
                        columns={[
                          "Series",
                          "Round",
                          "Player",
                          "From (s)",
                          "To (s)",
                          "Empty windows",
                        ]}
                      >
                        {g.gapsShown.map((gap, j) => (
                          <tr key={j}>
                            <td>{gap.sid}</td>
                            <td>{gap.round}</td>
                            <td>
                              {people.find((p) => p.id === gap.pid)?.name}
                            </td>
                            <td>{(gap.startMs / 1000).toFixed(3)}</td>
                            <td>{(gap.endMs / 1000).toFixed(3)}</td>
                            <td>{gap.empty}</td>
                          </tr>
                        ))}
                      </Table>
                    </details>
                  )}
                  <Table
                    label="Cell evidence"
                    columns={[
                      "XY origin",
                      "Contributions",
                      "Reconstructed alive",
                      "Seconds",
                      "Share",
                      "First source",
                    ]}
                  >
                    {g.cells.map((r, j) => (
                      <tr key={j} aria-selected={offset + j === pos}>
                        <td>
                          <button onClick={() => select([i, offset + j])}>
                            {r.x}, {r.y}
                          </button>
                        </td>
                        <td>{r.count}</td>
                        <td>{usesLife(metric) ? r.reconstructed : "—"}</td>
                        <td>{sampled(metric) ? fmt(r.seconds) : "—"}</td>
                        <td>{fmt(100 * r.share)}%</td>
                        <td>{jump(r)}</td>
                      </tr>
                    ))}
                  </Table>
                  <details>
                    <summary>
                      Ordered position samples · {g.sampleCount}
                    </summary>
                    <Table
                      label="Observed position samples"
                      columns={[
                        "Player",
                        "Time",
                        "XY",
                        "State",
                        "Source",
                        "Alive evidence",
                      ]}
                    >
                      {g.samples.map((r, j) => (
                        <tr key={j}>
                          <td>{people.find((p) => p.id === r.pid)?.name}</td>
                          <td>{r.time}</td>
                          <td>
                            {r.x}, {r.y}
                          </td>
                          <td>{r.state}</td>
                          <td>{jump(r)}</td>
                          <td>
                            {r.source != null && r.source !== r.index
                              ? jump({ ...r, index: r.source })
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </Table>
                  </details>
                  <details>
                    <summary>
                      Recorded actions and possession · {g.markCount}
                    </summary>
                    <Table
                      label="Recorded actions"
                      columns={["Evidence", "Time", "XY", "Source"]}
                    >
                      {g.marks.map((r, j) => (
                        <tr key={j}>
                          <td>{r.label}</td>
                          <td>{r.time}</td>
                          <td>{r.xy}</td>
                          <td>{jump(r)}</td>
                        </tr>
                      ))}
                    </Table>
                  </details>
                </article>
              );
            })}
          </div>
          <div className="record">
            <button disabled={!offset} onClick={() => page(offset - 20)}>
              Previous evidence
            </button>{" "}
            Page {1 + offset / 20} of {pages}
            <button
              disabled={1 + offset / 20 >= pages}
              onClick={() => page(offset + 20)}
            >
              Next evidence
            </button>
          </div>
        </>
      )}
    </section>
  );
}
