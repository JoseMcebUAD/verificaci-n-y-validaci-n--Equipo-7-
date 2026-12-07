# Informe de trabajo - Persona2

> Documento para entregarse a otra IA (o persona) que redactará el reporte general de ADA09 en Word.
> Todo lo escrito aquí es real y verificable en las rutas indicadas. Se usó IA (permitido por el profesor);
> la sección "Uso de IA" detalla qué hizo la IA y qué hizo el responsable. Debe mencionarse así en el reporte.
> No contiene contraseñas, tokens, claves JWT ni otros secretos. Rutas relativas a `ledgerly-pruebas/` salvo que se indique otra cosa.
>
> **Ubicación en el repositorio del equipo** (`JoseMcebUAD/verificaci-n-y-validaci-n--Equipo-7-`, rama `persona2-appium`):
> scripts en `tests-automatizadas/appium/`, evidencias en `tests-automatizadas/resultados/persona2-appium/`, este informe en `tests-automatizadas/Persona2.md`,
> `testID` aplicados en `Front-ledgerly-main/Front-ledgerly-main/src/`. Las pruebas se ejecutaron en la copia local `codigo/Front-ledgerly` (commit `2756265`), con los mismos cambios de `testID`.

## 1. Responsable y alcance
- Persona: Persona 2 - Eduardo Matos
- Actividades asignadas: pruebas funcionales Android con Appium (UiAutomator2 + WebdriverIO) de CP-0001 (registro), CP-0003 (inicio de sesión, 3 variantes) y CP-0008 (aceptación de deuda pendiente); generar e instalar un APK propio de pruebas (sin Expo Go); emulador Android 10 (API 29); agregar `testID` estables en el front.
- Fecha: 06-12-2026 (ejecución final válida: 19:01:09 CST, carpeta `2026-12-06_19-01-09`)
- Rama y commit probado:
  - Front-ledgerly (`codigo/Front-ledgerly`): rama `persona2-appium`, commit `2756265` (base `main` `c65921d`). Commit solo local; después se reescribió como `9e574b4` solo para cambiar el mensaje (mismo contenido). En el repo del equipo los mismos cambios están en el commit `a8326d0` de la rama `persona2-appium`.
  - Ledgerly-back (`codigo/Ledgerly-back`): rama `main`, commit `1ea4a4d`, sin cambios.
  - APK probado: `tests-automatizadas/appium/apk/ledgerly-test.apk`, SHA-256 `96e41f6f3d5af46b5baf4b5427436b193df77144a64005cbed6ca6c56b153ab0`.

### Uso de IA (declaración)
Se usó un asistente de IA para programación, que trabajó sobre el repositorio real en la computadora del responsable, con su autorización y bajo su supervisión. El uso de IA está permitido en ADA09 siempre que se declare qué hizo.

Qué hizo la IA:
- Inspeccionó el repositorio (front, backend, pruebas existentes y guía de entorno) y el plan ADA09.
- Preparó el entorno: descargó la imagen de Android 10 y las herramientas del SDK, creó el emulador `Ledgerly_Pixel_API29`, creó la base aislada `ledgerly_test`, arrancó el backend con una clave JWT temporal e instaló Appium, UiAutomator2 y WebdriverIO de forma local.
- Agregó los `testID` en el front (rama `persona2-appium`, commit `2756265`) sin cambiar el comportamiento.
- Escribió los scripts de compilación del APK y de ejecución, y las pruebas automatizadas de CP-0001, CP-0003 y CP-0008 (§3).
- Ejecutó las pruebas en el emulador: una primera ejecución, en la que corrigió dos errores de la propia prueba (§6), y la ejecución final.
- Revisó las evidencias (capturas, jerarquías de pantalla, base de datos) para diagnosticar los fallos. Quitó la contraseña ficticia de los logs y redactó este informe.

Qué hizo el responsable (Eduardo Matos):
- Asignó la tarea y decidió el alcance: carpeta de trabajo, emulador Android 10, rama propia, solo documentar los defectos sin corregir el producto y apagar los servicios al terminar.
- Autorizó las descargas, la instalación y la ejecución en su equipo.
- Revisa los resultados antes de entregarlos al equipo.

Sobre los resultados: los estados PASÓ y FALLÓ salen de las verificaciones automáticas de cada prueba (aserciones) y de las evidencias guardadas. La IA no inventó ni ajustó resultados. El equipo debe revisarlos y validarlos antes del reporte final.

## 2. Entorno utilizado
- Sistema operativo: macOS 15.4.1 (24E263), Apple Silicon (arm64).
- Versiones de herramientas:
  - Appium 4.0.2 (instalado localmente en `tests-automatizadas/appium`, no global) con driver UiAutomator2 10.6.0.
  - WebdriverIO 9.32.0 (`@wdio/cli`, `@wdio/local-runner`, `@wdio/mocha-framework`, `@wdio/spec-reporter`, `@wdio/allure-reporter`, `@wdio/junit-reporter`), TypeScript.
  - Node v26.8.1, Java OpenJDK 21.0.13 (Homebrew `openjdk@21`), Allure 2.46.2.
  - Android SDK: build-tools 36.0.0, platform android-36, NDK 27.1.12297006, CMake 3.22.1, system image `android-29;google_apis;arm64-v8a`.
  - Expo SDK 54 / React Native 0.81.5 (del proyecto), compilado con Gradle (`assembleRelease`).
- Backend/frontend y base de datos:
  - Backend Ledgerly-back (Spring Boot, Java 21) en `http://localhost:8080/api`, arrancado con `./gradlew bootRun`.
  - Base de datos aislada `ledgerly_test` en MySQL 8.4.11 local (no la base `ledgerly` de pruebas manuales, no producción). El equipo usa 8.0.41 en el plan; se usó 8.4.11 porque es la instalada.
  - Clave JWT de prueba generada al arrancar (`openssl rand -base64 48`, 384 bits) por variable de entorno `JWT_SECRET`; no se escribió en ningún archivo. El backend arrancó sin `WeakKeyException` ("Started AppBackApplication in 15.927 seconds"). Los errores de conexión a MongoDB del arranque no afectan estos casos.
  - App apuntando a `http://10.0.2.2:8080/api` (la Mac vista desde el emulador), fijado en el APK con `EXPO_PUBLIC_API_URL`.
- Emulador:
  - AVD `Ledgerly_Pixel_API29` (perfil `pixel_4`), modelo reportado "Android SDK built for arm64", Android 10 (API 29), ABI arm64-v8a, Google APIs, sin Play Store.
  - Ejecutado en modo headless: `-no-window -no-audio -no-boot-anim -no-snapshot-save -gpu swiftshader_indirect`.
- App bajo prueba: APK release propio `com.frontledgerly` versión 1.0.0 (versionCode 1), JavaScript embebido (no usa Metro ni Expo Go), solo arm64-v8a, 39.9 MB.

## 3. Archivos creados o modificados
| Archivo | Acción | Descripción |
|---|---|---|
| `codigo/Front-ledgerly/src/components/Button.tsx` | Modificado | Props opcionales `testID` y `accessibilityLabel` pasadas al `Pressable`; `accessibilityRole="button"`; si no se da etiqueta se usa el `title`. Sin cambio de comportamiento. |
| `codigo/Front-ledgerly/src/app/(auth)/login.tsx` | Modificado | `testID`: `login-screen`, `login-email`, `login-password`, `login-submit`, `login-go-signup`. |
| `codigo/Front-ledgerly/src/app/(auth)/signup.tsx` | Modificado | `testID`: `signup-screen`, `signup-first-name`, `signup-last-name`, `signup-phone`, `signup-email`, `signup-password`, `signup-accept-policy` (con `accessibilityRole="checkbox"` y estado `checked`), `signup-submit`. |
| `codigo/Front-ledgerly/src/app/(app)/(tabs)/_layout.tsx` | Modificado | `tabBarButtonTestID`: `tab-debts`, `tab-groups`, `tab-friends`, `tab-notifications`, `tab-profile`. |
| `codigo/Front-ledgerly/src/app/(app)/(tabs)/debts/_layout.tsx` | Modificado | `testID` `debts-screen` (pantalla principal de deudas) y pestañas `debts-tab-payable` ("Por pagar") y `debts-tab-receivable` ("Por cobrar"). |
| `codigo/Front-ledgerly/src/app/(app)/(tabs)/debts/payable.tsx` / `receivable.tsx` | Modificado | `testID` de las listas: `payable-list`, `receivable-list`. |
| `codigo/Front-ledgerly/src/components/debts/debtCard.tsx` | Modificado | `testID` por deuda: `debt-card-<id>`, `debt-title-<id>`, `debt-status-<id>`. |
| `codigo/Front-ledgerly/src/components/debts/NotificationDebtCard.tsx` | Modificado | `testID`: `notification-debt-<id>`, `debt-accept-<id>`, `debt-reject-<id>`. |
| `codigo/Front-ledgerly/src/app/(app)/(tabs)/notifications/index.tsx` | Modificado | `testID` `notifications-screen`. |
| `tests-automatizadas/appium/package.json`, `tsconfig.json`, `.gitignore` | Creado | Proyecto de pruebas Appium (dependencias locales). |
| `tests-automatizadas/appium/wdio.conf.ts` | Creado | Configuración WebdriverIO + UiAutomator2; estado limpio por prueba (`clearApp`), video por prueba, captura final, jerarquía XML al fallar, reportes Allure y JUnit. |
| `tests-automatizadas/appium/test/support/api.ts` | Creado | Preparación/verificación por API: registro con correo y teléfono únicos, amistad, deuda entre usuarios, consulta de deuda. |
| `tests-automatizadas/appium/test/support/ui.ts` | Creado | Selectores por `resource-id` (testID), lectura de alertas nativas, capturas de pasos. |
| `tests-automatizadas/appium/test/specs/cp0001-registro.e2e.ts` | Creado | CP-0001. |
| `tests-automatizadas/appium/test/specs/cp0003-login.e2e.ts` | Creado | CP-0003 V1, V2, V3 (acceso y, aparte, idioma del mensaje). |
| `tests-automatizadas/appium/test/specs/cp0008-aceptar-deuda.e2e.ts` | Creado | CP-0008. |
| `tests-automatizadas/appium/scripts/build-apk.sh` | Creado | Genera el APK de pruebas reproduciblemente (ver §7 y §6 INC-P2-03). |
| `tests-automatizadas/appium/scripts/run-tests.sh` | Creado | Levanta Appium con log, captura logcat, registra el entorno, corre la suite y elimina la contraseña ficticia de los logs guardados. |
| `tests-automatizadas/Persona2.md` | Creado | Este informe. |

Notas:
- Los cambios del front son solo identificadores de prueba y etiquetas de accesibilidad; no se cambió lógica, textos ni estilos. Están en el commit `2756265` de la rama `persona2-appium`.
- `expo prebuild` reescribe `app.json` y `package.json` del front; se restauraron con `git checkout` y el script ahora los respalda y restaura solo. La carpeta generada `codigo/Front-ledgerly/android/` está en `.gitignore`.
- No se modificó código del backend ni de otras personas (Persona1/3/4).

## 4. Pruebas ejecutadas
Ejecución final válida `2026-12-06_19-01-09`. Duración total de la suite: 151 s (2 min 29 s según WebdriverIO).

| ID | Herramienta | Resultado | Duración | Evidencia |
|---|---|---|---|---|
| CP-0001 Registro exitoso | Appium UiAutomator2 + WebdriverIO | PASÓ | 20.5 s | capturas `CP-0001_01..03`, video CP-0001 |
| CP-0003 V1 Credenciales correctas | Appium UiAutomator2 + WebdriverIO | PASÓ | 10.9 s | `CP-0003_V1_pantalla_principal.png`, video |
| CP-0003 V2 Contraseña incorrecta: acceso rechazado | Appium UiAutomator2 + WebdriverIO | PASÓ | 36.6 s | `CP-0003_V2_alerta_cerrada.png`, `CP-0003_V2_sin_sesion_tras_reinicio.png`, video |
| CP-0003 V2 Mensaje de rechazo en español | Appium UiAutomator2 + WebdriverIO | FALLÓ | 2.8 s | adjunto Allure "Mensaje evaluado", captura `..._V2_el_mensaje..._FALLO__final.png` |
| CP-0003 V3 Correo no registrado: acceso rechazado | Appium UiAutomator2 + WebdriverIO | PASÓ | 35.9 s | `CP-0003_V3_alerta.png`, `CP-0003_V3_sin_sesion_tras_reinicio.png`, video |
| CP-0003 V3 Mensaje de rechazo en español | Appium UiAutomator2 + WebdriverIO | FALLÓ | 2.8 s | adjuntos Allure "Mensaje evaluado" e "INC-004 · comparación V2 vs V3" |
| CP-0008 Aceptación de deuda pendiente | Appium UiAutomator2 + WebdriverIO + verificación API | PASÓ (con observación OBS-P2-01) | 25.5 s | capturas `CP-0008_01..03`, `CP-0008_03a_por_pagar_sin_refrescar.png`, video |

Resumen por caso (como lo pide el plan):
- **CP-0001: PASÓ.**
- **CP-0003: FALLÓ parcialmente.** Las tres variantes se comportan bien en seguridad (solo las credenciales correctas entran; las inválidas no abren sesión ni muestran contenido privado), pero en V2 y V3 el mensaje no está en español, que es un resultado esperado del plan.
- **CP-0008: PASÓ**, con la observación OBS-P2-01 (la lista "Por pagar" no se refresca sola).

## 5. Detalle de cada prueba

### CP-0001 · Registro exitoso en Android
- Objetivo: con datos válidos, la cuenta se crea y se muestra la pantalla principal de deudas, sin exponer la contraseña (CU-01, EC-01).
- Preparación/datos: app limpia (`mobile: clearApp`). Nombre "Ana", apellido "Prueba", correo único `ledgerly.p2cp0001.<marca de tiempo>@example.com`, teléfono único de 10 dígitos que empieza con 99 (código +52 fijo en la app) y la contraseña ficticia del equipo (no se reproduce aquí). El correo y el teléfono exactos usados están en los parámetros de la prueba en Allure.
- Pasos automatizados:
  1. Esperar la pantalla de login (`login-email`) y tocar "Regístrate" (`login-go-signup`).
  2. Llenar `signup-first-name`, `signup-last-name`, `signup-phone`, `signup-email`, `signup-password`; ocultar teclado; marcar `signup-accept-policy`.
  3. Verificar que la contraseña no aparece en la jerarquía accesible de la pantalla (page source).
  4. Tocar "Crear Cuenta" (`signup-submit`) y esperar la condición observable `debts-screen` (máx. 45 s); verificar que no hay alerta de error y que se ve la pestaña "Por pagar".
  5. Verificar que la contraseña no aparece en la pantalla principal ni en el logcat del dispositivo.
  6. Verificar por API que la cuenta quedó persistida (login HTTP 200) y que la respuesta no contiene la contraseña.
- Resultado esperado: cuenta creada, pantalla principal de deudas visible, contraseña no expuesta.
- Resultado obtenido: todo se cumplió. La pantalla principal ("Por pagar" / "Por cobrar") apareció tras el registro; la contraseña no apareció en pantalla, elementos accesibles, logcat ni respuesta de la API; login posterior HTTP 200.
- Estado: PASÓ
- Evidencia: `resultados/persona2-appium/2026-12-06_19-01-09/capturas/CP-0001_01_login.png`, `CP-0001_02_formulario_lleno.png`, `CP-0001_03_pantalla_principal.png`; video en `videos/CP-0001_...mp4`; Allure.

### CP-0003 · Inicio de sesión en Android (3 variantes)
- Objetivo: solo la combinación correcta permite iniciar sesión; las inválidas muestran un mensaje claro en español y no abren sesión (CU-02, EC-03).
- Preparación/datos: por API se registra una cuenta nueva "Bruno Prueba" con correo único `ledgerly.p2cp0003.<marca>@example.com`. V2 usa ese correo con una contraseña incorrecta ficticia. V3 usa un correo no registrado único `ledgerly.noexiste.<marca>@example.com`. Cada variante arranca con la app limpia.
- Pasos automatizados (por variante): escribir correo y contraseña en `login-email` / `login-password`, ocultar teclado, tocar `login-submit`.
  - V1: esperar `debts-screen` y la pestaña `tab-debts`.
  - V2 y V3: esperar la alerta nativa, leer título y mensaje, cerrar con "OK"; comprobar que sigue el login y que no existen `debts-screen` ni `tab-debts`; reiniciar la app (terminar y abrir) y comprobar que no quedó una sesión guardada (vuelve el login, no aparece contenido privado). En una prueba separada se evalúa si el mensaje está en español.
  - Criterio de "en español": el texto del mensaje no debe contener palabras en inglés como `the, bad, credentials, does not, exist, provided, account, invalid, not found` (expresión `PATRON_INGLES` en `test/support/ui.ts`).
- Resultado esperado: V1 entra; V2 y V3 se rechazan con mensaje claro en español y sin sesión.
- Resultado obtenido:
  - V1: inició sesión y mostró la pantalla principal. **PASÓ.**
  - V2 acceso: rechazado, sin sesión ni contenido privado, tampoco tras reiniciar la app. **PASÓ.** Alerta mostrada: título "Inicio de sesión fallido", mensaje **"bad credentials"**. API: HTTP 401.
  - V2 idioma: el mensaje "bad credentials" está en inglés. **FALLÓ.**
  - V3 acceso: rechazado, sin sesión ni contenido privado, tampoco tras reiniciar la app. **PASÓ.** Alerta: título "Inicio de sesión fallido", mensaje **"the account with the provided email does not exist."**. API: HTTP 404.
  - V3 idioma: mensaje en inglés. **FALLÓ.**
  - INC-004 (registro solicitado por el plan): **se mantiene la diferencia**. Contraseña incorrecta → HTTP 401 "bad credentials"; correo no registrado → HTTP 404 "the account with the provided email does not exist.". La app muestra el texto del backend tal cual, así que en Android también se distingue si un correo está registrado (enumeración de cuentas).
- Estado: V1 PASÓ · V2 acceso PASÓ · V2 idioma FALLÓ · V3 acceso PASÓ · V3 idioma FALLÓ. Estado global del caso: FALLÓ (por el idioma del mensaje).
- Evidencia: `capturas/CP-0003_V1_pantalla_principal.png`, `CP-0003_V2_alerta_cerrada.png` (alerta visible, tomada antes de cerrarla), `CP-0003_V2_sin_sesion_tras_reinicio.png`, `CP-0003_V3_alerta.png`, `CP-0003_V3_sin_sesion_tras_reinicio.png`, capturas `..._FALLO__final.png`, jerarquías XML en `fuente-pantalla/`, videos; Allure (adjuntos "Mensaje mostrado", "Mensaje evaluado", "INC-004 · comparación V2 vs V3"); `logs/wdio-consola.log` (línea `INC-004 V2=... V3=...`).

### CP-0008 · Aceptación de deuda pendiente en Android
- Objetivo: el deudor acepta una deuda `PENDING` y el estado cambia a `ACCEPTED` en la app y en el backend (CU-10, EC-37).
- Preparación/datos (por API, independiente de otras pruebas): registrar acreedor "Hugo Prueba" y deudor "Irene Prueba" con correos/teléfonos únicos; amistad (`POST /friends/{id}`); el acreedor crea una deuda entre usuarios "Comida <número>", $250.00 MXN (25000 centavos), rol acreedor; se verifica por API que el estado inicial es `PENDING`.
- Pasos automatizados:
  1. Iniciar sesión en Android como deudor y esperar `debts-screen`.
  2. Abrir la pestaña Notificaciones (`tab-notifications`), que es donde la app lista las deudas `PENDING` que el deudor puede aceptar o rechazar; esperar la tarjeta `notification-debt-<id>`.
  3. Tocar "Aceptar" (`debt-accept-<id>`) y esperar a que la tarjeta desaparezca de Notificaciones.
  4. Ir a Deudas › Por pagar. Si la deuda no aparece en 10 s, se registra OBS-P2-01 y se desliza hacia abajo para actualizar (gesto de usuario, `RefreshControl`). Esperar `debt-status-<id>` con texto "Aceptada" (`DebtStatusText.ACCEPTED`).
  5. Consultar por API `GET /debt-between-users/{id}` como deudor: HTTP 200 y `status = ACCEPTED`.
- Resultado esperado: la deuda queda aceptada (`ACCEPTED`) en la app y en el backend.
- Resultado obtenido: la deuda apareció en Notificaciones y desapareció al aceptarla. En "Por pagar" no apareció hasta deslizar para actualizar (OBS-P2-01); después se mostró con estado "Aceptada". La API devolvió `ACCEPTED`. En la primera ejecución también se comprobó directamente en la base `ledgerly_test` (tabla `debt`) que la deuda quedó en `ACCEPTED`.
- Estado: PASÓ (con observación OBS-P2-01)
- Evidencia: `capturas/CP-0008_01_notificacion_pendiente.png`, `CP-0008_02_notificacion_atendida.png`, `CP-0008_03a_por_pagar_sin_refrescar.png`, `CP-0008_03_por_pagar_aceptada.png`; video; Allure (adjuntos "Estado inicial (API)", "Estado final (API)", "OBS-P2-01").
- Nota: el avance de ADA09 (15-11-2026) reportaba CP-0008 como "FALLA propuesto" en la ejecución manual con Expo Go. En esta ejecución automatizada sobre el APK y el commit indicados, el flujo de aceptación funcionó.

## 6. Defectos y hallazgos
| ID | Descripción | Severidad | Estado | Evidencia |
|---|---|---|---|---|
| INC-P2-01 (CP-0003) | Los mensajes de inicio de sesión fallido se muestran en inglés: "bad credentials" (contraseña incorrecta) y "the account with the provided email does not exist." (correo no registrado). La app muestra el `message` del backend sin traducir (`login.tsx` → `Alert.alert("Inicio de sesión fallido", error.message)`); solo el título está en español. | Media (usabilidad; la app está en español) | Abierto. Solo documentado, sin corrección (decisión del responsable: no cambiar el producto en esta tarea). | Allure CP-0003 V2/V3 "idioma"; capturas `CP-0003_V2_alerta_cerrada.png`, `CP-0003_V3_alerta.png` |
| INC-004 (confirmación en Android) | Respuestas distinguibles en login: 401 "bad credentials" frente a 404 "the account with the provided email does not exist.". En Android el texto distinto llega a la pantalla, lo que permite saber si un correo está registrado. | Media (seguridad, enumeración de cuentas) | Abierto. Se mantiene; corresponde a quien atienda INC-004. | Adjunto Allure "INC-004 · comparación V2 vs V3"; `logs/wdio-consola.log` |
| OBS-P2-01 (CP-0008) | Tras aceptar una deuda desde Notificaciones, la lista Deudas › Por pagar no se actualiza sola (mostraba "No tienes deudas por pagar."); la deuda aparece hasta deslizar para actualizar. Causa probable: `useDebts` carga al montar la pantalla y no vuelve a consultar al regresar a la pestaña. El backend sí guarda `ACCEPTED`. | Baja (refresco de interfaz) | Abierto, documentado. | `CP-0008_03a_por_pagar_sin_refrescar.png`; primera ejecución `2026-12-06_18-57-00` (fallo "La deuda no apareció en Por pagar") |
| INC-P2-03 (configuración del front) | `app.json` referencia `./assets/adaptive-icon.jpg`, que no existe en el repositorio; `expo prebuild` falla (ENOENT). Para el APK de pruebas se usó un `app.config.js` temporal que apunta a `./assets/img/bg_screen.jpg`; se borra al terminar el build y no se versiona. | Baja (build/configuración) | Abierto, documentado. | `resultados/persona2-appium/build-apk_2026-12-06.log`; `appium/scripts/build-apk.sh` |
| OBS-P2-02 (configuración) | El backend de pruebas es HTTP. Un APK release de Android 9+ bloquea HTTP sin cifrar, así que el script habilita `usesCleartextTraffic` solo en el manifiesto generado del APK de pruebas. No afecta el código versionado. | Informativa | Documentado. | `appium/scripts/build-apk.sh` |

Fallos de la propia prueba (no del producto) que se corrigieron antes de la ejecución final:
- Primera ejecución `2026-12-06_18-57-00`: CP-0003 V2/V3 no encontraban la alerta porque en el APK release el título usa el id `com.frontledgerly:id/alert_title` (AppCompat), no `android:id/alertTitle`. Se corrigió el selector y la alerta se detectó bien. En esa misma ejecución CP-0008 falló por OBS-P2-01 (la prueba esperaba que la lista se actualizara sola). La carpeta y los resultados de esa ejecución se conservan como evidencia.

## 7. Comandos ejecutados
```bash
# --- Entorno (una sola vez) ---
export JAVA_HOME=/opt/homebrew/opt/openjdk@21
yes | ~/Library/Android/sdk/cmdline-tools/latest/bin/sdkmanager --install \
  "system-images;android-29;google_apis;arm64-v8a" "platforms;android-36" "build-tools;36.0.0" \
  "ndk;27.1.12297006" "cmake;3.22.1"
echo no | ~/Library/Android/sdk/cmdline-tools/latest/bin/avdmanager create avd -n Ledgerly_Pixel_API29 \
  -k "system-images;android-29;google_apis;arm64-v8a" -d pixel_4 --force

# Base de datos aislada
/opt/homebrew/opt/mysql@8.4/bin/mysql.server start
/opt/homebrew/opt/mysql@8.4/bin/mysql -uroot -e "CREATE DATABASE IF NOT EXISTS ledgerly_test; \
  GRANT ALL PRIVILEGES ON ledgerly_test.* TO 'apiuser'@'localhost';"

# Emulador headless (Android 10)
~/Library/Android/sdk/emulator/emulator -avd Ledgerly_Pixel_API29 -no-window -no-audio -no-boot-anim \
  -no-snapshot-save -gpu swiftshader_indirect

# Backend contra ledgerly_test (JWT por variable de entorno, no versionado)
cd codigo/Ledgerly-back
export DB_SOURCE_LEDGERLY='jdbc:mysql://localhost:3306/ledgerly_test' DB_PASSWORD=<contraseña local de MySQL>
export JWT_SECRET=$(openssl rand -base64 48)
./gradlew bootRun --args='--file.upload-dir=<carpeta temporal>'

# --- Front: rama y testID ---
cd codigo/Front-ledgerly
git checkout -b persona2-appium
# (edición de testID en los 10 archivos de §3)
git commit -m "test(appium): agrega testID estables para CP-0001, CP-0003 y CP-0008"   # 2756265

# --- Appium/WebdriverIO (local, en tests-automatizadas/appium) ---
cd ledgerly-pruebas/tests-automatizadas/appium
npm i -D appium@latest webdriverio@9 @wdio/cli@9 @wdio/local-runner@9 @wdio/mocha-framework@9 \
  @wdio/spec-reporter@9 @wdio/allure-reporter@9 @wdio/junit-reporter@9 typescript tsx @types/mocha @types/node
APPIUM_HOME=./.appium npx appium driver install uiautomator2

# --- APK de pruebas (sin Expo Go) ---
./scripts/build-apk.sh
#   = EXPO_PUBLIC_API_URL=http://10.0.2.2:8080/api npx expo prebuild --platform android --clean --no-install
#     + usesCleartextTraffic en el manifiesto generado
#     + cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
#     + copia a apk/ledgerly-test.apk y SHA-256
# (En esta sesión el último paso de copia se hizo a mano porque el script se editó mientras corría:)
cp ../../../codigo/Front-ledgerly/android/app/build/outputs/apk/release/app-release.apk apk/ledgerly-test.apk
git -C ../../../codigo/Front-ledgerly checkout -- app.json package.json   # revertir cambios de prebuild

# Verificación rápida de instalación y testID
~/Library/Android/sdk/platform-tools/adb install -r apk/ledgerly-test.apk

# --- Ejecución de las pruebas ---
./scripts/run-tests.sh          # 1.ª ejecución: 2026-12-06_18-57-00 (fallos de la prueba, corregidos)
./scripts/run-tests.sh          # ejecución final: 2026-12-06_19-01-09

# --- Reporte Allure de Persona 2 ---
cd ..
allure generate allure-results/persona2-appium --clean --single-file -o resultados/persona2-appium/allure-report
```

## 8. Resultados y métricas
- Total: 7 pruebas automatizadas que cubren 3 casos (CP-0001: 1 · CP-0003: 5, contando V1, V2 y V3 con el idioma evaluado aparte · CP-0008: 1). Allure muestra los mismos 7 resultados.
- Pasadas: 5 de 7 (CP-0001, CP-0003 V1, CP-0003 V2 acceso, CP-0003 V3 acceso, CP-0008).
- Fallidas: 2 (CP-0003 V2 idioma, CP-0003 V3 idioma), ambas por defecto del producto (INC-P2-01).
- No ejecutadas: 0. Bloqueadas: 0.
- Por caso: CP-0001 PASÓ · CP-0003 FALLÓ (idioma de mensajes; el control de acceso pasa) · CP-0008 PASÓ con observación.
- Cobertura: no aplica (pruebas E2E en Android).
- Hallazgos: 2 abiertos de severidad media (INC-P2-01, INC-004), 1 bajo (OBS-P2-01), 1 bajo de configuración (INC-P2-03), 1 informativo (OBS-P2-02).
- Duración de la suite final: 151 s.

## 9. Pendientes y bloqueos
- Qué falta:
  - Integrar `allure-results/persona2-appium` en el reporte Allure consolidado (Persona 4). Los resultados ya llevan las etiquetas `testId` (CP-0001/CP-0003/CP-0008), `tool`, `responsable`, `layer`, `severity` y `feature`.
  - Revisar e integrar la rama `persona2-appium` del front (commit `2756265`, sin push) en la rama del equipo; Persona 1 puede reutilizar los mismos `testID` en Playwright Web.
  - Corregir INC-P2-01 (mensajes en español) e INC-004 (respuesta uniforme de login) y volver a correr `./scripts/run-tests.sh`.
  - Opcional: refrescar las listas de deudas al volver a la pestaña (OBS-P2-01) y agregar `assets/adaptive-icon.jpg` o corregir `app.json` (INC-P2-03).
  - Alinear tres `testID` con `PETICION_TESTID.md` del equipo: `signup-submit` → `register-submit`, `debts-tab-payable` → `tab-por-pagar`, `debts-tab-receivable` → `tab-por-cobrar` (los demás coinciden: `login-email`, `login-password`, `login-submit`). No se renombraron porque la ejecución ya se había hecho con esos IDs; renombrarlos obliga a regenerar el APK y repetir la suite.
- Por qué: las correcciones del producto quedaron fuera del alcance de Persona 2 por decisión del responsable (solo documentar).
- Qué se necesita para continuar: backend arrancado contra `ledgerly_test` con `JWT_SECRET` por variable de entorno, emulador `Ledgerly_Pixel_API29` encendido y, si cambia el front, regenerar el APK con `./scripts/build-apk.sh`.

## 10. Conclusión
- Qué quedó completado: APK propio de pruebas (sin Expo Go), emulador Android 10 (API 29), Appium 4 + UiAutomator2, `testID` estables en el front, y automatización y ejecución real de CP-0001, CP-0003 (3 variantes) y CP-0008 con evidencias (capturas, videos, logs de Appium/logcat/WebdriverIO, JUnit y Allure).
- Resultados: registro y aceptación de deuda funcionan en Android. El login rechaza correctamente las credenciales inválidas, pero muestra los errores en inglés y deja distinguir si un correo existe (INC-004 sigue vigente).
- Qué no se pudo completar: nada del alcance de Persona 2 quedó sin ejecutar.
- Recomendaciones: traducir o mapear en el front los errores de login a un mensaje genérico en español (por ejemplo "Correo o contraseña incorrectos"), que además resolvería la parte visible de INC-004; unificar en el backend la respuesta 401 para ambos casos; refrescar las listas al enfocar la pestaña; corregir el ícono en `app.json`.

## 11. Rutas de evidencias
Carpeta base: `ledgerly-pruebas/tests-automatizadas/resultados/persona2-appium/`
- Logs (ejecución final `2026-12-06_19-01-09/`):
  - `logs/appium.log` (servidor Appium), `logs/logcat.txt` (Android), `logs/wdio-consola.log` (consola de la suite), `wdio-logs/` (logs por worker).
  - `entorno.txt` (fecha, AVD, Android, Appium, driver, WebdriverIO, Node, SHA-256 del APK, commits, duración).
  - `../build-apk_2026-12-06.log` (compilación del APK).
- Reportes:
  - Allure de Persona 2: `resultados/persona2-appium/allure-report/index.html` (archivo único; abrir en el navegador).
  - Resultados Allure crudos para el consolidado: `tests-automatizadas/allure-results/persona2-appium/` (solo la ejecución final; 7 resultados: 5 pasadas, 2 fallidas). Copia por ejecución: `2026-12-06_19-01-09/allure-results/` y, de la primera, `2026-12-06_18-57-00/allure-results/`.
  - JUnit: `2026-12-06_19-01-09/junit/junit-0-0.xml` (CP-0001), `junit-0-1.xml` (CP-0003), `junit-0-2.xml` (CP-0008).
- Capturas/videos/trazas:
  - `2026-12-06_19-01-09/capturas/` (19 PNG: pasos clave y estado final de cada prueba).
  - `2026-12-06_19-01-09/videos/` (7 MP4, uno por prueba; los de fallos llevan el sufijo `__FALLO`).
  - `2026-12-06_19-01-09/fuente-pantalla/` (jerarquía XML de la pantalla en las pruebas fallidas).
  - Primera ejecución (fallos de la prueba corregidos, se conserva como trazabilidad): `2026-12-06_18-57-00/`.
- Todas las evidencias se revisaron: no contienen la contraseña de prueba (reemplazada por `<contraseña-de-prueba>`), tokens ni la clave JWT.
- La contraseña ficticia de prueba del equipo (la misma de las fichas P02) solo aparece en el código de prueba `appium/test/support/api.ts`, `appium/test/specs/cp0003-login.e2e.ts` y en el paso de saneo de `appium/scripts/run-tests.sh`; no es una credencial real.
- Paquete para enviar al equipo: `tests-automatizadas/Persona2_evidencias_ADA09.zip` (este informe, evidencias, resultados Allure y código de las pruebas; 23.6 MB). El APK no se incluye por tamaño; se regenera con `appium/scripts/build-apk.sh`.
