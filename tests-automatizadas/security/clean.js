const fs = require("node:fs");
const path = require("node:path");
for (const folder of ["allure-results", "allure-report", "security/reports", "test-results", "playwright-report"]) {
  fs.rmSync(path.resolve(__dirname, "..", folder), { recursive: true, force: true });
}
