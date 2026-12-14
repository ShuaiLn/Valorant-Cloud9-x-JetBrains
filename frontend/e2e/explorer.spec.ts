import { test, expect } from "@playwright/test";
import { enter, reflow } from "./journey";
test("two independent samples, filters and continuation", async ({ page }) => {
  await enter(page, "/#explorer");
  await page.getByRole("combobox", {name:"Own team",exact:true}).selectOption("vct:LOUD");
  await page
    .getByRole("combobox",{name:"Opponent",exact:true})
    .selectOption("vct:Team Vitality");
  await page.getByLabel("Series per team").selectOption("5");
  await page.getByText("Apply selection").press("Enter");
  await expect(page.locator(".scopebar")).toContainText("3/5");
  await expect(page.locator(".scopebar")).toContainText("5/5");
  await reflow(page);
  const snapshot = await page.locator(".scopebar").textContent();
  await page.getByText("Global filters").press("Enter");
  await page.getByLabel("From", { exact: true }).fill("2026-12-20");
  await page.getByLabel("Through").fill("2026-01-01");
  await page.getByText("Apply selection").press("Enter");
  await expect(page.getByRole("alert")).toContainText("Check dates");
  expect(await page.locator(".scopebar").textContent()).toEqual(snapshot);
  await page.getByLabel("Through").fill("");
  await page.getByLabel("From", { exact: true }).fill("");
  await page.route("**/scopes/resolve", async (route) => {
    const real = await route.fetch();
    const data = await real.json();
    data.teams["vct:LOUD"].modules.Results.canExpand = true;
    await route.fulfill({ json: data });
  });
  await page.getByText("Apply selection").press("Enter");
  await page.getByText("Expand Search").press("Enter");
  await expect(page.getByText("Expand Search")).toHaveCount(0);
  await expect(page.locator(".scopebar")).toContainText("3/5");
  await page.getByText("View Overview").press("Enter");
  await expect(page.locator(".scopebar")).toContainText("5/5");
});
