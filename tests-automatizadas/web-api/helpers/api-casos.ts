import { test, expect, type APIRequestContext } from "@playwright/test";
import { registrar, crearAmistad, crearDeuda } from "./api";

// Encabezado de autorizacion con el token de acceso
export function auth(token: string) {
  return { Authorization: `Bearer ${token}` };
}

// Etiquetas para Allure: caracteristica, caso de uso, subproceso, riesgo y severidad
export function metadatosApi(opciones: {
  caso: string;
  feature: string;
  story: string;
  severity: "critical" | "normal" | "minor";
  riesgos?: string[];
}) {
  test.info().annotations.push(
    { type: "parentSuite", description: "Playwright API" },
    { type: "epic", description: "Ledgerly" },
    { type: "feature", description: opciones.feature },
    { type: "story", description: opciones.story },
    { type: "tag", description: opciones.caso },
    { type: "tag", description: "SP-02" },
    ...(opciones.riesgos ?? []).map((riesgo) => ({ type: "tag", description: riesgo })),
    { type: "severity", description: opciones.severity },
  );
}

// Registra dos usuarios nuevos y los hace amigos (A envia la amistad a B)
export async function prepararAmigos(request: APIRequestContext) {
  const a = await registrar(request);
  const b = await registrar(request);
  const amistad = await crearAmistad(request, a.token, b.userId);
  expect(amistad.ok(), `No se pudo crear la amistad: ${amistad.status()} ${await amistad.text()}`).toBeTruthy();
  return { a, b };
}

// A crea una deuda como acreedor y B queda como deudor. Devuelve el JSON de la deuda creada.
export async function crearDeudaPendiente(
  request: APIRequestContext,
  tokenAcreedor: string,
  idDeudor: string,
  monto = 15000,
  concepto = "Cena",
) {
  const respuesta = await crearDeuda(request, tokenAcreedor, {
    purpose: concepto,
    description: "Deuda creada por la prueba automatizada",
    currency: "MXN",
    amount: monto,
    my_role: "creditor",
    target_user_id: idDeudor,
  });
  expect(respuesta.status(), await respuesta.text()).toBe(200);
  return respuesta.json();
}

// Ejecuta una accion de estado: accept-debt, report-payment, verify-payment, etc.
export async function accionDeuda(request: APIRequestContext, token: string, idDeuda: string, accion: string) {
  return request.post(`debt-between-users/${idDeuda}/${accion}`, { headers: auth(token) });
}

export async function obtenerDeuda(request: APIRequestContext, token: string, idDeuda: string) {
  const respuesta = await request.get(`debt-between-users/${idDeuda}`, { headers: auth(token) });
  expect(respuesta.status(), await respuesta.text()).toBe(200);
  return respuesta.json();
}

// Lista las deudas del usuario por rol (CREDITOR es Por cobrar y DEBTOR es Por pagar)
export async function listarDeudas(
  request: APIRequestContext,
  token: string,
  rol: "CREDITOR" | "DEBTOR",
  estado: string,
): Promise<Array<{ id: string; status: string }>> {
  const respuesta = await request.get(`debt-between-users?role=${rol}&status=${estado}&limit=50`, {
    headers: auth(token),
  });
  if (respuesta.status() === 204) return [];
  expect(respuesta.status(), await respuesta.text()).toBe(200);
  const json = await respuesta.json();
  return json.items ?? [];
}
