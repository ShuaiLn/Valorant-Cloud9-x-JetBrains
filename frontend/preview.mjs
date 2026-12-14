// Node-only protected Preview smoke test. Keep credentials out of trace output and client bundles.
import { chromium, expect } from "@playwright/test";
import { performance } from "node:perf_hooks";

const origin = process.env.MATCH_PREVIEW_ORIGIN;
const code = process.env.MATCH_PREVIEW_CODE;
const protection = process.env.MATCH_PREVIEW_PROTECTION;
delete process.env.MATCH_PREVIEW_PROTECTION;
delete process.env.MATCH_PREVIEW_CODE;
if (
  origin !== "https://match-room-0d-vswghpcn-ning17.vercel.app" ||
  !code ||
  !protection
) {
  throw new Error("Run through the preview harness");
}
const browser = await chromium.launch({ channel: "msedge", headless: true });
let phase = "launch";
try {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const failures = [];
  const requests = [];
  await context.route("**/*", async (route) => {
    const req = route.request();
    if (new URL(req.url()).origin !== origin) {
      await route.abort();
      return;
    }
    requests.push(new URL(req.url()).pathname);
    await route.continue({
      headers: { ...req.headers(), "x-vercel-protection-bypass": protection },
    });
  });
  context.on("page", (p) =>
    p.on("pageerror", () => failures.push("pageerror")),
  );
  const page = await context.newPage();
  phase = "access";
  await page.goto(origin + "/#analysis");
  await page.getByLabel("Access code").fill(code);
  await page.getByRole("button", { name: "Enter Match Room" }).click();
  const button = page.getByText("Run reference job");
  await expect(button).toBeVisible({ timeout: 30000 });
  await expect(page.locator(".directory")).toHaveCount(0);
  phase = "submit";
  const submission = page.waitForResponse(
    (r) => r.url().endsWith("/jobs") && r.status() === 202,
  );
  const start = performance.now();
  await button.click();
  const job = await (await submission).json();
  await page.close();
  const closed = performance.now();
  const previous = requests.length;
  phase = "browser closed";
  await new Promise((resolve) => setTimeout(resolve, 12000));
  const idle = requests.length - previous;
  const next = await context.newPage();
  const updates = next.waitForResponse((r) =>
    r.url().endsWith("/jobs/updates"),
  );
  const opened = performance.now();
  phase = "restore";
  await next.goto(origin + "/#analysis");
  const data = await (await updates).json();
  const restored = data.jobs.find((row) => row.id === job.id);
  if (
    restored?.state !== "COMPLETED" ||
    restored.result.rounds !== 736 ||
    idle !== 0
  )
    throw new Error("Result did not survive browser closure");
  phase = "replay";
  const rounds = next.getByLabel("Round observation");
  await expect(rounds).toBeVisible({ timeout: 30000 });
  const section = next.getByRole("region", { name: "Recorded rounds" });
  const first = await section.locator("h3").textContent();
  await rounds.press("ArrowRight");
  await expect(section.locator("h3")).not.toHaveText(first);
  await expect(next.getByText(/Seven days ending/)).toBeVisible();
  const later = next.getByText("Later rounds");
  if (await later.isEnabled()) {
    await later.click();
    await expect(section.getByText(/26 of/)).toBeVisible({ timeout: 15000 });
    await next.getByText("Earlier rounds").click();
    await expect(rounds).toBeVisible({ timeout: 15000 });
  }
  phase = "advanced job";
  const advanced = next.getByRole("region", { name: "Advanced analysis" });
  await advanced.getByLabel("First team").selectOption("vct:LOUD");
  await advanced.getByLabel("Second team").selectOption("vct:Team Vitality");
  const accepted = next.waitForResponse(
    (r) => r.url().endsWith("/jobs") && r.status() === 202,
  );
  await advanced.getByText("Run analysis", { exact: true }).press("Enter");
  const advancedJob = await (await accepted).json();
  await next.close();
  const initial = requests.length;
  await new Promise((resolve) => setTimeout(resolve, 12000));
  const closedAdvanced = requests.length - initial;
  if (closedAdvanced) throw Error();
  phase = "advanced restore";
  const restoredPage = await context.newPage();
  await restoredPage.goto(origin + "/#analysis");
  const sectionJobs = restoredPage.getByRole("region", {
    name: "Advanced analysis",
  });
  await expect(sectionJobs.getByLabel("Analysis history")).toHaveValue(
    advancedJob.id,
    { timeout: 30000 },
  );
  await expect(sectionJobs.getByText(/4 of 4 steps saved/)).toBeVisible({
    timeout: 60000,
  });
  await expect(sectionJobs.locator(".toast")).toContainText(
    advancedJob.id.slice(0, 8),
    { timeout: 20000 },
  );
  const entries = sectionJobs.locator("tbody tr");
  const savedRows = await entries.allTextContents();
  if (savedRows.length !== 4) throw Error();
  for (const width of [1366, 360]) {
    await restoredPage.setViewportSize({ width, height: 830 });
    for (const theme of ["dark", "light"]) {
      await restoredPage.getByLabel("Appearance").selectOption(theme);
      await expect(restoredPage.locator("html")).toHaveAttribute(
        "data-theme",
        theme,
      );
      if (
        await restoredPage.evaluate(
          () => document.body.scrollWidth > innerWidth,
        )
      )
        throw Error();
      if (
        JSON.stringify(savedRows) !==
        JSON.stringify(await entries.allTextContents())
      )
        throw Error();
    }
  }
  phase = "history";
  const trigger = sectionJobs.getByRole("button", { name: /Notifications/ });
  await trigger.press("Enter");
  const dialog = restoredPage.getByRole("dialog");
  await expect(dialog.locator(".record").first()).toContainText(
    advancedJob.id.slice(0, 8),
  );
  await dialog
    .getByRole("button", { name: "Mark read" })
    .first()
    .press("Enter");
  await expect(dialog.locator(".record").first()).toContainText("Read", {
    timeout: 15000,
  });
  await restoredPage.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  phase = "protected comparison";
  await restoredPage.setViewportSize({ width: 1366, height: 840 });
  await restoredPage
    .getByRole("link", { name: "Team Explorer", exact: true })
    .press("Enter");
  await restoredPage
    .getByRole("combobox", { name: "Own team", exact: true })
    .selectOption("vct:LOUD");
  await restoredPage
    .getByRole("combobox", { name: "Opponent", exact: true })
    .selectOption("vct:Team Vitality");
  await restoredPage.getByLabel("Series per team").selectOption("5");
  await restoredPage.getByText("Apply selection").press("Enter");
  await expect(restoredPage.locator(".scopebar")).toContainText("3/5", {
    timeout: 20000,
  });
  await expect(restoredPage.locator(".scopebar")).toContainText("5/5");
  await restoredPage.getByText("View Overview").press("Enter");
  const comparison = restoredPage.getByRole("region", {
    name: "Win rates",
    exact: true,
  });
  await expect(comparison).toBeVisible({ timeout: 20000 });
  const values = await comparison.innerText();
  const reflow = async () => {
    for (const width of [1366, 360]) {
      await restoredPage.setViewportSize({ width, height: 840 });
      for (const mode of ["dark", "light"]) {
        const picker = restoredPage.locator(".brand select");
        await picker.focus();
        await picker.selectOption(mode);
        await expect(picker).toBeFocused();
        if (
          await restoredPage.evaluate(
            () => document.body.scrollWidth > innerWidth,
          )
        )
          throw Error();
      }
    }
  };
  for (const route of ["overview", "team"]) {
    phase = "protected " + route;
    await restoredPage.evaluate((r) => {
      location.hash = r;
    }, route);
    await expect(restoredPage.locator(".plot svg")).toBeVisible({
      timeout: 20000,
    });
    await reflow();
    if ((await comparison.innerText()) !== values) throw Error();
  }
  phase = "protected coverage";
  await restoredPage.evaluate(() => {
    location.hash = "data";
  });
  await expect(
    restoredPage.getByRole("region", { name: "Field coverage" }),
  ).toContainText("VCT Reference");
  await reflow();
  phase = "protected video";
  await restoredPage.evaluate(() => {
    location.hash = "vod";
  });
  await restoredPage.getByLabel("Recording for").selectOption("vct-378829");
  await expect(restoredPage.locator(".videos nav button")).toHaveCount(6, {
    timeout: 15000,
  });
  await restoredPage.getByText("Map 1 · Haven", { exact: true }).press("Enter");
  await expect(
    restoredPage.getByRole("link", { name: /Watch Map 1/ }),
  ).toHaveAttribute("href", /gL_6uSn8qU4/);
  await reflow();
  await restoredPage.getByText("Return to analytics").press("Enter");
  await expect(comparison).toBeVisible({ timeout: 15000 });
  if ((await comparison.innerText()) !== values) throw Error();
  phase = "logout";
  await restoredPage.getByText("Sign out").click();
  await expect(restoredPage.getByLabel("Access code")).toBeVisible({
    timeout: 15000,
  });
  if (failures.length) throw new Error("Page errors");
  console.log(
    JSON.stringify({
      job_id: job.id,
      submitted: job.state,
      closed_ms: closed - start,
      no_page_ms: opened - closed,
      closed_requests: idle,
      first_return: restored.state,
      rounds: restored.result.rounds,
      replay: true,
      advanced_steps: savedRows.length,
      closed_advanced_requests: closedAdvanced,
      appearance_checks: 20,
      phase3_views: true,
      requests: requests.length,
      errors: failures.length,
    }),
  );
} catch {
  console.error("Preview Edge test stopped during " + phase);
  process.exitCode = 1;
} finally {
  await browser.close();
}
