import { expect, test, vi } from "vitest";
import {
  reviewMask,
  density,
  type Raster,
  type MaskPin,
  type Sample,
} from "./containment";
import { cameraPlane, surface } from "./plane";
import { home } from "./projection";
import {
  deviceMap,
  displayReferences,
  type Registration,
} from "../../heat-plane";
import type { Point } from "../../spatial";

const uuid = "00000000-0000-0000-0000-000000000008";
const atlas = {
  displayName: "Fixture",
  uuid,
  mapUrl: "fixture",
  displayIcon:
    "https://media.valorant-api.com/maps/" + uuid + "/displayicon.png",
  xMultiplier: 0.0625,
  yMultiplier: -0.0625,
  xScalarToAdd: 0.1875,
  yScalarToAdd: 0.8125,
  callouts: [{ location: { x: 1, y: 1 } }],
};
const map = deviceMap({
  name: "Fixture",
  quality: { patchVerified: true },
  patch: "1.01",
});
const proof: Registration = {
  source: "GRID Starter",
  revision: map.revision!,
  uuid,
  name: map.name,
  version: "1.01.00.1",
  patch: map.patch!,
  sha256: "a".repeat(64),
  evidence: "Independent fixture",
  units: true,
  floor: "A",
  controls: [
    [0, 0, 0.1875, 0.8125],
    [8, 0, 0.1875, 0.3125],
    [0, 8, 0.6875, 0.8125],
  ],
  holdouts: [[4, 6, 0.5625, 0.5625]],
};
const data = { maps: [atlas], version: proof.version, roles: {} };
const reference = displayReferences(map, data, [proof]).registered;
const scene = surface(map.name, reference, true, []);
const camera = cameraPlane(scene, home, false, 512);
const sample = (xy: Point): Sample => ({
  xy,
  id: "original",
  floor: "A",
  weight: 7,
  cell: "source",
});
async function fixture(blocked: (x: number, y: number) => boolean) {
  const raster: Raster = {
    origin: [0, 0],
    step: 1,
    rows: Array.from({ length: 11 }, (_, y) =>
      Array.from({ length: 11 }, (_, x) => (blocked(x, y) ? "#" : ".")).join(
        "",
      ),
    ),
  };
  const bytes = new TextEncoder().encode(
    JSON.stringify([raster.origin, 1, raster.rows]),
  );
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  const pin: MaskPin = {
    name: map.name,
    patch: map.patch!,
    revision: map.revision!,
    floor: "A",
    units: "fixture",
    art: proof.sha256,
    digest,
    boundary: "fixture",
    rights: "test only",
    review: "independent",
    until: Date.now() + 100000,
  };
  const mask = await reviewMask(pin, raster, { ...pin });
  expect(mask).toBeDefined();
  return { pin, raster, mask: mask! };
}
test("registered plane, control and holdout vetoes, stable direct fallback", () => {
  expect(scene.metadata.residual).toEqual({ forward: 0, inverse: 0 });
  for (const bad of [
    { units: false },
    { floor: "" },
    { holdouts: [] },
    { holdouts: [[4, 6, 0.55, 0.55]] as Registration["holdouts"] },
  ]) {
    expect(
      displayReferences(map, data, [{ ...proof, ...bad }]).registered.basis,
    ).toBeUndefined();
  }
  const outside = surface(map.name, reference, true, [[17, 5]]);
  expect(outside.atlas).toBeUndefined();
  expect(outside.normalized([17, 5])).toEqual(
    surface(map.name, undefined, false, [[800, 1]]).normalized([17, 5]),
  );
});
test.each([
  [
    "divider",
    (x: number, y: number) => x === 5 && y > 0 && y < 10,
    [4, 5],
    [3, 5],
    [6, 5],
  ],
  [
    "diagonal",
    (x: number, y: number) => (x === 5 && y === 4) || (x === 4 && y === 5),
    [4, 4],
    [3, 4],
    [5, 5],
  ],
  ["corridor", (_: number, y: number) => y !== 5, [4, 5], [5, 5], [5, 6]],
  [
    "hole",
    (x: number, y: number) => x === 5 && y === 5,
    [4, 5],
    [3, 5],
    [5, 5],
  ],
  [
    "island",
    (x: number, y: number) => Math.max(Math.abs(x - 6), Math.abs(y - 5)) === 1,
    [4, 5],
    [3, 5],
    [6, 5],
  ],
  ["edge", () => false, [0, 5], [0, 4], [-1, 5]],
] as const)(
  "%s requires line, connectivity and bounds",
  async (_, blocked, a, b, c) => {
    const { mask } = await fixture(blocked);
    expect(mask.clear([...a], [...b])).toBe(true);
    expect(mask.clear([...a], [...c])).toBe(false);
    for (const kind of ["Death", "Utility", "Standard"] as const) {
      const source = sample([...a]);
      const result = density(
        kind,
        [source, { ...source, floor: "B" }],
        camera,
        "A",
        mask,
      );
      expect(result.eligible).toEqual([source]);
      expect(result.cells.get(b[1] * 11 + b[0])?.mass).toBeGreaterThan(0);
      if (c[0] >= 0) expect(result.cells.has(c[1] * 11 + c[0])).toBe(false);
      expect(
        [...result.cells.values()].reduce((a, b) => a + b.mass, 0),
      ).toBeCloseTo(7, 12);
      expect(result.pick(camera.at([...b])!, 1)).toHaveLength(0);
      expect(result.pick(camera.at([...a])!, 1)[0]).toBe(source);
    }
  },
);
test("bad pins, stale digest, changed rows and unknown floor cannot certify containment", async () => {
  const { pin, raster, mask } = await fixture((x, y) => x === 5 && y !== 0);
  for (const bad of [
    { patch: "2.00" },
    { floor: "B" },
    { review: "" },
    { until: 1 },
    { rights: "" },
    { units: "" },
    { art: "bad" },
    { digest: "bad" },
    { boundary: "bad" },
  ]) {
    expect(await reviewMask({ ...pin, ...bad }, raster, pin)).toBeUndefined();
  }
  for (const malformed of [
    {},
    { ...raster, rows: [null] },
    { ...raster, origin: null },
  ]) {
    expect(await reviewMask(pin, malformed as Raster, pin)).toBeUndefined();
  }
  const unavailable = vi
    .spyOn(crypto.subtle, "digest")
    .mockRejectedValueOnce(new Error("unavailable"));
  try {
    const unverified = await reviewMask(pin, raster, pin);
    expect(unverified).toBeUndefined();
    expect(
      density(
        "Death",
        [sample([4, 5])],
        camera,
        "A",
        unverified,
        3,
        1,
      ).unmasked?.at([6, 5]),
    ).toBeGreaterThan(0);
  } finally {
    unavailable.mockRestore();
  }
  raster.rows[5] = "...........";
  expect(await reviewMask(pin, raster, pin)).toBeUndefined();
  expect(mask.clear([4, 5], [6, 5])).toBe(false);
  const s = sample([4, 5]);
  const unknown = density("Standard", [s], camera, undefined, mask, 3, 1);
  expect(unknown.cells.size).toBe(0);
  expect(unknown.unmasked?.at([6, 5])).toBeGreaterThan(0);
  expect(density("Standard", [s], camera, "B", mask).eligible).toHaveLength(0);
  expect(
    density("Standard", [sample([5, 5])], camera, "A", mask).eligible,
  ).toHaveLength(0);
  expect(density("Standard", [s], camera, "A").label).toBe(
    "Density · walls unverified",
  );
});

test("mask expiry, crossing a wall with a wide pick and independent cameras", async () => {
  const { mask, pin } = await fixture((x, y) => x === 5 && y !== 0);
  const s = sample([4, 5]);
  const result = density("Utility", [s], camera, "A", mask);
  expect(result.pick(camera.at([6, 5])!, 100)).toEqual([]);
  const changed = surface(map.name, { ...reference, rawPatch: "1.00" }, true, [
    s.xy,
  ]);
  expect(
    density("Death", [s], cameraPlane(changed, home, true, 512), "A", mask)
      .cells.size,
  ).toBe(0);
  const clock = vi.spyOn(Date, "now").mockReturnValue(pin.until);
  try {
    expect(result.pick(camera.at(s.xy)!, 1)).toEqual([]);
    const fallback = density("Utility", [s], camera, "A", mask, 3, 1);
    expect(fallback.unmasked?.at([6, 5])).toBeGreaterThan(0);
  } finally {
    clock.mockRestore();
  }
});

test.each(["Standard", "Death", "Utility"] as const)(
  "%s diffuses on art without a qualified mask and keeps only source hits",
  async (kind) => {
    const { mask, pin, raster } = await fixture((x, y) => x === 5 && y !== 0);
    const rejected = await reviewMask(
      { ...pin, digest: "corrupt" },
      raster,
      pin,
    );
    const original = sample([4, 5]);
    const data = [original, { ...original, floor: "B" }, sample([30, 5])];
    const clipped = density(kind, data, camera, "A", mask, 3, 1);
    expect(clipped.unmasked).toBeUndefined();
    expect(clipped.cells.has(5 * 11 + 6)).toBe(false);
    const badPatch = surface(
      map.name,
      { ...reference, rawPatch: "2.00" },
      true,
      [original.xy],
    );
    for (const [view, m] of [
      [camera, rejected],
      [camera, { ...mask!, pin: { ...pin, digest: "corrupt" } }],
      [camera, undefined],
      [cameraPlane(badPatch, { z: 2, x: 0, y: 0 }, true, 320), mask],
    ] as const) {
      const layer = density(kind, data, view, "A", m, 3, 1);
      expect(layer.eligible).toEqual([original]);
      expect(layer.withheld).toBe(2);
      expect(layer.label).toBe("Density · walls unverified");
      expect(layer.cells.size).toBe(0);
      const field = layer.unmasked!;
      expect(field.mass.reduce((a, b) => a + b, 0)).toBeCloseTo(7, 10);
      expect(field.at([6, 5])).toBeGreaterThan(0);
      expect(field.at([6, 5])).toBeLessThan(field.at([5, 5]));
      expect(field.at([8, 5])).toBe(0);
      expect(layer.pick(view.at([6, 5])!, 1)).toEqual([]);
      expect(layer.pick(view.at(original.xy)!, 1)[0]).toBe(original);
    }
    const native = cameraPlane(
      surface(map.name, reference, false, [original.xy]),
      home,
      false,
      320,
    );
    const raw = density(kind, [original], native, "A", mask, 3, 1);
    expect(raw.unmasked).toBeUndefined();
    expect(raw.label).toBe("Raw XY · positions only");
    expect(raw.pick(native.at(original.xy)!, 1)).toEqual([original]);
    expect(
      density(kind, [original], camera, "A", undefined, 0).unmasked,
    ).toBeUndefined();
  },
);
test("unmasked edge normalization, width and truncated Gaussian in native units", () => {
  const s = sample([4, 5]);
  const field = density("Death", [s], camera, "A", undefined, 3, 1).unmasked!;
  // Independent 16-unit square, 20 pixels per unit. Pixel centers at .025 offsets.
  const x = field.at([4, 5]),
    y = field.at([5, 5]);
  // Source X increases toward lower row indices, Y toward higher columns.
  expect(y / x).toBeCloseTo(Math.exp(-0.5 * (0.975 ** 2 - 0.025 ** 2)), 10);
  expect(field.at([4, 6]) / x).toBeCloseTo(
    Math.exp(-0.5 * (1.025 ** 2 - 0.025 ** 2)),
    10,
  );
  expect(
    density("Death", [s], camera, "A", undefined, 3, 0.5).unmasked!.at([6, 5]),
  ).toBe(0);
  const edge = density(
    "Standard",
    [sample([-3, 5]), s],
    camera,
    "A",
    undefined,
    3,
    1,
  );
  expect(edge.unmasked!.mass.reduce((a, b) => a + b, 0)).toBeCloseTo(14, 10);
});
