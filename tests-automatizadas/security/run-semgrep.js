"use strict";
// ESC-01 - Análisis estático con Semgrep sobre backend y frontend.
// Reglas indicadas en ADA09: p/java, p/typescript, p/owasp-top-ten y p/secrets.
// Salidas: semgrep.json, semgrep.sarif y semgrep.txt (legible).
const path = require("node:path");
const c = require("./comun");

const imagen = process.env.SEMGREP_IMAGE || "semgrep/semgrep:latest";
const reglas = ["p/java", "p/typescript", "p/owasp-top-ten", "p/secrets"];
// Carpetas generadas o de terceros que no forman parte del código del proyecto
const excluir = ["node_modules", "build", ".gradle", "dist", "web-build", ".expo", "allure-results",
  "allure-report", "allure-history", "playwright-report", "test-results", "resultados", "reports"];
const objetivos = ["Ledgerly-back-main", "Front-ledgerly-main", "tests-automatizadas"];

(async () => {
  const out = c.dirHerramienta("semgrep");
  const log = path.join(out, "semgrep.log");
  const meta = { escaneo: "ESC-01", herramienta: "Semgrep", imagen, reglas, excluir, objetivos, commit: c.commitActual(), inicio: new Date().toISOString() };
  if (!c.hayDocker()) {
    meta.estado = "BLOQUEADA";
    meta.motivo = "Docker no está disponible para ejecutar la imagen de Semgrep.";
    c.escribirJson(path.join(out, "ejecucion.json"), meta);
    console.error(meta.motivo);
    process.exit(1);
  }
  meta.version = (/\d+\.\d+\.\d+/.exec(c.salidaDe("docker", ["run", "--rm", imagen, "semgrep", "--version"])) || ["no registrada"])[0];
  const args = ["run", "--rm", ...c.usuarioDocker(), "-e", "HOME=/tmp",
    // Permite que Semgrep use git (ls-files) aunque el dueño del repositorio sea otro usuario
    "-e", "GIT_CONFIG_COUNT=1", "-e", "GIT_CONFIG_KEY_0=safe.directory", "-e", "GIT_CONFIG_VALUE_0=*",
    "-v", `${c.raiz}:/src:ro`, "-v", `${out}:/out`, "-w", "/src", imagen,
    "semgrep", "scan", "--metrics=off",
    ...reglas.flatMap((r) => ["--config", r]),
    ...excluir.flatMap((e) => ["--exclude", e]),
    "--json-output=/out/semgrep.json", "--sarif-output=/out/semgrep.sarif", "--text-output=/out/semgrep.txt",
    "--timeout", "60",
    ...objetivos];
  const r = await c.ejecutar("docker", args, { log });
  meta.codigo = r.status;
  meta.segundos = r.segundos;
  meta.fin = new Date().toISOString();
  meta.estado = r.status === 0 || r.status === 1 ? "EJECUTADA" : "EJECUTADA CON ERRORES";
  c.escribirJson(path.join(out, "ejecucion.json"), meta);
  process.exit(r.status === 0 || r.status === 1 ? 0 : r.status);
})();
