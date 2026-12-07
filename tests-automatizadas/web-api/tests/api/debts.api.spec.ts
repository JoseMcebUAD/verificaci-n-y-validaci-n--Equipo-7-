import { test, expect } from "@playwright/test";
import { adjuntarFallo } from "../../helpers/api";
import {
  auth,
  metadatosApi,
  prepararAmigos,
  crearDeudaPendiente,
  accionDeuda,
  obtenerDeuda,
  listarDeudas,
} from "../../helpers/api-casos";

test.describe("Escenario 2 y 4 deuda entre amigos y ciclo de vida (API)", () => {
  test("CP-0005 registro exitoso de deuda individual entre amigos", async ({ request }, testInfo) => {
    metadatosApi({
      caso: "CP-0005",
      feature: "FS-06 deuda individual",
      story: "CU-05 Crear deuda entre usuarios",
      severity: "critical",
    });

    // Preparar: dos usuarios que ya son amigos
    const { a, b } = await prepararAmigos(request);

    // Actuar: A crea una deuda de 150.00 MXN con concepto. El deudor es B
    const deuda = await crearDeudaPendiente(request, a.token, b.userId, 15000, "Cena CP-0005");

    // Verificar: la deuda queda en PENDING con los datos enviados
    expect(deuda.status).toBe("PENDING");
    expect(Number(deuda.amount)).toBe(150);
    expect(deuda.currency).toBe("MXN");
    expect(deuda.purpose).toBe("Cena CP-0005");
    expect(deuda.creditor_summary.user_id).toBe(a.userId);
    expect(deuda.debtor_summary.user_id).toBe(b.userId);

    // Verificar: se muestra al acreedor en Por cobrar y al deudor en Por pagar
    const porCobrarA = await listarDeudas(request, a.token, "CREDITOR", "PENDING");
    const porPagarB = await listarDeudas(request, b.token, "DEBTOR", "PENDING");
    if (!porCobrarA.some((d) => d.id === deuda.id) || !porPagarB.some((d) => d.id === deuda.id)) {
      await testInfo.attach("listas", { body: JSON.stringify({ porCobrarA, porPagarB }, null, 2), contentType: "application/json" });
    }
    expect(porCobrarA.map((d) => d.id)).toContain(deuda.id);
    expect(porPagarB.map((d) => d.id)).toContain(deuda.id);
  });

  test("CP-0007 edicion exitosa de una deuda en estado pendiente", async ({ request }, testInfo) => {
    metadatosApi({
      caso: "CP-0007",
      feature: "FS-06 deuda individual",
      story: "CU-06 Editar deuda",
      severity: "normal",
      riesgos: ["RP-05"],
    });

    // Preparar: deuda en estado PENDING
    const { a, b } = await prepararAmigos(request);
    const deuda = await crearDeudaPendiente(request, a.token, b.userId, 15000, "Cena");

    // Actuar: se edita el monto, el concepto y la descripcion con valores validos
    const respuesta = await request.patch(`debt-between-users/${deuda.id}`, {
      headers: auth(a.token),
      data: {
        new_purpose: "Cena editada",
        new_description: "Se agrego el postre",
        new_currency: "MXN",
        new_amount: 18050,
      },
    });
    if (!respuesta.ok()) await adjuntarFallo(respuesta, testInfo);

    // Verificar: la deuda queda actualizada y sigue en PENDING
    expect(respuesta.status(), await respuesta.text()).toBe(200);
    const editada = await respuesta.json();
    expect(editada.purpose).toBe("Cena editada");
    expect(editada.description).toBe("Se agrego el postre");
    expect(Number(editada.amount)).toBe(180.5);
    expect(editada.status).toBe("PENDING");

    // Verificar: al consultarla de nuevo conserva los valores nuevos
    const consultada = await obtenerDeuda(request, b.token, deuda.id);
    expect(consultada.purpose).toBe("Cena editada");
    expect(Number(consultada.amount)).toBe(180.5);
    expect(consultada.status).toBe("PENDING");
  });

  test("CP-0008 aceptar una deuda con estado pendiente", async ({ request }, testInfo) => {
    metadatosApi({
      caso: "CP-0008",
      feature: "FS-06 deuda individual",
      story: "CU-10 Aceptar deuda",
      severity: "critical",
      riesgos: ["RP-05"],
    });

    // Preparar: deuda PENDING entre dos usuarios (A acreedor, B deudor)
    const { a, b } = await prepararAmigos(request);
    const deuda = await crearDeudaPendiente(request, a.token, b.userId, 25000, "Cine");

    // Actuar: el usuario que la recibe (B) la acepta
    const respuesta = await accionDeuda(request, b.token, deuda.id, "accept-debt");
    if (!respuesta.ok()) await adjuntarFallo(respuesta, testInfo);

    // Verificar: la deuda pasa a ACCEPTED
    expect(respuesta.status(), await respuesta.text()).toBe(200);
    expect((await respuesta.json()).status).toBe("ACCEPTED");

    // Verificar: el otro participante (A) la ve como aceptada
    const vistaA = await obtenerDeuda(request, a.token, deuda.id);
    expect(vistaA.status).toBe("ACCEPTED");
  });

  test("CP-0009 confirmacion por parte del acreedor de una deuda saldada por el deudor", async ({ request }, testInfo) => {
    metadatosApi({
      caso: "CP-0009",
      feature: "FS-06 deuda individual",
      story: "CU-11 Confirmar pago",
      severity: "critical",
      riesgos: ["RP-05"],
    });

    // Preparar: deuda ACCEPTED (A acreedor, B deudor)
    const { a, b } = await prepararAmigos(request);
    const deuda = await crearDeudaPendiente(request, a.token, b.userId, 30000, "Renta");
    const aceptada = await accionDeuda(request, b.token, deuda.id, "accept-debt");
    expect(aceptada.status(), await aceptada.text()).toBe(200);
    const estados: string[] = [(await aceptada.json()).status];

    // Actuar: el deudor la marca como pagada
    const reporte = await accionDeuda(request, b.token, deuda.id, "report-payment");
    if (!reporte.ok()) await adjuntarFallo(reporte, testInfo);
    expect(reporte.status(), await reporte.text()).toBe(200);
    estados.push((await reporte.json()).status);

    // Actuar: el acreedor confirma la recepcion del pago
    const confirmacion = await accionDeuda(request, a.token, deuda.id, "verify-payment");
    if (!confirmacion.ok()) await adjuntarFallo(confirmacion, testInfo);
    expect(confirmacion.status(), await confirmacion.text()).toBe(200);
    estados.push((await confirmacion.json()).status);

    // Verificar: los estados siguen el orden esperado y la deuda queda pagada
    expect(estados).toEqual(["ACCEPTED", "PAYMENT_CONFIRMATION_PENDING", "PAYMENT_CONFIRMED"]);
    const final = await obtenerDeuda(request, b.token, deuda.id);
    expect(final.status).toBe("PAYMENT_CONFIRMED");
  });

  test("CP-0009 (verificacion adicional) el acreedor no puede confirmar un pago que no fue reportado", async ({ request }, testInfo) => {
    metadatosApi({
      caso: "CP-0009",
      feature: "FS-06 deuda individual",
      story: "CU-11 Confirmar pago",
      severity: "critical",
      riesgos: ["RP-05"],
    });

    // Preparar: deuda ACCEPTED, el deudor todavia no reporta el pago
    const { a, b } = await prepararAmigos(request);
    const deuda = await crearDeudaPendiente(request, a.token, b.userId, 12000, "Gasolina");
    const aceptada = await accionDeuda(request, b.token, deuda.id, "accept-debt");
    expect(aceptada.status(), await aceptada.text()).toBe(200);

    // Actuar: el acreedor intenta confirmar sin que exista un pago reportado
    const confirmacion = await accionDeuda(request, a.token, deuda.id, "verify-payment");
    await adjuntarFallo(confirmacion, testInfo);

    // Verificar: la transicion ACCEPTED a PAYMENT_CONFIRMED se rechaza y la deuda sigue en ACCEPTED
    expect(confirmacion.status(), "Se permitio confirmar un pago no reportado").toBeGreaterThanOrEqual(400);
    const final = await obtenerDeuda(request, b.token, deuda.id);
    expect(final.status).toBe("ACCEPTED");
  });
});
