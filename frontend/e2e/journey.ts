import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
export async function enter(page: Page, path = "/") {
  await page.goto(path);
  const code = page.getByLabel("Access code");
  await code.fill(
    readFileSync("D:/ValorantIntelligenceData/browser.private", "utf8").trim(),
  );
  await code.press("Enter");
  await expect(page.locator(".page-title")).toBeVisible();
}
export async function reflow(page: Page) {
  for (const width of [1366, 360]) {
    await page.setViewportSize({ width, height: 840 });
    for (const mode of ["light", "dark"]) {
      const picker = page.locator(".brand select");
      await picker.focus();
      await picker.selectOption(mode);
      await expect(picker).toBeFocused();
      await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
      expect(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      ).toBeTruthy();
    }
  }
}
