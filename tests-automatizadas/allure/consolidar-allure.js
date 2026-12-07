"use strict";
// Consolidación de resultados en Allure (Persona 4, ADA09).
//
// Estructura común de resultados (cada herramienta escribe SOLO en su carpeta):
//   tests-automatizadas/allure-results/
//     junit5/      JUnit 5 + Mockito: se convierten los XML de Gradle (build/test-results/test)
//     jest/        Jest con allure-jest (Front: npm run test:allure)
//     playwright/  Playwright API y Web con allure-playwright (playwright.config.ts)
//     appium/      Appium/WebdriverIO con @wdio/allure-reporter (outputDir: ../allure-results/appium)
//     seguridad/   ESC-01 a ESC-04 e INC-003, con los reportes originales adjuntos
//     comun/       environment.properties y categories.json
//
// Este script:
//  1. Convierte los XML de JUnit a resultados Allure (la integración existente usaba esos XML).
//  2. Añade a cada resultado etiquetas de herramienta, caso (CP-xxxx / ESC-xx), severidad y responsable.
//  3. Registra cada escaneo de seguridad como resultado con su evidencia (no es una prueba funcional:
//     el estado refleja si cumple el criterio de ADA09 y se adjuntan los reportes de la herramienta).
//  4. Genera el reporte (carpeta allure-report/ y una copia de un solo archivo HTML).
//
// Uso: node allure/consolidar-allure.js [--sin-generar]
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");

const pruebas = path.resolve(__dirname, "..");
const raiz = path.resolve(pruebas, "..");
const resultados = process.env.ALLURE_RESULTS_BASE || path.join(pruebas, "allure-results");
const backend = path.join(raiz, "Ledgerly-back-main", "Ledgerly-back-main");
const fecha = process.env.SEC_FECHA || new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Mexico_City" }).format(new Date());
const evidenciasSeg = process.env.SEC_REPORTS_DIR || path.join(pruebas, "resultados", "persona4-seguridad", fecha);

const CASOS = {
  "CP-0001": ["Registro de usuario", "critical"],
  "CP-0002": ["Validación de datos de registro", "critical"],
  "CP-0003": ["Inicio de sesión", "critical"],
  "CP-0004": ["Creación de grupo", "normal"],
  "CP-0005": ["Deuda individual entre amigos", "critical"],
  "CP-0006": ["Reparto de deuda grupal", "critical"],
  "CP-0007": ["Edición de deuda pendiente", "normal"],
  "CP-0008": ["Aceptación de deuda pendiente", "critical"],
  "CP-0009": ["Reporte y confirmación de pago", "critical"],
  "ESC-01": ["Análisis estático (Semgrep)", "critical"],
  "ESC-02": ["Análisis de dependencias (OWASP Dependency-Check)", "critical"],
  "ESC-03": ["Análisis del repositorio (Trivy)", "critical"],
  "ESC-04": ["Análisis dinámico (OWASP ZAP)", "critical"],
  "INC-003": ["Configuración de la clave JWT", "critical"],
};
// Responsables según el plan de trabajo de ADA09 (editar si el equipo reasigna)
const HERRAMIENTAS = {
  junit5: { nombre: "JUnit 5 + Mockito", responsable: "Persona 3" },
  jest: { nombre: "Jest", responsable: "Persona 3" },
  "playwright-api": { nombre: "Playwright · API", responsable: "Equipo 7 (regresión API: Persona 3)" },
  "playwright-web": { nombre: "Playwright · Web", responsable: "Persona 1" },
  appium: { nombre: "Appium · Android", responsable: "Persona 2" },
  seguridad: { nombre: "Seguridad (escaneos)", responsable: "Persona 4" },
};

const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const leer = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const escribir = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 2) + "\n", "utf8");
const resultadosDe = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith("-result.json")) : []);

function casosEn(...textos) {
  const t = textos.filter(Boolean).join(" ");
  return [...new Set(t.match(/\b(?:CP-\d{4}|ESC-0\d|INC-00\d)\b/g) || [])];
}

function etiquetar(r, clave, extras = {}) {
  const h = HERRAMIENTAS[clave];
  const casos = casosEn(r.name, r.fullName, r.description, ...(r.labels || []).map((l) => l.value));
  const quitar = new Set(["herramienta", "owner", "epic", "feature", "story", ...(extras.parentSuite ? ["parentSuite"] : [])]);
  const labels = (r.labels || []).filter((l) => !quitar.has(l.name) && !(l.name === "tag" && /^(CP|ESC|INC)-/.test(l.value)));
  labels.push({ name: "herramienta", value: h.nombre }, { name: "owner", value: h.responsable }, { name: "epic", value: "ADA09 · Ledgerly" }, { name: "story", value: h.nombre });
  if (extras.parentSuite) labels.push({ name: "parentSuite", value: extras.parentSuite });
  for (const c of casos) {
    labels.push({ name: "tag", value: c });
    labels.push({ name: "feature", value: CASOS[c] ? `${c} ${CASOS[c][0]}` : c });
  }
  if (!labels.some((l) => l.name === "severity")) {
    const sev = casos.map((c) => (CASOS[c] || [])[1]).find(Boolean) || "normal";
    labels.push({ name: "severity", value: sev });
  }
  r.labels = labels;
  return r;
}

// ---------- 1. JUnit 5 (XML de Gradle -> Allure) ----------
const entidades = (t) => String(t || "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&amp;/g, "&");
const atributos = (t) => Object.fromEntries([...String(t).matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], entidades(m[2])]));
const cdata = (t) => entidades(String(t || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1"));

function convertirJUnit() {
  const origen = process.env.JUNIT_XML_DIR || path.join(backend, "build", "test-results", "test");
  const destino = path.join(resultados, "junit5");
  if (!fs.existsSync(origen)) return { origen, total: 0 };
  fs.rmSync(destino, { recursive: true, force: true });
  fs.mkdirSync(destino, { recursive: true });
  let total = 0;
  for (const archivo of fs.readdirSync(origen).filter((f) => /^TEST-.*\.xml$/.test(f))) {
    const xml = fs.readFileSync(path.join(origen, archivo), "utf8");
    const suite = atributos((xml.match(/<testsuite\b([^>]*)>/) || [])[1] || "");
    let inicio = Date.parse(suite.timestamp ? suite.timestamp + "Z" : "") || fs.statSync(path.join(origen, archivo)).mtimeMs;
    for (const m of xml.matchAll(/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g)) {
      const a = atributos(m[1]);
      const cuerpo = m[2] || "";
      const dur = Math.round(Number(a.time || 0) * 1000);
      const fallo = cuerpo.match(/<failure\b([^>]*)>([\s\S]*?)<\/failure>|<failure\b([^>]*)\/>/);
      const error = cuerpo.match(/<error\b([^>]*)>([\s\S]*?)<\/error>|<error\b([^>]*)\/>/);
      const omitida = /<skipped\b/.test(cuerpo);
      let status = "passed";
      let statusDetails = {};
      if (fallo) { status = "failed"; const fa = atributos(fallo[1] || fallo[3] || ""); statusDetails = { message: fa.message || fa.type || "Fallo", trace: cdata(fallo[2]) }; }
      else if (error) { status = "broken"; const ea = atributos(error[1] || error[3] || ""); statusDetails = { message: ea.message || ea.type || "Error", trace: cdata(error[2]) }; }
      else if (omitida) { status = "skipped"; }
      const clase = a.classname || suite.name || "";
      const fullName = `${clase}#${a.name}`;
      const partes = clase.split(".");
      const r = {
        uuid: crypto.randomUUID(), historyId: md5(fullName), testCaseId: md5(fullName),
        name: a.name, fullName, status, statusDetails, stage: "finished",
        start: inicio, stop: inicio + dur, steps: [], attachments: [], parameters: [], links: [],
        labels: [
          { name: "framework", value: "junit-platform" }, { name: "language", value: "java" },
          { name: "suite", value: partes.slice(-1)[0] }, { name: "subSuite", value: partes.slice(0, -1).join(".") },
          { name: "package", value: partes.slice(0, -1).join(".") }, { name: "testClass", value: clase },
        ],
      };
      inicio += dur;
      etiquetar(r, "junit5", { parentSuite: HERRAMIENTAS.junit5.nombre });
      escribir(path.join(destino, `${r.uuid}-result.json`), r);
      total += 1;
    }
  }
  return { origen, total };
}

// ---------- 2. Etiquetas en resultados de adaptadores ----------
function etiquetarCarpeta(sub, decidir) {
  const dir = path.join(resultados, sub);
  const archivos = resultadosDe(dir);
  for (const f of archivos) {
    const p = path.join(dir, f);
    const r = leer(p);
    if (!r) continue;
    const { clave, parentSuite } = decidir(r);
    escribir(p, etiquetar(r, clave, { parentSuite }));
  }
  return archivos.length;
}

// ---------- 3. Escaneos de seguridad ----------
const TIPOS = { ".html": "text/html", ".json": "application/json", ".sarif": "application/json", ".txt": "text/plain", ".log": "text/plain", ".md": "text/markdown", ".xml": "application/xml" };
function adjuntar(dir, archivo, nombre) {
  const ext = path.extname(archivo).toLowerCase();
  const fuente = `${crypto.randomUUID()}-attachment${ext}`;
  fs.copyFileSync(archivo, path.join(dir, fuente));
  return { name: nombre, source: fuente, type: TIPOS[ext] || "application/octet-stream" };
}

function registrarSeguridad() {
  const dir = path.join(resultados, "seguridad");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const resumen = leer(path.join(evidenciasSeg, "resumen-seguridad.json"));
  const resumenMd = path.join(evidenciasSeg, "RESUMEN-SEGURIDAD.md");
  const registrados = [];
  for (const e of (resumen && resumen.escaneos) || []) {
    let status;
    let message;
    if (e.cumple === true) { status = "passed"; message = `Cumple el criterio: ${e.criterio}`; }
    else if (e.cumple === false) { status = "failed"; message = `No cumple el criterio (${e.sin_justificar} hallazgo(s) sin justificar): ${e.criterio}`; }
    else if (/BLOQUEADA|NO EJECUTADA/.test(e.estado || "")) { status = "skipped"; message = `Escaneo ${e.estado}.`; }
    else { status = "broken"; message = `El escaneo no produjo datos (${e.estado}).`; }
    const conteos = e.conteos ? Object.entries(e.conteos).map(([k, v]) => `- ${k}: ${v}`).join("\n") : "- Sin datos";
    const inicio = Date.parse(e.inicio || "") || Date.now();
    const fin = Date.parse(e.fin || "") || inicio;
    const r = {
      uuid: crypto.randomUUID(), historyId: md5(`seguridad.${e.id}`), testCaseId: md5(`seguridad.${e.id}`),
      name: `${e.id} · ${e.nombre}`, fullName: `seguridad.${e.id}`, status, statusDetails: { message },
      description: [
        "**Resultado de un escaneo de seguridad, no de una prueba funcional.** El estado indica si el escaneo",
        "cumple el criterio de ADA09 después de revisar y clasificar cada hallazgo. Los reportes originales",
        "de la herramienta están adjuntos.",
        "",
        `- Herramienta: ${e.herramienta}`,
        `- Estado de la ejecución: ${e.estado}`,
        `- Criterio: ${e.criterio}`,
        `- Hallazgos sin justificar: ${e.sin_justificar}`,
        "",
        "Conteos:",
        conteos,
      ].join("\n"),
      stage: "finished", start: inicio, stop: fin, steps: [], parameters: [], links: [],
      labels: [{ name: "suite", value: `${e.id} · ${e.herramienta}` }, { name: "severity", value: (CASOS[e.id] || [])[1] || "critical" }],
      attachments: [],
    };
    // Se adjuntan las versiones legibles (HTML, Markdown, texto y logs). Los JSON/SARIF siguen en la carpeta de
    // evidencias y se listan en la descripción; ALLURE_ADJUNTAR_TODO=1 también los adjunta (el reporte crece mucho).
    const todo = process.env.ALLURE_ADJUNTAR_TODO === "1";
    const estructurados = [];
    for (const ev of e.evidencias || []) {
      const p = path.join(evidenciasSeg, ev);
      if (!(fs.existsSync(p) && fs.statSync(p).isFile())) continue;
      if (!todo && /\.(json|sarif)$/i.test(ev)) { estructurados.push(path.relative(raiz, p).split(path.sep).join("/")); continue; }
      r.attachments.push(adjuntar(dir, p, ev));
    }
    if (estructurados.length) r.description += `\n\nResultados estructurados de la herramienta (no adjuntos, en el repositorio):\n${estructurados.map((x) => `- \`${x}\``).join("\n")}`;
    if (fs.existsSync(resumenMd)) r.attachments.push(adjuntar(dir, resumenMd, "RESUMEN-SEGURIDAD.md"));
    etiquetar(r, "seguridad", { parentSuite: HERRAMIENTAS.seguridad.nombre });
    escribir(path.join(dir, `${r.uuid}-result.json`), r);
    registrados.push(`${e.id}:${status}`);
  }
  // INC-003: verificación de arranque con distintas claves (evidencia en inc-003/)
  const ver = path.join(evidenciasSeg, "inc-003", "verificacion.md");
  if (fs.existsSync(ver)) {
    const texto = fs.readFileSync(ver, "utf8");
    const malos = (texto.match(/no esperado/g) || []).length;
    const sinDefecto = /únicamente de la variable de entorno JWT_SECRET/.test(texto);
    const status = malos === 0 && sinDefecto ? "passed" : "failed";
    const st = fs.statSync(ver);
    const r = {
      uuid: crypto.randomUUID(), historyId: md5("seguridad.INC-003"), testCaseId: md5("seguridad.INC-003"),
      name: "INC-003 · La clave JWT se lee de JWT_SECRET y se rechazan claves débiles", fullName: "seguridad.INC-003", status,
      statusDetails: { message: status === "passed" ? "Sin valor por defecto versionado; sin variable no arranca; 128 bits se rechaza; 384 bits arranca." : "Revisar verificacion.md" },
      description: "Verificación de configuración: arranque del backend sin JWT_SECRET, con una clave de 128 bits y con una clave aleatoria de 384 bits. Ningún valor de clave se registra.",
      stage: "finished", start: st.mtimeMs - 1000, stop: st.mtimeMs, steps: [], parameters: [], links: [],
      labels: [{ name: "suite", value: "INC-003 · Configuración JWT" }],
      attachments: fs.readdirSync(path.dirname(ver)).map((f) => adjuntar(dir, path.join(path.dirname(ver), f), `inc-003/${f}`)),
    };
    etiquetar(r, "seguridad", { parentSuite: HERRAMIENTAS.seguridad.nombre });
    escribir(path.join(dir, `${r.uuid}-result.json`), r);
    registrados.push(`INC-003:${status}`);
  }
  return registrados;
}

// ---------- 4. Datos comunes y generación ----------
function comun(commit) {
  const dir = path.join(resultados, "comun");
  fs.mkdirSync(dir, { recursive: true });
  const v = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: "utf8" }); return ((r.stdout || "") + (r.stderr || "")).trim().split(/\r?\n/)[0] || "no disponible"; };
  fs.writeFileSync(path.join(dir, "environment.properties"), [
    `Proyecto=Ledgerly (UADY - Verificacion y Validacion de Software, Equipo 7)`,
    `Commit=${commit}`,
    `Fecha=${fecha}`,
    `Node=${v("node", ["--version"])}`,
    `Java=${v(process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, "bin", "java") : "java", ["-version"])}`,
    `Sistema=${process.platform} ${require("node:os").release()}`,
    `API_URL=${process.env.API_URL || "http://localhost:8080/api"}`,
    `WEB_URL=${process.env.WEB_URL || "http://localhost:8081"}`,
  ].join("\n") + "\n", "utf8");
  escribir(path.join(dir, "categories.json"), [
    { name: "Fallos de verificación (posible defecto del producto o escaneo que no cumple)", matchedStatuses: ["failed"] },
    { name: "Errores de ejecución o de entorno", matchedStatuses: ["broken"] },
    { name: "No ejecutadas o bloqueadas", matchedStatuses: ["skipped"] },
  ]);
}

function main() {
  fs.mkdirSync(resultados, { recursive: true });
  const r = spawnSync("git", ["rev-parse", "--short", "HEAD"], { cwd: raiz, encoding: "utf8" });
  const commit = (r.stdout || "").trim() || "no registrado";
  const junit = convertirJUnit();
  const jest = etiquetarCarpeta("jest", () => ({ clave: "jest", parentSuite: HERRAMIENTAS.jest.nombre }));
  const pw = etiquetarCarpeta("playwright", (res) => {
    const proyecto = ((res.labels || []).find((l) => l.name === "parentSuite") || {}).value || "";
    return proyecto === "api" || /^api\//.test(res.fullName || "")
      ? { clave: "playwright-api", parentSuite: HERRAMIENTAS["playwright-api"].nombre }
      : { clave: "playwright-web", parentSuite: `${HERRAMIENTAS["playwright-web"].nombre}${proyecto ? ` (${proyecto})` : ""}` };
  });
  const appium = etiquetarCarpeta("appium", () => ({ clave: "appium", parentSuite: HERRAMIENTAS.appium.nombre }));
  const seg = registrarSeguridad();
  comun(commit);
  console.log(`JUnit 5: ${junit.total} resultados (desde ${path.relative(raiz, junit.origen)})`);
  console.log(`Jest: ${jest} | Playwright: ${pw} | Appium: ${appium} | Seguridad: ${seg.join(", ") || "sin datos"}`);

  if (process.argv.includes("--sin-generar")) return;
  const carpetas = ["comun", "junit5", "jest", "playwright", "appium", "seguridad"]
    .map((d) => path.join(resultados, d))
    .filter((d) => fs.existsSync(d) && fs.readdirSync(d).length);
  const allure = path.join(pruebas, "node_modules", ".bin", process.platform === "win32" ? "allure.cmd" : "allure");
  const g = spawnSync(allure, ["generate", ...carpetas, "--config", path.join(pruebas, "allurerc.mjs"), "--output", (process.env.ALLURE_REPORT_DIR || path.join(pruebas, "allure-report")), "--clean"],
    { cwd: pruebas, stdio: "inherit", shell: process.platform === "win32" });
  if (g.status !== 0) process.exit(g.status || 1);
  // Copia de un solo archivo para entregar y versionar junto con las evidencias
  const unico = path.join(process.env.ALLURE_REPORT_DIR || path.join(pruebas, "allure-report"), "archivo-unico", "index.html");
  if (fs.existsSync(unico)) {
    const dest = path.join(evidenciasSeg, "allure");
    fs.mkdirSync(dest, { recursive: true });
    fs.copyFileSync(unico, path.join(dest, "reporte-allure-consolidado.html"));
    console.log(`Reporte de un solo archivo: ${path.relative(raiz, path.join(dest, "reporte-allure-consolidado.html"))}`);
  }
}

main();
