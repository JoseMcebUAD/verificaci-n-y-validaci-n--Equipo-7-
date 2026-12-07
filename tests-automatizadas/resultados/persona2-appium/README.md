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

## Resumen: qué captura va con qué prueba

| # | Captura | Caso | Prueba / variante | Paso | Resultado |
|---|---|---|---|---|---|
| 1 | `CP-0001_01_login.png` | CP-0001 Registro | Registro exitoso | 1. Abrir la app | Contexto |
| 2 | `CP-0001_02_formulario_lleno.png` | CP-0001 Registro | Registro exitoso | 2. Llenar el formulario | Contexto |
| 3 | `CP-0001_03_pantalla_principal.png` | CP-0001 Registro | Registro exitoso | 4. Cuenta creada | **PASÓ** |
| 4 | `CP-0001_Registro_exitoso_..._final.png` | CP-0001 Registro | Registro exitoso | Fin | **PASÓ** |
| 5 | `CP-0003_V1_pantalla_principal.png` | CP-0003 Login | V1 credenciales correctas | Sesión iniciada | **PASÓ** |
| 6 | `CP-0003_..._V1_..._final.png` | CP-0003 Login | V1 credenciales correctas | Fin | **PASÓ** |
| 7 | `CP-0003_V2_alerta_cerrada.png` | CP-0003 Login | V2 contraseña incorrecta | Alerta de rechazo | Acceso PASÓ / idioma FALLÓ |
| 8 | `CP-0003_V2_sin_sesion_tras_reinicio.png` | CP-0003 Login | V2 contraseña incorrecta | Sin sesión tras reiniciar | **PASÓ** |
| 9 | `CP-0003_..._V2_contrase_a_incorrecta_..._final.png` | CP-0003 Login | V2 acceso | Fin | **PASÓ** |
| 10 | `CP-0003_..._V2_el_mensaje_..._FALLO__final.png` | CP-0003 Login | V2 idioma del mensaje | Fin | **FALLÓ** (INC-P2-01) |
| 11 | `CP-0003_V3_alerta.png` | CP-0003 Login | V3 correo no registrado | Alerta de rechazo | Acceso PASÓ / idioma FALLÓ |
| 12 | `CP-0003_V3_sin_sesion_tras_reinicio.png` | CP-0003 Login | V3 correo no registrado | Sin sesión tras reiniciar | **PASÓ** |
| 13 | `CP-0003_..._V3_correo_no_registrado_..._final.png` | CP-0003 Login | V3 acceso | Fin | **PASÓ** |
| 14 | `CP-0003_..._V3_el_mensaje_..._FALLO__final.png` | CP-0003 Login | V3 idioma del mensaje | Fin | **FALLÓ** (INC-P2-01, INC-004) |
| 15 | `CP-0008_01_notificacion_pendiente.png` | CP-0008 Aceptar deuda | Deudor acepta | 2. Deuda pendiente | Contexto |
| 16 | `CP-0008_02_notificacion_atendida.png` | CP-0008 Aceptar deuda | Deudor acepta | 3. Tocar "Aceptar" | Contexto |
| 17 | `CP-0008_03a_por_pagar_sin_refrescar.png` | CP-0008 Aceptar deuda | Deudor acepta | 4. Lista sin actualizar | Observación OBS-P2-01 |
| 18 | `CP-0008_03_por_pagar_aceptada.png` | CP-0008 Aceptar deuda | Deudor acepta | 4. Estado "Aceptada" | **PASÓ** |
| 19 | `CP-0008_Aceptaci_n_..._final.png` | CP-0008 Aceptar deuda | Deudor acepta | Fin | **PASÓ** |

"Contexto" significa que la captura documenta un paso intermedio; la verificación la hace el paso que marca PASÓ o FALLÓ.

Todas las capturas están en `2026-12-06_19-01-09/capturas/` (ejecución final del 06-12-2026, 19:01 CST). Abajo aparece cada una con su descripción.

---

## CP-0001 · Registro exitoso de usuario en Android

**Qué se prueba:** que un usuario nuevo pueda crear su cuenta desde la app y llegue a la pantalla principal, sin que la contraseña aparezca en pantalla ni en el log de Android. Después se comprueba por API que la cuenta nueva puede iniciar sesión.
**Resultado del caso: PASÓ.**

### Captura 1 · CP-0001 · Paso 1: app abierta en el login
Archivo: `CP-0001_01_login.png`. La app de pruebas recién abierta (datos borrados) en la pantalla "Iniciar sesión". Desde aquí la prueba toca el enlace para registrarse.

<img src="2026-12-06_19-01-09/capturas/CP-0001_01_login.png" width="260" alt="CP-0001 paso 1: pantalla de inicio de sesión">

### Captura 2 · CP-0001 · Paso 2: formulario de registro lleno
Archivo: `CP-0001_02_formulario_lleno.png`. El formulario "Crear cuenta" con nombre, apellido, teléfono y un correo único de prueba; la contraseña se ve oculta (puntos) y la casilla de políticas está marcada.

<img src="2026-12-06_19-01-09/capturas/CP-0001_02_formulario_lleno.png" width="260" alt="CP-0001 paso 2: formulario de registro lleno">

### Captura 3 · CP-0001 · Paso 4: cuenta creada (resultado esperado)
Archivo: `CP-0001_03_pantalla_principal.png`. Después de tocar "Crear Cuenta", la app entra a la pantalla principal de deudas con las pestañas "Por pagar" y "Por cobrar". **PASÓ.**

<img src="2026-12-06_19-01-09/capturas/CP-0001_03_pantalla_principal.png" width="260" alt="CP-0001 paso 4: pantalla principal de deudas">

### Captura 4 · CP-0001 · Fin de la prueba
Archivo: `CP-0001_Registro_exitoso_en_Android_-_CP-0001_crea_la_cuenta_..._final.png`. Estado de la pantalla al terminar la prueba: sigue en la pantalla principal. **PASÓ.**

<img src="2026-12-06_19-01-09/capturas/CP-0001_Registro_exitoso_en_Android_-_CP-0001_crea_la_cuenta_muestra_la_pantalla_principal_de_deudas_y_no_expone_la_cont__final.png" width="260" alt="CP-0001 fin: pantalla principal">

---

## CP-0003 · Inicio de sesión en Android

**Qué se prueba:** V1, con credenciales correctas se entra a la app; V2, con contraseña incorrecta se rechaza el acceso; V3, con un correo no registrado se rechaza el acceso. En V2 y V3 se revisa también que el mensaje esté en español.
**Resultado del caso:** el control de acceso funciona (V1, V2 y V3 **PASARON**), pero los mensajes de rechazo están en inglés (V2 y V3 idioma **FALLARON**, INC-P2-01). Además V2 y V3 muestran mensajes distintos (INC-004).

### Captura 5 · CP-0003 · V1 credenciales correctas: sesión iniciada
Archivo: `CP-0003_V1_pantalla_principal.png`. Con correo y contraseña correctos la app entra a la pantalla principal de deudas. **PASÓ.**

<img src="2026-12-06_19-01-09/capturas/CP-0003_V1_pantalla_principal.png" width="260" alt="CP-0003 V1: pantalla principal tras iniciar sesión">

### Captura 6 · CP-0003 · V1 · Fin de la prueba
Archivo: `CP-0003_Inicio_de_sesi_n_en_Android_-_CP-0003_V1_credenciales_correctas_..._final.png`. Estado al terminar V1: pantalla principal. **PASÓ.**

<img src="2026-12-06_19-01-09/capturas/CP-0003_Inicio_de_sesi_n_en_Android_-_CP-0003_V1_credenciales_correctas_inician_sesi_n_y_muestran_la_pantalla_principal__final.png" width="260" alt="CP-0003 V1 fin">

### Captura 7 · CP-0003 · V2 contraseña incorrecta: alerta de rechazo
Archivo: `CP-0003_V2_alerta_cerrada.png`. **Ojo con el nombre:** la captura muestra la alerta **abierta** (se tomó justo antes de cerrarla). Título "Inicio de sesión fallido" y mensaje **"bad credentials"**, en inglés. El acceso se rechazó (correcto), pero el mensaje no está en español (INC-P2-01).

<img src="2026-12-06_19-01-09/capturas/CP-0003_V2_alerta_cerrada.png" width="260" alt="CP-0003 V2: alerta 'bad credentials'">

### Captura 8 · CP-0003 · V2: sin sesión después de reiniciar
Archivo: `CP-0003_V2_sin_sesion_tras_reinicio.png`. Se cerró la alerta y se reinició la app: sigue en "Iniciar sesión", así que no quedó ninguna sesión abierta. **PASÓ.**

<img src="2026-12-06_19-01-09/capturas/CP-0003_V2_sin_sesion_tras_reinicio.png" width="260" alt="CP-0003 V2: login tras reiniciar, sin sesión">

### Captura 9 · CP-0003 · V2 acceso · Fin de la prueba
Archivo: `CP-0003_Inicio_de_sesi_n_en_Android_-_CP-0003_V2_contrase_a_incorrecta_..._final.png`. Estado al terminar la prueba de acceso de V2: pantalla de login, sin sesión. **PASÓ.**

<img src="2026-12-06_19-01-09/capturas/CP-0003_Inicio_de_sesi_n_en_Android_-_CP-0003_V2_contrase_a_incorrecta_rechaza_el_acceso_sin_abrir_sesi_n__final.png" width="260" alt="CP-0003 V2 acceso fin">

### Captura 10 · CP-0003 · V2 idioma del mensaje · Fin (FALLÓ)
Archivo: `CP-0003_Inicio_de_sesi_n_en_Android_-_CP-0003_V2_el_mensaje_de_rechazo_est_en_espa_ol__FALLO__final.png`. Estado al terminar la prueba de idioma de V2: pantalla de login. La prueba **FALLÓ** porque el mensaje leído fue "bad credentials" (en inglés); el texto exacto está en el adjunto de Allure y la alerta se ve en la captura 7. Defecto INC-P2-01.

<img src="2026-12-06_19-01-09/capturas/CP-0003_Inicio_de_sesi_n_en_Android_-_CP-0003_V2_el_mensaje_de_rechazo_est_en_espa_ol__FALLO__final.png" width="260" alt="CP-0003 V2 idioma fin (falló)">

### Captura 11 · CP-0003 · V3 correo no registrado: alerta de rechazo
Archivo: `CP-0003_V3_alerta.png`. Alerta "Inicio de sesión fallido" con el mensaje **"the account with the provided email does not exist."**. El acceso se rechazó (correcto), pero el mensaje está en inglés (INC-P2-01) y revela que el correo no existe, distinto de V2 (INC-004).

<img src="2026-12-06_19-01-09/capturas/CP-0003_V3_alerta.png" width="260" alt="CP-0003 V3: alerta de correo no existente">

### Captura 12 · CP-0003 · V3: sin sesión después de reiniciar
Archivo: `CP-0003_V3_sin_sesion_tras_reinicio.png`. Después de cerrar la alerta y reiniciar la app sigue la pantalla de login: no se abrió sesión. **PASÓ.**

<img src="2026-12-06_19-01-09/capturas/CP-0003_V3_sin_sesion_tras_reinicio.png" width="260" alt="CP-0003 V3: login tras reiniciar, sin sesión">

### Captura 13 · CP-0003 · V3 acceso · Fin de la prueba
Archivo: `CP-0003_Inicio_de_sesi_n_en_Android_-_CP-0003_V3_correo_no_registrado_..._final.png`. Estado al terminar la prueba de acceso de V3: login, sin sesión. **PASÓ.**

<img src="2026-12-06_19-01-09/capturas/CP-0003_Inicio_de_sesi_n_en_Android_-_CP-0003_V3_correo_no_registrado_rechaza_el_acceso_sin_abrir_sesi_n__final.png" width="260" alt="CP-0003 V3 acceso fin">

### Captura 14 · CP-0003 · V3 idioma del mensaje · Fin (FALLÓ)
Archivo: `CP-0003_Inicio_de_sesi_n_en_Android_-_CP-0003_V3_el_mensaje_de_rechazo_est_en_espa_ol__FALLO__final.png`. Estado al terminar la prueba de idioma de V3: pantalla de login. **FALLÓ** porque el mensaje fue "the account with the provided email does not exist." (ver captura 11). Defectos INC-P2-01 e INC-004.

<img src="2026-12-06_19-01-09/capturas/CP-0003_Inicio_de_sesi_n_en_Android_-_CP-0003_V3_el_mensaje_de_rechazo_est_en_espa_ol__FALLO__final.png" width="260" alt="CP-0003 V3 idioma fin (falló)">

---

## CP-0008 · Aceptar una deuda pendiente en Android

**Qué se prueba:** el acreedor (Hugo Prueba) crea por API una deuda para el deudor (Irene Prueba), que queda PENDING. El deudor entra a la app, acepta la deuda desde Notificaciones y se comprueba que aparece como "Aceptada" en "Por pagar" y como `ACCEPTED` en la API.
**Resultado del caso: PASÓ**, con la observación OBS-P2-01 (la lista "Por pagar" no se actualiza sola).

### Captura 15 · CP-0008 · Paso 2: deuda pendiente en Notificaciones
Archivo: `CP-0008_01_notificacion_pendiente.png`. El deudor ve en Notificaciones la deuda "Comida 98404" de $250.00 del acreedor Hugo Prueba, todavía pendiente, con los botones "Aceptar" y "Rechazar".

<img src="2026-12-06_19-01-09/capturas/CP-0008_01_notificacion_pendiente.png" width="260" alt="CP-0008 paso 2: notificación de deuda pendiente">

### Captura 16 · CP-0008 · Paso 3: después de tocar "Aceptar"
Archivo: `CP-0008_02_notificacion_atendida.png`. Tras tocar "Aceptar", la deuda desaparece de Notificaciones porque ya fue atendida.

<img src="2026-12-06_19-01-09/capturas/CP-0008_02_notificacion_atendida.png" width="260" alt="CP-0008 paso 3: notificación atendida">

### Captura 17 · CP-0008 · Paso 4: "Por pagar" sin actualizar (observación)
Archivo: `CP-0008_03a_por_pagar_sin_refrescar.png`. Al abrir "Por pagar" justo después de aceptar, la app dice "No tienes deudas por pagar.", aunque en la base de datos la deuda ya está ACCEPTED. La lista no se actualiza sola. Observación **OBS-P2-01**.

<img src="2026-12-06_19-01-09/capturas/CP-0008_03a_por_pagar_sin_refrescar.png" width="260" alt="CP-0008 paso 4: Por pagar vacío sin refrescar">

### Captura 18 · CP-0008 · Paso 4: deuda "Aceptada" (resultado esperado)
Archivo: `CP-0008_03_por_pagar_aceptada.png`. Después de deslizar hacia abajo para actualizar aparece la deuda "Comida 98404", $250.00, acreedor Hugo Prueba, con estado **"Aceptada"**. **PASÓ.**

<img src="2026-12-06_19-01-09/capturas/CP-0008_03_por_pagar_aceptada.png" width="260" alt="CP-0008 paso 4: deuda con estado Aceptada">

### Captura 19 · CP-0008 · Fin de la prueba
Archivo: `CP-0008_Aceptaci_n_de_deuda_pendiente_en_Android_-_CP-0008_..._final.png`. Estado final: "Por pagar" con la deuda aceptada. El estado `ACCEPTED` en el backend se verificó por API (la respuesta está adjunta en Allure). **PASÓ.**

<img src="2026-12-06_19-01-09/capturas/CP-0008_Aceptaci_n_de_deuda_pendiente_en_Android_-_CP-0008_el_deudor_acepta_la_deuda_y_el_estado_pasa_a_ACCEPTED_en_la_a__final.png" width="260" alt="CP-0008 fin: deuda aceptada en Por pagar">

---


## Videos (`2026-12-06_19-01-09/videos/`)
Hay un video por prueba, con el mismo nombre que su prueba. Muestran la ejecución completa en el emulador: CP-0001, CP-0003 V1, V2 (acceso y idioma), V3 (acceso y idioma) y CP-0008.

Ninguna evidencia contiene contraseñas, tokens ni la clave JWT; la contraseña ficticia se reemplazó por `<contraseña-de-prueba>` en los logs.
