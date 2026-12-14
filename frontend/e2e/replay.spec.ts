import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { enter, reflow } from "./journey";

async function prepare(page: import("@playwright/test").Page) {
  await enter(page, "/#explorer");
  await page
    .getByRole("combobox", { name: "Own team", exact: true })
    .selectOption({ label: "Cloud9 · GRID Starter" });
  await page.getByLabel("Series per team").selectOption("1");
  await page.getByText("Apply selection").press("Enter");
  await expect(page.locator(".scopebar")).toContainText("1/1");
  await page.getByRole("link", { name: "Data Center" }).press("Enter");
  const panel = page.getByRole("region", { name: "Telemetry quality" });
  await expect(panel).toContainText(
    /Living player coverage|Run Advanced Analysis to inspect/,
  );
  if (
    await panel
      .getByText("Run Advanced Analysis to inspect this sample")
      .isVisible()
  ) {
    await page
      .getByRole("link", { name: "Open Analysis Manager" })
      .press("Enter");
    await page.getByText("Run Advanced Analysis").press("Enter");
    await expect(page.getByText(/3 of 3/).first()).toBeVisible();
    await page.getByText("Review coverage").press("Enter");
  }
  await expect(panel).toContainText("Living player coverage");

  await page
    .getByRole("link", { name: "Match Center", exact: true })
    .press("Enter");
  await page
    .getByRole("link", { name: "Match Replay", exact: true })
    .press("Enter");
  const viewer = page.getByRole("region", { name: "Historical replay" });
  const lanes = viewer.getByRole("region", { name: "Replay participants" });
  const seek = viewer.getByRole("slider");
  await expect(lanes.locator("tbody tr")).toHaveCount(10);
  return { panel, viewer, lanes, seek };
}

test("private historical replay windows", async ({ page }) => {
  let reads = 0;
  page.on("request", (r) => {
    if (r.url().includes("/replay/windows?")) reads++;
  });
  const { panel, viewer, lanes, seek } = await prepare(page);
  const n = reads;
  await reflow(page);
  expect(n).toBe(reads);
  await lanes.getByRole("button").first().press("Enter");
  await expect(viewer).toContainText("State in feed order");
  await viewer.getByText("Close field detail").press("Enter");
  await viewer.getByLabel("Playback speed").selectOption("4");
  await viewer.getByRole("button", { name: "Next event" }).press("Enter");
  await expect(seek).toHaveValue("1");
  await viewer
    .getByRole("button", { name: "Play", exact: true })
    .press("Enter");
  await expect(viewer).toContainText(/Playing|Observation gap|End of round/);
  await seek.press("End");
  await expect(viewer).toContainText("Paused · End of round");
  await expect(viewer).not.toContainText("Step forward to continue.");
  await expect(
    viewer.getByRole("button", { name: "Next event" }),
  ).toBeDisabled();
  await seek.press("Home");
  await expect(seek).toHaveValue("0");
  const interrupt = (r: import("@playwright/test").Route) => r.abort();
  await page.route(/\/replay\/windows\?/, interrupt);
  await viewer.getByText("Next round").press("Enter");
  await expect(viewer).toContainText("Replay read interrupted");
  await page.unroute(/\/replay\/windows\?/, interrupt);
  await viewer.getByText("Retry window").press("Enter");
  await expect(lanes.locator("tbody tr")).toHaveCount(10);
  await expect(viewer).toContainText("Round 2");
  await page.route(
    /\/replay\/windows\?/,
    async (r) => {
      await new Promise((resolve) => setTimeout(resolve, 650));
      await r.continue().catch(() => {});
    },
    { times: 1 },
  );
  await viewer.getByText("Next round").press("Enter");
  await expect(viewer).toContainText("Loading replay window");
  await viewer.getByText("Previous round").press("Enter");
  await expect(lanes.locator("tbody tr")).toHaveCount(10);
  await expect(viewer).toContainText("Round 2");
  await seek.press("End");
  await seek.press("Home");
  await expect(lanes.locator("tbody tr")).toHaveCount(10);
  await panel.getByLabel("Map instance").selectOption({ index: 1 });
  await expect(lanes.locator("tbody tr")).toHaveCount(10);
  await expect(viewer).toContainText("Round 1");
  await reflow(page);
});
test("bounded public replay fallback", () => {
  const result = JSON.parse(
    execFileSync(process.execPath, ["phase4-replay.mjs", "local"], {
      encoding: "utf8",
      timeout: 65000,
    }),
  );
  expect(result.errors).toBe(0);
  expect(result.modes.length).toBe(6);
  const name = "replay-edge-" + Date.now() + ".json";
  writeFileSync(
    "D:/ValorantIntelligenceData/benchmarks/" + name,
    JSON.stringify(result),
    { flag: "wx" },
  );
  console.log(name);
});

test("bounded browser traversal of every map, round and window", async ({
  page,
}) => {
  test.setTimeout(120000);
  const { panel, viewer, lanes, seek } = await prepare(page);
  const maps = panel.getByLabel("Map instance");
  const rounds = panel.getByRole("combobox", { name: "Round", exact: true });
  const timeline = viewer.getByLabel(/Event timeline/);
  const rows = lanes.locator("tbody tr");
  const heap = () =>
    page.evaluate(
      () =>
        (performance as Performance & { memory?: { usedJSHeapSize: number } })
          .memory?.usedJSHeapSize ?? null,
    );
  const memory = [await heap()];
  const started = performance.now();
  const mapCount = await maps.locator("option").count();
  let inspected = 0,
    events = 0,
    pages = 0,
    plays = 0;
  const advance = async (action: () => Promise<unknown>) => {
    const read = page.waitForResponse(
      (r) => r.url().includes("/replay/windows?") && r.status() === 200,
    );
    await action();
    const r = await read;
    const response = await r.json();
    expect((await r.body()).length).toBeLessThanOrEqual(524288);
    expect(response.participants.length).toBe(10);
    await expect(rows).toHaveCount(10);
    await expect(viewer).toContainText("Round " + response.roundId + " ·");
    await expect(timeline).toHaveValue(String(response.start));
  };
  for (let map = 0; map < mapCount; map++) {
    if (map) await advance(() => maps.selectOption({ index: map }));
    const total = (await rounds.locator("option").count()) - 1;
    for (let n = 0; n < total; n++) {
      if (n) await advance(() => viewer.getByText("Next round").press("Enter"));
      const size = Number(await seek.getAttribute("max")) + 1;
      let seen = 0;
      while (seen < size) {
        const chunk = await timeline.locator("option").count();
        expect(chunk).toBeGreaterThan(0);
        expect(chunk).toBeLessThanOrEqual(100);
        await timeline.selectOption({ index: chunk - 1 });
        seen += chunk;
        pages++;
        await expect(seek).toHaveValue(String(seen - 1));
        if (seen < size)
          await advance(() => viewer.getByText("Next event").press("Enter"));
      }
      expect(seen).toBe(size);
      events += size;
      inspected++;
      if (!n) {
        for (let attempt = 0; attempt < 2; attempt++) {
          await seek.press("Home");
          await expect(rows).toHaveCount(10);
          await viewer
            .getByRole("button", { name: "Play", exact: true })
            .press("Enter");
          await expect(viewer).toContainText(/Playing|Observation gap/);
          await seek.press("ArrowRight");
          await expect(viewer).toContainText("Paused");
          plays++;
        }
      }
    }
    memory.push(await heap());
  }
  expect({ mapCount, inspected, events }).toEqual({
    mapCount: 3,
    inspected: 61,
    events: 5389,
  });
  const result = {
    mapCount,
    inspected,
    events,
    plays,
    pages,
    memory,
    ms: Math.round(performance.now() - started),
  };
  writeFileSync(
    "D:/ValorantIntelligenceData/benchmarks/replay-traversal-" +
      Date.now() +
      ".json",
    JSON.stringify(result),
    { flag: "wx" },
  );
});
