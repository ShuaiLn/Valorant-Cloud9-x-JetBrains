import { test, expect } from "@playwright/test";
import { enter, reflow } from "./journey";
test("shell navigation, keyboard and session boundary", async ({ page }) => {
  await enter(page);
  await page.getByRole("link", { name: "Data Center" }).press("Enter");
  await expect(page.locator(".page-title h1")).toHaveText("Data Center");
  await page.getByText("Integration availability").press("Enter");
  await expect(
    page
      .getByText("VCT Reference", { exact: true })
      .first()
      .or(page.getByText("GRID Open Access", { exact: true }).first())
      .first(),
  ).toBeVisible();
  await reflow(page);
  await expect(page).toHaveURL(/#data$/);
  await page.getByText("Navigation", { exact: true }).press("Enter");
  await page
    .getByRole("link", { name: "Analysis Manager", exact: true })
    .press("Enter");
  await expect(page.locator(".page-title h1")).toHaveText("Analysis Manager");
  await page.getByLabel("First team").selectOption("vct:LOUD");
  await reflow(page);
  await expect(page.getByLabel("First team")).toHaveValue("vct:LOUD");
  await page.evaluate(() => window.dispatchEvent(new Event("session-ended")));
  await expect(page.getByText(/session ended/)).toBeVisible();
  await expect(page.locator(".workspace")).toHaveCount(0);
});
