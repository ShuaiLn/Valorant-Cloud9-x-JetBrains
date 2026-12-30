// Launch through the disposable HTTPS harness from frontend. Fixture network
// is restricted by deviceJourney. Record counts only.
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const req = require("module").createRequire(path.resolve("package.json")),
  pw = req("playwright"),
  ts = req("typescript");
require.extensions[".ts"] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    }).outputText,
    f,
  );
const test = req("@playwright/test"),
  expect = test.expect.configure({ timeout: 20000 });
Object.defineProperty(test, "expect", { value: expect });
const { PNG } = req("pngjs");
const baseURL = "https://127.0.0.1:5173",
  dir = process.env.TEMP;

const [engine, tests, sizes = "1440,360"] = process.argv.slice(2);
const height = {
  1920: 1080,
  1440: 900,
  1366: 768,
  1280: 720,
  1024: 768,
  768: 1024,
  390: 844,
  360: 800,
};
async function main() {
  if (engine === "matrix") {
    for (const target of ["chromium", "firefox", "webkit"]) {
      const status = require("node:child_process").spawnSync(
        process.execPath,
        [__filename, target, tests, sizes, ...process.argv.slice(5)],
        { stdio: "inherit", env: process.env },
      ).status;
      if (status !== 0) process.exitCode = 1;
    }
    return;
  }
  const browser = await pw[engine === "edge" ? "chromium" : engine].launch(
    engine === "edge" ? { channel: "msedge" } : {},
  );
  let failed = 0;
  try {
    for (const name of tests.split(","))
      for (const width of sizes.split(",").map(Number)) {
        const prefix = path.join(
          dir,
          [name, engine, width, Date.now()].join("-"),
        );
        const ctx = await browser.newContext({
          baseURL,
          ignoreHTTPSErrors: true,
          serviceWorkers: "block",
          viewport: { width, height: height[width] },
          hasTouch: width < 800 && engine !== "firefox",
          reducedMotion: width < 800 ? "reduce" : "no-preference",
        });
        const page = await ctx.newPage();
        if (process.argv.includes("--static")) {
          assert(["Draft", "Links", "Header"].includes(name));
          await ctx.route("**/*", (route) => {
            const u = new URL(route.request().url());
            if (
              u.origin !== baseURL ||
              !/^\/((assets|brand)\/[\w.-]+)?$/.test(u.pathname)
            )
              return route.abort();
            return route.fulfill({
              path: path.join(
                dir,
                "candidate",
                u.pathname === "/" ? "index.html" : u.pathname,
              ),
            });
          });
        }
        const result = {
          name,
          engine,
          version: browser.version(),
          width,
          height: height[width],
          start: Date.now(),
          captures: [],
          errors: 0,
          status: "FAIL",
        };
        page.setDefaultTimeout(8500);
        page.on("pageerror", () => result.errors++);
        await page.addInitScript(
          (v) => localStorage.setItem("appearance", v),
          name === "Final" ? "system" : width < 800 ? "dark" : "light",
        );
        const capture = async (tag) => {
          await page.evaluate(() => document.fonts.ready);
          await page.evaluate(
            () =>
              new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve)),
              ),
          );
          const meta = await page.evaluate(() => ({
            title: document.title,
            hash: location.hash,
            overflow: document.documentElement.scrollWidth - innerWidth,
            theme: document.documentElement.dataset.theme,
            focus: document.activeElement?.tagName,
            boxes: [
              ...document.querySelectorAll(
                "h1,h2,button,a,input,dialog,[role=tablist],.ec-score",
              ),
            ]
              .filter((e) => e.getClientRects().length)
              .map((e) => [
                e.tagName,
                e.getAttribute("aria-label") || e.textContent?.slice(0, 60),
                e.getAttribute("aria-selected") ||
                  e.getAttribute("aria-pressed"),
                e.getBoundingClientRect().toJSON(),
              ]),
          }));
          result.captures.push({ tag, ...meta });
          fs.writeFileSync(
            prefix + "-" + tag + ".aria",
            await page.locator("body").ariaSnapshot(),
          );
          await page.screenshot({
            path: prefix + "-" + tag + ".png",
            animations: "disabled",
          });
          assert(meta.overflow <= 1, "page overflow");
          if (tag === "draft-empty" && process.argv.includes("--measure")) {
            const samples = await page.evaluate(async () => {
              const b = document.querySelector(".ec-history-row > button");
              const frames = [],
                responses = [];
              const next = () => new Promise((r) => requestAnimationFrame(r));
              let last = await next();
              for (let i = 0; i < 100; i++) {
                const start = performance.now();
                if (i % 5 === 0) b.click();
                const now = await next();
                if (i % 5 === 0) responses.push(performance.now() - start);
                frames.push(now - last);
                last = now;
              }
              return {
                frames,
                responses,
                checked: b.getAttribute("aria-pressed"),
                heap: performance.memory?.usedJSHeapSize ?? null,
              };
            });
            assert.equal(samples.checked, "false");
            result.performance = samples;
            result.variants = [];
            for (const [w, h] of [
              [1920, 1080],
              [1366, 768],
              [1280, 720],
              [1024, 768],
              [768, 1024],
              [390, 844],
              [844, 390],
              [640, 360],
            ]) {
              await page.setViewportSize({ width: w, height: h });
              await page.waitForTimeout(90);
              const layout = await page.evaluate(() => ({
                overflow: document.documentElement.scrollWidth - innerWidth,
                teams: Array.from(document.querySelectorAll(".ec-target")).map(
                  (el) => el.getBoundingClientRect().toJSON(),
                ),
                vs: document
                  .querySelector(".ec-duel")
                  ?.getBoundingClientRect()
                  .toJSON(),
              }));
              result.variants.push({ w, h, ...layout });
              assert(layout.overflow <= 1 && layout.teams.length === 2);
              await page.screenshot({
                path: prefix + "-reflow-" + w + ".png",
                animations: "disabled",
              });
            }
            await page.setViewportSize({ width, height: height[width] });
          }
          if (process.argv.includes("--measure") && tag !== "error") {
            const crop = page
              .locator(
                tag === "VR-10"
                  ? ".ec-timeline"
                  : tag === "VR-12"
                    ? ".ec-player"
                    : tag === "VR-11"
                      ? ".ec-observation-tools"
                      : tag === "VR-13" || tag === "VR-14"
                        ? ".ec-plane"
                        : tag === "draft-focus"
                          ? "#ec-focus-options"
                          : tag.startsWith("draft")
                            ? ".ec-duel"
                            : tag === "VR-28"
                              ? ".ec-duel"
                              : tag === "VR-26" || tag === "VR-27"
                                ? "dialog[open]"
                                : ".ec-score",
              )
              .first();
            await crop.scrollIntoViewIfNeeded();
            await page.mouse.move(1, 1);
            await page.waitForTimeout(390);
            if (name === "Replay")
              await crop.evaluate(async (el) => {
                await Promise.allSettled(
                  el
                    .getAnimations({ subtree: true })
                    .filter(
                      (a) => a.effect?.getTiming().iterations !== Infinity,
                    )
                    .map((a) => a.finished),
                );
              });
            const clip = await crop.boundingBox();
            assert(clip && clip.width > 0 && clip.height > 0);
            const a = PNG.sync.read(
              await page.screenshot({ clip, animations: "disabled" }),
            );
            const b = PNG.sync.read(
              await page.screenshot({ clip, animations: "disabled" }),
            );
            if (!a.data.equals(b.data)) {
              fs.writeFileSync(
                prefix + "-" + tag + "-a.png",
                PNG.sync.write(a),
              );
              fs.writeFileSync(
                prefix + "-" + tag + "-b.png",
                PNG.sync.write(b),
              );
            }
            const match =
              a.width === b.width &&
              a.height === b.height &&
              a.data.equals(b.data);
            result.captures.at(-1).crop = {
              width: a.width,
              height: a.height,
              match,
            };
            assert(match, "unstable visual crop " + tag);
          }
        };
        try {
          const check = req(
            "./e2e/spark" +
              (["Mixed", "Moments", "Menu", "Filter","Operator"].includes(name)
                ? "Routes"
                : name === "Pace"
                  ? "Replay"
                  : name) +
              ".ts",
          )["verify" + name];
          result.trace = await check(page, capture);
          assert.equal(result.errors, 0);
          result.status = "PASS";
        } catch (e) {
          failed++;
          result.guard = await page
            .evaluate(() => window.guard)
            .catch(() => null);
          result.reason = (e.message ?? "").split("\n")[0].slice(0, 80);
          result.failure = [
            e.name,
            e.stack
              .split("\n")
              .filter((l) => l.includes("spark") || l.includes("dashboard.cjs"))
              .slice(-4),
          ];
          if (["Draft", "Links", "Header"].includes(name))
            fs.writeFileSync(prefix + ".err", e.stack);
          if (
            !(await page
              .getByLabel("Access code")
              .count()
              .catch(() => 1))
          )
            await capture("error").catch(() => {});
        } finally {
          result.elapsed = Date.now() - result.start;
          fs.writeFileSync(prefix + ".json", JSON.stringify(result));
          console.log(
            name,
            engine,
            width,
            result.status,
            result.captures.length,
            result.errors,
            result.failure ?? "",
          );
          await ctx.close();
        }
      }
  } finally {
    await browser.close();
  }
  if (failed) process.exitCode = 1;
}
main().catch((e) => {
  console.log(
    e.name,
    e.stack?.match(/dashboard\.cjs:\d+/g),
    String(e.message)
      .split("\n")[0]
      .split(":")[0]
      .replace(/[^A-Za-z. ]/g, "")
      .slice(0, 44),
  );
  process.exitCode = 1;
});
