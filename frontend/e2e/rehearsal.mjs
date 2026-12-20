// Local component check. Build the existing private view in memory with a test-only export.
// Use no account, live data, service worker, persistent browser profile or network request.
import { build } from "vite";
import { chromium, expect } from "@playwright/test";
import { resolve } from "node:path";

const entry = resolve("src/lab-rehearsal-fixture.jsx");
const source = `
import {createRoot} from "react-dom/client";
import {SequenceRehearsal} from "./Lab";
import {PracticeProvider,ReplaySwing} from "./Practice";
window.fetch=async (url,options)=>{
 if(url!=="/api/v1/practice"||JSON.parse(options.body).view!=="replay") throw new Error("unexpected");
 return Response.json({ttl:60,body:{team:"Fixture",events:[{id:"a",before:.35,after:.4,delta:.05},{id:"b",before:.4,after:.25,delta:-.15}]}})
};
import {observations} from "./phase7";
import "./theme.css";
import "./room.css";
const data=observations([{
  team:"A",name:"Fixture",sid:"fixture",mapId:"local",map:"Practice",patch:"P",round:1,
  date:"2026-01-01",side:"attack",people:[{id:"a"},{id:"b"}],clean:true,
  casts:[2000,4000,8000].map((ms,i)=>({ms,player:i===1?"b":"a",index:i+5,ability:"Example",
    phase:"Pre-plant",segment:0}))
}]);
const device={visit: link=>document.body.dataset.event=JSON.stringify(link)};
createRoot(document.getElementById("root")).render(
  <main className="lab"><div className="panel"><SequenceRehearsal data={data} device={device}/><PracticeProvider local={true}><ReplaySwing series="1" game="one" round={1} current="a" kills={[{eventId:"a",index:5},{eventId:"b",index:9}]} jump={i=>{document.body.dataset.jump=String(i)}}/></PracticeProvider></div></main>
);
`;
const built = await build({
  configFile: false,
  envDir: false,
  logLevel: "error",
  publicDir: false,
  esbuild: { jsx: "automatic" },
  plugins: [
    {
      name: "local-fixture",
      resolveId(id) {
        if (id === entry) return entry;
      },
      load(id) {
        if (id === entry) return source;
      },
      transform(code, id) {
        if (id.replaceAll("\\", "/").endsWith("/src/Lab.tsx"))
          return code + "\nexport { SequenceRehearsal };\n";
      },
    },
  ],
  build: {
    write: false,
    minify: false,
    rollupOptions: {
      input: entry,
      output: { format: "iife", inlineDynamicImports: true },
    },
  },
});
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--disable-gpu"],
});
try {
  const page = await browser.newPage({
    serviceWorkers: "block",
    reducedMotion: "reduce",
  });
  const requests = [];
  await page.route("**/*", (route) => {
    requests.push(1);
    return route.abort();
  });
  await page.setContent(
    '<!doctype html><html><body><div id="root"></div></body></html>',
  );
  for (const file of built.output)
    if (file.fileName.endsWith(".css"))
      await page.addStyleTag({ content: file.source });
  await page.addScriptTag({
    content: built.output.find((f) => f.type === "chunk" && f.isEntry).code,
  });
  const timeline = page.getByLabel("Round Swing timeline");
  await expect(timeline.getByText(/35.0% → 40.0%/)).toBeVisible();
  await timeline.getByRole("button", { name: /Event 2/ }).press("Enter");
  expect(await page.evaluate(() => document.body.dataset.jump)).toEqual("9");
  const status = page.getByRole("status");
  await expect(status).toContainText("observed 2 of 3");
  for (const [width, theme] of [
    [360, "dark"],
    [768, "light"],
    [1366, "dark"],
  ]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(
      (t) => (document.documentElement.dataset.theme = t),
      theme,
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    const edit = page.getByLabel(/Timing edit/);
    for (let i = 0; i < 4; i++) await edit.press("ArrowLeft");
    await expect(status).toContainText("observed 2 of 3 · hypothetical 3 of 3");
    await edit.press("Home");
    await expect(status).toContainText("Edit withheld");
    await page.getByRole("button", { name: "Reset timing" }).press("Enter");
    await expect(status).toContainText("hypothetical 2 of 3");
  }
  await page.getByRole("button", { name: /Open step 2/ }).press("Enter");
  expect(
    await page.evaluate(() => JSON.parse(document.body.dataset.event)),
  ).toEqual({ sid: "fixture", mapId: "local", round: 1, index: 6 });
  expect(requests).toHaveLength(0);
  console.log(
    "Rehearsal component passed at 360, 768 and 1366 px with fixture-only input.",
  );
} finally {
  await browser.close();
}
