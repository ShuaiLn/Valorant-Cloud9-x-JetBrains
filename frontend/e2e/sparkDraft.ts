import { expect, type Page } from "@playwright/test";

// Controlled, browser-only directory. It cannot start provider work.
export async function verifyDraft(
  page: Page,
  capture: (name: string) => Promise<void>,
) {
  const source = "VCT Reference";
  const teams = [
    { id: "vct:a", name: "Aurora", source, count: 5 },
    { id: "vct:b", name: "Horizon", source, count: 5 },
    {
      id: "vct:c",
      name: "Long team name · Étoile des montagnes 雪山選手団",
      source,
      count: 1,
    },
  ];
  const rows = Array.from({ length: 5 }, (_, i) => ({
    id: "series" + i,
    date: "2026-02-0" + (5 - i),
    source,
    names: [teams[0].name, i ? "Team " + i : teams[1].name],
    participants: ["vct:a", i ? "vct:" + i : "vct:b"],
    event: i ? "Open Cup" : "Winter Finals",
    maps: ["Lotus", i ? "Haven" : "Icebox"].map((name, k) => ({
      id: "game" + i + "-" + k,
      name,
      score: k ? "11 – 13" : "13 – 9",
    })),
    coverage: { features: { results: "Available", positions: "Unknown" } },
  }));
  let previews = 0;
  let release!: () => void;
  const wait = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/v1/**", async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.slice("/api/v1/".length);
    if (path === "auth/session")
      return route.fulfill({
        json: {
          authenticated: true,
          local: false,
          purpose: "summary",
          role: "participant",
          idle: 1800,
          binding: "a".repeat(64),
          expires: Math.floor(Date.now() / 1000) + 1800,
        },
      });
    if (path === "device/access")
      return route.fulfill({ json: { enabled: false } });
    if (path === "jobs/updates")
      return route.fulfill({
        json: { jobs: [], notifications: [], unread: 0, since: 0 },
      });
    if (path === "selection/directory" || path === "scopes/teams")
      return route.fulfill({
        json: {
          teams,
          presets: { Results: ["results"] },
          features: ["results"],
        },
      });
    if (path === "scouting/matches") {
      await wait;
      const team = req.postDataJSON().team;
      return route.fulfill({
        json: {
          matches:
            team === "vct:c"
              ? [
                  {
                    ...rows[0],
                    names: [teams[2].name, "Unavailable"],
                    maps: [],
                    coverage: { features: {} },
                  },
                ]
              : team === "vct:b"
                ? rows.map((row, i) =>
                    i
                      ? {
                          ...row,
                          names: ["Horizon", "Team " + i],
                          participants: ["vct:b", "vct:" + i],
                          id: "other" + i,
                        }
                      : row,
                  )
                : rows,
          players: [],
          nextCursor: null,
        },
      });
    }
    if (path === "selection/preview") {
      previews++;
      const { cohorts } = req.postDataJSON();
      const samples = Object.fromEntries(
        Object.entries(cohorts).map(([team, c]) => {
          const { seriesIds, instances } = c as {
            seriesIds: string[];
            instances: Record<string, string[]>;
          };
          return [
            team,
            {
              Results: {
                requested: seriesIds.length,
                selected: seriesIds.map((id) => {
                  const row = rows.find(
                    (v) => v.id === id.replace("other", "series"),
                  )!;
                  return {
                    id,
                    date: row.date,
                    maps: instances[id] ?? row.maps.map((m) => m.id),
                    missing: {},
                  };
                }),
              },
            },
          ];
        }),
      );
      return route.fulfill({ json: { samples, revision: "draft-v1" } });
    }
    return route.fulfill({ status: 404, json: {} });
  });
  await page.goto("/#selection");
  const choose = async (role: string, name: string) => {
    await page.locator(".ec-target." + role).click();
    await page.locator(".ec-teamrow").filter({ hasText: name }).click();
  };
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const start = button("Start Analysis");
  const row = page.locator(".ec-history-row");
  const series = page.locator(".ec-history-row > button");
  const checked = page.locator('.ec-history-row > button[aria-pressed="true"]');
  const chips = row.first().locator(":scope > div > button");
  await expect(start).toBeDisabled();
  await choose("opponent", "Aurora");
  await expect(page.locator(".ec-history-skeleton")).toBeVisible();
  await expect(page.locator(".ec-history-skeleton button")).toHaveCount(0);
  release();
  await expect(row).toHaveCount(5);
  await expect(checked).toHaveCount(0);
  await expect(start).toBeDisabled();
  await expect(page.locator(".ec-selection")).not.toContainText(
    /First record|Selected Historical Series/i,
  );
  await expect(page.locator(".ec-selection .lucide-calendar-days")).toHaveCount(
    0,
  );
  await expect(page.locator(".ec-shortcuts [aria-pressed=true]")).toHaveCount(
    0,
  );
  expect(previews).toBe(0);
  await capture("draft-empty");
  await series.first().click();
  await expect(start).toBeEnabled();
  await expect(chips.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(chips.nth(1)).toHaveAttribute("aria-pressed", "true");
  await chips.nth(0).click();
  await expect(chips.nth(0)).toHaveAttribute("aria-pressed", "false");
  await expect(chips.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(start).toBeEnabled();
  await row.first().evaluate((el) => el.scrollIntoView({ block: "center" }));
  await capture("draft-checked");
  await chips.nth(1).click();
  await expect(checked).toHaveCount(0);
  await expect(start).toBeDisabled();
  const focus = page.locator("#focus");
  await focus.press("Enter");
  await expect(page.getByRole("option")).toHaveCount(7);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.keyboard.press("ArrowDown");
  await expect(focus).toContainText("General Analysis");
  await capture("draft-focus");
  await page.keyboard.press("Escape");
  await expect(focus).toBeFocused();
  await expect(focus).toContainText("General Analysis");
  await focus.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(focus).toContainText("Attack Patterns");
  await expect(focus).toBeFocused();
  await focus.click();
  await page.keyboard.press("End");
  await page.getByRole("heading", { name: "Match history" }).click();
  await expect(focus).toContainText("Attack Patterns");
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) {
    await focus.tap();
    await page.getByRole("option", { name: "Economy" }).tap();
    await expect(focus).toContainText("Economy");
  }
  const search = page.getByLabel("Search matches");
  for (const term of ["Horizon", "Winter Finals", "Icebox"]) {
    await search.fill(term);
    await expect(row).toHaveCount(1);
    await expect(row).toContainText("Icebox");
  }
  await search.fill("No such series");
  await button("Reset filters").click();
  for (const n of [1, 3, 5, 10]) {
    await button(String(n)).click();
    await expect(checked).toHaveCount(Math.min(5, n));
  }
  await button("Custom").click();
  await page.getByLabel("Custom series count").fill("2");
  await button("Apply count").click();
  await expect(checked).toHaveCount(2);
  await button("Clear").click();
  await expect(start).toBeDisabled();
  await page.locator("#maps").click();
  await series.nth(1).click();
  await button("Cancel").click();
  await expect(checked).toHaveCount(0);
  await page.locator("#maps").click();
  await series.nth(1).click();
  await button("Done").click();
  await expect(checked).toHaveCount(1);
  await choose("own", "Horizon");
  await expect(row).toHaveCount(5);
  await expect(start).toBeDisabled();
  await expect(checked).toHaveCount(0);
  await button("3").click();
  await expect(checked).toHaveCount(3);
  await expect(start).toBeEnabled();
  await page.getByRole("switch").click();
  await expect(row).toHaveCount(1);
  await expect(start).toBeDisabled();
  await page.getByRole("switch").click();
  await expect(checked).toHaveCount(3);
  await button("Aurora").click();
  await expect(checked).toHaveCount(1);
  await expect(checked).toContainText("Team 1");
  await page.locator("#filters").click();
  await page.getByText("Independent Team Date Ranges").click();
  await page.getByLabel(/From · UTC/).fill("2026-02-04");
  await page.getByLabel(/Through · UTC/).fill("2026-02-04");
  await button("Done").click();
  await expect(row).toHaveCount(1);
  await expect(start).toBeEnabled();
  await row.first().evaluate((el) => el.scrollIntoView({ block: "center" }));
  await capture("draft-independent");
  await choose("opponent", "Long team");
  await expect(start).toBeDisabled();
  await expect(checked).toHaveCount(0);
  await expect(series).toBeDisabled();
  await page.evaluate(() => window.scrollTo(0, 0));
  await capture("draft-long");
  await expect(series).toContainText("No eligible games or results");
  await row.first().evaluate((el) => el.scrollIntoView({ block: "center" }));
  await capture("draft-unavailable");
}
