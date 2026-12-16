import { test, expect } from "@playwright/test";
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
test.skip(!process.env.LAB_SESSION, "Requires a private local test session");
test("manual versions, paired draws, failure boundaries and accessible timing", async ({
  page,
}) => {
  test.setTimeout(protection ? 210000 : 125000);
  const errors: string[] = [];
  page.on("pageerror", () => errors.push("uncaught"));
  page.on("request", (r) => {
    if (/generate|interpretations|ai\/test|sync\//.test(r.url()))
      errors.push("unexpected request");
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  await page.getByLabel("Access code").fill(process.env.LAB_SESSION!);
  await page.getByLabel("Access code").press("Enter");
  await page.locator('nav a[href="#lab"]').press("Enter");
  await expect(
    page.getByText(/Local participant evaluation only/),
  ).toBeVisible();
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const reflow = async () =>
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
  for (const [width, theme] of [
    [1366, "light"],
    [768, "dark"],
    [360, "light"],
    [360, "dark"],
  ] as const) {
    await page.setViewportSize({ width, height: 800 });
    await page.locator(".brand select").selectOption(theme);
    await reflow();
  }
  await page.locator(".brand select").selectOption("system");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByText(/Lineups and equipment/).press("Enter");
  await page.getByRole("button", { name: "Add ability" }).first().click();
  await page.getByLabel("Ability 1", { exact: true }).first().fill("Practice");
  await page.getByLabel("Charges", { exact: true }).first().fill("1");
  await page.getByText(/Coordinate ability reservations/).click();
  await btn("Reserve a charge").click();
  await btn("Reserve a charge").click();
  await reflow();
  await btn("Remove request 2").click();
  await btn("Remove request 1").click();
  await page.getByText(/Lineups and equipment/).press("Enter");
  await btn("Save baseline").press("Enter");
  await expect(btn("Run exercise")).toBeEnabled();
  await btn("Run exercise").press("Enter");
  await btn("Pin baseline").press("Enter");
  await page.getByLabel("Latest cue (s)").fill("4");
  await btn("Save alternative").press("Enter");
  await expect(btn("Run exercise")).toBeEnabled();
  await btn("Run exercise").press("Enter");
  await btn("Compare paired runs").press("Enter");
  await expect(page.getByText(/Change in cue share/)).toBeVisible();
  await btn("Alternative").press("Enter");
  await btn("Step 1 s").press("Enter");
  await expect(
    page.getByRole("heading", { name: /Timing rehearsal · 1 s/ }),
  ).toBeVisible();
  await expect(btn("Play")).toBeDisabled();
  await reflow();
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(page.locator(".lab .panes article:visible")).toHaveCount(2);
  await reflow();
  await page.locator('nav a[href="#reports"]').press("Enter");
  await page.getByText("What-If briefing · manual exercises").press("Enter");
  await page
    .getByRole("button", { name: /Review [a-f0-9]{8}/ })
    .first()
    .press("Enter");
  await expect(page.getByText(/Uniform hypothetical delay only/)).toBeVisible();
  expect(errors).toEqual([]);
});
