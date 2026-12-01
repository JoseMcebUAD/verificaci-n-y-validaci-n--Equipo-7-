import { test, expect } from "@playwright/test";
import { registrar, iniciarSesion } from "../../helpers/api";

test("CPA-W02 Inicio de sesion valido e invalido", async ({ page, request }) => {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-01 cuenta y autenticación" },
    { type: "story", description: "CU-02 Iniciar sesión" },
    { type: "tag", description: "SP-03" },
    { type: "severity", description: "critical" },
  );
  const usuario = await registrar(request);
  await test.step("Intentar inicio valido", async () => {
    await page.goto("/(auth)/login");
    await page.getByPlaceholder("Correo electrónico").fill(usuario.email);
    await page.getByPlaceholder("Contraseña").fill(usuario.password);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.getByText("Por pagar")).toBeVisible({ timeout: 15_000 });
  });
  await test.step("Verificar inicio invalido", async () => {
    await page.goto("/(auth)/login");
    await page.getByPlaceholder("Correo electrónico").fill(usuario.email);
    await page.getByPlaceholder("Contraseña").fill(`${usuario.password}-incorrecta`);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.getByText("Iniciar sesión", { exact: true }).first()).toBeVisible();
  });
});
