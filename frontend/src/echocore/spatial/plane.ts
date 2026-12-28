import pins from "../../overlay-catalog.json";
import { norm } from "../../device-scope";
import { inside, pair, type Point, type Bounds } from "../../spatial";
import {
  overlayLabel,
  project,
  residuals,
  type MapReference,
} from "../../heat-plane";
import { atlasInverse, forward, inverse, type View } from "./projection";

export type Layer =
  | "Replay"
  | "Routes"
  | "Formation"
  | "Standard"
  | "Death"
  | "Utility"
  | "What-If";
export const layers = {
  Replay: ["frame", "events", "trail"],
  Routes: ["endpoints", "observed links"],
  Formation: ["synchronized"],
  Standard: ["density", "hotspot"],
  Death: ["density", "hotspot"],
  Utility: ["density", "hotspot"],
  "What-If": ["frame", "hypothetical"],
} as const satisfies Record<Layer, readonly string[]>;

// Stable equal-scale native plane. The signed catalog defines the extent
// independently of the availability or historical suitability of its image.
// Exceptional coordinates use successively wider fixed native scales.
function native(
  name: string,
  points: readonly Point[],
  extent?: Bounds | null,
): Bounds {
  const pin = pins.maps.find((p) => p.name === norm(name));
  const [a, b, c, d] = pin?.transform ?? [1 / 32768, -1 / 32768, 0.5, 0.5];
  const x = (0.5 - d) / b,
    y = (0.5 - c) / a;
  let radius = Math.max(0.55 / a, -0.55 / b);
  function include(p: Point) {
    if (!pair(p)) return;
    const far = Math.max(Math.abs(p[0] - x), Math.abs(p[1] - y));
    while (far > radius && radius < Number.MAX_VALUE / 2) radius *= 2;
    if (far > radius) radius = Number.MAX_VALUE;
  }
  points.forEach(include);
  extent?.forEach(include);
  return [
    [x - radius, y - radius],
    [x + radius, y + radius],
  ];
}

export function surface(
  name: string,
  info: MapReference | undefined,
  aligned: boolean,
  points: readonly Point[],
  extent?: Bounds | null,
  failure?: string,
) {
  const candidate =
    aligned && (info?.basis || info?.approximate) ? info.atlas : undefined;
  const outside = candidate
    ? points.filter((p) => pair(p) && !project(candidate, ...p)).length
    : 0;
  const atlas = outside ? undefined : candidate;
  const bounds: Bounds = atlas
    ? [atlasInverse(atlas, [0, 1]), atlasInverse(atlas, [1, 0])]
    : native(name, points, extent);
  const [[x, y], [right, top]] = bounds;
  const normalized = (p: Point): Point | undefined => {
    if (!pair(p)) return;
    if (atlas) return project(atlas, ...p) as Point | undefined;
    if (!inside(p, bounds)) return;
    return [
      (p[0] / 2 - x / 2) / (right / 2 - x / 2),
      (top / 2 - p[1] / 2) / (top / 2 - y / 2),
    ];
  };
  const source = ([u, v]: Point): Point =>
    atlas
      ? atlasInverse(atlas, [u, v])
      : [(1 - u) * x + u * right, (1 - v) * top + v * y];
  const confidence = atlas ? overlayLabel(info) : "Raw XY";
  const reason = outside
    ? outside + " outside artwork"
    : atlas
      ? undefined
      : failure || info?.reason || "No eligible artwork";
  const registration = atlas && info?.basis;
  const metadata = {
    name,
    patch: info?.rawPatch,
    candidate: info?.version,
    source: info?.source,
    revision: info?.revision,
    digest: registration?.sha256 ?? info?.artDigest,
    donor: atlas && info?.approximate?.donor,
    floor: registration?.floor,
    confidence,
    bounds,
    reason,
    basis: atlas
      ? [
          atlas.xMultiplier,
          atlas.yMultiplier,
          atlas.xScalarToAdd,
          atlas.yScalarToAdd,
        ]
      : "X right, Y up",
    residual:
      registration?.controls && atlas ? residuals(atlas, registration) : null,
  };
  return {
    atlas,
    metadata,
    normalized,
    source,
    signature: JSON.stringify(metadata),
  };
}
export type Surface = ReturnType<typeof surface>;

// Camera pixels are CSS pixels unless size includes the device scale.
// Keep one reversible matrix for hits, vectors and the final raster.
export function cameraPlane(
  plane: Surface,
  view: View,
  raised: boolean,
  size: number,
) {
  function at(p: Point): Point | undefined {
    const uv = plane.normalized(p);
    if (!uv) return;
    const [x, y] = forward(view, [1000 * uv[0], 1000 * uv[1]], raised);
    return [(x * size) / 1000, (y * size) / 1000];
  }
  function pick([x, y]: Point): Point | undefined {
    const [u, v] = inverse(
      view,
      [(1000 * x) / size, (1000 * y) / size],
      raised,
    );
    if (u >= 0 && v >= 0 && u <= 1000 && v <= 1000)
      return plane.source([u / 1000, v / 1000]);
  }
  return { at, pick, size, plane, raised, view };
}
export type CameraPlane = ReturnType<typeof cameraPlane>;
