import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { enter, reflow } from "./journey";

test("private field counts drill down without adding a hosted layer", async ({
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
  const response = page.waitForResponse(
    (r) =>
      r.url().includes("/quality?") &&
      r.url().includes("playerId=") &&
      r.status() === 200,
  );
  await panel
    .getByRole("combobox", { name: "Round", exact: true })
    .selectOption("1");
  await panel
    .getByRole("combobox", { name: "Player rows", exact: true })
    .selectOption({ index: 1 });
  const report = (await (await response).json()).maps[0];
  expect(report.bins.eligible).toBeGreaterThan(0);
  expect(report.bins.exact).toBeLessThanOrEqual(report.bins.bounded);
  await panel.locator("summary").press("Enter");
  await expect(panel).toContainText("Within the preceding 250 ms");
  await reflow(page);
});

test("record local interaction timings and contrast on the public cohort", () => {
  const run = JSON.parse(
    execFileSync(process.execPath, ["phase4.mjs", "local"], {
      encoding: "utf8",
      timeout: 65000,
    }),
  );
  expect(run.errors).toBe(0);
  expect(run.modes).toHaveLength(6);
  expect(
    run.samples.every((v: { renderMs: number }) => v.renderMs < 100),
  ).toBeTruthy();
  const name = "phase4-edge-" + Date.now() + ".json";
  writeFileSync(
    "D:/ValorantIntelligenceData/benchmarks/" + name,
    JSON.stringify(run),
    { flag: "wx" },
  );
  console.log(name);
});

test("inspect partial telemetry and follow only the selected evidence", async ({
  page,
}) => {
  await enter(page);
  await page.getByText("Compare latest five").press("Enter");
  await expect(page.locator(".scopebar")).toContainText("3/5");
  let calls = 0;
  page.on("request", (r) => {
    if (r.url().includes("/quality?")) calls++;
  });
  await page.getByRole("link", { name: "Data Center" }).press("Enter");
  const panel = page.getByRole("region", { name: "Telemetry quality" });
  const table = panel.getByRole("region", { name: "Observation quality" });
  await expect(table).toContainText("Round result");
  await expect(table.getByRole("row", { name: /Position / })).toContainText(
    "Unknown",
  );
  const before = calls;
  await reflow(page);
  expect(calls).toBe(before);
  await table.focus();
  await expect(table).toBeFocused();
  await panel
    .getByRole("button", { name: "Inspect field evidence" })
    .press("Enter");
  await expect(
    panel.getByRole("link", { name: /Source record/ }),
  ).toHaveAttribute("href", /^\/api\/v1\/evidence\/vct-/);
  await panel.getByLabel("Team sample").selectOption({ index: 1 });
  await expect(panel).toContainText("5/5 selected");
  await panel
    .getByRole("combobox", { name: "Round", exact: true })
    .selectOption("1");
  await expect(
    table
      .getByRole("row", { name: /Round result/ })
      .locator("td")
      .nth(3),
  ).toHaveText("1");
  await panel.getByRole("button", { name: "Refresh coverage" }).press("Enter");
  await expect(table).toContainText("Not in this round projection");
});
