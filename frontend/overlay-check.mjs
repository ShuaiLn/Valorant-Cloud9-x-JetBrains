// Decode the live public portraits and pinned maps through the application loaders.
import { chromium, expect } from "@playwright/test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL(".", import.meta.url));
const { outputFiles } = await build({
  absWorkingDir: dir,
  stdin: {
    resolveDir: dir,
    contents: `
      import { catalog, portrait, referenceFor, overlayArt, deviceMap, canPlace } from "./src/heat-plane";
      import pins from "./src/overlay-catalog.json";
      window.check = async () => {
        const current = await catalog();
        const icons = [...new Set(Object.values(current.portraits ?? {}))];
        if (icons.length !== 30) throw Error("Expected 30 verified agent portraits");
        for (const icon of icons) {
          const image = await createImageBitmap(await portrait(icon));
          image.close();
        }
        const maps = [];
        for (const pin of pins.maps) {
          if (pin.name==="lotus") {
            const old = referenceFor(deviceMap({name:"Lotus",patch:"11.00",quality:{patchVerified:true}}),current);
            if (!old.approximate?.closest || !(await canPlace(old)) || old.basis) throw Error("Local transition");
          }
          if (!pin.patches.length) {
            const ref = referenceFor(deviceMap({name:pin.name,patch:pin.conflicts[0],quality:{patchVerified:true}}), current);
            if (await canPlace(ref)) throw Error("Conflicting axes");
            const image = await overlayArt(ref);
            if (image.width!==1024 || image.height!==1024) throw Error("Reference size");
            image.close();
            maps.push(pin.name);
            continue;
          }
          for (const patch of pin.patches) {
            const game = deviceMap({ name:pin.name, patch, quality:{patchVerified:true} });
            const ref = referenceFor(game, current);
            if (!ref.approximate || ref.basis || ref.state === "Verified")
              throw Error(pin.name + " " + patch + ": " + ref.reason);
            if (patch !== pin.patches[0]) continue;
            if (!(await canPlace(ref))) throw Error("Geometry mismatch for "+pin.name);
            const bitmap = await overlayArt(ref).catch(() => {throw Error("Image mismatch for " + pin.name)});
            if (bitmap.width !== 1024 || bitmap.height !== 1024) throw Error(pin.name);
            bitmap.close();
            maps.push(pin.name);
          }
        }
        for (const icon of icons) await portrait(icon);
        return {build:current.version, maps, portraits: icons.length};
      };
    `,
  },
  write: false,
  bundle: true,
  format: "iife",
});
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage();
  const seen = new Set();
  const violations = [];
  await page.route("**/*", async (route) => {
    const r = route.request(),
      url = r.url();
    if (url === "http://127.0.0.1:5173/")
      return route.fulfill({
        contentType: "text/html",
        body: "<!doctype html>",
      });
    if (
      seen.has(url) ||
      r.method() !== "GET" ||
      r.headers().referer ||
      r.headers().cookie ||
      r.headers().authorization ||
      !/^https:\/\/(valorant-api\.com\/v1\/(maps|agents|version)|media\.valorant-api\.com\/(maps\/[a-f0-9-]{36}\/displayicon|agents\/[a-f0-9-]{36}\/displayicon(small)?)\.png)$/.test(
        url,
      )
    ) {
      violations.push("Unexpected public asset request");
      return route.abort();
    }
    seen.add(url);
    return route.continue();
  });
  await page.goto("http://127.0.0.1:5173/");
  await page.addScriptTag({ content: outputFiles[0].text });
  const checked = await page.evaluate(() => window.check());
  expect(violations).toEqual([]);
  expect(new Set(checked.maps).size).toBe(13);
  expect(seen.size).toBe(3 + checked.maps.length + checked.portraits);
  console.log(
    "Edge",
    browser.version(),
    checked.build,
    checked.maps.join(", "),
    checked.portraits,
    "live portraits",
    seen.size,
    "distinct requests",
  );
} finally {
  await browser.close();
}
