import changes from "./map-changes.json";
import catalogPins from "./overlay-catalog.json";
import {
  framing,
  frameCamera,
  inside,
  pair,
  type Bounds,
  type Point,
} from "./spatial";
import { norm } from "./device-scope";
import type { Workspace } from "./echocore/services/device";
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
const media = "https://media.valorant-api.com/";
const uuidPattern = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
const assets = new Map<string, Promise<Uint8Array<ArrayBuffer>>>();
// Keep the map download budget independent of portrait encoding and resolution.
async function readMapBytes(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader(),
    data = new Uint8Array(1048576);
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
  return data.slice(0, length);
}
// Only public catalog URLs are accepted. Never use GRID identifiers or payloads.
function png(url: string, agent: boolean) {
  const known = assets.get(url);
  if (known) return known;
  const job = (async () => {
    const res = await fetch(url, {
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok || !res.body) throw Error();
    const data = agent
      ? new Uint8Array(await res.arrayBuffer())
      : await readMapBytes(res.body);
    const header = new DataView(data.buffer);
    if (
      data.length < 33 ||
      header.getUint32(0) !== 0x89504e47 ||
      header.getUint32(4) !== 0x0d0a1a0a ||
      header.getUint32(8) !== 13 ||
      header.getUint32(12) !== 0x49484452 ||
      header.getUint32(16) !== header.getUint32(20) ||
      header.getInt32(16) <= 0 ||
      (!agent && header.getUint32(16) > 2048)
    )
      throw Error();
    return data;
  })();
  assets.set(url, job);
  // A transient network failure may be retried by an explicit toggle.
  void job.catch(() => assets.delete(url));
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
  if (sha !== undefined && (await sha256(bytes)) !== sha)
    throw Error("Catalog image changed");
  return createImageBitmap(new Blob([bytes], { type: "image/png" }));
}
export async function overlayArt(reference: MapReference) {
  const { basis, icon, artDigest } = reference;
  if (!icon || (!basis && !artDigest)) throw Error("Unavailable");
  return mapArt(icon, basis?.sha256 ?? artDigest);
}
export async function canPlace(reference: MapReference) {
  if (reference.basis) return true;
  const shape = reference.atlas && geometry(reference.atlas);
  return (
    !!shape &&
    !!reference.approximate &&
    (await sha256(new TextEncoder().encode(shape))) ===
      reference.approximate.geometry
  );
}
export function catalog() {
  const read = async (path: string, cap: number) => {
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
      // Pin the approved historical Agent-to-icon directory. A changed
      // association or version falls back to initials before any image read.
      portraits:
        version === catalogPins.version &&
        (await sha256(
          new TextEncoder().encode(
            JSON.stringify(Object.entries(portraits).sort()),
          ),
        )) ===
          "4e3014d4f23593d3101c280b656ef04def683aebe5f2b3a21f170bf98af90b95"
          ? portraits
          : undefined,
    };
  })().catch((e) => {
    cached = undefined;
    throw e;
  }));
}
// Same signed affine convention and tolerance as backend.calibration.atlas.
// Catalog callouts test the catalog plane only. GRID needs independent evidence.
// Unbounded only for intersecting display rectangles with the image. A
// strict point projection, including every calibration test, stays bounded.
function coordinates(a: Atlas, x: number, y: number) {
  if (
    ![x, y, a.xMultiplier, a.yMultiplier, a.xScalarToAdd, a.yScalarToAdd].every(
      Number.isFinite,
    )
  )
    return;
  const u = a.xMultiplier * y + a.xScalarToAdd,
    v = a.yMultiplier * x + a.yScalarToAdd;
  if (
    a.xMultiplier > 0 &&
    a.yMultiplier < 0 &&
    Number.isFinite(u) &&
    Number.isFinite(v)
  )
    return [u, v];
}
export function project(a: Atlas, x: number, y: number) {
  const p = coordinates(a, x, y);
  if (p?.every((v) => v >= 0 && v <= 1)) return p;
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
  // Optional reviewed single-floor zone interiors on this registration's
  // normalized atlas. Never construct these from names, cells or densities.
  survey?: {
    atlas: Atlas;
    geometry: string;
    art: string;
    evidence: string;
    zones: { name: string; interiors: Bounds[] }[];
  };
};
// The historical screen has no certified floor or independent landmark pairs.
// Only add entries with reviewed units, single-plane coverage and art rights.
const registrations: readonly Registration[] = [];
// Only the reviewed source registry can supply a survey to the Worker.
// A reference image or an approximate projection grants no zone membership.
export function positionSurvey(map: SpatialMap, registry = registrations) {
  if (!map.quality?.patchVerified || !map.patch || !registry.length) return;
  const matches = registry.filter(
    (b) => norm(b.name) === norm(map.name) && b.patch === map.patch,
  );
  const record = matches.length === 1 ? matches[0] : undefined;
  const review = record?.survey;
  if (
    !review ||
    !record ||
    !review.evidence.trim() ||
    review.art !== record.sha256 ||
    !review.geometry ||
    geometry(review.atlas) !== review.geometry ||
    !/^\d+\.\d{2}(?:\.\d+){1,2}$/.test(record.version)
  )
    return;
  const ref = referenceFor(
    map,
    { version: record.version, maps: [review.atlas], roles: {} },
    registry,
  );
  const pin = catalogPins.maps.find((p) => p.name === norm(map.name));
  if (
    ref.basis !== record ||
    (pin && (pin.uuid !== record.uuid || pin.mapUrl !== review.atlas.mapUrl)) ||
    (ref.artDigest && ref.artDigest !== review.art)
  )
    return;
  const zones = review.zones;
  if (
    !zones.length ||
    new Set(zones.map((z) => norm(z.name))).size !== zones.length ||
    zones.some(
      (z) =>
        !z.name.trim() ||
        !z.interiors.length ||
        z.interiors.some(
          ([lo, hi]) =>
            !pair(lo) ||
            !pair(hi) ||
            lo.some((v, i) => v < 0 || hi[i] > 1 || hi[i] <= v),
        ),
    )
  )
    return;
  const identity = JSON.stringify([
    record.revision,
    record.uuid,
    record.version,
    record.patch,
    record.floor,
    record.sha256,
    record.evidence,
    review.evidence,
  ]);
  return {
    identity,
    floor: record.floor,
    zones: zones.map((z) => z.name),
    locate(xy: Point) {
      if (!pair(xy)) return;
      const uv = project(review.atlas, ...xy);
      if (!uv) return;
      // Abstain on overlaps and edges within the permitted registration error.
      const near = zones.filter((z) =>
        z.interiors.some(([lo, hi]) =>
          uv.every((v, i) => v >= lo[i] - 1e-6 && v <= hi[i] + 1e-6),
        ),
      );
      if (near.length !== 1) return;
      const z = near[0];
      if (
        z.interiors.some(([lo, hi]) =>
          uv.every((v, i) => v > lo[i] + 1e-6 && v < hi[i] - 1e-6),
        )
      )
        return z.name;
    },
  };
}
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
      reason:
        "Round starts conflict with the catalog orientation." +
        (changed ? " Map geometry changed in patch " + changed + "." : ""),
    };
  const localChange = pin.localTransitions?.some(
    (t) =>
      changed === t.change &&
      t.from === patch &&
      pin.patches.includes(t.change),
  );
  // Archived GRID screens confirm +Y/-X and unit factor across the
  // Corrode route revision for these two patches only. No wall transfer.
  const screenedEstimate =
    pin.name === "corrode" && ["12.02", "12.04"].includes(patch);
  if (
    !screenedEstimate &&
    !localChange &&
    !pin.patches.some((v) => v === patch)
  )
    return {
      reason:
        "No qualifying round-start and plant screen for this historical patch.",
    };
  const transform = [
    atlas.xMultiplier,
    atlas.yMultiplier,
    atlas.xScalarToAdd,
    atlas.yScalarToAdd,
  ];
  // A later build of the same patch may reuse exactly the reviewed surface.
  // Placement still requires the image and canonical geometry digests.
  const [major, minor, release, build] = catalogPins.version.split(".");
  const next = version.split(".");
  const estimated =
    next.length === 4 &&
    next.slice(0, 3).join(".") === [major, minor, release].join(".") &&
    /^\d{1,10}$/.test(next[3]) &&
    Number(next[3]) > Number(build ?? 0);
  if (
    (version !== catalogPins.version && !estimated) ||
    !/^[a-f0-9]{64}$/.test(pin.sha256) ||
    transform.some((v, i) => v !== pin.transform[i]) ||
    !geometry(atlas)
  )
    return {
      reason: "Catalog build or transform differs from the reviewed reference.",
    };
  return {
    approximate: {
      sha256: pin.sha256,
      geometry: pin.geometry,
      closest: !!changed,
      estimated: estimated || screenedEstimate,
      donor: localChange && !estimated ? changed : undefined,
    },
  };
}
export function overlayLabel(info?: MapReference) {
  return info?.basis
    ? "Verified Overlay"
    : info?.approximate?.estimated
      ? "Estimated"
      : info?.approximate?.donor
        ? "Approximate · historical"
        : "Approximate";
}
export function referenceFor(
  map: SpatialMap,
  catalog?: Catalog,
  registry = registrations,
) {
  const candidates = catalog?.maps.filter(
    (a) => norm(a.displayName) === norm(map.name),
  );
  const pin = catalogPins.maps.find((p) => p.name === norm(map.name));
  const approved = candidates?.filter(
    (a) => a.uuid === pin?.uuid && a.mapUrl === pin.mapUrl,
  );
  const atlas =
    approved?.length === 1
      ? approved[0]
      : candidates?.length === 1
        ? candidates[0]
        : undefined;
  const version = catalog?.version ?? "";
  const patch = map.quality?.patchVerified === true ? (map.patch ?? "") : "";
  const catalogIcon =
    atlas &&
    uuidPattern.test(atlas.uuid) &&
    atlas.displayIcon ===
      "https://media.valorant-api.com/maps/" + atlas.uuid + "/displayicon.png"
      ? atlas.displayIcon
      : "";
  // If metadata is missing or contradictory, the independently pinned URL
  // can still supply reference art. Never use that fallback for placement.
  const artDigest =
    pin && uuidPattern.test(pin.uuid) && /^[a-f0-9]{64}$/.test(pin.sha256)
      ? pin.sha256
      : undefined;
  const icon = artDigest
    ? media + "maps/" + pin!.uuid + "/displayicon.png"
    : catalogIcon;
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
    : displayCandidate(map, atlas, version, patch, catalogIcon, changed);
  return {
    rawPatch: map.patch,
    patch,
    source: map.source,
    revision: map.revision,
    atlas,
    version,
    icon,
    state,
    changed,
    artDigest,
    ...candidate,
    basis:
      state === "Verified" && catalogIcon && catalogIcon === icon
        ? basis
        : undefined,
  };
}
// Display-only fallback. A failed registration grants no access to the
// alternative. Independently qualify its own catalog, axes and bitmap.
export function displayReferences(
  map: SpatialMap,
  data?: Catalog,
  registry = registrations,
) {
  const registered = referenceFor(map, data, registry);
  const catalog =
    registered.basis ||
    registered.reason === "Historical registration could not be confirmed."
      ? referenceFor(map, data, [])
      : registered;
  return { registered, catalog };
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
export type DisplayCheck = {
  reason?: string;
  clipped: number;
  omitted: number;
};
const clear = { clipped: 0, omitted: 0 };
const blocked = (reason: string): DisplayCheck => ({ ...clear, reason });

// Isolated display omissions only. A small tail of cells cannot hide a
// dominant share. Never move its mass to the nearest edge or renormalize.
function allowance(count: number) {
  return count < 5 ? 0 : Math.max(1, Math.floor(count / 10));
}
export function gridCheck(
  info: MapReference | undefined,
  group: Group,
  size: number,
  complete: boolean,
  context = false,
): DisplayCheck {
  const a = info?.atlas;
  if (!a || !complete)
    return blocked("The grid or selected reference layer is incomplete.");
  if (!info.basis && !info.approximate)
    return blocked(info.reason || "No compatible map reference.");
  if (!Number.isFinite(size) || size <= 0) return blocked("Invalid cell size.");
  if (info.basis)
    return fits(a, group, size)
      ? clear
      : blocked(
          "Verified placement requires all grid corners and references inside the image.",
        );
  let clipped = 0,
    omitted = 0,
    lost = 0,
    total = 0;
  for (const [x, y, s] of group.density) {
    const p = coordinates(a, x, y),
      q = coordinates(a, x + size, y + size);
    if (!p || !q || !(s >= 0) || !Number.isFinite(s))
      return blocked("Invalid grid coordinates or weights.");
    total += s;
    if (q[0] <= 0 || p[0] >= 1 || p[1] <= 0 || q[1] >= 1) {
      omitted++;
      lost += s;
    } else if (p[0] < 0 || q[0] > 1 || q[1] < 0 || p[1] > 1) clipped++;
  }
  const n = group.density.length;
  if (
    omitted > allowance(n) ||
    lost > total * Math.max(0.1, 1 / Math.max(n, 1)) + 1e-10 ||
    (n && !(total > lost))
  )
    return blocked(
      "Too many cells or too much sample weight fall outside the map.",
    );
  if (context) {
    let missing = 0;
    for (const [x, y] of group.landmarks) {
      if (!coordinates(a, x, y))
        return blocked("Invalid reference coordinates.");
      if (!project(a, x, y)) missing++;
    }
    if (missing > allowance(group.landmarks.length))
      return blocked("Too many reference points fall outside the map.");
    omitted += missing;
  }
  return { clipped, omitted };
}

function validBounds(b?: Bounds | null): b is Bounds {
  return (
    !!b && b.length === 2 && b.every(pair) && b[0].every((x, i) => x <= b[1][i])
  );
}
export function replayCheck(
  info: MapReference | undefined,
  extent: Bounds | null | undefined,
  frame: ReturnType<typeof framing>,
  players: Point[],
): DisplayCheck {
  const a = info?.atlas;
  if (!a || !validBounds(extent) || !players.every((p) => inside(p, extent)))
    return blocked("Complete, consistent replay bounds are unavailable.");
  if (!info.basis && !info.approximate)
    return blocked(info.reason || "No compatible map reference.");
  const within = (b: Bounds) => b.every(([x, y]) => project(a, x, y));
  if (within(extent)) return clear;
  if (info.basis)
    return blocked(
      "Verified placement requires the full replay extent inside the map.",
    );
  // Each inset discards at most one more extreme per axis end. The sum
  // bounds omissions conservatively, including corner points counted twice.
  if (
    frame?.insets?.length &&
    frame.full.every((p, i) => p.every((v, j) => v === extent[i][j]))
  ) {
    let last = extent,
      omitted = 0;
    for (const b of frame.insets) {
      if (!validBounds(b) || !b.every((p) => inside(p, last))) break;
      for (const p of last) {
        const uv = coordinates(a, ...p);
        if (!uv) return blocked("Invalid replay coordinates.");
        omitted += uv.filter((v) => v < 0 || v > 1).length;
      }
      if (omitted > frame.insets.length) break;
      if (within(b)) return { clipped: 0, omitted };
      last = b;
    }
  }
  return blocked(
    "The replay extent crosses the image without enough in-bounds support.",
  );
}
export type Box = {
  l: number;
  t: number;
  w: number;
  h: number;
  x: number;
  y: number;
  s: number;
  kind: number;
  hidden?: boolean;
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
      const [u, v] = coordinates(atlas, x, y) ?? [NaN, NaN];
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
      hidden: !!atlas && (c <= 0 || a >= 1000 || b <= 0 || d >= 1000),
    };
  });
  const symbols = group.landmarks.map(([x, y, kind]) => ({
    point: locate(x, y),
    kind,
  }));
  const off = (n: number) => !(n >= 0 && n <= 1000);
  const outside = atlas
    ? 0
    : boxes.filter((b) => off(b.l + b.w / 2) || off(b.t + b.h / 2)).length +
      symbols.filter((m) => m.point.some(off)).length;
  return { boxes, symbols, outside, canFit: !!frame?.outside };
}
// Display-only binned Gaussian KDE. Evaluate a finite kernel around each cell
// centre in grid units. The density field never enters the evidence index.
export const raster = 512;
// Use one bandwidth and tone curve for comparable panels. Effective support
// shrinks when a few cells carry most of the mass. Zoom never changes it.
export function appearance(planes: Box[][]) {
  const shares = planes
    .flat()
    .filter((b) => !b.hidden && b.s > 0)
    .map((b) => b.s);
  const sum = shares.reduce((a, b) => a + b, 0);
  const squares = shares.reduce((a, b) => a + b * b, 0);
  const effective = squares
    ? (sum * sum) / squares / Math.max(1, planes.filter((p) => p.length).length)
    : 0;
  const sparse = 1 / (1 + Math.sqrt(effective / 32));
  return {
    sigma: 14 + 25 * sparse,
    opacity: Math.round(74 + 16 * sparse),
    contrast: 2 + 28 * (1 - sparse) ** 2,
  };
}
export function gaussian(boxes: Box[], radius: number, autoSigma?: number) {
  const pixels = new Float32Array(raster * raster);
  if (
    !Number.isFinite(radius) ||
    radius < 1 ||
    radius > 6 ||
    (autoSigma !== undefined && !(autoSigma >= 14 && autoSigma <= 39))
  )
    throw Error("invalid radius");
  const scale = raster / 1000;
  const edge = Math.exp(-4.5);
  const kernel = new Float64Array(raster);
  // Automatic widths follow the projected map scale, with a cap for a
  // single large raw cell and a floor for subpixel cells on fine grids.
  const reach = (width: number) =>
    autoSigma === undefined
      ? radius * width
      : 3 * Math.min(80, Math.max(autoSigma, width * 0.65));
  let peak = 0;
  for (const b of boxes) {
    if (
      b.hidden ||
      !(b.s > 0) ||
      ![b.l, b.t, b.w, b.h, b.s].every(Number.isFinite)
    )
      continue;
    const cx = (b.l + b.w / 2) * scale,
      cy = (b.t + b.h / 2) * scale;
    const rx = reach(b.w) * scale,
      ry = reach(b.h) * scale;
    if (!(rx > 0 && ry > 0)) continue;
    const left = Math.max(0, Math.floor(cx - rx)),
      right = Math.min(raster, cx + rx);
    for (let i = left; i < right; i++)
      kernel[i] = Math.exp(-4.5 * ((i + 0.5 - cx) / rx) ** 2);
    for (
      let j = Math.max(0, Math.floor(cy - ry));
      j < Math.min(raster, cy + ry);
      j++
    ) {
      const dy = (j + 0.5 - cy) / ry;
      const row = Math.exp(-4.5 * dy * dy);
      for (let i = left; i < right; i++) {
        const weight = row * kernel[i] - edge;
        if (weight <= 0) continue;
        const idx = j * raster + i;
        pixels[idx] += (b.s * weight) / (1 - edge);
        peak = Math.max(peak, pixels[idx]);
      }
    }
  }
  return { pixels, peak, radius: boxes.length ? reach(boxes[0].w) : 0 };
}
export type Scale = "Auto" | "Linear" | "Square root" | "Logarithmic";
export function intensity(
  value: number,
  peak: number,
  scale: Scale,
  contrast = 10,
) {
  const f = peak > 0 ? Math.min(1, Math.max(0, value / peak)) : 0;
  if (scale === "Auto") return Math.log1p(contrast * f) / Math.log1p(contrast);
  return scale === "Linear"
    ? f
    : scale === "Square root"
      ? Math.sqrt(f)
      : Math.log1p(99 * f) / Math.log(100);
}
