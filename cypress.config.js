const { defineConfig } = require("cypress");

const DEFAULT_BASE_URL =
  "https://wqabrgtjul.execute-api.us-east-1.amazonaws.com/Prod";
const DEFAULT_SITE_URL = "https://dk4vjgt3kple1.cloudfront.net";

function validHttpUrl(value) {
  if (typeof value !== "string" || !/^https?:\/\/[^*\s]+$/.test(value)) {
    return false;
  }
  try {
    const url = new URL(value);
    return url.hostname !== "None" && url.hostname !== "null" && url.hostname.includes(".");
  } catch {
    return false;
  }
}

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      const baseUrl = process.env.API_BASE_URL || process.env.CYPRESS_BASE_URL;
      config.baseUrl = validHttpUrl(baseUrl) ? baseUrl : DEFAULT_BASE_URL;

      const siteUrl = process.env.SITE_URL || process.env.CYPRESS_SITE_URL;
      config.env.SITE_URL = validHttpUrl(siteUrl) ? siteUrl : DEFAULT_SITE_URL;

      delete process.env.CYPRESS_BASE_URL;
      delete process.env.CYPRESS_SITE_URL;
      return config;
    },
    baseUrl: DEFAULT_BASE_URL,
    env: {
      SITE_URL: DEFAULT_SITE_URL,
    },
  },
});
