# Pruebas automatizadas de Ledgerly

Bloque asignado a Daniela Villarino Budip: web con Playwright, Semgrep, Dependency-Check, Trivy, ZAP y Allure.

## Instalacion

Requisitos: Java 21, Node 20, Docker y las aplicaciones ejecutandose.

```bash
cd Front-ledgerly-main/Front-ledgerly-main
npm install
npx expo start --web
```

En otra terminal:

```bash
cd Ledgerly-back-main/Ledgerly-back-main
./gradlew bootRun
```

En Windows use `gradlew.bat`.

Instale las pruebas:

```bash
cd tests-automatizadas
copy .env.example .env
npm install
npx playwright install
npx playwright install msedge
```

En macOS o Linux use `cp .env.example .env`.
Defina `TEST_PASSWORD` sin colocar una contraseña real en el repositorio.

## Variables

- `API_URL`, valor sugerido `http://localhost:8080/api`
- `WEB_URL`, valor sugerido `http://localhost:8081`
- `TEST_PASSWORD`, requerida
- `NVD_API_KEY`, opcional
- `ANDROID_APK`
- `ANDROID_VERSION`
- `ALLURE_RESULTS_DIR`

## Ejecucion

```bash
npm run test:web
npm run sec:semgrep
npm run sec:depcheck
npm run sec:trivy
npm run sec:zap
npm run sec:all
npm run report
npm run clean
```

Casos incluidos: CPA-W01, CPA-W02, CPA-W03, CPA-W04, CPA-W05, CPA-W06, CPA-S01, CPA-S02, CPA-S03 y CPA-S04.

El reporte Allure se genera en `allure-report`.
Los resultados compartidos quedan en `allure-results`.
Los reportes de seguridad quedan en `resultados/persona4-seguridad/<AAAA-MM-DD>/<herramienta>/` (ver la sección de Persona 4).

## Orden recomendado

1. Restaurar `ledgerly_test`.
2. Iniciar el backend con el perfil de pruebas.
3. Iniciar Expo web.
4. Ejecutar JUnit y Jest.
5. Ejecutar `npm run test:api`.
6. Ejecutar `npm run test:web`.
7. Encender el emulador y ejecutar Appium.
8. Ejecutar `npm run sec:all`.
9. Ejecutar `npm run report`.

## Seguridad

Semgrep revisa Java y TypeScript con reglas Java, TypeScript, OWASP y secretos.
Dependency-Check revisa el backend Gradle y el cliente.
Trivy revisa vulnerabilidades, secretos y configuraciones.
ZAP ejecuta baseline web y API OpenAPI sin escaneo activo.

Dependency-Check usa CVSS y bases NVD. Trivy combina escaneo de dependencias, secretos y configuraciones.

## Ejecucion rapida del registro de resultados (Mockito, API y Jest)

Requisitos: JDK 21 y Node 20 o superior.

- Windows: `powershell -ExecutionPolicy Bypass -File .\ejecutar-pruebas.ps1`
- macOS o Linux: `bash ejecutar-pruebas.sh`

El script corre las pruebas de JUnit 5 y Mockito (CP-0005 a CP-0009), inicia el backend con `gradlew :bootRun`, corre las pruebas de API con Playwright (CP-0001 a CP-0009), corre Jest en el cliente (CP-0006) y genera `resultados/RESUMEN.md`.

Si no se define `DB_SOURCE_LEDGERLY`, el backend usa H2 en memoria en modo MySQL. Para usar `ledgerly_test` en MySQL 8.0.41 defina `DB_SOURCE_LEDGERLY`, `SPRING_DATASOURCE_USERNAME` y `SPRING_DATASOURCE_PASSWORD` antes de ejecutar. El script genera una `JWT_SECRET` y una `TEST_PASSWORD` aleatorias si no existen.

## Seguridad y Allure (Persona 4, ADA09)

### Escaneos ESC-01 a ESC-04 en un entorno aislado

Requisitos: Linux o Codespaces con Docker, JDK 21 y Node 20+. Todas las herramientas se ejecutan con su imagen
oficial de Docker y el repositorio se monta en solo lectura:

| Escaneo | Herramienta (imagen) | Script |
|---|---|---|
| ESC-01 | Semgrep (`semgrep/semgrep`) | `npm run sec:semgrep` |
| ESC-02 | OWASP Dependency-Check 12.1.6 (`owasp/dependency-check:12.1.6`) | `npm run sec:depcheck` |
| ESC-03 | Trivy 0.69.3 (`aquasec/trivy:0.69.3`) | `npm run sec:trivy` |
| ESC-04 | OWASP ZAP (`ghcr.io/zaproxy/zaproxy:stable`) | `npm run sec:zap` |

Para correr todo (incluida la verificación de INC-003, el arranque del backend y de la web de pruebas, el resumen y Allure):

```bash
bash tests-automatizadas/security/ejecutar-seguridad.sh todo
# o por fases: estaticos | depcheck | jwt | dinamicos | resumen | allure
```

- Los reportes originales quedan en `tests-automatizadas/resultados/persona4-seguridad/<AAAA-MM-DD>/<herramienta>/`
  y el resumen con la clasificación de cada hallazgo en `RESUMEN-SEGURIDAD.md` de esa carpeta.
- La revisión manual de hallazgos se registra en `security/clasificacion-hallazgos.json`
  ("Vulnerabilidad confirmada", "Falso positivo", "Riesgo aceptado" o "Corregido", con justificación y acción).
- `NVD_API_KEY` es opcional; si existe se toma de la variable de entorno y nunca se escribe en logs ni reportes.
- Dependency-Check corre con el analizador Central desactivado, porque search.maven.org no respondió desde el Codespace.
  Los JAR se identifican con el analizador de JAR. `DC_CENTRAL=1` lo reactiva.
- En Allure se adjuntan los reportes legibles de cada escaneo (HTML, Markdown, texto y logs). Los JSON y SARIF se citan por ruta;
  `ALLURE_ADJUNTAR_TODO=1` también los adjunta.
- ZAP solo acepta objetivos locales (`localhost`); para otro entorno de pruebas hay que declarar `ZAP_PERMITIR_REMOTO=1`.
  Nunca debe apuntar a producción.
- Trivy se fija en 0.69.3 a propósito: las versiones 0.69.4 a 0.69.6 publicadas en marzo de 2026 eran maliciosas.
- El backend exige `JWT_SECRET` (ver el README del backend). Los scripts generan una clave aleatoria en memoria.
- La web de Expo necesita `react-native-web`, que no está en `package.json`; para ESC-04 se instaló con
  `npm install --no-save react-native-web@~0.21.0` (sin modificar el proyecto). Persona 1 lo necesita para Playwright Web.

### Estructura común de resultados de Allure

Cada herramienta escribe solo en su carpeta dentro de `tests-automatizadas/allure-results/`:

| Carpeta | Herramienta | Cómo se generan los resultados |
|---|---|---|
| `junit5/` | JUnit 5 + Mockito | `./gradlew test`; el consolidador convierte los XML de `build/test-results/test` |
| `jest/` | Jest (allure-jest) | En el Front: `npm run test:allure` (usa `jest.allure.config.js`) |
| `playwright/` | Playwright API y Web (allure-playwright) | `npm run test:api` / `npm run test:web` |
| `appium/` | Appium/WebdriverIO | `@wdio/allure-reporter` con `outputDir: "../allure-results/appium"` (Persona 2) |
| `seguridad/` | ESC-01 a ESC-04 e INC-003 | Lo genera el consolidador a partir de `RESUMEN-SEGURIDAD.md` y adjunta los reportes originales |

Para WebdriverIO (Persona 2), en `wdio.conf.ts`:

```ts
reporters: ["spec", ["allure", { outputDir: "../allure-results/appium", disableWebdriverStepsReporting: true }]],
```

Para generar el reporte consolidado (etiqueta herramienta, caso CP-xxxx/ESC-xx, severidad y responsable):

```bash
cd tests-automatizadas
npm run report          # node allure/consolidar-allure.js
```

Resultado: `allure-report/awesome/index.html` (navegable) y `allure-report/archivo-unico/index.html`
(un solo archivo, se copia también a `resultados/persona4-seguridad/<fecha>/allure/`).

