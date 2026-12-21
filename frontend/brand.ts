import { createHash } from "node:crypto";
import { readFileSync, lstatSync } from "node:fs";
import { PNG } from "pngjs";
import type { Plugin } from "vite";
import { resolve } from "node:path";

// Owner-approved temporary mark. Reject changes before decoding even in development.
export const digest =
  "e106ac8ba2b06bbf155dd1689cd367d3131754dc5f7b3e9a6097dbd5322bf4ee";
function derivatives() {
  const file = resolve("../logo.png");
  if (!lstatSync(file).isFile() || lstatSync(file).size !== 1636512)
    throw Error("Unreviewed brand source");
  const bytes = readFileSync(file);
  if (createHash("sha256").update(bytes).digest("hex") !== digest)
    throw Error("Brand digest changed");
  const src = PNG.sync.read(bytes, { checkCRC: true });
  if (src.width !== 1254 || src.height !== 1254 || src.colorType !== 6)
    throw Error("Unexpected mark format");
  const assets = new Map<string, Buffer>();
  for (const size of [16, 32, 48, 64, 96, 128, 192]) {
    const dst = new PNG({ width: size, height: size });
    // Average premultiplied samples so transparent edges do not acquire a dark fringe.
    const edge = (i: number) => Math.round((i * src.width) / size);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        let a = 0,
          r = 0,
          g = 0,
          b = 0,
          n = 0;
        for (let j = edge(y); j < edge(y + 1); j++)
          for (let i = edge(x); i < edge(x + 1); i++) {
            const p = (j * src.width + i) * 4,
              w = src.data[p + 3];
            a += w;
            r += src.data[p] * w;
            g += src.data[p + 1] * w;
            b += src.data[p + 2] * w;
            n++;
          }
        if (a)
          dst.data.set(
            [r / a, g / a, b / a, a / n].map(Math.round),
            (y * size + x) * 4,
          );
      }
    assets.set("brand/echocore-" + size + ".png", PNG.sync.write(dst));
  }
  return assets;
}

export function brand(): Plugin {
  let assets: ReturnType<typeof derivatives>;
  return {
    name: "echocore-brand",
    buildStart() {
      assets = derivatives();
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const bytes = assets?.get(req.url?.slice(1) ?? "");
        if (!bytes) return next();
        res.setHeader("Content-Type", "image/png");
        res.end(bytes);
      });
    },
    generateBundle() {
      for (const [fileName, source] of assets)
        this.emitFile({ type: "asset", fileName, source });
    },
    transformIndexHtml(html) {
      return {
        html,
        tags: [16, 32, 192].map((size) => ({
          tag: "link",
          attrs: {
            rel: size === 192 ? "apple-touch-icon" : "icon",
            sizes: size + "x" + size,
            href: "/brand/echocore-" + size + ".png",
            type: "image/png",
          },
        })),
      };
    },
  };
}
