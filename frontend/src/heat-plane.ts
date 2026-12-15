import { norm, type Game } from "./device-scope";
import type { Page } from "./device-tactics";
export type Atlas = {
  displayName: string;
  uuid: string;
  displayIcon: string;
  mapUrl: string;
  xMultiplier: number;
  yMultiplier: number;
  xScalarToAdd: number;
  yScalarToAdd: number;
  callouts: { location: { x: number; y: number } }[];
};
export type Basis = {
  uuid: string;
  version: string;
  patch: string;
  floor: string;
  units: boolean;
  controls: [number, number, number, number][];
  holdouts: [number, number, number, number][];
};
export type Catalog = {
  version: string;
  maps: Atlas[];
  roles: Record<string, string>;
};
let cached: Promise<Catalog> | undefined;
let requests = 0;
export async function verifiedArt(reference: ReturnType<typeof referenceFor>) {
  const { basis, icon } = reference;
  if (!basis || !icon || ++requests > 20) throw Error("Unavailable");
  const res = await fetch(icon, {
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok || !res.body) throw Error();
  const reader = res.body.getReader(),
    data = new Uint8Array(1024 * 1024);
  let length = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (length + value.length > data.length) throw Error();
      data.set(value, length);
      length += value.length;
    }
  } finally {
    await reader.cancel();
  }
  const bytes = data.slice(0, length);
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
  if (digest !== basis.sha256) throw Error();
  const bitmap = await createImageBitmap(
    new Blob([bytes], { type: "image/png" }),
  );
  if (bitmap.width !== bitmap.height || bitmap.width > 2048) {
    bitmap.close();
    throw Error();
  }
  return bitmap;
}
export function catalog() {
  const read = async (path: string, cap: number) => {
    if (++requests > 20) throw Error("quota");
    const res = await fetch("https://valorant-api.com/v1/" + path, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok || !res.body) throw Error();
    const reader = res.body.getReader(),
      decoder = new TextDecoder();
    let size = 0,
      text = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if ((size += value.length) > cap) throw Error();
        text += decoder.decode(value, { stream: true });
      }
    } finally {
      await reader.cancel();
    }
    return JSON.parse(text + decoder.decode()).data;
  };
  return (cached ??= (async () => {
    const version = (await read("version", 16384)).version;
    const [maps, agents] = await Promise.all([
      read("maps", 524288),
      read("agents", 1048576).catch(() => []),
    ]);
    if (!version || !Array.isArray(maps)) throw Error();
    const roles: Record<string, string> = {};
    for (const a of agents)
      if (a.role?.displayName) roles[norm(a.displayName)] = a.role.displayName;
    return { version, maps, roles };
  })().catch((e) => {
    cached = undefined;
    throw e;
  }));
}
// Same signed affine convention and tolerance as backend.calibration.atlas.
// Catalog callouts test the catalog plane only. GRID needs independent evidence.
export function project(a: Atlas, x: number, y: number) {
  if (
    ![x, y, a.xMultiplier, a.yMultiplier, a.xScalarToAdd, a.yScalarToAdd].every(
      Number.isFinite,
    )
  )
    return;
  const u = a.xMultiplier * y + a.xScalarToAdd,
    v = a.yMultiplier * x + a.yScalarToAdd;
  if (!(
    a.xMultiplier > 0 &&
    a.yMultiplier < 0 &&
    u >= 0 &&
    u <= 1 &&
    v >= 0 &&
    v <= 1
  ))
    return;
  return [u, v];
}
export function calibration(
  a: Atlas | undefined,
  version: string,
  patch: string,
  b?: Basis,
) {
  if (
    !a?.uuid ||
    !a.mapUrl ||
    !version ||
    !Array.isArray(a.callouts) ||
    !a.callouts.some(
      (c) => c.location && project(a, c.location.x, c.location.y),
    )
  )
    return "Unavailable";
  if (
    !b ||
    !b.floor.trim() ||
    !b.units ||
    b.version !== version ||
    b.uuid !== a.uuid ||
    !patch ||
    patch !== version.split(".").slice(0, 2).join(".") ||
    patch !== b.patch ||
    b.controls.length < 3 ||
    !b.holdouts.length
  )
    return "Provisional";
  const points = [...b.controls, ...b.holdouts];
  const [[x, y], [u, v]] = b.controls;
  if (
    !b.controls.some(
      ([a, b]) => Math.abs((a - x) * (v - y) - (b - y) * (u - x)) > 1e-10,
    ) ||
    points.some(
      (p) =>
        p.length !== 4 ||
        !p.every(Number.isFinite) ||
        p.slice(2).some((v) => v < 0 || v > 1),
    ) ||
    new Set(points.map((p) => p.slice(2).join(","))).size !== points.length ||
    new Set(points.map((p) => p.slice(0, 2).join(","))).size !== points.length
  )
    return "Provisional";
  return points.every(([x, y, u, v]) => {
    const p = project(a, x, y);
    return (
      p &&
      Math.hypot(p[0] - u, p[1] - v) <= 1e-6 &&
      Math.hypot(
        (v - a.yScalarToAdd) / a.yMultiplier - x,
        (u - a.xScalarToAdd) / a.xMultiplier - y,
      ) *
        Math.max(a.xMultiplier, -a.yMultiplier) <=
        1e-6
    );
  })
    ? "Verified"
    : "Provisional";
}
// Curated historical registrations only. Never derive control pairs from
// catalog callouts, observed player clusters or browser-supplied coordinates.
export type Registration = Basis & {
  source: "GRID Starter";
  revision: string;
  name: string;
  evidence: string;
  sha256: string;
};
// The historical screen has no certified floor or independent landmark pairs.
// Only add entries with reviewed units, single-plane coverage and art rights.
const registrations: readonly Registration[] = [];
export function hasRegistration(map: Game) {
  return (
    !!map.quality?.patchVerified &&
    registrations.some(
      (r) => norm(r.name) === norm(map.name) && r.patch === map.patch,
    )
  );
}
export function referenceFor(
  map: Game,
  catalog?: Catalog,
  registry = registrations,
) {
  const candidates = catalog?.maps.filter(
    (a) => norm(a.displayName) === norm(map.name),
  );
  const atlas = candidates?.length === 1 ? candidates[0] : undefined;
  const version = catalog?.version ?? "";
  const patch = map.quality?.patchVerified ? map.patch : "";
  const icon =
    atlas &&
    /^[a-f0-9-]{36}$/i.test(atlas.uuid) &&
    atlas.displayIcon ===
      "https://media.valorant-api.com/maps/" + atlas.uuid + "/displayicon.png"
      ? atlas.displayIcon
      : "";
  const records = registry.filter(
    (b) =>
      b.source === "GRID Starter" &&
      b.revision === "af2355877299e99b27e247951415e6fb5a40fc82" &&
      b.uuid === atlas?.uuid &&
      norm(b.name) === norm(map.name) &&
      b.version === version &&
      b.patch === patch &&
      b.evidence &&
      /^[a-f0-9]{64}$/.test(b.sha256),
  );
  const basis = records.length === 1 ? records[0] : undefined;
  const state = calibration(atlas, version, patch, basis);
  return {
    atlas,
    version,
    icon,
    state,
    basis: state === "Verified" && icon ? basis : undefined,
  };
}
export function fits(a: Atlas, group: Group, size: number) {
  return (
    group.density.every(
      ([x, y]) => project(a, x, y) && project(a, x + size, y + size),
    ) && group.landmarks.every(([x, y]) => project(a, x, y))
  );
}
type Group = Pick<Page["groups"][number], "density" | "landmarks">;
export type Box = {
  l: number;
  t: number;
  w: number;
  h: number;
  x: number;
  y: number;
  s: number;
  kind: number;
};
export function layout(
  group: Group,
  all: Group[],
  size: number,
  atlas?: Atlas,
) {
  const cells = all.flatMap((g) => g.density);
  const marks = all.flatMap((g) => g.landmarks);
  const xs = [...cells.map((p) => p[0]), ...marks.map((p) => p[0])];
  const ys = [...cells.map((p) => p[1]), ...marks.map((p) => p[1])];
  const left = Math.min(...xs),
    top = Math.max(...ys) + size;
  const width = Math.max(...xs) + size - left,
    height = top - Math.min(...ys);
  const scale = 880 / Math.max(width, height);
  function locate(x: number, y: number) {
    if (atlas) {
      const [u, v] = project(atlas, x, y)!;
      return [1000 * u, 1000 * v];
    }
    return [
      (1000 - width * scale) / 2 + (x - left) * scale,
      (1000 - height * scale) / 2 + (top - y) * scale,
    ];
  }
  const boxes = group.density.map(([x, y, s, kind]) => {
    const [a, b] = locate(x, y),
      [c, d] = locate(x + size, y + size);
    return {
      l: Math.min(a, c),
      t: Math.min(b, d),
      w: Math.abs(a - c),
      h: Math.abs(b - d),
      x,
      y,
      s,
      kind,
    };
  });
  const symbols = group.landmarks.map(([x, y, kind]) => ({
    point: locate(x, y),
    kind,
  }));
  return { boxes, symbols };
}
// Display-only binned Gaussian KDE. Evaluate a finite kernel around each cell
// centre in grid units. The density field never enters the evidence index.
export const raster = 320;
export function gaussian(boxes: Box[], radius: number) {
  const pixels = new Float32Array(raster * raster);
  if (!Number.isFinite(radius) || radius < 1 || radius > 6)
    throw Error("invalid radius");
  let peak = 0;
  for (const b of boxes) {
    const cx = ((b.l + b.w / 2) * raster) / 1000,
      cy = ((b.t + b.h / 2) * raster) / 1000;
    const rx = (radius * b.w * raster) / 1000,
      ry = (radius * b.h * raster) / 1000;
    if (!(rx > 0 && ry > 0)) continue;
    for (
      let j = Math.max(0, Math.floor(cy - ry));
      j < Math.min(raster, cy + ry);
      j++
    ) {
      const dy = (j + 0.5 - cy) / ry;
      for (
        let i = Math.max(0, Math.floor(cx - rx));
        i < Math.min(raster, cx + rx);
        i++
      ) {
        const dx = (i + 0.5 - cx) / rx;
        const r2 = dx * dx + dy * dy;
        if (r2 > 1) continue;
        const idx = j * raster + i;
        pixels[idx] += b.s * Math.exp(-4.5 * r2);
        peak = Math.max(peak, pixels[idx]);
      }
    }
  }
  return { pixels, peak };
}
export type Scale = "Linear" | "Square root" | "Logarithmic";
export function intensity(value: number, peak: number, scale: Scale) {
  const f = peak > 0 ? Math.min(1, Math.max(0, value / peak)) : 0;
  return scale === "Linear"
    ? f
    : scale === "Square root"
      ? Math.sqrt(f)
      : Math.log1p(99 * f) / Math.log(100);
}
