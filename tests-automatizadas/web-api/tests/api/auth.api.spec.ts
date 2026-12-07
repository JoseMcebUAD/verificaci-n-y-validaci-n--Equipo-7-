import { test, expect } from "@playwright/test";
import { registrar, iniciarSesion, uniqueEmail, uniquePhone, testPassword, adjuntarFallo } from "../../helpers/api";
import { metadatosApi } from "../../helpers/api-casos";

const MOVIL = { "X-Client-Type": "mobile" };

test.describe("Escenario 1 cuenta y sesiones (API)", () => {
  test("CP-0001 registro exitoso con datos validos y sin exponer la contrasena", async ({ request }, testInfo) => {
    metadatosApi({
      caso: "CP-0001",
      feature: "FS-01 cuenta y autenticación",
      story: "CU-01 Crear cuenta",
      severity: "critical",
      riesgos: ["RNF-01"],
    });

    // Preparar: correo no registrado y unico, nombre, apellido, contrasena y telefono validos
    const email = uniqueEmail();
    const password = testPassword();
    const cuerpo = {
      first_name: "Auto",
      last_name: "Registro",
      email,
      password,
      phone: { country_code: "+52", number: uniquePhone() },
    };

    // Actuar
    const respuesta = await request.post("auth/register", { headers: MOVIL, data: cuerpo });
    const texto = await respuesta.text();
    if (respuesta.status() !== 201) await adjuntarFallo(respuesta, testInfo);

    // Verificar: la cuenta se crea
    expect(respuesta.status(), texto).toBe(201);
    const json = JSON.parse(texto);
    expect(json.account.email).toBe(email);
    expect(json.user.id).toBeTruthy();
    expect(json.token.access_token).toBeTruthy();

    // Verificar RNF-01: la respuesta no incluye la contrasena ni su hash
    expect(texto).not.toContain(password);
    expect(texto.toLowerCase()).not.toContain("password");
    expect(texto).not.toMatch(/\$2[aby]?\$\d{2}\$/);
  });

  test("CP-0002 rechaza el registro con un correo ya registrado", async ({ request }, testInfo) => {
    metadatosApi({
      caso: "CP-0002",
      feature: "FS-01 cuenta y autenticación",
      story: "CU-01 Crear cuenta (excepción)",
      severity: "critical",
      riesgos: ["RP-04"],
    });

    // Preparar: una cuenta ya registrada
    const original = await registrar(request);
    const otraPassword = `${testPassword()}Z9`;

    // Actuar: segundo registro con el mismo correo y otros datos validos
    const respuesta = await request.post("auth/register", {
      headers: MOVIL,
      data: {
        first_name: "Otra",
        last_name: "Persona",
        email: original.email,
        password: otraPassword,
        phone: { country_code: "+52", number: uniquePhone() },
      },
    });
    if (respuesta.ok()) await adjuntarFallo(respuesta, testInfo);

    // Verificar: el segundo registro se rechaza con un error claro
    expect(respuesta.status(), await respuesta.text()).toBeGreaterThanOrEqual(400);
    expect(respuesta.status()).toBeLessThan(500);
    const error = await respuesta.json();
    expect(String(error.message ?? "")).not.toBe("");
    testInfo.annotations.push({ type: "codigo-http", description: String(respuesta.status()) });

    // Verificar: no se creo otra cuenta. La contrasena nueva no entra y la cuenta original sigue igual
    const conPasswordNueva = await iniciarSesion(request, original.email, otraPassword);
    expect(conPasswordNueva.ok()).toBeFalsy();
    const conPasswordOriginal = await iniciarSesion(request, original.email, original.password);
    expect(conPasswordOriginal.status()).toBe(200);
    expect((await conPasswordOriginal.json()).account.id).toBe(original.response.account.id);
  });

  test("CP-0003 solo las credenciales correctas inician sesion", async ({ request }, testInfo) => {
    metadatosApi({
      caso: "CP-0003",
      feature: "FS-01 cuenta y autenticación",
      story: "CU-02 Iniciar sesión",
      severity: "critical",
      riesgos: ["RP-04", "RNF-05"],
    });

    // Preparar: cuenta registrada
    const cuenta = await registrar(request);

    // Actuar y verificar: combinacion 1, correo y contrasena correctos
    const valida = await iniciarSesion(request, cuenta.email, cuenta.password);
    expect(valida.status(), await valida.text()).toBe(200);
    expect((await valida.json()).token.access_token).toBeTruthy();

    // Actuar y verificar: combinacion 2, contrasena incorrecta
    const passwordIncorrecta = await iniciarSesion(request, cuenta.email, `${cuenta.password}x`);
    expect(passwordIncorrecta.status()).toBeGreaterThanOrEqual(400);
    expect(passwordIncorrecta.status()).toBeLessThan(500);
    expect(await passwordIncorrecta.text()).not.toContain("access_token");

    // Actuar y verificar: combinacion 3, correo no registrado
    const noRegistrado = await iniciarSesion(request, uniqueEmail(), cuenta.password);
    expect(noRegistrado.status()).toBeGreaterThanOrEqual(400);
    expect(noRegistrado.status()).toBeLessThan(500);
    expect(await noRegistrado.text()).not.toContain("access_token");

    // Se anotan los codigos para el analisis de RP-04 (si son distintos, revelan si el correo existe)
    testInfo.annotations.push({
      type: "codigos-http",
      description: `valida=${valida.status()} password-incorrecta=${passwordIncorrecta.status()} correo-no-registrado=${noRegistrado.status()}`,
    });
  });
});
