"use strict";
// Utilidades compartidas por los escaneos de seguridad (ESC-01 a ESC-04).
// Cada herramienta guarda sus reportes originales en:
//   tests-automatizadas/resultados/persona4-seguridad/<AAAA-MM-DD>/<herramienta>/
// Se puede cambiar con SEC_REPORTS_DIR (carpeta base) o SEC_FECHA (subcarpeta).
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const raiz = path.resolve(__dirname, "../..");
const pruebas = path.resolve(__dirname, "..");
const backend = path.join(raiz, "Ledgerly-back-main", "Ledgerly-back-main");
const frontend = path.join(raiz, "Front-ledgerly-main", "Front-ledgerly-main");
const esLinux = process.platform === "linux";

function fechaLocal() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Mexico_City" }).format(new Date());
}

function dirBase() {
  if (process.env.SEC_REPORTS_DIR) return path.resolve(process.env.SEC_REPORTS_DIR);
  return path.join(pruebas, "resultados", "persona4-seguridad", process.env.SEC_FECHA || fechaLocal());
}

function dirHerramienta(nombre) {
  const d = path.join(dirBase(), nombre);
  fs.mkdirSync(d, { recursive: true });
  return d;
}

// Valores que nunca deben aparecer en consola, logs ni reportes (claves, tokens).
const secretos = [];
function registrarSecreto(valor) {
  if (valor && String(valor).length >= 6) secretos.push(String(valor));
}
function ocultar(texto) {
  let t = String(texto);
  for (const s of secretos) t = t.split(s).join("***");
  return t;
}

// Ejecuta un comando mostrando la salida en vivo y guardándola (sin secretos) en un log.
function ejecutar(cmd, args, { log, cwd, env } = {}) {
  return new Promise((resolve) => {
    const salida = log ? fs.createWriteStream(log, { flags: "a" }) : null;
    const escribir = (b) => {
      const t = ocultar(b.toString());
      process.stdout.write(t);
      if (salida) salida.write(t);
    };
    const visible = args.map((a) => (/\s/.test(a) ? JSON.stringify(a) : a)).join(" ");
    escribir(`\n[${new Date().toISOString()}] $ ${cmd} ${visible}\n`);
    const inicio = Date.now();
    const p = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, shell: false });
    p.stdout.on("data", escribir);
    p.stderr.on("data", escribir);
    p.on("error", (e) => {
      escribir(`ERROR: no se pudo ejecutar ${cmd}: ${e.message}\n`);
      const fin = () => resolve({ status: 127, error: e, segundos: (Date.now() - inicio) / 1000 });
      if (salida) salida.end(fin); else fin();
    });
    p.on("close", (code) => {
      escribir(`[${new Date().toISOString()}] código de salida: ${code}\n`);
      const fin = () => resolve({ status: code, segundos: (Date.now() - inicio) / 1000 });
      if (salida) salida.end(fin); else fin();
    });
  });
}

function salidaDe(cmd, args, opciones = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opciones });
  return ocultar(((r.stdout || "") + (r.stderr || "")).trim());
}

function hayDocker() {
  return spawnSync("docker", ["version", "--format", "{{.Server.Version}}"], { encoding: "utf8" }).status === 0;
}

// En Linux los contenedores escriben con el mismo usuario que ejecuta el script.
function usuarioDocker() {
  if (!esLinux || typeof process.getuid !== "function") return [];
  return ["--user", `${process.getuid()}:${process.getgid()}`];
}

// En Linux se usa la red del host; en Windows/macOS, host.docker.internal.
function redDocker() {
  return esLinux ? ["--network=host"] : [];
}
function urlParaDocker(url) {
  return esLinux ? url : url.replace(/localhost|127\.0\.0\.1/, "host.docker.internal");
}

function escribirJson(archivo, objeto) {
  fs.writeFileSync(archivo, JSON.stringify(objeto, null, 2) + "\n", "utf8");
}

function leerJson(archivo) {
  try { return JSON.parse(fs.readFileSync(archivo, "utf8")); } catch { return null; }
}

function commitActual() {
  const r = spawnSync("git", ["rev-parse", "--short", "HEAD"], { cwd: raiz, encoding: "utf8" });
  const d = spawnSync("git", ["status", "--porcelain"], { cwd: raiz, encoding: "utf8" });
  const base = (r.stdout || "").trim() || "no registrado";
  return (d.stdout || "").trim() ? `${base} (con cambios locales sin commit)` : base;
}

function relativo(p) {
  return path.relative(raiz, p).split(path.sep).join("/");
}

module.exports = {
  raiz, pruebas, backend, frontend, os,
  fechaLocal, dirBase, dirHerramienta,
  registrarSecreto, ocultar, ejecutar, salidaDe, hayDocker,
  usuarioDocker, redDocker, urlParaDocker, escribirJson, leerJson, commitActual, relativo,
};
