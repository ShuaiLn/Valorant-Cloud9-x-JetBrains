// Use a local, allowlisted production build. Observe the theme before client hydration.
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
const [dist, out] = process.argv.slice(2);
const server = createServer((req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (path === "/api/v1/auth/session") {
    res.writeHead(401).end();
    return;
  }
  if (
    path !== "/" &&
    !/^\/(?:brand|assets)\/[a-zA-Z0-9_-]+\.(css|js|png)$/.test(path)
  ) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader(
    "Content-Type",
    path === "/"
      ? "text/html"
      : { js: "text/javascript", css: "text/css", png: "image/png" }[
          path.split(".").pop()
        ],
  );
  res.end(readFileSync(join(dist, path === "/" ? "index.html" : path)));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({ channel: "msedge" });
const rows = [];
try {
  for (const stored of [
    "absent",
    "invalid",
    "blocked",
    "dark",
    "light",
    "system",
  ]) {
    const p = await browser.newPage({ colorScheme: "light" });
    await p.addInitScript((mode) => {
      if (mode === "blocked")
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new DOMException("Blocked", "SecurityError");
          },
        });
      else if (mode !== "absent") localStorage.setItem("appearance", mode);
      const watch = new MutationObserver(() => {
        if (!document.documentElement.dataset.theme) return;
        window.first = [
          document.documentElement.dataset.mode,
          document.documentElement.dataset.theme,
          document.querySelector("#root")?.childElementCount || 0,
        ];
        watch.disconnect();
      });
      watch.observe(document, {
        attributes: true,
        subtree: true,
        attributeFilter: ["data-theme"],
      });
    }, stored);
    await p.goto("http://127.0.0.1:" + server.address().port + "/");
    await p.getByRole("button", { name: "Enter EchoCore" }).waitFor();
    const expected = ["dark", "light", "system"].includes(stored)
      ? stored
      : "dark";
    const first = await p.evaluate(() => window.first);
    assert.deepEqual(first, [
      expected,
      expected === "system" ? "light" : expected,
      0,
    ]);
    assert(
      await p.locator(".ec-mark img").evaluate((el) => el.naturalWidth > 0),
    );
    const requests = [];
    p.on("request", (r) => requests.push(r.resourceType()));
    const select = p.locator(".brand select");
    await select.focus();
    for (const mode of ["system", "light", "dark"]) {
      await select.selectOption(mode);
      for (const scheme of ["dark", "light"]) {
        await p.emulateMedia({ colorScheme: scheme });
        await p.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        assert.equal(
          await p.locator("html").getAttribute("data-theme"),
          mode === "system" ? scheme : mode,
        );
        assert(await select.evaluate((el) => el === document.activeElement));
      }
    }
    assert.equal(requests.length, 0);
    if (stored === "blocked")
      await p.screenshot({ path: join(out, "application-entry.png") });
    rows.push({ stored, first, requests: requests.length });
    await p.close();
  }
  writeFileSync(join(out, "appearance.json"), JSON.stringify(rows));
  console.log(rows.length, "bootstrap cases passed");
} finally {
  await browser.close();
  server.close();
}
