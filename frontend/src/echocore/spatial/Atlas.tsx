import { reduced } from "../design-system/motion";
import { overlayLabel } from "../../heat-plane";
import { Picker } from "../design-system/Picker";
import { matrix, compose, home as baseView } from "./projection";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  catalog,
  displayReferences,
  overlayArt,
  canPlace,
  type MapReference,
  project,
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
const fmt = (n: number) => n.toFixed(2);
const shareLabel = (v: number) =>
  (v > 0 && v < 0.0001 ? "<0.01" : fmt(v * 100)) + "%";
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
    if (!canvas.current || reduced()) return;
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
function useOverlay(
  info?: MapReference,
  patch?: string,
  restored?: string,
  alternate?: MapReference,
) {
  const ref = info?.basis || info?.artDigest ? info : undefined;
  const [loaded, set] = useState<{
    ref: MapReference;
    aligned?: boolean;
    resolved?: MapReference;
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
        const resolved = fallback ? alternate : ref;
        const aligned =
          !!resolved && (await canPlace(resolved).catch(() => false));
        if (disposed) {
          b.close();
          return;
        }
        bitmap = b;
        set({ ref, bitmap: b, aligned, resolved });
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
  }, [ref, alternate]);
  const result = loaded?.ref === ref ? loaded : undefined;
  return {
    resolved: result?.resolved,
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
  const refs = useMemo(
    () =>
      map && (data || catalogFailed) ? displayReferences(map, data) : undefined,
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
  const info = refs?.registered.basis ? refs.registered : refs?.catalog;
  const layer = useOverlay(info, map?.patch, restored, refs?.catalog);
  return {
    info: layer.resolved ?? info,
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
export function Attribution() {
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
