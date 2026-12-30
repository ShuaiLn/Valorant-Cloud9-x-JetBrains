import { test, expect } from "@playwright/test";
import { deviceJourney } from "./deviceJourney";
test("global tactical findings and exact evidence", async ({
  context,
  page,
  baseURL,
}) => {
  test.setTimeout(150000);
  const start = Date.now();
  const stats = await deviceJourney(context, page, baseURL, 3);
  const list = page.locator(".ec-findings[aria-label]:visible");
  const links = list.getByRole("link");
  await expect(links).toHaveCount(3);
  console.log("EC08 ready ms", Date.now() - start);
  const one = links.first();
  await one.focus();
  await one.hover();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const prefix = await links.allTextContents();
  expect((await one.locator("strong").textContent())?.length).toBeGreaterThan(
    0,
  );
  const go = async (path: string) =>
    page.evaluate((path) => (location.hash = path), path);
  await go("briefing");
  await expect(links).toHaveCount(5);
  expect((await links.allTextContents()).slice(0, 3)).toEqual(prefix);
  const editor = page.locator(".ec-paper");
  await expect(editor.getByText(/Screen only/)).toBeVisible();
  await expect(editor.getByText("Export PDF")).toHaveCount(0);
  await links.first().press("Enter");
  await expect(page.getByText("Finding Detail")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(links.first()).toBeFocused();
  await editor.getByLabel("Annotate finding").first().click();
  await editor.locator("textarea").fill("Check alternative explanations");
  await editor.getByLabel("Remove item", { exact: true }).last().click();
  await expect(links).toHaveCount(4);
  const reads = stats.events;
  for (const key of ["End", "Home"]) {
    await go("selection");
    await page.locator("#focus").click();
    await page.keyboard.press(key);
    await page.keyboard.press("Enter");
    const then = Date.now();
    await page.getByRole("button", { name: "Start Analysis" }).click();
    await expect(links).toHaveCount(3);
    console.log("EC08 focus resume ms", Date.now() - then);
    if (key === "End")
      expect(await links.allTextContents()).not.toEqual(prefix);
    else expect(await links.allTextContents()).toEqual(prefix);
    expect(stats.events).toBe(reads);
    await go("briefing");
    await expect(editor.locator("textarea")).toHaveValue(
      "Check alternative explanations",
    );
    if (key === "End") {
      await editor.getByText("Review new recommendations").click();
      await editor.getByText("Refresh automatic findings").click();
      await expect(links).toHaveCount(4);
      await editor.getByText(/Removed findings/).click();
      await editor.getByText("Add back").click();
    }
    await expect(links).toHaveCount(5);
    await go("analysis/replay");
    await expect(links).toHaveCount(3);
  }
  const before = stats.events;
  console.log("EC08 source reads", before);
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [768, 1024],
    [1024, 768],
    [820, 1180],
    [1180, 820],
    [360, 800],
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await list.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 &&
          Array.from(el.querySelectorAll("button")).every(
            (b) => b.scrollWidth <= b.clientWidth + 1,
          ),
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await list.getByText("View all").click();
  await expect.poll(() => links.count()).toBeGreaterThan(3);
  await expect(list.locator(".ec-finding-link:not(:has(strong))")).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Recorded observations" }).click();
  console.log("EC08 expanded", await links.count());
  const unscored = page
    .locator(".ec-observations .ec-finding-link:not(:has(strong))")
    .first();
  await unscored.press("Enter");
  await page.getByText("Add to briefing").click();
  await page.keyboard.press("Escape");
  await go("briefing");
  await expect(links).toHaveCount(6);
  await expect(list.locator(".ec-finding-link:not(:has(strong))")).toHaveCount(
    1,
  );
  await go("analysis/replay");
  await experiment(page);
  const tick = await page.locator(".ec-replay").getAttribute("data-index");
  await one.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Finding Detail")).toBeVisible();
  expect(stats.events).toBe(before);
  await expect(page.locator(".ec-replay")).toHaveAttribute("data-index", tick!);
  const openingSentence = await one.locator("span").innerText();
  const breakdown = await dialog.locator("dd").allTextContents();
  expect(
    Number(breakdown[0]) >= Number(breakdown[1]) &&
      Number(breakdown[1]) >= Number(breakdown[2]),
  ).toBe(true);
  if (breakdown[4]) {
    const [positive, eligible] = breakdown[4].split("/").map(Number);
    expect(
      positive <= eligible && positive <= Number(breakdown[1]) && eligible > 0,
    ).toBe(true);
    expect(
      Math.abs(parseFloat(breakdown[5]) - (100 * positive) / eligible) < 0.051,
    ).toBe(true);
  }
  await dialog.getByText("Add to briefing").click();
  await dialog.getByText("Open Analysis").click();
  const section = page.locator(".ec-intel");
  const tabs = section.getByRole("tab");
  await expect(tabs).toHaveCount(6);
  await expect(section.locator(".ec-players button").first()).toBeVisible({
    timeout: 15000,
  });
  // A lineup opens its scoped composition links. Check the actual evidence.
  await expect(
    section.getByRole("tab", { name: "Agent Composition" }),
  ).toHaveAttribute("aria-selected", "true");
  const scoped = section.getByRole("region", { name: "Linked Findings" });
  await expect(
    scoped.getByRole("link").filter({ hasText: openingSentence }),
  ).toBeVisible();
  await tabs.first().focus();
  await page.keyboard.press("End");
  await expect(tabs.last()).toBeFocused();
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await expect(section.getByText(/Round history/)).toBeVisible();
  const results = await section
    .getByRole("region", { name: "Round history" })
    .locator(".ec-round-strip button:not(:first-child) b")
    .allTextContents();
  const wins = results.filter((v) => v === "W").length;
  const known = wins + results.filter((v) => v === "L").length;
  expect(known > 0).toBe(true);
  for (const i of [2, 3, 4, 5, 1]) {
    await tabs.nth(i).click();
    await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true");
    await expect(
      section.locator(i === 4 ? ".op-card" : ".ec-kicker"),
    ).toBeVisible();
    if (i === 5) {
      const economy = section.locator(".ec-economics");
      const points = economy.locator(".ec-curve button");
      await points.first().focus();
      await economy.getByText("Equipment Changes", { exact: true }).click();
      const valid = await economy.evaluate((el) => {
        const rows = Array.from(el.querySelectorAll("details p"));
        const totals = [0, 0, 0];
        for (const row of rows) {
          const matches = row.textContent
            ?.replaceAll(",", "")
            .match(/Credits (\d+) → (\d+) · Equipment (\d+)/);
          if (!matches) return false;
          totals.forEach((_, i) => (totals[i] += Number(matches[i + 1])));
        }
        return (
          rows.length === 5 &&
          Array.from(el.querySelectorAll("tbody tr")).every(
            (tr, i) =>
              Number(
                tr.querySelector("td")!.textContent!.replaceAll(",", ""),
              ) === totals[i],
          )
        );
      });
      console.log(
        "EC09 reconciled",
        valid,
        "rounds",
        await points.count(),
        "similar",
        await section.locator(".ec-related button").count(),
      );
      expect(valid).toBe(true);
      const map = section.getByRole("button", { name: /^Historical map/ });
      const related = section.locator(".ec-related p button:first-child");
      await map.click();
      const choices = page.getByRole("dialog").getByRole("option");
      const prior = await choices.evaluateAll((nodes) =>
        nodes.findIndex((n) => n.getAttribute("aria-selected") === "true"),
      );
      const order = (await choices.allTextContents())
        .map((text, i) => ({ text, i }))
        .sort((a, b) => b.text.localeCompare(a.text));
      await page.keyboard.press("Escape");
      for (const { i } of order) {
        await map.click();
        await choices.nth(i).click({ timeout: 3500 });
        await expect(points.first()).toBeVisible();
        if (await related.count()) break;
      }
      const include = section
        .getByText("Include comparison", { exact: true })
        .first();
      await include.click();
      await expect(include).toBeDisabled();
      console.log("EC09 past-only references", await related.count());
      expect(await related.count()).toBeGreaterThan(0);
      const date = (await map.getAttribute("aria-label"))!.match(
        /\d{4}-\d\d-\d\d/,
      )![0];
      expect(
        (await related.allTextContents()).every(
          (t) => t.match(/\d{4}-\d\d-\d\d/)![0] < date,
        ),
      ).toBe(true);
      await map.click();
      await choices.nth(prior).click();
      await expect(points.first()).toBeVisible();
    }
  }
  await expect(section.locator(".ec-radar")).toBeVisible();
  const winMarker = section.locator('.ec-radar [data-marker="0-0"]');
  await expect(winMarker).toHaveAccessibleName(
    "Current Match · Win · " + ((100 * wins) / known).toFixed(1) + "% (" + wins + "/" + known + ")",
  );
  console.log(
    "EC08 round outcome reconciliation passed, detail rate present",
    !!breakdown[3],
  );
  await section.locator(".ec-players button").first().click();
  await section.getByRole("button", { name: "More", exact: true }).click();
  await expect(section.getByText(/Recorded performance/)).toBeVisible();
  await section.getByText("Return to Team Intelligence").click();
  for (const [width, height] of [
    [1920, 1080],
    [1366, 768],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    await section
      .locator(".ec-radar")
      .evaluate((el) => el.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(160);
    const checks = await section.evaluate((el) => {
      const nav = el.querySelector(".ec-local")!;
      const score = document.querySelector(".ec-score")!;
      return [
        el.scrollWidth <= el.clientWidth + 1,
        nav.getBoundingClientRect().top >=
          score.getBoundingClientRect().bottom - 1,
        getComputedStyle(nav).position === "sticky",
      ];
    });
    expect(checks).toEqual([true, true, true]);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  expect(stats.events).toBe(before);
  await section.getByText("Return to finding").click();
  await expect(dialog).toBeVisible();

  const event = Number((await dialog.innerText()).match(/Event (\d+)/)?.[1]);
  expect(event).toBeGreaterThan(0);
  await dialog.getByText("View Replay").click();
  await expect(page.locator(".ec-replay")).toHaveAttribute(
    "data-index",
    String(event - 1),
  );
  await page
    .getByRole("button", { name: /Return to / })
    .first()
    .click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Return", exact: true }).click();
  try {
    await expect(one).toBeFocused({ timeout: 20000 });
  } finally {
    console.log(
      "EC08 focus",
      await page.evaluate(() =>
        [
          document.activeElement?.tagName,
          document.activeElement?.className,
          document.querySelectorAll(".ec-finding-link").length,
          document.querySelectorAll("dialog").length,
        ].join("/"),
      ),
    );
  }
  await expect(page.locator(".ec-replay")).toHaveAttribute("data-index", tick!);
  await list.getByText("Show less").click();
  expect(await links.allTextContents()).toEqual(prefix);
  console.log("EC08 transfers", stats.events - before);
  expect(stats.violations).toBe(0);
  expect(stats.exceptions).toBe(0);
});

test("local project uses scoped replay evidence", async ({
  context,
  page,
  baseURL,
}) => {
  test.setTimeout(180000);
  await context.route("**/*", (r) =>
    new URL(r.request().url()).origin === baseURL ? r.continue() : r.abort(),
  );
  let pages = 0,
    manifests = 0;
  page.on("response", (r) => {
    if (r.url().includes("/replay/windows")) pages++;
    if (r.url().includes("/finding-inputs")) manifests++;
  });
  await context.route("**/finding-inputs", (r) => r.fulfill({ status: 503 }), {
    times: 1,
  });
  await page.goto("/");
  await page.getByLabel("Access code").fill(process.env.INTEGRATION_SESSION!);
  await page.getByLabel("Access code").press("Enter");
  const consent = page.getByRole("dialog");
  await page.locator(".ec-target.opponent").waitFor();
  if (await consent.count()) await page.keyboard.press("Escape");
  await page.locator(".ec-target.opponent").click();
  await page.getByLabel("Search teams").fill("Cloud9");
  await page
    .locator(".ec-teamrow")
    .filter({ hasText: "Cloud9" })
    .first()
    .click();
  await page.locator("#maps").click();
  await page.locator(".ec-history-row > button").first().click();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await page.getByRole("button", { name: "Start Analysis" }).click();
  const list = page.locator(".ec-findings:visible");
  try {
    await expect(page.locator(".ec-intel").getByRole("tab")).toHaveCount(6);
    await page.getByRole("button", { name: "Try again", exact: true }).click();
    await expect(list.getByRole("link")).toHaveCount(3, { timeout: 100000 });
    const read = pages;
    await list.getByRole("link").first().press("Enter");
    await expect(
      page.getByRole("dialog").getByText("Finding Detail"),
    ).toBeVisible();
    expect(pages).toBe(read);
    await page.getByText("Open Analysis").click();
    await expect(page.locator(".ec-players button").first()).toBeVisible();
    expect(pages).toBe(read);
  } finally {
    console.log(
      "EC08 project manifest reads and window pages",
      manifests,
      pages,
    );
  }
});

async function experiment(page: import("@playwright/test").Page) {
  const replay = page.locator(".ec-replay"),
    editor = replay.locator(".ec-experiment");
  const start = await replay.getAttribute("data-index");
  const enter = page.getByRole("button", { name: "What-If", exact: true });
  const map = replay.locator(".spatial-board").first();
  const board = await map.elementHandle();
  const entry = await enter.evaluate((el) => {
    const then = performance.now();
    (el as HTMLElement).click();
    return then;
  });
  await expect(editor).toBeVisible();
  console.log(
    "EC09 first visible check ms",
    Math.round(await page.evaluate((t) => performance.now() - t, entry)),
  );
  expect(await map.evaluate((el, prior) => el === prior, board)).toBe(true);
  await expect(editor).toBeVisible();
  await expect(replay.locator(".ec-timeline")).toHaveCount(0);
  await page.evaluate(() => {
    location.hash = "analysis/economy";
  });
  await expect(editor).toBeVisible();
  await editor.getByLabel(/Life ·/).selectOption("Alive");
  await editor.getByLabel(/Charges ·/).fill("2");
  await editor.getByLabel(/Credits ·/).fill("500");
  await editor.getByLabel("Hypothetical addition").selectOption("manual");
  await editor.getByLabel("Assumed free slot").selectOption("utility");
  await editor.getByLabel("Assumed price").fill("501");
  await expect(editor.getByRole("alert")).toBeVisible();
  await editor.getByLabel("Assumed price").fill("500");
  await expect(editor.getByText(/Within budget/)).toBeVisible();
  await editor.getByLabel("Hypothetical addition").selectOption("");

  await editor.getByLabel("Time left").fill("9000");
  const run = editor.getByRole("button", { name: "Run analysis" });
  await page.evaluate(() => {
    const original = Worker.prototype.postMessage;
    (window as any).restoreTrial = () => {
      Worker.prototype.postMessage = original;
    };
    Worker.prototype.postMessage = function (...args: any[]) {
      if (!args[0]?.binding || !args[0]?.input)
        return original.apply(this, args as any);
      const handler = this.onmessage;
      setTimeout(
        () =>
          handler?.call(
            this,
            new MessageEvent("message", {
              data: {
                binding: args[0].binding,
                seed: args[0].input.seed,
                result: {
                  method: "uniform",
                  draws: null,
                  editedPct: 77,
                  baselinePct: null,
                  changePp: null,
                  grid: [],
                },
              },
            }),
          ),
        400,
      );
    };
  });
  await run.click({ timeout: 5000 });
  await editor.getByText("Cancel", { exact: true }).click();
  await page.evaluate(() => (window as any).restoreTrial());
  await page.waitForTimeout(500);
  await expect(editor.getByText("Readiness Rate")).toHaveCount(0);
  await run.click({ timeout: 5000 });
  await expect(editor.getByText("Readiness Rate")).toBeVisible();
  const settings = editor
    .getByText(/Settings → Simulation Details/, { exact: true })
    .first();
  await settings.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText(/Wilson|Simulations ·/)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await editor.getByLabel("Calculation").selectOption("paired");
  await expect(editor.getByText("Readiness Rate")).toHaveCount(0);
  await editor.locator("textarea").fill("1000, 3000, 4500");
  await editor.getByLabel("Draws").fill("63");
  await run.click();
  await expect(editor.getByText("Readiness Rate")).toBeVisible();
  await expect(page.locator("#history-button")).toHaveJSProperty("inert", true);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page
    .getByRole("button", { name: "Simulation Details", exact: true })
    .click();
  await expect(dialog.getByText("Simulations · 63")).toBeVisible();
  await expect(dialog.getByText(/Edited readiness · 95% Wilson/)).toBeVisible();
  await page.keyboard.press("Escape");
  await editor.getByLabel("Reserved").fill("2");
  await expect(run).toBeDisabled();
  for (const [width, height] of [
    [1366, 768],
    [1024, 768],
    [768, 1024],
    [360, 800],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await editor.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
  }
  await editor.getByText("Reset Changes").click();
  await expect(editor.getByLabel("Reserved")).toHaveValue("0");
  await editor.getByText("Exit What-If").click();
  await expect(replay).toHaveAttribute("data-index", start!);
  await expect(replay.locator(".ec-timeline")).toBeVisible();
  expect(await map.evaluate((el, prior) => el === prior, board)).toBe(true);
  console.log("EC09 edit, details, lock, reset and exact exit passed");
}
