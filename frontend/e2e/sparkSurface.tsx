import { createRoot } from "react-dom/client";
import { useState } from "react";
import { ReplayBoard, initialCamera } from "../src/echocore/replay/Board";
import { info, inventory, walls, wallLevels, game } from "./sparkProjection";
import { deviceMap, canPlace, displayReferences } from "../src/heat-plane";
import { History, Match } from "../src/echocore/replay/Marks";
import "../src/echocore/design-system/tokens.css";
import "../src/echocore/replay/workspace.css";
import "../src/echocore/selection/selection.css";
import "../src/echocore/spatial/spatial.css";
import type { Catalog } from "../src/heat-plane";

const canvas = document.createElement("canvas");
const art = document.createElement("canvas");
art.width = art.height = 512;
const c = art.getContext("2d")!;
c.fillStyle = "#28394a";
c.fillRect(0, 0, 512, 512);
c.fillStyle = "#425a71";
c.fillRect(60, 64, 390, 122);
c.fillRect(220, 285, 170, 157);
const people = Array.from({ length: 10 }, (_, i) => ({
  id: "p" + i,
  name: [
    "Ari",
    "Alix",
    "Leo",
    "Jay",
    "Max",
    "Sam",
    "Anna",
    "Ali",
    "Ben",
    "Olivia",
  ][i],
  agent: [
    "Jett",
    "Jett",
    "Fade",
    "Raze",
    "Sage",
    "Breach",
    "Skye",
    "Viper",
    "Omen",
    "Cypher",
  ][i],
  team: i < 5 ? "North" : "East",
  teamId: i < 5 ? "1" : "2",
}));
const frame = (i: number) => ({
  tickNs: String(1000000000 + i * 10000000),
  sequence: i,
  ordinal: 0,
  session: 1,
  type: "move",
  order: "Exact",
  paused: false,
  action: {},
  lanes: Object.fromEntries(
    people.map((p, n) => [
      p.id,
      {
        health: [90 - n, 0, "Exact"],
        position:
          n === 3 && i === 45
            ? undefined
            : [[5 + (50 - i) / 100, 5], 0, "Exact"],
      },
    ]),
  ),
  lifeSupport: Object.fromEntries(
    people.map((p, n) => [
      p.id,
      [n === 8 ? -1 : n === 9 ? 0 : n === 2 ? 1 : 2],
    ]),
  ),
});
const history = Array.from({ length: 51 }, (_, i) => frame(i));
const until = Date.now() + 120000;
function Board({ catalog, logo }: { catalog: Catalog; logo: string }) {
  const [camera, set] = useState({ ...initialCamera, names: false }),
    [selected, select] = useState("");
  const [choice, choose] = useState("Verified");
  const [aligned, approve] = useState(true);
  const [ref, useRef] = useState(info);
  const target =
    ref.atlas?.displayName === "Fixture"
      ? game
      : deviceMap({
          name: ref.atlas!.displayName.toLowerCase(),
          patch: ref.patch,
          quality: { patchVerified: true },
        });
  const data = { ...catalog, portraits: { jett: catalog.portraits?.jett } };
  const selection = {
    device: {
      list: { series: [{ id: "fixture", date: "2024-04-03" }] },
      options: [
        {
          name: "North",
          id: "device:1",
          brandingRevision: "test",
          source: "GRID Starter · on device",
          image: {
            authorized: true,
            path: "/brand/north.png",
            sha256: logo,
            variant: "fixture",
            width: 32,
            height: 32,
            validFrom: "2024-01-01",
            validThrough: "2024-12-31",
            until,
          },
        },
        {
          name: "East",
          id: "device:2",
          brandingRevision: "current",
          source: "GRID Starter · on device",
          image: {
            authorized: true,
            path: "/brand/current.png",
            sha256: logo,
            variant: "fixture",
            width: 32,
            height: 32,
            validFrom: "2025-01-01",
            until,
          },
        },
      ],
    },
  };
  async function change(level: string) {
    const key = (
      {
        Approximate: ["abyss", "12.04"],
        Historical: ["lotus", "11.00"],
        Estimated: ["corrode", "12.04"],
        Raw: ["sunset", "13.04"],
      } as Record<string, string[]>
    )[level];
    const next = key
      ? displayReferences(
          deviceMap({
            name: key[0],
            patch: key[1],
            quality: { patchVerified: true },
          }),
          catalog,
        ).catalog
      : info;
    approve(!["Failed", "Pending"].includes(level) && (await canPlace(next)));
    useRef(next);
    choose(level);
  }
  return (
    <div className="ec">
      <nav>
        {[
          "Verified",
          "Approximate",
          "Historical",
          "Estimated",
          "Raw",
          "Failed",
          "Pending",
          "Empty",
        ].map((v) => (
          <button key={v} onClick={() => change(v)}>
            {v}
          </button>
        ))}
      </nav>
      <div className="ec-replay">
        <div className="ec-plane">
          <History.Provider value={selection as never}>
            <Match.Provider
              value={{ device: true, sid: "fixture", map: "fixture" }}
            >
              <ReplayBoard
                camera={camera}
                update={set}
                map={target}
                selected={selected}
                select={select}
                participants={choice === "Empty" ? [] : people}
                row={history[50] as never}
                frame={undefined}
                history={history as never}
                reference={
                  {
                    info: ref,
                    data,
                    layer: {
                      pending: choice === "Pending",
                      art:
                        choice === "Failed" || choice === "Pending"
                          ? undefined
                          : art,
                      aligned,
                    },
                  } as never
                }
              />
            </Match.Provider>
          </History.Provider>
        </div>
      </div>
    </div>
  );
}
Object.assign(window, {
  inventory: (data: Catalog, pairs: never, real: never) =>
    inventory(canvas, data, pairs, real),
  wallLevels: (data: Catalog, keys?: string[][]) =>
    wallLevels(canvas, data, keys),
  walls: () => walls(canvas),
  run: (catalog: Catalog, logo: string) =>
    createRoot(document.querySelector("#root")!).render(
      <Board catalog={catalog} logo={logo} />,
    ),
  showWall: async (preview = false) => {
    const el = document.querySelector<HTMLCanvasElement>("#wall")!;
    const label = await walls(el, preview ? "masked" : "unmasked");
    if (typeof label !== "string") throw Error("Missing density label");
    document.querySelector("#wall-label")!.textContent = label;
    return label;
  },
});
