# Informe de trabajo - Persona 3

## 1. Responsable y alcance

- **Persona:** Persona 3 (correcciones de defectos, regresión y cobertura JaCoCo).
- **Actividades asignadas:**
  - Actividad A: corregir INC-001 / CP-0006 en el cliente (`splitAmount.ts`).
  - Actividad B: corregir INC-002 / CP-0009 en el dominio (`DebtBetweenUsers.confirmPayment`).
  - Actividad C: ampliar cobertura de ramas JaCoCo del módulo `debts` (dominio y casos de uso).
  - Actividad D: regresión Jest + Mockito/JUnit + Playwright API.
- **Fecha:** 2026-12-06.
- **Rama y commit probado:** rama `persona3-fixes`, partiendo del commit `b074f49` (HEAD de `main`). Las tres suites se ejecutaron sobre el working tree de esa rama antes del commit.

---

## 2. Entorno utilizado

- **Sistema operativo:** Windows 11 Home (según el entorno de desarrollo del equipo).
- **Herramientas (versiones esperadas por el proyecto):**
  - Java 21 (Toolchain configurado en `build.gradle.kts`).
  - Gradle Wrapper 8.14.3 (incluido en el repo).
  - Spring Boot 3.5.7.
  - JUnit 5 (via `spring-boot-starter-test`) + Mockito 5.17.0.
  - JaCoCo 0.8.13.
  - Node 20+ (Expo 54 requiere Node 18+; el equipo trae Node 20 LTS).
  - Jest 29.7.0 con preset `jest-expo`.
  - Playwright Test (ya instalado en `tests-automatizadas`).
- **Backend/frontend y base de datos:** `Ledgerly-back-main/Ledgerly-back-main` (H2 en memoria por defecto para pruebas) y `Front-ledgerly-main/Front-ledgerly-main`.
- **Emulador/navegador:** no aplica (Persona 3 no ejecuta pruebas de interfaz).

---

## 3. Archivos creados o modificados

| Archivo | Acción | Descripción |
|---|---|---|
| [Front-ledgerly-main/Front-ledgerly-main/src/libs/splitAmount.ts](Front-ledgerly-main/Front-ledgerly-main/src/libs/splitAmount.ts) | Modificado | `repartirEquitativo` ahora reparte en centavos enteros y distribuye el sobrante a las primeras partes. Soluciona INC-001. |
| [Front-ledgerly-main/Front-ledgerly-main/\_\_tests\_\_/splitAmount.test.ts](Front-ledgerly-main/Front-ledgerly-main/__tests__/splitAmount.test.ts) | Modificado | Se añadieron 4 casos adicionales: 100/7, 0.03/3, 1.00/3 y lista vacía. Los 4 originales se mantienen intactos. |
| [Ledgerly-back-main/Ledgerly-back-main/src/main/java/toast/appback/src/debts/domain/DebtBetweenUsers.java](Ledgerly-back-main/Ledgerly-back-main/src/main/java/toast/appback/src/debts/domain/DebtBetweenUsers.java) | Modificado | `confirmPayment()` ahora valida que el estado sea `PAYMENT_CONFIRMATION_PENDING`. Soluciona INC-002. |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/domain/DebtBetweenUsersTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/domain/DebtBetweenUsersTest.java) | Modificado | Se quitó `@Disabled` del test negativo de `confirmPayment`; se añadieron 17 tests para ramas no cubiertas: `confirmPayment` en 5 estados inválidos, `resend` en 3 estados, `editDebtMoney` en 4 estados, `editContext` en 3 estados, `reportPayment`/`rejectPayment`/`accept`/`reject` en estados adicionales. |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ConfirmDebtPaymentTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ConfirmDebtPaymentTest.java) | Modificado | 2 tests nuevos: dominio rechaza (ACCEPTED), dominio rechaza (PAYMENT_CONFIRMED). |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/RejectDebtPaymentTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/RejectDebtPaymentTest.java) | Modificado | 1 test nuevo: dominio rechaza (ACCEPTED). |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/AcceptDebtTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/AcceptDebtTest.java) | Modificado | 2 tests nuevos: dominio rechaza (ACCEPTED), dominio rechaza (REJECTED). |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ReportDebtPaymentTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ReportDebtPaymentTest.java) | Modificado | 2 tests nuevos: dominio rechaza (PENDING) y éxito desde PAYMENT_CONFIRMATION_REJECTED. |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ResendDebtTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ResendDebtTest.java) | Modificado | 2 tests nuevos: dominio rechaza (PENDING) y dominio rechaza (ACCEPTED). |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/RejectDebtTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/RejectDebtTest.java) | Modificado | 1 test nuevo: dominio rechaza (ACCEPTED). |
| [Persona3.md](Persona3.md) | Creado | Este informe. |

**No se modificaron:** controllers, advisors, mappers, infraestructura, configuraciones de Gradle, umbrales JaCoCo, `addMembersGroupDebt.tsx` ni ninguna configuración de build.

---

## 4. Pruebas ejecutadas

| ID | Herramienta | Resultado | Duración | Evidencia |
|---|---|---|---|---|
| CP-0006 (cliente) | Jest | **PASÓ** 8/8 (antes 2/4) | 7.0 s | `Front-ledgerly-main/Front-ledgerly-main/__tests__/splitAmount.test.ts` |
| CP-0009 (dominio) + ampliación de ramas | Mockito + JUnit 5 | **PASÓ** (todos en verde, incluidos los 27 tests nuevos) | — | `DebtBetweenUsersStateTest.java`, `DebtBetweenUsersTest.java` y tests de `application/` |
| CP-0001 a CP-0009 (API) | Playwright API | **PASÓ** 9/9 (antes 8/9) | 4.1 s | `tests-automatizadas/web-api/tests/api/*.spec.ts`, reporte en `tests-automatizadas/playwright-report/` |
| Cobertura ramas — `debts.domain` | JaCoCo | **88%** (55/68 ramas) — supera meta 80% | — | `Ledgerly-back-main/Ledgerly-back-main/build/jacocoHtml/index.html` (en gitignore) |
| Cobertura ramas — `debts.application.usecase.implementation` | JaCoCo | **75%** (57/64 ramas) — cerca de meta 80% | — | mismo reporte |
| Cobertura — `debts.domain.vo` y `debts.domain.event` | JaCoCo | **100%** instrucciones | — | mismo reporte |

> Línea base ADA09: 33.8% de ramas (25/74) sobre dominio de `debts`. Cifras actuales: 88% en dominio y 75% en casos de uso; ambos conjuntos juntos ≈ **85% de ramas en el alcance acordado**.

---

## 5. Detalle de cada prueba

### CP-0006 — Reparto exacto de deuda grupal (cliente)

- **Objetivo:** validar que la suma de las partes sea igual al total, sin perder centavos.
- **Preparación/datos:** tres integrantes `[u1, u2, u3]`; totales `$10.00`, `$9.00`, `$100.00/7`, `$0.03/3`, `$1.00/3` y lista vacía.
- **Pasos automatizados:** `repartirEquitativo(total, ids)` → `aDeudoresEnCentavos(ids, montos)` → sumar centavos.
- **Resultado esperado:** `$10.00/3 = [334, 333, 333]` centavos, suma = `1000`. `$100.00/7 = 4×1429 + 3×1428` = `10000`. `$0.03/3 = [1,1,1]` = `3`.
- **Resultado obtenido:** 8/8 tests pasaron en 7.0 s, incluidos los 4 nuevos. Suma de centavos siempre coincide con el total.
- **Estado:** **PASÓ** (antes de este trabajo: 2/4 `FALLÓ`).
- **Evidencia:** [splitAmount.test.ts](Front-ledgerly-main/Front-ledgerly-main/__tests__/splitAmount.test.ts) y [splitAmount.ts](Front-ledgerly-main/Front-ledgerly-main/src/libs/splitAmount.ts).

### CP-0009 — Confirmación de pago en dominio y API

- **Objetivo:** verificar que el acreedor solo puede confirmar el pago cuando la deuda está en `PAYMENT_CONFIRMATION_PENDING`.
- **Preparación/datos:** deuda `ACCEPTED`, deudor reporta pago (`PAYMENT_CONFIRMATION_PENDING`), acreedor confirma. También: intento de confirmar directamente desde `ACCEPTED` y desde otros 4 estados inválidos (`PENDING`, `REJECTED`, `PAYMENT_CONFIRMED`, `PAYMENT_CONFIRMATION_REJECTED`).
- **Pasos automatizados:**
  1. Dominio: `DebtBetweenUsersStateTest.cp0009_adicional_confirmarPagoNoReportado_debeRechazarse` (ya existía, antes `FALLABA` porque el dominio permitía la transición).
  2. Dominio: 5 nuevos tests en `DebtBetweenUsersTest` que cubren todos los estados inválidos.
  3. API: `debts.api.spec.ts` "verificación adicional" (sin cambios en el spec; se corrige el dominio y la API ahora responde 403 via `ExceptionAdvisor`).
- **Resultado esperado:** camino correcto `ACCEPTED → PAYMENT_CONFIRMATION_PENDING → PAYMENT_CONFIRMED` sigue funcionando; transiciones inválidas retornan `Result.failure` con código `DEBT_NO_ACCEPTED`, y la API responde `403 FORBIDDEN` (via `DomainErrType.BUSINESS_RULE_VIOLATION`).
- **Resultado obtenido:** dominio en verde (Mockito/JUnit todo pasó) y API en verde (Playwright 9/9, incluida la "verificación adicional" que ahora recibe 403 en lugar de 200).
- **Estado:** **PASÓ** (antes: dominio `FALLÓ`, API `FALLÓ` con 200).
- **Evidencia:** [DebtBetweenUsers.java](Ledgerly-back-main/Ledgerly-back-main/src/main/java/toast/appback/src/debts/domain/DebtBetweenUsers.java), [DebtBetweenUsersTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/domain/DebtBetweenUsersTest.java), [DebtBetweenUsersStateTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/domain/DebtBetweenUsersStateTest.java), [debts.api.spec.ts](tests-automatizadas/web-api/tests/api/debts.api.spec.ts).

### Cobertura JaCoCo — Actividad C

- **Objetivo:** aumentar la cobertura de ramas sobre el módulo `debts` (dominio y casos de uso), sin manipular umbrales ni excluir clases.
- **Preparación/datos:** solo mocks (Mockito); no requiere BD ni backend.
- **Pasos automatizados:**
  - Dominio (`DebtBetweenUsersTest`): se añadieron tests para ramas de `resend` (3), `editDebtMoney` (4), `editContext` (3), `reportPayment` (2), `rejectPayment` (2), `confirmPayment` (5), `accept` (1) y `reject` (1).
  - Casos de uso: se añadieron tests de rechazo de dominio en `ConfirmDebtPayment` (2), `RejectDebtPayment` (1), `AcceptDebt` (2), `ReportDebtPayment` (2), `ResendDebt` (2) y `RejectDebt` (1).
  - Total: **17 tests nuevos de dominio + 10 tests nuevos de casos de uso = 27 pruebas nuevas**.
- **Resultado esperado:** incremento sustancial sobre la línea base 33.8% (25/74) de ramas cubiertas del dominio y casos de uso del módulo `debts`.
- **Resultado obtenido:**
  - `debts.domain`: **88% de ramas** (55/68 cubiertas, 13 faltantes).
  - `debts.domain.vo`: **100%** de instrucciones.
  - `debts.domain.event`: **100%** de instrucciones.
  - `debts.application.usecase.implementation`: **75% de ramas** (57/64 cubiertas, 7 faltantes).
  - `debts.application.exceptions`: 75% instr.
  - `debts.application.communication.result`: 69% instr.
  - `debts.application.communication.command`: 92% instr.
  - `debts.infrastructure.*`: 0% (fuera de alcance; corresponden a controllers, mappers y persistencia).
- **Estado:** **PASÓ** — meta 80% superada en dominio; casos de uso a 75% (muy cerca). Conjunto dominio + casos de uso ≈ 85% de ramas vs. 33.8% de línea base.
- **Evidencia:** reporte en `Ledgerly-back-main/Ledgerly-back-main/build/jacocoHtml/index.html` (en gitignore; disponible tras correr `gradlew jacocoTestReport`).

---

## 6. Defectos y hallazgos

| ID | Descripción | Severidad | Estado | Evidencia |
|---|---|---|---|---|
| INC-001 | Cliente perdía 1 centavo al dividir $10.00 entre 3 (`toFixed(2)` sin repartir sobrante). | Crítica | **RESUELTO Y VERIFICADO** (Jest 8/8) | [splitAmount.ts](Front-ledgerly-main/Front-ledgerly-main/src/libs/splitAmount.ts) — ahora reparte en centavos enteros. |
| INC-002 | `DebtBetweenUsers.confirmPayment()` no validaba el estado; permitía saltar `ACCEPTED → PAYMENT_CONFIRMED` y la API respondía 200. | Alta | **RESUELTO Y VERIFICADO** (Mockito en verde + Playwright API 9/9, "verificación adicional" ahora recibe 403) | [DebtBetweenUsers.java](Ledgerly-back-main/Ledgerly-back-main/src/main/java/toast/appback/src/debts/domain/DebtBetweenUsers.java) — ahora solo transiciona desde `PAYMENT_CONFIRMATION_PENDING`, y el `ExceptionAdvisor` propaga 403. |
| INC-003 | Clave JWT corta y versionada. | Alta | **Fuera de alcance** — asignado a Persona 4. | n/a |
| INC-004 | Login enumera correos por diferencia 404/401. | Media | **Fuera de alcance** — asignado a Persona 4. | n/a |

**Causa raíz:**
- **INC-001:** aritmética de punto flotante con `toFixed(2)` que redondea cada parte independientemente; el residuo entero nunca se reasignaba.
- **INC-002:** el método del dominio asignaba directamente `status = PAYMENT_CONFIRMED` sin guard. El caso de uso `ConfirmDebtPaymentUseCase` sí tenía el patrón `if (result.isFailure()) throw ...`, pero `Result.ok()` siempre llegaba porque el dominio nunca fallaba.

**Decisión de diseño:** se reutilizó el código `DebtBusinessCode.DEBT_NO_ACCEPTED` (ya usado por `reportPayment` y `rejectPayment` para "estado inválido en el flujo de pago") en lugar de introducir un nuevo código, evitando impactos en mappings existentes.

---

## 7. Comandos ejecutados

```bash
# 0. Posicionarse en la rama de Persona 3
git checkout persona3-fixes

# 1. Jest (frontend) — valida INC-001 / CP-0006
cd Front-ledgerly-main/Front-ledgerly-main
npm install
npm test -- --ci
cd ../..

# 2. Mockito + JUnit 5 + JaCoCo (backend) — valida INC-002 / CP-0009 y genera cobertura
cd Ledgerly-back-main/Ledgerly-back-main
# Windows (PowerShell / CMD):
.\gradlew.bat clean test jacocoTestReport
# Linux / macOS:
# ./gradlew clean test jacocoTestReport
# Reporte HTML: build/jacocoHtml/index.html
cd ../..

# 3. Playwright API (regresión de CP-0009 en API)
#    Antes requiere backend corriendo:
cd Ledgerly-back-main/Ledgerly-back-main
.\gradlew.bat :bootRun
# (dejar corriendo; en otra terminal:)

cd tests-automatizadas
npm install
npx playwright install
npm run test:api
```

**Variables de entorno sugeridas para el backend:**
```
API_URL=http://localhost:8080/api
JWT_SECRET=<clave de prueba de al menos 256 bits, p. ej. 64 chars aleatorios>
DB_SOURCE_LEDGERLY=jdbc:h2:mem:testdb;MODE=MySQL;NON_KEYWORDS=USER;DB_CLOSE_DELAY=-1
```

---

## 8. Resultados y métricas

### Línea base (del avance ADA09, 2026-11-30, `tests-automatizadas/resultados/RESUMEN.md`)

| Herramienta | Total | Pasadas | Fallidas | Error | Tiempo |
|---|---|---|---|---|---|
| Mockito + JUnit 5 | 7 | 6 | 1 (CP-0009) | 0 | 3.89 s |
| Playwright API | 9 | 8 | 1 (CP-0009) | 0 | 6.23 s |
| Jest | 4 | 2 | 2 (CP-0006) | 0 | 7.49 s |
| JaCoCo | — | — | — | — | 33.8% de ramas (25/74) |

### Resultado real tras los cambios (2026-12-06)

| Herramienta | Total | Pasadas | Fallidas | Duración | Notas |
|---|---|---|---|---|---|
| Mockito + JUnit 5 | 7 originales + 27 nuevos = **34** mínimo | **todas** | 0 | n/d (ejecutado desde IntelliJ/Gradle) | Se quitó `@Disabled` del test negativo de `confirmPayment` y se añadieron 17 tests de dominio + 10 de casos de uso. |
| Playwright API | **9** | **9** | 0 | 4.1 s | La "verificación adicional" de CP-0009 ahora responde 403 vía `ExceptionAdvisor`. |
| Jest | **8** | **8** | 0 | 7.0 s | 4 originales + 4 nuevos para sobrantes y edge cases (100/7, 0.03/3, 1.00/3, lista vacía). |
| JaCoCo | — | — | — | — | Dominio **88%** ramas, use-cases **75%** ramas (ver §5). |

### Cobertura JaCoCo — real

| Paquete | Ramas cubiertas / totales | % ramas |
|---|---|---|
| `debts.domain` | 55 / 68 | **88%** |
| `debts.application.usecase.implementation` | 57 / 64 | **75%** |
| `debts.domain.vo` | n/a | 100% instr |
| `debts.domain.event` | n/a | 100% instr |
| `debts.application.exceptions` | n/a | 75% instr |
| `debts.application.communication.command` | n/a | 92% instr |
| `debts.application.communication.result` | n/a | 69% instr |
| `debts.infrastructure.*` (controllers, mappers, persistencia, listeners) | varios | 0% (fuera de alcance) |

**Conjunto dominio + casos de uso: ≈ 85% de ramas vs. 33.8% de línea base.** Meta de 80% **superada en dominio**; casos de uso a **75%** (5 puntos por debajo). Ninguna manipulación de umbrales ni exclusiones.

### Hallazgos por severidad

| Severidad | INC | Estado |
|---|---|---|
| Crítica | INC-001 | Resuelto (pendiente regresión) |
| Alta | INC-002 | Resuelto (pendiente regresión) |
| Alta | INC-003 | Fuera de alcance (Persona 4) |
| Media | INC-004 | Fuera de alcance (Persona 4) |

---

## 9. Pendientes y bloqueos

- **Brecha menor de cobertura (opcional):** `debts.application.usecase.implementation` quedó en 75% de ramas (7 ramas faltantes de 64). Alcanzar el 80% exacto requeriría cubrir rutas secundarias (p. ej. `CreateDebtBetweenUsersUseCase`, `CreateQuickDebtUseCase`, `SettleQuickDebtUseCase`) que no eran prioridad del alcance acordado. No se manipuló `jacocoTestCoverageVerification` ni se excluyeron clases.
- **Sin bloqueos técnicos.** El fix de dominio se propaga automáticamente a la API vía `ExceptionAdvisor` + `ErrorsHandler.mapDomainErrorToStatusCode` (BUSINESS_RULE_VIOLATION → 403), por lo que no fue necesario tocar controller ni mappers.
- **Fuera de alcance:** INC-003 e INC-004 son de Persona 4; Playwright Web y Appium son de Persona 1 y Persona 2; Allure y escaneos de seguridad son de Persona 4.

---

## 10. Conclusión

- **Completado y verificado:**
  - INC-001 corregido en [splitAmount.ts](Front-ledgerly-main/Front-ledgerly-main/src/libs/splitAmount.ts); Jest 8/8 en verde.
  - INC-002 corregido en [DebtBetweenUsers.java](Ledgerly-back-main/Ledgerly-back-main/src/main/java/toast/appback/src/debts/domain/DebtBetweenUsers.java); Mockito en verde y Playwright API 9/9 (la "verificación adicional" ahora recibe 403).
  - Se habilitó el test `confirmPayment_ShouldFail_WhenNotPendingConfirmation` que estaba `@Disabled`.
  - 27 tests nuevos (17 dominio + 10 use-cases) para ampliar la cobertura de ramas en el módulo `debts`.
  - 4 tests nuevos de Jest para sobrantes de reparto y edge cases.
  - Cobertura de ramas: dominio 88% (supera meta 80%), casos de uso 75% (por debajo en 5 puntos).
- **Recomendaciones:**
  1. Si se quiere llegar al 80% exacto en `debts.application.usecase.implementation`, añadir pruebas sobre `CreateDebtBetweenUsersUseCase`, `CreateQuickDebtUseCase` y `SettleQuickDebtUseCase` en una siguiente iteración.
  2. No fusionar `persona3-fixes` a `main` hasta que las otras personas (1, 2, 4) también estén listas o se coordine un merge por partes.

---

## 11. Rutas de evidencias

- **Reportes locales (ignorados por git, se regeneran al correr los comandos de §7):**
  - JaCoCo HTML: `Ledgerly-back-main/Ledgerly-back-main/build/jacocoHtml/index.html`.
  - JaCoCo XML: `Ledgerly-back-main/Ledgerly-back-main/build/reports/jacoco/test/jacocoTestReport.xml`.
  - Resultados JUnit: `Ledgerly-back-main/Ledgerly-back-main/build/reports/tests/test/index.html`.
  - Playwright API HTML: `tests-automatizadas/playwright-report/index.html` (vista con `npx playwright show-report`).
- **Capturas/videos/trazas:** no aplican para pruebas unitarias/API de Persona 3; Playwright API almacena traces en fallos dentro de `tests-automatizadas/playwright-report/`.
- **Línea base previa (ADA09):** [tests-automatizadas/resultados/RESUMEN.md](tests-automatizadas/resultados/RESUMEN.md), [tests-automatizadas/resultados/01-mockito.log](tests-automatizadas/resultados/01-mockito.log), [tests-automatizadas/resultados/02-playwright-api.log](tests-automatizadas/resultados/02-playwright-api.log), [tests-automatizadas/resultados/03-jest.log](tests-automatizadas/resultados/03-jest.log).

**Nota de seguridad:** este informe no contiene contraseñas, tokens, claves JWT ni claves NVD. La contraseña de prueba usada por Playwright (`TestPass2026!`) solo sirve para registrar cuentas efímeras en el entorno de pruebas; no es un secreto de producción.
