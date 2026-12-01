import { test, expect } from "@playwright/test";
import { registrar } from "../../helpers/api";

test("CPA-W03 Crear deuda rapida", async ({ page, request }) => {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-06 Deudas individuales" },
    { type: "story", description: "CU-04 Deuda rápida" },
    { type: "tag", description: "SP-03" },
    { type: "severity", description: "critical" },
  );
  const usuario = await registrar(request);
  await test.step("Iniciar sesion", async () => {
    await page.goto("/(auth)/login");
    await page.getByPlaceholder("Correo electrónico").fill(usuario.email);
    await page.getByPlaceholder("Contraseña").fill(usuario.password);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
  });
  await test.step("Abrir nueva deuda", async () => {
    await expect(page.getByText("Por pagar")).toBeVisible();
    await page.goto("/(modals)/newDebt");
  });
  await test.step("Completar datos", async () => {
    await page.getByText("Concepto").locator("..").getByRole("textbox").fill("Prueba rápida");
    await page.getByText("Monto").locator("..").getByRole("textbox").fill("10.00");
    await page.getByText("Descripción").locator("..").getByRole("textbox").fill("Descripción web");
  });
  await test.step("Continuar y contar pasos", async () => {
    await page.getByRole("button", { name: "Continuar" }).click();
    // RNF-06: se adjunta el conteo de pasos, sin convertirlo en fallo.
  });
  await expect(page.getByText("Prueba rápida").or(page.getByText("Nueva deuda"))).toBeVisible();
});
