# Registro de resultados de las pruebas automatizadas de Ledgerly

Fecha de ejecucion: 30/11/2026, 10:09:32 p.m.
Equipo: codespaces-b2158d | Node v24.22.2 | linux

## Tabla 12. Resumen de logs

| Herramienta | Total | Pasadas | Fallidas | Con error | Omitidas | Tiempo |
|---|---|---|---|---|---|---|
| Mockito con JUnit 5 | 7 | 6 | 1 | 0 | 0 | 3.89 s |
| Playwright (API) | 9 | 8 | 1 | 0 | 0 | 6.23 s |
| Jest | 4 | 2 | 2 | 0 | 0 | 7.49 s |

## Detalle por prueba

| Caso | Herramienta | Prueba | Estado | Tiempo | Detalle del fallo |
|---|---|---|---|---|---|
| CP-0008 | Mockito con JUnit 5 | AcceptDebtUseCaseTest > CP-0008 el deudor acepta: la deuda pasa a ACCEPTED, save y publishAll se llaman una vez y se publica DebtAccepted | Pasó | 3.43 s |  |
| CP-0005 | Mockito con JUnit 5 | CreateDebtBetweenUsersUseCaseTest > CP-0005 la deuda queda en PENDING, se guarda una vez y DebtCreated se publica una sola vez | Pasó | 0.02 s |  |
| CP-0009 | Mockito con JUnit 5 | DebtBetweenUsersStateTest > CP-0009 los estados siguen el orden ACCEPTED, PAYMENT_CONFIRMATION_PENDING y PAYMENT_CONFIRMED | Pasó | 0.00 s |  |
| CP-0007 | Mockito con JUnit 5 | DebtBetweenUsersStateTest > CP-0007 editar monto, concepto y descripcion de una deuda PENDING la actualiza y sigue en PENDING | Pasó | 0.00 s |  |
| CP-0009 | Mockito con JUnit 5 | DebtBetweenUsersStateTest > CP-0009 (verificacion adicional) confirmar un pago que el deudor no ha reportado debe rechazarse | Falló | 0.03 s | org.opentest4j.AssertionFailedError: Se permitio confirmar un pago no reportado. Estado final: PAYMENT_CONFIRMED ==> expected: <true> but was: <false> |
| CP-0006 | Mockito con JUnit 5 | GroupGenerateDebtsTest > CP-0006 total de 1000 centavos repartido en [334, 333, 333] | Pasó | 0.38 s |  |
| CP-0006 | Mockito con JUnit 5 | GroupGenerateDebtsTest > CP-0006 total de 900 centavos repartido en [300, 300, 300] | Pasó | 0.02 s |  |
| CP-0001 | Playwright (API) | CP-0001 registro exitoso con datos validos y sin exponer la contrasena | Pasó | 0.40 s |  |
| CP-0002 | Playwright (API) | CP-0002 rechaza el registro con un correo ya registrado | Pasó | 0.59 s |  |
| CP-0003 | Playwright (API) | CP-0003 solo las credenciales correctas inician sesion | Pasó | 0.64 s |  |
| CP-0005 | Playwright (API) | CP-0005 registro exitoso de deuda individual entre amigos | Pasó | 0.53 s |  |
| CP-0007 | Playwright (API) | CP-0007 edicion exitosa de una deuda en estado pendiente | Pasó | 0.40 s |  |
| CP-0008 | Playwright (API) | CP-0008 aceptar una deuda con estado pendiente | Pasó | 0.38 s |  |
| CP-0009 | Playwright (API) | CP-0009 confirmacion por parte del acreedor de una deuda saldada por el deudor | Pasó | 0.43 s |  |
| CP-0009 | Playwright (API) | CP-0009 (verificacion adicional) el acreedor no puede confirmar un pago que no fue reportado | Falló | 0.41 s | Error: Se permitio confirmar un pago no reportado  expect(received).toBeGreaterThanOrEqual(expected) |
| CP-0004 | Playwright (API) | CP-0004 crea un grupo con nombre, descripcion e integrantes | Pasó | 0.60 s |  |
| CP-0006 | Jest | CP-0006 10.00 entre 3 integrantes: las partes suman 1000 centavos (3.34, 3.33 y 3.33) | Falló | 0.01 s | Error: expect(received).toBe(expected) // Object.is equality  Expected: 1000 |
| CP-0006 | Jest | CP-0006 9.00 entre 3 integrantes: 300 centavos cada uno | Pasó | 0.00 s |  |
| CP-0006 | Jest | CP-0006 ninguna parte es negativa | Pasó | 0.00 s |  |
| CP-0006 | Jest | CP-0006 el monto mostrado en pantalla suma 10.00 y el creador no va en la lista de deudores | Falló | 0.00 s | Error: expect(received).toBeCloseTo(expected, precision)  Expected: 10 |

## Tabla 13. Resultado por caso (consolidado)

Un caso aprueba solo si pasan sus pruebas en todas las herramientas. Las verificaciones adicionales se informan aparte.

| Caso | Herramientas | Estado | Tiempo | Observaciones |
|---|---|---|---|---|
| CP-0001 | Playwright (API) | Pasó | 0.40 s | Sin observaciones |
| CP-0002 | Playwright (API) | Pasó | 0.59 s | Sin observaciones |
| CP-0003 | Playwright (API) | Pasó | 0.64 s | Sin observaciones |
| CP-0004 | Playwright (API) | Pasó | 0.60 s | Sin observaciones |
| CP-0005 | Mockito con JUnit 5, Playwright (API) | Pasó | 0.55 s | Sin observaciones |
| CP-0006 | Mockito con JUnit 5, Jest | Falló | 0.41 s | Jest: falló en "CP-0006 10.00 entre 3 integrantes: las partes suman 1000 centavos (3.34, 3.33 y 3.33)". Jest: falló en "CP-0006 el monto mostrado en pantalla suma 10.00 y el creador no va en la lista de deudores" |
| CP-0007 | Mockito con JUnit 5, Playwright (API) | Pasó | 0.40 s | Sin observaciones |
| CP-0008 | Mockito con JUnit 5, Playwright (API) | Pasó | 3.81 s | Sin observaciones |
| CP-0009 | Mockito con JUnit 5, Playwright (API) | Pasó | 0.87 s | Verificacion adicional (Mockito con JUnit 5): falló. Verificacion adicional (Playwright (API)): falló |

Resumen: de 9 casos ejecutados, 8 pasaron, 1 fallaron y 0 tuvieron error.
