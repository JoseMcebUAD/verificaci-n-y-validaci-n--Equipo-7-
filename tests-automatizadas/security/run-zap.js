"use strict";
// ESC-04 - Análisis dinámico con OWASP ZAP (imagen oficial de Docker).
//  - zap-baseline.py contra la web de pruebas (Expo Web), con spider tradicional y AJAX.
//  - zap-api-scan.py contra el documento OpenAPI real del backend (springdoc: /api/v3/api-docs).
// Solo se permite escanear objetivos locales (entorno aislado). Para otro host de pruebas hay que
// declararlo explícitamente con ZAP_PERMITIR_REMOTO=1. Nunca apuntar a producción.
// Si existe ZAP_AUTH_TOKEN (token de un usuario de prueba), el API scan se autentica con él
// mediante las variables de autenticación de ZAP; el token no se escribe en logs ni reportes.
const fs = require("node:fs");
const path = require("node:path");
const c = require("./comun");

const imagen = process.env.ZAP_IMAGE || "ghcr.io/zaproxy/zaproxy:stable";
const webUrl = process.env.WEB_URL || "http://localhost:8081";
const apiUrl = (process.env.API_URL || "http://localhost:8080/api").replace(/\/$/, "");
const openapi = process.env.ZAP_OPENAPI_URL || `${apiUrl}/v3/api-docs`;
const token = process.env.ZAP_AUTH_TOKEN || "";
// ZAP_SOLO=web o ZAP_SOLO=api repite solo una corrida y conserva la otra en ejecucion.json
const solo = process.env.ZAP_SOLO || "";
c.registrarSecreto(token);

function esLocal(url) {
  try { return ["localhost", "127.0.0.1", "host.docker.internal", "[::1]"].includes(new URL(url).hostname); }
  catch { return false; }
}

async function responde(url, segundos = 180) {
  const limite = Date.now() + segundos * 1000;
  while (Date.now() < limite) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (r.status < 500) return r.status;
    } catch { /* todavía no responde */ }
    await new Promise((ok) => setTimeout(ok, 3000));
  }
  return null;
}

function redactar(dir) {
  if (!token) return;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (!fs.statSync(p).isFile()) continue;
    const t = fs.readFileSync(p, "utf8");
    if (t.includes(token)) fs.writeFileSync(p, t.split(token).join("***"), "utf8");
  }
}

function versionZap(archivoJson) {
  const j = c.leerJson(archivoJson);
  return j && j["@version"] ? `ZAP ${j["@version"]}` : null;
}

(async () => {
  const out = c.dirHerramienta("zap");
  const log = path.join(out, "zap.log");
  const meta = { escaneo: "ESC-04", herramienta: "OWASP ZAP", imagen, commit: c.commitActual(), inicio: new Date().toISOString(), corridas: [] };
  const objetivos = [webUrl, openapi];
  if (!process.env.ZAP_PERMITIR_REMOTO && !objetivos.every(esLocal)) {
    meta.estado = "BLOQUEADA";
    meta.motivo = "Los objetivos no son locales; se requiere ZAP_PERMITIR_REMOTO=1 y confirmar que es un entorno de pruebas.";
    c.escribirJson(path.join(out, "ejecucion.json"), meta);
    console.error(meta.motivo);
    process.exit(1);
  }
  if (!c.hayDocker()) {
    meta.estado = "BLOQUEADA";
    meta.motivo = "Docker no está disponible para ejecutar la imagen de ZAP.";
    c.escribirJson(path.join(out, "ejecucion.json"), meta);
    console.error(meta.motivo);
    process.exit(1);
  }
  const base = ["run", "--rm", ...c.redDocker(), "-v", `${out}:/zap/wrk:rw`];

  // 1) Web
  const estadoWeb = solo === "api" ? "omitida" : await responde(webUrl);
  if (solo === "api") {
    // se conserva la corrida web anterior
  } else if (estadoWeb === null) {
    meta.corridas.push({ nombre: "web-baseline", objetivo: webUrl, estado: "BLOQUEADA", motivo: "La web de pruebas no respondió." });
  } else {
    const r = await c.ejecutar("docker", [...base, imagen, "zap-baseline.py",
      "-t", c.urlParaDocker(webUrl), "-j", "-m", "2", "-T", "15",
      "-r", "zap-web.html", "-J", "zap-web.json", "-w", "zap-web.md", "-x", "zap-web.xml", "-I"], { log });
    meta.corridas.push({ nombre: "web-baseline", objetivo: webUrl, http_inicial: estadoWeb, codigo: r.status, segundos: r.segundos, reporte: "zap-web.html" });
  }

  // 2) API (OpenAPI)
  const estadoApi = solo === "web" ? "omitida" : await responde(openapi);
  if (solo === "web") {
    // se conserva la corrida de API anterior
  } else if (estadoApi !== 200) {
    meta.corridas.push({ nombre: "api-scan", objetivo: openapi, estado: "BLOQUEADA", motivo: `El documento OpenAPI no está disponible (HTTP ${estadoApi}).` });
  } else {
    // ZAP compara ZAP_AUTH_HEADER_SITE con el nombre del host (sin puerto); con "localhost:8080" no agregaba el encabezado
    const apiHost = new URL(apiUrl).hostname;
    const extra = token ? ["-e", "ZAP_AUTH_HEADER_VALUE", "-e", `ZAP_AUTH_HEADER_SITE=${apiHost}`] : [];
    const r = await c.ejecutar("docker", [...base, ...extra, imagen, "zap-api-scan.py",
      "-t", c.urlParaDocker(openapi), "-f", "openapi", "-T", "20",
      "-z", "-config scanner.maxScanDurationInMins=20 -config scanner.maxRuleDurationInMins=2",
      "-r", "zap-api.html", "-J", "zap-api.json", "-w", "zap-api.md", "-x", "zap-api.xml", "-I"],
    { log, env: token ? { ZAP_AUTH_HEADER_VALUE: `Bearer ${token}` } : {} });
    const rep = c.leerJson(path.join(out, "zap-api.json"));
    const codigos = {};
    for (const site of (rep && rep.site) || []) for (const a of site.alerts || []) {
      if (a.pluginid !== "100000") continue;
      for (const i of a.instances || []) codigos[i.evidence] = (codigos[i.evidence] || 0) + 1;
    }
    meta.corridas.push({ nombre: "api-scan", objetivo: openapi, autenticado: Boolean(token), respuestas_error_por_codigo: codigos, codigo: r.status, segundos: r.segundos, reporte: "zap-api.html" });
  }

  redactar(out);
  const previa = solo ? c.leerJson(path.join(out, "ejecucion.json")) : null;
  if (previa && Array.isArray(previa.corridas)) {
    const nuevas = new Set(meta.corridas.map((x) => x.nombre));
    meta.corridas = [...previa.corridas.filter((x) => !nuevas.has(x.nombre)), ...meta.corridas];
    meta.inicio = previa.inicio || meta.inicio;
  }
  meta.version = versionZap(path.join(out, "zap-web.json")) || versionZap(path.join(out, "zap-api.json")) || "no registrada";
  meta.fin = new Date().toISOString();
  // Códigos de ZAP: 0 sin fallos, 1 al menos un FAIL, 2 avisos, 3 error de ejecución
  meta.estado = meta.corridas.some((x) => x.estado === "BLOQUEADA") ? "EJECUTADA PARCIALMENTE"
    : meta.corridas.some((x) => x.codigo === 3) ? "EJECUTADA CON ERRORES" : "EJECUTADA";
  c.escribirJson(path.join(out, "ejecucion.json"), meta);
  process.exit(meta.corridas.some((x) => x.codigo === 3 || x.estado === "BLOQUEADA") ? 1 : 0);
})();
