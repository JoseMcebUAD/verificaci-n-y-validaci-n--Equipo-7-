const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const reports = path.join(__dirname, "reports");
fs.mkdirSync(reports, { recursive: true });
const backend = path.join(root, "Ledgerly-back-main", "Ledgerly-back-main");
const gradlew = path.join(backend, process.platform === "win32" ? "gradlew.bat" : "gradlew");
const key = process.env.NVD_API_KEY;
const args = ["dependencyCheckAnalyze", "-PdependencyCheckFormat=ALL"];
if (key) args.push(`-PnvdApiKey=${key}`);
const backendResult = spawnSync(gradlew, args, { cwd: backend, stdio: "inherit", shell: process.platform === "win32" });
const frontend = path.join(root, "Front-ledgerly-main", "Front-ledgerly-main");
const frontendResult = spawnSync("dependency-check", [
  "--scan", frontend,
  "--format", "HTML",
  "--format", "JSON",
  "--out", reports,
  "--failOnCVSS", "7",
  ...(key ? ["--nvdApiKey", key] : []),
], { stdio: "inherit", shell: process.platform === "win32" });
if (backendResult.error || frontendResult.error) {
  console.error("OWASP Dependency-Check no esta configurado o no esta disponible.");
  process.exit(1);
}
process.exit((backendResult.status || 0) || (frontendResult.status || 0));
