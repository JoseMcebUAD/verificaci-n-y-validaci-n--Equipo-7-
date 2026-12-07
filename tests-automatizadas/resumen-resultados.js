// Genera el registro de resultados (resultados/RESUMEN.md) a partir de:
// - los XML de JUnit que deja Gradle (Mockito con JUnit 5)
// - el JSON de Playwright (API)
// - el JSON de Jest (cliente)
// Uso: node resumen-resultados.js
const fs = require("node:fs");
const path = require("node:path");

const aqui = __dirname;
const raiz = path.resolve(aqui, "..");
const carpetaResultados = path.join(aqui, "resultados");
const carpetaJUnit = path.join(raiz, "Ledgerly-back-main", "Ledgerly-back-main", "build", "test-results", "test");
const jsonPlaywright = path.join(carpetaResultados, "playwright-api.json");
const jsonJest = path.join(carpetaResultados, "jest-resultados.json");

const CASOS = ["CP-0001", "CP-0002", "CP-0003", "CP-0004", "CP-0005", "CP-0006", "CP-0007", "CP-0008", "CP-0009"];

function idCaso(texto) {
  const m = /cp-?(\d{4})/i.exec(texto || "");
  return m ? `CP-${m[1]}` : "SIN-ID";
}
function esAdicional(texto) {
  return /adicional/i.test(texto || "");
}
function segundos(ms) {
  return `${(ms / 1000).toFixed(2)} s`;
}
function decodificar(s) {
  return String(s || "")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

// ---------- JUnit (Gradle) ----------
function leerJUnit() {
  const herramienta = { nombre: "Mockito con JUnit 5", pruebas: [], tiempoMs: 0, encontrado: false };
  if (!fs.existsSync(carpetaJUnit)) return herramienta;
  const archivos = fs.readdirSync(carpetaJUnit).filter((f) => f.startsWith("TEST-") && f.endsWith(".xml"));
  for (const archivo of archivos) {
    herramienta.encontrado = true;
    const xml = fs.readFileSync(path.join(carpetaJUnit, archivo), "utf8");
    const suite = /<testsuite[^>]*\btime="([\d.]+)"/.exec(xml);
    if (suite) herramienta.tiempoMs += parseFloat(suite[1]) * 1000;
    const reCaso = /<testcase\s+name="([^"]*)"\s+classname="([^"]*)"\s+time="([\d.]+)"\s*(\/>|>([\s\S]*?)<\/testcase>)/g;
    let m;
    while ((m = reCaso.exec(xml))) {
      const nombre = decodificar(m[1]);
      const clase = m[2];
      const cuerpo = m[5] || "";
      let estado = "Pasó";
      let detalle = "";
      if (/<failure/.test(cuerpo)) {
        estado = "Falló";
        detalle = decodificar((/<failure[^>]*message="([^"]*)"/.exec(cuerpo) || [])[1] || "");
      } else if (/<error/.test(cuerpo)) {
        estado = "Error";
        detalle = decodificar((/<error[^>]*message="([^"]*)"/.exec(cuerpo) || [])[1] || "");
      } else if (/<skipped/.test(cuerpo)) {
        estado = "Omitida";
      }
      herramienta.pruebas.push({
        caso: idCaso(nombre) !== "SIN-ID" ? idCaso(nombre) : idCaso(clase),
        nombre: `${clase.split(".").pop()} > ${nombre}`,
        adicional: esAdicional(nombre),
        estado,
        tiempoMs: parseFloat(m[3]) * 1000,
        detalle,
      });
    }
  }
  return herramienta;
}

// ---------- Playwright ----------
function leerPlaywright() {
  const herramienta = { nombre: "Playwright (API)", pruebas: [], tiempoMs: 0, encontrado: false };
  if (!fs.existsSync(jsonPlaywright)) return herramienta;
  herramienta.encontrado = true;
  const datos = JSON.parse(fs.readFileSync(jsonPlaywright, "utf8"));
  herramienta.tiempoMs = (datos.stats && datos.stats.duration) || 0;
  const recorrer = (suite) => {
    for (const spec of suite.specs || []) {
      for (const t of spec.tests || []) {
        const ultimo = (t.results || [])[t.results.length - 1] || {};
        let estado = "Pasó";
        if (t.status === "skipped") estado = "Omitida";
        else if (ultimo.status === "timedOut" || ultimo.status === "interrupted") estado = "Error";
        else if (t.status === "unexpected") estado = "Falló";
        const mensaje = ultimo.error ? String(ultimo.error.message || "").replace(/\u001b\[[0-9;]*m/g, "").split("\n").slice(0, 3).join(" ") : "";
        herramienta.pruebas.push({
          caso: idCaso(spec.title),
          nombre: spec.title,
          adicional: esAdicional(spec.title),
          estado,
          tiempoMs: (t.results || []).reduce((a, r) => a + (r.duration || 0), 0),
          detalle: mensaje,
        });
      }
    }
    for (const hija of suite.suites || []) recorrer(hija);
  };
  for (const s of datos.suites || []) recorrer(s);
  return herramienta;
}

// ---------- Jest ----------
function leerJest() {
  const herramienta = { nombre: "Jest", pruebas: [], tiempoMs: 0, encontrado: false };
  if (!fs.existsSync(jsonJest)) return herramienta;
  herramienta.encontrado = true;
  const datos = JSON.parse(fs.readFileSync(jsonJest, "utf8"));
  for (const archivo of datos.testResults || []) {
    herramienta.tiempoMs += (archivo.endTime || 0) - (archivo.startTime || 0);
    for (const a of archivo.assertionResults || []) {
      const estado = a.status === "passed" ? "Pasó" : a.status === "failed" ? "Falló" : "Omitida";
      herramienta.pruebas.push({
        caso: idCaso(a.title),
        nombre: a.title,
        adicional: esAdicional(a.title),
        estado,
        tiempoMs: a.duration || 0,
        detalle: (a.failureMessages || []).join(" ").replace(/\u001b\[[0-9;]*m/g, "").split("\n").slice(0, 3).join(" "),
      });
    }
  }
  return herramienta;
}

const herramientas = [leerJUnit(), leerPlaywright(), leerJest()];
const lineas = [];
const ahora = new Date();
lineas.push(`# Registro de resultados de las pruebas automatizadas de Ledgerly`);
lineas.push("");
lineas.push(`Fecha de ejecucion: ${ahora.toLocaleString("es-MX", { timeZone: "America/Mexico_City" })}`);
lineas.push(`Equipo: ${process.env.COMPUTERNAME || process.env.HOSTNAME || "local"} | Node ${process.version} | ${process.platform}`);
lineas.push("");
lineas.push("## Tabla 12. Resumen de logs");
lineas.push("");
lineas.push("| Herramienta | Total | Pasadas | Fallidas | Con error | Omitidas | Tiempo |");
lineas.push("|---|---|---|---|---|---|---|");
for (const h of herramientas) {
  if (!h.encontrado) {
    lineas.push(`| ${h.nombre} | No ejecutado | | | | | |`);
    continue;
  }
  const cuenta = (e) => h.pruebas.filter((p) => p.estado === e).length;
  lineas.push(`| ${h.nombre} | ${h.pruebas.length} | ${cuenta("Pasó")} | ${cuenta("Falló")} | ${cuenta("Error")} | ${cuenta("Omitida")} | ${segundos(h.tiempoMs)} |`);
}
lineas.push("");
lineas.push("## Detalle por prueba");
lineas.push("");
lineas.push("| Caso | Herramienta | Prueba | Estado | Tiempo | Detalle del fallo |");
lineas.push("|---|---|---|---|---|---|");
for (const h of herramientas) {
  for (const p of h.pruebas) {
    lineas.push(`| ${p.caso} | ${h.nombre} | ${p.nombre.replace(/\|/g, "/")} | ${p.estado} | ${segundos(p.tiempoMs)} | ${(p.detalle || "").replace(/\|/g, "/").slice(0, 220)} |`);
  }
}
lineas.push("");
lineas.push("## Tabla 13. Resultado por caso (consolidado)");
lineas.push("");
lineas.push("Un caso aprueba solo si pasan sus pruebas en todas las herramientas. Las verificaciones adicionales se informan aparte.");
lineas.push("");
lineas.push("| Caso | Herramientas | Estado | Tiempo | Observaciones |");
lineas.push("|---|---|---|---|---|");
const resumenCasos = {};
for (const caso of CASOS) {
  const filas = [];
  for (const h of herramientas) for (const p of h.pruebas) if (p.caso === caso) filas.push({ ...p, herramienta: h.nombre });
  const principales = filas.filter((p) => !p.adicional);
  const adicionales = filas.filter((p) => p.adicional);
  let estado = "No ejecutado";
  if (principales.length) {
    if (principales.some((p) => p.estado === "Error")) estado = "Error";
    else if (principales.some((p) => p.estado === "Falló")) estado = "Falló";
    else estado = "Pasó";
  }
  const obs = [];
  for (const p of principales.filter((x) => x.estado !== "Pasó")) obs.push(`${p.herramienta}: ${p.estado.toLowerCase()} en "${p.nombre}"`);
  for (const p of adicionales) obs.push(`Verificacion adicional (${p.herramienta}): ${p.estado.toLowerCase()}`);
  const herramientasCaso = [...new Set(filas.map((p) => p.herramienta))].join(", ") || "-";
  const tiempo = filas.reduce((a, p) => a + p.tiempoMs, 0);
  resumenCasos[caso] = estado;
  lineas.push(`| ${caso} | ${herramientasCaso} | ${estado} | ${segundos(tiempo)} | ${obs.join(". ") || "Sin observaciones"} |`);
}
const ejecutados = CASOS.filter((c) => resumenCasos[c] !== "No ejecutado");
const cuentaCasos = (e) => ejecutados.filter((c) => resumenCasos[c] === e).length;
lineas.push("");
lineas.push(`Resumen: de ${ejecutados.length} casos ejecutados, ${cuentaCasos("Pasó")} pasaron, ${cuentaCasos("Falló")} fallaron y ${cuentaCasos("Error")} tuvieron error.`);

fs.mkdirSync(carpetaResultados, { recursive: true });
const salida = path.join(carpetaResultados, "RESUMEN.md");
fs.writeFileSync(salida, lineas.join("\n") + "\n", "utf8");
console.log(lineas.join("\n"));
console.log(`\nRegistro guardado en ${salida}`);
