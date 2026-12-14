import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
for (const mode of ["dark", "light"]) {
  test("appearance and administrator " + mode, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const root = page.locator("html"),
      picker = page.getByLabel("Appearance");
    await expect(root).toHaveAttribute("data-theme", "dark");
    await picker.selectOption(mode);
    await page.reload();
    await expect(root).toHaveAttribute("data-theme", mode);
    await page.setViewportSize({
      width: mode === "dark" ? 1366 : 360,
      height: 820,
    });
    const code = page.getByLabel("Access code");
    await code.fill("invalid");
    await code.press("Enter");
    await expect(page.getByRole("alert")).toBeVisible();
    await page.getByText("Administrator sign-in").press("Enter");
    const password = page.getByLabel("Administrator password");
    await password.fill("invalid");
    await password.press("Enter");
    await expect(page.getByRole("alert")).toBeVisible();
    await password.fill(
      readFileSync(
        "D:/ValorantIntelligenceData/administrator.private",
        "utf8",
      ).trim(),
    );
    await password.press("Enter");
    await expect(page.getByText("Generate code")).toBeVisible();
    await expect(page.getByText("Operating reserve")).toBeVisible();
    await expect(page.getByText("4320 s")).toBeVisible();
    await page.getByRole("button", { name: "Refresh usage" }).press("Enter");
    await expect(page.getByText("Worker CPU")).toBeVisible();
    const availability = page
      .locator("summary")
      .filter({ hasText: "Integration availability" });
    await availability.press("Enter");
    await expect(page.getByText("GRID Open Access")).toBeVisible();
    await expect(page.locator("details input")).toHaveCount(0);
    await expect(page.locator("details")).not.toContainText(
      /API_KEY|TOKEN|password/,
    );
    await expect(page.getByText("OpenAI")).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.body.scrollWidth <= innerWidth))
      .toBeTruthy();
    await expect
      .poll(() => page.evaluate(() => Object.keys(localStorage)))
      .toEqual(["appearance"]);
    await picker.selectOption("system");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(root).toHaveAttribute("data-theme", "dark");
    await page.emulateMedia({ colorScheme: "light" });
    await expect(root).toHaveAttribute("data-theme", "light");
    await expect(picker).toHaveValue("system");
    await page.evaluate(() => window.dispatchEvent(new Event("session-ended")));
    await expect(page.getByText(/session ended/)).toBeVisible();
    await expect(password).toBeVisible();
  });
}
test("blocked storage", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error();
      },
    }),
  );
  await page.goto("/");
  await page.getByLabel("Appearance").selectOption("light");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

for (const mode of ["dark", "light"])
  for (const width of [360, 1366]) {
    test("contrast and first paint " + mode + " " + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });
      await page.addInitScript(
        (m) => localStorage.setItem("appearance", m),
        mode,
      );
      await page.goto("/");
      await expect(page.getByLabel("Access code")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
      const contrast = await page.evaluate(() => {
        const css = getComputedStyle(document.documentElement);
        function lum(name: string) {
          const hex = css.getPropertyValue(name).trim();
          const [r, g, b] = [1, 3, 5]
            .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
            .map((v) =>
              v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
            );
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        }
        function ratio(a: string, b: string) {
          const x = lum(a),
            y = lum(b);
          return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
        }
        return {
          width: document.body.scrollWidth,
          text: Math.min(
            ratio("--on-accent", "--color-accent"),
            ...["--color-page", "--color-surface"].flatMap((bg) =>
              [
                "--color-text-secondary",
                "--color-text-primary",
                "--series-one",
                "--series-two",
              ].map((fg) => ratio(bg, fg)),
            ),
          ),
        };
      });
      expect(contrast.text).toBeGreaterThanOrEqual(4.5);
      expect(contrast.width).toBeLessThanOrEqual(width);
      const form = page.locator("form");
      await page.evaluate(() => document.fonts.ready);
      const capture = () => form.screenshot({ animations: "disabled" });
      let shot = await capture();
      await expect
        .poll(async () => {
          const next = await capture();
          const stable = shot.equals(next);
          shot = next;
          return stable;
        })
        .toBe(true);
      await page
        .getByLabel("Appearance")
        .selectOption(mode === "light" ? "dark" : "light");
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        mode === "light" ? "dark" : "light",
      );
      await page.getByLabel("Appearance").selectOption(mode);
      await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
      await expect.poll(async () => shot.equals(await capture())).toBe(true);
    });
  }

test("invalid storage and saved System before paint", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    if (!localStorage.getItem("appearance"))
      localStorage.setItem("appearance", "unrecognized");
    new MutationObserver((_, observer) => {
      if (document.body) {
        document.documentElement.dataset.initial =
          document.documentElement.dataset.theme;
        observer.disconnect();
      }
    }).observe(document, { subtree: true, childList: true });
  });
  await page.goto("/");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-initial", "dark");
  const mode = page.getByLabel("Appearance");
  await mode.selectOption("system");
  await page.reload();
  await expect(root).toHaveAttribute("data-initial", "light");
  await expect(mode).toHaveValue("system");
  await mode.selectOption("dark");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.screenshot({
    path: "D:/ValorantIntelligenceData/temporary/phase2-login.png",
  });
});
test("code lifecycle and expired visitor", async ({ page, browser }) => {
  await page.goto("/");
  await page.getByText("Administrator sign-in").press("Enter");
  const password = page.getByLabel("Administrator password");
  await password.fill(
    readFileSync(
      "D:/ValorantIntelligenceData/administrator.private",
      "utf8",
    ).trim(),
  );
  await password.press("Enter");
  const label = "Lifecycle " + Date.now();
  await page.getByLabel("Label", { exact: true }).fill(label);
  await page.getByText("Generate code").press("Enter");
  const token = await page.locator("code").innerText();
  await page.getByText("Hide", { exact: true }).click();
  const judge = await browser.newPage({ baseURL: "http://127.0.0.1:5173" });
  try {
    await judge.goto("/#analysis");
    const field = judge.getByLabel("Access code");
    await field.fill(token);
    await field.press("Enter");
    await expect(
      judge.getByText("Run analysis", { exact: true }),
    ).toBeVisible();
    const row = page.locator(".record").filter({ hasText: label });
    await row.getByText("Revoke").click();
    await expect(row.getByText(/Revoked/)).toBeVisible();
    await judge.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(judge.getByText(/session ended/)).toBeVisible();
    await expect(field).toBeVisible();
  } finally {
    await judge.close();
  }
});
