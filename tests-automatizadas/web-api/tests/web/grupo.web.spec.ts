import { test, expect } from "@playwright/test";
import { registrar, crearAmistad } from "../../helpers/api";

test("CP-0004 Creacion de grupo desde la interfaz web", async ({ page, request }) => {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-04 Grupos" },
    { type: "story", description: "CU-04 Crear grupo" },
    { type: "tag", description: "CP-0004" },
    { type: "severity", description: "critical" },
  );

  const creador = await registrar(request);
  const integrante = await registrar(request);
  const amistad = await crearAmistad(request, creador.token, integrante.userId);
  expect(amistad.ok(), `No se pudo crear la amistad: ${amistad.status()}`).toBeTruthy();

  await page.goto("/(auth)/login");
  await page.getByTestId("login-email").fill(creador.email);
  await page.getByTestId("login-password").fill(creador.password);
  await page.getByTestId("login-submit").click();
  await expect(page).toHaveURL(/\/debts/, { timeout: 15_000 });

  await page.getByText("Grupos", { exact: true }).click();
  await page.getByTestId("groups-add-button").click();
  await expect(page.getByText("Crear nuevo grupo")).toBeVisible();

  const nombre = `Grupo UI ${Date.now()}`;
  const descripcion = "Grupo creado desde Playwright";
  await page.getByTestId("group-name").fill(nombre);
  await page.getByTestId("group-description").fill(descripcion);
  await page.getByTestId("group-member-search").fill("Auto");
  await page.getByTestId("group-member-search-toggle").click();
  await page.getByTestId(`group-member-${integrante.userId}`).click();
  await page.getByTestId("group-create-submit").click();

  await expect(page.getByText(nombre, { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(descripcion, { exact: true })).toBeVisible();
});
