import { expect, test } from "@playwright/test";
import { enter, reflow } from "./journey";
test("comparison and radar retain evidence", async ({ page }) => {
  const start = Date.now();
  await enter(page);
  await page.getByText("Compare latest five").press("Enter");
  const table = page.getByRole("region", { name: "Win rates", exact: true });
  await expect(table).toContainText("LOUD");
  await expect(page.locator(".plot svg")).toBeVisible();
  console.log("Comparison ms", Date.now() - start);
  const rows = await table.innerText();
  await reflow(page);
  expect(await table.innerText()).toEqual(rows);
  await page.locator(".dash a[href='#team']").press("Enter");
  await expect(page.locator(".plot svg")).toBeVisible();
  await page.setViewportSize({ width: 1366, height: 880 });
  await page.mouse.move(0, 0);
  const chart = page.locator(".plot");
  const shot = await chart.screenshot();
  const picker = page.locator(".brand select");
  const calls: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (
      path.includes("/analysis/") ||
      path.includes("/scopes/") ||
      path.endsWith("/jobs")
    )
      calls.push(path);
  });
  await picker.focus();
  await picker.selectOption("system");
  for (const mode of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: mode });
    await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
    await expect
      .poll(async () => shot.equals(await chart.screenshot()))
      .toBe(mode === "dark");
    await expect(picker).toBeFocused();
    expect(await table.innerText()).toEqual(rows);
  }
  await page.locator(".brand select").selectOption("light");
  await expect
    .poll(async () => shot.equals(await chart.screenshot()))
    .toBeFalsy();
  await page.locator(".brand select").selectOption("dark");
  await expect
    .poll(async () => shot.equals(await chart.screenshot()))
    .toBeTruthy();
  await reflow(page);
  expect(calls).toEqual([]);
  expect(await table.innerText()).toEqual(rows);
  await expect(
    page.getByRole("region", { name: "Head-to-head" }).locator("a"),
  ).toHaveCount(2);
});
