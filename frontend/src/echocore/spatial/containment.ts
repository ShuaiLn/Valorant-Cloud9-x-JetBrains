import { pair, type Point } from "../../spatial";
import type { CameraPlane } from "./plane";

export type DensityKind = "Standard" | "Death" | "Utility";
export type Sample = {
  id: string;
  xy: Point;
  floor?: string;
  weight: number;
  cell: string;
};
export type Raster = { origin: Point; step: number; rows: string[] };
export type MaskPin = {
  name: string;
  patch: string;
  revision: string;
  units: string;
  floor: string;
  art: string;
  digest: string;
  boundary: string;
  review: string;
  rights: string;
  until: number;
};
const approved = new WeakSet<object>();
export type Mask = NonNullable<Awaited<ReturnType<typeof reviewMask>>>;

// Only offline reviewed, conservative source rasters may enter this path.
// Pins are supplied by the trusted registry, never derived from received data.
export async function reviewMask(
  pin: MaskPin,
  raster: Raster,
  expected: MaskPin,
) {
  if (!pin || !expected || !Array.isArray(raster?.rows) || !pair(raster.origin))
    return;
  const { step, rows } = raster,
    origin: Point = [...raster.origin];
  const w = rows[0]?.length,
    h = rows.length;
  if (
    !w ||
    !h ||
    w * h > 1048576 ||
    !pair(origin) ||
    !Number.isFinite(step) ||
    step <= 0 ||
    rows.some(
      (row) => typeof row !== "string" || row.length !== w || /[^.#]/.test(row),
    ) ||
    ![
      pin.name,
      pin.patch,
      pin.revision,
      pin.units,
      pin.floor,
      pin.art,
      pin.digest,
      pin.boundary,
      pin.review,
      pin.rights,
    ].every((v) => typeof v === "string" && v.trim()) ||
    !Number.isFinite(pin.until) ||
    pin.until <= Date.now() ||
    Object.keys(pin).length !== Object.keys(expected).length ||
    !Object.keys(expected).every(
      (k) => pin[k as keyof MaskPin] === expected[k as keyof MaskPin],
    )
  )
    return;
  const copy = rows.slice(),
    locked = Object.freeze({ ...pin });
  const bytes = new TextEncoder().encode(JSON.stringify([origin, step, copy]));
  // If integrity cannot be established, the renderer uses ordinary diffusion.
  let digest: ArrayBuffer;
  try {
    digest = await crypto.subtle.digest("SHA-256", bytes);
  } catch {
    return;
  }
  const hash = Array.from(new Uint8Array(digest), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
  if (hash !== locked.digest || Date.now() >= locked.until) return;
  const labels = new Int32Array(w * h),
    todo = new Int32Array(w * h);
  const index = (x: number, y: number) => y * w + x;
  const open = (x: number, y: number) => copy[y]?.[x] === ".";
  let count = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!open(x, y) || labels[index(x, y)]) continue;
      let n = 0;
      count++;
      function visit(i: number, j: number) {
        const k = index(i, j);
        if (open(i, j) && !labels[k]) {
          labels[k] = count;
          todo[n++] = k;
        }
      }
      visit(x, y);
      while (n) {
        const k = todo[--n],
          i = k % w,
          j = Math.floor(k / w);
        visit(i - 1, j);
        visit(i + 1, j);
        visit(i, j - 1);
        visit(i, j + 1);
      }
    }
  const grid = ([x, y]: Point): Point => [
    (x - origin[0]) / step + 0.5,
    (y - origin[1]) / step + 0.5,
  ];
  const center = (i: number, j: number): Point => [
    origin[0] + i * step,
    origin[1] + j * step,
  ];
  // Supercover traversal from the actual subcell position, including
  // both orthogonal neighbors at a corner and both sides of a grid line.
  function clear(a: Point, b: Point) {
    const [x, y] = grid(a),
      [u, v] = grid(b);
    let i = Math.floor(x),
      j = Math.floor(y);
    const endX = Math.floor(u),
      endY = Math.floor(v);
    if (
      !open(i, j) ||
      !open(endX, endY) ||
      labels[index(i, j)] !== labels[index(endX, endY)]
    )
      return false;
    const safe = (a: number, b: number) =>
      open(Math.floor(a), Math.floor(b)) &&
      open(Math.ceil(a) - 1, Math.floor(b)) &&
      open(Math.floor(a), Math.ceil(b) - 1) &&
      open(Math.ceil(a) - 1, Math.ceil(b) - 1);
    if (!safe(x, y) || !safe(u, v)) return false;
    const dx = u - x,
      dy = v - y,
      sx = Math.sign(dx),
      sy = Math.sign(dy);
    while (i !== endX || j !== endY) {
      const tx = i === endX ? Infinity : (i + (sx > 0 ? 1 : 0) - x) / dx;
      const ty = j === endY ? Infinity : (j + (sy > 0 ? 1 : 0) - y) / dy;
      if (Math.abs(tx - ty) < 1e-12 && (!open(i + sx, j) || !open(i, j + sy)))
        return false;
      if (tx <= ty) i += sx;
      if (ty <= tx) j += sy;
      if (
        !open(i, j) ||
        (!dx && Number.isInteger(x) && !open(i - 1, j)) ||
        (!dy && Number.isInteger(y) && !open(i, j - 1))
      )
        return false;
    }
    return true;
  }
  const mask = Object.freeze({
    region: (p: Point) => {
      const [x, y] = grid(p);
      return clear(p, p)
        ? labels[index(Math.floor(x), Math.floor(y))]
        : undefined;
    },
    pin: locked,
    w,
    step,
    h,
    grid,
    center,
    clear,
  });
  approved.add(mask);
  return mask;
}

// A display raster on the pinned artwork plane. Its resolution and kernel
// are independent of the camera and of any rejected geometry.
const side = 320;
function diffuse(
  camera: CameraPlane,
  sources: readonly Sample[],
  reach: number,
  strength?: (s: Sample) => number,
) {
  const atlas = camera.plane.atlas!;
  const rx = side * atlas.xMultiplier * reach,
    ry = -side * atlas.yMultiplier * reach;
  const mass = new Float64Array(side * side);
  const bands = strength ? new Float32Array(side * side) : undefined;
  let peak = 0;
  for (const sample of sources) {
    const [u, v] = camera.plane.normalized(sample.xy)!;
    const x = u * side,
      y = v * side;
    const left = Math.max(0, Math.ceil(x - rx - 0.5)),
      right = Math.min(side - 1, Math.floor(x + rx - 0.5));
    const top = Math.max(0, Math.ceil(y - ry - 0.5)),
      bottom = Math.min(side - 1, Math.floor(y + ry - 0.5));
    // Normalize after artwork clipping. Never move an outside anchor to an edge.
    const visit = (add: (i: number, w: number) => void) => {
      for (let j = top; j <= bottom; j++) {
        const dy = ((j + 0.5 - y) / ry) ** 2;
        for (let i = left; i <= right; i++) {
          const d = dy + ((i + 0.5 - x) / rx) ** 2;
          if (d <= 1) add(j * side + i, Math.exp(-4.5 * d));
        }
      }
    };
    let sum = 0;
    visit((_, w) => {
      sum += w;
    });
    if (sum)
      visit((i, w) => {
        if (bands && strength)
          bands[i] = Math.max(bands[i], w * strength(sample));
        mass[i] += (sample.weight * w) / sum;
        peak = Math.max(peak, mass[i]);
      });
  }
  return {
    mass,
    peak,
    at: (xy: Point) => {
      const uv = camera.plane.normalized(xy);
      if (!uv) return 0;
      const x = Math.floor(uv[0] * side),
        y = Math.floor(uv[1] * side);
      return x < side && y < side ? (bands ?? mass)[y * side + x] : 0;
    },
  };
}

export const castPalette = [
  [255, 165, 165, 0.22],
  [255, 99, 99, 0.38],
  [239, 34, 48, 0.54],
  [182, 5, 35, 0.7],
];
export function castBand(v: number) {
  return v <= 0
    ? [0, 0, 0, 0]
    : castPalette[v <= 0.25 ? 0 : v <= 0.5 ? 1 : v <= 0.75 ? 2 : 3];
}
export function density(
  kind: DensityKind,
  input: readonly Sample[],
  initial: CameraPlane,
  floor?: string,
  mask?: Mask,
  radius = 3,
  cellWidth = kind === "Utility" ? 500 : 200,
) {
  const camera = initial;
  const {
    name,
    patch,
    revision,
    digest,
    confidence,
    floor: registered,
  } = camera.plane.metadata;
  const pin = mask?.pin;
  const valid =
    pin &&
    mask &&
    approved.has(mask) &&
    pin.name === name &&
    pin.patch === patch &&
    pin.revision === revision &&
    pin.art === digest &&
    pin.floor === floor &&
    registered === floor &&
    confidence === "Verified Overlay" &&
    pin.until > Date.now();
  const field = valid ? mask : undefined;
  const smooth = Number.isFinite(radius) && radius > 0;
  const ordinary = !!camera.plane.atlas && !field && smooth;
  if (ordinary && (!Number.isFinite(cellWidth) || cellWidth <= 0))
    throw Error("Invalid heatmap cell width");
  const direct = new Map<string, Sample>();
  const points: Sample[] = [],
    eligible: Sample[] = [];
  const cells = new Map<number, { mass: number; sources: Sample[] }>();
  const live = () => !field || Date.now() < field.pin.until;
  // Process bounded tiles without dropping anchors or renormalizing per tile.
  for (let start = 0; start < input.length; start += 512)
    for (const s of input.slice(start, start + 512)) {
      if (
        !pair(s.xy) ||
        !camera.plane.normalized(s.xy) ||
        !Number.isFinite(s.weight) ||
        s.weight <= 0 ||
        (floor && s.floor !== floor) ||
        (field && !field.clear(s.xy, s.xy))
      )
        continue;
      eligible.push(s);
      if (ordinary) continue;
      if (!field || !smooth) {
        const id = s.xy.join();
        const old = direct.get(id);
        if (old) old.weight += s.weight;
        else {
          const mark = { ...s };
          direct.set(id, mark);
          points.push(mark);
        }
        continue;
      }
      const [u, v] = field.grid(s.xy),
        terms: [number, number][] = [];
      let sum = 0;
      for (
        let j = Math.max(0, Math.floor(v - radius));
        j <= Math.min(field.h - 1, v + radius);
        j++
      )
        for (
          let i = Math.max(0, Math.floor(u - radius));
          i <= Math.min(field.w - 1, u + radius);
          i++
        ) {
          const d = (i + 0.5 - u) ** 2 + (j + 0.5 - v) ** 2;
          if (d > radius ** 2 || !field.clear(s.xy, field.center(i, j)))
            continue;
          const weight = Math.exp((-4.5 * d) / radius ** 2);
          terms.push([j * field.w + i, weight]);
          sum += weight;
        }
      if (!sum) points.push(s);
      for (const [key, term] of terms) {
        const c = cells.get(key) ?? { mass: 0, sources: [] };
        c.mass += (s.weight * term) / sum;
        c.sources.push(s);
        cells.set(key, c);
      }
    }
  // Native counts do not depend on the camera. Split support at a verified
  // divider, while preserving the analytical cell maximum for the legend.
  const regions = new Map<string, Sample[]>(),
    totals = new Map<string, number>();
  const region = (s: Sample) => s.cell + "/" + (field?.region(s.xy) ?? "");
  let maximum = 0;
  if (kind === "Utility")
    for (const s of eligible) {
      const count = (totals.get(s.cell) ?? 0) + 1;
      totals.set(s.cell, count);
      maximum = Math.max(maximum, count);
      const key = region(s),
        list = regions.get(key) ?? [];
      list.push(s);
      regions.set(key, list);
    }
  const strength = (s: Sample) =>
    (regions.get(region(s))?.length ?? 0) / maximum;
  const unmasked =
    ordinary && eligible.length
      ? diffuse(
          camera,
          eligible,
          radius * cellWidth,
          kind === "Utility" ? strength : undefined,
        )
      : undefined;
  // Sample at final device pixel centers. Test each contributing segment
  // again after projection. No interpolation, shadow or post-mask blur.
  let peak = unmasked?.peak ?? 0;
  for (const c of cells.values()) peak = Math.max(peak, c.mass);
  for (const p of points) peak = Math.max(peak, p.weight);
  function paint(
    ctx: CanvasRenderingContext2D,
    camera = initial,
    common = peak,
    scale = "Square root",
  ) {
    const intensity = (mass: number) => {
      const v = Math.min(1, mass / common);
      return scale === "Linear"
        ? v
        : scale === "Log"
          ? Math.log1p(v * 99) / Math.log(100)
          : scale === "Raw bands"
            ? mass < 0.01
              ? 0.15
              : mass < 0.05
                ? 0.35
                : mass < 0.1
                  ? 0.55
                  : mass < 0.25
                    ? 0.75
                    : 1
            : Math.sqrt(v);
    };
    const size = camera.size;
    ctx.save();
    ctx.resetTransform();
    ctx.clearRect(0, 0, size, size);
    if (!live()) {
      ctx.restore();
      return;
    }
    if ((field && cells.size) || unmasked?.peak) {
      const image = ctx.createImageData(size, size);
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const xy = camera.pick([x + 0.5, y + 0.5]);
          if (!xy) continue;
          let mass = 0;
          if (field) {
            const [u, v] = field.grid(xy),
              i = Math.floor(u),
              j = Math.floor(v);
            if (i < 0 || j < 0 || i >= field.w || j >= field.h) continue;
            const c = cells.get(j * field.w + i);
            if (!c || !c.sources.every((s) => field.clear(s.xy, xy))) continue;
            mass = c.mass;
            if (kind === "Utility") {
              mass = 0;
              for (const s of c.sources) {
                const [a, b] = field.grid(s.xy);
                const d = (i + 0.5 - a) ** 2 + (j + 0.5 - b) ** 2;
                mass = Math.max(
                  mass,
                  strength(s) * Math.exp((-4.5 * d) / radius ** 2),
                );
              }
            }
          } else if (unmasked) mass = unmasked.at(xy);
          if (!mass) continue;
          const t = intensity(mass),
            k = (y * size + x) * 4;
          if (kind === "Utility") {
            const [r, g, b, alpha] = castBand(mass);
            image.data.set([r, g, b, Math.round(alpha * 255)], k);
            continue;
          }
          image.data[k] = 255;
          image.data[k + 1] = Math.round(48 + 180 * t);
          image.data[k + 2] = 42;
          image.data[k + 3] = Math.round(64 + 176 * t);
        }
      if (live()) ctx.putImageData(image, 0, 0);
    }
    ctx.fillStyle = "#ff853d";
    for (const s of points) {
      const p = camera.at(s.xy)!;
      if (p[0] < 0 || p[1] < 0 || p[0] >= size || p[1] >= size) continue;
      ctx.globalAlpha = 0.45 + 0.55 * intensity(s.weight);
      if (kind === "Utility") {
        const [r, g, b, alpha] = castBand(strength(s));
        ctx.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
        ctx.globalAlpha = alpha;
        if (!field) {
          ctx.beginPath();
          ctx.arc(...p, 3, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
      }
      ctx.fillRect(Math.floor(p[0]), Math.floor(p[1]), 1, 1);
    }
    ctx.restore();
  }
  function pick(p: Point, tolerance: number, camera = initial) {
    const xy = camera.pick(p);
    if (!live() || !xy || p.some((n) => n < 0 || n >= camera.size)) return [];
    let best = tolerance,
      nearest: Sample | undefined;
    for (const s of eligible) {
      const [x, y] = camera.at(s.xy)!;
      if (x < 0 || y < 0 || x >= camera.size || y >= camera.size) continue;
      if (field && !field.clear(s.xy, xy)) continue;
      const d = Math.hypot(x - p[0], y - p[1]);
      if (
        d <= best &&
        (!nearest || d < best || (d === best && s.id < nearest.id))
      ) {
        best = d;
        nearest = s;
      }
    }
    return nearest
      ? eligible
          .filter((s) => s.xy[0] === nearest.xy[0] && s.xy[1] === nearest.xy[1])
          .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      : [];
  }
  return {
    kind,
    peak,
    field,
    eligible,
    cells,
    unmasked,
    paint,
    pick,
    maximum,
    support: (sample: Sample) =>
      live() ? regions.get(region(sample)) : undefined,
    withheld: input.length - eligible.length,
    label: ordinary
      ? "Density · walls unverified"
      : !field
        ? camera.plane.atlas
          ? "Smoothing off · walls unverified"
          : "Raw XY · positions only"
        : points.length
          ? "Clipped density · some positions only"
          : "Clipped density",
  };
}
