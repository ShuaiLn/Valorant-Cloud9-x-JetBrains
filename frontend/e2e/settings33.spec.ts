import { test, expect, type Page } from "@playwright/test";

const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const sizes = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [844, 390],
  [360, 800],
];
async function layout(p: Page, region: string) {
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height });
    await expect
      .poll(() =>
        p.evaluate((region) => {
          const root = document.querySelector(region)!;
          return Math.max(
            document.body.scrollWidth - innerWidth,
            root.scrollWidth - root.clientWidth,
            ...Array.from(
              root.querySelectorAll("button,a,input"),
              (n) => n.getBoundingClientRect().right - innerWidth,
            ),
          );
        }, region),
      )
      .toBeLessThanOrEqual(1);
  }
}
test.use({ hasTouch: true });
test.describe("200 percent desktop reflow", () => {
  test.use({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 2 });
  test("keyboard access and text contrast at half the CSS viewport", async ({
    page,
  }) => {
    const field = page.getByLabel("Access code");
    await field.fill(process.env.COACH_SESSION!);
    await field.press("Enter");
    const trigger = button(page, "Settings");
    await trigger.press("Enter");
    const dialog = page.getByRole("dialog");
    for (const name of ["Light", "Dark"]) {
      await dialog.getByRole("button", { name: /Appearance/ }).press("Enter");
      const choices = page.getByRole("listbox", { name: "Appearance" });
      await choices.press("Home");
      if (name === "Light") await choices.press("ArrowDown");
      await choices.press("Enter");
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        name.toLowerCase(),
      );
      const result = await dialog.evaluate((el) => {
        const style = getComputedStyle(el);
        const luminance = (token: string) => {
          const hex = style.getPropertyValue("--ec-" + token).trim();
          if (!/^#[0-9a-f]{6}$/i.test(hex)) throw Error("Unexpected token");
          return [0.2126, 0.7152, 0.0722].reduce((s, k, i) => {
            const v = parseInt(hex.slice(i * 2 + 1, i * 2 + 3), 16) / 255;
            return (
              s + k * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
            );
          }, 0);
        };
        return {
          overflow: Math.max(
            el.scrollWidth - el.clientWidth,
            document.body.scrollWidth - innerWidth,
          ),
          contrast: Math.min(
            ...["ink", "secondary", "selected"].flatMap((f) =>
              ["page", "raised"].map((b) => {
                const x = luminance(f) + 0.05,
                  y = luminance(b) + 0.05;
                return Math.max(x / y, y / x);
              }),
            ),
          ),
        };
      });
      console.log("EC12 zoom profile", name, result);
      expect(result.overflow).toBeLessThanOrEqual(1);
      expect(result.contrast).toBeGreaterThanOrEqual(4.5);
    }
    await dialog.getByLabel("Reduce motion").press("Space");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  });
});
test.beforeEach(async ({ page, baseURL }) => {
  expect(baseURL).toBe("http://127.0.0.1:5173");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
});
test("management isolation and cached denial", async ({
  page,
  context,
  baseURL,
}, info) => {
  await page.getByText("Administrator Login", { exact: true }).click();
  const input = page.getByLabel("Administrator password");
  await input.fill(process.env.COACH_ADMIN!);
  await input.press("Enter");
  const label = process.env.EC11_LABEL!;
  const row = page.locator(".ec-admin article").filter({ hasText: label });
  await row.getByText("Edit access").click();
  await page.getByLabel("Label", { exact: true }).fill(label + " revised");
  await page.getByLabel("New validity in days").fill("2");
  await button(page, "Confirm changes").click();
  await row.getByText(label + " revised").waitFor();
  await row.getByText("Revoke", { exact: true }).click();
  await button(page, "Cancel").click();
  await row.getByText("Revoke", { exact: true }).click();
  await button(page, "Confirm").click();
  await row.getByText(/Revoked/).waitFor();
  await button(page, "Resource budget").click();
  await button(page, "Update budget").click();
  await button(page, "Cancel").click();
  await button(page, "AI Intelligence & Reports").click();
  await expect(page.getByLabel("Allow paid generation")).toBeDisabled();
  await button(page, "Save model policy").click();
  await button(page, "Cancel").click();
  await button(page, "Data maintenance").click();
  await page.getByText("Metadata exception queue").waitFor();
  await button(page, "Administrator Diagnostics").click();
  await page.getByText(/Structured interpretation/).waitFor();
  await button(page, "Logs").click();
  await page.getByText(/latest 25 changes/).waitFor();
  await button(page, "Performance").click();
  await page.getByText(/Month to date/).waitFor();
  await layout(page, ".ec-admin");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.screenshot({ path: info.outputPath("performance.png") });
  await button(page, "Validation Records").click();
  await page.getByText(/All 47 prediction/).waitFor();
  const path = "/api/v1/admin/diagnostics/validation";
  expect(
    (
      await context.request.post("/api/v1/auth/logout", {
        data: {},
        headers: { Origin: baseURL! },
      })
    ).ok(),
  ).toBeTruthy();
  await button(page, "Refresh review").click();
  await expect(page.locator(".management-body")).toHaveCount(0);
  await page.reload();
  await page.getByLabel("Access code").fill(process.env.COACH_SESSION!);
  await page.getByLabel("Access code").press("Enter");
  await page.locator(".ec-selection").waitFor();
  await page.evaluate(() => (location.hash = "settings/diagnostics"));
  const denied = await page.evaluate(async (path) => {
    const response = await fetch(path, { cache: "force-cache" });
    return [
      response.status,
      response.headers.get("cache-control"),
      Object.keys(await response.json()),
    ];
  }, path);
  expect(denied).toEqual([401, "no-store", ["detail"]]);
  await expect(page.locator("main")).not.toContainText(
    /Administrator Diagnostics|PHASE-7|All 47 prediction|Model Internals/,
  );
  expect(await page.locator("main").ariaSnapshot()).not.toMatch(
    /Diagnostics|prediction holds/,
  );
});
test("appearance, scoped data controls, legal and usage", async ({
  page,
}, info) => {
  await page.getByLabel("Access code").fill(process.env.COACH_SESSION!);
  await page.getByLabel("Access code").press("Enter");
  await button(page, "Settings").tap();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /Appearance/ }).click();
  await dialog.getByRole("option", { name: "Light" }).click();
  const second = await page.context().newPage();
  await second.goto("/");
  await second.locator(".ec-selection").waitFor();
  await second.evaluate(() => localStorage.setItem("appearance", "dark"));
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await second.evaluate(() => localStorage.setItem("appearance", "light"));
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await second.close();
  await dialog.getByLabel("Reduce motion").check();
  await page.keyboard.press("Escape");
  await page.evaluate(() => (location.hash = "settings"));
  const preference = page.locator(".surface").getByLabel("Reduce motion");
  await expect(preference).toBeChecked();
  await button(page, "Settings").press("Enter");
  await dialog.getByLabel("Reduce motion").uncheck();
  await page.keyboard.press("Escape");
  await expect(preference).not.toBeChecked();
  await preference.check();
  await button(page, "Settings").tap();
  await expect(dialog.getByLabel("Reduce motion")).toBeChecked();
  await layout(page, "dialog");
  await page.screenshot({ path: info.outputPath("phone.png") });
  await dialog.getByRole("link", { name: "AI Intelligence & Reports" }).click();
  await page.getByText("Reserved", { exact: true }).waitFor();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await button(page, "Settings").press("Enter");
  await expect(dialog.getByLabel("Reduce motion")).not.toBeChecked();
  await dialog.getByText("Legal & Data Usage").click();
  await page.getByText(/No redistribution or training/).waitFor();
  await page.getByText("Manage consent and storage").click();
  await button(page, "Delete device cache").click();
  await button(page, "Cancel").click();
  await button(page, "Delete device cache").click();
  await button(page, "Delete").click();
  await page.getByText(/Device cache deleted/).waitFor();
  await layout(page, ".surface");
  await button(page, "Settings").click();
  await button(page, "Sign out").click();
  await page.getByLabel("Access code").waitFor();
});
test("committed notification, receipt and restore", async ({ page }) => {
  await page.getByLabel("Access code").fill(process.env.LAB_SESSION!);
  await page.getByLabel("Access code").press("Enter");
  await page.locator(".ec-selection").waitFor();
  expect(
    await page.evaluate(async () => {
      const post = async (path: string, body: unknown) =>
        fetch("/api/v1/" + path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      const scope = await post("scopes/resolve", {
        teams: ["vct:LOUD", "vct:Team Vitality"],
        modules: ["Round Outcomes"],
        n: 3,
      });
      return (
        await post("jobs", {
          scope_id: (await scope.json()).id,
          request_key: crypto.randomUUID(),
        })
      ).status;
    }),
  ).toBe(202);
  await page.reload();
  const trigger = button(page, "Settings");
  await trigger.focus();
  await page.locator(".toast").waitFor();
  await expect(trigger).toBeFocused();
  await page.locator(".toast").waitFor({ state: "detached" });
  await page.locator("#history-button").click();
  await expect(page.locator(".notice-row")).toHaveCount(1);
  await button(page, "Mark read").click();
  await button(page, "Read").waitFor();
  await button(page, "View job").click();
  await button(page, "Restore job selection").click();
  await expect(button(page, "Run Advanced Analysis")).toBeVisible();
  await page.reload();
  await page.locator("#history-button").click();
  await button(page, "Read").waitFor();
  await expect(page.locator(".toast")).toHaveCount(0);
});
