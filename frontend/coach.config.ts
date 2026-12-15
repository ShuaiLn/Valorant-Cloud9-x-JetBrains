import config from "./playwright.config";
import { defineConfig } from "@playwright/test";
export default defineConfig({
  ...config,
  webServer: undefined,
  use: {
    ...config.use,
    ...(process.env.MATCH_PREVIEW_PROTECTION
      ? {
          baseURL: "https://match-room-0d-vswghpcn-ning17.vercel.app",
          serviceWorkers: "block" as const,
        }
      : {}),
    launchOptions: { args: ["--disable-gpu", "--renderer-process-limit=2"] },
  },
});
