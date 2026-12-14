import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { enter, reflow } from "./journey";

test("historical utility and in-game possession", async ({ page }) => {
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
    .getByRole("link", { name: "Tactical Map", exact: true })
    .press("Enter");
  await page
    .getByRole("link", { name: "Utility Analysis", exact: true })
    .press("Enter");
  const casts = page.getByRole("region", { name: "Cast history" });
  await expect(casts).toContainText("Cast evidence");
  const cast = casts.locator("li button").first();
  await cast.press("Enter");
  await expect(casts).toContainText("Landing unknown");
  await expect(casts.locator("canvas")).toHaveCount(0);
  await casts
    .locator("summary")
    .filter({ hasText: "Event-state XY" })
    .first()
    .press("Enter");
  await casts.locator(".profile-grid button").first().press("Enter");
  await expect(casts.locator("[aria-live=polite]").first()).toContainText(
    "Rounds",
  );
  await reflow(page);
  await page
    .getByRole("link", { name: "Operator Profiler", exact: true })
    .press("Enter");
  const history = page.getByRole("region", { name: "Equipment history" });
  await expect(history).toContainText("Possession timeline");
  if (await history.locator("li button").count()) {
    await history.locator("li button").first().press("Enter");
    await expect(history).toContainText("Selection Unknown");
  }
  await reflow(page);
});
test("bounded public profile fallback", () => {
  const result = JSON.parse(
    execFileSync(process.execPath, ["phase4-profiles.mjs", "local"], {
      encoding: "utf8",
      timeout: 65000,
    }),
  );
  expect(result.errors).toBe(0);
  expect(result.modes.length).toBe(6);
  const name = "profiles-edge-" + Date.now() + ".json";
  writeFileSync(
    "D:/ValorantIntelligenceData/benchmarks/" + name,
    JSON.stringify(result),
    { flag: "wx" },
  );
  console.log(name);
});
