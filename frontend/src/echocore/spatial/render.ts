import type { Point } from "../../spatial";
import {
  density,
  type Mask,
  type Sample,
  type DensityKind,
} from "./containment";
import { layers, type CameraPlane, type Layer } from "./plane";

export type Mark = { id: string; xy: Point; ink?: string; alternate?: boolean };

export type Input =
  | {
      mode: DensityKind;
      samples: Sample[];
      prepared?: ReturnType<typeof density>;
      peak?: number;
      scale?: string;
      floor?: string;
      mask?: Mask;
      radius?: number;
      cellWidth?: number;
    }
  | { mode: "Routes"; endpoints: Mark[]; links: [Mark, Mark][] }
  | {
      mode: "Formation";
      tick: string;
      outlines?: Mark[][];
      positions: (Mark & { tick: string })[];
    };

// A replacement or release invalidates every prior handle for this canvas,
// even when two consumers happen to share all the same source coordinates.
const renders = new WeakMap<CanvasRenderingContext2D, symbol>();
export function releaseEvidence(ctx: CanvasRenderingContext2D) {
  renders.delete(ctx);
  ctx.resetTransform();
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

// Input sets are owned by the respective analyses. No interpolation, cell
// centroids or time alignment are inferred by the presentation layer.
export function paintEvidence(
  ctx: CanvasRenderingContext2D,
  camera: CameraPlane,
  input: Input,
) {
  const { size, at } = camera;
  releaseEvidence(ctx);
  const epoch = Symbol();
  renders.set(ctx, epoch);
  const current = () =>
    renders.get(ctx) === epoch &&
    ctx.canvas.width === size &&
    ctx.canvas.height === size;
  const visible = (m: Mark) => {
    const p = at(m.xy);
    return p && p.every((v) => v >= 0 && v < size) ? p : undefined;
  };
  if (input.mode === "Routes" || input.mode === "Formation") {
    ctx.save();
    ctx.fillStyle = "#10abf4";
    ctx.strokeStyle = "#10abf4";
    ctx.lineWidth = 2;
    function stroke(m: Mark) {
      ctx.strokeStyle = m.ink ?? "#10abf4";
      ctx.setLineDash(m.alternate ? [6, 4] : []);
    }
    if (input.mode === "Formation")
      for (const shape of input.outlines ?? []) {
        if (shape.length < 2) continue;
        stroke(shape[0]);
        ctx.beginPath();
        shape.forEach((m, i) => {
          const p = at(m.xy);
          if (p) i ? ctx.lineTo(...p) : ctx.moveTo(...p);
        });
        if (shape.length >= 3) ctx.closePath();
        ctx.stroke();
      }
    if (input.mode === "Routes") {
      for (const [a, b] of input.links) {
        const p = at(a.xy),
          q = at(b.xy);
        if (!p || !q) continue;
        ctx.beginPath();
        stroke(a);
        ctx.moveTo(...p);
        ctx.lineTo(...q);
        ctx.stroke();
      }
    }
    const samples =
      input.mode === "Routes"
        ? input.endpoints
        : input.positions.filter((p) => p.tick === input.tick);
    const marks = samples.filter((m) => visible(m));
    for (const m of marks) {
      ctx.beginPath();
      const [x, y] = at(m.xy)!;
      ctx.fillStyle = m.ink ?? "#10abf4";
      if (m.alternate) ctx.rect(x - 3, y - 3, 6, 6);
      else ctx.arc(x, y, 3, 0, 2 * Math.PI);
      ctx.fill();
      if (m.ink) {
        ctx.strokeStyle = m.alternate ? "#dfb2ff" : "#a1deff";
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        ctx.stroke();
      }
    }
    ctx.restore();
    return {
      mode: input.mode,
      visible: marks.length,
      eligible: samples.length,
      label: layers[input.mode].join(" · "),
      pick: ([x, y]: Point, r: number) =>
        !current()
          ? []
          : marks.filter((m) => {
              const p = at(m.xy)!;
              return Math.hypot(x - p[0], y - p[1]) <= r;
            }),
    };
  }
  const result =
    input.prepared ??
    density(
      input.mode,
      input.samples,
      camera,
      input.floor,
      input.mask,
      input.radius,
      input.cellWidth,
    );
  result.paint(ctx, camera, input.peak, input.scale);
  return {
    mode: input.mode,
    label: result.label,
    visible: result.eligible.filter(visible).length,
    eligible: result.eligible.length,
    pick: (xy: Point, r: number) =>
      current() ? result.pick(xy, r, camera) : [],
  };
}

// Match the complete display identity before restoring a pick. Keep the
// fitted camera independent of display-only range and visibility filters.
export function binding(
  game: string,
  mode: Layer,
  camera: CameraPlane,
  mask?: Mask,
) {
  return JSON.stringify([
    game,
    mode,
    camera.plane.signature,
    mask?.pin,
    layers[mode],
  ]);
}
