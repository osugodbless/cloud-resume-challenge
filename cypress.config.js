const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      const baseUrl = process.env.CYPRESS_BASE_URL;
      if (baseUrl && /^https?:\/\//.test(baseUrl)) {
        config.baseUrl = baseUrl;
      }
      const siteUrl = process.env.CYPRESS_SITE_URL;
      if (siteUrl && /^https?:\/\//.test(siteUrl)) {
        config.env.SITE_URL = siteUrl;
      }
      return config;
    },
    baseUrl: "https://wqabrgtjul.execute-api.us-east-1.amazonaws.com/Prod",
    env: {
      SITE_URL: "https://dk4vjgt3kple1.cloudfront.net",
    },
  },
});
