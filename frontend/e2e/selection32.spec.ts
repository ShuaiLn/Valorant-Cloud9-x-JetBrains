import { test, expect } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
const out = process.env.ACTIVITY_RESULTS!;
test.skip(!out, "Dedicated local database only");
test.use({ hasTouch: true });
test("selection, frozen samples, context and responsive editing", async ({
  page: p,
  context,
  baseURL,
}) => {
  test.setTimeout(150000);
  const errors: string[] = [],
    requests: string[] = [];
  await context.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (url.origin !== baseURL) return r.abort();
    requests.push(url.pathname);
    return r.continue();
  });
  p.on("pageerror", () => errors.push("script"));
  p.on("response", (r) => {
    if (r.status() >= 400)
      console.log(
        "EC03 response",
        r.status(),
        new URL(r.url()).pathname.split("/")[3],
      );
  });
  await p.goto("/");
  await p.getByLabel("Access code").fill(process.env.COACH_SESSION!);
  await p.getByLabel("Access code").press("Enter");
  const button = (name: string) => p.getByRole("button", { name, exact: true });
  const dialog = p.locator("dialog[open]");
  const capture = async (name: string) => {
    if (process.env.ACTIVITY_CAPTURE === "1")
      await p.screenshot({
        animations: "disabled",
        path: join(out, name + ".png"),
        mask: [p.locator("[data-team], .scopebar")],
      });
  };
  const check = async () => {
    expect(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          Array.from(document.querySelectorAll("dialog[open]")).every(
            (el) => el.scrollWidth <= el.clientWidth + 1,
          ),
      ),
    ).toBeTruthy();
  };
  await expect(p.locator(".ec-target.opponent")).toBeVisible();
  const team = async (slot: string, id: string) => {
    await p.locator(".ec-target." + slot).press("Enter");
    await p.getByLabel("Search teams").fill(id);
    await p.locator('[data-team="' + id + '"]').press("Enter");
    await expect(p.locator(".ec-target." + slot)).toBeFocused();
  };
  await capture("start");
  await team("opponent", "vct:LOUD");
  await expect(button("Start Analysis")).toBeEnabled();
  await team("own", "vct:Team Vitality");
  await p.locator("#focus").selectOption("economy");
  const results = [];
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [820, 1180],
    [1180, 820],
    [390, 844],
    [844, 390],
  ]) {
    console.log("EC03 viewport", width);
    await p.setViewportSize({ width, height });
    await p
      .getByLabel("Appearance")
      .selectOption(
        width === 390 ? "system" : width === 1280 ? "light" : "dark",
      );
    await check();
    await p.locator("#maps").press("Enter");
    await expect(dialog.locator("[data-series]").first()).toBeVisible();
    await check();
    if (width === 1280 || width === 390) await capture("matches" + width);
    await dialog.getByRole("switch").click();
    await expect(
      dialog.getByText("Head-to-head", { exact: true }),
    ).toBeVisible();
    await dialog.getByRole("switch").click();
    await p.keyboard.press("Escape");
    await expect(p.locator("#maps")).toBeFocused();
    await p.locator("#filters").click();
    await dialog.locator("summary").nth(2).click();
    await check();
    await p.keyboard.press("Escape");
    await p.locator(".ec-target.own").tap();
    await check();
    await p.keyboard.press("Escape");
    results.push({
      width,
      height,
      keyboard: true,
      touch: true,
      outcome: "PASS",
    });
  }
  await p.setViewportSize({ width: 1366, height: 768 });
  await p.locator("#maps").click();
  await dialog.getByRole("switch").click();
  const from = dialog.getByLabel("From · UTC");
  const through = dialog.getByLabel("Through · UTC");
  await from.fill("2001-01-01");
  await through.fill("2001-01-01");
  await expect(dialog.getByText(/No direct encounters/)).toBeVisible();
  await expect(dialog.getByText(/Use nearest series/)).toBeVisible();
  await dialog.getByRole("switch").click();
  await expect(from).toHaveValue("");
  await dialog.getByRole("switch").click();
  await expect(from).toHaveValue("2001-01-01");
  await dialog.getByText(/Use nearest series/).click();
  await expect(dialog.locator("[data-series][aria-pressed=true]")).toHaveCount(
    1,
  );
  await dialog.getByRole("switch").click();
  await expect(dialog.locator("[data-series][aria-pressed=true]")).toHaveCount(
    0,
  );
  await dialog
    .locator(".ec-history-row")
    .filter({ hasNotText: "LOUD" })
    .first()
    .locator("[data-map]")
    .first()
    .click();
  await dialog.getByRole("button", { name: "LOUD", exact: true }).click();
  await dialog
    .locator(".ec-history-row")
    .filter({ hasNotText: "Team Vitality" })
    .first()
    .locator("[data-map]")
    .first()
    .click();
  await dialog
    .getByRole("button", { name: "Team Vitality", exact: true })
    .click();

  await button("Done").click();
  await p.locator("#filters").click();
  await dialog.locator("summary").nth(2).click();
  await dialog.getByLabel("Sample policy").selectOption("Latest Complete");
  await dialog.getByLabel("Results", { exact: true }).check();
  await button("Done").click();
  await button("Start Analysis").click();
  await expect(dialog).toContainText("Proposed dates");
  const resolved = p.waitForResponse((r) =>
    r.url().endsWith("/scopes/resolve"),
  );
  await dialog.getByText("Apply Latest Complete").click();
  const response = await resolved;
  expect(response.status()).toBe(200);
  const data = await response.json();
  expect(data.request.focus).toBe("economy");
  await expect(p.locator(".ec-board")).toContainText("Independent histories");
  const board = p.locator(".ec-board");
  for (const { width, height } of results) {
    await p.setViewportSize({ width, height });
    await check();
    await expect(board.locator("button").first()).toBeInViewport();
    if (width === 390 || width === 844) await capture("board" + width);
  }
  await p.setViewportSize({ width: 1366, height: 768 });
  const ids = data.request.teams;
  for (const id of ids) {
    const entry = data.teams[id].modules.Results.selected[0];
    expect(entry.maps).toHaveLength(1);
    expect(entry.names).not.toEqual(
      expect.arrayContaining(["LOUD", "Team Vitality"]),
    );
    await expect(board).toContainText(entry.id);
    await expect(board).toContainText(entry.maps[0].score || "Score unknown");
    for (const n of entry.names)
      await expect(board.locator("button").first()).toHaveAccessibleName(
        new RegExp(n),
      );
    await board.locator("button").last().click();
  }
  await p.locator(".workflow a[href='#reports']").click();
  await expect(board).toBeVisible();
  await expect(p.locator(".ec-board.compact")).toBeVisible({ timeout: 8000 });
  await board.locator("button").first().click();
  await expect(dialog).toContainText("Match history");
  await p.keyboard.press("Escape");
  await expect(board.locator("button").first()).toBeFocused();
  await p.locator(".workflow a[href='#explorer']").click();
  await expect(p.locator("#focus")).toHaveValue("economy");
  expect(errors).toEqual([]);
  expect(requests.filter((s) => s.endsWith("/scopes/resolve"))).toHaveLength(1);
  writeFileSync(
    join(out, "selection.json"),
    JSON.stringify({ results, requests: requests.length, errors }),
  );
});
