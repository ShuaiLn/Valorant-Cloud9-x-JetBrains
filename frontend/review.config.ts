import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { brand } from "./brand";
export default defineConfig({
  envDir: false,
  cacheDir: "D:/ValorantIntelligenceData/cache/ec-compositions",
  server: { host: "127.0.0.1", port: 5191, strictPort: true, hmr: false },
  plugins: [
    brand(),
    {
      name: "reuse-prepaint",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          const prepaint = readFileSync("index.html", "utf8").match(
            /<script>[\s\S]+?<\/script>/,
          )?.[0];
          if (!prepaint) throw Error("Missing appearance boot");
          return html.replace("<!-- prepaint -->", prepaint);
        },
      },
    },
  ],
  build: {
    outDir: "D:/ValorantIntelligenceData/cache/ec-compositions/build",
    rollupOptions: { input: "review/index.html" },
  },
});
