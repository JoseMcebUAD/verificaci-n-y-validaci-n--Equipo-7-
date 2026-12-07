#!/usr/bin/env bash
# Persona 4 - ESC-01 a ESC-04 y verificación de INC-003 en un entorno aislado (Linux/Codespace con Docker).
# Uso:
#   bash tests-automatizadas/security/ejecutar-seguridad.sh [fase]
# Fases: estaticos (Semgrep + Trivy) | depcheck (Dependency-Check) | jwt (INC-003) |
#        dinamicos (backend + web de pruebas + ZAP) | resumen | allure (suites + reporte consolidado) |
#        todo (todas, en ese orden)
# Ningún secreto (JWT_SECRET, NVD_API_KEY, tokens, contraseñas) se imprime ni se guarda.
set -uo pipefail

RAIZ="$(cd "$(dirname "$0")/../.." && pwd)"
PRUEBAS="$RAIZ/tests-automatizadas"
BACK="$RAIZ/Ledgerly-back-main/Ledgerly-back-main"
FRONT="$RAIZ/Front-ledgerly-main/Front-ledgerly-main"
export SEC_FECHA="${SEC_FECHA:-$(TZ=America/Mexico_City date +%F)}"
OUT="${SEC_REPORTS_DIR:-$PRUEBAS/resultados/persona4-seguridad/$SEC_FECHA}"
mkdir -p "$OUT/entorno"
export API_URL="${API_URL:-http://localhost:8080/api}"
export WEB_URL="${WEB_URL:-http://localhost:8081}"
FASE="${1:-todo}"

# Gradle 8.14 necesita JDK 21 (la JDK por defecto del Codespace es más nueva)
if [ -z "${JAVA_HOME:-}" ] || ! "$JAVA_HOME/bin/java" -version 2>&1 | grep -q '"21'; then
  for d in /usr/local/sdkman/candidates/java/21* /usr/lib/jvm/*21*; do
    if [ -x "$d/bin/java" ]; then export JAVA_HOME="$d"; break; fi
  done
fi

info() { echo "[$(date +%T)] $*"; }

pids_en_puerto() {
  if command -v lsof >/dev/null 2>&1; then lsof -ti tcp:"$1" -sTCP:LISTEN 2>/dev/null || true
  else ss -ltnpH "sport = :$1" 2>/dev/null | grep -oE 'pid=[0-9]+' | cut -d= -f2 | sort -u || true; fi
}

detener_puerto() {
  local p="$1" pids
  pids="$(pids_en_puerto "$p")"
  if [ -n "$pids" ]; then kill $pids 2>/dev/null || true; sleep 3; fi
  pids="$(pids_en_puerto "$p")"
  if [ -n "$pids" ]; then kill -9 $pids 2>/dev/null || true; fi
  return 0
}

esperar_http() { # url segundos
  local url="$1" fin=$((SECONDS + ${2:-180})) code
  while [ "$SECONDS" -lt "$fin" ]; do
    code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$url" || true)"
    if [[ "$code" =~ ^[234] ]]; then return 0; fi
    sleep 3
  done
  return 1
}

configurar_bd() {
  if docker inspect ledgerly-mysql >/dev/null 2>&1; then
    docker start ledgerly-mysql >/dev/null
    local envs
    envs="$(docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' ledgerly-mysql)"
    BD_NOMBRE="$(printf '%s\n' "$envs" | sed -n 's/^MYSQL_DATABASE=//p')"
    BD_NOMBRE="${BD_NOMBRE:-ledgerly_test}"
    for _ in $(seq 40); do
      docker exec ledgerly-mysql mysqladmin ping -h 127.0.0.1 --silent >/dev/null 2>&1 && break
      sleep 2
    done
    # Contraseña aleatoria para el usuario de la aplicación en esta base de pruebas (solo en memoria)
    local raiz_pw
    raiz_pw="$(printf '%s\n' "$envs" | sed -n 's/^MYSQL_ROOT_PASSWORD=//p')"
    DB_PASSWORD="Bd$(head -c 24 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 20)9"
    docker exec -e MYSQL_PWD="$raiz_pw" ledgerly-mysql mysql -uroot -e \
      "CREATE DATABASE IF NOT EXISTS \`$BD_NOMBRE\`; CREATE USER IF NOT EXISTS 'apiuser'@'%' IDENTIFIED BY '$DB_PASSWORD'; ALTER USER 'apiuser'@'%' IDENTIFIED BY '$DB_PASSWORD'; GRANT ALL PRIVILEGES ON \`$BD_NOMBRE\`.* TO 'apiuser'@'%'; FLUSH PRIVILEGES;" \
      || echo "No se pudo preparar el usuario de la base de datos" >&2
    export DB_PASSWORD
    export DB_SOURCE_LEDGERLY="jdbc:mysql://localhost:3306/$BD_NOMBRE"
    BD_DESC="MySQL $(docker exec ledgerly-mysql mysqld --version 2>/dev/null | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1) en Docker (contenedor ledgerly-mysql, base ${BD_NOMBRE:-ledgerly_test}, datos no productivos)"
  else
    export DB_SOURCE_LEDGERLY="jdbc:h2:mem:testdb;MODE=MySQL;NON_KEYWORDS=USER;DB_CLOSE_DELAY=-1"
    BD_DESC="H2 en memoria (modo MySQL, datos no productivos)"
  fi
  echo "$BD_DESC" > "$OUT/entorno/base-de-datos.txt"
}

# iniciar_backend <log> <modo>   modo: segura | debil | sin
iniciar_backend() {
  local logf="$1" modo="$2"
  detener_puerto 8080
  (
    cd "$BACK" || exit 1
    case "$modo" in
      segura) JWT_SECRET="$(head -c 48 /dev/urandom | base64 | tr -d '\n')"; export JWT_SECRET ;;
      debil)  JWT_SECRET="$(head -c 16 /dev/urandom | base64 | tr -d '\n')"; export JWT_SECRET ;;
      sin)    unset JWT_SECRET ;;
    esac
    exec ./gradlew --no-daemon :bootRun > "$logf" 2>&1
  ) &
  BACK_PID=$!
}

# Espera a que el backend responda o a que el proceso termine. Devuelve 0 si arrancó.
esperar_backend() {
  local fin=$((SECONDS + ${1:-240}))
  while [ "$SECONDS" -lt "$fin" ]; do
    if curl -s -o /dev/null --max-time 5 "$API_URL/users/count"; then return 0; fi
    if ! kill -0 "$BACK_PID" 2>/dev/null; then return 1; fi
    sleep 3
  done
  return 1
}

detener_backend() {
  detener_puerto 8080
  kill "${BACK_PID:-0}" 2>/dev/null || true
  wait "${BACK_PID:-0}" 2>/dev/null || true
}

fase_estaticos() {
  info "ESC-01 Semgrep"
  node "$PRUEBAS/security/run-semgrep.js"
  info "ESC-03 Trivy"
  node "$PRUEBAS/security/run-trivy.js"
}

fase_depcheck() {
  info "ESC-02 OWASP Dependency-Check (la primera descarga de NVD puede tardar)"
  node "$PRUEBAS/security/run-dependency-check.js"
}

fase_jwt() {
  local d="$OUT/inc-003"; mkdir -p "$d"
  local prop="$BACK/src/main/resources/application.properties"
  local ref="${INC003_REF:-b074f49}"
  info "INC-003: revisión de configuración"
  {
    echo "# INC-003 - Verificación de la clave JWT"
    echo
    echo "Fecha: $(TZ=America/Mexico_City date '+%F %T %Z')"
    echo "Commit base: $(git -C "$RAIZ" rev-parse --short HEAD)"
    echo
    echo "## Configuración actual"
    echo
    echo '```'
    grep -n '^jwt\.secret=' "$prop"
    echo '```'
    if grep -qE '^jwt\.secret=\$\{JWT_SECRET\}$' "$prop"; then
      echo
      echo "Resultado: la clave se lee únicamente de la variable de entorno JWT_SECRET; no hay valor por defecto en el archivo."
    else
      echo
      echo "Resultado: ATENCIÓN, jwt.secret todavía tiene un valor por defecto o un formato distinto."
    fi
    # Valor anterior: se toma del commit de referencia SIN imprimirlo; solo se reportan conteos y commits.
    local anterior
    anterior="$(git -C "$RAIZ" show "$ref:Ledgerly-back-main/Ledgerly-back-main/src/main/resources/application.properties" 2>/dev/null | sed -n 's/^jwt\.secret=\${JWT_SECRET:\(.*\)}$/\1/p')"
    echo
    echo "## Búsqueda del valor anterior (sin mostrarlo)"
    echo
    if [ -n "$anterior" ]; then
      echo "- Longitud del valor anterior: ${#anterior} caracteres Base64 ($(( ${#anterior} * 6 / 8 * 8 )) bits aprox.)"
      echo "- Archivos del árbol de trabajo que lo contienen: $(git -C "$RAIZ" grep -l -F -e "$anterior" -- . ':!*node_modules*' 2>/dev/null | wc -l)"
      echo "- Commits del historial donde aparece o se elimina:"
      git -C "$RAIZ" log --all --format='  - %h %ad %s' --date=short -S "$anterior" 2>/dev/null
      echo
      echo "El valor sigue en el historial de git: debe considerarse comprometido y no reutilizarse en ningún entorno."
    else
      echo "- No se pudo leer el valor anterior desde $ref."
    fi
  } > "$d/verificacion.md"

  configurar_bd
  info "INC-003: arranque sin JWT_SECRET (debe fallar)"
  iniciar_backend "$d/arranque-sin-variable.log" sin
  if esperar_backend 240; then r1="ARRANCÓ (no esperado)"; else r1="NO ARRANCÓ (esperado)"; fi
  detener_backend
  info "INC-003: arranque con clave de 128 bits (debe fallar con WeakKeyException)"
  iniciar_backend "$d/arranque-clave-debil.log" debil
  if esperar_backend 240; then r2="ARRANCÓ (no esperado)"; else r2="NO ARRANCÓ (esperado)"; fi
  detener_backend
  info "INC-003: arranque con clave aleatoria de 384 bits (debe arrancar)"
  iniciar_backend "$d/arranque-clave-segura.log" segura
  if esperar_backend 240; then r3="ARRANCÓ (esperado)"; else r3="NO ARRANCÓ (no esperado)"; fi
  detener_backend
  {
    echo
    echo "## Pruebas de arranque del backend"
    echo
    echo "Base de datos: $BD_DESC"
    echo
    echo "| Escenario | Resultado | Evidencia en el log |"
    echo "|---|---|---|"
    echo "| Sin JWT_SECRET | $r1 | $(grep -m1 -oE "Could not resolve placeholder 'JWT_SECRET'[^\"]*" "$d/arranque-sin-variable.log" | head -c 120 || true) |"
    echo "| Clave de 128 bits | $r2 | $(grep -m1 -oE 'WeakKeyException[^.]*' "$d/arranque-clave-debil.log" | head -c 120 || true) |"
    echo "| Clave aleatoria de 384 bits | $r3 | WeakKeyException en el log: $(grep -c 'WeakKeyException' "$d/arranque-clave-segura.log") |"
    echo
    echo "La clave usada en cada escenario se generó en memoria con /dev/urandom y no se escribió en ningún archivo."
  } >> "$d/verificacion.md"
  cat "$d/verificacion.md"
}

fase_dinamicos() {
  configurar_bd
  info "Backend de pruebas (clave JWT aleatoria en memoria)"
  iniciar_backend "$OUT/entorno/backend.log" segura
  if ! esperar_backend 300; then info "El backend no arrancó; ver $OUT/entorno/backend.log"; fi

  WEB_PID=""
  if [ "${ZAP_SOLO:-}" != "api" ]; then
    info "Web de pruebas (Expo Web) apuntando al backend local"
    detener_puerto 8081
    ( cd "$FRONT" && CI=1 BROWSER=none EXPO_PUBLIC_API_URL="$API_URL" exec npx expo start --web --port 8081 > "$OUT/entorno/expo-web.log" 2>&1 ) &
    WEB_PID=$!
    if esperar_http "$WEB_URL" 240; then
      # Precompila el bundle web para que ZAP no espere la compilación de Metro
      bundle="$(curl -s "$WEB_URL" | grep -oE 'src="[^"]+\.bundle[^"]*"' | head -1 | sed 's/^src="//; s/"$//; s/&amp;/\&/g')"
      if [ -n "$bundle" ]; then
        case "$bundle" in http*) ;; *) bundle="$WEB_URL$bundle" ;; esac
        curl -s -o /dev/null --max-time 600 -w "bundle web: HTTP %{http_code}, %{size_download} bytes\n" "$bundle"
      fi
    else
      info "La web no respondió; ver $OUT/entorno/expo-web.log"
    fi
  fi

  info "Usuario de prueba para el API scan autenticado"
  local pass email body
  pass="Zap${RANDOM}${RANDOM}Qx"
  email="zap.$(date +%s).$RANDOM@example.com"
  body="{\"first_name\":\"Zap\",\"last_name\":\"Escaneo\",\"email\":\"$email\",\"password\":\"$pass\",\"phone\":{\"country_code\":\"+52\",\"number\":\"999$((1000000 + RANDOM * 30 % 8999999))\"}}"
  ZAP_AUTH_TOKEN="$(curl -s -X POST "$API_URL/auth/register" -H 'Content-Type: application/json' -H 'X-Client-Type: mobile' -d "$body" \
    | python3 -c 'import sys,json
try: print(json.load(sys.stdin)["token"]["access_token"])
except Exception: print("")')"
  export ZAP_AUTH_TOKEN
  if [ -n "$ZAP_AUTH_TOKEN" ]; then echo "usuario de prueba creado (token en memoria)" > "$OUT/entorno/zap-autenticacion.txt"
  else echo "no se pudo crear el usuario de prueba; el API scan se ejecuta sin autenticación" > "$OUT/entorno/zap-autenticacion.txt"; fi

  info "ESC-04 OWASP ZAP"
  node "$PRUEBAS/security/run-zap.js"
  unset ZAP_AUTH_TOKEN

  info "Deteniendo servicios"
  if [ -n "$WEB_PID" ]; then kill "$WEB_PID" 2>/dev/null || true; detener_puerto 8081; fi
  detener_backend
}

fase_allure() {
  # Ejecuta las suites que publican en Allure y genera el reporte consolidado.
  local d="$OUT/allure"; mkdir -p "$d"
  rm -rf "$PRUEBAS/allure-results/jest" "$PRUEBAS/allure-results/playwright"
  info "Allure: JUnit 5 + Mockito (suite completa del backend)"
  (cd "$BACK" && ./gradlew --no-daemon test --continue > "$d/01-junit5-gradle.log" 2>&1)
  info "Allure: Jest con allure-jest"
  (cd "$FRONT" && npx jest --config jest.allure.config.js --ci > "$d/02-jest.log" 2>&1)
  info "Allure: Playwright API con allure-playwright"
  configurar_bd
  iniciar_backend "$d/backend-playwright.log" segura
  if esperar_backend 300; then
    (cd "$PRUEBAS" && TEST_PASSWORD="Auto${RANDOM}${RANDOM}Zx" npx playwright test --config=web-api/playwright.config.ts --project=api > "$d/03-playwright-api.log" 2>&1)
  else
    echo "El backend no arrancó; Playwright API no se ejecutó" > "$d/03-playwright-api.log"
  fi
  detener_backend
  info "Allure: consolidación y generación del reporte"
  (cd "$PRUEBAS" && node allure/consolidar-allure.js > "$d/04-consolidacion.log" 2>&1)
  tail -n 5 "$d/04-consolidacion.log"
}

fase_resumen() {
  node "$PRUEBAS/security/resumen-seguridad.js"
}

{
  echo "Fecha: $(TZ=America/Mexico_City date '+%F %T %Z')"
  echo "Commit: $(git -C "$RAIZ" rev-parse --short HEAD) ($(git -C "$RAIZ" rev-parse --abbrev-ref HEAD))"
  echo "Sistema: $(uname -srm)"
  echo "Docker: $(docker version --format '{{.Server.Version}}' 2>/dev/null || echo no disponible)"
  echo "Node: $(node --version 2>/dev/null)"
  echo "Java (JAVA_HOME): $("${JAVA_HOME:-/nonexistent}/bin/java" -version 2>&1 | head -1)"
} > "$OUT/entorno/entorno-$FASE.txt"

case "$FASE" in
  estaticos) fase_estaticos ;;
  depcheck)  fase_depcheck ;;
  jwt)       fase_jwt ;;
  dinamicos) fase_dinamicos ;;
  resumen)   fase_resumen ;;
  allure)    fase_allure ;;
  todo)      fase_estaticos; fase_jwt; fase_dinamicos; fase_depcheck; fase_resumen; fase_allure ;;
  *) echo "Fase desconocida: $FASE"; exit 2 ;;
esac
