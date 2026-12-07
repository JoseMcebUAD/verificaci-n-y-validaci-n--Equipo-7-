#!/usr/bin/env bash
# ADA09 · Persona 2 · Ejecuta CP-0001, CP-0003 y CP-0008 en el emulador Android 10 con Appium.
# Requisitos: emulador Ledgerly_Pixel_API29 encendido (adb devices), backend en http://localhost:8080/api
# con base ledgerly_test, y el APK generado por scripts/build-apk.sh.
set -uo pipefail
AQUI="$(cd "$(dirname "$0")/.." && pwd)"
export EJECUCION="${EJECUCION:-$(date '+%Y-%m-%d_%H-%M-%S')}"
SALIDA="$AQUI/../resultados/persona2-appium/$EJECUCION"
mkdir -p "$SALIDA/logs"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"; export ANDROID_SDK_ROOT="$ANDROID_HOME"
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@21}"
ADB="$ANDROID_HOME/platform-tools/adb"
cd "$AQUI"
# allure-results/persona2-appium guarda solo la última ejecución; cada ejecución conserva su copia en $SALIDA/allure-results
rm -rf "$AQUI/../allure-results/persona2-appium"

curl -s -o /dev/null "${LEDGERLY_API:-http://localhost:8080/api}/v3/api-docs" || { echo "El backend no responde"; exit 1; }
"$ADB" wait-for-device

# Datos del entorno para el informe (sin secretos)
{
  echo "fecha=$(date '+%d-%m-%Y %H:%M:%S %Z')"
  echo "emulador_avd=$("$ADB" emu avd name 2>/dev/null | head -1 | tr -d '\r')"
  echo "modelo=$("$ADB" shell getprop ro.product.model | tr -d '\r')"
  echo "android=$("$ADB" shell getprop ro.build.version.release | tr -d '\r') (API $("$ADB" shell getprop ro.build.version.sdk | tr -d '\r'))"
  echo "abi=$("$ADB" shell getprop ro.product.cpu.abi | tr -d '\r')"
  echo "appium=$(npx appium -v)"
  echo "uiautomator2=$(APPIUM_HOME=./.appium npx appium driver list --installed --json 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).uiautomator2.version)}catch{console.log("?")}})')"
  echo "webdriverio=$(npx wdio --version)"
  echo "node=$(node -v)"
  echo "apk_sha256=$(cut -d' ' -f1 apk/ledgerly-test.apk.sha256 2>/dev/null)"
  echo "repo_commit=$(git -C "$AQUI" rev-parse --short HEAD 2>/dev/null) ($(git -C "$AQUI" branch --show-current 2>/dev/null))"
} > "$SALIDA/entorno.txt"
cat "$SALIDA/entorno.txt"

APPIUM_HOME=./.appium npx appium --address 127.0.0.1 --port 4723 --log-timestamp --log-no-colors \
  --log "$SALIDA/logs/appium.log" > /dev/null 2>&1 &
APPIUM_PID=$!
trap 'kill $APPIUM_PID 2>/dev/null' EXIT
for i in $(seq 1 60); do curl -s http://127.0.0.1:4723/status >/dev/null && break; sleep 1; done

"$ADB" logcat -c
"$ADB" logcat -v time > "$SALIDA/logs/logcat.txt" 2>&1 &
LOGCAT_PID=$!

START=$(date +%s)
npx wdio run ./wdio.conf.ts "$@" 2>&1 | tee "$SALIDA/logs/wdio-consola.log"
CODE=${PIPESTATUS[0]}
echo "duracion_total_s=$(( $(date +%s) - START ))" >> "$SALIDA/entorno.txt"
kill $LOGCAT_PID 2>/dev/null
# Nunca dejar contraseñas en los logs guardados
grep -rlE "Prueba#2026|Incorrecta#2026" "$SALIDA" "$AQUI/../allure-results/persona2-appium" 2>/dev/null | while read f; do sed -i "" "s/Prueba#2026/<contraseña-de-prueba>/g; s/Incorrecta#2026/<contraseña-incorrecta>/g" "$f"; done
cp -R "$AQUI/../allure-results/persona2-appium" "$SALIDA/allure-results" 2>/dev/null
echo "Resultados: $SALIDA  (código de salida wdio: $CODE)"
exit $CODE
