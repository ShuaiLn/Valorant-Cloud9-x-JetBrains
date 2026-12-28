// Private browser assertions only. Caller supplies the authorized inventory
// and the public catalog. Synthetic anchors never enter a source record.
import {
  canPlace,
  deviceMap,
  displayReferences,
  type Catalog,
  type Registration,
} from "../src/heat-plane";
import pins from "../src/overlay-catalog.json";
import { surface, cameraPlane } from "../src/echocore/spatial/plane";
import { home } from "../src/echocore/spatial/projection";
import {
  paintEvidence,
  binding,
  releaseEvidence,
} from "../src/echocore/spatial/render";
import {
  density,
  reviewMask,
  type MaskPin,
  type Sample,
} from "../src/echocore/spatial/containment";
import type { Point } from "../src/spatial";

const check = (ok: unknown, message: string) => {
  if (!ok) throw Error(message);
};
const families = ["Standard", "Death", "Utility"] as const;
const probes = ["Fit", "pan", "zoom", "fullscreen", "resize", "tilt"] as const;
export async function wallLevels(
  canvas: HTMLCanvasElement,
  data: Catalog,
  keys?: string[][],
) {
  const rows = [];
  const size = (canvas.width = canvas.height = 320);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  for (const [name, patch, confidence] of keys ?? [
    ["abyss", "12.04", "Approximate"],
    ["lotus", "11.00", "Approximate · historical"],
    ["corrode", "12.04", "Estimated"],
    ["sunset", "13.04", "Raw XY"],
  ]) {
    const game = deviceMap({ name, patch, quality: { patchVerified: true } });
    const ref = displayReferences(game, data).catalog;
    const scene = surface(name, ref, await canPlace(ref), []);
    check(
      scene.metadata.confidence === confidence,
      "confidence " + name + " " + scene.metadata.confidence,
    );
    const source = {
      id: name,
      xy: scene.source([0.5, 0.5]),
      weight: 1,
      cell: "original",
    };
    for (const raised of [false, true])
      for (const mode of families) {
        const camera = cameraPlane(scene, home, raised, size);
        const layer = paintEvidence(ctx, camera, { mode, samples: [source] });
        const p = camera.at(source.xy)!;
        const pixels = ctx.getImageData(0, 0, size, size).data;
        let painted = 0;
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) painted++;
        check(
          pixels[(Math.floor(p[1]) * size + Math.floor(p[0])) * 4 + 3] > 0 &&
            layer.pick(p, 1)[0] === source,
          "original",
        );
        check(!layer.pick([p[0] + 3, p[1]], 1).length, "invented support");
        check(
          confidence === "Raw XY"
            ? painted === 1 && layer.label === "Raw XY · positions only"
            : painted > 1 && layer.label === "Density · walls unverified",
          "fallback " + name,
        );
        rows.push({
          name,
          patch,
          confidence,
          mode,
          raised,
          painted,
          label: layer.label,
        });
      }
  }
  return rows;
}
export async function inventory(
  canvas: HTMLCanvasElement,
  data: Catalog,
  pairs: Record<string, string[]>,
  real: { date: string; name: string; patch: string; points: Point[] }[],
) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const results = [],
    actual = [];
  let max = 0,
    inverse = 0;
  const stamp = (x: number, y: number) =>
    ctx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data[3];
  const verified = async (name: string, patch: string, catalog: Catalog) => {
    const game = deviceMap({ name, patch, quality: { patchVerified: true } });
    const { catalog: ref } = displayReferences(game, catalog);
    return surface(name, ref, await canPlace(ref), []);
  };
  for (const pin of pins.maps) {
    const [sx, sy, dx, dy] = pin.transform;
    const geometry = ([u, v]: Point): Point => [(v - dy) / sy, (u - dx) / sx];
    const anchors: Point[] = [
      [0.42, 0.44],
      [0.55, 0.52],
      [0.48, 0.57],
    ].map((p) => geometry(p as Point));
    for (const patch of pairs[pin.name]) {
      const game = deviceMap({
        name: pin.name,
        patch,
        quality: { patchVerified: true },
      });
      const ref = displayReferences(game, data).catalog;
      const aligned = await canPlace(ref);
      const scene = surface(pin.name, ref, aligned, anchors);
      const expected = pin.patches.some((v) => v === patch)
        ? "Approximate"
        : pin.name === "lotus" && patch === "11.00"
          ? "Approximate · historical"
          : pin.name === "corrode" && ["12.02", "12.04"].includes(patch)
            ? "Estimated"
            : "Raw XY";
      check(
        scene.metadata.confidence === expected,
        pin.name + " " + patch + " level",
      );
      const next = await verified(pin.name, patch, {
        ...data,
        version: "13.11.00.6022149",
      });
      check(
        next.metadata.confidence ===
          (expected === "Raw XY" ? "Raw XY" : "Estimated"),
        "next build",
      );
      check(
        !(await verified(pin.name, patch, { ...data, version: "13.12.00.1" }))
          .atlas,
        "wrong build",
      );
      check(
        !surface(pin.name, ref, false, anchors).atlas &&
          !displayReferences(game).catalog.atlas,
        "missing art",
      );
      const replay = await verified(pin.name, patch, data);
      check(scene.signature === replay.signature, "pin restore");
      const rows = [];
      for (const raised of [false, true]) {
        for (const op of probes) {
          const size = op === "resize" ? 131 : op === "fullscreen" ? 337 : 199;
          canvas.width = canvas.height = size;
          const v =
            op === "pan"
              ? { z: 2, x: 50, y: 56 }
              : op === "zoom"
                ? { z: 2, x: 0, y: 0 }
                : home;
          const camera = cameraPlane(scene, v, raised, size);
          const loc = anchors.map((p) => {
            const xy = camera.at(p)!;
            const q = camera.pick(xy)!;
            const a = (8 * Math.PI) / 180,
              k = 0.94 / (Math.cos(a) + Math.sin(a));
            const u = scene.atlas
              ? p[1] * sx + dx
              : 0.5 + (p[0] - (0.5 - dy) / sy) / (1.1 / Math.min(sx, -sy));
            const t = scene.atlas
              ? p[0] * sy + dy
              : 0.5 - (p[1] - (0.5 - dx) / sx) / (1.1 / Math.min(sx, -sy));
            const x = raised
              ? k * ((u - 0.5) * Math.cos(a) - (t - 0.5) * Math.sin(a))
              : u - 0.5;
            const y = raised
              ? k *
                  Math.cos((34 * Math.PI) / 180) *
                  ((u - 0.5) * Math.sin(a) + (t - 0.5) * Math.cos(a)) -
                0.027
              : t - 0.5;
            const err = Math.hypot(
              xy[0] - size * (0.5 + v.x / 1000 + v.z * x),
              xy[1] - size * (0.5 + v.y / 1000 + v.z * y),
            );
            max = Math.max(max, err);
            inverse = Math.max(
              inverse,
              Math.hypot(p[0] - q[0], p[1] - q[1]) *
                Math.max(sx, -sy) *
                size *
                v.z,
            );
            check(err <= 1 && inverse <= 1, "camera error");
            return xy;
          });
          if (op !== "Fit" && op !== "zoom") continue;
          const samples = anchors.map((xy, i) => ({
            id: String(i),
            xy,
            tick: "1",
            weight: i + 1,
            cell: "s" + i,
          }));
          const modes = [];
          let previous: ReturnType<typeof paintEvidence> | undefined;
          for (const mode of ["Formation", "Routes", ...families] as const) {
            const layer = paintEvidence(
              ctx,
              camera,
              mode === "Routes"
                ? {
                    mode,
                    endpoints: samples,
                    links: [[samples[0], samples[1]]],
                  }
                : mode === "Formation"
                  ? {
                      mode,
                      tick: "1",
                      positions: [...samples, { ...samples[0], tick: "2" }],
                    }
                  : { mode, samples },
            );
            check(
              layer.visible === 3 &&
                layer.eligible === 3 &&
                loc.every(
                  (p, i) =>
                    stamp(...p) > 0 && layer.pick(p, 1)[0]?.id === String(i),
                ),
              "visible " + mode,
            );
            if (mode === "Routes")
              check(
                stamp(
                  (loc[0][0] + loc[1][0]) / 2,
                  (loc[0][1] + loc[1][1]) / 2,
                ) > 0,
                "route link",
              );
            else if (mode !== "Formation")
              check(
                scene.atlas
                  ? layer.label === "Density · walls unverified" &&
                      stamp(loc[0][0] + 2, loc[0][1]) > 0
                  : layer.label === "Raw XY · positions only" &&
                      stamp(loc[0][0] + 2, loc[0][1]) === 0,
                "diffusion follows the artwork plane",
              );
            check(
              !previous || previous.pick(loc[0], 1).length === 0,
              "stale layer pick",
            );
            previous = layer;
            modes.push([mode, layer.visible, layer.eligible, layer.label]);
          }
          releaseEvidence(ctx);
          check(
            previous?.pick(loc[0], 1).length === 0 && !stamp(...loc[0]),
            "released surface",
          );
          rows.push({ raised, op, v, size, loc, modes });
        }
      }
      results.push({
        pin: {
          ...scene.metadata,
          floor: scene.metadata.floor ?? "unknown",
          mask: "none",
        },
        variants: {
          missing: "Raw XY",
          wrong: "Raw XY",
          restored: replay.metadata.confidence,
        },
        renderers: ["2D", "2.5D"],
        anchors,
        rows,
        nearby: next.metadata.confidence,
        asset: pin.sha256,
      });
    }
  }
  for (const { date, name, patch, points } of real) {
    const scene = await verified(name, patch, data);
    const pin = pins.maps.find((t) => t.name === name)!;
    const [a, b, c, d] = pin.transform;
    const camera = cameraPlane(scene, home, false, canvas.width);
    const positions = points.map((xy, i) => ({ xy, id: String(i), tick: "1" }));
    const result = paintEvidence(ctx, camera, {
      mode: "Formation",
      tick: "1",
      positions,
    });
    check(result.visible === points.length, "original points");
    for (const xy of points) {
      const [x, y] = camera.at(xy)!;
      if (scene.atlas)
        check(
          Math.hypot(
            x - (a * xy[1] + c) * canvas.width,
            y - (b * xy[0] + d) * canvas.width,
          ) <= 1,
          "source",
        );
      check(stamp(x, y) > 0, "source pixels");
    }
    actual.push({
      date,
      count: points.length,
      confidence: scene.metadata.confidence,
    });
  }
  return { max, inverse, results, actual };
}

export const uuid = "00000000-0000-0000-0000-000000000008";
export const atlas = {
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
export const game = deviceMap({
  name: "Fixture",
  quality: { patchVerified: true },
  patch: "1.01",
});
const proof: Registration = {
  source: "GRID Starter",
  revision: game.revision!,
  uuid,
  name: game.name,
  version: "1.01.00.1",
  patch: game.patch!,
  sha256: "a".repeat(64),
  evidence: "Fixture holdout",
  units: true,
  floor: "A",
  controls: [
    [0, 0, 0.1875, 0.8125],
    [8, 0, 0.1875, 0.3125],
    [0, 8, 0.6875, 0.8125],
  ],
  holdouts: [[4, 6, 0.5625, 0.5625]],
};
export const info = displayReferences(
  game,
  { maps: [atlas], version: proof.version, roles: {} },
  [proof],
).registered;
const plane = surface(game.name, info, true, []);
const dividers = [
  (x: number, y: number) => x === 5 && y > 0 && y < 10,
  (x: number, y: number) => (x === 5 && y === 4) || (x === 4 && y === 5),
  (_: number, y: number) => y !== 5,
  (x: number, y: number) => x === 5 && y === 5,
  (x: number, y: number) => Math.max(Math.abs(x - 6), Math.abs(y - 5)) === 1,
  () => false,
];
export async function walls(
  canvas: HTMLCanvasElement,
  preview?: "masked" | "unmasked",
) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const n = (canvas.width = canvas.height = 192);
  const results = [];
  for (const [i, test] of dividers.entries()) {
    const rows = Array.from({ length: 11 }, (_, y) =>
      Array.from({ length: 11 }, (_, x) => (test(x, y) ? "#" : ".")).join(""),
    );
    const bytes = new TextEncoder().encode(JSON.stringify([[0, 0], 1, rows]));
    const digest = Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      (v) => v.toString(16).padStart(2, "0"),
    ).join("");
    const pin: MaskPin = {
      name: game.name,
      patch: game.patch!,
      revision: game.revision!,
      floor: "A",
      units: "fixture",
      art: proof.sha256,
      digest,
      boundary: "fixture",
      rights: "test only",
      review: "synthetic",
      until: Date.now() + 100000,
    };
    const mask = await reviewMask(
      pin,
      { origin: [0, 0], step: 1, rows },
      { ...pin },
    );
    check(mask, "mask");
    const from: Point = i === 1 ? [4, 4] : i === 5 ? [0, 5] : [4, 5];
    const good: Point =
      i === 1 ? [3, 4] : i === 2 ? [5, 5] : i === 5 ? [0, 4] : [3, 5];
    const bad: Point =
      i === 1
        ? [5, 5]
        : i === 2
          ? [5, 6]
          : i === 3
            ? [5, 5]
            : i === 5
              ? [-1, 5]
              : [6, 5];
    for (const raised of [false, true])
      for (const v of [home, { z: 2, x: 0, y: 0 }]) {
        const camera = cameraPlane(plane, v, raised, n);
        let previous = "";
        for (const [k, mode] of families.entries()) {
          const sample: Sample = {
            id: mode,
            xy: from,
            weight: k + 1,
            cell: "raw",
            floor: "A",
          };
          const cameraKey = binding("fixture", mode, camera, mask);
          check(previous !== cameraKey, "key");
          previous = cameraKey;
          const input = {
            mode,
            mask: preview === "unmasked" ? undefined : mask,
            cellWidth: 1,
            floor: "A",
            samples: [sample, { ...sample, floor: "B" }],
          };
          const layer = paintEvidence(ctx, camera, input);
          if (preview && i === 0 && !raised && v.z === 1) {
            ctx.globalCompositeOperation = "destination-over";
            ctx.fillStyle = "#10141c";
            for (let j = 1; j < 10; j++) {
              const [x, y] = camera.at([5, j])!;
              ctx.fillRect(x - 6, y - 6, 12, 12);
            }
            ctx.globalCompositeOperation = "source-over";
            return layer.label;
          }
          const pixels = ctx.getImageData(0, 0, n, n).data;
          let painted = 0,
            leaks = 0;
          for (let y = 0; y < n; y++)
            for (let x = 0; x < n; x++) {
              if (!pixels[(y * n + x) * 4 + 3]) continue;
              const p = camera.pick([x + 0.5, y + 0.5])!;
              painted++;
              const a = Math.round(p[0]),
                b = Math.round(p[1]);
              if (
                a < 0 ||
                b < 0 ||
                a > 10 ||
                b > 10 ||
                test(a, b) ||
                (i === 0 && a > 5) ||
                (i === 1 && a >= 5 && b >= 5) ||
                (i === 4 && a === 6 && b === 5)
              )
                leaks++;
            }
          const alpha = (p: Point) => {
            const [x, y] = camera.at(p)!.map(Math.floor);
            return x >= 0 && y >= 0 && x < n && y < n
              ? pixels[4 * (n * y + x) + 3]
              : undefined;
          };
          const total = [
            ...density(mode, input.samples, camera, "A", mask).cells.values(),
          ].reduce((n, c) => n + c.mass, 0);
          check(
            Math.abs(total - sample.weight) < 1e-12 &&
              layer.eligible === 1 &&
              leaks === 0 &&
              painted > 0,
            "wall " + i + " " + leaks,
          );
          if (alpha(good) != null) check(alpha(good)! > 0, "positive " + i);
          if (alpha(bad) != null) check(alpha(bad) === 0, "negative " + i);
          check(
            layer.pick(camera.at(good)!, 1).length === 0,
            "unsupported hit",
          );
          if (alpha(from) != null)
            check(layer.pick(camera.at(from)!, 1)[0] === sample, "raw hit");
          const fallback: number[] = [];
          results.push({
            fallback,
            mode,
            i,
            digest,
            from,
            good,
            bad,
            raised,
            v,
            painted,
            leaks,
            total,
            expected: sample.weight,
          });
          for (const change of [
            { mask: undefined },
            { floor: "B" },
            { floor: undefined },
          ]) {
            const next = paintEvidence(ctx, camera, { ...input, ...change });
            check(next.label.includes("walls unverified"), "wrong floor");
            check(
              !layer.pick(camera.at(from)!, 1).length,
              "mask change retained a stale hit",
            );
            const pixels = ctx.getImageData(0, 0, n, n).data;
            let count = 0;
            for (let j = 3; j < pixels.length; j += 4) if (pixels[j]) count++;
            fallback.push(count);
            check(
              next.label === "Density · walls unverified" &&
                next.eligible ===
                  (change.floor === undefined && "floor" in change ? 2 : 1),
              "unmasked eligibility",
            );
            if (alpha(from) != null) check(count > 1, "missing diffusion");
            if (alpha(bad) != null) {
              const [x, y] = camera.at(bad)!.map(Math.floor);
              check(
                pixels[(y * n + x) * 4 + 3] > 0,
                "ordinary kernel did not cross fixture barrier",
              );
              check(
                next.pick(camera.at(bad)!, 1).length === 0,
                "shading became evidence",
              );
            }
          }
          const restored = paintEvidence(ctx, camera, input);
          check(
            restored.label === "Clipped density" &&
              ctx
                .getImageData(0, 0, n, n)
                .data.every((c, k) => c === pixels[k]),
            "restored mask pixels",
          );
        }
      }
  }
  return results;
}

// CAP-02 preparation only. The next gate supplies the genuine consumer runs
// and M/Q measurements. Keep ticks as strings across the Worker boundary.
export const cap02 = Object.freeze({
  version: "G8A.2",
  maps: ["abyss", "corrode", "pearl", "sunset"],
  rosters: [1, 2, 5, 10],
  layers: families,
  masks: [
    "divider",
    "diagonal",
    "corridor",
    "hole",
    "island",
    "edge",
    "absent",
    "ordinary diffusion",
    "invalid digest",
    "mask restored",
    "wrong floor",
  ],
  cameras: probes,
  frames: [
    { tick: "1000000000000000000", members: [0, 1, 5, 6] },
    { tick: "1000000000100000000", members: [0] },
    { tick: "1000000000200000000", members: [2, 3, 7, 8, 9] },
  ],
  snap: [
    { request: "1000000000100000000", expected: "1000000000000000000" },
    { request: "1000000000100000001", expected: "1000000000200000000" },
  ],
  ranges: [
    [0, 2],
    [1, 2],
    [0, 0],
  ],
  order: ["Formation", "Routes", "Standard", "Death", "Formation"],
});
