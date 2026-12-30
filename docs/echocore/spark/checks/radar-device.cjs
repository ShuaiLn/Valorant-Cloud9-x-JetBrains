const assert = require("node:assert/strict");
module.exports = async (page, r, repeat, samples) => {
  const section = page.locator(".ec-intel"),
    tabs = section.getByRole("tab"),
    radar = section.locator(".ec-radar"),
    players = section.locator(".ec-players button");
  const snap = () =>
    page.evaluate(async () => {
      await new Promise((ok) =>
        requestAnimationFrame(() => requestAnimationFrame(ok)),
      );
      return {
        dom: document.querySelectorAll("*").length,
        svg: document.querySelectorAll("svg").length,
        pending: window.capStats.settled,
        workers: window.capStats.created - window.capStats.retired,
        heap: performance.memory?.usedJSHeapSize ?? null,
        dialogs: document.querySelectorAll("dialog[open]").length,
      };
    });
  const point = radar.locator('[data-marker="0-0"]');
  const expand = async () => {
    await point.press("Enter");
    const choice = radar.locator(".radar-picker button").first();
    if (await choice.count()) await choice.press("Enter");
    await radar.locator(".sp-value").waitFor();
    assert.equal(await radar.locator(".sp-branch").count(), 4);
  };
  r.step = "team";
  await tabs.first().click();
  const outcomes = section
    .getByRole("region", { name: "Round history" })
    .locator(".ec-round-strip button:not(:first-child) b");
  await outcomes.first().waitFor();
  const all = await outcomes.allTextContents(),
    wins = all.filter((x) => x === "W").length,
    known = wins + all.filter((x) => x === "L").length;
  assert(known > 0);
  await tabs.nth(1).click();
  await point.waitFor();
  assert.equal(
    await point.getAttribute("aria-label"),
    "Current Match · Win · " +
      ((wins * 100) / known).toFixed(1) +
      "% (" +
      wins +
      "/" +
      known +
      ")",
  );
  r.reconciled = { wins, known };
  await expand();
  await page.keyboard.press("Escape");
  // Verify avatar hit targets and the measured dock under the actual application chrome.
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  r.step = "players";
  const count = await players.count();
  assert(count > 0);
  for (let i = 0; i < count; i++) {
    await players.nth(i).click();
    await radar.locator('[data-marker="0-0"][aria-label*="Kill"]').waitFor();
    assert.equal(await players.nth(i).getAttribute("aria-pressed"), "true");
  }
  r.players = count;
  await point.evaluate((e) => e.scrollIntoView({ block: "center" }));
  await snap();
  const bounds = () =>
    radar.evaluate((e) => [
      ...[".radar-frame", ".radar-plane", "details"].map((s) =>
        e.querySelector(s).getBoundingClientRect().toJSON(),
      ),
      window.scrollY,
    ]);
  const baseline = await bounds();
  await expand();
  await snap();
  const opened = await bounds();
  assert.deepEqual(opened, baseline);
  r.mobile = await radar.evaluate((e) => {
    const rect = e.getBoundingClientRect();
    const cards = [...e.querySelectorAll(".sp-branch")];
    return {
      width: rect.width,
      overflow: document.documentElement.scrollWidth - innerWidth,
      clipped: cards.filter(
        (c) => c.scrollHeight > c.clientHeight || c.scrollWidth > c.clientWidth,
      ).length,
      inside: cards.every((c) => {
        const b = c.getBoundingClientRect();
        return (
          b.left >= rect.left &&
          b.right <= rect.right &&
          b.bottom <= rect.bottom &&
          b.top >= rect.top
        );
      }),
    };
  });
  assert(r.mobile.inside && !r.mobile.overflow && !r.mobile.clipped);
  await page.keyboard.press("Escape");
  assert.deepEqual(await bounds(), baseline);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  r.step = "profile";
  await section.getByRole("button", { name: "More", exact: true }).click();
  await section.getByText("Return to Team Intelligence").waitFor();
  await expand();
  await page.keyboard.press("Escape");
  await section.getByText("Return to Team Intelligence").click();
  r.step = "cycles";
  for (let i = 0; i < (r.warm ? repeat : 1); i++) {
    const before = await snap();
    await players.nth(0).click();
    await point.waitFor();
    const prepared = await snap();
    await expand();
    const rendered = await snap();
    await page.keyboard.press("Escape");
    const closed = await snap();
    assert.equal(await radar.locator(".sp-value").count(), 0);
    await players.nth(count - 1).click();
    await point.waitFor();
    const returned = await snap();
    r.cycles.push({
      before,
      prepared,
      rendered,
      closed,
      returned,
      retained: samples.at(-1).total,
    });
  }
};
