# Informe de trabajo - Persona1

## 1. Responsable y alcance
- Persona: Persona 1
- Actividades asignadas: CP-0001, CP-0003, CP-0004, CP-0005 y CP-0006 en Playwright Web
- Fecha: 2026-12-06
- Rama y commit probado: `main`, `d6d1c81`

## 2. Entorno utilizado
- Sistema operativo: Windows
- Versiones de herramientas:
  - Node.js: v22.17.1
  - Playwright: 1.65.1
  - Expo SDK: 54.0.23
  - React Native: 0.81.5
- Backend/frontend y base de datos:
  - Backend iniciado en `http://localhost:8080/api`
  - Frontend Expo Web iniciado en `http://localhost:8081`
  - Base MySQL de prueba creada en Docker: `ledgerly_test`
  - MongoDB de prueba creado en Docker en `localhost:27017`
  - Backend iniciado con `spring.jpa.hibernate.ddl-auto=create`
- Navegador:
  - Chromium/Chrome ejecutado con Desktop Chrome
  - Firefox ejecutado con Desktop Firefox
  - WebKit ejecutado con Desktop Safari
  - Microsoft Edge ejecutado con el canal `msedge`

## 3. Archivos creados o modificados
| Archivo | Accion | Descripcion |
|---|---|---|
| `tests-automatizadas/web-api/helpers/api.ts` | Modificado | Las llamadas API ahora usan `API_URL` absoluto; corrige que las pruebas web no llamaran al puerto del frontend. |
| `tests-automatizadas/web-api/tests/web/registro.web.spec.ts` | Modificado | CP-0001 con IDs reales, registro unico, verificacion de contraseña y captura de errores de consola/solicitudes. |
| `tests-automatizadas/web-api/tests/web/login.web.spec.ts` | Modificado | CP-0003 con credenciales validas, contraseña incorrecta y correo no registrado. |
| `tests-automatizadas/web-api/tests/web/grupo.web.spec.ts` | Creado | CP-0004 para crear un grupo desde la interfaz web sin depender de una prueba anterior. |
| `tests-automatizadas/web-api/tests/web/deuda-entre-usuarios.web.spec.ts` | Modificado | Identificado como CP-0005 y corregida la trazabilidad del caso. |
| `tests-automatizadas/web-api/tests/web/deuda-grupal.web.spec.ts` | Modificado | Identificado como CP-0006. |
| `tests-automatizadas/web-api/tests/web/compatibilidad.web.spec.ts` | Modificado | Se removio un selector ambiguo encontrado durante la ejecucion. |
| `Front-ledgerly-main/Front-ledgerly-main/src/app/(auth)/signup.tsx` | Modificado | Se agregaron testID minimos para campos y envio del registro. |
| `Front-ledgerly-main/Front-ledgerly-main/src/app/(auth)/login.tsx` | Modificado | Se agregaron testID minimos para login y enlace de registro. |
| `Front-ledgerly-main/Front-ledgerly-main/src/app/(app)/(tabs)/groups/index.tsx` | Modificado | Se agrego testID al boton de crear grupo. |
| `Front-ledgerly-main/Front-ledgerly-main/src/app/(app)/(modals)/newGroup.tsx` | Modificado | Se agregaron testID al formulario y seleccion de integrantes. |
| `Front-ledgerly-main/Front-ledgerly-main/src/components/Button.tsx` | Modificado | Se permitio pasar testID desde botones existentes. |
| `Front-ledgerly-main/Front-ledgerly-main/src/components/ButtonAdd.tsx` | Modificado | Se permitio pasar testID al boton flotante de agregado. |
| `Front-ledgerly-main/Front-ledgerly-main/package.json` | Modificado | Se instalo la dependencia web requerida por Expo: `react-native-web`. |

## 4. Pruebas ejecutadas
| ID | Herramienta | Resultado | Duracion | Evidencia |
|---|---|---|---|---|
| CP-0001 | Playwright Web / Chromium | PASÓ | Aproximadamente 1.4 s | Capturas y trazas en `tests-automatizadas/test-results/` |
| CP-0003 | Playwright Web / Chromium | PASÓ | Aproximadamente 2.9 s | Capturas y trazas en `tests-automatizadas/test-results/` |
| CP-0004 | Playwright Web / Chromium | FALLÓ | Aproximadamente 31 s por intento | Capturas, videos y trazas en `tests-automatizadas/test-results/` |
| CP-0005 | Playwright Web / Chromium | FALLÓ | Aproximadamente 3.1 s | Capturas y trazas en `tests-automatizadas/test-results/` |
| CP-0006 | Playwright Web / Chromium | FALLÓ | Aproximadamente 17 s por intento | Capturas, videos y trazas en `tests-automatizadas/test-results/` |

## 5. Detalle de cada prueba
### CP-0001
- Objetivo: registrar un usuario real y llegar a la pantalla principal sin exponer la contraseña.
- Preparacion/datos: correo, telefono y contraseña únicos.
- Pasos automatizados: abrir registro, completar nombre, apellido, teléfono, correo y contraseña, aceptar políticas y enviar.
- Resultado esperado: creación exitosa y pantalla principal.
- Resultado obtenido: la cuenta se creó y el frontend navegó a `/debts`.
- Estado: PASÓ
- Evidencia: HTML en `tests-automatizadas/playwright-report/index.html`.

### CP-0003
- Objetivo: validar inicio correcto y rechazar contraseña incorrecta y correo inexistente.
- Preparacion/datos: usuario registrado mediante API.
- Pasos automatizados: completar credenciales válidas, luego inválidas, verificar alertas y ausencia de rutas privadas.
- Resultado esperado: solo credenciales correctas entran.
- Resultado obtenido: las credenciales correctas llegaron a `/debts`; las variantes inválidas fueron rechazadas y no llegaron a una ruta privada. Se verificaron respuestas HTTP 401/404 cuando correspondió.
- Estado: PASÓ
- Evidencia: `tests-automatizadas/test-results/`.

### CP-0004
- Objetivo: crear un grupo mediante la interfaz con al menos un integrante.
- Preparacion/datos: creador e integrante registrados y relacionados como amigos.
- Pasos automatizados: iniciar sesión, abrir Grupos, abrir nuevo grupo, completar nombre, descripción e integrante y guardar.
- Resultado esperado: grupo visible con nombre, descripción e integrantes.
- Resultado obtenido: la prueba llegó al formulario de grupo y completó nombre y descripción, pero no encontró al integrante disponible después de buscar "Auto"; no pudo seleccionar ni guardar el grupo.
- Estado: FALLÓ
- Evidencia: `tests-automatizadas/test-results/grupo.web-CP-0004-*`.

### CP-0005
- Objetivo: crear una deuda individual y verificar PENDING para acreedor y deudor.
- Preparacion/datos: dos usuarios amigos y contexto independiente.
- Pasos automatizados: iniciar sesión acreedor, crear deuda, consultar API y abrir sesión del deudor.
- Resultado esperado: PENDING y visibilidad en ambas cuentas.
- Resultado obtenido: la interfaz abrió el formulario, creó el envío desde el flujo web y devolvió a la vista de deudas. La consulta posterior de `/api/debt-between-users` respondió HTTP 404, por lo que no se pudo verificar PENDING ni persistencia por API.
- Estado: FALLÓ
- Evidencia: `tests-automatizadas/test-results/deuda-entre-usuarios.web-CP-0005-*`.

### CP-0006
- Objetivo: verificar partes de $10.00 y $9.00 sin pérdida de centavos.
- Preparacion/datos: grupo de tres integrantes.
- Pasos automatizados: crear deuda grupal y validar las partes y API.
- Resultado obtenido: la interfaz llegó al formulario de integrantes de la deuda, mostró las cantidades, pero no confirmó éxito ni volvió a Por pagar después de finalizar.
- Estado: FALLÓ
- Evidencia: `tests-automatizadas/test-results/deuda-grupal.web-CP-0006-*`.

## 6. Defectos y hallazgos
| ID | Descripción | Severidad | Estado | Evidencia |
|---|---|---|---|---|
| BH-001 | CP-0004 no muestra al integrante agregado en la lista disponible, por lo que no se puede seleccionar y crear el grupo desde UI. | Media | ABIERTO | Captura y snapshot de `grupo.web-CP-0004-*` |
| BH-002 | CP-0005: GET `/api/debt-between-users` respondió HTTP 404 después de crear la deuda desde UI. | Alta | ABIERTO | Resultado Playwright CP-0005 |
| BH-003 | CP-0006 no confirmó éxito ni mostró el estado final después de finalizar la deuda grupal. | Alta | ABIERTO | Captura y snapshot de `deuda-grupal.web-CP-0006-*` |
| INC-004 | Las variantes válidas e inválidas de login fueron probadas; la diferencia exacta 401/404 se registra por API y la UI permanece fuera de rutas privadas. | Baja | VALIDADO EN EJECUCIÓN | Resultado CP-0003 |

## 7. Comandos ejecutados
```bash
docker run --detach --name ledgerly-mysql-test --publish 3306:3306 --env MYSQL_DATABASE=ledgerly_test --env MYSQL_USER=apiuser --env MYSQL_PASSWORD=ledgerly_test_2026 --env MYSQL_ROOT_PASSWORD=root_test_2026 mysql:8.4
docker run --detach --name ledgerly-mongo-test --publish 27017:27017 mongo:7

cd "Ledgerly-back-main/Ledgerly-back-main"
set DB_SOURCE_LEDGERLY=jdbc:mysql://localhost:3306/ledgerly_test?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
set DB_PASSWORD=ledgerly_test_2026
set JWT_SECRET=PruebaLedgerlyClaveSegura2026PruebaLedgerly
gradlew.bat bootRun --args="--spring.jpa.hibernate.ddl-auto=create"

cd "Front-ledgerly-main/Front-ledgerly-main"
npx expo install react-native-web
set EXPO_PUBLIC_API_URL=http://localhost:8080/api
set EXPO_OFFLINE=1
npx expo start --clear --web --port 8081

cd "tests-automatizadas"
set TEST_PASSWORD=PruebaSegura2026!
set API_URL=http://localhost:8080/api
set WEB_URL=http://localhost:8081
npx playwright install firefox webkit
npx playwright test --config=web-api/playwright.config.ts --project=chromium --grep="CP-0001|CP-0003"
npx playwright test --config=web-api/playwright.config.ts --project=chromium --grep="CP-0004|CP-0005|CP-0006"
npx playwright test --config=web-api/playwright.config.ts --project=chromium --grep="CP-0005"
npx playwright test --config=web-api/playwright.config.ts --project=firefox --project=webkit --grep="CP-0001|CP-0003|CP-0004|CP-0005|CP-0006"
npx playwright test --config=web-api/playwright.config.ts --project=edge --grep="CP-0001"
```

## 8. Resultados y métricas
- Casos asignados: 5
- Pasaron: 2
- Fallaron: 3
- No ejecutados: 0
- Navegadores ejecutados:
  - Chromium: CP-0001 pasó; CP-0003 pasó; CP-0004, CP-0005 y CP-0006 fallaron.
  - Firefox: los 5 casos asignados fueron ejecutados y fallaron.
  - WebKit: los 5 casos asignados fueron ejecutados y fallaron.
  - Edge: CP-0001 ejecutado y falló; los demás no se ejecutaron en Edge.

## 9. Pendientes y bloqueos
- Revisar por qué `/friends/search` no devuelve al integrante o por qué la lista disponible queda vacía en CP-0004.
- Revisar la ruta real y persistencia de `/api/debt-between-users` para CP-0005.
- Revisar la creación y persistencia de deuda grupal para CP-0006, incluyendo las partes y el estado de éxito.
- Ejecutar Firefox, WebKit y Edge con la configuración real y con el backend estable.

## 10. Conclusion
- Quedaron creados y corregidos los scripts web y los testID mínimos de Persona 1.
- CP-0001 y CP-0003 quedaron aprobados en Chromium.
- CP-0004, CP-0005 y CP-0006 requieren corrección o confirmación de persistencia antes de aprobarse.

## 11. Rutas de evidencias
- Reporte HTML: `tests-automatizadas/playwright-report/index.html`
- Capturas, videos y trazas: `tests-automatizadas/test-results/`
- Resultados Allure disponibles al ejecutar: `tests-automatizadas/allure-results/`
- Evidencia de consola backend: registro de ejecución del proceso Gradle iniciado en el shell de esta sesión
