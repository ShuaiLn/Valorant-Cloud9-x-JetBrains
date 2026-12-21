import { brand } from "./brand";
import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig(() => {
  if (
    Object.keys(process.env).some((k) =>
      /^VITE_.*(KEY|TOKEN|SECRET|PASSWORD|DATABASE|PEPPER)/i.test(k),
    )
  ) {
    throw new Error("Private settings cannot be public");
  }
  return {
    plugins: [brand()],
    envDir: false as const,
    optimizeDeps: { include: ["fzstd"] },
    cacheDir:
      process.platform === "win32"
        ? "D:/ValorantIntelligenceData/cache/vite"
        : undefined,
    server: {
      host: "127.0.0.1",
      port: 5173,
      strictPort: true,
      fs: { allow: [resolve(".")] },
      proxy: { "/api": "http://127.0.0.1:8042" },
    },
  };
});
