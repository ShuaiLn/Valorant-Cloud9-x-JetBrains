// G14 shipped entry, with an entirely local denied session and no credentials.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  req = require("node:module").createRequire(path.resolve("package.json")),
  { expect } = req("@playwright/test"),
  { PNG } = req("pngjs");

function contrast() {
  const css = getComputedStyle(document.documentElement);
  const luma = (name) => {
    const color = css.getPropertyValue("--ec-" + name).trim();
    if (!/^#[\da-f]{6}$/i.test(color)) throw Error("Unexpected token");
    return color
      .slice(1)
      .match(/../g)
      .reduce((total, channel, i) => {
        const s = parseInt(channel, 16) / 255;
        return (
          total +
          [0.2126, 0.7152, 0.0722][i] *
            (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
        );
      }, 0);
  };
  const ratio = (fg, bg) => {
    const a = luma(fg),
      b = luma(bg);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  const surfaces = ["page", "raised"];
  return {
    text: Math.min(
      ratio("on-red", "red"),
      ...surfaces.flatMap((bg) =>
        ["ink", "secondary", "selected"].map((fg) => ratio(fg, bg)),
      ),
    ),
    focus: Math.min(...surfaces.map((bg) => ratio("focus", bg))),
  };
}

async function run(engine) {
  const browser = await req("playwright")[engine].launch();
  const base = "https://127.0.0.1:5173";
  const file = path.join(
    process.env.TEMP,
    "access-" + engine + "-" + Date.now(),
  );
  const report = {
    engine,
    version: browser.version(),
    rows: [],
    errors: 0,
    unexpected: 0,
  };
  try {
    const page = await browser.newPage({
      hasTouch: true,
      serviceWorkers: "block",
    });
    page.on("pageerror", () => report.errors++);
    let requests = 0;
    await page.route("**/*", (r) => {
      requests++;
      const url = new URL(r.request().url());
      if (url.origin === base && r.request().method() === "GET") {
        if (url.pathname === "/api/v1/auth/session")
          return r.fulfill({ status: 401, json: {} });
        if (/^\/((assets|brand)\/[\w.-]+)?$/.test(url.pathname))
          return r.fulfill({
            path: path.join(
              "dist",
              url.pathname === "/" ? "index.html" : url.pathname,
            ),
          });
      }
      report.unexpected++;
      return r.abort();
    });
    await page.addInitScript(() => {
      window.changes = [];
      const save = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        window.changes.push(
          k === "appearance" && ["dark", "light", "system"].includes(v),
        );
        return save.call(this, k, v);
      };
      new MutationObserver(() => {
        const t = document.documentElement?.dataset.theme;
        if (t && !window.initialTheme) window.initialTheme = t;
        if (document.querySelector(".ec-replay,.ec-analysis,.ec-paper"))
          window.leak = true;
      }).observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
      });
    });
    const root = page.locator("html"),
      choice = page.locator(".appearance button");
    const settle = () =>
      page.evaluate(() =>
        document.fonts.ready.then(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve(true)),
              ),
            ),
        ),
      );
    for (const [width, height, mode] of [
      [1440, 900, "light"],
      [360, 800, "dark"],
      [844, 390, "system"],
    ]) {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({
        colorScheme: "light",
        reducedMotion: width === 1440 ? "no-preference" : "reduce",
      });
      if (page.url() === "about:blank")
        await page.goto(base + "/#analysis/replay");
      else await page.reload();
      await expect(page.getByLabel("Access code")).toBeFocused();
      await settle();
      const before = requests;
      if (width === 360) await choice.tap();
      else await choice.press("Space");
      await page.keyboard.press("Escape");
      await expect(choice).toBeFocused();
      await choice.press("Enter");
      await page.keyboard.press(mode[0]);
      await page.keyboard.press("Enter");
      const theme = mode === "system" ? "light" : mode;
      await expect(root).toHaveAttribute("data-mode", mode);
      await expect(root).toHaveAttribute("data-theme", theme);
      await settle();
      const changes = await page.evaluate(() => window.changes);
      assert.deepEqual(changes, [true]);
      assert.equal(requests, before);
      await page.reload();
      await expect(page.getByLabel("Access code")).toBeFocused();
      assert.equal(await page.evaluate(() => window.initialTheme), theme);
      await page.keyboard.press("Tab");
      await settle();
      assert(
        await page.evaluate(() => {
          const el = document.activeElement;
          return (
            el.matches(":focus-visible") &&
            parseFloat(getComputedStyle(el).outlineWidth) > 0
          );
        }),
      );
      const ratios = await page.evaluate(contrast);
      assert(ratios.text >= 4.5 && ratios.focus >= 3, JSON.stringify(ratios));
      for (const zoom of width === 1440 ? [1, 2] : [1]) {
        await root.evaluate((e, z) => (e.style.zoom = String(z)), zoom);
        await settle();
        assert(
          await page.evaluate(
            () =>
              !window.leak &&
              document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        const snapshot = () =>
          page
            .locator("form")
            .screenshot({ animations: "disabled", caret: "hide" });
        const a = await snapshot(),
          b = await snapshot();
        assert(PNG.sync.read(a).data.equals(PNG.sync.read(b).data));
        fs.writeFileSync(file + "-" + width + "-" + zoom + ".png", a);
        report.rows.push({ width, height, mode, zoom, ratios });
      }
    }
    assert.equal(report.errors + report.unexpected, 0);
    report.pass = true;
  } finally {
    fs.writeFileSync(file + ".json", JSON.stringify(report));
    await browser.close();
  }
}
run(process.argv[2]).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
