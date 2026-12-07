import type { APIRequestContext, APIResponse } from "@playwright/test";

const apiUrl = process.env.API_URL || "http://localhost:8080/api";

function apiPath(path: string): string {
  return `${apiUrl}${path}`;
}

export function uniqueEmail(): string {
  const stamp = Date.now();
  const random = Math.floor(Math.random() * 1_000_000);
  return `auto.${stamp}.${random}@example.com`;
}

export function uniquePhone(): string {
  const random = Math.floor(1000000 + Math.random() * 8999999);
  return `999${random}`;
}

export function testPassword(): string {
  // Password de pruebas: solo para cuentas efimeras del entorno de pruebas. Se puede sobrescribir con la env var TEST_PASSWORD.
  return process.env.TEST_PASSWORD || "TestPass2026!";
}

export async function registrar(request: APIRequestContext) {
  const email = uniqueEmail();
  const password = testPassword();
  const body = {
    first_name: "Auto",
    last_name: "Prueba",
    email,
    password,
    phone: { country_code: "+52", number: uniquePhone() },
  };
  const response = await request.post(apiPath("/auth/register"), {
    headers: { "X-Client-Type": "mobile" },
    data: body,
  });
  if (!response.ok()) throw new Error(`No se pudo registrar ${email}: ${response.status()} ${await response.text()}`);
  const json = await response.json();
  return { email, password, body, response: json, userId: json.user.id, token: json.token.access_token };
}

export async function iniciarSesion(request: APIRequestContext, email: string, password: string) {
  return request.post(apiPath("/auth/login"), {
    headers: { "X-Client-Type": "mobile" },
    data: { email, password },
  });
}

export async function crearAmistad(request: APIRequestContext, token: string, receiverId: string) {
  return request.post(apiPath(`/friends/${receiverId}`), { headers: { Authorization: `Bearer ${token}` } });
}

export async function crearGrupo(request: APIRequestContext, token: string, memberIds: string[] = []) {
  return request.post(apiPath("/groups"), {
    headers: { Authorization: `Bearer ${token}` },
    data: { name: `Grupo ${Date.now()}`, description: "Grupo de pruebas", members: memberIds },
  });
}

export async function crearDeuda(request: APIRequestContext, token: string, data: Record<string, unknown>) {
  return request.post(apiPath("/debt-between-users"), {
    headers: { Authorization: `Bearer ${token}` },
    data,
  });
}

export async function adjuntarFallo(response: APIResponse, testInfo: import("@playwright/test").TestInfo) {
  await testInfo.attach("respuesta-api", {
    body: Buffer.from(await response.text()),
    contentType: response.headers()["content-type"] || "text/plain",
  });
}
