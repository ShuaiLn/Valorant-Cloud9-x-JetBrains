import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { useState } from "react";
import { game, info } from "./sparkProjection";
import { reviewMask } from "../src/echocore/spatial/containment";
import { spatialState, type State } from "../src/echocore/spatial/analysis";
import { DensityLayer } from "../src/echocore/intelligence/CastDensity";
import { projected } from "./utilityGraph";
import "../src/echocore/intelligence/utility.css";
import { Field } from "../src/echocore/spatial/Field";
import { Movement } from "../src/echocore/spatial/Movement";
import { surface } from "../src/echocore/spatial/plane";
import { displayReferences, deviceMap, type Catalog } from "../src/heat-plane";
import type { Point } from "../src/spatial";
import "../src/echocore/design-system/tokens.css";
import "../src/echocore/replay/workspace.css";
import "../src/echocore/spatial/spatial.css";

const html = document.createElement("canvas");
html.width = html.height = 512;
const ctx = html.getContext("2d")!;
ctx.fillStyle = "#182536";
ctx.fillRect(0, 0, 512, 512);
ctx.fillStyle = "#31475d";
ctx.fillRect(40, 40, 420, 150);
ctx.fillRect(160, 230, 290, 240);
const root = createRoot(document.querySelector("#root")!);
const participants = Array.from({ length: 10 }, (_, i) => ({
  id: "p" + i,
  name: [
    "Ari",
    "Bea",
    "Chloe",
    "Dan",
    "Eve",
    "Finn",
    "Gwen",
    "Hari",
    "Ivy",
    "Jay",
  ][i],
  teamId: i < 5 ? "A" : "B",
  team: i < 5 ? "Aurora" : "Beacon",
  agent: i % 2 ? "Sage" : "Jett",
}));
function make(coords: Point[], motion: boolean, empty = false) {
  const start = BigInt("1798430000000000000");
  const times = motion
    ? [0, 15, 30, 65, 68, 71.001, 75]
    : [0, 1, 1.25, 1.5, 2, 3];
  return times.map((time, index) => {
    const samples: Record<string, any> = {},
      lifeSupport: Record<string, any> = {};
    const death = !motion && index === 4;
    for (const [j, p] of participants.entries()) {
      const team = j < 5 ? 0 : 1;
      const count = motion
        ? [0, team ? 0 : 1, team ? 1 : 2, 3, 3, 3, 0][index]
        : index === 0 || index === 5
          ? 0
          : 1;
      const valid = !empty && j % 5 < count;
      const xy = motion ? coords[(j % 5) % 3] : coords[0];
      const alive = !(death && j === 0);
      samples[p.id] = {
        side: [team ? "defender" : "attacker", 0, "Exact"],
        alive: [alive, 0, "Exact"],
        ...(valid && { position: [xy, 0, "Exact"] }),
      };
      lifeSupport[p.id] = [alive ? 2 : -1, index];
    }
    return {
      index,
      tickNs: String(start + BigInt(Math.round(time * 1e9))),
      time: new Date(Number(start / 1000000n) + time * 1000).toISOString(),
      samples,
      lifeSupport,
      type: !index
        ? "round-ended-freezetime"
        : index === times.length - 1
          ? "team-won-round"
          : death
            ? "player-killed-player"
            : "position",
      role: death ? "Elimination" : undefined,
      action: death ? { target: "p0", actor: "p5" } : {},
      order: "Verified",
      paused: false,
      session: "1",
      sequence: index,
      ordinal: 0,
      eventId: "e" + index,
    };
  });
}
const barriers = [
  (x: number, y: number) => x === 5 && y > 0 && y < 10,
  (x: number, y: number) => x === 5 && y === 5,
  (x: number, y: number) => Math.max(Math.abs(x - 6), Math.abs(y - 5)) === 1,
  (x: number, y: number) => (x === 5 && y === 4) || (x === 4 && y === 5),
  (_: number, y: number) => y !== 5,
  () => false,
];
async function qualify(test: (typeof barriers)[number]) {
  const rows = Array.from({ length: 11 }, (_, y) =>
    Array.from({ length: 11 }, (_, x) => (test(x, y) ? "#" : ".")).join(""),
  );
  const data = new TextEncoder().encode(JSON.stringify([[0, 0], 1, rows]));
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", data)),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  const pin = {
    name: game.name,
    patch: game.patch!,
    revision: game.revision!,
    art: "a".repeat(64),
    floor: "A",
    units: "fixture",
    review: "synthetic",
    boundary: "fixture",
    rights: "test",
    digest,
    until: Date.now() + 600000,
  };
  return reviewMask(pin, { origin: [0, 0], step: 1, rows }, { ...pin });
}
const masks = Promise.all(barriers.map(qualify));
let id = 0;
function show(
  mode: string,
  coords: Point[],
  map = game,
  ref = info,
  mask?: unknown,
  status = "ready",
  all = false,
) {
  const movement = mode === "Formation" || mode === "Routes";
  const ticks = make(coords, movement, status === "empty");
  const page = {
    mapId: "map",
    matchId: "sid",
    roundId: 1,
    participants,
    bounds: null,
    total: ticks.length,
  };
  const reference = {
    info: ref,
    layer: {
      aligned: status === "ready",
      art: status === "ready" ? html : undefined,
      pending: status === "pending",
      error: status === "failed" ? "Artwork failed" : undefined,
    },
  };
  const utility = mode === "Utility" ? projected(1) : undefined;
  if (utility)
    utility.rounds[0].casts.forEach(
      (c, i) => (c.event!.xy = status === "empty" ? undefined : coords[i]),
    );
  function Entry() {
    const [state, save] = useState<State>({
      ...spatialState,
      formation: mode === "Formation",
      pids: all ? participants.map((p) => p.id) : [],
      team: all ? "" : undefined,
      filter: {
        ...spatialState.filter,
        metric: mode === "Death" ? "deaths" : "exposure",
      },
    });
    const props = {
      page,
      ticks,
      map,
      reference,
      state,
      set: (v: Partial<State>) => save((prev) => ({ ...prev, ...v })),
      rounds: [1],
      jump: () => (document.body.dataset.jump = "true"),
      mask,
    };
    return (
      <div className="ec">
        <div className="ec-replay">
          {utility ? (
            <DensityLayer
              a={utility}
              map={map}
              mask={mask as Parameters<typeof DensityLayer>[0]["mask"]}
              reference={
                reference as unknown as Parameters<
                  typeof DensityLayer
                >[0]["reference"]
              }
            />
          ) : movement ? (
            <Movement
              {...(props as unknown as Parameters<typeof Movement>[0])}
            />
          ) : (
            <Field {...(props as unknown as Parameters<typeof Field>[0])} />
          )}
        </div>
      </div>
    );
  }
  flushSync(() => root.render(<Entry key={++id} />));
}

const audit = () => {
  const el = document.querySelector<HTMLCanvasElement>(".sp-plot>canvas")!;
  const scene = document.querySelector<HTMLElement>(".sp-scene")!;
  if (!el || !scene) throw Error("missing consumer");
  return {
    mode: scene.dataset.mode,
    projection: scene.dataset.projection,
    marks: Number(el.ariaLabel!.match(/(\d+) supported samples/)![1]),
    overflow: document.documentElement.scrollWidth - innerWidth,
    visible: el.dataset.visible,
    mask: scene.querySelector(".sp-legend strong")?.textContent,
    fallback: scene.querySelector(":scope>small")?.textContent,
  };
};
Object.assign(window, {
  scene: async (mode: string, b = -1, status = "ready") => {
    const barrier = b < 0 ? -b - 1 : b;
    const a: Point = barrier === 3 ? [4, 4] : barrier === 5 ? [0, 5] : [4, 5];
    const motion = mode === "Formation" || mode === "Routes";
    show(
      mode,
      motion
        ? [
            [0, 0],
            [3, 4],
            [6, 2],
          ]
        : [a, a, a],
      game,
      info,
      (await masks)[b],
      status,
    );
    return audit();
  },
  inventory: (catalog: Catalog, keys: string[][], utility = false) => {
    const counts = [];
    for (const [name, patch, level] of keys) {
      const map = deviceMap({ name, patch, quality: { patchVerified: true } });
      const ref = displayReferences(map, catalog).catalog;
      const aligned = level !== "Raw XY";
      const plane = surface(name, ref, aligned, []);
      const coords = (
        [
          [0.42, 0.44],
          [0.55, 0.52],
          [0.48, 0.57],
        ] as Point[]
      ).map((p) => plane.source(p));
      for (const mode of utility
        ? ["Utility"]
        : ["Routes", "Formation", "Standard", "Death"]) {
        show(
          mode,
          coords,
          map,
          ref,
          undefined,
          aligned ? "ready" : "failed",
          true,
        );
        const a = audit();
        if (a.marks <= 0 || a.projection !== level || a.mode !== mode)
          throw Error(JSON.stringify({ name, patch, level, a }));
        counts.push([name, patch, coords, plane.metadata, a]);
      }
    }
    return counts;
  },
});
