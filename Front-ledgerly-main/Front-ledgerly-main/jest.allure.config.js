// Misma configuración de Jest que package.json, pero publicando resultados en Allure.
// Uso: npm run test:allure
// Resultados: tests-automatizadas/allure-results/jest (o la carpeta de ALLURE_RESULTS_DIR).
const path = require("node:path");
const base = require("./package.json").jest;

module.exports = {
  ...base,
  testEnvironment: "<rootDir>/jest-allure-environment.js",
  testEnvironmentOptions: {
    resultsDir: process.env.ALLURE_RESULTS_DIR
      || path.resolve(__dirname, "../../tests-automatizadas/allure-results/jest"),
  },
};
