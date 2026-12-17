import { env } from "node:process";
import { defineConfig, devices } from "@playwright/test";

const { CI: continuousIntegration } = env;

export default defineConfig({
  testDir: "./tests/browser",
  forbidOnly: Boolean(continuousIntegration),
  use: { baseURL: "http://127.0.0.1:4328" },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4328 --ignore-lock",
    url: "http://127.0.0.1:4328/tailor/",
    reuseExistingServer: !continuousIntegration,
  },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: devices["Desktop Safari"] },
  ],
});
