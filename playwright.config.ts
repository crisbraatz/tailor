import { env } from "node:process";
import { defineConfig, devices } from "@playwright/test";

const { CI: continuousIntegration } = env;

export default defineConfig({
  testDir: "./tests/browser",
  forbidOnly: Boolean(continuousIntegration),
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
});
