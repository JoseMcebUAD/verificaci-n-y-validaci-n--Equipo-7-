const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const reports = path.join(__dirname, "reports");
fs.mkdirSync(reports, { recursive: true });
const args = ["fs", "--scanners", "vuln,secret,misconfig", "--severity", "HIGH,CRITICAL", "--format", "json", "--output", path.join(reports, "trivy.json"), root];
const result = spawnSync("trivy", args, { stdio: "inherit", shell: process.platform === "win32" });
if (result.error) {
  console.error("Trivy no esta instalado o no esta disponible en PATH.");
  process.exit(1);
}
process.exit(result.status || 0);
