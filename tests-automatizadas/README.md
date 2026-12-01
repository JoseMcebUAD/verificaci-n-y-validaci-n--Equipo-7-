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
Los reportes de seguridad quedan en `security/reports`.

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
