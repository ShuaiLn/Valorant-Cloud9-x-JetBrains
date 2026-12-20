import { test, expect } from "@playwright/test";

test.skip(!process.env.STUDY_SESSION, "Requires an isolated local participant");
test("local cohorts, exact coordination, revision recovery and history", async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(125000);
  expect(baseURL).toMatch(/^http:\/\/127\.0\.0\.1:5173\/?$/);
  const unauthorized: string[] = [];
  await context.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (
      u.origin !== new URL(baseURL!).origin ||
      /generate|interpretations|ai\/test|sync\//.test(u.pathname)
    ) {
      unauthorized.push("blocked");
      return r.abort();
    }
    return r.continue();
  });
  await page.goto("/");
  await page.getByLabel("Access code").fill(process.env.STUDY_SESSION!);
  await page.getByLabel("Access code").press("Enter");
  await page.locator('nav a[href="#lab"]').press("Enter");
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await expect(
    page.getByText(/GRID Starter · Verified round scores/),
  ).toBeVisible();
  const selection = page.getByLabel("Prediction task");
  await selection.selectOption("match");
  await expect(page.getByText(/13 additional outcomes reserved/)).toBeVisible();
  await expect(
    page.getByText(/794 eligible observations across 794/),
  ).toBeVisible();
  await selection.selectOption("landing");
  await expect(
    page.getByText(/0 eligible observations across 0/),
  ).toBeVisible();
  await selection.selectOption("map");
  await expect(
    page.getByText(/1,?926 eligible observations across 794/),
  ).toBeVisible();
  const pane = page.getByLabel("Practical comparisons");
  await expect(
    pane.getByText(/76.48% round outcome test accuracy/),
  ).toBeVisible();
  await expect(pane.getByText(/On time .* of 256/)).toBeVisible();
  await pane.getByText(/Comparable earlier scenarios/).press("Enter");
  await expect(
    pane.getByRole("button", { name: /Review #/ }).first(),
  ).toBeVisible();
  await pane.getByText("Ability sequences and timing").press("Enter");
  await expect(
    pane.getByText(/Independent chronological reference check/),
  ).toBeVisible();
  await pane.getByText(/Experimental movement estimates/).press("Enter");
  await expect(pane.getByText(/20 s · 16 endpoints/)).toBeVisible();
  await pane.getByLabel("Manual charges").press("Home");
  await expect(pane.getByText(/No charge available/)).toBeVisible();
  await pane.getByLabel("Manual charges").press("ArrowRight");
  await pane.getByLabel("Placement X").press("End");
  await pane.getByLabel("Schematic time").press("End");
  await expect(pane.locator("svg circle")).toHaveCount(1);
  await pane.getByLabel("Schematic time").press("Home");
  await expect(pane.locator("svg circle")).toHaveCount(2);
  await pane.getByLabel("Route delay").press("ArrowRight");
  await pane.getByLabel(/Dark Cover additional charge/).check();
  await expect(pane.getByText(/3350 left/)).toBeVisible();
  await pane.getByRole("button", { name: "Pin basket" }).press("Enter");
  await pane.getByRole("button", { name: "Clear basket" }).click();
  await expect(pane.getByText(/Change in balance 150/)).toBeVisible();
  await pane.getByRole("link", { name: "Read current coaching brief" }).click();
  const localBrief = page.getByLabel("Local briefing");
  await expect(localBrief.getByText(/delay 0.25 s/)).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(localBrief).toBeHidden();
  await page.emulateMedia({ media: "screen", reducedMotion: "reduce" });
  await page.locator('nav a[href="#lab"]').click();
  await expect(pane.getByText(/On time .* of 256/)).toBeVisible();
  await pane
    .getByText(/Teams, composition and recurring patterns/)
    .press("Enter");
  await expect(pane.getByText(/Same lineup in this game/)).toHaveCount(2);
  await pane.getByText(/Observed team patterns/).press("Enter");
  await pane.getByText(/Experimental movement estimates/).press("Enter");
  await pane.getByText(/Ranked moments/).press("Enter");
  await pane
    .getByRole("button", { name: /points/ })
    .first()
    .press("Enter");
  await expect(
    pane.getByText(/76.48% round outcome test accuracy/),
  ).toBeVisible();
  await pane.getByLabel("Alternative connection").selectOption({ index: 0 });
  await pane.getByText(/Model comparison and feasibility/).press("Enter");
  await selection.selectOption("map");
  for (const [width, theme] of [
    [360, "dark"],
    [768, "light"],
    [1366, "dark"],
  ] as const) {
    await page.setViewportSize({ width, height: 800 });
    await page.locator(".brand select").selectOption(theme);
    await expect(page.getByText(/Session-valid map index/)).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
  }
  await page.getByText(/Lineups and equipment/).press("Enter");
  await btn("Add ability").first().click();
  await page.getByLabel("Ability 1", { exact: true }).first().fill("Practice");
  await page.getByLabel("Charges", { exact: true }).first().fill("1");
  await page.getByText(/Coordinate ability reservations/).click();
  await btn("Reserve a charge").click();
  await btn("Reserve a charge").click();
  await btn("Save baseline").press("Enter");
  await expect(btn("Run exercise")).toBeEnabled();
  await btn("Run exercise").press("Enter");
  await expect(page.getByText(/short by 1 charge/)).toBeVisible({
    timeout: 30000,
  });
  await btn("Pin baseline").press("Enter");
  await btn("Remove request 2").click();
  await page.getByLabel("Maximum offset (s)", { exact: true }).fill("2");
  await btn("Save alternative").press("Enter");
  await expect(btn("Run exercise")).toBeEnabled();
  await btn("Run exercise").press("Enter");
  await expect(page.getByText(/Exact share ready/)).toBeVisible({
    timeout: 30000,
  });
  await page.getByText(/Timing sensitivity at/).press("Enter");
  await expect(page.getByText(/zero offset .*2 s offset/)).toBeVisible();
  await page.locator('nav a[href="#analysis"]').press("Enter");
  const trigger = page.locator("#notice-trigger");
  await expect(trigger).toBeVisible();
  await trigger.focus();
  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByText(/Updates interrupted/)).toBeVisible();
  await context.setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(page.getByText(/Updates interrupted/)).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.press("Enter");
  const modal = page.getByRole("dialog", { name: "Notification center" });
  await expect(modal.locator(".record")).toHaveCount(2);
  await modal.getByRole("button", { name: "Mark read" }).first().press("Enter");
  await expect(
    modal.getByRole("button", { name: "Read", exact: true }),
  ).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.reload();
  await page.locator("#notice-trigger").press("Enter");
  await expect(modal.locator(".record")).toHaveCount(2);
  await expect(
    modal.getByRole("button", { name: "Read", exact: true }),
  ).toHaveCount(1);
  await expect(page.locator(".toast")).toHaveCount(0);
  expect(unauthorized).toEqual([]);
});
