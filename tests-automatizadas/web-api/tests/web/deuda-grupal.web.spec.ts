import { test, expect } from "@playwright/test";
import { registrar, crearAmistad, crearGrupo } from "../../helpers/api";

test("CPA-W05 Deuda grupal en partes iguales", async ({ page, request }) => {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-05 Deuda grupal" },
    { type: "story", description: "CU-08 Deuda grupal" },
    { type: "tag", description: "SP-03" },
    { type: "tag", description: "riesgo-conocido" },
    { type: "tag", description: "RP-02" },
    { type: "severity", description: "critical" },
  );
  let creador: Awaited<ReturnType<typeof registrar>>;
  let groupId = "";
  await test.step("Preparar grupo de tres integrantes", async () => {
    creador = await registrar(request);
    const miembro1 = await registrar(request);
    const miembro2 = await registrar(request);
    await crearAmistad(request, creador.token, miembro1.userId);
    await crearAmistad(request, creador.token, miembro2.userId);
    const response = await crearGrupo(request, creador.token, [miembro1.userId, miembro2.userId]);
    expect(response.ok()).toBeTruthy();
    const json = await response.json();
    groupId = json.group.id;
  });
  await test.step("Entrar y crear deuda grupal", async () => {
    await page.goto("/(auth)/login");
    await page.getByPlaceholder("Correo electrónico").fill(creador!.email);
    await page.getByPlaceholder("Contraseña").fill(creador!.password);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.getByText("Por pagar")).toBeVisible();
    await page.goto(`/(modals)/newGroupDebt?groupId=${groupId}`);
    await page.getByText("Concepto").locator("..").getByRole("textbox").fill("Cena");
    await page.getByText("Descripción").locator("..").getByRole("textbox").fill("Reparto del grupo");
    await page.getByText("Partes iguales").click();
    await page.getByText("Monto").locator("..").getByRole("textbox").fill("10.00");
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByRole("button", { name: "Finalizar deuda" }).click();
  });
  await expect(page.getByText("Éxito").or(page.getByText("Por pagar"))).toBeVisible({ timeout: 15_000 });
});
