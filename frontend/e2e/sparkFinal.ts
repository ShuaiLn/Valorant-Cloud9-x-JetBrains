import { expect, type Page } from "@playwright/test";
import { deviceJourney } from "./deviceJourney";

// One uninterrupted workspace. Collect only counts and the checked cursor.
export async function verifyFinal(
  page: Page,
  capture: (name: string) => Promise<void>,
) {
  const base = "https://127.0.0.1:5173";
  const count = page.viewportSize()!.width < 800 ? 1 : 3;
  const stats = await deviceJourney(page.context(), page, base, count, false, {});
  const replay = page.locator(".ec-replay");
  const press = (name: string) =>
    replay.getByRole("button", { name, exact: true }).press("Enter");
  const dialog = page.getByRole("dialog");
  const finding = page
    .locator(".ec-findings[aria-label]:visible .ec-finding-link")
    .first();
  await expect(finding).toBeVisible();
  expect(stats.events).toBe(count);
  expect(await stats.paired()).toBe(true);
  const cursor = await replay.getAttribute("data-index");
  const header = page.locator(".ec-match-open");
  const origin = await header.getAttribute("aria-label");
  await press("Spatial");
  await replay.locator(".sp-person:enabled").first().press("Enter");
  await replay.getByRole("slider", { name: "Start" }).press("ArrowRight");
  await replay.getByLabel("Exact life only").click();
  await press("Formation");
  await expect(replay.locator('[data-mode="Formation"]')).toBeVisible();
  await press("Heatmap");
  await replay.locator(".sp-plot>canvas").first().press("Home");
  await expect(replay.locator(".sp-value")).toBeVisible();
  await page.keyboard.press("Escape");
  await press("Replay");
  await expect(replay).toHaveAttribute("data-index", cursor!);
  await finding.press("Enter");
  await expect(dialog.getByText("Finding Detail")).toBeVisible();
  const examples = dialog.locator(".ec-examples button:enabled");
  expect(await examples.count()).toBeGreaterThan(0);
  await examples.last().click();
  await dialog.getByText("Add to briefing").click();
  const target =
    Number((await dialog.innerText()).match(/Event (\d+)/)?.[1]) - 1;
  expect(target).toBeGreaterThanOrEqual(0);
  expect(stats.events).toBe(count);
  await dialog.getByText("View Replay", { exact: true }).press("Enter");
  await expect(replay).toHaveAttribute("data-index", String(target));
  const changed = (await header.getAttribute("aria-label")) !== origin;
  const visits = stats.events;
  expect(visits).toBeLessThanOrEqual(count + Number(changed));
  await press("YouTube");
  await expect(dialog.getByText(/No authorized recording/)).toBeVisible();
  await press("Return to analytics");
  await expect(replay).toHaveAttribute("data-index", String(target));
  await page
    .getByRole("button", { name: /^Return to / })
    .first()
    .press("Enter");
  await expect(dialog.getByText("Finding Detail")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(finding).toBeFocused();
  await expect(replay).toHaveAttribute("data-index", cursor!);
  await expect(header).toHaveAttribute("aria-label", origin!);
  const returned = stats.events;
  expect(returned).toBeLessThanOrEqual(visits + Number(changed));
  const intel = page.locator(".ec-intel");
  await intel.getByRole("tab", { name: "Utility Analysis" }).click();
  const bars = intel.locator(".uc-chart button");
  await expect(bars).toHaveCount(3);
  const slider = intel.getByLabel("Sequence Slider");
  const original = Number(
    await intel.locator(".uc-detail").getAttribute("data-original"),
  );
  const graphs = Number(await slider.getAttribute("max"));
  expect(original).toBeGreaterThanOrEqual(graphs);
  const windows = [];
  for (const i of [0, 1, 2]) {
    const bar = bars.nth(i);
    const fraction = (await bar.getAttribute("aria-label"))!.match(
      /(\d+)\/(\d+)/,
    )!;
    const successes = Number(fraction[1]),
      eligible = Number(fraction[2]);
    expect(eligible).toBeGreaterThanOrEqual(successes);
    await bar.hover();
    await bar.press("Space");
    await expect(bar).toHaveAttribute("aria-pressed", "true");
    await expect(intel.locator(".uc-meta span")).toContainText(fraction[0]);
    await expect(slider).toHaveAttribute("max", String(successes));
    windows.push({ successes, eligible });
  }
  await bars.last().press("Enter");
  await expect(slider).toHaveAttribute("max", String(graphs));
  const density = intel.locator(".uc-density canvas[tabindex]");
  await density.press("Home");
  await expect(intel.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(replay).toHaveAttribute("data-index", cursor!);
  await expect(
    page.getByText(/Camera & Layers|Device access ended|Cast history/),
  ).toHaveCount(0);
  await capture("integrated-utility");
  const viewport = page.viewportSize()!;
  const requests = stats.requests;
  // Desktop 200% reflow and phone rotation, with the same open workspace.
  await page.setViewportSize(
    count > 1 ? { width: 720, height: 450 } : { width: 800, height: 360 },
  );
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await bars.first().scrollIntoViewIfNeeded();
  await capture("integrated-reflow");
  await page.setViewportSize(viewport);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(replay).toHaveAttribute("data-index", cursor!);
  expect(stats.requests).toBe(requests);
  const ability = intel.getByRole("button", { name: /^Ability ·/ });
  const options = dialog.getByRole("option");
  const all = await ability.getAttribute("aria-label");
  for (let i = 0; i < 2; i++) {
    if (await page.evaluate(() => navigator.maxTouchPoints > 0))
      await ability.tap();
    else await ability.press("Space");
    await options.nth(1).click();
    await expect(ability).not.toHaveAttribute("aria-label", all!);
    await ability.press("Enter");
    await options.first().click();
    await expect(ability).toHaveAttribute("aria-label", all!);
    await expect(slider).toHaveAttribute("max", String(graphs));
    await expect(intel.locator(".uc-detail")).toHaveAttribute(
      "data-original",
      String(original),
    );
    for (const [n, { successes, eligible }] of windows.entries())
      await expect(bars.nth(n)).toHaveAttribute(
        "aria-label",
        new RegExp(`\\(${successes}/${eligible}\\)`),
      );
  }
  await expect(replay).toHaveAttribute("data-index", cursor!);
  expect(await stats.paired()).toBe(true);
  expect(stats.exceptions + stats.violations).toBe(0);
  expect(stats.events).toBe(returned);
  return {
    count,
    cursor,
    target,
    original,
    graphs,
    windows,
    changed,
    visits,
    returned,
    events: stats.events,
  };
}
