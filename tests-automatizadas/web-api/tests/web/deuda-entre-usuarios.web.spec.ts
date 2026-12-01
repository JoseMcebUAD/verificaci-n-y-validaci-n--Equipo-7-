import { test, expect } from "@playwright/test";
import { registrar, crearAmistad } from "../../helpers/api";

const apiUrl = (process.env.API_URL || "http://localhost:8080/api").replace(/\/?$/, "/");
const webUrl = process.env.WEB_URL || "http://localhost:8081";

test("CPA-W04 Deuda entre dos usuarios", async ({ browser, playwright }) => {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-06 Deudas individuales" },
    { type: "story", description: "CU-05 Crear deuda y CU-10 aceptar deuda" },
    { type: "tag", description: "SP-03" },
    { type: "tag", description: "RP-04" },
    { type: "tag", description: "RP-05" },
    { type: "severity", description: "critical" },
  );

  const api = await playwright.request.newContext({ baseURL: apiUrl });
  const contextA = await browser.newContext();
  const contextB = await browser.newContext();

  try {
    const a = await registrar(api);
    const b = await registrar(api);
    const amistad = await crearAmistad(api, a.token, b.userId);
    expect(amistad.ok(), `No se pudo crear la amistad: ${amistad.status()}`).toBeTruthy();

    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();
    let debtId = "";
    const purpose = "Prueba deuda";

    await test.step("A inicia sesión y abre la creación de deuda", async () => {
      await pageA.goto(`${webUrl}/login`);
      // TODO testID: login-email y login-password
      await pageA.getByPlaceholder("Correo electrónico").fill(a.email);
      await pageA.getByPlaceholder("Contraseña").fill(a.password);
      await pageA.getByRole("button", { name: "Iniciar sesión" }).click();
      await expect(pageA.getByText("Por cobrar")).toBeVisible({ timeout: 15_000 });

      await pageA.getByText("Por cobrar").click();
      // TODO testID: debts-add-button
      await pageA.getByText("+").click();
      await expect(pageA.getByText("Concepto")).toBeVisible();
    });

    await test.step("A crea la deuda para B desde la web", async () => {
      // TODO testID: debt-concept, debt-amount, debt-description, debt-continue
      await pageA.getByText("Concepto").locator("..").getByRole("textbox").fill(purpose);
      await pageA.getByText("Monto").locator("..").getByRole("textbox").fill("150.00");
      await pageA.getByText("Descripción").locator("..").getByRole("textbox").fill("Aceptación en navegador");
      await pageA.getByRole("button", { name: "Continuar" }).click();

      // TODO testID: debt-role-creditor
      await pageA.getByText("Soy Acreedor").click();
      await pageA.getByPlaceholder("Nombre del deudor").fill("Auto");
      await pageA.getByText("Auto Prueba", { exact: true }).click();
      await pageA.getByRole("button", { name: "Crear", exact: true }).click();

      await expect(pageA.getByText(purpose)).toBeVisible({ timeout: 15_000 });
      const response = await api.get("debt-between-users?role=CREDITOR&status=PENDING", {
        headers: { Authorization: `Bearer ${a.token}` },
      });
      expect(response.ok()).toBeTruthy();
      const body = await response.json();
      const debt = body.items?.find((item: { purpose: string; debtorSummary?: { userId: string } }) =>
        item.purpose === purpose && item.debtorSummary?.userId === b.userId
      );
      expect(debt, "La deuda creada desde la web debe aparecer para A").toBeTruthy();
      debtId = debt.id;
    });

    await test.step("B ve la deuda pendiente y la acepta en Notificaciones", async () => {
      await pageB.goto(`${webUrl}/login`);
      // TODO testID: login-email y login-password
      await pageB.getByPlaceholder("Correo electrónico").fill(b.email);
      await pageB.getByPlaceholder("Contraseña").fill(b.password);
      await pageB.getByRole("button", { name: "Iniciar sesión" }).click();
      await expect(pageB.getByText("Por pagar")).toBeVisible({ timeout: 15_000 });

      await pageB.getByText("Notificaciones").click();
      // TODO testID: debt-accept
      const notification = pageB.getByText(purpose, { exact: true })
        .locator("..").locator("..").locator("..");
      await expect(notification).toBeVisible({ timeout: 15_000 });
      const pendingResponse = await api.get(`debt-between-users/${debtId}`, {
        headers: { Authorization: `Bearer ${b.token}` },
      });
      expect(pendingResponse.ok()).toBeTruthy();
      expect((await pendingResponse.json()).status).toBe("PENDING");
      await notification.getByRole("button", { name: "Aceptar" }).click();

      await expect.poll(async () => {
        const response = await api.get(`debt-between-users/${debtId}`, {
          headers: { Authorization: `Bearer ${b.token}` },
        });
        if (!response.ok()) return `HTTP ${response.status()}`;
        return (await response.json()).status;
      }, { timeout: 15_000 }).toBe("ACCEPTED");
    });

    await test.step("A confirma el estado aceptado en la interfaz", async () => {
      await pageA.reload();
      await pageA.getByText("Por cobrar").click();
      const debtCard = pageA.locator("text=Prueba deuda").locator("..").locator("..").locator("..");
      await expect(debtCard).toContainText("Aceptada", { timeout: 15_000 });
    });
  } finally {
    await contextA.close();
    await contextB.close();
    await api.dispose();
  }
});
