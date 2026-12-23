import { defineConfig } from "@playwright/test";
import config from "./playwright.config.js";

export default defineConfig({
  ...config,
  testMatch: ["**/responsive.spec.js", "**/content-editor.spec.js", "**/admin-workflows.spec.js"],
  use: { ...config.use, channel: undefined },
  projects: [
    { name: "chrome", use: { browserName: "chromium", channel: "chrome" } },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
