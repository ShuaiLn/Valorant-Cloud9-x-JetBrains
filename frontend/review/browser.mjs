// Run from frontend after building the separate review entry. Only the static review bundle is served.
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { book, sheets, states } from "./book.ts";

const viewportPairs = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 720],
  [820, 1180],
  [1180, 820],
  [390, 844],
  [844, 390],
];
const [pass, folder] = process.argv.slice(2);
assert(
  ["composition", "interaction", "final", "recheck"].includes(pass) &&
    /^D:[\\/]/i.test(folder),
);
const out = join(folder, pass);
mkdirSync(out, { recursive: true });
const root = "D:/ValorantIntelligenceData/cache/ec-compositions/build";
const server = createServer((req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (
    !/^\/(?:brand|review|assets)\/[a-zA-Z0-9_-]+\.(css|js|html|png)$/.test(path)
  ) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader(
    "Content-Type",
    {
      js: "text/javascript",
      html: "text/html",
      css: "text/css",
      png: "image/png",
    }[path.split(".").pop()],
  );
  res.end(readFileSync(root + path));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = "http://127.0.0.1:" + server.address().port + "/review/index.html";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const errors = [],
  records = [],
  stats = [];
const keyViews = [
  "signIn",
  "matches",
  "summary",
  "replay",
  "heat",
  "cell",
  "event",
  "edit",
  "findings",
  "detail",
  "team",
  "economy",
  "briefing",
  "print",
  "settings",
  "management",
];
const now = Date.now();
try {
  for (const [width, height] of viewportPairs) {
    const size = width + "x" + height,
      touch = width < 1200,
      light = pass === "interaction";
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: touch,
      colorScheme: light ? "light" : "dark",
      reducedMotion: pass === "final" ? "reduce" : "no-preference",
    });
    const p = await context.newPage();
    p.setDefaultTimeout(4000);
    p.on("pageerror", (e) =>
      errors.push([size, "render", e.message.slice(0, 120)]),
    );
    await p.goto(url);
    await p.waitForSelector("main");
    const action = async (loc) =>
      touch && pass !== "final"
        ? loc.tap()
        : (await loc.focus(), await p.keyboard.press("Enter"));
    const select = p.locator("header select");
    if (pass !== "composition")
      await select.selectOption(light ? "light" : "system");
    const snap = async (key) =>
      p.screenshot({
        path: join(out, size + "-" + key + ".png"),
        animations: "disabled",
        fullPage: !(await p.locator("dialog[open]").count()),
      });
    const review =
      pass === "recheck"
        ? [
            "replay",
            "actor",
            "heat",
            "cell",
            "event",
            "trade",
            "detail",
            "counter",
            "summary",
            "team",
            "report",
            "briefing",
          ]
        : pass === "composition"
          ? keyViews
          : sheets;
    for (const id of review) {
      await p.evaluate((key) => {
        location.hash = key;
      }, id);
      await p
        .locator("main[data-sheet=" + id + "]")
        .waitFor({ state: "attached" });
      const check = await p.evaluate(() => {
        const box = document.documentElement;
        const flat = [...document.querySelectorAll("[data-flat]")].map(
          (e) => e.dataset.flat,
        );
        const bad = [...document.querySelectorAll("body,body *")].filter(
          (el) => getComputedStyle(el).backdropFilter !== "none",
        );
        const outside = [
          ...document.querySelectorAll("button,input,textarea,select,summary"),
        ]
          .filter((el) => {
            if (
              !el.getClientRects().length ||
              el.closest(".scroll,.switch,nav")
            )
              return false;
            const r = el.getBoundingClientRect();
            return r.left < -1 || r.right > innerWidth + 1;
          })
          .map((e) => e.innerText.slice(0, 24));
        return [
          box.scrollWidth - innerWidth,
          bad.length,
          outside,
          flat,
          box.dataset.theme,
        ];
      });
      if (
        check[0] > 0 ||
        check[1] ||
        check[2].length ||
        check[4] !== (light ? "light" : "dark")
      )
        errors.push([size, id, check]);
      records.push([size, id, "ready", ...check]);
      if (pass === "recheck") {
        if (id === "replay") {
          await p.locator(".transport button").last().click();
          const list = p.locator(".roster");
          assert.equal(await list.locator(".squad button:visible").count(), 10);
          assert(
            await list.evaluate((e) => e.scrollHeight <= e.clientHeight + 1),
          );
        }
        if (id === "event") {
          await p.locator("[data-inspect]").click();
          await snap("event-list");
          await p
            .getByRole("button", { name: "61 s · Trade opportunity" })
            .click();
          assert.equal(await p.locator("input[type=range]").inputValue(), "61");
          assert(
            (await p.locator(".roster").innerText()).includes(
              "Trade opportunity",
            ),
          );
        }
        if (id === "briefing") {
          const row = p.locator(".paper .row").first();
          const before = await row.innerText();
          await p.getByRole("button", { name: "Move down 1" }).press("Enter");
          assert.notEqual(await row.innerText(), before);
          await p.getByRole("button", { name: "Move up 2" }).press("Enter");
          assert.equal(await row.innerText(), before);
        }
        if (check[3].length) {
          const flat = p.locator("[data-flat]").first();
          const surface = await flat.elementHandle();
          for (const mode of ["light", "dark", "system"]) {
            await select.selectOption(mode);
            assert(
              await surface.evaluate((el) => {
                for (let node = el; node; node = node.parentElement) {
                  if (getComputedStyle(node).backdropFilter !== "none")
                    return false;
                }
                return (
                  el.isConnected &&
                  getComputedStyle(el).backgroundColor ===
                    getComputedStyle(document.body).backgroundColor
                );
              }),
            );
          }
        }
        await snap(id);
      } else if (keyViews.includes(id) || (pass === "final" && width === 1440))
        await snap(id);
      if (pass === "interaction" || (pass === "final" && touch)) {
        for (const [name, to] of [
          ["primary", book[id][3]],
          ["secondary", book[id][5]],
        ]) {
          await action(p.locator("[data-action=" + name + "]"));
          await p
            .locator("main[data-sheet=" + to + "]")
            .waitFor({ state: "attached" });
          records.push([
            size,
            id,
            name,
            to,
            touch && pass !== "final" ? "tap" : "keyboard",
          ]);
          await p.evaluate((key) => {
            location.hash = key;
          }, id);
          await p
            .locator("main[data-sheet=" + id + "]")
            .waitFor({ state: "attached" });
        }
      }
    }
    if (pass !== "composition" && pass !== "recheck") {
      const { extra } = await import("./matrix.mjs");
      await extra({
        p,
        size,
        width,
        height,
        touch,
        pass,
        errors,
        records,
        stats,
        url,
        snap,
        action,
        select,
      });
    }
    await context.close();
    console.log(size, records.length, errors.length);
    writeFileSync(
      join(out, "review.json"),
      JSON.stringify({
        pass,
        edge: browser.version(),
        elapsed: Date.now() - now,
        errors,
        records,
        stats,
      }),
    );
  }
} finally {
  await browser.close();
  server.close();
}
console.log(errors.slice(0, 6));
assert.equal(errors.length, 0);
