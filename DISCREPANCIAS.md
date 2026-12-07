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

## Pruebas agregadas el 30 de noviembre (Mockito, Jest y API)

- `Group.generateDebts()` no existe. La generacion de las deudas del grupo esta en `CreateGroupDebtUseCase`. `GroupGenerateDebtsTest` prueba ese caso de uso.
- El servidor no recibe el total de la deuda grupal. Solo crea una deuda por cada monto que manda el cliente. La suma de las partes solo se puede controlar en el cliente.
- El reparto equitativo se extrajo de `addMembersGroupDebt.tsx` a `src/libs/splitAmount.ts` sin cambiar el calculo, para probarlo con Jest. La pantalla ahora usa esas funciones.
- `DebtBetweenUsers.confirmPayment()` no revisa el estado. Por eso se agrego una verificacion adicional de CP-0009 que falla (hallazgo).
- `AcceptDebtUseCase` tiene cinco decisiones y no tres. V(G) = 6.
- El backend tiene dos proyectos con el plugin de Spring Boot (`app-back` y `model`). `gradlew bootRun` tambien ejecuta `:model:bootRun`, que falla porque no tiene base de datos. Se usa `gradlew :bootRun`.
- El `jwt.secret` de `application.properties` mide 120 bits. JJWT 0.12.6 exige al menos 256 bits y el backend no arranca (WeakKeyException). Para las pruebas se define `JWT_SECRET` con una clave aleatoria que no se guarda.
- Con la URL de H2 por defecto el backend arranca, pero todas las consultas a la tabla `user` fallan porque USER es palabra reservada en H2 2.x. La ejecucion de las pruebas de API se hizo con MySQL 8.0.41 y la base `ledgerly_test`. Sin MySQL, los scripts usan H2 con `MODE=MySQL;NON_KEYWORDS=USER`.
- Las pruebas de Java no usan anotaciones de Allure para no agregar dependencias. Se identifican con `@Tag` y `@DisplayName` con el ID del caso.
- En `deuda-entre-usuarios.web.spec.ts` se busca `debtorSummary.userId`, pero la API responde `debtor_summary.id`.
