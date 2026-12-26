// In-memory, isolated browser fixture. No network, private data or build output.
import { chromium, expect } from "@playwright/test";
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const dir = fileURLToPath(new URL(".", import.meta.url));
const origin = "http://127.0.0.1:5173";
const uuid = "00000000-0000-0000-0000-000000000001";
const base = "https://media.valorant-api.com/";
const icon = base + "maps/" + uuid + "/displayicon.png";
const face = base + "agents/" + uuid + "/displayiconsmall.png";
const points = [
  [0, 0],
  [0, 100],
  [100, 0],
  [100, 100],
];
const map = {
  uuid,
  mapUrl: "fixture",
  displayIcon: icon,
  displayName: "Museum",
  xMultiplier: 0.001,
  yMultiplier: -0.001,
  xScalarToAdd: 0.5,
  yScalarToAdd: 0.5,
  callouts: points.map(([x, y]) => ({ location: { x, y } })),
};
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 850 },
  });
  const errors = [],
    requests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const png = Buffer.from(
    await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#144532";
      ctx.fillRect(0, 0, 128, 128);
      ctx.clearRect(20, 20, 85, 28);
      ctx.clearRect(30, 65, 13, 55);
      ctx.clearRect(80, 65, 13, 55);
      ctx.fillStyle = "#698592";
      ctx.fillRect(45, 74, 28, 27);
      return c.toDataURL().split(",")[1];
    }),
    "base64",
  );
  const sha256 = createHash("sha256").update(png).digest("hex");
  const record = {
    name: "Museum",
    uuid,
    patch: "1.02",
    version: "1.02.00",
    source: "GRID Starter",
    revision: "af2355877299e99b27e247951415e6fb5a40fc82",
    evidence: "Synthetic fixture",
    floor: "fixture",
    units: true,
    sha256,
    controls: [
      [0, 0, 0.5, 0.5],
      [0, 100, 0.6, 0.5],
      [100, 0, 0.5, 0.4],
    ],
    holdouts: [[100, 100, 0.6, 0.4]],
    historical: {
      version: "1.02.00",
      geometry: JSON.stringify([
        uuid,
        "fixture",
        0.001,
        -0.001,
        0.5,
        0.5,
        points,
      ]),
      sha256,
      evidence: "Synthetic fixture",
    },
  };
  const entry = `
  import React from "react";
  import {createRoot} from "react-dom/client";
  import {Replay} from "./src/Replay";
  import {SourceGrid,Heatmap} from "./src/Heatmap";
  import "./src/echocore/design-system/layout.css";
  import "./src/echocore/design-system/tokens.css";import "./src/echocore/app/entry.css";
  const participants=Array.from({length:10},(_,i)=>({id:"p"+i,name:"Player"+i,teamId:i<5?"Red":"Blue",team:i<5?"Red":"Blue",agent:"Example"}));
  const events=[0,100,220,4200,4300].map((t,n)=>({
    eventId:"e"+n,tickNs:String(t*1e6),time:t+"ms",precisionNs:1,session:1,sequence:n,ordinal:0,type:n===0?"round-ended-freezetime":n===4?"team-won-round":"Sample",order:"Verified",role:n===1?"Cast":undefined,action:n===1?{actor:"p9",ability:"Fixture cast"}:{},paused:false,
    lifeSupport:Object.fromEntries(participants.map(p=>[p.id,[2,n]])),
    lanes:Object.fromEntries(participants.map(p=>[p.id,{position:[n===1 && p.id==="p9"?[196,196]:[n*8,n*5],0,"Exact",n,1]}]))
  }));
  const approximate=["#approximate","#estimated"].includes(location.hash);
  if(location.hash==="#empty") events[0].lanes={};
  const game={name:"Museum",source:"GRID Starter",revision:"af2355877299e99b27e247951415e6fb5a40fc82",mapId:"m",patch:approximate?"1.03":"1.02",quality:{patchVerified:true},rounds:[1],participants:participants.map(p=>({...p,teamId:p.team}))};
  if(location.hash==="#unplaced") game.patch="1.01";
  const workspace={evidence:{views:new Map()},retained:["s"],ready:[{sid:"s",mapId:"m",team:"Red"}],reports:new Map([["s",[game]]]),client:{call:async(_,q)=>({
    groups:(q.filter.compare?["Red","Blue"]:["Red"]).map(team=>({team,cellCount:team==="Red"?1:2,count:1,expected:2,observed:.5,requested:1,fresh:1,events:1,series:1,sampleCount:1,markCount:0,cells:[],marks:[],samples:[],landmarks:[],contextCount:0,density:team==="Red"?[[0,0,1,0]]:[[0,0,.5,1],[-400,-400,.5,0]]}))
  })}};
  const read=async path=>{
    const q=new URL(path,location.origin).searchParams;
    const start=Number(q.get("cursor")??q.get("start"));
    return {participants,events:events.slice(start,start+2).map(e=>({...e,samples:e.lanes})),scopeId:"device",matchId:"s",mapId:"m",roundId:1,start,total:5,mask:"fixture",bounds:[[0,0],[196,196]],nextCursor:start+2<5?String(start+2):null,hasFacts:true,sourceVersions:["GRID Starter · on device",game.revision]};
  };
  createRoot(document.querySelector("#root")).render(<>
    <Replay game={game} read={read} scopeId="device" filters={{team:"a",module:"device",matchId:"s"}} mapId="m" round={1} rounds={[1]} choose={()=>{}}/>
    <SourceGrid map={game} size={100} cells={[{x:0,y:0,fraction:1}]}/>
    <details open><summary>Device</summary><Heatmap sid="s" map={game} team="Red" d={workspace} round={1}/></details>
    <SourceGrid map={game} size={100} cells={Array.from({length:10},(_,i)=>({x:i===9?5000:i===8?460:i*100-400,y:0,fraction:.1}))}/>
    <SourceGrid map={{...game,patch:approximate?game.patch:"1.01"}} size={100} cells={Array.from({length:12},(_,i)=>({x:i===11?1e7:i*100,y:0,fraction:.08}))}/>
  </>);
 `;
  const bundle = await build({
    stdin: { contents: entry, loader: "tsx", resolveDir: dir },
    absWorkingDir: dir,
    bundle: true,
    write: false,
    outdir: "out",
    format: "esm",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    plugins: [
      {
        name: "isolated-test-data",
        setup(b) {
          b.onLoad({ filter: /overlay-catalog\.json$/ }, () => ({
            loader: "json",
            contents: JSON.stringify({
              source: record.source,
              revision: record.revision,
              version: "1.04.00",
              maps: [
                {
                  name: "museum",
                  uuid,
                  mapUrl: map.mapUrl,
                  transform: [0.001, -0.001, 0.5, 0.5],
                  geometry: createHash("sha256")
                    .update(record.historical.geometry)
                    .digest("hex"),
                  patches: ["1.03"],
                  conflicts: [],
                  sha256,
                },
              ],
            }),
          }));
          b.onLoad({ filter: /heat-plane\.ts$/ }, ({ path }) => {
            const original = readFileSync(path, "utf8");
            const contents = original.replace(
              /const registrations: readonly Registration\[\] = \[\];/,
              "const registrations = " + JSON.stringify([record]) + ";",
            );
            if (contents === original)
              throw Error("Fixture could not be isolated");
            return { contents, loader: "ts" };
          });
        },
      },
    ],
  });
  const files = Object.fromEntries(
    bundle.outputFiles.map((f) => [f.path.split(".").at(-1), f.text]),
  );
  let invalid = false;
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (url === origin + "/")
      return route.fulfill({
        contentType: "text/html",
        body: '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/test.css"><div id="root" class="ec"></div><script type="module" src="/test.js"></script>',
      });
    if (url === origin + "/test.js" || url === origin + "/test.css")
      return route.fulfill({
        body: files[url.split(".").at(-1)],
        contentType: url.endsWith("js") ? "text/javascript" : "text/css",
      });
    requests.push(url);
    const headers = { "access-control-allow-origin": "*" };
    if (url === face || url === icon)
      return route.fulfill({
        headers,
        contentType: "image/png",
        body:
          invalid && url === icon
            ? Buffer.concat([png, Buffer.from([0])])
            : png,
      });
    const data = {
      "https://valorant-api.com/v1/version": {
        version: page.url().endsWith("#estimated") ? "1.04.00.2" : "1.04.00",
      },
      "https://valorant-api.com/v1/maps": [map],
      "https://valorant-api.com/v1/agents": [
        {
          uuid,
          displayName: "Example",
          role: { displayName: "Test" },
          displayIconSmall: face,
        },
      ],
    }[url];
    if (data) return route.fulfill({ headers, json: { data } });
    errors.push("unexpected request");
    return route.abort();
  });
  // Observe the production outline transform without sampling image pixels.
  await page.addInitScript(() => {
    const proto = CanvasRenderingContext2D.prototype;
    const stroke = proto.strokeRect;
    proto.strokeRect = function (x, y, w, h) {
      if (this.canvas.matches(".ec-density-plane canvas[tabindex]")) {
        const matrix = this.getTransform();
        this.canvas.outline = [
          new DOMPoint(x, y).matrixTransform(matrix),
          new DOMPoint(x + w, y + h).matrixTransform(matrix),
        ];
      }
      stroke.call(this, x, y, w, h);
    };
  });
  if (process.argv.includes("--scene33")) {
    const viewer = page.getByRole("region", { name: "Historical replay" });
    const board = viewer.locator(".spatial-board");
    const relief = board.locator(".ec-relief");
    const badge = board.locator(".player-badge");
    const load = async (hash) => {
      await page.goto("about:blank");
      await page.goto(origin + "/#" + hash);
    };
    await load("verified");
    await expect(board).toContainText("Verified Overlay");
    await expect(badge).toHaveCount(10);
    await expect(relief).toHaveAttribute("data-depth", "2.5D");
    if (process.argv.includes("--review33")) {
      await viewer.locator(".ec-timeline").scrollIntoViewIfNeeded();
      await viewer.screenshot({
        path: "D:/ValorantIntelligenceData/cache/review33-expanded.png",
      });
    }
    // Compare the visible raster footprint of the synthetic rectangle.
    const footprint = () =>
      relief.evaluate((c) => {
        const pixels = c
          .getContext("2d")
          .getImageData(0, 0, c.width, c.height).data;
        let low = c.height,
          high = 0;
        for (let y = 0; y < c.height; y++)
          for (let x = 0; x < c.width; x++)
            if (pixels[(y * c.width + x) * 4 + 3] > 200) {
              low = Math.min(low, y);
              high = Math.max(high, y);
            }
        return high - low;
      });
    const tilted = await footprint();
    await board.getByLabel("Toggle map depth").click();
    await expect(relief).toHaveAttribute("data-depth", "2D");
    const flat = await footprint();
    expect(tilted).toBeLessThan(flat * 0.9);
    expect(tilted).toBeGreaterThan(flat * 0.7);
    await board.getByLabel("Toggle map depth").click();
    await relief.evaluate((el) =>
      el.dispatchEvent(new Event("contextlost", { cancelable: true })),
    );
    await expect(relief).toHaveAttribute("data-depth", "2D");
    await expect(badge).toHaveCount(10);
    await load("approximate");
    await expect(board).toContainText("Approximate");
    await expect(badge).toHaveCount(10);
    await board.getByRole("button", { name: "Fullscreen" }).click();
    await expect(page.locator(".spatial-board:fullscreen")).toHaveCount(1);
    await page.setViewportSize({ width: 820, height: 1180 });
    await board.getByRole("button", { name: "Exit fullscreen" }).click();
    await expect(relief).toBeVisible();
    await load("estimated");
    await expect(board).toContainText("Approximate · Estimated");
    await expect(badge).toHaveCount(10);
    await expect(
      page.getByRole("region", { name: "Source density" }).first(),
    ).toContainText("Approximate · Estimated");
    await load("empty");
    await expect(relief).toBeVisible();
    await expect(badge).toHaveCount(0);
    await load("unplaced");
    await expect(board.locator(".ec-map-tools > span")).toHaveText("Reference");
    await expect(relief).toBeVisible();
    await expect(badge).toHaveCount(0);
    await expect(board.locator("svg circle")).toHaveCount(0);
    invalid = true;
    await load("approximate");
    await expect(board).toContainText("Raw XY");
    await expect(relief).toHaveCount(0);
    await expect(badge).toHaveCount(10);
    expect(errors).toEqual([]);
    console.log(
      "Edge",
      browser.version(),
      "synthetic vertical span in pixels",
      tilted,
      flat,
    );
  } else {
    await page.goto(origin);
    const viewer = page.getByRole("region", { name: "Historical replay" });
    const boards = page.locator(".heat"),
      badge = viewer.locator(".player-badge");
    await expect(viewer).toContainText("Verified Overlay");
    const controls = viewer.getByText("Camera & layers", { exact: true });
    await controls.click();
    await controls.click();
    const depth = viewer.getByRole("button", { name: "Toggle map depth" });
    const mode = (name) => viewer.getByRole("button", { name, exact: true });
    const fieldCanvas = viewer.locator(".ec-density-plane canvas[tabindex]");
    const group = viewer.locator(".ec-cell");
    const delay = () =>
      page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
    const sizes = [
      [1920, 1080],
      [1440, 900],
      [1366, 768],
      [1280, 720],
      [820, 1180],
      [1180, 820],
      [390, 844],
      [844, 390],
    ];
    let error = 0,
      cellError = 0,
      eventError = 0;
    let sample;
    await expect(badge).toHaveCount(10);
    await badge.first().press("Enter");
    const actor = viewer.locator(".player-badge[aria-pressed=true]");
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      for (const theme of ["dark", "light", "system"]) {
        await page.evaluate(
          (t) => (document.documentElement.dataset.theme = t),
          theme,
        );
        for (const name of ["Fit", "Zoom in"]) {
          await mode(name).click();
          if (name === "Zoom in")
            await viewer.locator(".spatial-board>svg").press("ArrowLeft");
          for (let i = 0; i < 2; i++) {
            await depth.click();
            await delay();
            const diff = await actor.evaluate((g) => {
              const r = g.ownerSVGElement
                .querySelector("foreignObject canvas")
                .getBoundingClientRect();
              const [x, y] = g.dataset.anchor.split(",").map(Number);
              const point = new DOMPoint(x, y).matrixTransform(
                g.ownerSVGElement.getScreenCTM(),
              );
              return Math.hypot(
                point.x - r.left - r.width * 0.5,
                point.y - r.top - r.height * 0.5,
              );
            });
            error = Math.max(error, diff);
            expect(diff).toBeLessThanOrEqual(1);
            await expect(viewer).toHaveAttribute("data-index", "0");
          }
        }
      }
      await mode("Next event").click();
      const cast = viewer.locator('[data-player="p9"]');
      await expect(cast).toHaveAttribute("aria-label", /Fixture cast/);
      for (let i = 0; i < 2; i++) {
        await depth.click();
        await delay();
        const diff = await cast.evaluate((g) => {
          const r = g.ownerSVGElement
            .querySelector("foreignObject canvas")
            .getBoundingClientRect();
          const [x, y] = g.dataset.anchor.split(",").map(Number);
          const p = new DOMPoint(x, y).matrixTransform(
            g.ownerSVGElement.getScreenCTM(),
          );
          return Math.hypot(
            p.x - r.left - r.width * 0.696,
            p.y - r.top - r.height * 0.304,
          );
        });
        eventError = Math.max(eventError, diff);
        expect(diff).toBeLessThanOrEqual(1);
        await expect(viewer).toHaveAttribute("data-index", "1");
      }
      await mode("Previous event").click();
      await expect(viewer).toHaveAttribute("data-index", "0");
      await mode("Heatmap").click();
      await expect(fieldCanvas).toBeVisible();
      await mode("Reset view").click();
      for (let i = 0; i < 2; i++) {
        await depth.click();
        await fieldCanvas.scrollIntoViewIfNeeded();
        const rect = await fieldCanvas.boundingBox();
        const art = await viewer.locator(".ec-underlay canvas").boundingBox();
        const x = art.x + 0.6 * art.width,
          y = art.y + 0.4 * art.height;
        await fieldCanvas.click({ position: { x: x - rect.x, y: y - rect.y } });
        await expect(group.locator("h3")).toHaveText("Cell 0, 0");
        await expect(group.locator(".ec-moment").first()).toBeVisible();
        await delay();
        const values = await group
          .locator(".ec-cell-values, .ec-moment")
          .allTextContents();
        sample ??= values;
        expect(values).toEqual(sample);
        const edge = await fieldCanvas.evaluate((c) => {
          const r = c.getBoundingClientRect();
          const a = c.parentElement
            .querySelector(".ec-underlay canvas")
            .getBoundingClientRect();
          return Math.max(
            ...c.outline.map((p, j) =>
              Math.hypot(
                r.left +
                  (p.x * r.width) / c.width -
                  a.left -
                  a.width * (j ? 0.7 : 0.5),
                r.top +
                  (p.y * r.height) / c.height -
                  a.top -
                  a.height * (j ? 0.5 : 0.3),
              ),
            ),
          );
        });
        cellError = Math.max(cellError, edge);
        expect(edge).toBeLessThanOrEqual(1);
        await mode("Zoom in").click();
        await fieldCanvas.press("Shift+ArrowLeft");
      }
      await mode("Replay").click();
      await expect(actor).toHaveCount(1);
    }
    console.log("EC07 projection", { error, cellError, eventError });
    if (process.env.EC07_RELIEF) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await mode("Fit").click();
      if ((await depth.innerText()) === "2D") await depth.click();
      await viewer
        .locator(".spatial-board")
        .screenshot({ path: process.env.EC07_RELIEF });
    }
    await mode("Fit").click();
    await mode("Fullscreen").click();
    await viewer.locator(".ec-relief").dispatchEvent("contextlost");
    await expect(depth).toHaveText("2D");
    await expect(actor).toHaveCount(1);
    await mode("Exit fullscreen").click();
    await mode("Heatmap").click();
    await expect(group.locator("h3")).toHaveText("Cell 0, 0");
    await fieldCanvas.dispatchEvent("contextlost");
    await expect(depth).toHaveText("2D");
    await expect(group.locator("h3")).toHaveText("Cell 0, 0");
    await mode("Replay").click();
    await actor.press("Enter");
    await page.setViewportSize({ width: 1366, height: 850 });

    await expect(boards.first()).toContainText("Verified Overlay");
    await expect(boards.nth(1)).toContainText("Verified Overlay");
    await expect(boards.nth(2).locator(".map-mode strong")).toContainText(
      "Raw XY",
    );
    await expect(boards.nth(2)).toContainText("all grid corners");
    await expect(boards.last()).toContainText("Raw XY");
    await expect(boards.last()).toContainText("outside the fitted view");
    await boards.last().getByRole("button", { name: "Full XY extent" }).click();
    await expect(boards.last()).not.toContainText("outside the fitted view");
    await expect(badge.locator("image")).toHaveCount(10);
    const pixel = async (locator) =>
      locator.evaluate((c) =>
        Array.from(c.getContext("2d").getImageData(5, 5, 1, 1).data),
      );
    for (const c of [
      viewer.locator("foreignObject canvas"),
      boards.first().locator(".density .ec-relief"),
      boards.nth(1).locator(".density .ec-relief"),
    ])
      await expect.poll(() => pixel(c)).toEqual([20, 69, 50, 255]);
    await boards
      .last()
      .getByText(/Separate Museum reference/)
      .click();
    await boards.last().getByLabel("Catalog callout").selectOption("1");
    await expect
      .poll(() => pixel(boards.last().locator(".atlas")))
      .toEqual([20, 69, 50, 255]);
    const raw = boards.last();
    const field = raw.locator(".density canvas[tabindex]");
    await expect(raw.getByLabel("Visualization")).toHaveValue("kde");
    await expect(raw.getByLabel("Evidence markers")).not.toBeChecked();
    await expect(raw.getByLabel("Intensity scaling")).toHaveValue("Auto");
    await expect
      .poll(() =>
        field.evaluate((c) => {
          const data = c
            .getContext("2d")
            .getImageData(0, 0, c.width, c.height).data;
          const alpha = new Set();
          for (let i = 3; i < data.length; i += 4) alpha.add(data[i]);
          return alpha.has(0) && !alpha.has(255) && alpha.size > 100;
        }),
      )
      .toBe(true);
    await field.press("+");
    await field.press("ArrowRight");
    await expect(raw).toContainText("1.5×");
    await field.press("Home");
    await expect(raw).toContainText("1.0×");
    await raw.getByRole("button", { name: "Fullscreen" }).click();
    await expect(page.locator(".density:fullscreen")).toHaveCount(1);
    await raw.getByRole("button", { name: "Exit fullscreen" }).click();
    await expect(page.locator(":fullscreen")).toHaveCount(0);
    await raw.getByLabel("Visualization").selectOption("grid");
    await expect(field).toHaveAccessibleName(/Raw grid/);
    await raw.getByLabel("Evidence markers").check();
    await raw.getByText("Auto appearance").click();
    await expect(raw.getByLabel("Evidence markers")).not.toBeChecked();
    await expect(field).toHaveAccessibleName(/Gaussian estimate/);
    await expect
      .poll(() => pixel(boards.first().locator(".density .ec-relief")))
      .toEqual([20, 69, 50, 255]);
    for (const theme of ["light", "dark", "system"])
      for (const width of [360, 1366]) {
        await page.setViewportSize({ width, height: 850 });
        await page.evaluate(
          (theme) => (document.documentElement.dataset.theme = theme),
          theme,
        );
        const collision = await badge.evaluateAll((nodes) => {
          const labels = nodes.map((n) => n.getBoundingClientRect());
          return labels.some((a, i) =>
            labels
              .slice(i + 1)
              .some(
                (b) =>
                  a.left < b.right &&
                  a.right > b.left &&
                  a.top < b.bottom &&
                  a.bottom > b.top,
              ),
          );
        });
        expect(collision).toBe(false);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth,
          ),
        ).toBe(false);
      }
    await controls.click();
    await viewer.getByLabel("Follow player").selectOption("p3");
    await viewer.focus();
    await viewer.press("ArrowRight");
    await expect(viewer.locator(".breadcrumb")).toHaveCount(10);
    await viewer.press("Space");
    await expect(viewer).toContainText("Observation gap");
    await expect(viewer.locator(".breadcrumb")).toHaveCount(20);
    await expect(viewer.getByLabel("Follow player")).toHaveValue("p3");
    await controls.click();
    await mode("Next event").click();
    await expect(viewer.locator(".breadcrumb")).toHaveCount(0);
    await viewer.focus();
    await viewer.press("End");
    await expect(viewer).toContainText("End of round");
    await viewer.press("Home");
    await expect(viewer.locator(".breadcrumb")).toHaveCount(0);
    expect(requests.length).toBe(5);
    invalid = true;
    await page.reload();
    await expect(badge).toHaveCount(10);
    await expect.poll(() => requests.length).toBe(10);
    await expect(viewer).toContainText("Raw XY");
    await expect(boards.first()).toContainText("Raw XY");
    await expect(boards.nth(1)).toContainText("Raw XY");
    await expect(viewer.locator("foreignObject")).toHaveCount(0);
    invalid = false;
    await page.goto(origin + "/#approximate");
    await page.reload();
    const opt = (loc) =>
      loc.getByRole("checkbox", { name: "Show Approximate Overlay" });
    const status = (loc) => loc.locator(".map-mode strong");
    await controls.click();
    await expect(opt(viewer)).not.toBeChecked();
    await expect(opt(viewer)).toHaveAccessibleDescription(
      /error and floors are unknown/,
    );
    await expect(opt(boards.last())).toBeDisabled();
    await expect(viewer).toContainText("floors are unknown");
    await expect(status(viewer)).toContainText("Raw XY");
    await expect(badge.locator("image")).toHaveCount(10);
    expect(requests.filter((url) => url === icon)).toHaveLength(2);
    await opt(viewer).focus();
    await opt(viewer).press("Space");
    await expect(status(viewer)).toHaveText("Approximate Overlay");
    await controls.click();
    const board = viewer.locator(".spatial-board");
    await board.getByRole("button", { name: "Fullscreen" }).click();
    await expect(page.locator(".spatial-board:fullscreen")).toHaveCount(1);
    await board.getByRole("button", { name: "Zoom in" }).click();
    await board.locator("svg").press("ArrowLeft");
    await expect(board.locator("foreignObject")).toHaveAttribute("x", "-110");
    await board.getByRole("button", { name: "Fit" }).click();
    await board.getByRole("button", { name: "Exit fullscreen" }).click();
    const edges = boards.nth(2);
    await opt(edges).check();
    await expect(status(edges)).toHaveText("Approximate Overlay");
    await expect(edges).toContainText("1 boundary cell clipped");
    await expect(edges).toContainText("up to 1");
    await edges.getByLabel("Visualization").selectOption("grid");
    const corner = edges.locator(".density canvas[tabindex]");
    await expect
      .poll(() =>
        corner.evaluate((c) =>
          Array.from(c.getContext("2d").getImageData(550, 8, 1, 1).data),
        ),
      )
      .not.toEqual([20, 69, 50, 255]);
    await opt(edges).uncheck();
    await expect(edges).toContainText("outside the fitted view");
    await expect
      .poll(() => pixel(viewer.locator("foreignObject canvas")))
      .toEqual([20, 69, 50, 255]);
    await viewer.focus();
    await viewer.press("End");
    await expect(viewer).toContainText("End of round");
    await expect(status(viewer)).toHaveText("Approximate Overlay");
    await expect(opt(boards.first())).not.toBeChecked();
    await opt(boards.first()).check();
    await expect(status(boards.first())).toHaveText("Approximate Overlay");
    await expect
      .poll(() => pixel(boards.first().locator(".density .ec-relief")))
      .toEqual([20, 69, 50, 255]);
    const device = boards.nth(1);
    await device.getByLabel("Compare with").selectOption("Blue");
    await expect(opt(device)).toHaveCount(2);
    await opt(device).first().check();
    await expect(status(device)).toHaveText([
      "Approximate Overlay",
      "Approximate Overlay",
    ]);
    const levels = await device.locator(".density-ticks").allTextContents();
    expect(levels).toHaveLength(2);
    expect(levels[0]).toBe(levels[1]);
    const pixels = await device
      .locator(".density canvas[tabindex]")
      .evaluateAll((nodes) =>
        nodes.map((c) =>
          Array.from(c.getContext("2d").getImageData(600, 400, 1, 1).data),
        ),
      );
    expect(pixels[0]).not.toEqual(pixels[1]);
    for (const theme of ["light", "dark", "system"])
      for (const width of [360, 1366]) {
        await page.setViewportSize({ width, height: 850 });
        await page.evaluate(
          (t) => (document.documentElement.dataset.theme = t),
          theme,
        );
        const contrast = await viewer
          .locator(".map-mode small")
          .first()
          .evaluate((node) => {
            const luminance = (rgb) => {
              const [r, g, b] = rgb
                .match(/\d+/g)
                .map(Number)
                .map((v) => v / 255)
                .map((v) =>
                  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
                );
              return 0.2126 * r + 0.7152 * g + 0.0722 * b;
            };
            const text = luminance(getComputedStyle(node).color);
            const background = luminance(
              getComputedStyle(node.closest(".map-mode")).backgroundColor,
            );
            return (
              (Math.max(text, background) + 0.05) /
              (Math.min(text, background) + 0.05)
            );
          });
        expect(contrast).toBeGreaterThanOrEqual(4.5);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
    await opt(device).last().uncheck();
    await expect(status(device)).toHaveText([/Raw XY/, /Raw XY/]);
    await controls.click();
    await opt(viewer).uncheck();
    await expect(viewer.locator("foreignObject")).toHaveCount(0);
    await expect(viewer).toContainText("End of round");
    expect(requests.filter((url) => url === icon)).toHaveLength(3);
    invalid = true;
    await page.reload();
    await controls.click();
    await expect(opt(viewer)).not.toBeChecked();
    await opt(viewer).check();
    await expect(viewer).toContainText("Could not verify");
    await expect(status(viewer)).toContainText("Raw XY");
    await expect(viewer.locator("foreignObject")).toHaveCount(0);
    expect(errors).toEqual([]);
    console.log(
      "Edge",
      browser.version(),
      "· twelve layout checks, three tiers, opt-in, comparison, hash rejection, paged trails and controls passed",
    );
  }
} finally {
  await browser.close();
}
