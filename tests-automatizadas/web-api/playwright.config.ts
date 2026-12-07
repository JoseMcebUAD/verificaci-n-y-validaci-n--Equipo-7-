import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

const apiUrl = (process.env.API_URL || "http://localhost:8080/api").replace(/\/?$/, "/");
const webUrl = process.env.WEB_URL || "http://localhost:8081";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: { timeout: 10_000 },
  retries: 1,
  workers: 1,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: path.resolve(__dirname, "../playwright-report") }],
    // Resultados de Allure en la carpeta común de Playwright (ver allure/consolidar-allure.js)
    ["allure-playwright", { resultsDir: process.env.ALLURE_RESULTS_DIR || path.resolve(__dirname, "../allure-results/playwright") }],
    // Resumen en JSON para el registro de resultados (lo usa ejecutar-pruebas)
    ...(process.env.PW_JSON_OUT ? [["json", { outputFile: process.env.PW_JSON_OUT }] as const] : []),
  ],
  use: {
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "on-first-retry",
  },
  projects: [
    // En API no hay reintentos: un fallo se reporta tal cual
    { name: "api", testDir: "./tests/api", retries: 0, use: { baseURL: apiUrl } },
    { name: "chromium", testDir: "./tests/web", use: { ...devices["Desktop Chrome"], baseURL: webUrl } },
    { name: "firefox", testDir: "./tests/web", use: { ...devices["Desktop Firefox"], baseURL: webUrl } },
    { name: "webkit", testDir: "./tests/web", use: { ...devices["Desktop Safari"], baseURL: webUrl } },
    { name: "edge", testDir: "./tests/web", use: { ...devices["Desktop Chrome"], baseURL: webUrl, channel: "msedge" } },
  ],
});
