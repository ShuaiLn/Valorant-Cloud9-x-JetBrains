import { expect, test } from "@playwright/test";
import { enter } from "./journey";

test("highest measured map volume · raw coverage and timeline controls", async ({
  page,
}) => {
  await enter(page, "/#explorer");
  await page
    .getByRole("combobox", { name: "Own team", exact: true })
    .selectOption({ label: "SEN Otters · GRID Starter" });
  await page.getByLabel("Series per team").selectOption("3");
  await page.getByText("Apply selection").press("Enter");
  await expect(page.locator(".scopebar")).toContainText("3/3");
  await page.getByRole("link", { name: "Data Center" }).press("Enter");
  const quality = page.getByRole("region", { name: "Telemetry quality" });
  await quality.getByLabel("Historical series").selectOption("1");
  const select = quality.getByLabel("Map instance");
  const options = select.locator("option");
  await expect(select).toBeVisible();
  const map = await options
    .filter({ hasText: /haven/i })
    .first()
    .getAttribute("value");
  expect(map).toBeTruthy();
  await select.selectOption(map!);
  await expect(quality.getByRole("heading", { name: /haven/i })).toBeVisible();
  await quality
    .getByRole("combobox", { name: "Round", exact: true })
    .selectOption("5");
  const layer = quality.getByRole("region", { name: "Round analysis" });
  const request = page.waitForResponse(
    (r) => r.url().includes("/movement?") && r.status() === 200,
  );
  await layer
    .getByRole("button", { name: "Movement", exact: true })
    .press("Enter");
  const r = await request;
  const body = await r.json();
  expect(body.summary.observations).toBe(2179);
  expect(body.summary.mappedSeconds).toBe(0);
  expect(body.summary.emptyBins).toBeGreaterThan(0);
  expect(
    body.records.every(
      (v: { point: null; linked: boolean }) => !v.point && !v.linked,
    ),
  ).toBe(true);
  const zoom = layer.getByLabel("Time zoom"),
    pan = layer.getByLabel("Pan timeline");
  await expect(zoom).toBeVisible();
  const samples = [];
  for (const [control, key] of [
    [zoom, "End"],
    [pan, "End"],
    [pan, "Home"],
    [zoom, "Home"],
  ] as const) {
    const start = performance.now();
    await control.press(key);
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(true)),
          ),
        ),
    );
    samples.push(Math.round(performance.now() - start));
  }
  console.log(
    "Dense page bytes, empty bins, keyboard-to-two-frames ms",
    (await r.body()).length,
    body.summary.emptyBins,
    samples.join(","),
  );
  await expect(zoom).toBeFocused();
});
