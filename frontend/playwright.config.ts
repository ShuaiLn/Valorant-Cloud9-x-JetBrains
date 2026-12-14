import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 75_000,
  expect: { timeout: 45_000 },
  outputDir: "D:/ValorantIntelligenceData/cache/browser-results",
  use: {
    actionTimeout: 25000,
    baseURL: "http://127.0.0.1:5173",
    channel: "msedge",
    headless: true,
    trace: "off",
    screenshot: "off",
  },
  webServer: [
    {
      command:
        "D:\\envs\\env\\Scripts\\python.exe -B " +
        (process.env.MATCH_LIVE_VIDEO === "1"
          ? "-m scripts.phase3_local"
          : "main.py"),
      cwd: "..",
      url: "http://127.0.0.1:8042/api/v1/health",
      timeout: 60_000,
    },
    {
      command: "npm.cmd run dev",
      url: "http://127.0.0.1:5173",
      timeout: 60_000,
    },
  ],
});
