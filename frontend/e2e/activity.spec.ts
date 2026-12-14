import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
async function login(page: Page) {
  await page.goto("/#analysis");
  await page
    .getByLabel("Access code")
    .fill(
      readFileSync(
        "D:/ValorantIntelligenceData/browser.private",
        "utf8",
      ).trim(),
    );
  await page.getByLabel("Access code").press("Enter");
  await expect(page.getByText("Run analysis", { exact: true })).toBeVisible();
}
async function run(page: Page, partial = false) {
  await page.getByLabel("First team").selectOption("vct:LOUD");
  await page.getByLabel("Second team").selectOption("vct:Team Vitality");
  if (partial) await page.getByLabel("Include utility").check();
  const accepted = page.waitForResponse(
    (r) => r.url().endsWith("/jobs") && r.status() === 202,
  );
  await page.getByText("Run analysis", { exact: true }).press("Enter");
  return (await (await accepted).json()).id as string;
}
test("scoped closure and keyboard history", async ({ page, context }) => {
  await login(page);
  const id = await run(page);
  await page.close();
  await new Promise((done) => setTimeout(done, 4000));
  const next = await context.newPage();
  await next.goto("/#analysis");
  const area = next.getByRole("region", { name: "Advanced analysis" });
  await expect(area.getByLabel("Analysis history")).toHaveValue(id);
  await expect(area.getByText(/4 of 4 steps saved/)).toBeVisible();
  const rows = area.locator("tbody tr");
  await expect(rows).toHaveCount(4);
  const before = await rows.allTextContents();
  await expect(area.locator(".toast")).toContainText(id.slice(0, 8));
  await next.getByLabel("Appearance").selectOption("light");
  await expect(area.locator(".toast")).toContainText(id.slice(0, 8));
  await next.setViewportSize({ width: 360, height: 820 });
  expect(
    await next.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  const button = area.getByRole("button", { name: /Notifications/ });
  await button.press("Enter");
  const dialog = next.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("Appearance").selectOption("dark");
  await expect(next.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(dialog).toBeVisible();
  await dialog.getByText("Mark read", { exact: true }).first().press("Enter");
  await expect(dialog.locator(".record").first()).toContainText("Read");
  await next.keyboard.press("Escape");
  await expect(button).toBeFocused();
  expect(await rows.allTextContents()).toEqual(before);
  const href = await area.locator("tbody a").first().getAttribute("href");
  expect((await next.request.get(href!)).status()).toBe(200);
  await next.reload();
  await expect(next.getByLabel("Analysis history")).toHaveValue(id);
  await expect(next.locator(".toast")).toHaveCount(0);
});
test("reconnect and tab claim preserve the active scope", async ({
  page,
  context,
}) => {
  await login(page);
  const second = await context.newPage();
  await second.goto("/#analysis");
  await expect(second.getByText("Run analysis", { exact: true })).toBeVisible();
  await page.bringToFront();
  const id = await run(page, true);
  const picker = page.getByLabel("Appearance");
  const history = page.getByLabel("Analysis history");
  await expect(history).toHaveValue(id);
  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByText(/Updates interrupted/)).toBeVisible();
  await picker.focus();
  await picker.selectOption("light");
  await expect(picker).toBeFocused();
  await context.setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(
    page.getByText(/Partially completed · 4 of 4 steps saved/),
  ).toBeVisible();
  await expect(picker).toBeFocused();
  await expect(
    second.getByText(/Partially completed · 4 of 4 steps saved/),
  ).toBeVisible();
  const pop = async (p: Page) =>
    p
      .locator(".toast")
      .filter({ hasText: id.slice(0, 8) })
      .count();
  await expect
    .poll(async () => (await pop(page)) + (await pop(second)))
    .toBe(1);
  await page.setViewportSize({ width: 360, height: 800 });
  for (const mode of ["dark", "light"]) {
    let requests = 0;
    const record = () => {
      requests++;
    };
    page.on("request", record);
    await picker.selectOption(mode);
    await expect(history).toHaveValue(id);
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBe(true);
    page.off("request", record);
    expect(requests).toBe(0);
  }
});
