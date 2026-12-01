const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execSync } = require("node:child_process");

function version(command) {
  try { return execSync(command, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().split(/\r?\n/)[0]; }
  catch { return "no disponible"; }
}

let commit = "no disponible";
try { commit = execSync("git describe --tags --always", { cwd: path.resolve(__dirname, "../.."), encoding: "utf8" }).trim(); } catch {}

const dir = path.resolve(__dirname, "../allure-results");
fs.mkdirSync(dir, { recursive: true });
const lines = [
  `Sistema operativo=${os.type()} ${os.release()}`,
  `JDK=${version("java -version 2>&1")}`,
  `Node=${version("node --version")}`,
  `Playwright=${version("npx playwright --version")}`,
  `Appium=${version("appium --version")}`,
  `Android=${process.env.ANDROID_VERSION || "API 29 Android 10"}`,
  `API_URL=${process.env.API_URL || "http://localhost:8080/api"}`,
  `WEB_URL=${process.env.WEB_URL || "http://localhost:8081"}`,
  `Codigo probado=${commit}`,
];
fs.writeFileSync(path.join(dir, "environment.properties"), lines.join(os.EOL) + os.EOL, "utf8");
