import { expect, test } from "@playwright/test";

test.skip(!process.env.ISOLATION_ADMIN, "Isolated loopback process only");
for (const mode of ["light", "dark"] as const) {
  test(
    "revoked session cannot restore the dashboard in " + mode,
    async ({ page, baseURL, playwright }) => {
      expect(baseURL).toBe("http://127.0.0.1:5173");
      const admin = await playwright.request.newContext({
        baseURL,
        extraHTTPHeaders: { Origin: baseURL! },
      });
      const prefix = "/api/v1/";
      const key = process.env["ISOLATION_" + mode.toUpperCase()]!;
      const id = process.env["ISOLATION_" + mode.toUpperCase() + "_ID"]!;
      try {
        expect(
          (
            await admin.post(prefix + "auth/admin", {
              data: { password: process.env.ISOLATION_ADMIN },
            })
          ).status(),
        ).toBe(200);
        await page.route("**/*", (route) =>
          new URL(route.request().url()).origin === baseURL
            ? route.continue()
            : route.abort(),
        );
        await page.goto("/");
        await page.getByLabel("Appearance").selectOption("system");
        await page.emulateMedia({ colorScheme: mode, reducedMotion: "reduce" });
        await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
        await page.getByLabel("Appearance").selectOption(mode);
        await page.getByLabel("Access code").fill(key);
        await page.getByLabel("Access code").press("Enter");
        await page.locator('nav.workflow a[href="#explorer"]').press("Enter");
        await page.getByText("Compare latest five").press("Enter");
        await expect(page.locator(".scopebar")).toContainText("3/5");
        await page.locator('nav.workflow a[href="#overview"]').press("Enter");
        await expect(
          page.getByRole("region", { name: "Win rates", exact: true }),
        ).toContainText("LOUD");
        expect(
          (await admin.delete(prefix + "admin/access-codes/" + id)).status(),
        ).toBe(200);
        expect((await page.request.get(prefix + "auth/session")).status()).toBe(
          401,
        );
        await page.reload();
        await expect(page.getByLabel("Access code")).toBeVisible();
        await expect(page.locator(".surface")).toHaveCount(0);
        await expect(page.locator("body")).not.toContainText("LOUD");
        await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
        expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({
          appearance: mode,
        });
        expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual(
          [],
        );
      } finally {
        await admin.post(prefix + "auth/logout", { data: {} });
        await admin.dispose();
      }
    },
  );
}
