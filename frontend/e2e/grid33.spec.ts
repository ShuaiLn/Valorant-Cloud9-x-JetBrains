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
          // Damage only ranked replies after the real Worker completes. Never intercept replay.
          if (!warm)
            await page.addInitScript(() => {
              let attempt = 0;
              const seen = new Set<number>();
              window.Worker = class extends Worker {
                constructor(url: string | URL, options?: WorkerOptions) {
                  super(url, options);
                  this.addEventListener("message", (event) => {
                    const reply = event.data;
                    if (
                      !reply?.data?.rows ||
                      !reply.data.revision ||
                      !reply.stamp ||
                      seen.has(reply.id)
                    )
                      return;
                    seen.add(reply.id);
                    attempt++;
                    if (attempt === 1) {
                      const late = structuredClone(reply);
                      reply.error = "unavailable";
                      window.addEventListener(
                        "lateFailure",
                        () =>
                          this.dispatchEvent(
                            new MessageEvent("message", {
                              data: { ...late, error: "invalid" },
                            }),
                          ),
                        { once: true },
                      );
                    }
                    if (attempt === 2) delete reply.data.revision;
                    if (attempt === 3) reply.data.revision = "invalid";
                    if (attempt === 4) {
                      event.stopImmediatePropagation();
                      window.addEventListener(
                        "releaseRanking",
                        () =>
                          this.dispatchEvent(
                            new MessageEvent("message", { data: reply }),
                          ),
                        { once: true },
                      );
                      (window as any).held = true;
                    }
                  });
                }
              };
            });
          const stats = await deviceJourney(context, page, baseURL, 1, false, {
            failRaw: true,
            retryDirectory: !warm,
            warm,
          });
          expect(await stats.paired()).toBeTruthy();
          await expect(
            page.getByRole("button", { name: /^Chronological events/ }),
          ).toBeVisible();
          const intel = page.locator(".ec-intel");
          const tabs = intel.getByRole("tab");
          const list = page.locator(
            ".ec-findings[aria-label] .ec-finding-link",
          );
          const retry = page.getByRole("button", {
            name: "Try again",
            exact: true,
          });
          await expect(tabs).toHaveCount(6);
          if (!warm) {
            await expect(retry).toBeVisible();
            await page.setViewportSize({
              width: engine === webkit ? 390 : engine === firefox ? 768 : 1366,
              height: 844,
            });
            await tabs.last().click();
            const curve = intel.locator(".ec-curve");
            await expect(curve).toBeVisible();
            const player = intel.locator(".ec-players button").first();
            await player.click();
            await expect(player).toHaveAttribute("aria-pressed", "true");
            await expect(curve).toBeVisible();
            await expect(page.locator(".ec-score").first()).toBeVisible();
            await expect(
              intel.getByText("Selected historical series"),
            ).toHaveCount(0);
            await expect(page.getByLabel("Analysis section")).toHaveCount(0);
            const node = await tabs.last().elementHandle();
            for (let n = 0; n < 2; n++) {
              await retry.click();
              await expect(
                page.getByText(/revision is missing or invalid/),
              ).toBeVisible();
              await expect(tabs.last()).toHaveAttribute(
                "aria-selected",
                "true",
              );
              await expect(curve).toBeVisible();
            }
            await retry.click();
            await expect(page.getByText(/Retrying Findings/)).toBeVisible();
            await expect(retry).toHaveCount(0);
            await page.waitForFunction(() => (window as any).held);
            await page.evaluate(() =>
              window.dispatchEvent(new Event("releaseRanking")),
            );
            await expect(list).toHaveCount(3);
            await page.evaluate(() =>
              window.dispatchEvent(new Event("lateFailure")),
            );
            await expect(retry).toHaveCount(0);
            await expect(intel.locator(".ec-module")).toHaveAttribute(
              "data-state",
              /ready|partial/,
            );
            await expect(player).toHaveAttribute("aria-pressed", "true");
            expect(await node?.evaluate((n) => n.isConnected)).toBe(true);
            await expect(curve).toBeVisible();
            await expect(
              page.getByRole("button", { name: /^Chronological events/ }),
            ).toBeVisible();
            await intel.getByText("Source reports", { exact: true }).click();
            await expect(
              intel.getByText(
                "Compare indexed maps and inspect round evidence",
              ),
            ).toBeVisible();
          }
          await expect(list).toHaveCount(3);
          // Cold: tree + five Raw/Blob pairs + two failed roster pairs.
          expect(stats.requests).toBe(warm ? 0 : 15);
          expect(stats.blobs).toBe(warm ? 0 : 7);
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

import { readFileSync, existsSync } from "node:fs";
const cases = "D:/ValorantIntelligenceData/temporary/analysis-membership.json";
if (existsSync(cases)) {
  const groups = JSON.parse(readFileSync(cases, "utf8")) as {
    exact: string[];
    own?: string[];
  }[];
  if (
    !groups.every(
      ({ exact, own }) =>
        exact.length &&
        [...exact, ...(own ?? [])].every((id) => /^\d+$/.test(id)),
    )
  )
    throw Error("Invalid local cohort");
  for (const [i, { exact, own }] of groups.entries())
    test("authorized cohort " + i, async ({ baseURL }) => {
      test.setTimeout(155000);
      const browser = await chromium.launch({ channel: "", args: [] });
      try {
        const context = await browser.newContext({
          baseURL,
          ignoreHTTPSErrors: true,
        });
        const page = await context.newPage();
        page.on("console", async (m) => {
          if (m.text().startsWith("EchoCore preparation failed")) {
            const { stage, category, percent } = await m.args()[1].jsonValue();
            console.log("EC05 preparation", i, stage, category, percent);
          }
        });
        await page.addInitScript(() => {
          const counts: string[] = [];
          (window as any).codes = counts;
          window.Worker = class extends Worker {
            constructor(url: string | URL, opts?: WorkerOptions) {
              super(url, opts);
              this.addEventListener("message", ({ data }) => {
                if (data.error)
                  counts.push(
                    [
                      "storage",
                      "expired",
                      "cancelled",
                      "invalid",
                      "timeout",
                      "source",
                      "evidence",
                    ].includes(data.error)
                      ? data.error
                      : "other",
                  );
                if (data.data?.rows && data.data?.revision)
                  counts.push("ranked");
              });
            }
          };
        });
        const stats = await deviceJourney(
          context,
          page,
          baseURL,
          exact.length,
          false,
          { exact, own },
        );
        try {
          const section = page.locator(".ec-intel");
          await expect(section.getByRole("tab")).toHaveCount(6);
          await section.getByRole("tab").last().click();
          await expect(section.locator(".ec-curve")).toBeVisible({
            timeout: 10000,
          });
          await expect(
            page.locator(".ec-findings[aria-label] .ec-finding-link"),
          ).toHaveCount(3, { timeout: 5000 });
          expect(stats.violations + stats.exceptions).toBe(0);
          expect(stats.events).toBe(new Set([...exact, ...(own ?? [])]).size);
          // Repeat the identical scope before switching teams. Compare in-page
          // so no restricted finding text enters the test report.
          const snapshot = () =>
            page.evaluate(() => {
              const rows = [
                ...document.querySelectorAll(
                  ".ec-findings[aria-label] .ec-finding-link",
                ),
              ];
              const text = JSON.stringify(rows.map((row) => row.textContent));
              const w = window as any;
              if (!w.cold) w.cold = text;
              return rows.length === 3 && text === w.cold;
            });
          expect(await snapshot()).toBe(true);
          const cold = stats.events;
          await page.evaluate(() => (location.hash = "selection"));
          const start = page.getByRole("button", {
            name: "Start Analysis",
            exact: true,
          });
          await expect(start).toBeEnabled();
          await expect(page.locator(".ec-replay")).toHaveCount(0);
          await start.click();
          await expect(page.locator(".ec-replay")).toBeVisible();
          await expect(section.getByRole("tab")).toHaveCount(6);
          await section.getByRole("tab").last().click();
          await expect(section.locator(".ec-curve")).toBeVisible();
          await expect(
            page.locator(".ec-findings[aria-label] .ec-finding-link"),
          ).toHaveCount(3);
          expect(await snapshot()).toBe(true);
          expect(stats.events).toBe(cold);
          expect(stats.violations + stats.exceptions).toBe(0);
          if (own) {
            await page
              .locator(".ec-findings[aria-label] .ec-finding-link")
              .first()
              .click();
            await expect(page.getByText("Finding Detail")).toBeVisible();
            await page.keyboard.press("Escape");
            const switchTeam = page
              .getByRole("button", { name: /^Switch to / })
              .first();
            await switchTeam.click();
            await expect(section.getByRole("tab")).toHaveCount(6);
            await expect(
              section.locator(".ec-players button[aria-pressed=true]"),
            ).toHaveCount(0);
          }
        } finally {
          console.log(
            "EC05 cohort",
            i,
            stats.events,
            await page.evaluate(() =>
              JSON.stringify((window as any).codes.slice(-5)),
            ),
          );
        }
      } finally {
        await browser.close();
      }
    });
}

import { verifyLifecycle } from "./gridLifecycle";
test("GRID session, restart, repair, guarded history and withdrawal", async ({
  baseURL,
}) => {
  test.setTimeout(180000);
  await verifyLifecycle(baseURL!);
});
