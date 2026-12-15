import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { enter, reflow } from "./journey";

test("private movement coverage and event tracks", async ({ page }) => {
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

  const tracks = panel.getByRole("region", { name: "Round analysis" });
  await tracks
    .getByRole("button", { name: "Movement", exact: true })
    .press("Enter");
  await expect(tracks).toContainText("Raw source grid");
  await expect(tracks.getByLabel("Time zoom")).toBeVisible();
  await tracks.getByLabel("Time zoom").press("ArrowRight");
  await tracks.getByLabel("Pan timeline").press("End");
  await tracks.getByLabel("Sampling bin").selectOption("500");
  await tracks
    .getByRole("button", { name: "Heatmap", exact: true })
    .press("Enter");
  await expect(tracks).toContainText("Source grid");
  await reflow(page);
  await tracks.getByRole("button", { name: "Combat events" }).press("Enter");
  await expect(tracks).toContainText("First opposing damage");
  await tracks.getByRole("button", { name: "Spike timeline" }).press("Enter");
  await expect(tracks).toContainText("Recorded terminal state");
});
test("bounded public event and movement fallback", () => {
  const result = JSON.parse(
    execFileSync(process.execPath, ["phase4-tracks.mjs", "local"], {
      encoding: "utf8",
      timeout: 65000,
    }),
  );
  expect(result.errors).toBe(0);
  expect(result.modes.length).toBe(6);
  const name = "tracks-edge-" + Date.now() + ".json";
  writeFileSync(
    "D:/ValorantIntelligenceData/benchmarks/" + name,
    JSON.stringify(result),
    { flag: "wx" },
  );
  console.log(name);
});

test("synthetic calibrated density retains layers and gaps", async ({
  page,
}) => {
  await page.route("**/movement?*", async (route) => {
    const u = new URL(route.request().url());
    const base = {
      id: "p",
      team: "t",
      time: "synthetic",
      action: "update",
      segment: 1,
    };
    await route.fulfill({
      json: {
        scopeId: u.searchParams.get("scopeId"),
        matchId: u.searchParams.get("matchId"),
        roundId: 1,
        nextCursor: null,
        reason: "Synthetic",
        coverage: { records: 3 },
        records: [
          { ...base, eventId: "x", point: [0.2, 0.2] },
          { ...base, eventId: "y", point: [0.5, 0.5], linked: true },
          {
            ...base,
            eventId: "z",
            point: [0.7, 0.7],
            linked: false,
            segment: 2,
          },
        ],
        summary: {
          mappedSeconds: 1,
          observedSeconds: 1,
          cells: [{ x: 1, y: 1, seconds: 1, fraction: 1 }],
        },
      },
    });
  });
  await enter(page, "/#explorer");
  await page
    .getByRole("combobox", { name: "Own team", exact: true })
    .selectOption("vct:LOUD");
  await page.getByLabel("Series per team").selectOption("1");
  await page.getByText("Apply selection").press("Enter");
  await expect(page.locator(".scopebar")).toContainText("1/1");
  await page.getByRole("link", { name: "Data Center" }).press("Enter");
  const tracks = page.getByRole("region", { name: "Round analysis" });
  await tracks
    .getByRole("button", { name: "Movement", exact: true })
    .press("Enter");
  const area = tracks.getByRole("region", { name: "Calibrated density" });
  await expect(area.locator("canvas")).toBeVisible();
  await expect(area.getByLabel("Visualization")).toHaveValue("kde");
  await expect(area.getByLabel("Evidence markers")).not.toBeChecked();
  const btn = area.getByRole("button", { name: "Associations" });
  await expect(btn).toHaveAttribute("aria-pressed", "false");
  await btn.press("Enter");
  await expect(btn).toHaveAttribute("aria-pressed", "true");
  await btn.press("Enter");
  await expect(btn).toHaveAttribute("aria-pressed", "false");
  await reflow(page);
  await expect(btn).toHaveAttribute("aria-pressed", "false");
});
