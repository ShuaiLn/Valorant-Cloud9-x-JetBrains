import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("historical selection to verified evidence", async ({ page }) => {
  const failures: string[] = [];
  page.on("pageerror", (e) => failures.push(e.name));
  page.on("request", (request) => {
    if (!request.url().startsWith("http://127.0.0.1:5173/"))
      failures.push("external request");
  });
  await page.goto("/#match");
  await page
    .getByLabel("Access code")
    .fill(
      readFileSync(
        "D:/ValorantIntelligenceData/browser.private",
        "utf8",
      ).trim(),
    );
  await page.getByRole("button", { name: "Enter Match Room" }).click();
  const team = page.getByRole("combobox", { name: "Team", exact: true });
  const series = page.getByRole("combobox", { name: "Historical match" });
  await team.selectOption({ label: "Cloud9 GC" });
  await expect(series.locator("option")).toHaveCount(9);
  await series.selectOption({ index: 0 });
  await expect(
    page.getByRole("heading", { name: "Match review" }),
  ).toBeVisible();
  const rows = page.locator(".evidence tbody tr");
  await expect(rows).toHaveCount(10);
  await page.getByRole("button", { name: "Round 2", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Round 2", exact: true }),
  ).toBeVisible();
  await page.locator(".plays button").nth(1).click();
  await page.getByRole("button", { name: "before", exact: true }).click();
  await expect(rows).toHaveCount(10);
  await expect(page.getByText("Victim", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "after", exact: true }).click();
  await expect(page.locator(".rounds button[aria-pressed=true]")).toHaveText(
    "2",
  );
  await expect(page.getByLabel("Replay observation")).toBeVisible();
  await page.getByRole("button", { name: "+5 s" }).click();
  const position = page.getByLabel("Replay observation");
  await position.press("ArrowRight");
  const playback = await position.inputValue();
  const evidence = await rows.allTextContents();
  const appearance = page.getByLabel("Appearance");
  await appearance.selectOption("system");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(position).toHaveValue(playback);
  expect(await rows.allTextContents()).toEqual(evidence);
  await appearance.selectOption("dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await expect(page.getByText("±15 s", { exact: true })).toBeVisible();
  await page.locator('nav[aria-label="Map selection"] button').nth(1).click();
  await expect(rows).toHaveCount(10);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  const session = await page.context().newCDPSession(page);
  const heap = await session.send("Runtime.getHeapUsage");
  console.log("Edge replay JS heap, used bytes", heap.usedSize);
  await session.detach();
  expect(failures).toEqual([]);
});

test("closing the page leaves the reference worker running", async ({
  page,
  context,
}) => {
  await page.goto("/#analysis");
  await page
    .getByLabel("Access code")
    .fill(
      readFileSync(
        "D:/ValorantIntelligenceData/browser.private",
        "utf8",
      ).trim(),
    );
  await page.getByRole("button", { name: "Enter Match Room" }).click();
  const response = page.waitForResponse(
    (r) => r.url().endsWith("/jobs") && r.status() === 202,
  );
  await page.getByText("Run reference job").click();
  const id = (await (await response).json()).id;
  await page.close();
  await new Promise((done) => setTimeout(done, 5000));
  const next = await context.newPage();
  await next.goto("/#analysis");
  await expect(next.locator(".probe").getByText(/COMPLETED/)).toBeVisible();
  const res = await next.request.get("/api/v1/jobs/updates");
  expect(
    (await res.json()).jobs.some(
      (j: { id: string; state: string }) =>
        j.id === id && j.state === "COMPLETED",
    ),
  ).toBe(true);
  await expect(next.getByText(/Seven days ending/)).toBeVisible();
  const delta = next.waitForResponse((r) =>
    r.url().includes("/jobs/updates?since="),
  );
  await next.evaluate(() => window.dispatchEvent(new Event("focus")));
  expect((await (await delta).json()).jobs).toEqual([]);
  await expect(next.getByText(/Seven days ending/)).toBeVisible();
});
