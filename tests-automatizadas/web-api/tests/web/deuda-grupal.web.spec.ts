import { test, expect } from "@playwright/test";
import { registrar, crearAmistad, crearGrupo } from "../../helpers/api";

test("CP-0006 Deuda grupal en partes iguales", async ({ page, request }) => {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-05 Deuda grupal" },
    { type: "story", description: "CU-08 Deuda grupal" },
    { type: "tag", description: "SP-03" },
    { type: "tag", description: "riesgo-conocido" },
    { type: "tag", description: "RP-02" },
    { type: "tag", description: "CP-0006" },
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
    await page.getByTestId("login-email").fill(creador!.email);
    await page.getByTestId("login-password").fill(creador!.password);
    await page.getByTestId("login-submit").click();
    await expect(page).toHaveURL(/\/debts/, { timeout: 15_000 });
    await page.goto(`/(modals)/newGroupDebt?groupId=${groupId}`);
    await page.getByTestId("group-debt-concept").fill("Cena");
    await page.getByTestId("group-debt-description").fill("Reparto del grupo");
    await page.getByTestId("group-debt-split-equal").click();
    await page.getByTestId("group-debt-amount").fill("10.00");
    await page.getByTestId("group-debt-continue").click();
    await page.getByTestId("group-debt-finalize").click();
  });
  await expect(page.getByText("Éxito").or(page.getByText("Por pagar"))).toBeVisible({ timeout: 15_000 });
});
