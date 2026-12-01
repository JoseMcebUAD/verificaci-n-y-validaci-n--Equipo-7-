import { test, expect } from "@playwright/test";
import { registrar, crearAmistad, crearDeuda } from "../../helpers/api";

test("CPA-W04 Deuda entre dos usuarios", async ({ browser, request }) => {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-06 Deudas individuales" },
    { type: "story", description: "CU-05 Crear deuda" },
    { type: "tag", description: "SP-03" },
    { type: "severity", description: "critical" },
  );
  const a = await registrar(request);
  const b = await registrar(request);
  let debtId = "";
  await test.step("Crear A y B y hacerlos amigos", async () => {
    const amistad = await crearAmistad(request, a.token, b.userId);
    expect(amistad.status()).toBeLessThan(300);
  });
  await test.step("A crea la deuda por API", async () => {
    const deuda = await crearDeuda(request, a.token, {
      purpose: "Prueba dos sesiones",
      description: "Aceptacion web",
      currency: "MXN",
      amount: 15000,
      my_role: "creditor",
      target_user_id: b.userId,
    });
    expect(deuda.ok()).toBeTruthy();
    debtId = (await deuda.json()).id;
  });
  await test.step("B inicia sesion y acepta en su sesion", async () => {
    const contextB = await browser.newContext();
    const pageB = await contextB.newPage();
    await pageB.goto(process.env.WEB_URL || "http://localhost:8081");
    await pageB.getByPlaceholder("Correo electrónico").fill(b.email);
    await pageB.getByPlaceholder("Contraseña").fill(b.password);
    await pageB.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(pageB.getByText("Por pagar")).toBeVisible({ timeout: 15_000 });
    await pageB.getByText("Prueba dos sesiones").click();
    await pageB.getByText("Aceptar").click();
    await expect(pageB.getByText("Aceptada").or(pageB.getByText("ACCEPTED"))).toBeVisible({ timeout: 15_000 });
    await contextB.close();
  });
  await test.step("Confirmar estado por API", async () => {
    const response = await request.get(`/debt-between-users/${debtId}`, {
      headers: { Authorization: `Bearer ${b.token}` },
    });
    expect(response.ok()).toBeTruthy();
  });
});
