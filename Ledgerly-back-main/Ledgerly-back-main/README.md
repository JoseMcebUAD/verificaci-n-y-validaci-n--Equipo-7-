# Ledgerly

## Configuración obligatoria: clave JWT

El backend lee la clave para firmar los tokens JWT **solo** de la variable de entorno `JWT_SECRET`
(`application.properties` ya no trae un valor por defecto). Debe ser una cadena Base64 de al menos
256 bits (32 bytes); con una clave más corta JJWT lanza `WeakKeyException` y la aplicación no arranca.

```bash
# Linux / macOS / Codespaces
export JWT_SECRET="$(openssl rand -base64 48)"
./gradlew :bootRun
```

```powershell
# Windows PowerShell
$env:JWT_SECRET = [Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
.\gradlew.bat :bootRun
```

No escribas la clave en archivos del repositorio. El valor por defecto que existía antes quedó en el
historial de git, así que se considera comprometido y no debe usarse en ningún entorno.

