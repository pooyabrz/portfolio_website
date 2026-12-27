import { defineConfig, devices } from "@playwright/test";

// Exercise the actual export, including direct loads, without a Next server.
const baseURL = "http://127.0.0.1:4198";
export default defineConfig({
  testDir: "./tests",
  workers: 2,
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL || undefined, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 13"], browserName: "chromium" } },
  ],
  webServer: {
    command: "python3 -m http.server 4198 --directory out --bind 127.0.0.1",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    stderr: "ignore",
  },
});
