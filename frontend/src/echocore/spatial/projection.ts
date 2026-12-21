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
export function forward(v: View, [x, y]: Point): Point {
  return [500 + v.x + (x - 500) * v.z, 500 + v.y + (y - 500) * v.z];
}
export function inverse(v: View, [x, y]: Point): Point {
  return [500 + (x - 500 - v.x) / v.z, 500 + (y - 500 - v.y) / v.z];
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
  return (view: View, screen: Point) => {
    const [x, y] = inverse(view, screen);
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
