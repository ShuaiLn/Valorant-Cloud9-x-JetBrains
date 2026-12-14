import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { enter, reflow } from "./journey";

test("historical cast, absent stages and unlinked status", async ({ page }) => {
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

  const layer = page.getByRole("region", { name: "Utility stages" });
  await layer.getByRole("button", { name: "Ability lifecycle" }).press("Enter");
  await expect(layer).toContainText("Unknown stages");
  await expect(layer).toContainText("Spatial footprint unavailable");
  await expect(layer.locator("svg")).toHaveCount(0);
  await reflow(page);
  await layer
    .getByRole("button", { name: "Interaction evidence" })
    .press("Enter");
  await expect(layer).toContainText("Directly linked interactions · 0");
  await layer.locator("summary").last().press("Enter");
  await reflow(page);
  // Isolated rendering fixture after the genuine observations and denial checks.
  await page.route("**/abilities/*/lifecycle?*", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.data.shapes = [
      "Observed boundary",
      "Verified mechanics",
      "Estimated envelope",
    ].map((evidence, i) => ({
      eventId: "fixture" + i,
      shape: "Circle",
      basis: "normalized-atlas",
      floor: "A",
      anchor: [0.4 + i * 0.1, 0.4],
      radius: 0.1,
      evidence,
      tickNs: String(10 + i),
      endNs: String(11 + i),
    }));
    await route.fulfill({ response, json: body });
  });
  await layer.getByRole("button", { name: "Ability lifecycle" }).press("Enter");
  await expect(layer.locator("circle")).toHaveAttribute("cx", "0.4");
  await layer.getByLabel("Effect time").selectOption("1");
  await expect(layer.locator("circle")).toHaveAttribute("cx", "0.5");
  await layer.getByLabel("Effect time").selectOption("2");
  await expect(layer.getByRole("img")).toHaveAccessibleName(
    "Estimated envelope Circle",
  );
  await layer.getByRole("button", { name: "Effect boundary" }).press("Enter");
  await expect(layer.locator("svg")).toHaveCount(0);
});
test("bounded public ability stage fallback", () => {
  const result = JSON.parse(
    execFileSync(process.execPath, ["phase4-lifecycle.mjs", "local"], {
      encoding: "utf8",
      timeout: 65000,
    }),
  );
  expect(result.errors).toBe(0);
  expect(result.modes.length).toBe(6);
  const name = "lifecycle-edge-" + Date.now() + ".json";
  writeFileSync(
    "D:/ValorantIntelligenceData/benchmarks/" + name,
    JSON.stringify(result),
    { flag: "wx" },
  );
  console.log(name);
});
