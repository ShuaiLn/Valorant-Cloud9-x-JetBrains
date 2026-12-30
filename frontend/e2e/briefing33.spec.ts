import { test, expect } from "@playwright/test";

test("session draft and authorized practice copies", async ({
  page,
  baseURL,
}, info) => {
  expect(baseURL).toBe("http://127.0.0.1:5173");
  const problems: string[] = [];
  page.on("pageerror", () => problems.push("script"));
  page.on("request", (req) => {
    if (
      req.postData()?.includes("Spacing drill") ||
      /generate|explain/.test(req.url())
    )
      problems.push("transfer");
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("appearance", "system"));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByLabel("Access code").fill(process.env.COACH_SESSION!);
  await page.getByLabel("Access code").press("Enter");
  await page.locator(".ec-selection").waitFor();
  const success = await page.evaluate(async () => {
    const post = async (path: string, body: unknown) =>
      fetch("/api/v1/" + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    const result = await post("scopes/resolve", {
      teams: ["vct:LOUD", "vct:Team Vitality"],
      modules: ["Results"],
      n: 5,
    });
    if (!result.ok) return result.status;
    return (
      await post("reports/assemble", {
        scopeId: (await result.json()).id,
        kind: "counter",
        practice: true,
      })
    ).status;
  });
  expect(success).toBe(200);
  await page.evaluate(() => (location.hash = "settings/reports"));
  await page.getByRole("button", { name: /Restore sample/ }).click();
  const paper = page.locator(".ec-paper");
  await paper.getByText("Assemble report").waitFor({ state: "attached" });
  await paper.getByText("Scouting reports").click();
  const add = paper.getByText("Add coaching note");
  await add.click();
  const note = paper.locator("textarea").first();
  await expect(note).toBeFocused();
  await note.fill("Spacing drill");
  await add.click();
  const notes = paper.locator(".ec-draft-item");
  await expect(notes).toHaveCount(2);
  const secondNote = notes.nth(1).getByRole("textbox");
  await expect(secondNote).toBeFocused();
  await secondNote.fill("Identify the fallback caller.");
  await notes.nth(1).getByRole("button", { name: "Move up" }).press("Enter");
  await expect(paper.locator(".ec-draft-item").first()).toBeFocused();
  await expect(note).toHaveValue("Identify the fallback caller.");
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [1024, 768],
    [768, 1024],
    [360, 800],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await paper.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.evaluate(() => window.scrollTo(0, 0));
  if (process.env.EC10_CAPTURE === "1")
    await page.screenshot({
      path: info.outputPath("briefing.png"),
    });
  await paper.getByText("Assemble report").click();
  await paper.getByText("Include evidence in briefing").first().click();
  await paper.getByText("Open report evidence").click();
  await expect(paper.locator("article").first()).toBeFocused();
  await paper.getByText("Export PDF").click();
  const footer = paper.locator("footer");
  await footer.getByText("Confirm PDF").waitFor();
  await footer.getByText("Cancel review").click();
  await expect(note).toHaveValue("Identify the fallback caller.");
  await footer.getByText("Print Preview").click();
  await footer.getByText("Confirm PDF").waitFor();
  await footer.getByRole("combobox", { name: "Paper" }).selectOption("Letter");
  await footer.getByLabel("Move up", { exact: true }).nth(1).click();
  await footer
    .getByRole("combobox", { name: "Coach note · Attack" })
    .selectOption("response");
  await footer.getByLabel("Remove item", { exact: true }).nth(1).click();
  await expect(footer.getByText("Confirm PDF")).toHaveCount(0);
  await footer.getByText("Update preview").click();
  const preview = page.frameLocator("iframe[title='Approved print preview']");
  await expect(preview.locator("h2")).toHaveText([
    "Practice / Attack",
    "Practice / Defense",
  ]);
  await expect(preview.locator("body")).not.toContainText("Spacing drill");
  await expect(preview.locator("body")).toContainText("Rehearse");
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(note).toHaveValue("Identify the fallback caller.");
  await page.setViewportSize({ width: 360, height: 800 });
  expect(
    await footer.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
  await page.setViewportSize({ width: 1280, height: 720 });
  await footer.getByText("Confirm PDF").click();
  const pending = page.waitForEvent("download");
  await footer.getByText("Download once").click();
  const download = await pending;
  expect(await download.failure()).toBeNull();
  expect(download.suggestedFilename()).toBe("EchoCore-coach.pdf");
  await page.emulateMedia({ media: "print" });
  await expect(paper).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  const second = await page.context().newPage();
  await second.goto("/#briefing");
  // The entry script normalizes the URL before the authenticated shell mounts.
  await expect(second).toHaveURL(/#selection$/);
  await expect(second.locator(".ec-selection")).toBeVisible();
  await expect(second.locator(".ec-paper")).toHaveCount(0);
  await second.evaluate(() => (location.hash = "settings/reports"));
  await second.getByRole("button", { name: /Restore sample/ }).click();
  await second.locator(".ec-paper").waitFor();
  await expect(second.locator(".ec-paper textarea")).toHaveCount(0);
  await second.close();
  // Isolated presentation fixture after the real export. No generation or save.
  await page.route("**/api/v1/reports/assemble", (route) =>
    route.fulfill({
      json: {
        id: "fixture",
        scopeId: route.request().postDataJSON().scopeId,
        created: new Date().toISOString(),
        expires: new Date(Date.now() + 60000).toISOString(),
        kind: "counter",
        focus: "General",
        module: "Synthetic",
        synthetic: true,
        cached: true,
        teams: ["Sample"],
        brief: [],
        gaps: [],
        refs: {},
        printable: [],
        sections: [
          {
            id: "example",
            category: "Synthetic",
            subject: "Practice review",
            map: "Practice",
            model: "Display fixture",
            interpretation:
              "Rehearse the proposed response and its fallback in practice.",
            support: [],
            contrary: [],
            source: "Fixture",
            period: "Practice",
            side: "Attack",
            metric: "Coverage",
            value: "Unknown",
            trigger: "Review",
            response: "Discuss",
            contingency: "Pause",
            risk: "Unverified",
            limitation: "No historical evidence.",
          },
        ],
      },
    }),
  );
  await paper.getByText("Assemble report").click();
  const cached = paper.getByText(/Cached AI interpretation/);
  await expect(cached).toBeVisible();
  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: width === 360 ? "light" : "dark" });
    expect(
      await cached.evaluate((el) => {
        const style = getComputedStyle(el);
        return (
          style.backdropFilter === "none" &&
          style.boxShadow === "none" &&
          el.scrollWidth <= el.clientWidth + 1
        );
      }),
    ).toBe(true);
    const trigger = paper.getByRole("button", { name: /^Evidence · 0/ });
    await trigger.press("Enter");
    await expect(paper.getByText("None in this sample").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  expect(problems).toEqual([]);
});
