# Informe de trabajo - Persona4

## 1. Responsable y alcance
- Persona: Persona 4 - Jorge Várguez Suárez (Equipo 7). La ejecución técnica se hizo con apoyo de Claude (Anthropic) en el Codespace del equipo.
- Actividades asignadas:
  - Escaneos de seguridad ESC-01 (Semgrep), ESC-02 (OWASP Dependency-Check), ESC-03 (Trivy) y ESC-04 (OWASP ZAP).
  - Revisión de la configuración JWT (INC-003).
  - Consolidación de los resultados en Allure.
- Fecha: 6 de diciembre de 2026. Ejecución entre las 18:36 y las 21:48 (hora del centro de México). Las evidencias registran la hora en UTC (6 horas más).
- Rama y commit probado:
  - Rama `persona4-seguridad`, creada desde `main` en el commit `b074f49`.
  - Código probado: `b074f49` más los cambios de esta rama. Esos cambios son la corrección de INC-003 en `application.properties` y los adaptadores de reporte. No se modificó lógica de negocio.
  - Cada evidencia guarda en su `ejecucion.json` el commit exacto con el que se generó: Semgrep `b074f49`, Trivy `82fbde9`, ZAP `5b86387` y Dependency-Check `dadab9c`, todos con los cambios locales de la rama. El commit final es el último de la rama `persona4-seguridad`.

## 2. Entorno utilizado
- Sistema operativo: GitHub Codespaces "solid lamp", Linux 6.8.0-1070-azure x86_64, 2 vCPU y 7.8 GB de RAM.
- Versiones de herramientas:
  - Base: Docker 29.9.2, Node v24.22.2, OpenJDK 21.0.13 y Gradle 8.14.3 (wrapper del proyecto).
  - Semgrep 1.187.0 (imagen `semgrep/semgrep:latest`) con las reglas `p/java`, `p/typescript`, `p/owasp-top-ten` y `p/secrets`.
  - OWASP Dependency-Check 12.1.6 (imagen `owasp/dependency-check:12.1.6`), la misma versión del plugin declarado en `build.gradle.kts`.
    - Corrió sin clave de NVD (`NVD_API_KEY` no definida; pausa de 6.5 s entre peticiones) y con `-Xmx1536m`.
    - OSS Index desactivado porque exige credenciales de Sonatype.
    - Analizador Central desactivado porque search.maven.org no respondió desde el Codespace (ver sección 9).
  - Trivy 0.69.3 (imagen `aquasec/trivy:0.69.3`), fijada a propósito. Aqua Security confirmó que 0.69.4 y las imágenes 0.69.5 y 0.69.6 de marzo de 2026 eran maliciosas (CVE-2026-33634); 0.69.3 es la última versión limpia confirmada.
  - OWASP ZAP 2.17.1 (imagen `ghcr.io/zaproxy/zaproxy:stable`, digest `sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c`).
  - Allure Report 3.22.1, allure-playwright 3.15.0, allure-jest 3.16.0, Playwright 1.65.1, y Jest 29.7.0 con jest-expo 54.0.18.
- Backend/frontend y base de datos:
  - Backend Spring Boot 3.5.7 en `http://localhost:8080/api`, iniciado con `./gradlew :bootRun`. Usó una `JWT_SECRET` aleatoria de 384 bits generada en memoria.
  - Base de datos MySQL 8.0.41 en Docker: contenedor `ledgerly-mysql`, base `ledgerly_test`, datos no productivos. El usuario de la aplicación recibió una contraseña aleatoria en cada corrida, solo en memoria.
  - Web: Expo Web (SDK 54) en `http://localhost:8081` con `EXPO_PUBLIC_API_URL=http://localhost:8080/api`. Para que arrancara hubo que instalar `react-native-web@0.21.4` con `--no-save`, porque falta en `package.json` (ver sección 6).
  - Documento OpenAPI real del backend (springdoc): `http://localhost:8080/api/v3/api-docs`.
  - Todo corrió dentro del Codespace. ZAP solo apuntó a `localhost`: el script rechaza objetivos remotos.
- Emulador/navegador: no aplica a esta persona. ZAP usó su navegador interno para el spider AJAX.

## 3. Archivos creados o modificados
| Archivo | Acción | Descripción |
|---|---|---|
| `Ledgerly-back-main/Ledgerly-back-main/src/main/resources/application.properties` | Modificado | INC-003: `jwt.secret=${JWT_SECRET}` sin valor por defecto. Antes traía una clave versionada de unos 120 bits. |
| `Ledgerly-back-main/Ledgerly-back-main/README.md` | Modificado | Cómo definir `JWT_SECRET` en Linux, macOS y Windows, y aviso de que el valor anterior quedó en el historial. |
| `tests-automatizadas/security/comun.js` | Creado | Utilidades comunes: carpeta de evidencias por fecha y herramienta, ejecución con log y ocultamiento de secretos. |
| `tests-automatizadas/security/run-semgrep.js` | Reescrito | Semgrep en Docker con las 4 reglas de ADA09; salida JSON, SARIF y texto; excluye carpetas generadas. |
| `tests-automatizadas/security/run-dependency-check.js` | Reescrito | El script anterior llamaba `gradlew dependencyCheckAnalyze` con `-PnvdApiKey` y `-PdependencyCheckFormat`, pero `build.gradle.kts` no tiene un bloque `dependencyCheck` que los lea, así que se ignoraban. Ahora construye el `bootJar` y analiza las 93 bibliotecas que van dentro (lo que realmente se distribuye) y el `package-lock.json` del frontend, con salida HTML, JSON y SARIF. Desactiva el analizador Central (`DC_CENTRAL=1` lo reactiva). |
| `tests-automatizadas/security/run-trivy.js` | Reescrito | Versión fijada 0.69.3, escáneres `vuln,secret,misconfig`, JSON con todas las severidades y tablas legibles. Antes solo guardaba HIGH y CRITICAL. |
| `tests-automatizadas/security/run-zap.js` | Reescrito | Valida que los objetivos sean locales y espera a que respondan. Corre el baseline con spider AJAX y el API scan autenticado con un usuario de prueba; el token se pasa por variable de entorno y no se registra. `ZAP_SOLO=web` o `ZAP_SOLO=api` repite una sola corrida. |
| `tests-automatizadas/security/ejecutar-seguridad.sh` | Creado | Orquesta las fases `estaticos`, `depcheck`, `jwt`, `dinamicos`, `resumen` y `allure` en un entorno aislado (MySQL en Docker, backend y web locales). |
| `tests-automatizadas/security/resumen-seguridad.js` | Creado | Genera `RESUMEN-SEGURIDAD.md` y `resumen-seguridad.json` con conteos, el criterio de ADA09 y la clasificación de cada hallazgo, por CVE, paquete, JAR, regla o alerta. |
| `tests-automatizadas/security/clasificacion-hallazgos.json` | Creado | Revisión manual con 77 entradas. Cada una tiene clasificación, justificación y acción por hallazgo, regla, paquete o alerta. |
| `tests-automatizadas/allure/consolidar-allure.js` | Creado | Consolida JUnit 5, Jest, Playwright (API y Web), Appium y los escaneos. Agrega etiquetas de herramienta, caso, severidad y responsable, y genera el reporte. Adjunta los reportes legibles; los JSON y SARIF se citan por ruta. |
| `tests-automatizadas/allurerc.mjs` | Creado | Configuración de Allure 3: reporte en español, agrupado por herramienta, con historial local y una versión de un solo archivo. |
| `tests-automatizadas/web-api/playwright.config.ts` | Modificado | allure-playwright escribe en `allure-results/playwright` (estructura común). |
| `tests-automatizadas/package.json` | Modificado | Nuevos scripts `sec:resumen` y `sec:entorno-aislado`; `sec:all` termina con el resumen; `report` usa el consolidador. |
| `tests-automatizadas/ejecutar-pruebas.sh` y `.ps1` | Modificados | Jest publica en Allure y al final se genera el reporte consolidado. |
| `tests-automatizadas/.gitignore` | Modificado | Ignora `allure-history/`. |
| `tests-automatizadas/README.md` | Modificado | Sección de seguridad y estructura común de Allure para todo el equipo, incluido el reporter de WebdriverIO para Appium. |
| `Front-ledgerly-main/Front-ledgerly-main/jest-allure-environment.js` y `jest.allure.config.js` | Creados | Adaptador allure-jest sobre el entorno de jest-expo; `npm test` no cambia. |
| `Front-ledgerly-main/Front-ledgerly-main/package.json` y `package-lock.json` | Modificados | `allure-jest@3.16.0` como devDependency y script `test:allure`. |
| `tests-automatizadas/resultados/persona4-seguridad/2026-12-06/` | Creado | Evidencias originales de cada herramienta, resumen y reporte Allure de un solo archivo (ver sección 11). |
| `tests-automatizadas/Persona4.md` | Creado | Este informe. |

## 4. Pruebas ejecutadas
| ID | Herramienta | Resultado | Duración | Evidencia |
|---|---|---|---|---|
| ESC-01 | Semgrep 1.187.0 | PASÓ: 0 ERROR; 4 WARNING revisados (riesgo aceptado) | 1 min 43 s | `resultados/persona4-seguridad/2026-12-06/semgrep/` |
| ESC-02 | OWASP Dependency-Check 12.1.6 | FALLÓ: 46 vulnerabilidades con CVSS ≥ 7.0 confirmadas en Spring Framework, Tomcat y Jackson del backend | 1 min 31 s (más unos 25 min de descarga inicial de NVD en un intento anterior) | `resultados/persona4-seguridad/2026-12-06/dependency-check/` |
| ESC-03 | Trivy 0.69.3 | PASÓ: 0 secretos, 0 configuraciones inseguras; 3 CRITICAL y 102 HIGH revisados | 16 s | `resultados/persona4-seguridad/2026-12-06/trivy/` |
| ESC-04 | OWASP ZAP 2.17.1 | PASÓ: 0 alertas altas; 3 medias revisadas | 7 min 5 s (web) + 2 min 48 s (API autenticada) | `resultados/persona4-seguridad/2026-12-06/zap/` |
| INC-003 | Arranque del backend (Gradle/Spring) | PASÓ: los 3 escenarios dieron el resultado esperado | ~3 min | `resultados/persona4-seguridad/2026-12-06/inc-003/` |
| Allure | Allure Report 3.22.1 | PASÓ: el reporte consolida 867 resultados y muestra los 5 fallos reales | ~2 min (pruebas) + 5 s (generación) | `resultados/persona4-seguridad/2026-12-06/allure/` |

## 5. Detalle de cada prueba

### ESC-01 - Análisis estático con Semgrep
- Objetivo: encontrar código inseguro y secretos en el backend, el frontend y las pruebas con las reglas `p/java`, `p/typescript`, `p/owasp-top-ten` y `p/secrets`.
- Preparación/datos:
  - Imagen `semgrep/semgrep:latest` (1.187.0), con el repositorio montado en solo lectura.
  - Objetivos: `Ledgerly-back-main`, `Front-ledgerly-main` y `tests-automatizadas`. Se excluyen `node_modules`, `build`, `.gradle`, `dist`, `web-build`, `.expo`, los reportes y los resultados.
- Pasos automatizados:
  1. `ejecutar-seguridad.sh estaticos` llama a `run-semgrep.js`.
  2. Semgrep guarda JSON, SARIF y texto.
  3. `resumen-seguridad.js` aplica la clasificación.
- Resultado esperado: cero hallazgos ERROR sin justificar; los WARNING revisados uno por uno.
- Resultado obtenido:
  - Se corrieron 210 reglas sobre 513 archivos: 0 ERROR, 4 WARNING y 0 INFO.
  - Los 4 WARNING son de la regla `github-actions-mutable-action-tag`, en las líneas 14, 18, 23 y 29 de `Ledgerly-back-main/Ledgerly-back-main/.github/workflows/build.yml` (acciones oficiales con etiqueta `@v4`). Se clasificaron como riesgo aceptado: ese workflow quedó en una subcarpeta y GitHub solo ejecuta los de `.github/workflows` en la raíz, así que no corre.
  - Semgrep avisó que solo pudo analizar en parte dos scripts de shell (`gradlew` y `ejecutar-pruebas.sh`); son avisos de sintaxis, no hallazgos.
  - La línea base sobre `b074f49`, antes de los cambios, dio el mismo resultado.
- Estado: PASÓ
- Evidencia: `semgrep/semgrep.json`, `semgrep/semgrep.sarif`, `semgrep/semgrep.txt`, `semgrep/semgrep.log` y `linea-base-b074f49/semgrep/`.

### ESC-02 - Análisis de dependencias con OWASP Dependency-Check
- Objetivo: detectar CVE en las dependencias que realmente se distribuyen: las bibliotecas del backend dentro del bootJar y las del frontend según `package-lock.json`.
- Preparación/datos:
  - El repositorio usa Gradle (`build.gradle.kts`), no `pom.xml`. Por eso se construyó el `bootJar` (`gradlew :bootJar -x test`) y se analizaron sus 93 bibliotecas de `BOOT-INF/lib`. La lista queda en `dependency-check/backend-bibliotecas.txt`.
  - En el frontend se analizó `package-lock.json` sin `node_modules`.
  - Base de datos NVD descargada sin clave. La clave nunca se escribe en el repositorio ni en los reportes.
- Pasos automatizados:
  1. `run-dependency-check.js` hace dos corridas Docker, una para el backend y otra para el frontend, con salida HTML, JSON y SARIF.
  2. `resumen-seguridad.js` calcula el CVSS máximo por dependencia (v4, v3 o v2), marca los paquetes npm de desarrollo y aplica la clasificación.
  3. Las rutas de dependencia npm se revisaron en `package-lock.json` para saber si cada paquete llega a la app o solo a las herramientas de compilación.
- Resultado esperado: ninguna vulnerabilidad con CVSS ≥ 7.0 sin justificar.
- Resultado obtenido:
  - Se analizaron 1230 dependencias (80 del backend y 1150 del frontend) y se encontraron 339 vulnerabilidades: 140 en el backend y 199 en el frontend. Por severidad: 28 CRITICAL, 160 HIGH, 87 MEDIUM, 37 MODERATE y 27 LOW. 160 tienen CVSS ≥ 7.0.
  - De esas 160, 46 son vulnerabilidades confirmadas y dejan el criterio en **NO CUMPLE**:
    - `spring-core-6.2.12.jar` (Spring Framework, viene con Spring Boot 3.5.7): 18 con CVSS ≥ 7, máximo 9.8, de 38 CVE en total. NVD los marca corregidos entre 6.2.17 y 6.2.20.
    - `tomcat-embed-core-10.1.48.jar`: 26 con CVSS ≥ 7, máximo 9.8, de 35 CVE. Corregidos entre 10.1.50 y 10.1.58.
    - `jackson-databind-2.19.2.jar`: CVE-2026-54512 y CVE-2026-54513 (8.1). Corregidos en 2.21.4 y 2.21.5.
    - No se analizó la explotabilidad CVE por CVE: son bibliotecas que van en el artefacto y procesan cada petición, así que se tratan como reales.
  - Riesgo aceptado (107 con CVSS ≥ 7):
    - Frontend (104):
      - Casi todos son paquetes que solo llegan por herramientas de compilación o desarrollo (Expo CLI, Metro, Babel, Jest, ESLint, Storybook y webpack) y no se empaquetan en la app. Cada paquete tiene su ruta de ejemplo en la tabla del resumen.
      - Se suma `nanoid`, que sí se empaqueta, pero sus CVE requieren un tamaño controlado por el atacante; React Navigation siempre usa el tamaño fijo 21.
    - Backend (3): Thymeleaf 3.1.3 (CVE-2026-40477 y CVE-2026-40478, 9.0) y Spring Data MongoDB 4.5.5 (CVE-2026-41717, 8.1) están en el JAR pero no se usan. No hay plantillas ni `TemplateEngine`, ni repositorios o documentos de MongoDB. Se recomienda quitar esos starters.
  - Falsos positivos (7 con CVSS ≥ 7):
    - CVE-2018-1258 en `spring-security-core` y `spring-security-web` (8.8): según Spring, solo afecta a Spring Framework 5.0.5.RELEASE.
    - CVE-2026-9753 en `bson` y `mongodb-driver-core` (7.2): es del servidor MongoDB, no del driver Java.
    - CVE-2025-55182 (10), CVE-2025-55184 y CVE-2026-23864 en `react@19.1.0`: son de React Server Components (`react-server-dom-*`), paquetes que no están instalados en una app Expo/React Native.
  - Bajo el umbral se registró como vulnerabilidad confirmada `decode-uri-component@0.2.2`, que sí se empaqueta (expo-router > query-string). Un enlace manipulado puede congelar la app (DoS en el cliente) y existe la versión corregida 0.5.1.
  - Antes de la corrida válida hubo cuatro intentos fallidos, con su log guardado:
    1. La imagen 13.0.0 exige clave de NVD.
    2. La 12.1.6 fue terminada por falta de memoria (código 137) mientras corrían ZAP y el backend.
    3. Una corrida se interrumpió porque el Codespace se detuvo por inactividad, ya con la base de NVD completa.
    4. Otra quedó sin respuesta en el analizador Central.
- Estado: FALLÓ. El escaneo terminó bien (código 0 en las dos corridas), pero hay vulnerabilidades confirmadas con CVSS ≥ 7.0 en el backend.
- Evidencia: `dependency-check/backend/dependency-check-report.{html,json,sarif}`, `dependency-check/frontend/dependency-check-report.{html,json,sarif}`, `dependency-check/dependency-check.log`, `dependency-check/ejecucion.json`, `dependency-check/intento-dc-*.log` y la tabla completa en `RESUMEN-SEGURIDAD.md`.

### ESC-03 - Análisis del repositorio con Trivy
- Objetivo: buscar vulnerabilidades, secretos y configuraciones inseguras en el repositorio.
- Preparación/datos:
  - `trivy fs` 0.69.3 sobre la raíz del repositorio, con los escáneres `vuln,secret,misconfig` y todas las severidades.
  - Omite `node_modules`, `build` y los resultados; la caché de la base de vulnerabilidades queda fuera del repositorio.
- Pasos automatizados: `run-trivy.js` genera `trivy.json`, convierte el JSON a tablas legibles (`trivy-tabla.txt` y `trivy-high-critical.txt`) y `resumen-seguridad.js` aplica la clasificación.
- Resultado esperado: cero secretos expuestos y cero vulnerabilidades CRITICAL sin justificar; los HIGH revisados.
- Resultado obtenido:
  - 0 secretos y 0 configuraciones inseguras.
  - 164 vulnerabilidades, todas en `Front-ledgerly-main/Front-ledgerly-main/package-lock.json` y en 24 paquetes: 3 CRITICAL, 102 HIGH, 48 MEDIUM y 11 LOW. Trivy excluye por defecto las dependencias de desarrollo.
  - Los 3 CRITICAL son CVE-2026-137199 en `cross-spawn` 7.0.6, CVE-2026-9277 en `shell-quote` 1.8.3 y CVE-2026-59873 en `tar` 7.5.2. Los tres solo llegan por Expo CLI y las herramientas de react-native en Node; quedan como riesgo aceptado.
  - Los HIGH también se revisaron por paquete:
    - Herramientas de compilación: riesgo aceptado.
    - `nanoid`: riesgo aceptado, porque el camino vulnerable no es alcanzable.
    - `decode-uri-component`: vulnerabilidad confirmada, de impacto bajo (DoS en el cliente). No es CRITICAL, por lo que no rompe el criterio.
  - Trivy no detectó la clave JWT que había en `application.properties`; INC-003 se encontró en revisión manual.
- Estado: PASÓ
- Evidencia: `trivy/trivy.json`, `trivy/trivy-tabla.txt`, `trivy/trivy-high-critical.txt`, `trivy/trivy.log` y la línea base en `linea-base-b074f49/trivy/`.

### ESC-04 - Análisis dinámico con OWASP ZAP
- Objetivo: análisis dinámico de la web y de la API en un entorno aislado de pruebas, nunca en producción.
- Preparación/datos:
  - Backend local con MySQL `ledgerly_test` y Expo Web local.
  - Para la API se registró un usuario de prueba nuevo. Su token se pasó a ZAP por variable de entorno (`ZAP_AUTH_HEADER_VALUE`) y no aparece en logs ni reportes; se verificó con búsqueda de patrones JWT en toda la evidencia.
- Pasos automatizados:
  1. `zap-baseline.py -t http://localhost:8081 -j -m 2 -T 15` (pasivo, con spider AJAX).
  2. `zap-api-scan.py -t http://localhost:8080/api/v3/api-docs -f openapi -T 20`, un escaneo activo con límite de 20 minutos.
  3. `run-zap.js` comprueba que los objetivos respondan (web HTTP 200) y guarda los reportes HTML, JSON, Markdown y XML.
- Resultado esperado: cero alertas de riesgo alto; las medias revisadas una por una.
- Resultado obtenido: 0 altas, 3 medias, 13 bajas y 8 informativas.
  - Medias:
    - Falta Content-Security-Policy (10038) y protección anti-clickjacking (10020) en la web. Son vulnerabilidades confirmadas de configuración: la web se sirvió con el servidor de desarrollo de Expo, la única forma de levantarla que trae el repositorio.
    - "Buffer Overflow" (30001) en la API: falso positivo. Java administra la memoria; el 500 lo provoca el manejador global de excepciones.
  - Bajas e informativas, todas clasificadas en `RESUMEN-SEGURIDAD.md`. Las principales:
    - 97 respuestas 500 en 93 rutas (vulnerabilidad confirmada, impacto bajo): `ExceptionAdvisor` convierte en 500 errores de entrada inválida y de rutas inexistentes que deberían ser 400, 404 o 405.
    - Cookie `JSESSIONID` sin SameSite en una API sin estado (riesgo aceptado).
    - Encabezados de aislamiento COEP, COOP, CORP y Permissions-Policy (riesgo aceptado).
  - El primer intento del API scan no aplicó el token: el sitio del encabezado incluía el puerto y la mayoría de las respuestas fueron 401. Se corrigió el script (`ZAP_AUTH_HEADER_SITE` solo con el host) y se repitió. En el escaneo válido quedaron 2 respuestas 401, 3 de 400, 14 de 404 y 97 de 500. El intento descartado se conserva como `zap-api-intento1-encabezado-no-aplicado.*`.
  - El spider siguió el enlace "políticas" de la pantalla de registro hacia `www.tu-url.com`, un dominio de ejemplo estacionado que redirige a sitios publicitarios de terceros. ZAP solo hizo peticiones pasivas fuera de `localhost`; el enlace se registra como hallazgo.
- Estado: PASÓ
- Evidencia: `zap/zap-web.{html,json,md,xml}`, `zap/zap-api.{html,json,md,xml}`, `zap/zap.log`, `zap/zap.yaml`, `zap/ejecucion.json`, `zap/zap-api-intento1-encabezado-no-aplicado.*`, `entorno/backend-zap-api-autenticado.log.gz` (log del backend durante el escaneo autenticado) y `entorno/expo-web.log`.

### INC-003 - Configuración de la clave JWT
- Objetivo: que el secreto JWT no esté versionado, que se lea de una variable de entorno, que tenga al menos 256 bits y que el backend arranque sin `WeakKeyException`.
- Preparación/datos:
  - Se cambió `jwt.secret` a `${JWT_SECRET}`, sin valor por defecto. JJWT 0.12.6 decodifica la clave en Base64 con `Keys.hmacShaKeyFor`, así que la longitud se mide en bytes decodificados.
  - Cada clave de prueba se generó en memoria con `/dev/urandom` y no se escribió en ningún archivo.
- Pasos automatizados: `ejecutar-seguridad.sh jwt` hace dos cosas.
  1. Busca el valor anterior en el árbol de trabajo y en el historial sin imprimirlo (solo longitud y commits).
  2. Arranca el backend en tres escenarios contra MySQL de pruebas.
- Resultado esperado: sin variable no arranca; con 128 bits se rechaza con `WeakKeyException`; con 384 bits arranca.
- Resultado obtenido:
  - Sin `JWT_SECRET`: no arrancó ("Could not resolve placeholder 'JWT_SECRET'").
  - Con 128 bits: no arrancó (`WeakKeyException`).
  - Con 384 bits: arrancó, sin ninguna `WeakKeyException` en el log.
  - El valor anterior (21 caracteres Base64, unos 120 bits) ya no aparece en ningún archivo del árbol, pero sigue en el historial de git, en el commit `e2cc891`.
- Estado: PASÓ. La clave anterior debe considerarse comprometida (ver sección 9).
- Evidencia: `inc-003/verificacion.md`, `inc-003/arranque-sin-variable.log`, `inc-003/arranque-clave-debil.log` y `inc-003/arranque-clave-segura.log`.

### Allure - Consolidación de resultados
- Objetivo: reunir en un reporte los resultados reales de todas las herramientas, identificar cada caso y abrir sus evidencias.
- Preparación/datos: estructura común en `tests-automatizadas/allure-results/`, una carpeta por herramienta, para que ninguna sobrescriba a otra.
  - `junit5/`: el consolidador convierte los XML de Gradle (`build/test-results/test`).
  - `jest/`: allure-jest 3.16.0 mediante `jest.allure.config.js`; `npm test` no cambia.
  - `playwright/`: allure-playwright 3.15.0. El consolidador separa API y Web según el proyecto de Playwright (`api`, `chromium`, `firefox`, `webkit`, `edge`).
  - `appium/`: `@wdio/allure-reporter`, con la configuración documentada en `tests-automatizadas/README.md`.
  - `seguridad/`: un resultado por escaneo, generado desde `resumen-seguridad.json` con los reportes originales adjuntos, más INC-003.
  - Etiquetas: herramienta, responsable (`owner`), `epic` "ADA09 · Ledgerly", caso (`feature` y `tag` CP-xxxx, ESC-xx o INC-xxx), severidad y suite por herramienta.
- Pasos automatizados:
  1. `ejecutar-seguridad.sh allure` corrió `gradlew test`, Jest con allure-jest y Playwright API contra el backend local.
  2. Después del resumen de seguridad, `node allure/consolidar-allure.js` generó el reporte con `allure generate`, más una copia de un solo archivo.
- Resultado esperado: se ven las pruebas pasadas, fallidas y omitidas de cada herramienta; cada escaneo aparece con su estado frente al criterio y su evidencia, sin convertirse en una prueba ficticia.
- Resultado obtenido: 867 resultados (861 pasados, 5 fallidos y 1 omitido).
  - JUnit 5: 849 (847 pasados, 1 fallido, 1 omitido).
  - Jest: 4 (2 pasados, 2 fallidos).
  - Playwright API: 9 (8 pasados, 1 fallido).
  - Seguridad: 5. Pasaron ESC-01, ESC-03, ESC-04 e INC-003; ESC-02 falló.
  - Los fallos funcionales son defectos ya conocidos del equipo:
    - CP-0009 (verificación adicional) en JUnit y Playwright API: se permite confirmar un pago no reportado (INC-002).
    - CP-0006 en Jest: el reparto de 10.00 entre 3 pierde un centavo (INC-001).
    - Su corrección corresponde a Persona 3.
  - Playwright Web y Appium no tienen resultados porque Persona 1 y Persona 2 no habían ejecutado sus pruebas en esta rama. Los adaptadores quedaron listos.
  - Los escaneos se registran como resultados de seguridad: el estado indica si cumplen el criterio y se adjuntan los reportes HTML, Markdown y logs. Los JSON y SARIF se citan por ruta para no inflar el reporte.
- Estado: PASÓ. El reporte refleja los resultados reales, incluidos los fallos.
- Evidencia: `allure/reporte-allure-consolidado.html` (reporte de un solo archivo), `allure/01-junit5-gradle.log`, `allure/02-jest.log`, `allure/03-playwright-api.log`, `allure/04-consolidacion.log`, `allure/05-consolidacion-final.log` y `allure/backend-playwright.log`. El reporte navegable completo queda en `tests-automatizadas/allure-report/awesome/index.html`, que no se versiona.

## 6. Defectos y hallazgos
| ID | Descripción | Severidad | Estado | Evidencia |
|---|---|---|---|---|
| INC-003 | `jwt.secret` tenía como valor por defecto una clave versionada de unos 120 bits; JJWT exige 256 bits o más. | Crítica | Corregido en la rama: se lee de `JWT_SECRET` y se verificó el arranque. Falta rotar la clave anterior, que sigue en el historial (`e2cc891`). | `inc-003/verificacion.md` |
| SEC-01 | Spring Framework 6.2.12 (de Spring Boot 3.5.7) con 38 CVE, 18 de ellos con CVSS ≥ 7 (máximo 9.8). Spring Boot 3.5 dejó de recibir parches OSS el 30/06/2026. | Crítica | Abierto (vulnerabilidad confirmada) | `dependency-check/backend/dependency-check-report.html` |
| SEC-02 | Tomcat embebido 10.1.48 con 35 CVE, 26 de ellos con CVSS ≥ 7 (máximo 9.8). Corregidos hasta 10.1.58. | Crítica | Abierto (vulnerabilidad confirmada) | `dependency-check/backend/dependency-check-report.html` |
| SEC-03 | Jackson Databind 2.19.2: CVE-2026-54512 y CVE-2026-54513 (8.1). | Alta | Abierto (vulnerabilidad confirmada) | `dependency-check/backend/dependency-check-report.html` |
| SEC-04 | Starters sin uso en el artefacto: Thymeleaf 3.1.3 (CVE de 9.0) y Spring Data MongoDB 4.5.5 con su driver (CVE de 8.1). El backend intenta conectarse a MongoDB al arrancar. | Media | Abierto (riesgo aceptado; quitar los starters) | `dependency-check/backend/`, `entorno/backend-zap-api-autenticado.log.gz` |
| SEC-05 | `decode-uri-component@0.2.2` dentro de la app (expo-router > query-string): un enlace manipulado puede congelar la app (DoS en el cliente). | Baja | Abierto (vulnerabilidad confirmada) | `trivy/trivy.json`, `dependency-check/frontend/` |
| SEC-06 | La web no envía Content-Security-Policy ni protección anti-clickjacking (X-Frame-Options o `frame-ancestors`). | Media | Abierto (configurar los encabezados en el hosting web) | `zap/zap-web.html` |
| SEC-07 | `ExceptionAdvisor` responde 500 ante entradas inválidas y rutas inexistentes: 97 respuestas 500 en 93 rutas. El cuerpo es genérico y no expone trazas. | Baja | Abierto | `zap/zap-api.html`, `entorno/backend-zap-api-autenticado.log.gz` |
| SEC-08 | La API sin estado emite `JSESSIONID` sin SameSite; la cookie no autentica peticiones. | Baja | Riesgo aceptado | `zap/zap-api.html` |
| SEC-09 | El enlace "políticas" de la pantalla de registro apunta a `https://www.tu-url.com/politicas`, un dominio de ejemplo estacionado que redirige a sitios de terceros. | Media | Abierto | `Front-ledgerly-main/Front-ledgerly-main/src/app/(auth)/signup.tsx:117`, `zap/zap-web.json` |
| SEC-10 | `application.properties` trae un valor por defecto de 4 caracteres para `DB_PASSWORD`; el valor no se reproduce aquí. | Media | Abierto | `application.properties:9` |
| SEC-11 | Valores por defecto que dependen de una máquina concreta: URL de ngrok en `app.base-url` y en `EXPO_PUBLIC_API_URL`, y `file.upload-dir` con una ruta de Windows. | Baja | Abierto | `application.properties:32-33`, `src/configs/env.ts:2` |
| SEC-12 | Falta `react-native-web` en `package.json` del frontend: la web no arranca sin instalarlo aparte. Afecta a las pruebas web de Persona 1. | Media | Abierto | `entorno/expo-web.log` |
| INC-001 / INC-002 | Fallos funcionales que muestra Allure: CP-0006 en Jest (se pierde un centavo) y CP-0009, verificación adicional, en JUnit y Playwright API. | Alta | Abierto (Persona 3) | `allure/02-jest.log`, `allure/01-junit5-gradle.log`, `allure/03-playwright-api.log` |

## 7. Comandos ejecutados
```bash
# Comandos reales, en el orden en que se ejecutaron (Codespace "solid lamp", raíz del repositorio)
git checkout -b persona4-seguridad                      # desde main en b074f49
export JAVA_HOME=$(ls -d /usr/local/sdkman/candidates/java/21* | head -1)

# Línea base de Semgrep y Trivy sobre b074f49 (18:36)
SEC_REPORTS_DIR=tests-automatizadas/resultados/persona4-seguridad/2026-12-06/linea-base-b074f49 \
  bash tests-automatizadas/security/ejecutar-seguridad.sh estaticos

# ESC-02: corridas en segundo plano. Los intentos fallidos tienen su log en dependency-check/intento-dc-*.log:
#   18:40  imagen 13.0.0: exige clave de NVD
#   18:43  imagen 12.1.6: terminada con código 137 por memoria a las 19:11, mientras corría ZAP
bash tests-automatizadas/security/ejecutar-seguridad.sh depcheck

# INC-003 (18:55): búsqueda del valor anterior y 3 arranques del backend
bash tests-automatizadas/security/ejecutar-seguridad.sh jwt

# ESC-01 y ESC-03 finales (18:58)
bash tests-automatizadas/security/ejecutar-seguridad.sh estaticos

# ESC-04: la primera corrida se detuvo porque Expo Web no arranca sin react-native-web.
# Se instaló sin modificar package.json y se repitió (19:04): MySQL, backend y Expo Web locales; baseline web y API scan
(cd Front-ledgerly-main/Front-ledgerly-main && npm install --no-save react-native-web@~0.21.0)
bash tests-automatizadas/security/ejecutar-seguridad.sh dinamicos

# Allure (19:18): gradlew test, Jest con allure-jest y Playwright API; primera consolidación
bash tests-automatizadas/security/ejecutar-seguridad.sh allure

# ESC-04, repetición del API scan con el token aplicado (19:24)
ZAP_SOLO=api bash tests-automatizadas/security/ejecutar-seguridad.sh dinamicos

# ESC-02 con la imagen 12.1.6 y -Xmx1536m. Intentos fallidos:
#   19:16  interrumpido porque el Codespace se detuvo por inactividad (la base de NVD ya estaba completa)
#   20:41  sin respuesta en el analizador Central
# Corrida válida a las 20:48, con el analizador Central desactivado:
nohup node tests-automatizadas/security/run-dependency-check.js > ~/depcheck.out 2>&1 &

# Resumen con la clasificación de hallazgos y reporte Allure final
bash tests-automatizadas/security/ejecutar-seguridad.sh resumen
(cd tests-automatizadas && node allure/consolidar-allure.js) \
  > tests-automatizadas/resultados/persona4-seguridad/2026-12-06/allure/05-consolidacion-final.log 2>&1

# Revisión final: sin tokens JWT, claves ni contraseñas en la evidencia (incluidos los .gz)
grep -rlE 'eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}' tests-automatizadas/resultados/persona4-seguridad/2026-12-06
zgrep -cE 'eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}' tests-automatizadas/resultados/persona4-seguridad/2026-12-06/entorno/*.gz
```

## 8. Resultados y métricas
- Total: 6 actividades verificables (ESC-01 a ESC-04, INC-003 y la consolidación en Allure).
- Pasadas: 5 (ESC-01, ESC-03, ESC-04, INC-003 y Allure).
- Fallidas: 1 (ESC-02, por vulnerabilidades confirmadas con CVSS ≥ 7.0 en el backend).
- No ejecutadas: 0.
- Cobertura: no aplica a esta persona; JaCoCo corresponde a Persona 3.
- Hallazgos por severidad:
  - Semgrep: 0 ERROR, 4 WARNING (riesgo aceptado), 0 INFO.
  - Dependency-Check: 339 vulnerabilidades (28 CRITICAL, 160 HIGH, 87 MEDIUM, 37 MODERATE y 27 LOW). De las 160 con CVSS ≥ 7.0: 46 confirmadas, 107 con riesgo aceptado y 7 falsos positivos.
  - Trivy: 164 vulnerabilidades (3 CRITICAL, 102 HIGH, 48 MEDIUM y 11 LOW), todas revisadas; 0 secretos y 0 configuraciones inseguras.
  - ZAP: 0 altas, 3 medias (2 confirmadas de configuración web y 1 falso positivo), 13 bajas y 8 informativas.
- Allure: 867 resultados consolidados (861 pasados, 5 fallidos y 1 omitido), contando las pruebas funcionales del equipo y los 5 resultados de seguridad.

## 9. Pendientes y bloqueos
- Qué falta:
  1. Corregir las vulnerabilidades confirmadas de ESC-02 (Spring Framework, Tomcat y Jackson) y volver a correr ESC-02.
  2. Quitar del backend los starters sin uso (Thymeleaf y MongoDB).
  3. Rotar la clave JWT anterior y decidir si se reescribe el historial.
  4. Configurar CSP y anti-clickjacking en el hosting de la web y repetir ZAP contra un build de producción de la web.
  5. Mapear las excepciones de entrada inválida a 400, 404 o 405.
  6. Corregir el enlace de políticas, quitar el valor por defecto de `DB_PASSWORD` y agregar `react-native-web` a `package.json`.
  7. Integrar en Allure los resultados de Playwright Web (Persona 1) y Appium (Persona 2) cuando se ejecuten.
- Por qué:
  - Actualizar dependencias y cambiar código del backend o del frontend corresponde a Persona 3 y al equipo, y requiere regresión completa.
  - Spring Boot 3.5 ya no recibe parches OSS (su última versión OSS fue 3.5.16, de junio de 2026), y algunas correcciones de Spring Framework 6.2 salieron después del fin de ese soporte. Por eso la vía recomendada es migrar a Spring Boot 4.1.x o posterior.
  - Reescribir el historial de git es una decisión del equipo.
  - El reporter de WebdriverIO quedó documentado, pero el repositorio todavía no tiene la configuración de WDIO de Persona 2.
- Qué se necesita para continuar:
  - Para ESC-02: ver la tabla de abajo.
  - Una clave de NVD en la variable `NVD_API_KEY`. No es obligatoria, pero acelera la descarga inicial de unos 25 minutos.
  - Si se quiere reactivar el analizador Central de Dependency-Check, acceso a search.maven.org (`DC_CENTRAL=1`).
  - Que Persona 1 y Persona 2 guarden sus resultados en `allure-results/playwright` y `allure-results/appium` y vuelvan a correr `node allure/consolidar-allure.js`.

  Actualizaciones que pide ESC-02. Cualquiera de las dos rutas exige una regresión completa (Persona 3).

  | Opción | Qué hacer |
  |---|---|
  | Migrar (recomendada) | Pasar a Spring Boot 4.1.x o posterior. |
  | Mínimo inmediato | Fijar `tomcat.version` ≥ 10.1.58 y Jackson ≥ 2.21.5 en `build.gradle.kts`. |

## 10. Conclusión
- Qué quedó completado:
  - Se ejecutaron los cuatro escaneos con evidencia original y se revisaron sus hallazgos uno por uno, sin dejar ninguno "sin revisar".
  - ESC-01, ESC-03 y ESC-04 cumplen el criterio de ADA09.
  - INC-003 quedó corregido y verificado: el secreto ya no está versionado, se lee de `JWT_SECRET`, se rechazan claves débiles y el backend arranca con una clave de 384 bits.
  - El reporte Allure consolida los resultados reales de JUnit 5, Jest, Playwright API y los escaneos, con etiquetas de herramienta, caso, severidad y responsable.
- Qué no se pudo completar:
  - ESC-02 no cumple el criterio: hay 46 vulnerabilidades confirmadas con CVSS ≥ 7.0 en Spring Framework 6.2.12, Tomcat 10.1.48 y Jackson 2.19.2. Mientras no se actualicen, **no se puede declarar aprobado el bloque de seguridad de ADA09**.
  - Playwright Web y Appium no aparecen en Allure porque aún no tienen resultados.
- Recomendaciones:
  1. Actualizar Spring Boot, en lo posible migrando a la línea 4.x con soporte, y repetir ESC-02 y la regresión.
  2. Quitar los starters sin uso.
  3. Rotar la clave JWT expuesta en el historial.
  4. Corregir el manejo de excepciones a 4xx.
  5. Publicar la web con encabezados de seguridad.
  6. Reemplazar el enlace a `www.tu-url.com`.
  7. Correr `bash tests-automatizadas/security/ejecutar-seguridad.sh todo` después de cada corrección para regenerar la evidencia y el reporte.

## 11. Rutas de evidencias
Todas las rutas son relativas a `tests-automatizadas/resultados/persona4-seguridad/2026-12-06/`:
- Logs:
  - `semgrep/semgrep.log`, `trivy/trivy.log`, `dependency-check/dependency-check.log`, `dependency-check/intento-dc-*.log`, `zap/zap.log`.
  - `inc-003/*.log`, `entorno/expo-web.log`, `entorno/backend.log.gz`, `entorno/backend-zap-api-autenticado.log.gz`.
  - `allure/01-junit5-gradle.log`, `allure/02-jest.log`, `allure/03-playwright-api.log`, `allure/04-consolidacion.log`, `allure/05-consolidacion-final.log`, `allure/backend-playwright.log`.
  - Versiones del entorno por fase: `entorno/entorno-*.txt`.
- Reportes:
  - Resumen y clasificación: `RESUMEN-SEGURIDAD.md` y `resumen-seguridad.json`.
  - Semgrep: `semgrep/semgrep.{json,sarif,txt}`.
  - Dependency-Check: `dependency-check/backend/dependency-check-report.{html,json,sarif}` y `dependency-check/frontend/dependency-check-report.{html,json,sarif}`.
  - Trivy: `trivy/trivy.json`, `trivy/trivy-tabla.txt` y `trivy/trivy-high-critical.txt`.
  - ZAP: `zap/zap-web.{html,json,md,xml}` y `zap/zap-api.{html,json,md,xml}`.
  - INC-003: `inc-003/verificacion.md`.
  - Línea base: `linea-base-b074f49/`.
  - Allure: `allure/reporte-allure-consolidado.html`.
  - Clasificación manual: `tests-automatizadas/security/clasificacion-hallazgos.json`.
- Capturas/videos/trazas: no se generaron capturas propias; las herramientas de seguridad producen reportes, no capturas. Las trazas y videos de Playwright solo se generan cuando una prueba web falla, y no hubo pruebas web en esta corrida. La evidencia de cada escaneo son sus reportes originales.
