import { chromium, expect, firefox, test, webkit } from "@playwright/test";
import { deviceJourney } from "./deviceJourney";

test.use({ baseURL: "https://127.0.0.1:5173" });
for (const engine of [chromium, webkit, firefox]) {
  test(
    "GRID cold failover and warm replay in " + engine.name(),
    async ({ baseURL }) => {
      test.setTimeout(160000);
      const browser = await engine.launch({
        // Use Playwright's engine builds instead of the suite's Edge channel.
        channel: "",
        args: [],
      });
      try {
        const context = await browser.newContext({
          baseURL,
          ignoreHTTPSErrors: true,
        });
        for (const warm of [false, true]) {
          const page = await context.newPage();
          const stats = await deviceJourney(context, page, baseURL, 1, false, {
            failRaw: true,
            retryDirectory: !warm,
            warm,
          });
          expect(await stats.paired()).toBeTruthy();
          await expect(
            page.getByRole("slider", { name: "Seek event" }),
          ).toBeVisible();
          // Cold: tree + five Raw/Blob pairs + the failed roster pair.
          expect(stats.requests).toBe(warm ? 0 : 13);
          expect(stats.blobs).toBe(warm ? 0 : 6);
          expect(stats.events).toBe(warm ? 0 : 1);
          expect(stats.violations + stats.exceptions).toBe(0);
          await page.close();
          await context.unrouteAll({ behavior: "wait" });
        }
      } finally {
        await browser.close();
      }
    },
  );
}
