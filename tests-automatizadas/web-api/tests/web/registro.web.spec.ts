import { test, expect } from "@playwright/test";
import { uniqueEmail, uniquePhone, testPassword } from "../../helpers/api";

function metadatos() {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-01 cuenta y autenticación" },
    { type: "story", description: "CU-01 Crear cuenta" },
    { type: "tag", description: "SP-03" },
    { type: "tag", description: "CP-0001" },
    { type: "severity", description: "critical" },
  );
}

test("CP-0001 Registro desde la pantalla web", async ({ page }) => {
  metadatos();
  const email = uniqueEmail();
  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("requestfailed", request => {
    if (request.url().includes("8080") || request.url().includes("8081")) {
      failedRequests.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText}`);
    }
  });
  await test.step("Preparar datos unicos", async () => {});
  await test.step("Abrir registro", async () => {
    await page.goto("/");
    await page.getByTestId("login-register").click();
  });
  await test.step("Completar el registro", async () => {
    await page.getByTestId("signup-first-name").fill("Daniela");
    await page.getByTestId("signup-last-name").fill("Villarino");
    await page.getByTestId("signup-phone").fill(uniquePhone());
    await page.getByTestId("signup-email").fill(email);
    await page.getByTestId("signup-password").fill(testPassword());
    await page.getByTestId("signup-policy").click();
  });
  await test.step("Verificar registro", async () => {
    await page.getByTestId("signup-submit").click();
    await expect(page).toHaveURL(/\/debts/, { timeout: 15_000 });
    await expect(page.getByText(testPassword(), { exact: true })).toHaveCount(0);
    expect(consoleErrors, `Errores de consola: ${consoleErrors.join(" | ")}`).toEqual([]);
    expect(failedRequests, `Solicitudes fallidas: ${failedRequests.join(" | ")}`).toEqual([]);
  });
});
