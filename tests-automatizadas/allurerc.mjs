// Configuración de Allure 3 para el reporte consolidado de ADA09.
// La generan allure/consolidar-allure.js y `npm run report`.
import { defineConfig } from "allure";

const opciones = {
  reportName: "Ledgerly · ADA09 · Reporte consolidado de pruebas",
  reportLanguage: "es",
  groupBy: ["parentSuite", "suite", "subSuite"],
};

export default defineConfig({
  name: "Ledgerly · ADA09 · Reporte consolidado de pruebas",
  output: "./allure-report",
  // Historial local para las tendencias entre ejecuciones (no se versiona)
  historyPath: "./allure-history/history.jsonl",
  plugins: {
    // Reporte navegable: allure-report/awesome/index.html
    awesome: { options: opciones },
    // Mismo reporte en un solo archivo HTML, fácil de compartir: allure-report/archivo-unico/index.html
    "archivo-unico": { import: "@allurereport/plugin-awesome", options: { ...opciones, singleFile: true } },
  },
});
