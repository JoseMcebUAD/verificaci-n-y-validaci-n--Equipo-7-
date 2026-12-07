"use strict";
// ESC-02 - OWASP Dependency-Check
// Backend: el proyecto usa Gradle (build.gradle.kts), no Maven. Se construye el artefacto real
//   (bootJar) y se analizan las bibliotecas que van dentro (BOOT-INF/lib), es decir, solo las
//   dependencias que de verdad se distribuyen con la aplicación.
// Frontend: se analiza package-lock.json.
// La clave de NVD se lee de NVD_API_KEY (opcional). Nunca se escribe en logs ni reportes.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const c = require("./comun");

// Misma versión que el plugin declarado en build.gradle.kts (org.owasp.dependencycheck 12.1.6).
// La imagen 13.0.0 (latest el 06/12/2026) falló sin clave de NVD con "Invalid API Key, length of 0",
// aunque la API de NVD sí responde sin clave (ver intento-dc-13.0.0-fallido.log).
const imagen = process.env.DC_IMAGE || "owasp/dependency-check:12.1.6";
const datos = path.resolve(process.env.DC_DATA_DIR || path.join(c.os.homedir(), ".cache", "dependency-check-data"));
const clave = process.env.NVD_API_KEY || "";
c.registrarSecreto(clave);

function extraerLibs(jar, destino) {
  fs.rmSync(destino, { recursive: true, force: true });
  fs.mkdirSync(destino, { recursive: true });
  const py = "import sys,zipfile,os\nz=zipfile.ZipFile(sys.argv[1])\nn=0\nfor i in z.infolist():\n  if i.filename.startswith('BOOT-INF/lib/') and i.filename.endswith('.jar'):\n    open(os.path.join(sys.argv[2],os.path.basename(i.filename)),'wb').write(z.read(i)); n+=1\nprint(n)\n";
  for (const exe of ["python3", "python"]) {
    const r = spawnSync(exe, ["-c", py, jar, destino], { encoding: "utf8" });
    if (r.status === 0) return Number((r.stdout || "0").trim());
  }
  const javaHome = process.env.JAVA_HOME;
  const jarTool = javaHome ? path.join(javaHome, "bin", process.platform === "win32" ? "jar.exe" : "jar") : "jar";
  const tmp = destino + "-tmp";
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  const r = spawnSync(jarTool, ["xf", jar, "BOOT-INF/lib/"], { cwd: tmp, encoding: "utf8" });
  if (r.status !== 0) throw new Error("No se pudieron extraer las bibliotecas del bootJar");
  const libDir = path.join(tmp, "BOOT-INF", "lib");
  const libs = fs.readdirSync(libDir).filter((f) => f.endsWith(".jar"));
  for (const f of libs) fs.copyFileSync(path.join(libDir, f), path.join(destino, f));
  fs.rmSync(tmp, { recursive: true, force: true });
  return libs.length;
}

function argsDocker(montajes, proyecto, objetivo, salida) {
  const args = ["run", "--rm", ...c.usuarioDocker(), "-e", "HOME=/tmp"];
  // Límite de memoria de la JVM (en el Codespace de 8 GB, sin límite el kernel mató el proceso con código 137)
  args.push("-e", `JAVA_OPTS=${process.env.DC_JAVA_OPTS || "-Xmx1536m"}`);
  for (const [host, cont, modo] of montajes) args.push("-v", `${host}:${cont}${modo ? ":" + modo : ""}`);
  args.push("-v", `${datos}:/usr/share/dependency-check/data`, "-v", `${salida}:/report`, imagen,
    "--project", proyecto,
    "--scan", objetivo,
    "--format", "HTML", "--format", "JSON", "--format", "SARIF",
    "--prettyPrint",
    "--out", "/report",
    // OSS Index exige credenciales de Sonatype; sin ellas el analizador falla, por eso se desactiva.
    "--disableOssIndex");
  // El analizador Central consulta search.maven.org por el SHA-1 de cada JAR; en el Codespace quedo sin respuesta
  // mas de 5 minutos en dos corridas. Se desactiva (DC_CENTRAL=1 lo reactiva); los JAR se identifican con el analizador de JAR.
  if (process.env.DC_CENTRAL !== "1") args.push("--disableCentral");
  if (clave) args.push("--nvdApiKey", clave);
  // Sin clave, NVD permite 5 peticiones cada 30 s; 6.5 s entre peticiones respeta ese límite
  else args.push("--nvdApiDelay", process.env.DC_NVD_DELAY || "6500");
  return args;
}

(async () => {
  const out = c.dirHerramienta("dependency-check");
  const log = path.join(out, "dependency-check.log");
  fs.mkdirSync(datos, { recursive: true });
  const meta = {
    escaneo: "ESC-02",
    herramienta: "OWASP Dependency-Check",
    imagen,
    commit: c.commitActual(),
    nvd_api_key: clave ? "sí (desde variable de entorno, valor no registrado)" : "no (descarga de NVD más lenta)",
    inicio: new Date().toISOString(),
    corridas: [],
  };
  if (!c.hayDocker()) {
    meta.estado = "BLOQUEADA";
    meta.motivo = "Docker no está disponible para ejecutar la imagen de Dependency-Check.";
    c.escribirJson(path.join(out, "ejecucion.json"), meta);
    console.error(meta.motivo);
    process.exit(1);
  }
  meta.version = (/\d+\.\d+\.\d+/.exec(c.salidaDe("docker", ["run", "--rm", imagen, "--version"])) || ["no registrada"])[0];

  // 1) Backend: construir el artefacto con Gradle y extraer sus bibliotecas
  const gradlew = path.join(c.backend, process.platform === "win32" ? "gradlew.bat" : "gradlew");
  const build = await c.ejecutar(gradlew, ["--no-daemon", "-q", ":bootJar", "-x", "test"], { cwd: c.backend, log });
  let libs = null;
  if (build.status === 0) {
    const libsDir = path.join(c.os.tmpdir(), "ledgerly-dc", "backend-libs");
    const jar = fs.readdirSync(path.join(c.backend, "build", "libs"))
      .filter((f) => f.endsWith(".jar") && !f.endsWith("-plain.jar"))
      .map((f) => path.join(c.backend, "build", "libs", f))[0];
    const n = extraerLibs(jar, libsDir);
    fs.writeFileSync(path.join(out, "backend-bibliotecas.txt"),
      fs.readdirSync(libsDir).sort().join("\n") + "\n", "utf8");
    libs = { dir: libsDir, jar: path.basename(jar), total: n };
  }
  const outBack = path.join(out, "backend");
  fs.mkdirSync(outBack, { recursive: true });
  if (libs) {
    const r = await c.ejecutar("docker",
      argsDocker([[libs.dir, "/src/backend", "ro"]], "Ledgerly backend (bootJar, runtime)", "/src/backend", outBack), { log });
    meta.corridas.push({ nombre: "backend", objetivo: `${c.relativo(c.backend)}/build/libs/${libs.jar} (BOOT-INF/lib, ${libs.total} bibliotecas)`, codigo: r.status, segundos: r.segundos, reporte: c.relativo(outBack) });
  } else {
    meta.corridas.push({ nombre: "backend", codigo: build.status, estado: "BLOQUEADA", motivo: "No se pudo construir el bootJar con Gradle (ver dependency-check.log)." });
  }

  // 2) Frontend: package-lock.json (se monta solo lectura; node_modules no se analiza)
  const outFront = path.join(out, "frontend");
  fs.mkdirSync(outFront, { recursive: true });
  const rf = await c.ejecutar("docker",
    argsDocker([[c.frontend, "/src/frontend", "ro"]], "Ledgerly frontend (package-lock.json)", "/src/frontend/package-lock.json", outFront), { log });
  meta.corridas.push({ nombre: "frontend", objetivo: `${c.relativo(c.frontend)}/package-lock.json`, codigo: rf.status, segundos: rf.segundos, reporte: c.relativo(outFront) });

  meta.fin = new Date().toISOString();
  meta.estado = meta.corridas.every((x) => x.codigo === 0) ? "EJECUTADA" : "EJECUTADA CON ERRORES";
  c.escribirJson(path.join(out, "ejecucion.json"), meta);
  process.exit(meta.corridas.every((x) => x.codigo === 0) ? 0 : 1);
})();
