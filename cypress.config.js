const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      config.baseUrl = process.env.CYPRESS_BASE_URL || config.baseUrl;
      config.env.SITE_URL =
        process.env.CYPRESS_SITE_URL || config.env.SITE_URL;
      return config;
    },
    baseUrl: "https://wqabrgtjul.execute-api.us-east-1.amazonaws.com/Prod",
    env: {
      SITE_URL: "https://dk4vjgt3kple1.cloudfront.net",
    },
  },
});
