import { test, expect } from "@playwright/test";
import { reflow } from "./journey";

const origin = "https://match-room-0d-vswghpcn-ning17.vercel.app";
const protection = process.env.MATCH_PREVIEW_PROTECTION;
test.beforeEach(async ({ context, baseURL }) => {
  if (!protection) return;
  expect(baseURL).toBe(origin);
  // Edge can issue downloads outside route interception. Bootstrap only the
  // protected host cookie and never put the automation header on redirects.
  const initial = await context.request.get(origin, {
    maxRedirects: 0,
    headers: {
      "x-vercel-protection-bypass": protection,
      "x-vercel-set-bypass-cookie": "true",
    },
  });
  expect(initial.status()).toBe(307);
  const cookies = await context.cookies();
  expect(cookies.length).toBeGreaterThan(0);
  expect(
    cookies.every(
      (c) => c.secure && c.httpOnly && c.domain === new URL(origin).hostname,
    ),
  ).toBe(true);
  await context.route("**/*", (route) =>
    new URL(route.request().url()).origin === origin
      ? route.continue()
      : route.abort(),
  );
});
test.skip(!process.env.COACH_SESSION, "Run with an isolated coach session");
test("coach report, citations, briefing and authorized copies", async ({
  page,
}) => {
  const forbidden: string[] = [];
  page.on("pageerror", () => forbidden.push("page error"));
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (
      (protection ? u.origin !== origin : u.hostname !== "127.0.0.1") ||
      /generate|explain|ai\/test/.test(u.pathname)
    )
      forbidden.push(u.hostname);
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByLabel("Access code").fill(process.env.COACH_SESSION!);
  await page.getByLabel("Access code").press("Enter");
  await page.locator('nav a[href="#explorer"]').press("Enter");
  const resolved = page.waitForResponse((r) =>
    r.url().endsWith("/scopes/resolve"),
  );
  await page
    .getByRole("button", { name: "Compare latest five" })
    .press("Enter");
  expect((await resolved).status()).toBe(200);
  await expect(
    page.getByRole("button", { name: "Compare latest five" }),
  ).toHaveCount(0);
  await page.locator('a[href="#reports"]').press("Enter");
  await page.getByLabel(/Include printable/).check();
  await page.getByLabel("Report type").selectOption("counter");
  await page.getByText("Assemble report", { exact: true }).press("Enter");
  await expect(page.getByText("Generate AI counter-strategy")).toBeDisabled();
  await page.getByText("Coach Briefing Mode").press("Enter");
  await reflow(page);
  for (const mode of ["light", "dark"]) {
    await page.locator(".ec-bar .appearance select").selectOption(mode);
    const evidence = page.getByRole("button", { name: /Evidence ·/ }).first();
    await evidence.press("Enter");
    await expect(page.locator(".coach .evidence").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(evidence).toBeFocused();
  }
  await page.getByText("Open full finding").first().press("Enter");
  await expect(page.locator("article:focus")).toHaveCount(1);
  await page.setViewportSize({ width: 768, height: 840 });
  await page.getByText(/Print and PDF ·/).press("Enter");
  for (const paper of ["A4", "Letter"]) {
    await page
      .getByRole("combobox", { name: "Paper", exact: true })
      .selectOption(paper);
    const popup = page.waitForEvent("popup");
    await page.getByText("Open authorized print view").press("Enter");
    const copy = await popup;
    await expect(copy.locator("body")).not.toContainText("LOUD");
    await expect(copy.locator("section")).toHaveCount(3);
    expect(await copy.locator("script,img,iframe,link").count()).toBe(0);
    const output = await copy.pdf({ preferCSSPageSize: true });
    console.log(paper, output.length, "HTML print preview bytes");
    await copy.close();
  }
  const issued = page.waitForResponse((r) => r.url().endsWith("/exports"));
  await page.getByText("Prepare PDF").press("Enter");
  expect((await issued).status()).toBe(202);
  const button = page.getByText(/Download once/);
  await expect(button).toBeVisible();
  const download = page.waitForEvent("download");
  await button.press("Enter");
  const file = await download;
  expect(await file.failure()).toBeNull();
  await file.delete();
  await page.reload();
  await page
    .getByRole("button", { name: /Restore sample/ })
    .first()
    .press("Enter");
  await page
    .getByRole("combobox", { name: "Saved reports" })
    .selectOption({ index: 1 });
  await expect(page.locator(".coach")).toContainText("Cached");
  await expect(page.getByText("Generate AI counter-strategy")).toBeDisabled();
  await page.getByLabel("Use a synthetic exercise").check();
  await page.getByLabel("Report type").selectOption("death");
  await page.getByText("Assemble report", { exact: true }).press("Enter");
  await expect(page.getByText("Generate AI death explanation")).toBeDisabled();
  await expect(page.locator(".coach")).toContainText("No definitive cause");
  await page
    .getByRole("button", { name: /Evidence ·/ })
    .first()
    .press("Enter");
  await expect(page.locator(".coach")).toContainText("drill-round-4");
  expect(forbidden).toEqual([]);
});
test("administrator has policy, no provider credential field", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Administrator Login").press("Enter");
  await page
    .getByLabel("Administrator password")
    .fill(process.env.COACH_ADMIN!);
  await page.getByLabel("Administrator password").press("Enter");
  const panel = page.getByRole("region", { name: "Model controls" });
  await expect(panel.getByLabel("Model ID")).toBeVisible();
  const check = panel.getByText("Test connection and discover models");
  if (protection) await expect(check).toBeEnabled();
  else {
    await expect(check).toBeDisabled();
    await expect(panel.getByLabel("Allow paid generation")).toBeDisabled();
  }
  await expect(panel.getByLabel("Allow paid generation")).not.toBeChecked();
  expect(await panel.locator("input[type=password]").count()).toBe(0);
  await reflow(page);
  await panel.getByText("Emergency shutdown").focus();
  await expect(panel.getByText("Emergency shutdown")).toBeFocused();
});
