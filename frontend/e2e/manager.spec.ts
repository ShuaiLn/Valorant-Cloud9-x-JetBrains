import { test, expect } from "@playwright/test";
import { enter, reflow } from "./journey";
test("frozen sample to manager and data center", async ({ page }) => {
  await enter(page);
  await page.getByText("Compare latest five").press("Enter");
  await expect(page.locator(".scopebar")).toContainText("3/5");
  const scope = (await page
    .locator(".scopebar details p")
    .first()
    .textContent())!.split(" ")[1];
  await page.getByRole("link", { name: "Analysis Manager" }).press("Enter");
  const accepted = page.waitForResponse(
    (r) => r.url().endsWith("/jobs") && r.status() === 202,
  );
  await page.getByText("Run Advanced Analysis").press("Enter");
  const result = await accepted;
  expect(result.request().postDataJSON().scope_id).toBe(scope);
  await expect(page.getByLabel("Analysis history")).toHaveValue(
    (await result.json()).id,
  );
  await expect(page.getByText(/Partially completed · 6 of 6/)).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "6");
  await expect(page.locator(".activity tbody")).toContainText("reused");
  await page.getByText("Review coverage").press("Enter");
  await expect(
    page.getByRole("region", { name: "Field coverage" }),
  ).toContainText("VCT Reference");
  await expect(page.getByText(/active entries/)).toBeVisible();
  await reflow(page);
});
test("pause cancellation and retry keep committed rows", async ({ page }) => {
  let state = "PAUSED_BUDGET";
  let job: import("../src/Activity").Job | undefined;
  await page.route("**/jobs/updates*", async (r) => {
    const response = await r.fetch();
    const data = await response.json();
    job ??= data.jobs.find((j: any) => j.scope_id && j.completed > 0);
    if (job) {
      Object.assign(job, {
        state,
        actions:
          state === "PAUSED_BUDGET"
            ? ["cancel"]
            : state === "CANCELLED"
              ? ["retry"]
              : [],
        label: state,
      });
      data.jobs = [job];
    }
    await r.fulfill({ json: data });
  });
  await page.route("**/jobs/*/cancel", (r) => {
    state = "CANCELLED";
    return r.fulfill({ json: {} });
  });
  await page.route("**/jobs/*/retry", (r) => {
    state = "COMPLETED";
    return r.fulfill({ json: {} });
  });
  await enter(page, "/#analysis");
  await expect(page.getByText(/Budget pause/)).toBeVisible();
  const rows = page.locator(".activity tbody");
  const before = await rows.innerText();
  await reflow(page);
  await page.getByText("Cancel job").press("Enter");
  await page.getByText("Retry unfinished work").press("Enter");
  await expect(page.locator(".activity strong[aria-live]")).toContainText(
    "COMPLETED",
  );
  expect(await rows.innerText()).toBe(before);
});
