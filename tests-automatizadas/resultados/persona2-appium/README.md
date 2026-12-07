# Evidencias de Persona 2: pruebas Android con Appium (ADA09)

Proceso: pruebas funcionales automatizadas en Android 10 (emulador `Ledgerly_Pixel_API29`, API 29), con Appium 4.0.2 + UiAutomator2 10.6.0 + WebdriverIO 9.32.0, sobre un APK propio de pruebas de Ledgerly (sin Expo Go). Se ejecutaron con IA y bajo la supervisión de Eduardo Matos; el detalle está en `../../Persona2.md`.

## Qué carpeta usar

| Carpeta | Qué es | ¿Vale para el reporte? |
|---|---|---|
| `2026-12-06_19-01-09/` | **Ejecución final** (06-12-2026, 19:01 CST). 7 pruebas: 5 pasaron y 2 fallaron (defecto del producto). | **Sí. Es la oficial.** |
| `2026-12-06_18-57-00/` | Primera ejecución. Tenía 2 errores de la propia prueba (selector de la alerta y espera de la lista), que se corrigieron. | Solo como trazabilidad. |
| `allure-report/index.html` | Reporte Allure de la ejecución final (un solo archivo; descargarlo y abrirlo en el navegador). | Sí |
| `build-apk_2026-12-06.log` | Log de la compilación del APK de pruebas. | Apoyo |

Cada carpeta de ejecución contiene `capturas/` (PNG), `videos/` (MP4, un video por prueba), `logs/` (Appium, logcat de Android y consola), `junit/` (XML), `fuente-pantalla/` (jerarquía XML de la pantalla en las pruebas fallidas), `allure-results/` y `entorno.txt` (versiones, emulador, SHA-256 del APK).

Convención de nombres: `<ID de caso>_<paso>_<descripción>.png`. Las capturas que terminan en `__final.png` son el estado de la pantalla al terminar cada prueba, y `__FALLO` indica que esa prueba falló.

## Índice de capturas de la ejecución final (`2026-12-06_19-01-09/capturas/`)

### CP-0001 · Registro exitoso en Android (resultado: PASÓ)
| Captura | Paso | Qué muestra |
|---|---|---|
| `CP-0001_01_login.png` | 1 | La app abierta en la pantalla de inicio de sesión, antes de ir a registro. |
| `CP-0001_02_formulario_lleno.png` | 2 | El formulario "Crear cuenta" lleno (nombre, apellido, teléfono, correo único), con la contraseña oculta y las políticas aceptadas. |
| `CP-0001_03_pantalla_principal.png` | 4 | Tras "Crear Cuenta": la pantalla principal de deudas ("Por pagar" / "Por cobrar"). Es el resultado esperado. |
| `CP-0001_Registro_exitoso..._final.png` | Fin | Estado final de la prueba (pantalla principal). |

### CP-0003 · Inicio de sesión en Android (resultado: el acceso funciona bien; el idioma del mensaje FALLÓ)
| Captura | Variante / paso | Qué muestra |
|---|---|---|
| `CP-0003_V1_pantalla_principal.png` | V1 credenciales correctas | Sesión iniciada: pantalla principal de deudas. PASÓ. |
| `CP-0003_..._V1_credenciales_correctas..._final.png` | V1 fin | Estado final de V1. |
| `CP-0003_V2_alerta_cerrada.png` | V2 contraseña incorrecta | **La alerta abierta** (se capturó justo antes de cerrarla): título "Inicio de sesión fallido", mensaje "bad credentials" (en inglés, INC-P2-01). |
| `CP-0003_V2_sin_sesion_tras_reinicio.png` | V2 verificación | Después de cerrar la alerta y reiniciar la app sigue la pantalla de login: no se abrió sesión. PASÓ. |
| `CP-0003_..._V2_contrase_a_incorrecta..._final.png` | V2 fin | Estado final (login, sin sesión). |
| `CP-0003_..._V2_el_mensaje_de_rechazo_est_en_espa_ol__FALLO__final.png` | V2 idioma | Pantalla de login al evaluar el idioma. El texto evaluado ("bad credentials") está en el adjunto de Allure. FALLÓ. |
| `CP-0003_V3_alerta.png` | V3 correo no registrado | Alerta "Inicio de sesión fallido" con el mensaje "the account with the provided email does not exist." (en inglés; además revela que el correo no existe, INC-004). |
| `CP-0003_V3_sin_sesion_tras_reinicio.png` | V3 verificación | Tras reiniciar sigue el login: no se abrió sesión. PASÓ. |
| `CP-0003_..._V3_correo_no_registrado..._final.png` | V3 fin | Estado final (login, sin sesión). |
| `CP-0003_..._V3_el_mensaje_de_rechazo_est_en_espa_ol__FALLO__final.png` | V3 idioma | Pantalla de login al evaluar el idioma. FALLÓ (mensaje en inglés). |

### CP-0008 · Aceptación de deuda pendiente en Android (resultado: PASÓ, con observación OBS-P2-01)
| Captura | Paso | Qué muestra |
|---|---|---|
| `CP-0008_01_notificacion_pendiente.png` | 2 | El deudor (Irene Prueba) en Notificaciones: la deuda "Comida 98404" de $250.00 del acreedor Hugo Prueba, en estado pendiente, con los botones Aceptar / Rechazar. |
| `CP-0008_02_notificacion_atendida.png` | 3 | Después de tocar "Aceptar": la deuda ya no aparece en Notificaciones. |
| `CP-0008_03a_por_pagar_sin_refrescar.png` | 4 (OBS-P2-01) | "Por pagar" todavía dice "No tienes deudas por pagar.": la lista no se actualiza sola. |
| `CP-0008_03_por_pagar_aceptada.png` | 4 | Tras deslizar para actualizar: la deuda "Comida 98404", $250.00, Hugo Prueba, con estado **"Aceptada"**. Resultado esperado. |
| `CP-0008_..._final.png` | Fin | Estado final (Por pagar con la deuda aceptada). El estado `ACCEPTED` en el backend se verificó por API (adjunto en Allure). |

## Videos (`2026-12-06_19-01-09/videos/`)
Hay un video por prueba, con el mismo nombre que su prueba. Muestran la ejecución completa en el emulador: CP-0001, CP-0003 V1, V2 (acceso y idioma), V3 (acceso y idioma) y CP-0008.

Ninguna evidencia contiene contraseñas, tokens ni la clave JWT; la contraseña ficticia se reemplazó por `<contraseña-de-prueba>` en los logs.
