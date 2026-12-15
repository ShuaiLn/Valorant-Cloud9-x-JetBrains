import changes from "./map-changes.json";
import catalogPins from "./overlay-catalog.json";
import { framing, frameCamera, type Point } from "./spatial";
import { norm } from "./device-scope";
import type { Workspace } from "./Device";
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
  callouts: {
    regionName?: string;
    superRegionName?: string;
    location: { x: number; y: number };
  }[];
};
export type Basis = {
  uuid: string;
  version: string;
  patch: string;
  floor: string;
  units: boolean;
  historical?: HistoricalLayout;
  sha256?: string;
  controls: [number, number, number, number][];
  holdouts: [number, number, number, number][];
};
export type Catalog = {
  version: string;
  maps: Atlas[];
  roles: Record<string, string>;
  portraits?: Record<string, string>;
};
let cached: Promise<Catalog> | undefined;
let requests = 0;
const media = "https://media.valorant-api.com/";
const uuidPattern = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
const assets = new Map<string, Promise<Uint8Array<ArrayBuffer>>>();
// Share only bounded, public catalog bytes. No GRID identifiers or payloads
// are ever accepted as URLs. The same request budget covers art and metadata.
function png(url: string, agent: boolean) {
  const known = assets.get(url);
  if (known) return known;
  const job = (async () => {
    if (++requests > 20) throw Error("quota");
    const res = await fetch(url, {
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok || !res.body) throw Error();
    const reader = res.body.getReader(),
      data = new Uint8Array(agent ? 262144 : 1048576);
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
    const header = new DataView(data.buffer);
    if (
      length < 33 ||
      header.getUint32(0) !== 0x89504e47 ||
      header.getUint32(4) !== 0x0d0a1a0a ||
      header.getUint32(12) !== 0x49484452 ||
      header.getUint32(16) !== header.getUint32(20) ||
      !header.getUint32(16) ||
      header.getUint32(16) > (agent ? 512 : 2048)
    )
      throw Error();
    return data.slice(0, length);
  })();
  assets.set(url, job);
  return job;
}
export async function portrait(icon: string) {
  const id = icon.split("/")[4];
  if (
    !uuidPattern.test(id) ||
    !["displayicon", "displayiconsmall"].some(
      (name) => icon === media + "agents/" + id + "/" + name + ".png",
    )
  )
    throw Error();
  const bytes = await png(icon, true);
  return new Blob([bytes], { type: "image/png" });
}
async function sha256(bytes: Uint8Array<ArrayBuffer>) {
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
}
export async function mapArt(icon: string, sha?: string) {
  const id = icon.split("/")[4];
  if (
    !uuidPattern.test(id) ||
    icon !== media + "maps/" + id + "/displayicon.png"
  )
    throw Error();
  const bytes = await png(icon, false);
  if (sha !== undefined && (await sha256(bytes)) !== sha) throw Error();
  return createImageBitmap(new Blob([bytes], { type: "image/png" }));
}
export async function overlayArt(reference: MapReference, optIn = false) {
  const { basis, approximate, icon, atlas } = reference;
  if (!icon || !atlas) throw Error("Unavailable");
  if (basis) return mapArt(icon, basis.sha256);
  if (!optIn || !approximate) throw Error("Approximate overlay disabled");
  const shape = geometry(atlas);
  if (
    !shape ||
    (await sha256(new TextEncoder().encode(shape))) !== approximate.geometry
  )
    throw Error("Catalog geometry changed");
  return mapArt(icon, approximate.sha256);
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
    if (
      typeof version !== "string" ||
      !/^\d+(?:\.\d+){2,4}$/.test(version) ||
      !Array.isArray(maps)
    )
      throw Error();
    const roles: Record<string, string> = Object.create(null),
      portraits: Record<string, string> = Object.create(null);
    if (Array.isArray(agents))
      for (const a of agents) {
        if (
          !a?.role?.displayName ||
          typeof a.displayName !== "string" ||
          a.isPlayableCharacter === false
        )
          continue;
        const key = norm(a.displayName);
        roles[key] = a.role.displayName;
        if (uuidPattern.test(a.uuid)) {
          const root = media + "agents/" + a.uuid + "/";
          if (a.displayIconSmall === root + "displayiconsmall.png")
            portraits[key] = a.displayIconSmall;
          else if (a.displayIcon === root + "displayicon.png")
            portraits[key] = a.displayIcon;
        }
      }
    return {
      version,
      maps: maps.filter(
        (a) =>
          typeof a?.displayName === "string" &&
          Array.isArray(a.callouts) &&
          a.callouts.length <= 512,
      ),
      roles,
      portraits,
    };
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
export type SpatialMap = {
  name: string;
  patch?: string;
  quality?: { patchVerified: boolean };
  revision?: string;
  source?: string;
};
// Only called for games returned by the revision-checked device worker.
export function deviceMap(game: SpatialMap): SpatialMap {
  return {
    source: "GRID Starter",
    revision: "af2355877299e99b27e247951415e6fb5a40fc82",
    ...game,
  };
}
// A local summary patch alone is insufficient. Reuse the consented
// device ledger only for the very same selected, retained series and game.
export function localMap(
  d: Workspace | undefined,
  sid: string,
  game: { mapId: string; name: string; patch?: string },
  versions: string[],
): SpatialMap {
  const [source, revision] = versions;
  const same =
    d?.confirmed &&
    d.client &&
    d.retained.includes(sid) &&
    d.ready.some((r) => r.sid === sid && r.mapId === game.mapId)
      ? d.reports.get(sid)?.filter((m) => m.mapId === game.mapId)
      : undefined;
  const confirmed =
    same?.length === 1 &&
    norm(same[0].name) === norm(game.name) &&
    same[0].patch === game.patch &&
    same[0].quality?.patchVerified;
  return {
    name: game.name,
    patch: game.patch,
    source: source ?? "",
    revision: revision ?? "",
    quality: { patchVerified: !!confirmed },
  };
}
const patchOf = (v: string) => v.split(".").slice(0, 2).join(".");
const numberOf = (v: string) =>
  /^\d+\.\d\d$/.test(patchOf(v)) ? +patchOf(v).replace(".", "") : NaN;
// Recorded layout changes are vetoes only. Absence of a change is not proof.
export function layoutChange(name: string, patch: string, version: string) {
  const a = numberOf(patch),
    b = numberOf(version);
  return Object.entries(changes).find(
    ([v, maps]) =>
      maps.includes(norm(name)) &&
      numberOf(v) > Math.min(a, b) &&
      numberOf(v) <= Math.max(a, b),
  )?.[0];
}
// Canonical layout witness from an independently reviewed historical catalog.
// Hash the actual art separately at render time. Preserve exact coordinates,
// even if two callouts have the same label or a translated name.
export function geometry(a: Atlas) {
  if (!Array.isArray(a.callouts)) return;
  const points = a.callouts.map((c) => [c?.location?.x, c?.location?.y]);
  if (points.some(([x, y]) => !project(a, x, y))) return;
  const sorted = points.sort(([x, y], [u, v]) => x - u || y - v);
  if (new Set(sorted.map((row) => row.join(","))).size !== sorted.length)
    return;
  const [p, q] = sorted;
  if (
    !p ||
    !q ||
    !sorted.some(
      ([x, y]) =>
        Math.abs((x - p[0]) * (q[1] - p[1]) - (y - p[1]) * (q[0] - p[0])) >
        1e-10,
    )
  )
    return;
  return JSON.stringify([
    a.uuid,
    a.mapUrl,
    a.xMultiplier,
    a.yMultiplier,
    a.xScalarToAdd,
    a.yScalarToAdd,
    sorted,
  ]);
}
type HistoricalLayout = {
  version: string;
  geometry: string;
  sha256: string;
  evidence: string;
};
function compatible(a: Atlas, version: string, b: Basis) {
  if (
    !Number.isFinite(numberOf(version)) ||
    !Number.isFinite(numberOf(b.patch)) ||
    !Number.isFinite(numberOf(b.version)) ||
    layoutChange(a.displayName, b.patch, version) ||
    layoutChange(a.displayName, b.patch, b.version)
  )
    return false;
  if (!b.historical)
    return b.version === version && b.patch === patchOf(version);
  const h = b.historical;
  return (
    !!h.evidence.trim() &&
    !!h.geometry &&
    patchOf(h.version) === b.patch &&
    h.geometry === geometry(a) &&
    /^[a-f0-9]{64}$/.test(h.sha256) &&
    h.sha256 === b.sha256
  );
}

// Fit the largest non-collinear control triangle as in backend.calibration.
// Confirm the fitted signed transform against the catalog, all controls and
// independent holdouts, including inverse error. No fitting on player samples.
export function residuals(a: Atlas, b: Basis) {
  const controls = b.controls,
    points = [...controls, ...b.holdouts];
  if (
    controls.length < 3 ||
    controls.length > 64 ||
    !b.holdouts.length ||
    points.some(
      (p) =>
        p.length !== 4 ||
        !p.every(Number.isFinite) ||
        p.slice(2).some((v) => v < 0 || v > 1),
    ) ||
    new Set(points.map((p) => p.slice(2).join(","))).size !== points.length ||
    new Set(points.map((p) => p.slice(0, 2).join(","))).size !== points.length
  )
    return;
  let [p, q, r] = controls,
    area = 0;
  for (let i = 0; i < controls.length - 2; i++)
    for (let j = i + 1; j < controls.length - 1; j++)
      for (let k = j + 1; k < controls.length; k++) {
        const x = controls[i],
          y = controls[j],
          z = controls[k];
        const det =
          (y[0] - x[0]) * (z[1] - x[1]) - (z[0] - x[0]) * (y[1] - x[1]);
        if (Math.abs(det) > Math.abs(area)) {
          area = det;
          p = x;
          q = y;
          r = z;
        }
      }
  if (Math.abs(area) < 1e-10 || !Number.isFinite(area)) return;
  function line(i: number) {
    const l =
        ((q[i] - p[i]) * (r[1] - p[1]) - (r[i] - p[i]) * (q[1] - p[1])) / area,
      m =
        ((r[i] - p[i]) * (q[0] - p[0]) - (q[i] - p[i]) * (r[0] - p[0])) / area;
    return [l, m, p[i] - l * p[0] - m * p[1]];
  }
  const [l, m, c] = line(2),
    [d, e, f] = line(3),
    det = l * e - m * d;
  if (!(det > 1e-16 && m > 0 && d < 0)) return;
  let forward = 0,
    inverse = 0;
  for (const [x, y, u, v] of points) {
    const expected = project(a, x, y),
      s = l * x + m * y + c,
      t = d * x + e * y + f;
    if (!expected || s < 0 || s > 1 || t < 0 || t > 1) return;
    forward = Math.max(
      forward,
      Math.hypot(s - u, t - v),
      Math.hypot(expected[0] - u, expected[1] - v),
    );
    inverse = Math.max(
      inverse,
      Math.hypot(
        (e * (u - c) - m * (v - f)) / det - x,
        (l * (v - f) - d * (u - c)) / det - y,
      ) * Math.max(Math.abs(l), m, -d, Math.abs(e)),
      Math.hypot(
        (v - a.yScalarToAdd) / a.yMultiplier - x,
        (u - a.xScalarToAdd) / a.xMultiplier - y,
      ) * Math.max(a.xMultiplier, -a.yMultiplier),
    );
  }
  return { forward, inverse };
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
      (c) => c?.location && project(a, c.location.x, c.location.y),
    )
  )
    return "Unavailable";
  if (
    !b ||
    !b.floor.trim() ||
    b.units !== true ||
    b.uuid !== a.uuid ||
    !patch ||
    patch !== b.patch ||
    !compatible(a, version, b)
  )
    return "Provisional";
  const err = residuals(a, b);
  return err && err.forward <= 1e-6 && err.inverse <= 1e-6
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
export type MapReference = ReturnType<typeof referenceFor>;
// Display permissions carry no calibration basis, controls or floor.
function displayCandidate(
  map: SpatialMap,
  atlas: Atlas | undefined,
  version: string,
  patch: string,
  icon: string,
  changed?: string,
) {
  const pin = catalogPins.maps.find((p) => p.name === norm(map.name));
  if (!patch) return { reason: "Historical patch unverified." };
  if (
    map.source !== catalogPins.source ||
    map.revision !== catalogPins.revision
  )
    return { reason: "Source or revision unconfirmed." };
  if (
    !atlas ||
    !icon ||
    !pin ||
    pin.uuid !== atlas.uuid ||
    pin.mapUrl !== atlas.mapUrl
  )
    return { reason: "No matching catalog artwork." };
  if (pin.conflicts.some((v) => v === patch))
    return {
      reason: "Historical observations conflict with the catalog orientation.",
    };
  if (changed)
    return { reason: "Map geometry changed in patch " + changed + "." };
  if (!pin.patches.some((v) => v === patch))
    return { reason: "No supporting 2D screen for this patch." };
  const transform = [
    atlas.xMultiplier,
    atlas.yMultiplier,
    atlas.xScalarToAdd,
    atlas.yScalarToAdd,
  ];
  if (
    version !== catalogPins.version ||
    !/^[a-f0-9]{64}$/.test(pin.sha256) ||
    transform.some((v, i) => v !== pin.transform[i]) ||
    !geometry(atlas)
  )
    return {
      reason: "Catalog build or transform differs from the reviewed reference.",
    };
  return { approximate: { sha256: pin.sha256, geometry: pin.geometry } };
}
export function referenceFor(
  map: SpatialMap,
  catalog?: Catalog,
  registry = registrations,
) {
  const candidates = catalog?.maps.filter(
    (a) => norm(a.displayName) === norm(map.name),
  );
  const atlas = candidates?.length === 1 ? candidates[0] : undefined;
  const version = catalog?.version ?? "";
  const patch = map.quality?.patchVerified === true ? (map.patch ?? "") : "";
  const icon =
    atlas &&
    uuidPattern.test(atlas.uuid) &&
    atlas.displayIcon ===
      "https://media.valorant-api.com/maps/" + atlas.uuid + "/displayicon.png"
      ? atlas.displayIcon
      : "";
  const records = registry.filter(
    (b) =>
      b.source === "GRID Starter" &&
      b.revision === "af2355877299e99b27e247951415e6fb5a40fc82" &&
      norm(b.name) === norm(map.name) &&
      b.patch === patch,
  );
  const record = records.length === 1 ? records[0] : undefined;
  const basis =
    record &&
    map.source === record.source &&
    map.revision === record.revision &&
    record.evidence.trim() &&
    /^[a-f0-9]{64}$/.test(record.sha256)
      ? record
      : undefined;
  const state = calibration(atlas, version, patch, basis);
  const changed = layoutChange(map.name, map.patch ?? "", version);
  // Never silently downgrade a rejected or ambiguous historical registration.
  const candidate = records.length
    ? {
        reason: "Historical registration could not be confirmed.",
        approximate: undefined,
      }
    : displayCandidate(map, atlas, version, patch, icon, changed);
  return {
    atlas,
    version,
    icon,
    state,
    changed,
    ...candidate,
    basis: state === "Verified" && icon ? basis : undefined,
  };
}
export function fits(a: Atlas, group: Group, size: number) {
  return (
    Number.isFinite(size) &&
    size > 0 &&
    group.density.every(
      ([x, y]) => project(a, x, y) && project(a, x + size, y + size),
    ) &&
    group.landmarks.every(([x, y]) => project(a, x, y))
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
  full = false,
) {
  const frame = atlas
    ? undefined
    : framing(
        all.flatMap((g) => [
          ...g.density.map(([x, y]): Point => [x, y]),
          ...g.landmarks.map(([x, y]): Point => [x, y]),
        ]),
        size,
      );
  const camera = frameCamera(
    frame
      ? full
        ? frame.full
        : frame.fit
      : [
          [0, 0],
          [1, 1],
        ],
    size,
  );
  function locate(x: number, y: number) {
    if (atlas) {
      const [u, v] = project(atlas, x, y)!;
      return [1000 * u, 1000 * v];
    }
    const [dx, dy] = camera.at([x, y]);
    return [500 + 880 * dx, 500 + 880 * dy];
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
  const off = (n: number) => !(n >= 0 && n <= 1000);
  const outside =
    boxes.filter((b) => off(b.l + b.w / 2) || off(b.t + b.h / 2)).length +
    symbols.filter((m) => m.point.some(off)).length;
  return { boxes, symbols, outside, canFit: !!frame?.outside };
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
