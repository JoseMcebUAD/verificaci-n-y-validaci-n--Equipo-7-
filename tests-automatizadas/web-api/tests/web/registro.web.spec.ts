import { test, expect } from "@playwright/test";
import { uniqueEmail, uniquePhone, testPassword } from "../../helpers/api";

function metadatos() {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-01 cuenta y autenticación" },
    { type: "story", description: "CU-01 Crear cuenta" },
    { type: "tag", description: "SP-03" },
    { type: "severity", description: "critical" },
  );
}

test("CPA-W01 Registro desde la pantalla web", async ({ page }) => {
  metadatos();
  const email = uniqueEmail();
  await test.step("Preparar datos unicos", async () => {});
  await test.step("Abrir registro", async () => {
    await page.goto("/");
    await page.getByRole("button", { name: "Regístrate" }).click();
  });
  await test.step("Completar el registro", async () => {
    await page.getByPlaceholder("Nombre").fill("Daniela");
    await page.getByPlaceholder("Apellido").fill("Villarino");
    await page.getByPlaceholder("Teléfono").fill(uniquePhone());
    await page.getByPlaceholder("Correo").fill(email);
    await page.getByPlaceholder("Contraseña").fill(testPassword());
    await page.getByText("Acepto las").locator("..").click();
  });
  await test.step("Verificar registro", async () => {
    await page.getByRole("button", { name: "Crear Cuenta" }).click();
    await expect(page.getByText("Por pagar").or(page.getByText("Por cobrar"))).toBeVisible({ timeout: 15_000 });
  });
});
