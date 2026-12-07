"use strict";
// ESC-03 - Trivy (modo fs) sobre el repositorio: vulnerabilidades, secretos y configuraciones.
// Se guarda el JSON completo (todas las severidades) y tablas legibles.
// Versión fijada a 0.69.3: en marzo de 2026 se publicaron versiones maliciosas de Trivy
// (0.69.4 y las imágenes 0.69.5/0.69.6, CVE-2026-33634); 0.69.3 es la última versión limpia
// confirmada por Aqua Security. El repositorio se monta en solo lectura y sin credenciales.
const fs = require("node:fs");
const path = require("node:path");
const c = require("./comun");

const imagen = process.env.TRIVY_IMAGE || "aquasec/trivy:0.69.3";
const cache = path.resolve(process.env.TRIVY_CACHE_DIR || path.join(c.os.homedir(), ".cache", "trivy-ledgerly"));
const omitir = ["**/node_modules", "**/build", "**/.gradle", "**/.expo", "**/dist", "**/resultados",
  "**/allure-results", "**/allure-report", "**/allure-history", "**/playwright-report", "**/test-results",
  "tests-automatizadas/security/reports"];

function trivy(args) {
  return ["run", "--rm", ...c.usuarioDocker(), "-e", "HOME=/tmp",
    "-v", `${c.raiz}:/repo:ro`, "-v", `${cache}:/cache`, "-v", `${c.dirHerramienta("trivy")}:/out`,
    imagen, ...args];
}

(async () => {
  const out = c.dirHerramienta("trivy");
  const log = path.join(out, "trivy.log");
  fs.mkdirSync(cache, { recursive: true });
  const meta = { escaneo: "ESC-03", herramienta: "Trivy", imagen, scanners: ["vuln", "secret", "misconfig"], omitir, commit: c.commitActual(), inicio: new Date().toISOString() };
  if (!c.hayDocker()) {
    meta.estado = "BLOQUEADA";
    meta.motivo = "Docker no está disponible para ejecutar la imagen de Trivy.";
    c.escribirJson(path.join(out, "ejecucion.json"), meta);
    console.error(meta.motivo);
    process.exit(1);
  }
  meta.version = c.salidaDe("docker", ["run", "--rm", imagen, "--version"]).split(/\r?\n/).find((l) => /^Version/i.test(l)) || "no registrada";
  const r = await c.ejecutar("docker", trivy(["fs", "--cache-dir", "/cache",
    "--scanners", "vuln,secret,misconfig",
    ...omitir.flatMap((d) => ["--skip-dirs", d]),
    "--format", "json", "--output", "/out/trivy.json", "/repo"]), { log });
  if (r.status === 0) {
    await c.ejecutar("docker", trivy(["convert", "--scanners", "vuln,secret,misconfig", "--format", "table", "--output", "/out/trivy-tabla.txt", "/out/trivy.json"]), { log });
    await c.ejecutar("docker", trivy(["convert", "--scanners", "vuln,secret,misconfig", "--format", "table", "--severity", "HIGH,CRITICAL", "--output", "/out/trivy-high-critical.txt", "/out/trivy.json"]), { log });
  }
  meta.codigo = r.status;
  meta.segundos = r.segundos;
  meta.fin = new Date().toISOString();
  meta.estado = r.status === 0 ? "EJECUTADA" : "EJECUTADA CON ERRORES";
  c.escribirJson(path.join(out, "ejecucion.json"), meta);
  process.exit(r.status || 0);
})();
