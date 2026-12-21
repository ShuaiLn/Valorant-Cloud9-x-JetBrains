import type { Box, Atlas } from "../../heat-plane";
import type { Point } from "../../spatial";
export type View = { z: number; x: number; y: number };
export const home: View = { z: 1, x: 0, y: 0 };
export function bound(view: View) {
  const z = Math.min(8, Math.max(1, view.z)),
    limit = 500 * (z - 1);
  const clamp = (n: number) => Math.max(-limit, Math.min(limit, n));
  if (z === 1) return home;
  return { z, x: clamp(view.x), y: clamp(view.y) };
}
export function zoom(v: View, f: number, x = 0, y = 0) {
  const z = bound({ ...v, z: v.z * f }).z;
  return bound({
    z,
    x: x + ((v.x - x) * z) / v.z,
    y: y + ((v.y - y) * z) / v.z,
  });
}
// All scene consumers use a 1000-unit square. Rotate in the ground plane
// before the orthographic tilt. Depth is decorative screen-space extrusion.
export const depth = 54;
const radians = Math.PI / 180;
const tilt = Math.cos(34 * radians);
const heading = 8 * radians;
const fit = 0.94 / (Math.cos(heading) + Math.sin(heading));
const cos = fit * Math.cos(heading),
  sin = fit * Math.sin(heading);
export function matrix(
  v: View,
  raised = false,
): [number, number, number, number, number, number] {
  const a = raised ? cos * v.z : v.z,
    c = raised ? -sin * v.z : 0;
  const b = raised ? -c * tilt : 0,
    d = raised ? a * tilt : v.z;
  return [
    a,
    b,
    c,
    d,
    500 + v.x - 500 * (a + c),
    500 + v.y - 500 * (b + d) - (raised ? (v.z * depth) / 2 : 0),
  ];
}
export function forward(v: View, [x, y]: Point, raised = false): Point {
  const [a, b, c, d, tx, ty] = matrix(v, raised);
  return [a * x + c * y + tx, b * x + d * y + ty];
}
export function inverse(v: View, [x, y]: Point, raised = false): Point {
  const [a, b, c, d, tx, ty] = matrix(v, raised);
  const det = a * d - b * c;
  return [
    (d * (x - tx) - c * (y - ty)) / det,
    (a * (y - ty) - b * (x - tx)) / det,
  ];
}
// Source cells are half-open in XY. Image axes swap, and vertical runs downward.
export function indexCells(boxes: Box[]) {
  const buckets = new Map<number, number[]>();
  const bucket = (n: number) => Math.floor(n / 32);
  boxes.forEach(({ l, t, w, h, hidden }, i) => {
    if (hidden || ![l, t, w, h].every(Number.isFinite)) return;
    for (
      let y = bucket(Math.max(0, t));
      y <= bucket(Math.min(1000, t + h));
      y++
    )
      for (
        let x = bucket(Math.max(0, l));
        x <= bucket(Math.min(1000, l + w));
        x++
      ) {
        const k = y * 32 + x,
          list = buckets.get(k) ?? [];
        list.push(i);
        buckets.set(k, list);
      }
  });
  return (view: View, screen: Point, raised = false) => {
    const [x, y] = inverse(view, screen, raised);
    if (x < 0 || y < 0 || x > 1000 || y > 1000) return -1;
    return (
      buckets.get(bucket(y) * 32 + bucket(x))?.find((i) => {
        const b = boxes[i];
        return x >= b.l && x < b.l + b.w && y > b.t && y <= b.t + b.h;
      }) ?? -1
    );
  };
}
export function atlasInverse(a: Atlas, [x, y]: Point): Point {
  return [
    (y - a.yScalarToAdd) / a.yMultiplier,
    (x - a.xScalarToAdd) / a.xMultiplier,
  ];
}

// Bounds are measured on the projected top, before decorative extrusion.
export function reliefFit(
  left: number,
  top: number,
  right: number,
  bottom: number,
): View {
  if (!(right > left && bottom > top)) return home;
  const z = Math.min(2.5, 910 / (right - left), 910 / (bottom - top + depth));
  return {
    z,
    x: z * (500 - (left + right) / 2),
    y: z * (500 - (top + bottom + depth) / 2),
  };
}
export function compose(view: View, base: View): View {
  return {
    z: view.z * base.z,
    x: view.x + view.z * base.x,
    y: view.y + view.z * base.y,
  };
}
