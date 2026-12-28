// Controlled renderer and provider boundary. Never loads historical data or external media.
import { expect, type Page } from "@playwright/test";
import { build } from "esbuild";
export async function verifyLayers(
  page: Page,
  capture: (tag: string) => Promise<void>,
) {
  const base = "https://127.0.0.1:5173";
  const app = await build({
    stdin: {
      contents: `
import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import {ReplayBoard,initialCamera} from './src/echocore/replay/Board';
import {VideoRoom} from './src/echocore/replay/Footage';
import {ReplayMemory} from './src/echocore/state/replay';
import './src/echocore/replay/workspace.css';
import './src/echocore/design-system/tokens.css';
const art=document.createElement("canvas");
art.width=art.height=256;
const ctx=art.getContext("2d");ctx.fillStyle="#265054";ctx.fillRect(0,0,256,256);
ctx.clearRect(50,50,20,80);
const atlas={xMultiplier:.001,yMultiplier:-.001,xScalarToAdd:.5,yScalarToAdd:.5};
const people=[{id:"a",name:"North",teamId:"1"},{id:"b",name:"South",teamId:"2"}];
const row={action:{actor:"a"},eventId:"a",tickNs:"1000000000",lifeSupport:{a:[2],b:[1]},lanes:{a:{position:[[120,40],0,"Exact",0,0]},b:{position:[[-120,100],0,"Exact",0,0]}}};
window.log={seeks:[],destroyed:0};
window.YT={Player:class{
 constructor(el,{events}){this.el=el;setTimeout(()=>events.onReady(),5)}
 destroy(){this.el.remove();window.log.destroyed++}
 seekTo(s){window.log.seeks.push(s)}
}};
function Test(){
 const [camera,set]=useState({...initialCamera,names:false}),[scenario,edit]=useState(false),[point,move]=useState(),[mode,change]=useState("loading");
 return <div className="ec"><div className="ec-replay">
 {["aligned","reference","raw","video","closed"].map(k=><button key={k} onClick={()=>change(k)}>{k}</button>)}
 <ReplayMemory identity="fixture">
 {mode==="video"?<VideoRoom origin="vct-fixture"/>:mode==="closed"?null:<>
 <button onClick={()=>{edit(!scenario);move(undefined)}}>Scenario</button>
 <output>{JSON.stringify(point)}</output>
 <div className="ec-plane"><ReplayBoard row={row} participants={people} bounds={[[-300,-300],[300,300]]} history={[row]} camera={camera} update={set} select={()=>{}} selected="a"
 reference={{info:{atlas,basis:{}},layer:{pending:mode==="loading",art:mode==="loading"||mode==="raw"?undefined:art,aligned:mode==="aligned"}}}
 scenario={scenario?{point,move}:undefined}/></div></>}
 </ReplayMemory></div></div>
}
createRoot(document.getElementById("root")).render(<Test/>);
`,
      loader: "tsx",
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    outdir: "fixture",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    format: "iife",
  });
  let calls = 0;
  await page.route("**/*", (r) => {
    const url = r.request().url();
    if (url === base + "/")
      return r.fulfill({
        contentType: "text/html",
        body: '<!DOCTYPE html><div id="root"></div>',
      });
    if (url === base + "/api/v1/matches/vct-fixture/vods/discover") {
      calls++;
      const videos =
        calls >= 3
          ? []
          : [
              {
                id: "fixture0001",
                title: "Fixture title",
                verified: true,
                embed: true,
                map: null,
                number: 0,
                chapters: [
                  { videoId: "fixture0001", seconds: 8, map: "A", round: 1 },
                  { videoId: "different01", seconds: 5, map: "B", round: 2 },
                ],
              },
              {
                id: "fixture0002",
                verified: true,
                embed: false,
                map: "A",
                number: 1,
                chapters: [],
              },
            ];
      return r.fulfill({
        json: {
          videos,
          index: calls < 3 ? "Partial" : "Unavailable",
          status: calls < 3 ? "Available" : "Unavailable",
          message: "Controlled metadata",
        },
      });
    }
    if (url.startsWith("https://www.youtube.com/embed/"))
      return r.fulfill({ contentType: "text/html", body: "<!doctype html>" });
    return r.abort();
  });
  await page.goto("/");
  for (const file of app.outputFiles)
    if (file.path.endsWith(".css"))
      await page.addStyleTag({ content: file.text });
    else await page.addScriptTag({ content: file.text });
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const marks = page.locator(".player-badge"),
    board = page.locator(".spatial-board");
  await expect(board).toContainText("Loading map");
  await expect(marks).toHaveCount(2);
  await btn("aligned").click();
  await expect(marks).toHaveCount(2);
  await btn("Attribution").click();
  await expect(page.getByRole("dialog")).toContainText("Riot Games");
  await page.keyboard.press("Escape");
  const toggle = btn("Toggle map depth");
  await expect(toggle).toBeEnabled();
  const marker = page.getByRole("button", { name: /Hypothetical position/ });
  const anchors = [];
  for (const depth of [true, false]) {
    await expect(toggle).toHaveAttribute("aria-pressed", String(depth));
    await expect(marker).toHaveCount(0);
    await btn("Scenario").click();
    await expect(marker).toHaveCount(1);
    const a = await marker.getAttribute("transform");
    anchors.push(a);
    await marker.press("ArrowRight");
    await expect(marker).not.toHaveAttribute("transform", a!);
    const moved = await marker.boundingBox();
    expect(moved).toBeTruthy();
    await page.mouse.move(
      moved!.x + moved!.width / 2,
      moved!.y + moved!.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
      moved!.x + moved!.width / 2 + 8,
      moved!.y + moved!.height / 2,
    );
    await page.mouse.up();
    const xy = JSON.parse(await page.locator("output").innerText());
    expect(xy[1]).toBeGreaterThan(40);
    await btn("Scenario").click();
    await expect(marker).toHaveCount(0);
    await btn("Scenario").click();
    await expect(marker).toHaveAttribute("transform", a!);
    await btn("Scenario").click();
    await toggle.click();
  }
  expect(anchors[0]).not.toBe(anchors[1]);
  await btn("reference").click();
  await expect(marks).toHaveCount(2);
  await expect(board).toContainText("Raw XY");
  await expect(board.locator("foreignObject")).toHaveCount(0);
  await btn("raw").click();
  await expect(marks).toHaveCount(2);
  await expect(board).toContainText("Raw XY");
  await btn("video").click();
  await expect(page.getByText("Player ready")).toBeVisible();
  await expect(page.getByRole("link", { name: "Fixture title" })).toHaveCount(
    1,
  );
  const log = () => page.evaluate(() => (window as any).log);
  expect((await log()).seeks).toEqual([]);
  if (!(await btn("A · Round 1").isVisible()))
    await page.getByText("Browse highlights", { exact: true }).click();
  await expect(btn("B · Round 2")).toHaveCount(0);
  await btn("A · Round 1").click();
  await expect.poll(async () => (await log()).seeks).toEqual([8]);
  await btn("Add to highlights").click();
  await expect(btn("Remove from highlights")).toBeVisible();
  await btn("Map 1 · A").click();
  await expect(page.getByText(/Embedding disabled/)).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
  const browse = page.getByRole("button", { name: /^Browse saved/ });
  await browse.click();
  await expect.poll(async () => (await log()).seeks).toEqual([8, 8]);
  await browse.click();
  await expect(page.getByText(/no longer available/)).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
  expect((await log()).destroyed).toBe(2);
  expect(calls).toBe(3);
  return { anchors, calls, log: await log(), fixture: true };
}
