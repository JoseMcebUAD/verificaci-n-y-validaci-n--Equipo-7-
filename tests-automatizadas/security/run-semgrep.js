const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const reports = path.join(__dirname, "reports");
fs.mkdirSync(reports, { recursive: true });
const args = [
  "--metrics=off",
  "--config=p/java",
  "--config=p/typescript",
  "--config=p/owasp-top-ten",
  "--config=p/secrets",
  "--exclude=node_modules",
  "--exclude=target",
  "--exclude=build",
  "--json",
  "--output", path.join(reports, "semgrep.json"),
  root,
];
const result = spawnSync("semgrep", args, { stdio: "inherit", shell: process.platform === "win32" });
if (result.error) {
  console.error("Semgrep no esta instalado o no esta disponible en PATH.");
  process.exit(1);
}
process.exit(result.status || 0);
