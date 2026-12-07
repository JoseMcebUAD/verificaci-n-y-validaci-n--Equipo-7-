import { test, expect } from "@playwright/test";

test("CPA-W06 Varios navegadores", async ({ page }) => {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright Web" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: "FS-09 Compatibilidad" },
    { type: "story", description: "RNF-12 Compatibilidad" },
    { type: "tag", description: "SP-04" },
    { type: "tag", description: "RP-09" },
    { type: "severity", description: "normal" },
  );
  await test.step("Abrir registro", async () => {
    await page.goto("/");
    await expect(page.getByTestId("login-submit").getByText("Iniciar sesión")).toBeVisible();
  });
  await test.step("Verificar elementos comunes", async () => {
    await expect(page.getByPlaceholder("Correo electrónico")).toBeVisible();
    await expect(page.getByPlaceholder("Contraseña")).toBeVisible();
  });
  // WebKit aproxima Safari. Este caso se ejecuta en chromium, firefox, webkit y edge.
});
