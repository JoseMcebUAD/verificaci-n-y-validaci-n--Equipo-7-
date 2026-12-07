#!/usr/bin/env bash
# ADA09 · Persona 2 · Genera el APK de pruebas de Ledgerly (release, JS embebido, sin Expo Go).
# - API apuntando al backend local visto desde el emulador (10.0.2.2).
# - app.config.js TEMPORAL: app.json referencia ./assets/adaptive-icon.jpg, que no existe en el repo
#   (prebuild falla). Solo para este build se usa ./assets/img/bg_screen.jpg. Se borra al terminar.
# - Se habilita tráfico HTTP (cleartext) en el manifest generado, porque el backend de pruebas es http://.
# - android/ es generado y está en .gitignore del front.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")/.." && pwd)"
# Front: variable FRONT, o la copia del repo del equipo (Front-ledgerly-main/Front-ledgerly-main), o codigo/Front-ledgerly.
if [ -z "${FRONT:-}" ]; then
  for c in "$AQUI/../../Front-ledgerly-main/Front-ledgerly-main" "$AQUI/../../../codigo/Front-ledgerly"; do [ -d "$c/src" ] && FRONT="$c" && break; done
fi
FRONT="$(cd "$FRONT" && pwd)"
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@21}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export EXPO_PUBLIC_API_URL="${EXPO_PUBLIC_API_URL:-http://10.0.2.2:8080/api}"
export CI=1 NODE_ENV=production
cd "$FRONT"
cat > app.config.js <<'CFG'
// TEMPORAL (ADA09 Persona 2): solo para el build de pruebas. Ver tests-automatizadas/appium/scripts/build-apk.sh
module.exports = ({ config }) => ({
  ...config,
  android: { ...config.android, package: "com.frontledgerly",
    adaptiveIcon: { ...config.android.adaptiveIcon, foregroundImage: "./assets/img/bg_screen.jpg" } },
});
CFG
# expo prebuild reescribe app.json y package.json: se respaldan y se restauran al terminar.
cp app.json "$AQUI/.app.json.bak"; cp package.json "$AQUI/.package.json.bak"
trap 'rm -f "$FRONT/app.config.js"; cp "$AQUI/.app.json.bak" "$FRONT/app.json"; cp "$AQUI/.package.json.bak" "$FRONT/package.json"' EXIT
npx expo prebuild --platform android --clean --no-install
sed -i '' 's|<application android:name=".MainApplication"|<application android:usesCleartextTraffic="true" android:name=".MainApplication"|' android/app/src/main/AndroidManifest.xml
grep -q 'usesCleartextTraffic="true" android:name' android/app/src/main/AndroidManifest.xml
cd android
./gradlew assembleRelease --console=plain -PreactNativeArchitectures=arm64-v8a
mkdir -p "$AQUI/apk"
cp app/build/outputs/apk/release/app-release.apk "$AQUI/apk/ledgerly-test.apk"
shasum -a 256 "$AQUI/apk/ledgerly-test.apk" | tee "$AQUI/apk/ledgerly-test.apk.sha256"
echo "APK: $AQUI/apk/ledgerly-test.apk (commit front: $(git -C "$FRONT" rev-parse --short HEAD))"
