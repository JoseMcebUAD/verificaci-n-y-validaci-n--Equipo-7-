const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const reports = path.join(__dirname, "reports");
fs.mkdirSync(reports, { recursive: true });
const webUrl = process.env.WEB_URL || "http://localhost:8081";
const apiUrl = process.env.API_URL || "http://localhost:8080/api";
const image = "ghcr.io/zaproxy/zaproxy:stable";
const dockerArgs = [
  "run", "--rm",
  "-v", `${reports}:/zap/wrk`,
];
if (process.platform === "win32" || process.platform === "darwin") {
  const hostUrl = (url) => url.replace("localhost", "host.docker.internal");
  dockerArgs.push(
    "ghcr.io/zaproxy/zaproxy:stable", "zap-baseline.py", "-t", hostUrl(webUrl),
    "-r", "zap-web.html", "-J", "zap-web.json",
  );
} else {
  dockerArgs.push("--network=host", image, "zap-baseline.py", "-t", webUrl,
    "-r", "zap-web.html", "-J", "zap-web.json");
}
const web = spawnSync("docker", dockerArgs, { stdio: "inherit", shell: false });
const openapi = apiUrl.replace(/\/$/, "") + "/v3/api-docs";
const apiDockerArgs = [
  "run", "--rm", "-v", `${reports}:/zap/wrk`,
];
if (process.platform === "win32" || process.platform === "darwin") {
  apiDockerArgs.push(image, "zap-api-scan.py", "-t", openapi.replace("localhost", "host.docker.internal"),
    "-f", "openapi", "-r", "zap-api.html", "-J", "zap-api.json");
} else {
  apiDockerArgs.push("--network=host", image, "zap-api-scan.py", "-t", openapi,
    "-f", "openapi", "-r", "zap-api.html", "-J", "zap-api.json");
}
const api = spawnSync("docker", apiDockerArgs, { stdio: "inherit", shell: false });
if (web.error || api.error) {
  console.error("Docker o ZAP no esta disponible.");
  process.exit(1);
}
process.exit(web.status || api.status || 0);
