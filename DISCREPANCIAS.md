# Discrepancias y notas reales

## Backend

- El proyecto usa Gradle Kotlin, Java toolchain 21 y Spring Boot 3.5.7.
- No usa Maven, por lo que no aplica `mvn verify`. La equivalencia adecuada es `gradlew test` y `jacocoTestReport`.
- El backend usa el contexto `/api`. Los scripts deben usar `API_URL=http://localhost:8080/api`.
- El Swagger real esta en `/api/v3/api-docs` y la UI en `/api/docs`.
- Registro real: `POST /api/auth/register`. Inicio real: `POST /api/auth/login`.
- La amistad real usa `POST /api/friends/{receiverId}`.
- Grupos reales: `POST /api/groups` y `POST /api/groups/group-debt`.
- Deudas reales: `POST /api/debt-between-users`, `GET /api/debt-between-users/{id}` y acciones bajo `/accept-debt`, `/report-payment`, `/verify-payment`.
- El backend espera `target_user_id` para crear una deuda individual y `my_role` con valor `creditor` o `debtor`.
- El token se envia como `Authorization: Bearer <access_token>`.
- La especificacion original menciona `/debts`, pero el codigo usa `/debt-between-users`.
- La cuenta puede usar H2 por defecto. La ejecucion formal debe apuntar a `ledgerly_test` con `DB_SOURCE_LEDGERLY`.
- No se encontro endpoint de eliminar deuda en el controlador revisado. Queda para la validacion del bloque backend o API.

## Cliente

- Expo Router es la navegacion real.
- No se encontraron `testID` ni `accessibilityLabel` en las pantallas revisadas. Los casos web usan texto visible mientras exista la propuesta en `PETICION_TESTID.md`.
- `groupService.createGroupDebt` envia el cuerpo requerido con `group_id`, `purpose`, `description`, `currency` y `debtors`.
- El reparto visible esta en `addMembersGroupDebt.tsx`. No se extrajo una funcion de produccion.

## Pruebas asignadas a Daniela Villarino Budip

- Las pruebas web se implementaron en Playwright con los proyectos Chromium, Firefox, WebKit y Edge.
- Los cuatro escaneos usan scripts de Node. Si una herramienta no existe, el script informa el bloqueo y termina con error.
- CPA-W05 esta etiquetado como `riesgo-conocido`.
- Las pruebas de interfaz usan una sola espera por condicion. Los reintentos vienen del reporte de Playwright y no son pausas fijas.
