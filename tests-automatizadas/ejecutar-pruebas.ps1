# Ejecuta las pruebas automatizadas de Ledgerly y genera el registro de resultados.
# Uso (PowerShell, desde la carpeta tests-automatizadas):
#   powershell -ExecutionPolicy Bypass -File .\ejecutar-pruebas.ps1
# Requisitos: JDK 21 y Node 20 o superior. No hace falta MySQL: el backend usa H2 en memoria si no se define DB_SOURCE_LEDGERLY.

$ErrorActionPreference = "Continue"
$tests = $PSScriptRoot
$raiz = Split-Path -Parent $tests
$back = Join-Path $raiz "Ledgerly-back-main\Ledgerly-back-main"
$front = Join-Path $raiz "Front-ledgerly-main\Front-ledgerly-main"
$res = Join-Path $tests "resultados"
New-Item -ItemType Directory -Force -Path $res | Out-Null

# Contrasena de prueba: si no existe la variable se genera una al azar (no se guarda en el repositorio)
if (-not $env:TEST_PASSWORD) { $env:TEST_PASSWORD = "Auto" + (Get-Random -Minimum 100000 -Maximum 999999) + "Zx" }
if (-not $env:API_URL) { $env:API_URL = "http://localhost:8080/api" }
# H2 2.x reserva la palabra USER y el backend tiene una tabla user. Sin MySQL se usa H2 en modo MySQL con USER permitido.
# Para la ejecucion formal defina DB_SOURCE_LEDGERLY con la URL de ledgerly_test en MySQL 8.0.41.
if (-not $env:DB_SOURCE_LEDGERLY) { $env:DB_SOURCE_LEDGERLY = "jdbc:h2:mem:testdb;MODE=MySQL;NON_KEYWORDS=USER;DB_CLOSE_DELAY=-1" }
# El jwt.secret de application.properties mide 120 bits y JJWT 0.12.6 exige 256 o mas (WeakKeyException).
# Para las pruebas se usa una clave aleatoria de 384 bits que no se guarda en ningun archivo.
if (-not $env:JWT_SECRET) {
    $bytes = New-Object byte[] 48
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $env:JWT_SECRET = [Convert]::ToBase64String($bytes)
}

function Backend-Responde {
    try { Invoke-WebRequest -Uri "$($env:API_URL)/users/count" -UseBasicParsing -TimeoutSec 3 | Out-Null; return $true }
    catch { return [bool]$_.Exception.Response }
}

Write-Host "`n=== 1/4 Pruebas del backend: JUnit 5 + Mockito (CP-0005 a CP-0009) ===" -ForegroundColor Cyan
Push-Location $back
& .\gradlew.bat clean test --tests "*CreateDebtBetweenUsersUseCaseTest" --tests "*GroupGenerateDebtsTest" --tests "*DebtBetweenUsersStateTest" --tests "*AcceptDebtUseCaseTest" --continue 2>&1 | Tee-Object -FilePath (Join-Path $res "01-mockito.log")
Pop-Location

Write-Host "`n=== 2/4 Iniciando el backend con H2 en memoria ===" -ForegroundColor Cyan
$iniciadoAqui = $false
if (Backend-Responde) {
    Write-Host "Ya hay un backend en $($env:API_URL). Se usa ese."
} else {
    $proc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "gradlew.bat :bootRun > `"$res\backend.log`" 2>&1" -WorkingDirectory $back -PassThru -WindowStyle Hidden
    $iniciadoAqui = $true
    $listo = $false
    for ($i = 0; $i -lt 150; $i++) {
        if (Backend-Responde) { $listo = $true; break }
        Start-Sleep -Seconds 2
    }
    if (-not $listo) { Write-Host "El backend no respondio en 5 minutos. Revise resultados\backend.log" -ForegroundColor Red }
}

Write-Host "`n=== 3/4 Pruebas de API con Playwright (CP-0001 a CP-0009) ===" -ForegroundColor Cyan
Push-Location $tests
if (-not (Test-Path "node_modules")) { npm install }
$env:PW_JSON_OUT = Join-Path $res "playwright-api.json"
npx playwright test --config=web-api/playwright.config.ts --project=api 2>&1 | Tee-Object -FilePath (Join-Path $res "02-playwright-api.log")
Remove-Item Env:\PW_JSON_OUT
Pop-Location

Write-Host "`n=== 4/4 Pruebas del cliente con Jest (CP-0006) ===" -ForegroundColor Cyan
Push-Location $front
if (-not (Test-Path "node_modules\jest-expo")) { npm install }
npx jest --config jest.allure.config.js --ci --json --outputFile="$res\jest-resultados.json" 2>&1 | Tee-Object -FilePath (Join-Path $res "03-jest.log")
Pop-Location

if ($iniciadoAqui) {
    Write-Host "`nDeteniendo el backend..."
    $puerto = ([Uri]$env:API_URL).Port
    Get-NetTCPConnection -LocalPort $puerto -State Listen -ErrorAction SilentlyContinue |
        ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
    if ($proc) { taskkill /PID $proc.Id /T /F 2>$null | Out-Null }
}

Write-Host "`n=== Registro de resultados ===" -ForegroundColor Cyan
Push-Location $tests
node resumen-resultados.js

# Reporte Allure consolidado (JUnit, Jest, Playwright y, si existen, seguridad y Appium)
node allure\consolidar-allure.js
Pop-Location
Write-Host "`nListo. Envia el archivo tests-automatizadas\resultados\RESUMEN.md (y la carpeta resultados si te la piden)." -ForegroundColor Green
