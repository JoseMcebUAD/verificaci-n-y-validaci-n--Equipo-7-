"use strict";
// Resume ESC-01 a ESC-04 a partir de los reportes originales de cada herramienta y de la revisión
// manual registrada en security/clasificacion-hallazgos.json.
// Genera <carpeta de resultados>/RESUMEN-SEGURIDAD.md y resumen-seguridad.json (lo usa Allure).
// Clasificaciones válidas: "Vulnerabilidad confirmada", "Falso positivo", "Riesgo aceptado", "Corregido".
// Un hallazgo cuenta como justificado si es "Falso positivo", "Riesgo aceptado" o "Corregido".
const fs = require("node:fs");
const path = require("node:path");
const c = require("./comun");

const base = c.dirBase();
const clasif = c.leerJson(path.join(__dirname, "clasificacion-hallazgos.json")) || {};
const JUSTIFICADO = new Set(["Falso positivo", "Riesgo aceptado", "Corregido"]);

function buscarClasificacion(...claves) {
  for (const k of claves) if (k && clasif[k]) return { clave: k, ...clasif[k] };
  return null;
}
function estadoRevision(cl) {
  if (!cl) return "Sin revisar";
  return cl.clasificacion;
}
function justificado(cl) { return Boolean(cl && JUSTIFICADO.has(cl.clasificacion)); }
const celda = (t) => String(t ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").slice(0, 600);
const rel = (p) => path.relative(base, p).split(path.sep).join("/");
function existe(p) { return fs.existsSync(p) ? p : null; }
function meta(herr) { return c.leerJson(path.join(base, herr, "ejecucion.json")) || {}; }

// Paquetes npm que solo son de desarrollo (no van en la app distribuida)
function paquetesDev() {
  const lock = c.leerJson(path.join(c.frontend, "package-lock.json"));
  const dev = new Map();
  if (!lock || !lock.packages) return dev;
  for (const [ruta, info] of Object.entries(lock.packages)) {
    if (!ruta) continue;
    const nombre = ruta.split("node_modules/").pop();
    const k = `${nombre}@${info.version}`;
    const esDev = Boolean(info.dev || info.devOptional);
    dev.set(k, dev.has(k) ? dev.get(k) && esDev : esDev);
  }
  return dev;
}

// ---------- ESC-01 Semgrep ----------
function semgrep() {
  const m = meta("semgrep");
  const archivo = existe(path.join(base, "semgrep", "semgrep.json"));
  const jv = c.leerJson(path.join(base, "semgrep", "semgrep.json"));
  const ver = (jv && jv.version) || (/\d+\.\d+\.\d+/.exec(m.version || "") || [""])[0];
  const r = { id: "ESC-01", nombre: "Análisis estático con Semgrep", herramienta: `Semgrep ${ver}`.trim(), meta: m,
    criterio: "Cero hallazgos ERROR sin justificar; los WARNING se revisan uno por uno.",
    evidencias: ["semgrep/semgrep.json", "semgrep/semgrep.sarif", "semgrep/semgrep.txt", "semgrep/semgrep.log"].filter((f) => existe(path.join(base, f))) };
  if (!archivo) { r.estado = m.estado || "NO EJECUTADA"; return r; }
  const j = c.leerJson(archivo);
  const hall = (j.results || []).map((x) => {
    const regla = x.check_id;
    const ruta = x.path;
    const linea = x.start && x.start.line;
    const cl = buscarClasificacion(`semgrep|${regla}|${ruta}|${linea}`, `semgrep|${regla}|${ruta}`, `semgrep|${regla}`);
    return { regla, ruta, linea, severidad: (x.extra && x.extra.severity) || "INFO", mensaje: x.extra && x.extra.message, cwe: x.extra && x.extra.metadata && x.extra.metadata.cwe, cl };
  });
  r.estado = m.estado || "EJECUTADA";
  r.errores_herramienta = (j.errors || []).length;
  r.hallazgos = hall;
  r.conteos = { ERROR: 0, WARNING: 0, INFO: 0 };
  for (const h of hall) r.conteos[h.severidad] = (r.conteos[h.severidad] || 0) + 1;
  r.sin_justificar = hall.filter((h) => h.severidad === "ERROR" && !justificado(h.cl));
  r.sin_revisar = hall.filter((h) => h.severidad === "WARNING" && !h.cl);
  r.cumple = r.sin_justificar.length === 0;
  return r;
}

// ---------- ESC-02 Dependency-Check ----------
function puntaje(v) {
  const s = (v.cvssv4 && (v.cvssv4.baseScore || (v.cvssv4.cvssData && v.cvssv4.cvssData.baseScore)))
    || (v.cvssv3 && (v.cvssv3.baseScore || (v.cvssv3.cvssData && v.cvssv3.cvssData.baseScore)))
    || (v.cvssv2 && (v.cvssv2.score || (v.cvssv2.cvssData && v.cvssv2.cvssData.baseScore)));
  return typeof s === "number" ? s : (s ? Number(s) : null);
}
function depcheck() {
  const m = meta("dependency-check");
  const verDc = (/\d+\.\d+\.\d+/.exec(m.version || "") || [(m.imagen || "").split(":")[1] || ""])[0];
  const r = { id: "ESC-02", nombre: "Análisis de dependencias con OWASP Dependency-Check", herramienta: `OWASP Dependency-Check ${verDc}`.trim(), meta: m,
    criterio: "Ninguna vulnerabilidad con CVSS >= 7.0 sin justificar.", evidencias: [] };
  const dev = paquetesDev();
  const hall = [];
  let analizadas = 0;
  for (const parte of ["backend", "frontend"]) {
    const f = existe(path.join(base, "dependency-check", parte, "dependency-check-report.json"));
    for (const e of ["dependency-check-report.html", "dependency-check-report.json", "dependency-check-report.sarif"]) {
      if (existe(path.join(base, "dependency-check", parte, e))) r.evidencias.push(`dependency-check/${parte}/${e}`);
    }
    if (!f) continue;
    const j = c.leerJson(f);
    analizadas += (j.dependencies || []).length;
    for (const d of j.dependencies || []) {
      for (const v of d.vulnerabilities || []) {
        const pkg = ((d.packages || [])[0] || {}).id || d.fileName;
        const nombreVer = (pkg || "").replace(/^pkg:npm\//, "").replace(/%40/g, "@");
        const soloDev = parte === "frontend" ? dev.get(nombreVer.replace(/^([^@]+@[^@]+)@?.*/, "$1")) : false;
        const npm = (pkg || "").startsWith("pkg:npm/") ? decodeURIComponent(pkg.replace(/^pkg:npm\//, "")) : null;
        const mvn = (pkg || "").startsWith("pkg:maven/") ? pkg.replace(/^pkg:maven\//, "").replace(/\//, ":") : null;
        const cl = buscarClasificacion(`dc|${v.name}|${pkg}`, `dc|${v.name}|${d.fileName}`, `dc|${v.name}`,
          npm && `npm|${npm}`, npm && `npm|${npm.replace(/@[^@]+$/, "")}`,
          mvn && `maven|${mvn}`, mvn && `maven|${mvn.replace(/@[^@]+$/, "")}`, `cve|${v.name}`,
          // JAR sin coordenadas Maven (p. ej. spring-core) o bibliotecas JS dentro de un JAR: se clasifican por paquete o archivo
          `paquete|${pkg}`, `archivo|${d.fileName}`);
        hall.push({ parte, cve: v.name, severidad: (v.severity || "").toUpperCase(), cvss: puntaje(v), fuente: v.source, dependencia: d.fileName, paquete: pkg, solo_desarrollo: Boolean(soloDev), descripcion: (v.description || "").split("\n")[0], cl });
      }
    }
  }
  if (existe(path.join(base, "dependency-check", "dependency-check.log"))) r.evidencias.push("dependency-check/dependency-check.log");
  if (!hall.length && !r.evidencias.some((e) => e.endsWith(".json"))) { r.estado = m.estado || "NO EJECUTADA"; return r; }
  r.estado = m.estado || "EJECUTADA";
  r.dependencias_analizadas = analizadas;
  r.hallazgos = hall;
  r.conteos = {};
  for (const h of hall) r.conteos[h.severidad || "SIN SEVERIDAD"] = (r.conteos[h.severidad || "SIN SEVERIDAD"] || 0) + 1;
  r.altas = hall.filter((h) => (h.cvss || 0) >= 7);
  r.sin_justificar = r.altas.filter((h) => !justificado(h.cl));
  r.cumple = r.sin_justificar.length === 0;
  return r;
}

// ---------- ESC-03 Trivy ----------
function trivy() {
  const m = meta("trivy");
  const r = { id: "ESC-03", nombre: "Análisis del repositorio con Trivy", herramienta: `Trivy ${(m.version || "").replace(/^Version:\s*/i, "")}`.trim(), meta: m,
    criterio: "Cero secretos expuestos y cero vulnerabilidades CRITICAL sin justificar; los HIGH se revisan.",
    evidencias: ["trivy/trivy.json", "trivy/trivy-tabla.txt", "trivy/trivy-high-critical.txt", "trivy/trivy.log"].filter((f) => existe(path.join(base, f))) };
  const f = existe(path.join(base, "trivy", "trivy.json"));
  if (!f) { r.estado = m.estado || "NO EJECUTADA"; return r; }
  const j = c.leerJson(f);
  const vulns = [];
  const secretos = [];
  const misconf = [];
  for (const res of j.Results || []) {
    for (const v of res.Vulnerabilities || []) {
      const cl = buscarClasificacion(`trivy|${v.VulnerabilityID}|${v.PkgName}`, `trivy|${v.VulnerabilityID}`,
        `npm|${v.PkgName}@${v.InstalledVersion}`, `npm|${v.PkgName}`, `cve|${v.VulnerabilityID}`);
      vulns.push({ id: v.VulnerabilityID, paquete: v.PkgName, instalada: v.InstalledVersion, corregida: v.FixedVersion || "", severidad: v.Severity, objetivo: res.Target, titulo: v.Title || "", cl });
    }
    for (const s of res.Secrets || []) {
      const cl = buscarClasificacion(`trivy-secret|${s.RuleID}|${res.Target}`, `trivy-secret|${s.RuleID}`);
      // No se copia el valor del secreto: solo regla, archivo y línea
      secretos.push({ regla: s.RuleID, categoria: s.Category, severidad: s.Severity, titulo: s.Title, archivo: res.Target, linea: s.StartLine, cl });
    }
    for (const mc of res.Misconfigurations || []) {
      const cl = buscarClasificacion(`trivy-misconfig|${mc.ID}|${res.Target}`, `trivy-misconfig|${mc.ID}`);
      misconf.push({ id: mc.ID, titulo: mc.Title, severidad: mc.Severity, archivo: res.Target, resolucion: mc.Resolution, cl });
    }
  }
  r.estado = m.estado || "EJECUTADA";
  r.vulnerabilidades = vulns;
  r.secretos = secretos;
  r.configuraciones = misconf;
  r.conteos = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, UNKNOWN: 0 };
  for (const v of vulns) r.conteos[v.severidad] = (r.conteos[v.severidad] || 0) + 1;
  r.conteos.secretos = secretos.length;
  r.conteos.configuraciones = misconf.length;
  r.sin_justificar = [
    ...secretos.filter((s) => !justificado(s.cl)),
    ...vulns.filter((v) => v.severidad === "CRITICAL" && !justificado(v.cl)),
  ];
  r.cumple = r.sin_justificar.length === 0;
  return r;
}

// ---------- ESC-04 ZAP ----------
function zap() {
  const m = meta("zap");
  const r = { id: "ESC-04", nombre: "Análisis dinámico con OWASP ZAP", herramienta: m.version || "OWASP ZAP", meta: m,
    criterio: "Cero alertas de riesgo alto; las alertas medias se revisan una por una.",
    evidencias: ["zap/zap-web.html", "zap/zap-web.json", "zap/zap-web.md", "zap/zap-api.html", "zap/zap-api.json", "zap/zap-api.md", "zap/zap.log"].filter((f) => existe(path.join(base, f))) };
  const alertas = [];
  for (const [tipo, archivo] of [["web", "zap-web.json"], ["api", "zap-api.json"]]) {
    const f = existe(path.join(base, "zap", archivo));
    if (!f) continue;
    const j = c.leerJson(f) || {};
    for (const site of j.site || []) {
      for (const a of site.alerts || []) {
        const riesgo = Number(a.riskcode);
        const cl = buscarClasificacion(`zap|${a.pluginid}|${tipo}|${a.name || a.alert}`, `zap|${a.pluginid}|${tipo}`, `zap|${a.pluginid}`);
        const urls = [...new Set((a.instances || []).map((i) => `${i.method || ""} ${i.uri}`.trim()))];
        alertas.push({ tipo, sitio: site["@name"], plugin: a.pluginid, nombre: a.name || a.alert, riesgo, riesgo_texto: a.riskdesc, cwe: a.cweid, instancias: Number(a.count || urls.length), urls: urls.slice(0, 5), solucion: (a.solution || "").replace(/<[^>]+>/g, " ").trim(), cl });
      }
    }
  }
  if (!r.evidencias.some((e) => e.endsWith(".json"))) { r.estado = m.estado || "NO EJECUTADA"; return r; }
  r.estado = m.estado || "EJECUTADA";
  r.alertas = alertas;
  r.conteos = { Alto: 0, Medio: 0, Bajo: 0, Informativo: 0 };
  const nombres = ["Informativo", "Bajo", "Medio", "Alto"];
  for (const a of alertas) r.conteos[nombres[a.riesgo]] += 1;
  r.sin_justificar = alertas.filter((a) => a.riesgo === 3 && !justificado(a.cl));
  r.sin_revisar = alertas.filter((a) => a.riesgo === 2 && !a.cl);
  r.cumple = r.sin_justificar.length === 0 && !(m.corridas || []).some((x) => x.estado === "BLOQUEADA");
  return r;
}

function md(r) {
  const l = [];
  l.push(`## ${r.id} - ${r.nombre}`, "");
  l.push(`- Herramienta: ${r.herramienta}`);
  l.push(`- Estado de la ejecución: ${r.estado}`);
  if (r.meta && r.meta.inicio) l.push(`- Inicio / fin (UTC): ${r.meta.inicio} / ${r.meta.fin || "no registrado"}`);
  if (r.meta && r.meta.commit) l.push(`- Commit analizado: ${r.meta.commit}`);
  l.push(`- Criterio ADA09: ${r.criterio}`);
  if (r.cumple !== undefined) l.push(`- Resultado frente al criterio: **${r.cumple ? "CUMPLE" : "NO CUMPLE"}**${r.sin_justificar && r.sin_justificar.length ? ` (${r.sin_justificar.length} hallazgo(s) sin justificar)` : ""}`);
  if (r.conteos) l.push(`- Conteos: ${Object.entries(r.conteos).map(([k, v]) => `${k}=${v}`).join(", ")}`);
  if (r.evidencias && r.evidencias.length) l.push(`- Evidencias: ${r.evidencias.map((e) => "`" + e + "`").join(", ")}`);
  l.push("");
  if (r.id === "ESC-01" && r.hallazgos) {
    if (!r.hallazgos.length) l.push("Sin hallazgos.", "");
    else {
      l.push("| Severidad | Regla | Archivo:línea | Revisión | Justificación |", "|---|---|---|---|---|");
      for (const h of r.hallazgos.sort((a, b) => a.severidad.localeCompare(b.severidad))) l.push(`| ${h.severidad} | ${celda(h.regla)} | ${celda(h.ruta)}:${h.linea} | ${estadoRevision(h.cl)} | ${celda(h.cl && h.cl.justificacion)} |`);
      l.push("");
    }
  }
  if (r.id === "ESC-02" && r.hallazgos) {
    l.push(`Dependencias analizadas: ${r.dependencias_analizadas}. Vulnerabilidades encontradas: ${r.hallazgos.length}. Con CVSS >= 7.0: ${r.altas.length}.`, "");
    const grupos = new Map();
    for (const h of r.hallazgos) {
      const k = `${h.parte}|${h.paquete}`;
      if (!grupos.has(k)) grupos.set(k, { parte: h.parte, paquete: h.paquete, dev: h.solo_desarrollo, cvss: 0, ids: [], cl: h.cl });
      const g = grupos.get(k);
      g.cvss = Math.max(g.cvss, h.cvss || 0);
      g.ids.push(`${h.cve}${h.cvss ? ` (${h.cvss})` : ""}`);
      if (!h.cl || (g.cl && h.cl.clasificacion === "Vulnerabilidad confirmada")) g.cl = h.cl || g.cl;
    }
    const lista = [...grupos.values()].sort((a, b) => b.cvss - a.cvss);
    if (lista.length) {
      l.push("Tabla agrupada por dependencia (CVSS máximo y todas las vulnerabilidades de esa dependencia):", "");
      l.push("| CVSS máx. | Parte | Dependencia | Vulnerabilidades (CVSS) | Solo desarrollo | Revisión | Justificación | Acción |", "|---|---|---|---|---|---|---|---|");
      for (const g of lista) l.push(`| ${g.cvss || "—"} | ${g.parte} | ${celda(g.paquete)} | ${celda(g.ids.join(", "))} | ${g.parte === "frontend" ? (g.dev ? "sí" : "no") : "no aplica"} | ${estadoRevision(g.cl)} | ${celda(g.cl && g.cl.justificacion)} | ${celda(g.cl && g.cl.accion)} |`);
      l.push("");
    }
  }
  if (r.id === "ESC-03" && r.vulnerabilidades) {
    l.push(`Secretos: ${r.secretos.length}. Configuraciones inseguras: ${r.configuraciones.length}. Vulnerabilidades: ${r.vulnerabilidades.length}.`, "");
    if (r.secretos.length) {
      l.push("| Secreto (regla) | Archivo:línea | Severidad | Revisión | Justificación |", "|---|---|---|---|---|");
      for (const s of r.secretos) l.push(`| ${celda(s.regla)} | ${celda(s.archivo)}:${s.linea} | ${s.severidad} | ${estadoRevision(s.cl)} | ${celda(s.cl && s.cl.justificacion)} |`);
      l.push("");
    }
    const grupos = new Map();
    for (const v of r.vulnerabilidades) {
      const k = `${v.paquete}@${v.instalada}`;
      if (!grupos.has(k)) grupos.set(k, { k, sev: {}, criticas: [], altas: [], corregida: new Set(), cl: v.cl });
      const g = grupos.get(k);
      g.sev[v.severidad] = (g.sev[v.severidad] || 0) + 1;
      if (v.severidad === "CRITICAL") g.criticas.push(v.id);
      if (v.severidad === "HIGH") g.altas.push(v.id);
      if (v.corregida) g.corregida.add(v.corregida.split(",")[0].trim());
      if (!v.cl) g.cl = null;
    }
    const peso = (g) => (g.sev.CRITICAL || 0) * 1000 + (g.sev.HIGH || 0);
    const lista = [...grupos.values()].sort((a, b) => peso(b) - peso(a));
    if (lista.length) {
      l.push("Tabla agrupada por paquete (todas las severidades; se listan los CVE CRITICAL y HIGH):", "");
      l.push("| Paquete | C / H / M / L | CVE CRITICAL | CVE HIGH | Corregida en | Revisión | Justificación | Acción |", "|---|---|---|---|---|---|---|---|");
      for (const g of lista) l.push(`| ${celda(g.k)} | ${g.sev.CRITICAL || 0} / ${g.sev.HIGH || 0} / ${g.sev.MEDIUM || 0} / ${g.sev.LOW || 0} | ${celda(g.criticas.join(", ") || "—")} | ${celda(g.altas.join(", ") || "—")} | ${celda([...g.corregida].join("; "))} | ${estadoRevision(g.cl)} | ${celda(g.cl && g.cl.justificacion)} | ${celda(g.cl && g.cl.accion)} |`);
      l.push("");
    }
    if (r.configuraciones.length) {
      l.push("| Configuración | Severidad | Archivo | Revisión |", "|---|---|---|---|");
      for (const x of r.configuraciones) l.push(`| ${celda(x.id)} ${celda(x.titulo)} | ${x.severidad} | ${celda(x.archivo)} | ${estadoRevision(x.cl)} |`);
      l.push("");
    }
  }
  if (r.id === "ESC-04" && r.alertas) {
    for (const x of (r.meta.corridas || [])) l.push(`- Corrida ${x.nombre}: objetivo ${x.objetivo}; ${x.estado ? x.estado + " - " + x.motivo : `código ${x.codigo}, ${Math.round(x.segundos || 0)} s${x.autenticado !== undefined ? `, autenticado: ${x.autenticado ? "sí" : "no"}` : ""}`}`);
    l.push("");
    if (r.alertas.length) {
      l.push("| Riesgo | Alerta (plugin) | Objetivo | Instancias | Revisión | Justificación |", "|---|---|---|---|---|---|");
      for (const a of [...r.alertas].sort((x, y) => y.riesgo - x.riesgo)) l.push(`| ${celda(a.riesgo_texto)} | ${celda(a.nombre)} (${a.plugin}) | ${a.tipo} | ${a.instancias} | ${estadoRevision(a.cl)} | ${celda(a.cl && a.cl.justificacion)} |`);
      l.push("");
    }
  }
  return l.join("\n");
}

const escaneos = [semgrep(), depcheck(), trivy(), zap()];
const inc003 = existe(path.join(base, "inc-003", "verificacion.md"));
const salida = [
  "# Resumen de escaneos de seguridad - Persona 4 (ADA09)",
  "",
  `Generado: ${new Date().toLocaleString("es-MX", { timeZone: "America/Mexico_City" })} (hora del centro de México)`,
  `Carpeta de evidencias: \`${c.relativo(base)}\``,
  `Commit: ${c.commitActual()}`,
  "",
  "| Escaneo | Herramienta | Estado | Criterio |",
  "|---|---|---|---|",
  ...escaneos.map((r) => `| ${r.id} | ${r.herramienta} | ${r.estado} | ${r.cumple === undefined ? "Sin datos" : r.cumple ? "CUMPLE" : "NO CUMPLE"} |`),
  "",
  ...escaneos.map(md),
  "## INC-003 - Clave JWT",
  "",
  inc003 ? `Ver \`${rel(inc003)}\`.` : "No se ejecutó la verificación de INC-003.",
  "",
].join("\n");
fs.writeFileSync(path.join(base, "RESUMEN-SEGURIDAD.md"), c.ocultar(salida), "utf8");
c.escribirJson(path.join(base, "resumen-seguridad.json"), {
  generado: new Date().toISOString(),
  carpeta: c.relativo(base),
  commit: c.commitActual(),
  escaneos: escaneos.map((r) => ({
    id: r.id, nombre: r.nombre, herramienta: r.herramienta, estado: r.estado, criterio: r.criterio,
    cumple: r.cumple, conteos: r.conteos || null, sin_justificar: (r.sin_justificar || []).length,
    inicio: r.meta && r.meta.inicio, fin: r.meta && r.meta.fin, evidencias: r.evidencias,
  })),
});
console.log(salida.split("\n").slice(0, 14).join("\n"));
console.log(`\nResumen completo: ${c.relativo(path.join(base, "RESUMEN-SEGURIDAD.md"))}`);
