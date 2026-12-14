import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { enter, reflow } from "./journey";

test("local historical event detail and keyboard controls", async ({
  page,
}) => {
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

  await panel
    .getByRole("button", { name: "Inspect map and observations" })
    .press("Enter");
  await expect(panel).toContainText("Event-bound updates only");
  await panel
    .getByRole("button", { name: "Inspect event 1", exact: true })
    .press("Enter");
  const snap = panel.getByRole("region", { name: "State at an observation" });
  await expect(snap.locator("summary")).toHaveCount(10);
  await snap.locator("summary").first().press("Enter");
  await expect(snap).toContainText("precision");
  await reflow(page);
  await panel.getByRole("button", { name: "Next observations" }).press("Enter");
  await expect(snap).toHaveCount(0);
  await expect(panel.getByRole("button", { name: "First page" })).toBeEnabled();
  await expect(panel).toContainText("Event-bound updates only");
});
test("bounded public map and observation fallback", () => {
  const result = JSON.parse(
    execFileSync(process.execPath, ["phase4-observation-check.mjs", "local"], {
      encoding: "utf8",
      timeout: 65000,
    }),
  );
  expect(result.errors).toBe(0);
  expect(result.modes.length).toBe(6);
  const name = "native-edge-" + Date.now() + ".json";
  writeFileSync(
    "D:/ValorantIntelligenceData/benchmarks/" + name,
    JSON.stringify(result),
    { flag: "wx" },
  );
  console.log(name);
});
