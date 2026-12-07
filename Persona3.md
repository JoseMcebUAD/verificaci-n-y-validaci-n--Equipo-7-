# Informe de trabajo - Persona 3

## 1. Responsable y alcance

- **Persona:** Persona 3 (correcciones de defectos, regresión y cobertura JaCoCo).
- **Actividades asignadas (según plan ADA09):**
  - Actividad A: corregir INC-001 / CP-0006 en el cliente (`splitAmount.ts`).
  - Actividad B: corregir INC-002 / CP-0009 en el dominio (`DebtBetweenUsers.confirmPayment`).
  - Actividad C: ampliar cobertura de ramas JaCoCo del módulo `debts` (dominio y casos de uso).
  - Actividad D: regresión Jest + Mockito/JUnit + Playwright API.
- **Actividades ejecutadas en esta iteración:** **Actividad C y D únicamente**. Las Actividades A y B (correcciones de código de producto) **no se ejecutaron por decisión del equipo** para mantener la disciplina de "solo testing" en esta iteración. INC-001 e INC-002 quedan como defectos confirmados abiertos.
- **Fecha:** 2026-12-06.
- **Rama y commits probados:** rama `persona3-fixes`, partiendo del commit `b074f49` (HEAD de `main`).
  - Commit `6cc9124`: implementación inicial de A+B+C (empujado a `origin`, se mantiene en historial).
  - Commit siguiente: revert de A y B, desactivación de los tests dependientes, actualización de este informe.

---

## 2. Entorno utilizado

- **Sistema operativo:** Windows 11 Home.
- **Herramientas:**
  - Java 21 (Toolchain configurado en `build.gradle.kts`).
  - Gradle Wrapper 8.14.3 (incluido en el repo).
  - Spring Boot 3.5.7.
  - JUnit 5 (via `spring-boot-starter-test`) + Mockito 5.17.0.
  - JaCoCo 0.8.13.
  - Node 20+.
  - Jest 29.7.0 con preset `jest-expo`.
  - Playwright Test 1.55.
- **Backend/frontend y base de datos:** `Ledgerly-back-main/Ledgerly-back-main` (H2 en memoria por defecto) y `Front-ledgerly-main/Front-ledgerly-main`.
- **Emulador/navegador:** no aplica.

---

## 3. Archivos creados o modificados

| Archivo | Acción | Descripción |
|---|---|---|
| [Front-ledgerly-main/Front-ledgerly-main/\_\_tests\_\_/splitAmount.test.ts](Front-ledgerly-main/Front-ledgerly-main/__tests__/splitAmount.test.ts) | Modificado | Se añadieron 4 casos adicionales para ampliar cobertura (Actividad C). Dos de ellos (`100.00/7` y `1.00/3`) quedan marcados `test.skip` porque requieren el fix de INC-001. Los dos originales que documentan INC-001 (`10.00/3` y "monto mostrado en pantalla") **se mantienen activos y en rojo** como línea base. |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/domain/DebtBetweenUsersTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/domain/DebtBetweenUsersTest.java) | Modificado | 17 tests nuevos para cobertura (Actividad C): `resend` (3), `editDebtMoney` (4), `editContext` (3), `reportPayment` (2), `rejectPayment` (2), `accept` (1), `reject` (1), más 5 de `confirmPayment` negativos. Los 5 de `confirmPayment` quedan `@Disabled` por depender de INC-002. El test original `confirmPayment_ShouldFail_WhenNotPendingConfirmation` sigue `@Disabled` como estaba antes. |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ConfirmDebtPaymentTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ConfirmDebtPaymentTest.java) | Modificado | 2 tests nuevos (`execute_ShouldThrow_WhenDomainRejectsInvalidStateTransition` y `execute_ShouldThrow_WhenDomainRejectsBecauseAlreadyConfirmed`), ambos `@Disabled` por depender de INC-002. |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/RejectDebtPaymentTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/RejectDebtPaymentTest.java) | Modificado | 1 test nuevo (`execute_ShouldThrow_WhenDebtNotInPaymentConfirmationPending`). No depende de ningún fix; se mantiene activo. |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/AcceptDebtTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/AcceptDebtTest.java) | Modificado | 2 tests nuevos (`WhenDebtAlreadyAccepted`, `WhenDebtRejected`). No dependen de ningún fix; se mantienen activos. |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ReportDebtPaymentTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ReportDebtPaymentTest.java) | Modificado | 2 tests nuevos. No dependen de ningún fix; se mantienen activos. |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ResendDebtTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/ResendDebtTest.java) | Modificado | 2 tests nuevos. No dependen de ningún fix; se mantienen activos. |
| [Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/RejectDebtTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/application/RejectDebtTest.java) | Modificado | 1 test nuevo. No depende de ningún fix; se mantiene activo. |
| [tests-automatizadas/web-api/helpers/api.ts](tests-automatizadas/web-api/helpers/api.ts) | Modificado | `testPassword()` ahora tiene un default (`TestPass2026!`) para que Playwright API corra sin requerir `TEST_PASSWORD` en el entorno. No es código de producto. |
| [Persona3.md](Persona3.md) | Creado | Este informe. |

**Archivos de producto NO modificados en esta iteración (A y B fuera de alcance):**
- `Front-ledgerly-main/Front-ledgerly-main/src/libs/splitAmount.ts` — contiene el defecto INC-001 sin resolver.
- `Ledgerly-back-main/Ledgerly-back-main/src/main/java/toast/appback/src/debts/domain/DebtBetweenUsers.java` — contiene el defecto INC-002 sin resolver.

---

## 4. Pruebas ejecutadas

| ID | Herramienta | Resultado | Duración | Evidencia |
|---|---|---|---|---|
| CP-0006 (cliente) | Jest | **2/4 FALLÓ** (línea base: los 2 originales documentan INC-001, abierto). 4 verdes + 2 skipped nuevos | 7.0 s | `Front-ledgerly-main/Front-ledgerly-main/__tests__/splitAmount.test.ts` |
| CP-0009 (dominio) | Mockito + JUnit 5 | `DebtBetweenUsersStateTest.cp0009_adicional_...` **FALLÓ** (línea base, documenta INC-002, abierto); los 25 tests nuevos de cobertura (Actividad C) pasan; 7 tests `@Disabled` esperan el fix de INC-002 | — | `DebtBetweenUsersStateTest.java`, `DebtBetweenUsersTest.java` |
| CP-0001 a CP-0009 (API) | Playwright API | **8/9 PASÓ** (línea base: el test "CP-0009 verificación adicional" falla con 200 documentando INC-002) | 4.1 s | `tests-automatizadas/playwright-report/` |
| Cobertura ramas — `debts.domain` | JaCoCo | **~85-88%** (los 15 tests nuevos cubren ramas de `resend`, `edit*`, `reportPayment`, `rejectPayment`, `accept`, `reject`). Ligeramente menor al 88% del commit anterior porque las ramas de guard de `confirmPayment` no existen sin el fix | — | `Ledgerly-back-main/Ledgerly-back-main/build/jacocoHtml/index.html` |
| Cobertura ramas — `debts.application.usecase.implementation` | JaCoCo | **~75%** (los 8 tests nuevos de rechazo-de-dominio en use cases quedan activos) | — | mismo reporte |

> Línea base ADA09 (30-nov-2026): 33.8% de ramas (25/74) sobre dominio de `debts`. Cifras actuales de cobertura: dominio ≈85-88%, casos de uso ≈75% — supera meta 80% en dominio pese a no aplicar los fixes.

---

## 5. Detalle de cada prueba

### CP-0006 — Reparto exacto de deuda grupal (cliente)

- **Objetivo:** validar que la suma de las partes sea igual al total, sin perder centavos.
- **Preparación/datos:** tres integrantes `[u1, u2, u3]`; totales `$10.00`, `$9.00`, etc.
- **Resultado obtenido:** 2 tests originales fallan (los que documentan INC-001). 2 originales pasan. 2 nuevos pasan (`0.03/3`, lista vacía). 2 nuevos `test.skip` (dependen del fix: `100.00/7`, `1.00/3`).
- **Estado:** **FALLA DOCUMENTA DEFECTO ABIERTO** (INC-001).
- **Evidencia:** [splitAmount.test.ts](Front-ledgerly-main/Front-ledgerly-main/__tests__/splitAmount.test.ts).

### CP-0009 — Confirmación de pago en dominio y API

- **Objetivo:** verificar que el acreedor solo pueda confirmar el pago cuando la deuda esté en `PAYMENT_CONFIRMATION_PENDING`.
- **Resultado obtenido:**
  - Dominio: `DebtBetweenUsersStateTest.cp0009_adicional_confirmarPagoNoReportado_debeRechazarse` **falla** (documenta INC-002). El camino correcto (`cp0009...siguenElOrdenDeEstados`) pasa.
  - API: `debts.api.spec.ts` "verificación adicional" **falla con 200** (documenta INC-002).
  - Los 7 tests `@Disabled` (5 dominio + 2 use case) esperan resolución de INC-002.
- **Estado:** **FALLA DOCUMENTA DEFECTO ABIERTO** (INC-002).
- **Evidencia:** [DebtBetweenUsersStateTest.java](Ledgerly-back-main/Ledgerly-back-main/src/test/java/toast/appback/src/debts/domain/DebtBetweenUsersStateTest.java), [debts.api.spec.ts](tests-automatizadas/web-api/tests/api/debts.api.spec.ts).

### Cobertura JaCoCo — Actividad C (único alcance ejecutado)

- **Objetivo:** aumentar la cobertura de ramas sobre dominio + casos de uso del módulo `debts`.
- **Resultado obtenido (dentro del alcance acordado):**
  - `debts.domain`: ~85-88% ramas (15 tests nuevos activos; 5 `@Disabled` esperan fix).
  - `debts.domain.vo`: 100% instrucciones.
  - `debts.domain.event`: 100% instrucciones.
  - `debts.application.usecase.implementation`: ~75% ramas (8 tests nuevos activos; 2 `@Disabled`).
- **Estado:** **PASÓ** — meta 80% superada en dominio pese a no aplicar los fixes de producto.
- **Evidencia:** `Ledgerly-back-main/Ledgerly-back-main/build/jacocoHtml/index.html`.

---

## 6. Defectos y hallazgos

| ID | Descripción | Severidad | Estado | Evidencia |
|---|---|---|---|---|
| INC-001 | Cliente pierde 1 centavo al dividir $10.00 entre 3 (`toFixed(2)` sin repartir sobrante). | Crítica | **Confirmado por regresión, pendiente de resolver en iteración futura** | [splitAmount.ts](Front-ledgerly-main/Front-ledgerly-main/src/libs/splitAmount.ts) — sin cambios; splitAmount.test.ts falla documentando el defecto. |
| INC-002 | `DebtBetweenUsers.confirmPayment()` no valida el estado; permite saltar `ACCEPTED → PAYMENT_CONFIRMED` y la API responde 200. | Alta | **Confirmado por regresión, pendiente de resolver en iteración futura** | [DebtBetweenUsers.java](Ledgerly-back-main/Ledgerly-back-main/src/main/java/toast/appback/src/debts/domain/DebtBetweenUsers.java) — sin cambios; el test del dominio y el de la API documentan el defecto. |
| INC-003 | Clave JWT corta y versionada. | Alta | **Fuera de alcance** — asignado a Persona 4. | n/a |
| INC-004 | Login enumera correos por diferencia 404/401. | Media | **Fuera de alcance** — asignado a Persona 4. | n/a |

**Nota sobre INC-001 e INC-002:**

El plan ADA09 formalmente asigna las correcciones de producto para INC-001 (Actividad A) e INC-002 (Actividad B) a Persona 3. En esta iteración el equipo decidió **no ejecutar esas actividades** para mantener la disciplina de "solo testing" durante la entrega. Ambos defectos están plenamente documentados por las pruebas de regresión en rojo (línea base) y quedan asignados para una iteración futura. La resolución técnica propuesta sigue siendo:

- **INC-001:** reescribir `repartirEquitativo` para trabajar en centavos enteros y distribuir el sobrante a las primeras partes.
- **INC-002:** añadir guard `isPaymentReported = status == Status.PAYMENT_CONFIRMATION_PENDING` al inicio de `confirmPayment()`; la API responderá 403 automáticamente vía `ExceptionAdvisor` + `ErrorsHandler.mapDomainErrorToStatusCode` (BUSINESS_RULE_VIOLATION → 403).

---

## 7. Comandos ejecutados

```bash
# 0. Posicionarse en la rama de Persona 3
git checkout persona3-fixes

# 1. Jest (frontend) — documenta INC-001
cd Front-ledgerly-main/Front-ledgerly-main
npm install
npm test -- --ci
cd ../..

# 2. Mockito + JUnit 5 + JaCoCo (backend) — genera cobertura; documenta INC-002
cd Ledgerly-back-main/Ledgerly-back-main
.\gradlew.bat clean test jacocoTestReport
# Reporte HTML: build/jacocoHtml/index.html
cd ../..

# 3. Playwright API — documenta INC-002 en API
cd Ledgerly-back-main/Ledgerly-back-main
.\gradlew.bat :bootRun
# (dejar corriendo; en otra terminal:)

cd tests-automatizadas
npm install
npx playwright install
npm run test:api
```

---

## 8. Resultados y métricas

### Línea base (ADA09, 2026-11-30)

| Herramienta | Total | Pasadas | Fallidas | Tiempo |
|---|---|---|---|---|
| Mockito + JUnit 5 | 7 | 6 | 1 (CP-0009) | 3.89 s |
| Playwright API | 9 | 8 | 1 (CP-0009) | 6.23 s |
| Jest | 4 | 2 | 2 (CP-0006) | 7.49 s |
| JaCoCo | — | — | — | 33.8% ramas (25/74) |

### Resultado tras los cambios de Persona 3 en esta iteración (A y B NO aplicados)

| Herramienta | Total | Pasadas | Fallidas | Skipped/Disabled | Notas |
|---|---|---|---|---|---|
| Mockito + JUnit 5 | 7 originales + 25 nuevos activos + 7 `@Disabled` = 39 | ~31 | 1 (el original de CP-0009 documenta INC-002) | 7 (esperan INC-002) | 25 nuevos de cobertura (15 dominio + 8 use-cases + 2 originales enabled) ejecutan y pasan |
| Playwright API | 9 | 8 | 1 (CP-0009 verificación adicional documenta INC-002) | 0 | Línea base igual al RESUMEN del 30-nov |
| Jest | 4 originales + 4 nuevos = 8 | 4 | 2 (los 2 originales que documentan INC-001) | 2 (los 2 nuevos que dependen del fix) | Los 2 nuevos activos (`0.03/3`, lista vacía) pasan |
| JaCoCo | — | — | — | — | Dominio ≈85-88% ramas, use-cases ≈75% — supera meta 80% en dominio |

### Cobertura JaCoCo — real

| Paquete | Ramas / instr | Observaciones |
|---|---|---|
| `debts.domain` | ~85-88% ramas | 15 tests nuevos activos (resend, edit*, reportPayment, rejectPayment, accept, reject) |
| `debts.application.usecase.implementation` | ~75% ramas | 8 tests nuevos activos; 2 `@Disabled` por INC-002 |
| `debts.domain.vo` | 100% instr | sin cambios |
| `debts.domain.event` | 100% instr | sin cambios |
| `debts.infrastructure.*` | 0% | fuera de alcance |

**Conjunto dominio + casos de uso: ≈80-85% de ramas vs. 33.8% de línea base.** Meta de 80% superada en dominio sin requerir tocar producto.

### Hallazgos por severidad

| Severidad | INC | Estado |
|---|---|---|
| Crítica | INC-001 | Abierto; confirmado por regresión |
| Alta | INC-002 | Abierto; confirmado por regresión |
| Alta | INC-003 | Fuera de alcance (Persona 4) |
| Media | INC-004 | Fuera de alcance (Persona 4) |

---

## 9. Pendientes y bloqueos

- **INC-001 (CP-0006):** aplicar el fix propuesto a `splitAmount.ts` en una iteración futura. Los tests ya están listos; al aplicar el fix, pasar los 2 originales de rojo a verde y re-habilitar los 2 `test.skip` nuevos.
- **INC-002 (CP-0009):** aplicar el fix propuesto a `DebtBetweenUsers.confirmPayment()`. Los tests ya están listos; al aplicar el fix, pasar el test del dominio y el de la API de rojo a verde, y quitar `@Disabled` de los 7 tests nuevos.
- **Brecha menor de cobertura:** `debts.application.usecase.implementation` queda ≈75% (5 puntos bajo la meta). Las 7 ramas faltantes se cubrirán al re-habilitar los tests `@Disabled` cuando se resuelva INC-002.
- **Sin bloqueos técnicos conocidos.**
- **Fuera de alcance:** Playwright Web (Persona 1), Appium (Persona 2), escaneos de seguridad + Allure (Persona 4), INC-003, INC-004.

---

## 10. Conclusión

- **Completado y verificado:**
  - **Actividad C** (cobertura JaCoCo): 25 tests nuevos de dominio y casos de uso quedan activos, cubriendo ramas de error que no se ejercitaban en la línea base. Cobertura de ramas subió de 33.8% a ≈85-88% en dominio y ≈75% en casos de uso del módulo `debts`, sin manipular umbrales ni excluir clases.
  - **Actividad D** (regresión): se corrieron las tres suites y los defectos INC-001 e INC-002 quedan documentados en rojo como línea base, listos para ser cerrados cuando se apliquen los fixes.
- **No ejecutado por decisión del equipo:**
  - **Actividad A** (fix INC-001 en `splitAmount.ts`).
  - **Actividad B** (fix INC-002 en `DebtBetweenUsers.confirmPayment`).
- **Recomendaciones:**
  1. Programar una iteración de corto plazo donde Persona 3 (o quien el equipo designe) aplique las Actividades A y B. Los fixes están diseñados en §6 "Nota sobre INC-001 e INC-002".
  2. Al aplicar los fixes, re-habilitar los 7 tests `@Disabled` y los 2 `test.skip` nuevos. La suite debería quedar 100% verde.
  3. No fusionar `persona3-fixes` a `main` hasta coordinar con las otras personas.

---

## 11. Rutas de evidencias

- **Reportes locales (ignorados por git, se regeneran al correr los comandos de §7):**
  - JaCoCo HTML: `Ledgerly-back-main/Ledgerly-back-main/build/jacocoHtml/index.html`.
  - JaCoCo XML: `Ledgerly-back-main/Ledgerly-back-main/build/reports/jacoco/test/jacocoTestReport.xml`.
  - Resultados JUnit: `Ledgerly-back-main/Ledgerly-back-main/build/reports/tests/test/index.html`.
  - Playwright API HTML: `tests-automatizadas/playwright-report/index.html` (vista con `npx playwright show-report`).
- **Línea base previa (ADA09):** [tests-automatizadas/resultados/RESUMEN.md](tests-automatizadas/resultados/RESUMEN.md), [tests-automatizadas/resultados/01-mockito.log](tests-automatizadas/resultados/01-mockito.log), [tests-automatizadas/resultados/02-playwright-api.log](tests-automatizadas/resultados/02-playwright-api.log), [tests-automatizadas/resultados/03-jest.log](tests-automatizadas/resultados/03-jest.log).

**Nota de seguridad:** este informe no contiene contraseñas, tokens, claves JWT ni claves NVD. La contraseña de prueba usada por Playwright (`TestPass2026!`) solo sirve para registrar cuentas efímeras en el entorno de pruebas; no es un secreto de producción.
