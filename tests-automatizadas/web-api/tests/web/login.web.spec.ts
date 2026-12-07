import { test, expect } from "@playwright/test";
import { registrar, iniciarSesion, uniqueEmail } from "../../helpers/api";

test("CP-0003 Inicio de sesion valido e invalido", async ({ page, browser, request }) => {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-01 cuenta y autenticación" },
    { type: "story", description: "CU-02 Iniciar sesión" },
    { type: "tag", description: "SP-03" },
    { type: "tag", description: "CP-0003" },
    { type: "severity", description: "critical" },
  );
  const usuario = await registrar(request);
  await test.step("Intentar inicio valido", async () => {
    await page.goto("/(auth)/login");
    await page.getByTestId("login-email").fill(usuario.email);
    await page.getByTestId("login-password").fill(usuario.password);
    await page.getByTestId("login-submit").click();
    await expect(page.getByText("Por pagar", { exact: true }).first()).toBeVisible({ timeout: 15_000 });
  });
  await test.step("Verificar contraseña incorrecta", async () => {
    const invalidContext = await browser.newContext();
    const invalidPage = await invalidContext.newPage();
    await invalidPage.goto("/(auth)/login");
    await invalidPage.getByTestId("login-email").fill(usuario.email);
    await invalidPage.getByTestId("login-password").fill(`${usuario.password}-incorrecta`);
    invalidPage.once("dialog", dialog => dialog.accept());
    await invalidPage.getByTestId("login-submit").click();
    const apiResponse = await iniciarSesion(request, usuario.email, `${usuario.password}-incorrecta`);
    expect([401, 404]).toContain(apiResponse.status());
    await expect.poll(() => invalidPage.url(), { timeout: 15_000 }).not.toContain("/debts");
  });
  await test.step("Verificar correo no registrado", async () => {
    const invalidContext = await browser.newContext();
    const invalidPage = await invalidContext.newPage();
    const missingEmail = uniqueEmail();
    await invalidPage.goto("/(auth)/login");
    await invalidPage.getByTestId("login-email").fill(missingEmail);
    await invalidPage.getByTestId("login-password").fill(usuario.password);
    invalidPage.once("dialog", dialog => dialog.accept());
    await invalidPage.getByTestId("login-submit").click();
    const apiResponse = await iniciarSesion(request, missingEmail, usuario.password);
    expect([401, 404]).toContain(apiResponse.status());
    await expect.poll(() => invalidPage.url(), { timeout: 15_000 }).not.toContain("/debts");
  });
});
