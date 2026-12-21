import { deviceJourney } from "./deviceJourney";
import { test, expect } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = process.env.ACTIVITY_RESULTS!;
test.skip(!out, "Loopback only");
for (const pair of [false, true])
  test(
    pair
      ? "replacing replay preserves scoped compact evidence"
      : "device-only evidence and exact return",
    async ({ context, page, baseURL }) => {
      test.setTimeout(120000);
      const stats = await deviceJourney(context, page, baseURL, pair ? 2 : 1);
      const { ids } = stats;
      console.log("EC04 device selected");
      const start = Date.now();
      await page.evaluate(() => (location.hash = "tactical/heatmaps"));
      const cells = page.getByRole("region", { name: "Cell evidence" }).first();
      const choose = cells.locator("tbody button").first();
      await expect(choose).toBeVisible({ timeout: 40000 });
      console.log("EC04 device cells", Date.now() - start);
      if (pair) {
        const picker = page.getByRole("combobox", {
          name: "Selected series",
          exact: true,
        });
        const first = await picker.inputValue();
        const second = ids.find((id) => id !== first)!;
        const initial = await cells.innerText();
        expect(stats.events).toBe(1);
        await picker.selectOption(second);
        await expect(choose).toBeVisible({ timeout: 35000 });
        expect(stats.events).toBe(2);
        await picker.selectOption(first);
        await expect(choose).toBeVisible({ timeout: 7000 });
        expect((await cells.innerText()) === initial).toBe(true);
        await cells
          .locator("tbody tr")
          .first()
          .locator("button")
          .last()
          .click();
        await expect(
          page.getByRole("dialog", { name: "Recorded moment" }),
        ).toBeVisible({ timeout: 3500 });
        await page.keyboard.press("Escape");
        expect(stats.events).toBe(2);
        await page.evaluate(() => (location.hash = "data"));
        await page.getByText("Withdraw consent", { exact: true }).click();
        await expect(page.locator(".device-line")).toContainText(
          "cache deleted",
        );
        expect(stats.violations + stats.exceptions).toBe(0);
        writeFileSync(
          join(out, "eviction.json"),
          JSON.stringify({
            events: stats.events,
            violations: stats.violations,
            exceptions: stats.exceptions,
            equal: true,
            withdrawn: true,
          }),
        );
        return;
      }
      const size = page.getByLabel("Grid resolution");
      await size.selectOption("300");
      await size.selectOption("400");
      await expect(choose).toBeVisible();
      await choose.click();
      const branch = page.getByRole("region", { name: "Round frequency" });
      await expect(branch).toContainText(
        /observable rounds|frequency unavailable/,
      );
      const text = await branch.innerText();
      const known = text.includes("observable rounds");
      const link = cells.locator("tbody tr").first().locator("button").last();
      const name = await link.innerText();
      const index = Number(name.match(/event (\d+)/)?.[1]) - 1;
      expect(Number.isInteger(index)).toBe(true);
      const before = stats.events;
      await link.focus();
      await link.evaluate((el) => el.scrollIntoView({ block: "center" }));
      const top = await page.evaluate(() => scrollY);
      await link.press("Enter");
      const detail = page.getByRole("dialog", { name: "Recorded moment" });
      await expect(detail).toBeVisible({ timeout: 4000 });
      expect(stats.events).toBe(before);
      await page.keyboard.press("Escape");
      await expect(link).toBeFocused({ timeout: 3000 });
      await link.press("Enter");
      await detail.getByText("Open replay").press("Enter");
      console.log("EC04 explicit seek");
      const range = page.getByRole("slider", { name: /Seek event/ });
      await expect(range).toHaveValue(String(index), { timeout: 25000 });
      const speed = page.getByRole("combobox", { name: "Playback speed" });
      await speed.selectOption("2");
      const kill = page.getByRole("combobox", { name: "Kill moment" });
      await kill.selectOption({ index: 1 }, { timeout: 5000 });
      await page.getByText("Review death patterns").click({ timeout: 5000 });
      const savedIndex = await range.inputValue();
      const groupList = page.getByRole("region", {
        name: "Recurring death patterns",
      });
      await groupList.locator("summary").first().click({ timeout: 5000 });
      const nested = groupList.locator("details[open] li button").first();
      await nested.focus();
      await nested.evaluate((el) => el.scrollIntoView({ block: "center" }));
      const patternTop = await page.evaluate(() => scrollY);
      await nested.press("Enter");
      await expect(detail).toBeVisible({ timeout: 4000 });
      await detail.getByText("Open replay").press("Enter");
      await expect(page.getByText("Review death patterns")).toBeVisible({
        timeout: 8000,
      });
      await page
        .getByText("Return to Interactive Replay", { exact: true })
        .click();
      await expect(nested).toBeFocused({ timeout: 6000 });
      await expect(speed).toHaveValue("2");
      expect((await range.inputValue()) === savedIndex).toBe(true);
      await expect
        .poll(() => page.evaluate(() => scrollY), { timeout: 3000 })
        .toBeCloseTo(patternTop, 0);
      console.log("EC04 nested return");
      await page.getByText("Return to Heatmap", { exact: true }).click();
      await expect(size).toHaveValue("400", { timeout: 9000 });
      await expect(branch).toBeVisible();
      expect((await branch.innerText()) === text).toBe(true);
      expect((await link.innerText()) === name).toBe(true);
      await expect(link).toBeFocused({ timeout: 5000 });
      await expect
        .poll(() => page.evaluate(() => Math.abs(window.scrollY)), {
          timeout: 2500,
        })
        .toBeCloseTo(top, 0);
      await page.evaluate(() => (location.hash = "data"));
      await page.getByText("Withdraw consent", { exact: true }).press("Enter");
      await expect(page.locator(".device-line")).toContainText("cache deleted");
      await page.goBack();
      await expect(cells).toHaveCount(0);
      expect(stats.violations).toBe(0);
      expect(stats.exceptions).toBe(0);
      expect(stats.events).toBe(1);
      console.log("EC04 device verified", known);
      writeFileSync(
        join(out, "device.json"),
        JSON.stringify({
          events: stats.events,
          violations: stats.violations,
          exceptions: stats.exceptions,
          known,
          nestedReturn: true,
          withdrawn: true,
        }),
      );
    },
  );

test("controlled observable rounds and missing coverage in the production cell branch", async ({
  page,
}) => {
  // Isolated in a blank document. No credentials, history, network or app storage.
  const { build } = await import("esbuild");
  const bundle = await build({
    bundle: true,
    write: false,
    jsx: "automatic",
    format: "iife",
    define: { "process.env.NODE_ENV": '"production"' },
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
 import {createRoot} from "react-dom/client"
 import {RoundEvidence} from "./src/Heatmap"
 import {summarize} from "./src/device-tactics"
 const q={team:"A",compare:"",pid:"",agent:"",side:"",phase:"",round:0,ability:"",item:"",all:false,layer:"living",metric:"exposure"}
 function sample(round,x,pid="one",until=500000000){
 return {sid:"fixture",mapId:"m",round,pid,team:"A",agent:"",side:"Attack",duration:500000000,buy:null,plant:null,valid:true,events:[{t:0,index:round,state:2,xy:[x,0],from:0,until,time:"0"}]}
 }
 const rows=Array.from({length:10},(_,i)=>sample(i+1,i<4?0:200))
 rows.push(...[1,2,3].map(n=>sample(n,0,"two")))
 const partial=sample(11,400,"one",250000000)
 const cells=[summarize(rows,q)(0).cells[0],summarize([partial],q)(0).cells[0],summarize([...rows,partial],q)(0).cells.find(c=>c.x===400)]
 createRoot(document.querySelector("main")).render(cells.map((cell,i)=><RoundEvidence key={i} cell={cell} metric="exposure" start={0} page={()=>{}} jump={r=><button onClick={()=>document.title="Round "+r.round}>Round {r.round}</button>}/>))
 `,
    },
  });
  await page.setContent('<main class="ec"></main>');
  await page.addStyleTag({ path: "src/echocore/design-system/tokens.css" });
  await page.addStyleTag({ path: "src/echocore/app/entry.css" });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const branch = page.getByRole("region", { name: "Round frequency" });
  await expect(branch.first()).toContainText(
    "4 of 10 observable rounds (40.00%)",
    { timeout: 4000 },
  );
  await expect(branch.first()).toContainText("53.85% of player-time");
  await expect(branch.first().getByRole("button")).toHaveCount(4);
  await branch.first().getByText("Round 4", { exact: true }).click();
  await expect(page).toHaveTitle("Round 4");
  await expect(branch.nth(1)).toContainText("frequency unavailable");
  await expect(branch.nth(1)).toContainText("100.00% of player-time");
  await expect(branch.last()).toContainText(
    "0 of 10 observable rounds (0.00%)",
  );
});
