#!/usr/bin/env bash
# Ejecuta las pruebas automatizadas de Ledgerly y genera el registro de resultados.
# Uso (macOS o Linux, desde la carpeta tests-automatizadas):  bash ejecutar-pruebas.sh
# Requisitos: JDK 21 y Node 20 o superior. No hace falta MySQL: el backend usa H2 en memoria si no se define DB_SOURCE_LEDGERLY.
set -u
TESTS="$(cd "$(dirname "$0")" && pwd)"
RAIZ="$(dirname "$TESTS")"
BACK="$RAIZ/Ledgerly-back-main/Ledgerly-back-main"
FRONT="$RAIZ/Front-ledgerly-main/Front-ledgerly-main"
RES="$TESTS/resultados"
mkdir -p "$RES"

# Contrasena de prueba: si no existe la variable se genera una al azar (no se guarda en el repositorio)
export TEST_PASSWORD="${TEST_PASSWORD:-Auto${RANDOM}${RANDOM}Zx}"
export API_URL="${API_URL:-http://localhost:8080/api}"
# H2 2.x reserva la palabra USER y el backend tiene una tabla user. Sin MySQL se usa H2 en modo MySQL con USER permitido.
# Para la ejecucion formal defina DB_SOURCE_LEDGERLY con la URL de ledgerly_test en MySQL 8.0.41.
export DB_SOURCE_LEDGERLY="${DB_SOURCE_LEDGERLY:-jdbc:h2:mem:testdb;MODE=MySQL;NON_KEYWORDS=USER;DB_CLOSE_DELAY=-1}"
# El jwt.secret de application.properties mide 120 bits y JJWT 0.12.6 exige 256 o mas (WeakKeyException).
# Para las pruebas se usa una clave aleatoria de 384 bits que no se guarda en ningun archivo.
export JWT_SECRET="${JWT_SECRET:-$(head -c 48 /dev/urandom | base64 | tr -d '\n')}"

backend_responde() { curl -s -o /dev/null --max-time 3 "$API_URL/users/count"; }

echo; echo "=== 1/4 Pruebas del backend: JUnit 5 + Mockito (CP-0005 a CP-0009) ==="
(cd "$BACK" && chmod +x gradlew && ./gradlew clean test \
  --tests "*CreateDebtBetweenUsersUseCaseTest" --tests "*GroupGenerateDebtsTest" \
  --tests "*DebtBetweenUsersStateTest" --tests "*AcceptDebtUseCaseTest" --continue 2>&1 | tee "$RES/01-mockito.log")

echo; echo "=== 2/4 Iniciando el backend con H2 en memoria ==="
INICIADO_AQUI=0
if backend_responde; then
  echo "Ya hay un backend en $API_URL. Se usa ese."
else
  (cd "$BACK" && ./gradlew :bootRun > "$RES/backend.log" 2>&1) &
  INICIADO_AQUI=1
  for _ in $(seq 1 150); do backend_responde && break; sleep 2; done
  backend_responde || echo "El backend no respondio en 5 minutos. Revise resultados/backend.log"
fi

echo; echo "=== 3/4 Pruebas de API con Playwright (CP-0001 a CP-0009) ==="
(cd "$TESTS" && { [ -d node_modules ] || npm install; } && \
  PW_JSON_OUT="$RES/playwright-api.json" npx playwright test --config=web-api/playwright.config.ts --project=api 2>&1 | tee "$RES/02-playwright-api.log")

echo; echo "=== 4/4 Pruebas del cliente con Jest (CP-0006) ==="
(cd "$FRONT" && { [ -d node_modules/jest-expo ] || npm install; } && \
  npx jest --config jest.allure.config.js --ci --json --outputFile="$RES/jest-resultados.json" 2>&1 | tee "$RES/03-jest.log")

if [ "$INICIADO_AQUI" = "1" ]; then
  echo; echo "Deteniendo el backend..."
  PUERTO="$(echo "$API_URL" | sed -E 's#.*:([0-9]+).*#\1#')"
  if command -v lsof >/dev/null; then lsof -ti tcp:"$PUERTO" -sTCP:LISTEN | xargs -r kill 2>/dev/null; fi
  (cd "$BACK" && ./gradlew --stop >/dev/null 2>&1)
fi

echo; echo "=== Registro de resultados ==="
(cd "$TESTS" && node resumen-resultados.js)

# Reporte Allure consolidado (JUnit, Jest, Playwright y, si existen, seguridad y Appium)
(cd "$TESTS" && node allure/consolidar-allure.js) || echo "No se pudo generar el reporte Allure"
echo; echo "Listo. Envia el archivo tests-automatizadas/resultados/RESUMEN.md"
