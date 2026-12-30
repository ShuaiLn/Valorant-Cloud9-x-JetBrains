import { expect, test, vi } from "vitest";
import { PNG } from "pngjs";
import pins from "./overlay-catalog.json";
import {
  geometry,
  appearance,
  fits,
  gridCheck,
  replayCheck,
  gaussian,
  intensity,
  layout,
  layoutChange,
  referenceFor,
  localMap,
  residuals,
  portrait,
  mapArt,
  catalog as loadCatalog,
  canPlace,
  deviceMap,
  type Atlas,
  type Registration,
} from "./heat-plane";
import {
  roundFrame,
  trail,
  trailTail,
  change,
  framing,
  frameCamera,
  placeLabels,
  type Point,
  type SequenceFrame,
} from "./spatial";
const uuid = "00000000-0000-0000-0000-000000000001";
const atlas: Atlas = {
  uuid,
  displayName: "Museum",
  mapUrl: "test",
  displayIcon:
    "https://media.valorant-api.com/maps/" + uuid + "/displayicon.png",
  xMultiplier: 0.001,
  yMultiplier: -0.001,
  xScalarToAdd: 0.5,
  yScalarToAdd: 0.5,
  callouts: [
    [0, 0],
    [20, -50],
    [130, 0],
    [50, 20],
  ].map(([x, y]) => ({ location: { x, y } })),
};
const map = {
  source: "GRID Starter",
  revision: "af2355877299e99b27e247951415e6fb5a40fc82",
  name: "Museum",
  mapId: "a",
  patch: "1.02",
  quality: { patchVerified: true },
};
const catalog = { version: "2.01.00.2", maps: [atlas], roles: {} };
const proof: Registration = {
  uuid,
  version: "1.04.00.1",
  patch: map.patch,
  source: "GRID Starter",
  revision: "af2355877299e99b27e247951415e6fb5a40fc82",
  name: map.name,
  sha256: "1".repeat(64),
  evidence: "fixture",
  floor: "test",
  units: true,
  controls: [
    [0, 0, 0.5, 0.5],
    [10, 0, 0.5, 0.49],
    [200, 0, 0.5, 0.3],
    [0, 200, 0.7, 0.5],
  ],
  holdouts: [[100, 80, 0.58, 0.4]],
  historical: {
    version: "1.02.00.1",
    geometry: geometry(atlas)!,
    sha256: "1".repeat(64),
    evidence: "fixture historical",
  },
};
test("identical catalog geometry may span patches with independent history and landmark evidence", () => {
  expect(referenceFor(map, catalog, [proof]).basis).toBe(proof);
  expect(residuals(atlas, proof)?.inverse).toBeLessThan(1e-6);
  expect(
    geometry({ ...atlas, callouts: atlas.callouts.slice().reverse() }),
  ).toBe(geometry(atlas));
  for (const bad of [
    { mapUrl: "other" },
    { xMultiplier: 0.002 },
    { callouts: atlas.callouts.slice(1) },
    { callouts: [] },
    { yMultiplier: 0.001 },
    { xScalarToAdd: 0.4 },
  ]) {
    expect(
      referenceFor(map, { ...catalog, maps: [{ ...atlas, ...bad }] }, [proof])
        .basis,
    ).toBeUndefined();
  }
  for (const bad of [
    { historical: undefined },
    { units: false },
    { historical: { ...proof.historical!, version: "1.03" } },
    { sha256: "5".repeat(64) },
    { controls: proof.controls.slice(0, 3) },
    { holdouts: [[10, 0, 0.5, 0.49]] },
    { holdouts: [[100, 80, 0.58, 0.401]] },
  ]) {
    expect(
      referenceFor(map, catalog, [{ ...proof, ...bad } as Registration]).basis,
    ).toBeUndefined();
  }
  expect(referenceFor(map, catalog, [proof, proof]).basis).toBeUndefined();
  expect(
    referenceFor({ ...map, revision: "invalid" }, catalog, [proof]).basis,
  ).toBeUndefined();
  expect(
    referenceFor({ ...map, quality: undefined }, catalog, [proof]).basis,
  ).toBeUndefined();
});
test("recorded geometry breaks veto even a numerically matching plane", () => {
  expect(layoutChange("Lotus", "12.04", "13.11.00.1")).toBe("12.05");
  expect(layoutChange("Lotus", "12.05", "13.11.00.1")).toBeUndefined();
  const changed = {
    ...proof,
    name: "Lotus",
    patch: "12.04",
    version: "12.05.00",
    historical: { ...proof.historical!, version: "12.04.00" },
  };
  expect(
    referenceFor(
      { ...map, name: "Lotus", patch: "12.04" },
      {
        ...catalog,
        version: "12.05.00",
        maps: [{ ...atlas, displayName: "Lotus" }],
      },
      [changed],
    ).basis,
  ).toBeUndefined();
});
function candidate(name: string, patch: string) {
  const pin = pins.maps.find((p) => p.name === name)!;
  const [xMultiplier, yMultiplier, xScalarToAdd, yScalarToAdd] = pin.transform;
  const a = {
    displayName: pin.name,
    uuid: pin.uuid,
    mapUrl: pin.mapUrl,
    displayIcon:
      "https://media.valorant-api.com/maps/" + pin.uuid + "/displayicon.png",
    xMultiplier,
    yMultiplier,
    xScalarToAdd,
    yScalarToAdd,
    // Deliberately different callouts. The numerical screen alone must
    // never grant an image, even though these points all project in bounds.
    callouts: [
      [0.3, 0.3],
      [0.7, 0.3],
      [0.7, 0.7],
    ].map(([u, v]) => ({
      location: {
        x: (v - yScalarToAdd) / yMultiplier,
        y: (u - xScalarToAdd) / xMultiplier,
      },
    })),
  };
  const game = deviceMap({ name, patch, quality: { patchVerified: true } });
  return { game, a, data: { version: pins.version, maps: [a], roles: {} } };
}

test("screened 2D references cannot supply calibration or pass with substituted geometry", async () => {
  let count = 0;
  for (const p of pins.maps) {
    for (const patch of p.patches) {
      const { game, data } = candidate(p.name, patch);
      const ref = referenceFor(game, data);
      expect(ref.approximate?.sha256).toBe(p.sha256);
      expect(ref.basis).toBeUndefined();
      expect(ref.state).toBe("Provisional");
      expect(ref.artDigest).toBe(p.sha256);
      expect(await canPlace(ref)).toBe(false);
      count++;
    }
    for (const patch of p.conflicts) {
      const { game, data } = candidate(p.name, patch);
      expect(referenceFor(game, data).reason).toMatch(/orientation/);
      expect(referenceFor(game, data).approximate).toBeUndefined();
    }
  }
  expect(count).toBe(145);
  expect(pins.maps).toHaveLength(13);
});

test("local changes retain screened axes while conflicts keep reference artwork", () => {
  const lotus = candidate("lotus", "11.00");
  const reference = referenceFor(lotus.game, lotus.data);
  expect(reference.changed).toBe("12.05");
  expect(reference.approximate?.closest).toBe(true);
  expect(reference.basis).toBeUndefined();
  const offline = referenceFor(lotus.game);
  expect(offline.artDigest).toBe(reference.artDigest);
  expect(offline.icon).toBe(reference.icon);
  expect(offline.approximate).toBeUndefined();
  expect(offline.basis).toBeUndefined();
  for (const [name, patch] of [
    ["corrode", "12.04"],
    ["abyss", "11.07"],
    ["breeze", "11.00"],
    ["pearl", "11.00"],
  ]) {
    const { game, data } = candidate(name, patch);
    expect(referenceFor(game, data).artDigest).toBeTruthy();
    expect(referenceFor(game, data).basis).toBeUndefined();
  }
  const { game, data, a } = candidate("haven", "12.04");
  const later = { ...data, version: "13.11.00.6022149" };
  expect(referenceFor(game, later).approximate?.estimated).toBe(true);
  expect(referenceFor(game, later).basis).toBeUndefined();
  for (const version of [
    "13.11.00.6022147",
    "13.12.00.6022149",
    "13.11.00.NaN",
  ])
    expect(
      referenceFor(game, { ...data, version }).approximate,
    ).toBeUndefined();
  for (const bad of [
    { patch: "12.00" },
    { patch: "12.04.00" },
    { quality: undefined },
    { source: undefined },
    { source: "Other" },
    { revision: undefined },
    { revision: "old" },
  ])
    expect(referenceFor({ ...game, ...bad }, data).approximate).toBeUndefined();
  for (const bad of [
    { uuid },
    { displayIcon: a.displayIcon + "?x=1" },
    { mapUrl: "other" },
    { callouts: [] },
    { xMultiplier: -a.xMultiplier },
    { yMultiplier: 0 },
    { xScalarToAdd: 0 },
    { yScalarToAdd: NaN },
  ])
    expect(
      referenceFor(game, { ...data, maps: [{ ...a, ...bad }] }).approximate,
    ).toBeUndefined();
  expect(
    referenceFor(game, { ...data, maps: [a, a] }).approximate,
  ).toBeUndefined();
  expect(
    referenceFor(game, { ...data, version: "12.04.00" }).approximate,
  ).toBeUndefined();
  const invalid = {
    ...proof,
    name: game.name,
    patch: "12.04",
    uuid: a.uuid,
    units: false,
  };
  expect(referenceFor(game, data, [invalid]).approximate).toBeUndefined();
  expect(
    referenceFor(game, data, [invalid, invalid]).approximate,
  ).toBeUndefined();
});

test("partial cells stay at their true centers and isolated outside cells never bleed into the field", () => {
  const { game, data } = candidate("haven", "12.03");
  const ref = { ...referenceFor(game, data), atlas };
  const strict = referenceFor(map, catalog, [proof]);
  const group = {
    density: [
      [-550, 0, 0.2, 1],
      [0, 450, 0.2, 0],
      [0, 0, 0.2, 2],
      [100, 100, 0.2, 0],
      [200, -200, 0.15, 0],
      [510, 0, 0.05, 0],
    ],
    landmarks: [],
  };
  const original = structuredClone(group);
  expect(fits(atlas, group, 100)).toBe(false);
  expect(gridCheck(strict, group, 100, true).reason).toMatch(/Verified/);
  expect(gridCheck(ref, group, 100, true)).toEqual({ clipped: 2, omitted: 1 });
  expect(gridCheck(ref, group, 100, false).reason).toMatch(/incomplete/);
  const { boxes } = layout(group, [group], 100, atlas);
  expect(boxes[0].t + boxes[0].h / 2).toBeCloseTo(1000);
  expect(boxes[1].l + boxes[1].w / 2).toBeCloseTo(1000);
  expect(boxes[5].hidden).toBe(true);
  const display = gaussian(boxes, 3);
  expect(display.peak).toBeGreaterThan(0);
  const withoutHidden = gaussian(boxes.slice(0, 5), 3).pixels;
  expect(display.pixels.every((p, i) => p === withoutHidden[i])).toBe(true);
  expect(group).toEqual(original);
  for (const outside of [
    [[510, 0, 0.7, 0]],
    [
      [510, 0, 0.01, 0],
      [0, 520, 0.01, 0],
    ],
    [[NaN, 1, 0.01, 0]],
  ]) {
    expect(
      gridCheck(
        ref,
        { ...group, density: [...group.density.slice(0, 5), ...outside] },
        100,
        true,
      ).reason,
    ).toBeTruthy();
  }
  const markers = {
    ...group,
    landmarks: [[700, 500, "Plant"] as [number, number, string]],
  };
  expect(gridCheck(ref, markers, 100, true, false).reason).toBeUndefined();
  expect(gridCheck(ref, markers, 100, true, true).reason).toMatch(
    /reference points/,
  );
});
test("replay uses complete distinct-location bounds and never upgrades a clipped frame", () => {
  const { game, data } = candidate("haven", "12.03");
  const ref = { ...referenceFor(game, data), atlas };
  const strict = referenceFor(map, catalog, [proof]);
  const core = Array.from({ length: 12 }, (_, i): Point => [i, i]);
  const frame = framing([...core, [501, 0]])!;
  expect(replayCheck(strict, frame.full, frame, core).reason).toMatch(
    /Verified/,
  );
  expect(replayCheck(ref, frame.full, frame, [[501, 0]])).toEqual({
    clipped: 0,
    omitted: 1,
  });
  expect(replayCheck(ref, frame.full, framing(core), core).reason).toBeTruthy();
  expect(replayCheck(ref, frame.full, frame, [[502, 1]]).reason).toBeTruthy();
  expect(replayCheck(ref, null, frame, core).reason).toBeTruthy();
  const bad = framing([...core, [503, 0], [504, 0]])!;
  expect(replayCheck(ref, bad.full, bad, core).reason).toBeTruthy();
});
test("automatic KDE scales with screen size and pooled effective support, preserving raw shares", () => {
  const cell = { l: 450, t: 450, w: 1, h: 1, x: 0, y: 0, kind: 0, s: 1 };
  const sparse = appearance([[cell]]);
  const dense = appearance([
    Array.from({ length: 300 }, () => ({ ...cell, s: 1 / 300 })),
  ]);
  expect(sparse.sigma).toBeGreaterThan(dense.sigma);
  expect(sparse.opacity).toBeGreaterThan(dense.opacity);
  expect(appearance([[cell], [cell]])).toEqual(sparse);
  const a = gaussian([cell], 3, sparse.sigma);
  expect(a.pixels.filter((v) => v > 0).length).toBeGreaterThan(1000);
  expect(a.pixels[0]).toBe(0);
  expect(
    gaussian([{ ...cell, w: 100 }], 3, sparse.sigma).radius,
  ).toBeGreaterThan(a.radius);
  expect(gaussian([], 3, sparse.sigma).peak).toBe(0);
  expect(intensity(0, 1, "Auto", dense.contrast)).toBe(0);
  expect(intensity(0.5, 1, "Auto", dense.contrast)).toBeLessThan(1);
  expect(cell.s).toBe(1);
});

test("local metadata inherits confirmation only within the identical retained selection", () => {
  const d = {
    ready: [{ sid: "match", mapId: "a" }],
    confirmed: true,
    client: {},
    retained: ["match"],
    reports: new Map([["match", [map]]]),
  };
  const local = (options: {}, game = map) =>
    localMap({ ...d, ...options } as any, "match", game, [
      proof.source,
      proof.revision,
    ]).quality?.patchVerified;
  expect(local({})).toBe(true);
  for (const denied of [
    { confirmed: false },
    { client: null },
    { ready: [] },
    { retained: [] },
  ])
    expect(local(denied)).toBe(false);
  expect(local({}, { ...map, patch: "1.01" })).toBe(false);
});
test("images reject arbitrary urls before a request", async () => {
  await expect(portrait("https://invalid.example/icon")).rejects.toThrow();
  await expect(mapArt(atlas.displayIcon + "?other")).rejects.toThrow();
});
test.each([512, 1024])(
  "caches a large valid %i px portrait intact",
  async (size) => {
    const icon = `https://media.valorant-api.com/agents/00000000-0000-0000-0000-${String(size).padStart(12, "0")}/displayicon.png`;
    const bytes = PNG.sync.write(new PNG({ width: size, height: size }), {
      deflateLevel: 0,
    });
    expect(bytes.length).toBeGreaterThan(256 * 1024);
    const read = vi.fn(async () => new Response(new Uint8Array(bytes)));
    vi.stubGlobal("fetch", read);
    try {
      const [first, second] = await Promise.all([
        portrait(icon),
        portrait(icon),
      ]);
      expect(first.type).toBe("image/png");
      expect(Buffer.from(await first.arrayBuffer()).equals(bytes)).toBe(true);
      expect(second.size).toBe(bytes.length);
      expect((await portrait(icon)).size).toBe(bytes.length);
      expect(read).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  },
);
test("portrait retries after upstream throttling and invalid PNGs", async () => {
  const icon = `https://media.valorant-api.com/agents/${uuid}/displayicon.png`;
  const png = (width: number) =>
    new Uint8Array(PNG.sync.write(new PNG({ width, height: 1 })));
  const read = vi
    .fn(async () => new Response(png(1)))
    .mockResolvedValueOnce(new Response(null, { status: 429 }))
    .mockResolvedValueOnce(new Response(png(1).slice(0, 24)))
    .mockResolvedValueOnce(new Response(new Uint8Array(64)))
    .mockResolvedValueOnce(new Response(png(2)));
  vi.stubGlobal("fetch", read);
  try {
    for (let attempt = 1; attempt <= 4; attempt++) {
      await expect(portrait(icon)).rejects.toThrow();
      expect(read).toHaveBeenCalledTimes(attempt);
    }
    await expect(portrait(icon)).resolves.toBeInstanceOf(Blob);
    expect(read).toHaveBeenCalledTimes(5);
  } finally {
    vi.unstubAllGlobals();
  }
});
test("public images and catalog share in-flight reads and retry failures after 20 requests", async () => {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64",
  );
  const fetchAsset = vi.fn(async (url: string) => {
    if (url.endsWith(".png")) return new Response(png);
    const data = url.endsWith("/version")
      ? { version: pins.version }
      : url.endsWith("/maps")
        ? [atlas]
        : [{ displayName: "Jett", role: { displayName: "Duelist" } }];
    return Response.json({ data });
  });
  const limited = async () => new Response(null, { status: 429 });
  vi.stubGlobal("fetch", fetchAsset);
  try {
    const icons = Array.from(
      { length: 22 },
      (_, i) =>
        `https://media.valorant-api.com/agents/00000000-0000-0000-0000-${String(i).padStart(12, "0")}/displayiconsmall.png`,
    );
    for (const icon of icons) {
      const [a, b] = await Promise.all([portrait(icon), portrait(icon)]);
      expect([a.size, b.size]).toEqual([png.length, png.length]);
    }
    fetchAsset.mockImplementationOnce(limited);
    await expect(loadCatalog()).rejects.toThrow();
    const [first, second] = await Promise.all([loadCatalog(), loadCatalog()]);
    expect(second).toBe(first);
    expect(first.maps).toEqual([atlas]);
    expect(first.roles.jett).toBe("Duelist");
    fetchAsset.mockImplementationOnce(limited);
    await expect(mapArt(atlas.displayIcon)).rejects.toThrow();
    const bitmap = { width: 1, height: 1 };
    vi.stubGlobal("createImageBitmap", async () => bitmap);
    await expect(mapArt(atlas.displayIcon)).resolves.toBe(bitmap);
    for (const icon of icons.reverse()) await portrait(icon);
    await mapArt(atlas.displayIcon);
    expect(await loadCatalog()).toBe(first);
    expect(fetchAsset).toHaveBeenCalledTimes(icons.length + 4 + 2);
  } finally {
    vi.unstubAllGlobals();
  }
});
test("framing limits an isolated location without altering source samples or shared scales", () => {
  const points: Point[] = Array.from({ length: 15 }, (_, i) => [
    i * 100,
    i * 100,
  ]);
  const all = [...points, ...Array(100).fill(points[0]), [1e8, 5] as Point];
  const view = framing(all)!;
  expect(view.outside).toBe(1);
  expect(view.fit).toEqual([
    [0, 0],
    [1400, 1400],
  ]);
  expect(view.full[1][0]).toBe(1e8);
  expect(
    framing([
      [0, 0],
      [0, 0],
      [20000, 100],
    ])?.outside,
  ).toBe(0);
  const group = { density: all.map(([x, y]) => [x, y, 0.5, 0]), landmarks: [] };
  const peer = { density: [[200, 200, 0.35, 0]], landmarks: [] };
  const fit = layout(group, [group, peer], 100);
  expect(fit.boxes[2].l).toBe(layout(peer, [group, peer], 100).boxes[0].l);
  expect(fit.boxes.length).toBe(all.length);
  expect(fit.outside).toBe(1);
  expect(layout(group, [group, peer], 100, undefined, true).outside).toBe(0);
  expect(
    frameCamera([
      [-1e308, 0],
      [1e308, 0],
    ]).at([1e308, 0]),
  ).toEqual([0.5, 0]);
  expect(
    frameCamera([
      [0, 0],
      [0, 0],
    ]).at([0, 0]),
  ).toEqual([0, 0]);
});
test("ten overlapping participants retain distinct labels including at corners", () => {
  for (const v of [0, 300, 600]) {
    const points = Array.from({ length: 10 }, (): Point => [v, v]);
    const labels = placeLabels(points, 140, 44);
    expect(labels).toEqual(placeLabels(points, 140, 44));
    labels.forEach(([x, y], i) => {
      expect(x >= 70 && x <= 530 && y >= 22 && y <= 578).toBe(true);
      expect(
        labels
          .slice(0, i)
          .every(([u, w]) => Math.abs(x - u) >= 140 || Math.abs(y - w) >= 44),
      ).toBe(true);
    });
  }
});
function event(n: number, extra: Partial<SequenceFrame> = {}): SequenceFrame {
  return {
    type: "",
    session: 1,
    sequence: n,
    ordinal: 0,
    tickNs: String(n * 1e9),
    paused: false,
    order: "Verified",
    lifeSupport: { a: [2, n] },
    lanes: { a: { position: [[n, 1], 0, "Exact"] } },
    action: {},
    ...extra,
  };
}
test("trails retain distinct exact observations in the prefix only", () => {
  const rows = [event(0), event(1, { lifeSupport: { a: [1, 0] } }), event(2)];
  expect(trail(trailTail(rows), "a", 3, false)).toEqual(
    trail(rows, "a", 3, false),
  );
  expect(trailTail(Array(100).fill(rows[0]))).toHaveLength(40);
  expect(trail(rows, "a", 3, false).map((x) => x.age)).toEqual([1, 2]);
  expect(trail(rows, "a", 1, false).map((x) => x.age)).toEqual([1]);
  expect(trail(rows, "a", 3, true)).toEqual([]);
  expect(trail(rows, "a", 0, false)).toEqual([]);
  expect(roundFrame(rows)?.full).toEqual([
    [0, 1],
    [2, 1],
  ]);
  const conflict = event(1, {
    ordinal: 1,
    lanes: { a: { position: [[5, 5], 0, "Exact"] } },
  });
  expect(trail([rows[0], rows[1], conflict, rows[2]], "a", 5, false)).toEqual(
    [],
  );
});
test("trail and playback cut at invalid boundaries without filling holes", () => {
  const a = event(1);
  for (const extra of [
    { paused: true },
    { break: "reset" },
    { order: "Conflicting" },
    { session: 2 },
    { sequence: 3 },
    { tickNs: "0" },
    { tickNs: "4000000001" },
  ]) {
    const b = event(2, extra);
    expect(change(a, b)?.stop).toBe(true);
    expect(trail([a, b], "a", 10, false)).toEqual([]);
  }
  for (const extra of [
    { lifeBreaks: ["a"] },
    { lifeSupport: {} },
    { lifeSupport: { a: [-1, 0] } },
    { type: "teleport" },
    { lanes: {} },
    { lanes: { a: { position: [[0, 1], 0, "Nearby"] } } },
    { lanes: { a: { position: [[NaN, 0], 0, "Exact"] } } },
  ]) {
    expect(
      trail(
        [event(0), event(1, extra as Partial<SequenceFrame>), event(2)],
        "a",
        5,
        false,
      ),
    ).toEqual([]);
  }
  expect(trail([event(0), event(1, { full: true })], "a", 3, false)).toEqual(
    [],
  );
});
