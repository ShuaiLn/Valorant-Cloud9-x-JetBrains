import { overlayLabel } from "../../heat-plane";
import { Inspector } from "../replay/Inspector";
import { Picker } from "../design-system/Picker";
import { matrix, compose, home as baseView } from "./projection";
import { routeRequest } from "../services/transport";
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
} from "../../device-tactics";
import { type Game } from "../../device-scope";
import {
  catalog,
  referenceFor,
  overlayArt,
  canPlace,
  deviceMap,
  type MapReference,
  project,
  residuals,
  type SpatialMap,
  gridCheck,
  appearance,
  type DisplayCheck,
  layout,
  gaussian,
  raster,
  intensity,
  type Catalog,
  type Scale,
} from "../../heat-plane";
export { catalog, project, calibration } from "../../heat-plane";
import type { Workspace } from "../services/device";
import { Table } from "../design-system/Data";
import type { Link } from "../replay/identity";

const fmt = (n: number) => n.toFixed(2);
const shareLabel = (v: number) =>
  (v > 0 && v < 0.0001 ? "<0.01" : fmt(v * 100)) + "%";
const pct = (n: number, total: number) =>
  total ? fmt((n * 100) / total) + "%" : "Unavailable";
import {
  indexCells,
  zoom,
  bound,
  home as initial,
  type View,
} from "../spatial/projection";
import { reliefBase, Relief, lightDevice } from "../spatial/Relief";
import { useCallback, useLayoutEffect } from "react";
export function Fullscreen() {
  const button = useRef<HTMLButtonElement>(null);
  const [active, set] = useState(false);
  const [failed, fail] = useState(false);
  useEffect(() => {
    const change = () =>
      set(!!document.fullscreenElement?.contains(button.current));
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  async function toggle() {
    const root = button.current?.closest<HTMLElement>(
      ".density,.spatial-board",
    );
    if (!root) return;
    try {
      if (active) await document.exitFullscreen();
      else await root.requestFullscreen();
      fail(false);
    } catch {
      fail(true);
    }
  }
  return (
    <>
      <button type="button" ref={button} onClick={toggle}>
        {active ? "Exit fullscreen" : "Fullscreen"}
      </button>
      {failed && (
        <small role="status">
          Fullscreen is unavailable in this browser. Zoom controls remain
          available.
        </small>
      )}
    </>
  );
}
type Style = {
  full: boolean;
  smooth: boolean;
  radius: number;
  opacity: number;
  scale: Scale;
  context: boolean;
  markers: boolean;
};
const palette = [
  [99, 16, 34],
  [191, 22, 46],
  [248, 80, 22],
  [255, 142, 40],
  [255, 231, 75],
];
const ramp = Array.from({ length: 256 }, (_, i) => {
  const t = (i * (palette.length - 1)) / 255,
    j = Math.min(palette.length - 2, Math.floor(t));
  return palette[j].map((v, k) =>
    Math.round(v + (t - j) * (palette[j + 1][k] - v)),
  );
});
const color = (v: number) => "rgb(" + ramp[Math.round(255 * v)].join(",") + ")";
type Tone = ReturnType<typeof appearance>;
type Plane = ReturnType<typeof layout> & {
  field?: ReturnType<typeof gaussian>;
};
export function drawField(plane: Plane, style: Style, tone: Tone) {
  const field = style.smooth
    ? gaussian(
        plane.boxes,
        style.radius || 3,
        style.radius ? undefined : tone.sigma,
      )
    : undefined;
  return {
    plan: { ...plane, field },
    maximum:
      field?.peak ??
      Math.max(0, ...plane.boxes.filter((b) => !b.hidden).map((b) => b.s)),
  };
}
type Paint = (ctx: CanvasRenderingContext2D, zoom: number) => void;
export function Density({
  plan,
  style,
  peak,
  view,
  move,
  inspect,
  art,
  selected,
  tone,
  label,
  paintExtra,
  hideDensity,
  referenceOnly,
  smooth = true,
  smoothPeak,
  depth,
  setDepth,
}: {
  depth?: boolean;
  smooth?: boolean;
  smoothPeak?: number;
  setDepth?: (v: boolean) => void;
  plan: Plane;
  tone: Tone;
  label: string;
  paintExtra?: Paint;
  hideDensity?: boolean;
  referenceOnly?: boolean;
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
  const [weak, drop] = useState(lightDevice),
    [localDepth, toggle] = useState(true);
  const lose = useCallback(() => drop(true), []);
  const raised = !!art && !weak && (depth ?? localDepth);
  const base = raised ? reliefBase(art) : baseView;
  const scene = useMemo(() => compose(view, base), [view, base]);
  const pick = useMemo(() => indexCells(boxes), [boxes]);
  const [cursor, point] = useState(-1);
  const [generation, reset] = useState(0);
  useLayoutEffect(() => {
    const el = canvas.current;
    const lost = (e: Event) => {
      e.preventDefault();
      lose();
      reset((i) => i + 1);
    };
    el?.addEventListener("contextlost", lost);
    return () => el?.removeEventListener("contextlost", lost);
  }, [generation, !!boxes.length, lose]);
  const [hover, hint] = useState("");
  useLayoutEffect(() => {
    point(-1);
    hint("");
  }, [boxes, referenceOnly]);
  useEffect(() => {
    if (
      !canvas.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const anim = canvas.current.animate([{ opacity: 0.7 }, { opacity: 1 }], {
      duration: 120,
      easing: "ease-out",
    });
    return () => anim.cancel();
  }, [smooth, boxes]);
  const opacity = (style.opacity || tone.opacity) / 100;
  const scale = (v: number) => intensity(v, peak, style.scale, tone.contrast);
  const midpoint =
    style.scale === "Linear"
      ? 0.5
      : style.scale === "Square root"
        ? 0.25
        : 1 /
          (1 + Math.sqrt(1 + (style.scale === "Auto" ? tone.contrast : 99)));
  const rasterPeak = smoothPeak ?? peak;
  const texture = useMemo(() => {
    if (!field) return;
    const off = document.createElement("canvas");
    off.width = off.height = raster;
    const ctx = off.getContext("2d");
    if (!ctx) return;
    const frame = ctx.createImageData(raster, raster);
    field.pixels.forEach((v, i) => {
      if (!v) return;
      const f = intensity(v, rasterPeak, style.scale, tone.contrast);
      frame.data.set(ramp[Math.round(f * 255)], i * 4);
      frame.data[4 * i + 3] = 255 * (1 - (1 - f) ** 2.2);
    });
    ctx.putImageData(frame, 0, 0);
    return off;
  }, [field, rasterPeak, style.scale, tone.contrast]);
  const image = smooth ? texture : undefined;
  useLayoutEffect(() => {
    const el = canvas.current,
      ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const paint = () => {
      const css = getComputedStyle(el);
      const ink = css.getPropertyValue("--color-text-primary");
      ctx.save();
      ctx.resetTransform();
      ctx.clearRect(0, 0, 1000, 1000);
      if (referenceOnly) {
        ctx.restore();
        return;
      }
      ctx.setTransform(...matrix(scene, raised));
      ctx.globalAlpha = 1;

      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.rect(0, 0, 1000, 1000);
      ctx.clip();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "medium";
      if (image && !hideDensity) ctx.drawImage(image, 0, 0, 1000, 1000);
      if ((!image || style.markers) && !hideDensity)
        for (const { l, t, w, h, s, kind, hidden } of boxes) {
          if (hidden || ![l, t, w, h].every(Number.isFinite)) continue;
          if (!image) {
            const f = scale(s);
            ctx.fillStyle = color(f);
            ctx.globalAlpha = opacity * (0.25 + 0.75 * f);
            ctx.fillRect(
              l,
              t,
              Math.max(0.1, w - 0.65),
              Math.max(0.1, h - 0.65),
            );
          }
          if (!style.markers) continue;
          // Glyphs denote underlying occupied cells only. KDE pixels have no
          // source links of their own.
          const x = l + w / 2,
            y = t + h / 2;
          const radius = Math.min(w / 4, h / 4, 3.5 / scene.z);
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          if (kind !== 2) {
            ctx.fillStyle = "#fff";
            ctx.fill();
          }
          ctx.lineWidth = 1.3 / scene.z;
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
      paintExtra?.(ctx, scene.z);
      if (style.context)
        for (const {
          point: [x, y],
          kind,
        } of symbols) {
          if (!(x >= 0 && x <= 1000 && y >= 0 && y <= 1000)) continue;
          const r = (kind === "Plant" ? 8 : 5) / scene.z;
          ctx.lineWidth = 2 / scene.z;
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
      const box = boxes[cursor >= 0 ? cursor : selected];
      if (box && !box.hidden) {
        ctx.lineWidth = 3 / scene.z;
        ctx.strokeStyle = ink;
        ctx.strokeRect(box.l, box.t, box.w, box.h);
      }
      ctx.restore();
    };
    paint();
    const observer = new MutationObserver(paint);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, [
    plan,
    raised,
    referenceOnly,
    generation,
    cursor,
    image,
    style,
    peak,
    scene,
    art,
    selected,
    boxes,
    symbols,
    opacity,
    paintExtra,
    hideDensity,
    tone.contrast,
  ]);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        (!el.matches(":focus") && !el.matches(":fullscreen *"))
      )
        return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      move(
        zoom(
          view,
          Math.exp(-Math.sign(e.deltaY) * 0.2),
          (1000 * (e.clientX - r.left)) / r.width - 500,
          (1000 * (e.clientY - r.top)) / r.height - 500,
        ),
      );
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [view, move, boxes.length, generation]);
  if (!boxes.length && !art)
    return <p>No supported density for these filters.</p>;
  function cellAt(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    if (referenceOnly) return -1;
    return pick(
      scene,
      [
        (1000 * (e.clientX - rect.left)) / rect.width,
        (1000 * (e.clientY - rect.top)) / rect.height,
      ],
      raised,
    );
  }
  const describe = (i: number) => {
    const b = boxes[i];
    return b
      ? b.x +
          ", " +
          b.y +
          " · " +
          shareLabel(b.s) +
          " raw share · " +
          ["Direct", "Mixed evidence", "Reconstructed alive"][b.kind]
      : "";
  };
  return (
    <figure className="density" aria-label={label}>
      <strong className="density-title">{label}</strong>
      <div className="heat-tools" data-glass="control">
        <button disabled={view.z >= 8} onClick={() => move(zoom(view, 1.5))}>
          Zoom in
        </button>
        <button
          disabled={view.z <= 1}
          onClick={() => move(zoom(view, 1 / 1.5))}
        >
          Zoom out
        </button>
        <button onClick={() => move(initial)}>Fit</button>
        {art && (
          <button
            disabled={weak}
            aria-label="Toggle map depth"
            aria-pressed={raised}
            onClick={() => (setDepth ?? toggle)(!raised)}
          >
            {raised ? "2.5D" : "2D"}
          </button>
        )}
        <Fullscreen />
        <small>{view.z.toFixed(1)}×</small>
      </div>
      {plan.outside > 0 && (
        <p role="status">
          {plan.outside}{" "}
          {plan.outside === 1
            ? "cell or reference point"
            : "cells or reference points"}{" "}
          outside the fitted view. Use Full XY extent to see all. Evidence
          totals include every displayed and off-screen cell.
        </p>
      )}
      <div className="ec-density-plane" data-field={smooth ? "smooth" : "raw"}>
        {art && (
          <div
            className="ec-underlay"
            style={{
              transform:
                "translate(" +
                scene.x / 10 +
                "%," +
                scene.y / 10 +
                "%) scale(" +
                scene.z +
                ")",
            }}
          >
            <Relief {...{ art, raised, lose }} />
          </div>
        )}
        <canvas
          key={generation}
          ref={canvas}
          width="1000"
          height="1000"
          role="group"
          onFocus={(e) => {
            if (!referenceOnly && e.target.matches(":focus-visible"))
              point(selected < 0 ? 0 : selected);
          }}
          onBlur={() => point(-1)}
          tabIndex={0}
          aria-label={
            referenceOnly
              ? "Map reference"
              : (image ? "Gaussian estimate" : "Raw grid") +
                " with underlying cells. Arrows browse cells, Shift and arrows pan. Enter pins. Plus and minus zoom, Home resets."
          }
          onKeyDown={(e) => {
            if (["Enter", " "].includes(e.key)) {
              e.preventDefault();
              if (!referenceOnly && boxes[cursor]) inspect(cursor);
              return;
            }
            if (!referenceOnly && e.key.startsWith("Arrow") && !e.shiftKey) {
              e.preventDefault();
              const i =
                (Math.max(0, cursor) +
                  boxes.length +
                  (["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1)) %
                boxes.length;
              point(i);
              hint("");
              return;
            }
            if (["+", "=", "-", "Home"].includes(e.key)) {
              e.preventDefault();
              move(
                e.key === "Home"
                  ? initial
                  : zoom(view, e.key === "-" ? 1 / 1.5 : 1.5),
              );
              return;
            }
            if (!e.key.startsWith("Arrow")) return;
            e.preventDefault();
            move(
              bound({
                ...view,
                x:
                  view.x +
                  (e.key === "ArrowLeft"
                    ? 50
                    : e.key === "ArrowRight"
                      ? -50
                      : 0),
                y:
                  view.y +
                  (e.key === "ArrowUp" ? 50 : e.key === "ArrowDown" ? -50 : 0),
              }),
            );
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, view };
          }}
          onPointerCancel={() => (drag.current = null)}
          onPointerLeave={() => hint("")}
          onPointerMove={(e) => {
            point(-1);
            const d = drag.current;
            if (!d) {
              hint(describe(cellAt(e)));
              return;
            }
            const rect = e.currentTarget.getBoundingClientRect();
            move(
              bound({
                ...d.view,
                x: d.view.x + (1000 * (e.clientX - d.x)) / rect.width,
                y: d.view.y + (1000 * (e.clientY - d.y)) / rect.height,
              }),
            );
          }}
          onPointerUp={(e) => {
            const d = drag.current;
            drag.current = null;
            if (!d || Math.hypot(d.x - e.clientX, d.y - e.clientY) > 5) return;
            const i = cellAt(e);
            if (i >= 0) inspect(i);
          }}
        />
      </div>
      <figcaption aria-live="polite">
        {describe(cursor) ||
          hover ||
          describe(selected) ||
          "Drag or use arrows to pan. Focus to zoom with the wheel or + and −. Select a cell for evidence."}
      </figcaption>
      {!hideDensity && (
        <>
          <div className="density-key">
            <strong>
              {image ? "Gaussian density · weighted share" : "Raw cell share"}
            </strong>
            <span>
              {style.scale} scale · {Math.round(opacity * 100)}% opacity
            </span>
          </div>
          <div
            className="scale"
            style={{
              background: "linear-gradient(to right,var(--ec-density))",
            }}
          />
          <div className="density-ticks">
            <span>0%</span>
            <span>{shareLabel(peak * midpoint)}</span>
            <span>Peak · {shareLabel(peak)}</span>
          </div>
          {field && smooth && (
            <small>
              {style.radius ? "Manual" : "Auto"} smoothing · σ{" "}
              {fmt(field.radius / 30)}% of view width. Shading can cross walls
              and gaps.
            </small>
          )}
        </>
      )}
      {art && (
        <div className="fullscreen-only">
          <Attribution />
        </div>
      )}
    </figure>
  );
}

// Artwork is local to the reviewed map and never changes analytical eligibility.
function useOverlay(info?: MapReference, patch?: string, restored?: string) {
  const ref = info?.basis || info?.artDigest ? info : undefined;
  const [loaded, set] = useState<{
    ref: MapReference;
    aligned?: boolean;
    bitmap?: ImageBitmap;
    error?: string;
  }>();
  useEffect(() => {
    let disposed = false,
      bitmap: ImageBitmap | undefined;
    set(undefined);
    if (!ref) return;
    let fallback = false;
    void overlayArt(ref)
      .catch((error) => {
        if (
          !ref.basis ||
          !ref.artDigest ||
          ref.basis.sha256 === ref.artDigest ||
          disposed
        )
          throw error;
        fallback = true;
        return overlayArt({ ...ref, basis: undefined });
      })
      .then(async (b) => {
        const aligned = !fallback && (await canPlace(ref).catch(() => false));
        if (disposed) {
          b.close();
          return;
        }
        bitmap = b;
        set({ ref, bitmap: b, aligned });
      })
      .catch((error) => {
        if (disposed) return;
        const reason = error instanceof Error ? error.message : "";
        set({
          ref,
          error:
            reason === "quota"
              ? "The public asset request limit was reached."
              : reason === "Catalog geometry changed"
                ? "Could not verify the catalog geometry. The reviewed layout differs."
                : reason === "Catalog image changed"
                  ? "Could not verify the image. Its digest differs from the reviewed artwork."
                  : "Could not verify or load the map image. The request failed or the file was invalid.",
        });
      });
    return () => {
      disposed = true;
      bitmap?.close();
    };
  }, [ref]);
  const result = loaded?.ref === ref ? loaded : undefined;
  return {
    selection: undefined,
    pending: !!ref && !result,
    aligned: !!result?.aligned,
    art: result?.bitmap,
    error: result?.error,
  };
}
export function useCatalog(enabled = true) {
  const [data, set] = useState<Catalog>();
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void catalog()
      .then((c) => {
        if (active) set(c);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [enabled]);
  return data;
}
export function usePlane(map?: SpatialMap, restored?: string) {
  const data = useCatalog(Boolean(map));
  const [catalogFailed, fail] = useState(false);
  useEffect(() => {
    if (map) void catalog().catch(() => fail(true));
  }, [!!map]);
  const info = useMemo(
    () =>
      map && (data || catalogFailed) ? referenceFor(map, data) : undefined,
    [
      map?.name,
      map?.patch,
      map?.revision,
      map?.source,
      map?.quality?.patchVerified,
      catalogFailed,
      data,
    ],
  );
  const layer = useOverlay(info, map?.patch, restored);
  return {
    info,
    layer: {
      ...layer,
      pending: layer.pending || (!!map && !data && !catalogFailed),
    },
    data,
  };
}

function CatalogMap({
  info,
  bitmap,
}: {
  info: MapReference;
  bitmap: ImageBitmap;
}) {
  const [open, set] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const a = info.atlas!;
  const places = (a.callouts ?? []).flatMap((c) => {
    const p = c?.location && project(a, c.location.x, c.location.y);
    return p
      ? [
          {
            p,
            name: [c.superRegionName, c.regionName].filter(Boolean).join(" "),
          },
        ]
      : [];
  });
  const [index, choose] = useState(0);
  const current = places[index];
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!bitmap || !ctx) return;
    ctx.clearRect(0, 0, 1000, 1000);
    ctx.drawImage(bitmap, 0, 0, 1000, 1000);
    if (current) {
      ctx.beginPath();
      ctx.arc(1000 * current.p[0], 1000 * current.p[1], 14, 0, Math.PI * 2);
      ctx.strokeStyle = "#111a29";
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = "#ffea61";
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }, [bitmap, index, open]);
  return (
    <details onToggle={(e) => set(e.currentTarget.open)}>
      <summary>
        Separate {a.displayName} reference · Valorant-API {info.version}
      </summary>
      <p>
        Current catalog only · +Y right, −X down. No historical positions on
        this reference.
      </p>
      {open && (
        <>
          {current && (
            <label>
              Catalog callout
              <Picker
                value={index}
                choose={(picked, position) => choose(+picked)}
              >
                {places.map((v, i) => (
                  <option value={i} key={i}>
                    {v.name || "Landmark " + (i + 1)}
                  </option>
                ))}
              </Picker>
            </label>
          )}
          <canvas
            className="atlas"
            ref={canvas}
            width={1000}
            height={1000}
            role="img"
            aria-label={
              a.displayName +
              " catalog minimap · " +
              (current?.name ?? "Reference only")
            }
          />
        </>
      )}
    </details>
  );
}
function Attribution() {
  return (
    <small>
      EchoCore uses Riot Games assets via Valorant-API under Riot’s{" "}
      <a
        href="https://www.riotgames.com/en/legal"
        target="_blank"
        rel="noopener noreferrer"
      >
        Legal Jibber Jabber
      </a>{" "}
      policy. Riot Games does not endorse or sponsor this project.
    </small>
  );
}
export function Reference({
  info,
  map,
  layer,
  check,
}: {
  info: MapReference;
  map: SpatialMap;
  layer: ReturnType<typeof useOverlay>;
  check: DisplayCheck;
}) {
  const active = layer.aligned && !check.reason;
  return (
    <div className="map-mode">
      <span role="status">
        {map.name} ·{" "}
        {layer.pending
          ? "Loading map"
          : layer.art
            ? active
              ? overlayLabel(info)
              : "Reference"
            : "Raw XY"}
      </span>
      {(layer.error || (layer.art && !info.basis)) && (
        <a href="#analysis/limits">Limitations</a>
      )}
      {layer.art && <Attribution />}
      {active && layer.art && info.atlas && (
        <CatalogMap key={info.icon} info={info} bitmap={layer.art} />
      )}
    </div>
  );
}
const defaults: Style = {
  full: false,
  smooth: true,
  radius: 0,
  opacity: 0,
  scale: "Auto",
  context: false,
  markers: false,
};
function Appearance({
  style,
  update,
  move,
  size,
  fixed,
  sample,
}: {
  style: Style;
  update: (s: Style) => void;
  move: (v: View) => void;
  size: number;
  fixed?: boolean;
  sample?: { plan: Plane; tone: Tone };
}) {
  const opacity = style.opacity || sample?.tone.opacity || 80;
  const width = sample?.plan.boxes[0]?.w;
  const autoRadius =
    width && sample?.plan.field ? sample.plan.field.radius / width : 3;
  return (
    <>
      <div className="heat-controls fields">
        <label>
          Visualization
          <Picker
            value={style.smooth ? "kde" : "grid"}
            choose={(picked, position) =>
              update({ ...style, smooth: picked === "kde" })
            }
          >
            <option value="grid">Raw grid</option>
            <option value="kde">Gaussian density (KDE)</option>
          </Picker>
        </label>
        <label>
          Intensity scaling
          <Picker
            value={style.scale}
            choose={(picked, position) =>
              update({ ...style, scale: picked as Scale })
            }
          >
            {["Auto", "Linear", "Square root", "Logarithmic"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </Picker>
        </label>
        <label>
          Opacity · {style.opacity ? "" : "Auto "}
          {opacity}%
          <input
            type="range"
            min={10}
            max={100}
            step={1}
            value={opacity}
            aria-valuetext={opacity + "%" + (style.opacity ? "" : " automatic")}
            onChange={(e) => update({ ...style, opacity: +e.target.value })}
          />
        </label>
        {style.smooth && (
          <label>
            Smoothing radius ·{" "}
            {style.radius
              ? style.radius * size + (size === 1 ? " cells" : " units")
              : "Auto"}
            <input
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={style.radius || Math.max(1, Math.min(6, autoRadius))}
              aria-valuetext={
                style.radius ? style.radius + " cell widths" : "Automatic"
              }
              onChange={(e) => update({ ...style, radius: +e.target.value })}
            />
          </label>
        )}
      </div>
      <div className="heat-tools" data-glass="control">
        <label className="check">
          <input
            type="checkbox"
            checked={style.markers}
            onChange={() => update({ ...style, markers: !style.markers })}
          />
          Evidence markers
        </label>
        <button
          onClick={() =>
            update({ ...defaults, context: style.context, full: style.full })
          }
        >
          Auto appearance
        </button>
        {!fixed && (
          <button
            aria-pressed={style.full}
            onClick={() => {
              move(initial);
              update({ ...style, full: !style.full });
            }}
          >
            Full XY extent
          </button>
        )}
      </div>
      <p>
        {style.smooth
          ? "Gaussian estimate from cell centers · the radius spans three standard deviations. Smoothing adds no observations."
          : "Raw cell totals · blank cells have no displayed contribution."}{" "}
        No paths or continuous movement inferred.
      </p>
    </>
  );
}
export function SourceGrid({
  cells,
  size,
  map,
  normalized,
}: {
  map?: SpatialMap;
  normalized?: { valid: boolean; paint: Paint; hideDensity: boolean };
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
  const { info, layer } = usePlane(map);
  const { art } = layer;
  const chart = useMemo(() => {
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
    // The legacy 20 x 20 grid is already normalized. Never project its
    // indices through a source XY transform or offer approximate art on it.
    const check: DisplayCheck = normalized
      ? {
          clipped: 0,
          omitted: 0,
          reason:
            normalized.valid && info?.basis
              ? undefined
              : "Normalized cells require a verified registration and complete bounds.",
        }
      : gridCheck(
          info,
          group,
          size,
          !!cells.length && cells.length === group.density.length,
        );
    const overlay = !!art && layer.aligned && !check.reason;
    const plane = normalized
      ? {
          boxes: group.density.map(([x, y, s, kind]) => ({
            x,
            y,
            s,
            kind,
            l: 50 * x,
            t: 50 * y,
            w: 50,
            h: 50,
            hidden: false,
          })),
          symbols: [],
          outside: 0,
          canFit: false,
        }
      : layout(
          group,
          [group],
          size,
          overlay ? info?.atlas : undefined,
          style.full,
        );
    const tone = appearance([plane.boxes]);
    return { overlay, check, tone, ...drawField(plane, style, tone) };
  }, [
    cells,
    size,
    style.smooth,
    style.radius,
    style.full,
    art,
    layer.aligned,
    info,
    normalized?.valid,
  ]);
  const { overlay, check, tone, plan, maximum: peak } = chart;
  return (
    <section className="heat" aria-label="Source density">
      <Appearance
        {...{ style, update, move, size }}
        sample={chart}
        fixed={overlay || !!normalized}
      />
      {normalized && !info?.basis ? (
        <p>{check.reason} Artwork withheld.</p>
      ) : map && info ? (
        <Reference map={map} info={info} layer={layer} check={check} />
      ) : (
        <p>Raw XY · X right, Y up. Historical geometry and floor unverified.</p>
      )}
      {style.markers && (
        <p>
          Dots mark direct contributions. Slashes mark reconstructed alive
          support.
        </p>
      )}
      <Density
        art={art}
        referenceOnly={layer.pending || (!!art && !overlay)}
        label={chartLabel(map, overlay, info, !!normalized, !!art)}
        paintExtra={normalized?.paint}
        hideDensity={normalized?.hideDensity}
        {...{ style, view, move, peak, plan, selected, tone }}
        inspect={select}
      />
      {cells.length > 4096 && (
        <small>First 4,096 supplied cells shown. Full evidence below.</small>
      )}
    </section>
  );
}
function chartLabel(
  map: SpatialMap | undefined,
  overlay: boolean,
  info?: MapReference,
  normalized = false,
  hasArt = false,
) {
  const mode = overlay
    ? info?.basis
      ? "Verified Overlay"
      : overlayLabel(info) + " Overlay · unknown error and floor"
    : hasArt
      ? "Reference"
      : normalized
        ? "Normalized grid"
        : "Raw XY";
  return [map?.name, map?.patch, mode].filter(Boolean).join(" · ");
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
  const seriesLabel = (id: string) => {
    const row = d.list?.series.find((s) => s.id === id);
    return row ? row.date.slice(0, 10) + " · " + row.teams : "Selected series";
  };
  const key = JSON.stringify([location.hash, sid, map.mapId, team, player]);
  const prior = d.evidence.views.get(key) as
    | {
        filter: HeatFilter;
        offset: number;
        selected: number[];
        view: typeof initial;
        style: typeof defaults;
        linkPage: number;
      }
    | undefined;
  const [filter, set] = useState<HeatFilter>(
    prior?.filter ?? {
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
    },
  );
  const [attempt, retry] = useState(0);
  const [reading, request] = useState<AbortController>();
  const [linkPage, links] = useState(prior?.linkPage ?? 0);
  const [offset, page] = useState(prior?.offset ?? 0),
    [selected, select] = useState(prior?.selected ?? [-1, -1]),
    [data, save] = useState<Page>(),
    [message, tell] = useState(""),
    [view, move] = useState(prior?.view ?? initial),
    [style, update] = useState(prior?.style ?? defaults);
  useEffect(() => {
    const memory = d.evidence.views;
    memory.set(key, { filter, offset, selected, view, style, linkPage });
    if (memory.size > 16) memory.delete(memory.keys().next().value!);
  }, [key, d.evidence.views, filter, offset, selected, view, style, linkPage]);
  const [enabled, enable] = useState(false);
  const reference = useCatalog(enabled);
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
    if (!enabled || !d.client) return;
    const ac = new AbortController();
    request(ac);
    tell("Reading indexed observations…");
    routeRequest(
      {
        origin: "device",
        client: d.client,
        command: "tactics",
        input: {
          sid,
          mapId: map.mapId,
          filter,
          offset,
          branch: linkPage ? [...selected, linkPage] : undefined,
        },
      },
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
      })
      .finally(() => {
        if (!ac.signal.aborted) request(undefined);
      });
    return () => ac.abort();
  }, [
    filter,
    offset,
    enabled,
    d.client,
    sid,
    map.mapId,
    d.assignments,
    attempt,
    linkPage,
  ]);
  const change = (p: Partial<HeatFilter>) => {
    set({ ...filter, ...p });
    page(0);
    links(0);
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
  const comparison = indexed.find(
    (x) => x.sid === peer?.sid && x.map.mapId === peer.mapId,
  );
  const other = comparison?.map ?? map;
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
  const consistent =
    map === other ||
    (map.name === other.name &&
      map.patch === other.patch &&
      !!map.quality?.patchVerified &&
      !!other.quality?.patchVerified);
  const leftInfo = useMemo(
    () => referenceFor(deviceMap(map), reference),
    [map, reference],
  );
  const rightInfo = useMemo(
    () => (consistent ? leftInfo : referenceFor(deviceMap(other), reference)),
    [other, consistent, leftInfo, reference],
  );
  const leftLayer = useOverlay(leftInfo, map.patch);
  const rightLayer = useOverlay(
    consistent ? undefined : rightInfo,
    other.patch,
  );
  const leftArt = leftLayer.art,
    rightArt = rightLayer.art;
  const charts = useMemo(() => {
    if (!data) return [];
    const checks = data.groups.map((g, i) =>
      gridCheck(
        i ? rightInfo : leftInfo,
        g,
        size,
        (!peer || !!comparison) &&
          g.cellCount === g.density.length &&
          (!style.context || g.contextCount === g.landmarks.length),
        style.context,
      ),
    );
    const failure = consistent && checks.find((c) => c.reason);
    const panels = data.groups.map((group, i) => {
      const info = i ? rightInfo : leftInfo,
        bitmap = i && !consistent ? rightArt : leftArt;
      const check =
        failure && !checks[i].reason
          ? {
              ...checks[i],
              reason: "Comparison panel blocked. " + failure.reason,
            }
          : checks[i];
      const activeLayer = i && !consistent ? rightLayer : leftLayer;
      const show = bitmap && activeLayer.aligned && !check.reason;
      const plane = layout(
        group,
        consistent ? data.groups : [group],
        size,
        show ? info.atlas : undefined,
        style.full,
      );
      return {
        info,
        check,
        art: bitmap,
        referenceOnly: activeLayer.pending || (!!bitmap && !show),
        plane,
      };
    });
    const tone = appearance(panels.map((c) => c.plane.boxes));
    return panels.map(({ plane, ...panel }) => ({
      ...panel,
      tone,
      ...drawField(plane, style, tone),
    }));
  }, [
    data,
    leftInfo,
    rightInfo,
    leftArt,
    rightArt,
    leftLayer.pending,
    rightLayer.pending,
    leftLayer.aligned,
    rightLayer.aligned,
    size,
    consistent,
    !!comparison,
    style.context,
    style.full,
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
        <Picker value={value} choose={(picked, position) => onChange(picked)}>
          <option value="">All</option>
          {[...new Set([...values, value])].filter(Boolean).map((v) => (
            <option key={v}>{v}</option>
          ))}
        </Picker>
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
          <Picker
            value={a.pid}
            choose={(picked, position) => setSlice({ pid: picked })}
          >
            <option value="">All team members</option>
            {[...new Map(roster.map((p) => [p.id, p.name]))].map(([id, n]) => (
              <option key={id} value={id}>
                {n}
              </option>
            ))}
          </Picker>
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
          <Picker
            value={a.round}
            choose={(picked, position) => setSlice({ round: +picked })}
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
          </Picker>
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
    <button onClick={() => d.visit(r)} aria-haspopup="dialog">
      {d.list?.series.find((s) => s.id === r.sid)?.date.slice(0, 10)} · Round{" "}
      {r.round} · event {(r.index ?? 0) + 1}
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
      <Picker
        value={second ? filter.compare : filter.team}
        choose={(picked, position) => {
          if (second)
            change({
              compare: picked,
              against: picked ? { ...against, pid: "", agent: "" } : undefined,
            });
          else change({ team: picked, pid: "", agent: "" });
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
      </Picker>
    </label>
  );
  return (
    <section className="heat" ref={root} aria-label="Position heatmap">
      <div className="ec-indexed-comparison">
        <Inspector label="Indexed map filters">
          <h3>
            {map.name} · {map.patch || "Unverified patch"} · {size} × {size}{" "}
            source units
          </h3>
          <div className="fields">
            <label>
              Heatmap metric
              <Picker
                value={metric}
                choose={(picked, position) =>
                  change({ metric: picked as Metric })
                }
              >
                {Object.entries(metrics).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Picker>
            </label>
            <label>
              Grid resolution
              <Picker
                value={size}
                choose={(picked, position) => change({ cell: +picked })}
              >
                {resolutions.map((v) => (
                  <option value={v} key={v}>
                    {v} units
                  </option>
                ))}
              </Picker>
            </label>
            {sampled(metric) && (
              <label>
                Sampling interval
                <Picker
                  value={step}
                  choose={(picked, position) => change({ step: +picked })}
                >
                  {intervals.map((v) => (
                    <option value={v} key={v}>
                      {v} ms
                    </option>
                  ))}
                </Picker>
              </label>
            )}
            {usesLife(metric) && (
              <label>
                Evidence layer
                <Picker
                  value={filter.layer}
                  choose={(picked, position) => change({ layer: picked })}
                >
                  <option value="living">Exact + reconstructed alive</option>
                  <option value="exact">Exact alive only</option>
                </Picker>
              </label>
            )}
          </div>
          <div className="fields">
            {chooseTeam(false)}
            {slice(false)}
            {chooseTeam(true)}
          </div>
          <div className="heat-tools" data-glass="control">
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
                onChange={(e) =>
                  update({ ...style, context: e.target.checked })
                }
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
                    <Picker
                      value={peer ? JSON.stringify([peer.sid, peer.mapId]) : ""}
                      choose={(picked, position) => {
                        const target = indexed.find(
                          (x) =>
                            JSON.stringify([x.sid, x.map.mapId]) === picked,
                        );
                        const m = target?.map ?? map;
                        const primary =
                          m.participants.find(
                            (p) => p.teamId === filter.compare,
                          )?.teamId ??
                          d.ready.find(
                            (a) =>
                              a.sid === (target?.sid ?? sid) &&
                              a.mapId === m.mapId,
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
                        .filter(
                          (x) => x.sid !== sid || x.map.mapId !== map.mapId,
                        )
                        .map((x) => (
                          <option
                            key={x.sid + x.map.mapId}
                            value={JSON.stringify([x.sid, x.map.mapId])}
                          >
                            {seriesLabel(x.sid)} · {x.map.name} {x.map.patch}
                          </option>
                        ))}
                    </Picker>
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
              Equipment matches inventory or attributed use. Possession alone
              cannot establish use. Filters apply to both panels.
            </small>
          </details>
          <Appearance
            {...{ style, update, move, size }}
            sample={charts.find((c) => c.plan.boxes.length)}
            fixed={charts.length > 0 && charts.every((c) => !!c.art)}
          />
          <p>
            {descriptions[metric]}{" "}
            {style.markers &&
              (usesLife(metric)
                ? "Dot = explicit alive. Slash = reconstructed alive. Both = mixed. All XY are reported."
                : "Dots mark reported event cells.")}
          </p>
          {style.context && (
            <p>
              Round starts at freeze end · △ attacker · □ defender · ◇ recorded
              plant. Markers use the selected roster and phases before action
              filters.
            </p>
          )}
        </Inspector>
        <div>
          <p role="status">{message}</p>
          {reading ? (
            <button
              onClick={() => {
                reading.abort();
                request(undefined);
                tell("Read cancelled.");
              }}
            >
              Cancel read
            </button>
          ) : (
            message && (
              <button onClick={() => retry((n) => n + 1)}>Retry</button>
            )
          )}
          {peer && !comparison && (
            <p>Comparison no longer indexed. Choose a retained series.</p>
          )}
          {data && !message && (!peer || comparison) && (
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
                          : seriesLabel(i && peer ? peer.sid : sid)}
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
                        layer={i && !consistent ? rightLayer : leftLayer}
                        check={chart.check}
                      />
                      <Density
                        plan={chart.plan}
                        tone={chart.tone}
                        label={[
                          names.get(g.team),
                          metrics[metric],
                          chartLabel(
                            m,
                            !!chart.art && !chart.referenceOnly,
                            chart.info,
                            false,
                            !!chart.art,
                          ),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                        {...{ style, view, move, peak }}
                        art={chart.art}
                        referenceOnly={chart.referenceOnly}
                        selected={pos}
                        inspect={(j) => {
                          links(0);
                          select([i, j]);
                          page(20 * Math.floor(j / 20));
                        }}
                      />
                      {g.cellCount > g.density.length && (
                        <p>
                          Showing the highest {g.density.length} cells. Full
                          table below.
                        </p>
                      )}
                      {style.context && g.contextCount > g.landmarks.length && (
                        <p>
                          Showing the first {g.landmarks.length} of{" "}
                          {g.contextCount} reference points.
                        </p>
                      )}
                      <p>
                        {g.alive} exact alive · {g.bounded} recent flag ·{" "}
                        {g.health} supported by health · {g.dead} dead ·{" "}
                        {g.unknown} unknown among reported XY. {g.conflicts}{" "}
                        conflicting timestamps.
                      </p>
                      <details>
                        <summary>
                          Coverage and uncertainty · {g.rounds} eligible rounds
                        </summary>
                        <p>
                          {g.fresh} explicit XY across {g.events} player-events.{" "}
                          {g.excluded} excluded player-rounds · {g.gaps} player
                          gaps over three seconds within phases · {g.missingBuy}{" "}
                          missing buy intervals. Repeated coordinates may be
                          stale.
                        </p>
                        <p>
                          {usesLife(metric) &&
                            g.reconstructed +
                              " contributions with reconstructed living state. "}
                          A recent flag or positive health supports at most
                          three seconds, ending on a break, invalidation or
                          death. Continuous time alive is unknown.
                        </p>
                        {sampled(metric) && (
                          <p>
                            One observation nearest each {step} ms midpoint per
                            player. Missing windows stay empty. Requested time
                            includes unknown and eliminated players. Changing
                            window length changes the estimate.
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
                            these filters. Times are relative to freeze end.
                            Missing support cannot establish inactivity.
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
                                <td>{seriesLabel(gap.sid)}</td>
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
                      {g.cells[pos - offset] && (
                        <RoundEvidence
                          metric={metric}
                          cell={g.cells[pos - offset]}
                          start={linkPage}
                          page={links}
                          jump={jump}
                        />
                      )}
                      <Table
                        label="Cell evidence"
                        columns={[
                          "XY origin",
                          "Contributions",
                          "Reconstructed alive",
                          "Seconds",
                          metric === "exposure"
                            ? "Player-time share"
                            : "Contribution share",
                          "First source",
                        ]}
                      >
                        {g.cells.map((r, j) => (
                          <tr key={j} aria-selected={offset + j === pos}>
                            <td>
                              <button
                                onClick={() => {
                                  links(0);
                                  select([i, offset + j]);
                                }}
                              >
                                {r.x}, {r.y}
                              </button>
                            </td>
                            <td>{r.count}</td>
                            <td>{usesLife(metric) ? r.reconstructed : "—"}</td>
                            <td>{sampled(metric) ? fmt(r.seconds) : "—"}</td>
                            <td>{shareLabel(r.share)}</td>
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
                              <td>
                                {people.find((p) => p.id === r.pid)?.name}
                              </td>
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
                <button
                  disabled={!offset}
                  onClick={() => {
                    links(0);
                    page(offset - 20);
                  }}
                >
                  Previous evidence
                </button>{" "}
                Page {1 + offset / 20} of {pages}
                <button
                  disabled={1 + offset / 20 >= pages}
                  onClick={() => {
                    links(0);
                    page(offset + 20);
                  }}
                >
                  Next evidence
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function RoundEvidence({
  metric,
  cell,
  start,
  page,
  jump,
}: {
  metric: Metric;
  cell: Page["groups"][number]["cells"][number];
  start: number;
  page: (n: number) => void;
  jump: (r: Link) => React.ReactNode;
}) {
  const p = cell.presence;
  return (
    <section className="ec-line ec-frequency" aria-label="Round frequency">
      <div>
        <h3>
          Cell {cell.x}, {cell.y}
        </h3>
        {p ? (
          <>
            <strong>
              Present in {p.hits} of {p.total} observable rounds (
              {fmt(p.percent)}%)
            </strong>
            <p>
              Only rounds with complete sampled time for the selected players
              count. Repeated appearances count once.
            </p>
            {p.links.map((r) => (
              <div key={JSON.stringify([r.sid, r.mapId, r.round])}>
                {jump(r)} · {r.time}
              </div>
            ))}
            {start > 0 && (
              <button onClick={() => page(start - 20)}>Previous moments</button>
            )}
            {p.more && (
              <button onClick={() => page(start + 20)}>More moments</button>
            )}
          </>
        ) : (
          <p>
            Round frequency unavailable without complete player-time coverage.
          </p>
        )}
      </div>
      <div>
        {cell.count} contributions · {shareLabel(cell.share)}{" "}
        {metric === "exposure" ? "of player-time" : "of contributions"}
        {cell.seconds > 0 && " · " + fmt(cell.seconds) + " s observed"}
      </div>
    </section>
  );
}
