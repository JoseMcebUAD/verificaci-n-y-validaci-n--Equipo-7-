# Especificación para generar las pruebas automatizadas de Ledgerly

Este documento es para una IA que va a escribir los scripts. Describe qué probar, con qué herramienta, con qué datos y qué verificar. No trae código. La IA debe leer el código real del proyecto antes de escribir cualquier script.

## 0. Cómo usar esta especificación

### 0.1 Tu tarea

Genera los scripts, los archivos de configuración y un README para ejecutar 45 casos de prueba automatizados de Ledgerly con estas herramientas: Mockito (con JUnit 5 y JaCoCo), Jest, Playwright, Appium (con WebdriverIO), Allure Report, Semgrep, OWASP Dependency-Check, Trivy y ZAP.

### 0.2 Reglas que no se negocian

1. Lee el código real antes de escribir. Los nombres de clases, endpoints, rutas y pantallas de este documento salen de la arquitectura (documento BP-02) y pueden no coincidir con el código. Si el código es distinto, sigue el código y anota la diferencia en un archivo `DISCREPANCIAS.md` (qué decía la especificación, qué hay en el código y qué hiciste).
2. Cada prueba verifica el comportamiento que pide la ERS y la arquitectura, no el comportamiento que tenga el código hoy. Si el sistema falla, la prueba debe fallar. Nunca cambies una verificación para que pase.
3. Hay casos marcados como "Puede fallar". Prueban riesgos conocidos. Si fallan, es un hallazgo y no un error tuyo. Déjalos fallar y etiquétalos como se indica en la sección 10.
4. Excepción: el caso CPA-B01 con monto 0 y los casos con la nota "Registrar comportamiento" no tienen un resultado esperado definido. Verifica el comportamiento actual y adjunta una nota al reporte que diga que el resultado esperado está pendiente de decisión.
5. Cada prueba es independiente. Crea sus propios datos y no depende del orden de ejecución ni de datos de otra prueba.
6. No escribas contraseñas, claves ni tokens en el código. Todo sale de variables de entorno (sección 3.2).
7. Comentarios y nombres de pruebas en español. Nombres de clases y variables siguen el estilo del código existente.
8. Todas las herramientas escriben sus resultados en una carpeta común de Allure (sección 10).
9. Si una instrucción de esta especificación no funciona con la versión instalada de una herramienta, revisa la documentación oficial de esa versión, usa la forma correcta y anótalo en `DISCREPANCIAS.md`.
10. Escribe prosa y comentarios sencillos. No uses rayas largas ni punto y coma en los textos (README, comentarios, mensajes).

### 0.3 Qué debes entregar

- Scripts de prueba de las secciones 4 a 9.
- Archivos de configuración de cada herramienta.
- Scripts de npm para ejecutar todo (sección 11).
- `README.md` con instalación, variables de entorno y comandos, para Windows y para macOS o Linux.
- `DISCREPANCIAS.md`.
- `PETICION_TESTID.md` si faltan identificadores de prueba en el cliente (sección 8.3).
- Un archivo `environment.properties` generado para Allure (sección 10.3).

## 1. Contexto del sistema

Ledgerly es una app para administrar deudas entre personas.

- Backend: Java con Spring Boot, Clean Architecture y DDD, base de datos MySQL 8.0.41, API REST con JSON, documentada con OpenAPI (Swagger), autenticación con JWT. Módulos: auth, users, groups, debts, shared.
- Cliente: React Native con Expo y TypeScript, rutas con expo-router. Android es la primera plataforma y la web es la segunda, con el mismo código.
- Versión que se prueba: código v3.0, rama de pruebas.
- Base de datos de pruebas: `ledgerly_test`. Nunca uses la base de desarrollo.

### 1.1 Reglas de negocio importantes

Estados de una deuda entre usuarios (`DebtBetweenUsers`):

| Operación | Transición |
|---|---|
| create() | nada a PENDING |
| accept() | PENDING a ACCEPTED |
| reject() | PENDING a REJECTED |
| resend() | REJECTED a PENDING |
| reportPayment() | ACCEPTED, o pago rechazado, a PAYMENT_CONFIRMATION_PENDING |
| confirmPayment() | PAYMENT_CONFIRMATION_PENDING a PAYMENT_CONFIRMED |
| rejectPayment() | PAYMENT_CONFIRMATION_PENDING a un estado de pago rechazado (el nombre no está documentado) |

Estados de `Status`: PENDING, ACCEPTED, REJECTED, PAYMENT_CONFIRMATION_PENDING, PAYMENT_CONFIRMED y un estado de pago rechazado sin nombre confirmado. Revisa el enum real.

Otras reglas:

- `DebtContext`: el propósito es obligatorio y tiene máximo 30 caracteres. La descripción es opcional y tiene máximo 200.
- `DebtMoney`: la moneda es un código ISO-4217 de tres letras mayúsculas (`^[A-Z]{3}$`). El monto no es nulo ni negativo, tiene escala fija de 2 decimales y se recibe como entero en centavos (1000 es 10.00). El monto 0 hoy se acepta.
- `Role`: DEBTOR o CREDITOR.
- Las operaciones de dominio devuelven `Result<T, DomainError>` y no lanzan excepciones. El error trae un `DebtBusinessCode`.
- `DebtBetweenUsers.editDebtMoney()` y `editContext()` solo en PENDING o REJECTED.
- `QuickDebt`: `pay()` solo desde PENDING y pasa directo a PAYMENT_CONFIRMED. Editar solo en PENDING. `changeToDebtBetweenUsers(newUserId)` conserva id, contexto, monto y estado.
- Solo el acreedor puede eliminar una deuda.
- Una cuenta no puede tener más de 5 sesiones activas (CU-02).
- Una deuda grupal no es una subclase de `Debt`. `Group.generateDebts()` crea una `DebtBetweenUsers` por deudor y registra un `GroupDebt` por cada una.

### 1.2 Patrón de un caso de uso (capa Application)

1. El controller recibe la petición, valida el DTO y crea el Command.
2. El caso de uso busca los agregados: `DebtRepository.findById(debtId)` y `UserRepository` para cada usuario.
3. Invoca la operación de dominio y recibe un `Result`.
4. Guarda con `DebtRepository.save(debt)`.
5. Publica los eventos con `DomainEventBus.publishAll(events)`.
6. Construye las vistas y las devuelve.

Casos de uso que existen: CreateDebtBetweenUsers, AcceptDebt, RejectDebt, ResendDebt, EditDebt, ConfirmDebtPayment, RejectDebtPayment y DeleteDebt. Clases mencionadas en la arquitectura: `AcceptDebtUseCase`, `ConfirmDebtPaymentUseCase`, `CreateDebtBetweenUsersUseCase`, `EditDebtBetweenUsersUseCase`, `RejectDebtPaymentUseCase`, `ResendDebtPaymentUseCase`. Verifica los nombres reales.

### 1.3 Contrato del cliente con la API (sección 7.5 de la arquitectura)

Deuda grupal: `POST /groups/group-debt` con `group_id`, `purpose`, `description`, `currency` y `debtors` (lista de `debtorId` y `amount` en centavos). El creador no va en la lista y se asume que el backend lo toma como acreedor desde la sesión. La moneda que envía el cliente hoy es `MXN`.

Otros endpoints mencionados: `POST /debts`, `GET /debts/{id}`, `POST /groups`, `POST /groups/{groupId}/members`. Los endpoints de registro, inicio de sesión y amigos no están documentados en la arquitectura. Descúbrelos en Swagger o en los servicios del cliente.

## 2. Reglas generales para todos los scripts

### 2.1 Estructura de cada prueba

Tres partes con comentarios: preparar, actuar y verificar. El nombre empieza con el ID del caso. Ejemplo de nombre: `CPA-A04 el sexto inicio de sesion es rechazado`.

### 2.2 Datos de prueba

- Cada prueba crea usuarios nuevos con correos únicos: `auto.<marca de tiempo>.<número aleatorio>@example.com`.
- Teléfonos únicos de 10 dígitos que empiecen con 999.
- Contraseña de prueba que sale de la variable `TEST_PASSWORD`.
- Crea ayudantes reutilizables: registrar usuario, iniciar sesión, hacer amigos, crear grupo, crear deuda y llevarla a un estado. Estos ayudantes llaman a la API.
- Amistad (CU-03) se hace por QR en la app. Para las pruebas, créala con el endpoint que use el flujo del QR. Si no hay endpoint usable, usa un script SQL de apoyo contra `ledgerly_test` y anótalo en `DISCREPANCIAS.md`.
- Montos límite que se usan: 0.00, 0.01, -1.00, 10.00 entre 3, 0.01 entre 2 y 99999999.99.
- Textos límite: propósito de 29, 30 y 31 caracteres, descripción de 200 y 201 caracteres, y textos con acentos y ñ.

### 2.3 Esperas y estabilidad

- Nada de pausas fijas. Usa esperas por condición.
- Un solo reintento automático como máximo y solo en las pruebas de interfaz. El reporte debe mostrar que hubo reintento.
- Cada prueba de interfaz toma una captura al fallar.

### 2.4 Severidad

La severidad de Allure sale de la prioridad del plan de pruebas:

| Característica (FS) | Prioridad | Severidad Allure |
|---|---|---|
| FS-01 cuenta y autenticación | 1 | critical |
| FS-05 deuda grupal | 1 | critical |
| FS-06 deuda individual | 1 | critical |
| FS-07 consultas | 1 | critical |
| FS-02 amigos, FS-03 grupos, FS-04 integrantes, FS-08 notificaciones | 2 | normal |
| FS-09 transversales | 1, 2 o 3 | critical, normal o minor |

## 3. Estructura de carpetas y variables de entorno

### 3.1 Carpetas

```
ledgerly/
  backend/
    src/test/java/...            pruebas JUnit 5 y Mockito
    src/test/resources/allure.properties
  frontend/
    __tests__/                   pruebas Jest
  tests-automatizadas/
    package.json                 scripts de npm de todo el conjunto
    web-api/                     Playwright (API y web)
    android/                     Appium con WebdriverIO
    security/                    configuración y reportes de seguridad
    allure-results/              resultados de todas las herramientas
    allure-report/               reporte generado
```

Respeta el paquete y el estilo de código que ya existen en `backend` y `frontend`.

### 3.2 Variables de entorno

Crea un archivo `.env.example` (sin valores reales) y lee todo de variables. Los valores por defecto son una sugerencia y se deben verificar.

| Variable | Para qué | Valor por defecto sugerido |
|---|---|---|
| API_URL | URL del backend de pruebas | http://localhost:8080 |
| WEB_URL | URL del cliente web de Expo | http://localhost:8081 |
| TEST_PASSWORD | Contraseña de los usuarios de prueba | sin valor por defecto |
| DB_URL, DB_USER, DB_PASSWORD | Solo si hace falta un script SQL de apoyo | sin valor |
| ANDROID_APK | Ruta del APK a probar | sin valor |
| NVD_API_KEY | Clave de la API de la NVD para Dependency-Check | sin valor |
| ALLURE_RESULTS_DIR | Carpeta común de resultados | tests-automatizadas/allure-results |

## 4. Backend con Mockito, JUnit 5 y JaCoCo

### 4.1 Configuración

- Usa JUnit 5 y Mockito. Revisa si el proyecto ya tiene `spring-boot-starter-test` y no dupliques dependencias.
- Para Mockito usa la extensión de JUnit 5 (`mockito-junit-jupiter`).
- Las pruebas del dominio (CPA-B01 a CPA-B07) no usan Spring ni base de datos. Son Java simple.
- Agrega el adaptador `allure-junit5` y apunta los resultados a la carpeta común con `src/test/resources/allure.properties`.
- Agrega JaCoCo con los objetivos `prepare-agent`, `report` y `check`. La regla `check` exige 80% de cobertura de ramas (BRANCH, COVEREDRATIO 0.80) solo en estas clases: `DebtMoney`, `DebtContext`, `DebtBetweenUsers`, `QuickDebt` y `Group` (método `generateDebts`). Si JaCoCo no puede limitar la regla a un método, limítala a la clase.
- Si el proyecto usa Gradle, haz lo equivalente.
- Archivos sugeridos: `DebtMoneyTest`, `DebtContextTest`, `DebtBetweenUsersStateTest`, `QuickDebtTest`, `GroupGenerateDebtsTest`, `AcceptDebtUseCaseTest`, `CreateDebtBetweenUsersUseCaseTest`, `DeleteDebtUseCaseTest`.
- Usa pruebas parametrizadas (`@ParameterizedTest`) para los valores límite y las particiones.

### 4.2 Casos

#### CPA-B01 Límites del monto de una deuda
- Técnica: valores límite. Prioridad 1 (critical). Ref.: RP-06, FS-06.
- Datos: `DebtMoney.create(currency, amount)` con moneda MXN y montos en centavos 1000, 1, 0 y -1.
- Verificar: 1000 da un monto 10.00 y 1 da 0.01 (escala 2). -1 devuelve un `Result` fallido con `DomainError`. El monto 0 se acepta hoy.
- Nota: Registrar comportamiento para el monto 0. Verifica que se acepta y adjunta al reporte una nota: "RP-06: la ERS no define si 0 es válido. Decisión pendiente del equipo de desarrollo".

#### CPA-B02 Formato de la moneda
- Técnica: partición de equivalencia. Prioridad 1. Ref.: FS-06.
- Datos: válidas MXN y USD. Inválidas: mxn, MX, MXNN y cadena vacía.
- Verificar: las válidas crean el objeto. Las inválidas devuelven `Result` fallido.

#### CPA-B03 Longitud del propósito y de la descripción
- Técnica: valores límite. Prioridad 1. Ref.: FS-06.
- Datos: `DebtContext.create(purpose, description)`. Propósito de 29, 30 y 31 caracteres y vacío. Descripción de 200 y 201 caracteres y sin descripción (null o vacía, según el código).
- Verificar: 29 y 30 válidos, 31 error, vacío error. Descripción de 200 válida, 201 error, sin descripción válida.

#### CPA-B04 Transiciones válidas de la deuda entre usuarios
- Técnica: máquina de estados. Prioridad 1. Ref.: CU-10, CU-11, RP-05.
- Datos: una `DebtBetweenUsers` nueva por camino.
- Camino 1: create, accept, reportPayment, confirmPayment. Estados esperados: PENDING, ACCEPTED, PAYMENT_CONFIRMATION_PENDING, PAYMENT_CONFIRMED.
- Camino 2: create, reject, resend. Estados: PENDING, REJECTED, PENDING.
- Camino 3: create, accept, reportPayment, rejectPayment, reportPayment otra vez. Verifica que después de rejectPayment se puede reportar de nuevo y vuelve a PAYMENT_CONFIRMATION_PENDING.
- Verificar: cada operación devuelve éxito y el estado final de cada paso es el esperado. Verifica también que se registran los eventos DebtCreated, DebtAccepted y DebtRejected cuando aplica (`pullEvents()`).

#### CPA-B05 Transiciones inválidas
- Técnica: máquina de estados. Prioridad 1. Ref.: RP-05.
- Datos: lleva una deuda a cada estado y ejecuta operaciones no permitidas. Cobertura mínima:
  - PENDING: reportPayment, confirmPayment, rejectPayment, resend.
  - ACCEPTED: accept, reject, resend, confirmPayment, rejectPayment.
  - REJECTED: accept, reject, reportPayment, confirmPayment.
  - PAYMENT_CONFIRMATION_PENDING: accept, reject, resend, reportPayment.
  - PAYMENT_CONFIRMED: todas las operaciones.
- Verificar: cada operación devuelve `Result` fallido con `DomainError` y su `DebtBusinessCode`, y el estado no cambia.
- Nota: la arquitectura dice que las precondiciones de `confirmPayment()` y `pay()` no están explícitas. Usa el flujo de la tabla de la sección 1.1 y anota en `DISCREPANCIAS.md` lo que encuentres.

#### CPA-B06 Reglas de la deuda rápida
- Técnica: máquina de estados y partición. Prioridad 1. Ref.: CU-04.
- Datos: `QuickDebt` nueva.
- Verificar: `pay()` desde PENDING pasa directo a PAYMENT_CONFIRMED. `pay()` desde otro estado devuelve error. `editDebtMoney()` y `editContext()` funcionan solo en PENDING. `changeToDebtBetweenUsers(newUserId)` devuelve una `DebtBetweenUsers` con el mismo id, contexto, monto y estado.

#### CPA-B07 Generación de las deudas de un grupo
- Técnica: partición y cobertura de sentencias. Prioridad 1. Ref.: CU-08, RP-02, FS-05.
- Datos: `Group.generateDebts()` con tres deudores y partes de 3.34, 3.33 y 3.33 (334, 333 y 333 centavos), moneda MXN. Un creador como acreedor.
- Verificar: se crean 3 `DebtBetweenUsers`, todas en PENDING, cada una con su monto y con el creador como acreedor. Se crea un `GroupDebt` por cada deuda con el id del grupo. La suma de los montos es 10.00.
- Nota: si la firma real de `generateDebts()` es distinta, adáptate al código.

#### CPA-B08 Aceptar deuda, camino correcto con Mockito
- Técnica: cobertura de sentencias. Prioridad 1. Ref.: CU-10.
- Doble de prueba: `@Mock DebtRepository`, `@Mock UserRepository`, `@Mock DomainEventBus`.
- Preparar: `findById` devuelve una deuda real en PENDING. `UserRepository` devuelve los dos usuarios.
- Actuar: ejecutar el caso de uso de aceptar deuda con su Command.
- Verificar: el resultado es éxito, la deuda queda en ACCEPTED, `save` se llama una vez con esa deuda y `publishAll` se llama una vez con el evento DebtAccepted. Se devuelven las vistas con los dos usuarios.

#### CPA-B09 Aceptar deuda, caminos de error con Mockito
- Técnica: prueba de ruta básica. Prioridad 1. Ref.: CU-10, RP-05.
- Son tres subcasos independientes (tres métodos de prueba).
- Subcaso 1: `findById` no devuelve deuda.
- Subcaso 2: `UserRepository` no encuentra a un usuario.
- Subcaso 3: la deuda ya está en ACCEPTED.
- Verificar en los tres: resultado de error y `verify(..., never())` para `save` y para `publishAll`.
- Nota: la complejidad ciclomática esperada es 4 (tres decisiones más uno). Compara con el código y anota el valor real en `DISCREPANCIAS.md`.

#### CPA-B10 Crear deuda entre usuarios con Mockito
- Técnica: partición de equivalencia. Prioridad 1. Ref.: CU-05.
- Subcaso 1: ambos usuarios existen y los datos son válidos.
- Subcaso 2: el deudor no existe.
- Subcaso 3: monto negativo.
- Verificar: en el 1, la deuda se guarda una vez y se publica DebtCreated. En el 2 y el 3, resultado de error sin `save` ni `publishAll`.

#### CPA-B11 Eliminar deuda solo por el acreedor
- Técnica: tabla de decisión. Prioridad 1. Ref.: RP-03, punto 14 de la arquitectura.
- Puede fallar.
- Datos: tres tablas de decisión con un acreedor, un deudor y un usuario ajeno que intentan eliminar la misma deuda.
- Verificar: solo con el acreedor se llama a `DebtRepository.delete(debtId)` una vez. Con el deudor y con el ajeno, `delete` nunca se llama y el resultado es error.
- Nota: la arquitectura indica que `DeleteDebt` no carga la deuda y llama a `delete` directo. Es probable que este caso falle. Déjalo fallar y etiquétalo como `riesgo-conocido`.

#### CPA-B12 Cobertura de ramas del dominio
- Técnica: cobertura de decisión. Ref.: criterio SP-01 del plan.
- Verificar: `mvn verify` falla si la cobertura de ramas de las clases indicadas es menor a 80%. El reporte HTML queda en `target/site/jacoco/index.html`.

## 5. Cliente con Jest

### 5.1 Configuración

- Instala con `npx expo install jest-expo jest @types/jest --dev` y `npx expo install @testing-library/react-native --dev`.
- Preset `jest-expo` y cobertura activada.
- Agrega el adaptador `allure-jest` con la carpeta de resultados común.
- Archivos sugeridos: `__tests__/splitAmount.test.ts`, `__tests__/groupService.test.ts` y `__tests__/AddMembersGroupDebt.test.tsx`.
- Si la lógica del reparto está dentro de la pantalla y no en una función, no refactorices el código de producción. Prueba por medio del componente con React Native Testing Library y anótalo en `DISCREPANCIAS.md`. Si extraer la función es lo único razonable, escribe la propuesta en `DISCREPANCIAS.md` y no la hagas.
- Busca primero la pantalla de integrantes de la deuda grupal (por ejemplo `AddMembersGroupDebt`) y el archivo `groupService.ts`.

### 5.2 Casos

#### CPA-F01 Reparto equitativo con centavos sobrantes
- Técnica: valores límite. Prioridad 1. Ref.: CU-08, RP-02.
- Datos: 10.00 entre 3 deudores y 0.01 entre 2, en centavos.
- Verificar: la suma de las partes es igual al total en centavos (1000 y 1). Ninguna parte es negativa. No se pierde ningún centavo. No se exige una regla de reparto específica del sobrante, solo que quede asignado.
- Nota: si la suma no es igual al total, el caso falla. Etiqueta `riesgo-conocido`.

#### CPA-F02 Reparto equitativo sin sobrante
- Técnica: partición de equivalencia. Prioridad 1. Ref.: CU-08.
- Datos: 9.00 entre 3, 10.00 entre 2 y 10.00 entre 1.
- Verificar: partes de 300, 500 y 1000 centavos.

#### CPA-F03 Reparto desigual con suma distinta al total
- Técnica: tabla de decisión. Prioridad 1. Ref.: CU-08, RP-01.
- Datos: total de 100.00 con partes que suman 99.99, 100.00 y 100.01.
- Verificar: solo la suma exacta permite continuar. Las otras dos muestran un error o bloquean el botón.

#### CPA-F04 Armado de la petición de deuda grupal
- Técnica: cobertura de sentencias. Prioridad 1. Ref.: sección 7.5 de la arquitectura.
- Datos: `groupService` con el cliente HTTP simulado (`jest.mock`). Un grupo, un propósito, una descripción y dos deudores.
- Verificar: se llama a `POST /groups/group-debt` con `group_id`, `purpose`, `description`, `currency` y `debtors` con `debtorId` y `amount` en centavos (entero). El creador no está en `debtors`.

#### CPA-F05 Manejo de errores del servicio
- Técnica: partición de equivalencia. Prioridad 2. Ref.: sección 8 de la arquitectura.
- Datos: respuestas simuladas 400, 401 y 500 y una falla de red.
- Verificar: el servicio lanza o devuelve un error que la pantalla puede mostrar, y conserva el mensaje del servidor si lo hay.

#### CPA-F06 Quitar integrantes y recalcular
- Técnica: escenario de caso de uso. Prioridad 1. Ref.: CU-08 paso 7.
- Datos: grupo de 4 integrantes, reparto igual, monto 12.00. Se quita un integrante.
- Verificar: los montos se recalculan entre 3 (4.00 cada uno) y la suma sigue igual al total.

## 6. API con Playwright (cliente de API)

### 6.1 Configuración

- Carpeta `tests-automatizadas/web-api`. TypeScript. Instala con `npm init playwright@latest` y `npx playwright install`.
- Proyecto `api` en `playwright.config.ts`, con `baseURL` igual a `API_URL`. Sin navegador. Usa la fixture `request`.
- Reporteros: `list`, `html` y `allure-playwright` con la carpeta común.
- Archivos sugeridos: `tests/api/auth.api.spec.ts`, `tests/api/debts.api.spec.ts`, `tests/api/groups.api.spec.ts`.
- Antes de escribir, lee el Swagger (normalmente `/v3/api-docs` o `/swagger-ui`) y anota los endpoints reales, los cuerpos y los códigos de estado. Para cada verificación de rechazo acepta el código que use el proyecto para el error (400, 401, 403, 404 o 409) y comprueba que sea un código de error 4xx, nunca 2xx ni 5xx.
- Crea un archivo `helpers/api.ts` con los ayudantes de la sección 2.2.

### 6.2 Casos

#### CPA-A01 Registro válido
- Técnica: partición de equivalencia. Prioridad 1. Ref.: CU-01, RNF-01.
- Datos: correo único, nombre, apellido, contraseña y teléfono.
- Verificar: la cuenta se crea (código 2xx). La respuesta no contiene la contraseña ni su hash (busca los campos `password` y `hashedPassword` y el valor de la contraseña en todo el cuerpo).

#### CPA-A02 Registro con correo repetido
- Técnica: partición de equivalencia. Prioridad 1. Ref.: CU-01 excepción.
- Datos: registra dos veces el mismo correo.
- Verificar: el primero es exitoso y el segundo se rechaza con error 4xx y un mensaje claro.

#### CPA-A03 Inicio de sesión
- Técnica: tabla de decisión. Prioridad 1. Ref.: CU-02.
- Datos: tres combinaciones: correo registrado con contraseña correcta, con contraseña incorrecta y correo no registrado.
- Verificar: solo la primera entrega un token. Las otras dos se rechazan con 4xx y sin token.

#### CPA-A04 Límite de sesiones activas
- Técnica: valores límite. Prioridad 1. Ref.: CU-02.
- Datos: una cuenta nueva. Seis inicios de sesión seguidos.
- Verificar: los primeros cinco entregan token. El sexto se rechaza por límite excedido. Si el sexto funciona, el caso falla.

#### CPA-A05 Acceso sin sesión válida
- Técnica: partición de equivalencia. Prioridad 1. Ref.: RP-04.
- Datos: peticiones a los endpoints de deudas y de grupos sin token, con un token alterado (cambia un carácter) y con encabezado vacío.
- Verificar: todas se rechazan con 401 o 403.

#### CPA-A06 Crear deuda entre usuarios
- Técnica: escenario de caso de uso. Prioridad 1. Ref.: CU-05.
- Datos: dos usuarios amigos (A y B). A crea una deuda de 150.00 MXN con propósito y descripción, con B como deudor y A como acreedor.
- Verificar: la deuda se crea en PENDING. A la ve en su lista de cuentas por cobrar y B en su lista de cuentas por pagar, con el rol correcto.

#### CPA-A07 Datos inválidos de la deuda
- Técnica: partición y valores límite. Prioridad 1. Ref.: CU-05.
- Datos: cuatro peticiones: propósito de 31 caracteres, descripción de 201, monto negativo y moneda `mxn`. Usa una prueba parametrizada.
- Verificar: cada una se rechaza con 4xx y no se crea ninguna deuda (consulta la lista del usuario antes y después).

#### CPA-A08 Ver la deuda de otro usuario
- Técnica: tabla de decisión. Prioridad 1. Ref.: RP-04.
- Datos: una deuda entre A y B. A, B y un usuario C ajeno piden `GET /debts/{id}`.
- Verificar: A y B la ven (2xx). C es rechazado (403 o 404).

#### CPA-A09 Aceptar dos veces la misma deuda
- Técnica: máquina de estados. Prioridad 1. Ref.: RP-05.
- Datos: una deuda en PENDING. El deudor la acepta dos veces.
- Verificar: la primera deja ACCEPTED. La segunda se rechaza con 4xx y el estado sigue en ACCEPTED.

#### CPA-A10 Ciclo completo de pago
- Técnica: máquina de estados. Prioridad 1. Ref.: CU-10, CU-11.
- Datos: una deuda entre A (acreedor) y B (deudor).
- Pasos: crear, aceptar (B), reportar pago (B), confirmar pago (A).
- Verificar: después de cada paso, el estado de la deuda (`GET /debts/{id}`) es PENDING, ACCEPTED, PAYMENT_CONFIRMATION_PENDING y PAYMENT_CONFIRMED.

#### CPA-A11 Eliminar deuda según el rol
- Técnica: tabla de decisión. Prioridad 1. Ref.: RP-03.
- Puede fallar.
- Datos: tres deudas iguales y tres actores: acreedor, deudor y ajeno.
- Verificar: solo el acreedor elimina (2xx y la deuda ya no existe). Deudor y ajeno son rechazados y la deuda sigue existiendo.
- Nota: etiqueta `riesgo-conocido` si falla.

#### CPA-A12 Deuda grupal con datos inválidos
- Técnica: partición de equivalencia. Prioridad 2. Ref.: CU-08, RP-01, FS-04.
- Datos: un grupo de tres miembros. Tres peticiones a `POST /groups/group-debt`: con un deudor que no es miembro, con un monto negativo y con la lista de deudores vacía.
- Verificar: cada una se rechaza con 4xx y no se crea ninguna deuda.
- Nota: el servidor no recibe el monto total, así que no se puede probar una suma distinta al total. Es el riesgo RP-01. Anótalo en un comentario del test.

## 7. Interfaz web con Playwright

### 7.1 Configuración

- Misma carpeta `web-api`. Proyectos de navegador en `playwright.config.ts`: `chromium`, `firefox`, `webkit` y `edge` (con `channel: 'msedge'`). `baseURL` igual a `WEB_URL`.
- Selectores: usa primero `getByTestId` (en Expo web, `testID` se vuelve `data-testid`), luego `getByRole` y por último el texto visible en español. Evita selectores CSS frágiles.
- Activa captura de pantalla y video solo al fallar, y traza en el primer reintento.
- Archivos sugeridos: `tests/web/registro.web.spec.ts`, `login.web.spec.ts`, `deuda-rapida.web.spec.ts`, `deuda-entre-usuarios.web.spec.ts`, `deuda-grupal.web.spec.ts`.
- Los datos previos (usuarios, amigos, grupos) se crean por API con los ayudantes. La interfaz solo se usa para el paso que se prueba.
- Si faltan `testID`, sigue la sección 8.3.

### 7.2 Casos

#### CPA-W01 Registro desde la pantalla web
- Técnica: escenario de caso de uso. Prioridad 1. Ref.: CU-01.
- Pasos: abrir la pantalla de registro, llenar correo único, nombre, apellido, contraseña y teléfono, enviar.
- Verificar: la app entra a la pantalla principal de deudas. Se ven las secciones de cuentas por pagar y por cobrar.

#### CPA-W02 Inicio de sesión válido e inválido
- Técnica: tabla de decisión. Prioridad 1. Ref.: CU-02, RNF-05.
- Pasos: con un usuario creado por API, iniciar sesión con la contraseña correcta y con una incorrecta.
- Verificar: la correcta entra. La incorrecta muestra un mensaje en español y se queda en la pantalla de inicio de sesión.

#### CPA-W03 Crear deuda rápida
- Técnica: escenario de caso de uso. Prioridad 1. Ref.: CU-04, RNF-06.
- Pasos: botón "+", concepto, monto, descripción, "Continuar", elegir rol (deudor o acreedor), nombre de la otra persona, "Crear".
- Verificar: la deuda aparece en la sección correcta según el rol (por pagar si es deudor, por cobrar si es acreedor), con el concepto y el monto. Haz una prueba para cada rol.
- Adjunta al reporte el número de pasos que se hicieron (RNF-06 pide máximo 5). No lo conviertas en una verificación que falle.

#### CPA-W04 Deuda entre dos usuarios
- Técnica: escenario con dos sesiones. Prioridad 1. Ref.: CU-05, CU-10.
- Preparar: usuarios A y B amigos, creados por API.
- Pasos: en un contexto de navegador, A crea la deuda para B. En otro contexto, B inicia sesión y acepta.
- Verificar: B ve la deuda pendiente antes de aceptar. Después de aceptar, A ve la deuda como aceptada (recarga la pantalla si hace falta). Confirma el estado también por API.

#### CPA-W05 Deuda grupal en partes iguales
- Técnica: valores límite. Prioridad 1. Ref.: CU-08, RP-02.
- Preparar: un grupo de 3 integrantes (creador más 2) creado por API.
- Pasos: entrar al grupo, "+", concepto, descripción, partes iguales, monto 10.00, continuar, finalizar.
- Verificar: los montos que muestra la pantalla suman 10.00. Se crean deudas para los integrantes marcados (confirma por API la suma y el número de deudas).
- Nota: si la suma no es igual a 10.00, etiqueta `riesgo-conocido`.

#### CPA-W06 Varios navegadores
- Técnica: prueba de compatibilidad. Prioridad 2. Ref.: RNF-12.
- Pasos: ejecutar CPA-W01, CPA-W02 y CPA-W03 en los cuatro proyectos de navegador.
- Verificar: el resultado es el mismo en los cuatro. En un comentario del archivo de configuración aclara que WebKit solo aproxima a Safari.

## 8. Android con Appium y WebdriverIO

### 8.1 Configuración

- Carpeta `tests-automatizadas/android`. TypeScript con WebdriverIO, framework Mocha, servicio de Appium y reportero de Allure (`@wdio/allure-reporter`) con la carpeta común.
- Appium instalado con `npm install -g appium` y el driver con `appium driver install uiautomator2`. Revisa con `appium driver doctor uiautomator2`.
- Capacidades: `platformName` Android, `appium:automationName` UiAutomator2, `appium:platformVersion` 10, `appium:deviceName` del emulador y `appium:app` con la ruta de `ANDROID_APK`. Define también `appium:newCommandTimeout` y `appium:autoGrantPermissions`.
- El emulador es un Android 10 (API 29) ya iniciado. No lo crees desde el script.
- Expo Go no sirve para estas pruebas. La app debe ser un APK propio. Documenta en el README un comando que genere el APK, por ejemplo `npx expo run:android --variant release` o una compilación local con EAS Build, el que funcione.
- Archivos sugeridos: `test/specs/registro.android.spec.ts`, `login.android.spec.ts`, `deuda-rapida.android.spec.ts`, `aceptar-deuda.android.spec.ts`, `pagar-deuda.android.spec.ts`.
- Datos previos por API con los mismos ayudantes (reutiliza o copia `helpers/api.ts`).
- Excluido: escanear el QR del amigo (CU-03). Requiere cámara y queda manual.

### 8.2 Casos

#### CPA-M01 Registro en Android
- Técnica: escenario de caso de uso. Prioridad 1. Ref.: CU-01, RNF-13.
- Pasos: abrir la app, ir a registro, llenar datos únicos, enviar.
- Verificar: se ve la pantalla principal de deudas. Confirma por API que la cuenta existe (inicio de sesión exitoso con esos datos).

#### CPA-M02 Inicio de sesión en Android
- Técnica: tabla de decisión. Prioridad 1. Ref.: CU-02.
- Pasos y verificación: igual que CPA-W02, con el usuario creado por API.

#### CPA-M03 Crear deuda rápida en Android
- Técnica: escenario de caso de uso. Prioridad 1. Ref.: CU-04.
- Pasos y verificación: igual que CPA-W03 para el rol deudor.

#### CPA-M04 Aceptar una deuda recibida
- Técnica: escenario de caso de uso. Prioridad 1. Ref.: CU-10.
- Preparar: usuarios A y B amigos. B es el usuario que inicia sesión en el emulador. A crea por API una deuda para B.
- Pasos: B abre la deuda pendiente y toca "Aceptar".
- Verificar: la deuda se ve como aceptada en la app. Confirma por API que el estado es ACCEPTED.

#### CPA-M05 Marcar una deuda como pagada
- Técnica: máquina de estados. Prioridad 1. Ref.: CU-11.
- Preparar: deuda aceptada donde el usuario del emulador es el deudor.
- Pasos: pestaña "Por pagar", abrir la deuda, "Marcar como pagada".
- Verificar: la deuda queda en espera de confirmación del acreedor. Confirma por API que el estado es PAYMENT_CONFIRMATION_PENDING.

### 8.3 Identificadores de prueba (testID)

Busca en el cliente si los elementos clave tienen `testID` o `accessibilityLabel`. En React Native, `testID` se vuelve `resource-id` en Android y `data-testid` en la web de Expo.

Si faltan, no modifiques el código del cliente. Haz estas dos cosas:

1. Escribe `PETICION_TESTID.md` con una tabla por pantalla: elemento, `testID` propuesto y archivo. Usa nombres en minúsculas con guiones, por ejemplo `login-email`, `login-password`, `login-submit`, `register-submit`, `debts-add-button`, `debt-concept`, `debt-amount`, `debt-description`, `debt-continue`, `debt-role-debtor`, `debt-role-creditor`, `debt-target-name`, `debt-create`, `tab-por-pagar`, `tab-por-cobrar`, `debt-accept`, `debt-mark-paid`, `group-debt-amount`.
2. Mientras tanto, usa selectores por texto visible en español y deja un comentario `TODO testID` en cada uno.

## 9. Seguridad

Todos los reportes van a `tests-automatizadas/security/reports`. Crea un script de npm por herramienta y uno que las corra todas (sección 11). Revisa los parámetros contra la documentación de la versión instalada.

### 9.1 CPA-S01 Semgrep
- Técnica: caja blanca estática. Ref.: RNF-01, RP-08.
- Reglas: `p/java`, `p/typescript`, `p/owasp-top-ten` y `p/secrets`. Desactiva el envío de métricas (`--metrics=off`).
- Alcance: carpetas `backend` y `frontend`. Excluye `node_modules`, `target` y `build`.
- Salidas: JSON y texto legible.
- Criterio: cero hallazgos de severidad ERROR sin justificar. Los WARNING se listan para revisión. El script debe terminar con código distinto de cero si hay ERROR.
- Entregable extra: `security/semgrep-hallazgos.md` con una tabla vacía para que el equipo anote cada hallazgo (archivo, regla, real o falso positivo, justificación).

### 9.2 CPA-S02 OWASP Dependency-Check
- Técnica: caja blanca estática. Ref.: RP-08.
- Backend: plugin de Maven `org.owasp:dependency-check-maven` con la clave `NVD_API_KEY` tomada de la variable de entorno. Formatos HTML y JSON.
- Cliente: línea de comandos de Dependency-Check sobre `frontend` (usa `package-lock.json`).
- Criterio: ninguna vulnerabilidad con CVSS 7.0 o más sin justificar (`failBuildOnCVSS` igual a 7).
- Nota para el README: la primera ejecución descarga la base de datos y tarda. Con la clave de la NVD tarda mucho menos.
- Entregable extra: `security/dependencias-hallazgos.md` con una tabla vacía de justificaciones.

### 9.3 CPA-S03 Trivy
- Técnica: caja blanca estática. Ref.: RP-08.
- Comando base: `trivy fs` sobre la raíz del repositorio con los escáneres `vuln,secret,misconfig` y severidades HIGH y CRITICAL.
- Salidas: JSON y tabla en texto.
- Criterio: cero secretos expuestos y cero vulnerabilidades críticas sin justificar.
- Nota: si Trivy y Dependency-Check dan resultados repetidos de dependencias, en el README explica en dos líneas en qué se parecen y en qué no.

### 9.4 CPA-S04 ZAP
- Técnica: caja negra dinámica. Ref.: RNF-02, RP-04, RP-08.
- Se ejecuta con Docker usando la imagen `ghcr.io/zaproxy/zaproxy:stable`.
- Escaneo base de la web: `zap-baseline.py` contra `WEB_URL`.
- Escaneo de API: `zap-api-scan.py` con el formato `openapi`, contra el documento OpenAPI del backend (por ejemplo `API_URL` más `/v3/api-docs`).
- Desde Docker, usa `host.docker.internal` para llegar a `localhost` en Windows y macOS. En Linux, usa la opción de red del host.
- Monta la carpeta `security/reports` como `/zap/wrk` y genera reportes HTML y JSON.
- Criterio: cero alertas de riesgo alto. Las alertas medias se revisan una por una.
- No uses escaneos activos (`zap-full-scan.py`) salvo que el equipo lo pida, y solo contra `ledgerly_test`.
- Nota para el README: con un certificado HTTPS autofirmado pueden aparecer alertas que no existirían en producción.

## 10. Allure

### 10.1 Resultados unificados

Cada herramienta escribe en la misma carpeta, `tests-automatizadas/allure-results`:

- JUnit 5: `allure-junit5` con `allure.properties`.
- Jest: `allure-jest`.
- Playwright: `allure-playwright`.
- WebdriverIO: `@wdio/allure-reporter`.

Las herramientas de seguridad no tienen adaptador. Sus reportes son archivos aparte en `security/reports` y se mencionan en el README.

### 10.2 Etiquetas obligatorias en cada prueba

Usa la API de metadatos de cada adaptador:

| Etiqueta | Valor |
|---|---|
| epic | Ledgerly |
| parentSuite | Nombre de la herramienta (Mockito, Jest, Playwright API, Playwright Web, Appium) |
| feature | FS-xx con el nombre (por ejemplo "FS-06 Deudas individuales") |
| story | CU-xx (por ejemplo "CU-10 Confirmar deuda") |
| severity | Según la tabla de la sección 2.4 |
| tag | SP-01, SP-02, SP-03 o SP-04, y los riesgos RP-xx del caso |
| tag | `riesgo-conocido` en los casos marcados "Puede fallar" |
| description | Una oración con el objetivo del caso |

Subprocesos del plan: SP-01 es componente (Mockito y Jest), SP-02 es integración (Playwright API), SP-03 es sistema funcional (Playwright web y Appium) y SP-04 es sistema no funcional (seguridad, compatibilidad y RNF).

Cada paso importante del caso se registra como paso de Allure (por ejemplo "Crear usuario A", "A crea la deuda", "B acepta la deuda"). En la interfaz, adjunta capturas al fallar. En API, adjunta la petición y la respuesta cuando una verificación falle.

### 10.3 Información del entorno

Genera `allure-results/environment.properties` con: sistema operativo, versión de JDK, versión de Node, versión de Playwright, versión de Appium, versión de Android del emulador, URL del backend, URL de la web y la etiqueta o el commit del código probado (`git describe --tags --always`).

### 10.4 Categorías de defectos (opcional)

Si la versión de Allure lo permite, agrega un `categories.json` con tres categorías: "Defecto del producto" (fallos de verificación), "Falla de la prueba o del entorno" (tiempos de espera y errores de sesión) y "Riesgo conocido" (pruebas con la etiqueta `riesgo-conocido`). Si no lo soporta, omítelo y anótalo.

### 10.5 Reporte

Allure 3 se instala con `npm install --save-dev allure` en `tests-automatizadas`. El reporte se genera con `npx allure generate allure-results`. Si Allure 3 da problemas, usa Allure 2 (`allure-commandline`) con los mismos resultados y anótalo.

## 11. Comandos de ejecución esperados

Crea scripts de npm en `tests-automatizadas/package.json` con estos nombres:

| Script | Qué hace |
|---|---|
| `test:api` | Playwright, proyecto api |
| `test:web` | Playwright, proyectos chromium, firefox, webkit y edge |
| `test:android` | WebdriverIO con Appium |
| `sec:semgrep` | CPA-S01 |
| `sec:depcheck` | CPA-S02 |
| `sec:trivy` | CPA-S03 |
| `sec:zap` | CPA-S04 |
| `sec:all` | Los cuatro anteriores en orden |
| `report` | Genera el reporte de Allure |
| `clean` | Borra `allure-results`, `allure-report` y `security/reports` |

En el backend: `mvn clean verify` corre las pruebas JUnit y Mockito, genera cobertura y aplica la regla de 80%. En el cliente: `npx jest --coverage`.

Orden recomendado de ejecución, que debe aparecer en el README:

1. Restaurar `ledgerly_test` con el respaldo.
2. Iniciar el backend con el perfil de pruebas.
3. Iniciar el cliente web con `npx expo start --web`.
4. `mvn clean verify`.
5. `npx jest --coverage`.
6. `npm run test:api`.
7. `npm run test:web`.
8. Encender el emulador y `npm run test:android`.
9. `npm run sec:all`.
10. `npm run report`.

## 12. Qué revisar en el código antes de escribir

Responde esta lista en `DISCREPANCIAS.md` antes de empezar los scripts:

1. ¿El backend usa Maven o Gradle? ¿Qué versión de Java y de Spring Boot?
2. ¿Los nombres de clases y métodos de la sección 4 existen tal cual? ¿Cuál es la firma real de `Group.generateDebts()`, de `DebtMoney.create()` y de los casos de uso?
3. ¿Cuáles son los endpoints reales de registro, inicio de sesión, amigos, grupos, deudas, aceptar, reportar pago, confirmar pago y eliminar? ¿Qué cuerpos y qué códigos de estado usan?
4. ¿Cómo se envía el token (encabezado `Authorization: Bearer`)?
5. ¿Qué librería HTTP usa el cliente y dónde está el cálculo del reparto de la deuda grupal?
6. ¿Qué rutas tiene la app de Expo (expo-router) y qué texto visible tiene cada pantalla?
7. ¿Existen `testID` o `accessibilityLabel`? ¿Cuáles faltan?
8. ¿Hay forma de crear una amistad sin escanear el QR (endpoint o script)?
9. ¿Cuál es el puerto real del backend y del cliente web?
10. ¿La complejidad ciclomática real de `AcceptDebtUseCase` es 4?

## 13. Criterios de terminado

- Los 45 casos existen, con el ID en el nombre y las etiquetas de la sección 10.
- Los scripts de npm de la sección 11 funcionan en Windows y en macOS o Linux. Si un comando solo funciona en un sistema, ofrece la alternativa.
- Una ejecución completa produce un solo reporte de Allure con las pruebas de JUnit, Jest, Playwright y Appium, y los reportes de seguridad en `security/reports`.
- Los casos "Puede fallar" están etiquetados y no están ocultos ni omitidos.
- No hay contraseñas ni claves en el código ni en el repositorio. El `.gitignore` cubre `node_modules`, `allure-results`, `allure-report`, `security/reports`, `target` y `.env`.
- Cada caso se puede ejecutar solo, sin depender de otros.
- El README explica la instalación y la ejecución paso a paso.

## 14. Fuera de alcance

- Escaneo del QR (CU-03), por la cámara.
- Edición de deuda grupal (CU-09) y expiración a siete días (CU-10), porque el modelo no los tiene todavía.
- Pruebas de carga y rendimiento, porque la ERS no tiene requisitos de rendimiento.
- Versión para iOS.
- Mantenibilidad (RNF-07 a RNF-11) y respaldos (RNF-16).
- Cambios al código de producción. Solo se proponen en `DISCREPANCIAS.md` o `PETICION_TESTID.md`.


# Reparto del trabajo de automatización (Equipo 7)

Este README contiene la división del trabajo de la actividad ADA de pruebas
automatizadas de Ledgerly. Cada integrante tiene asignado un bloque de la
especificación `Especificacion_Pruebas_Automatizadas_Ledgerly.md` y debe
entregar sus scripts, configuración y documentación en las carpetas indicadas.

La suma de los cuatro bloques cubre los 45 casos de prueba (CPA) de la
especificación, sin solapamientos.

## 1. Cómo usar este reparto con una IA

Cada integrante debe entregarle a su IA tres cosas:

1. El archivo completo `Especificacion_Pruebas_Automatizadas_Ledgerly.md`.
2. El bloque de su integrante de este README (secciones 2 a 5).
3. El código real del proyecto (backend y frontend) para que la IA lo lea
   antes de escribir, como exige la regla 1 de la sección 0.2 de la
   especificación.

Instrucción sugerida para la IA:

> Lee primero el código real del proyecto. Después lee la especificación y
> el bloque de reparto que te adjunto. Genera únicamente los scripts,
> archivos de configuración y entregables de mi bloque. Anota en
> `DISCREPANCIAS.md` cualquier diferencia entre la especificación y el
> código real. No escribas contraseñas ni claves en el código.

Cada integrante escribe en su propia rama y al final se integra todo en la
rama de pruebas. El consolidado de `DISCREPANCIAS.md` y del reporte de
Allure lo hace la integrante Villarino Budip Daniela.

## 2. Ceballos Medina José Manuel — Backend con Mockito, JUnit 5 y JaCoCo

### Casos asignados (12)
CPA-B01, CPA-B02, CPA-B03, CPA-B04, CPA-B05, CPA-B06, CPA-B07, CPA-B08,
CPA-B09, CPA-B10, CPA-B11, CPA-B12.

### Secciones de la especificación que aplican
Sección 0 completa, sección 1, sección 2, sección 3, sección 4 completa,
sección 10 (etiquetas y Allure), sección 11 (comandos del backend) y
sección 12 preguntas 1, 2, 4 y 10.

### Entregables
- `backend/pom.xml` (o `build.gradle`) con JUnit 5, Mockito,
  `allure-junit5` y JaCoCo con la regla de 80% de ramas en `DebtMoney`,
  `DebtContext`, `DebtBetweenUsers`, `QuickDebt` y `Group.generateDebts`.
- `backend/src/test/resources/allure.properties` apuntando a
  `tests-automatizadas/allure-results`.
- Archivos de prueba: `DebtMoneyTest`, `DebtContextTest`,
  `DebtBetweenUsersStateTest`, `QuickDebtTest`, `GroupGenerateDebtsTest`,
  `AcceptDebtUseCaseTest`, `CreateDebtBetweenUsersUseCaseTest`,
  `DeleteDebtUseCaseTest`.
- Aportes a `DISCREPANCIAS.md` con las respuestas a las preguntas 1, 2, 4
  y 10 de la sección 12.

### Etiquetas Allure obligatorias
- `parentSuite = Mockito`
- `feature` según FS-06, CU-04, CU-05, CU-08, CU-10, CU-11
- `severity = critical`
- `tag = SP-01` más los riesgos RP del caso
- `tag = riesgo-conocido` solo en CPA-B11

### Notas
- CPA-B01 incluye el monto 0 con nota "Registrar comportamiento".
- CPA-B11 puede fallar. Se deja fallar y se etiqueta `riesgo-conocido`.
- Usar `@ParameterizedTest` para valores límite y particiones.

## 3. Matos Uc Eduardo José — Cliente con Jest y Android con Appium

### Casos asignados (11)
Jest: CPA-F01, CPA-F02, CPA-F03, CPA-F04, CPA-F05, CPA-F06.
Appium: CPA-M01, CPA-M02, CPA-M03, CPA-M04, CPA-M05.

### Secciones de la especificación que aplican
Sección 0 completa, sección 1, sección 2, sección 3, sección 5 completa,
sección 8 completa, sección 10 y sección 12 preguntas 5, 6 y 7.

### Entregables
- `frontend/package.json` con `jest-expo`, `allure-jest` y cobertura.
- `frontend/__tests__/splitAmount.test.ts`,
  `frontend/__tests__/groupService.test.ts`,
  `frontend/__tests__/AddMembersGroupDebt.test.tsx`.
- `tests-automatizadas/android/wdio.conf.ts` con capacidades Appium
  (Android 10, UiAutomator2, `ANDROID_APK`, `autoGrantPermissions`).
- `tests-automatizadas/android/test/specs/registro.android.spec.ts`,
  `login.android.spec.ts`, `deuda-rapida.android.spec.ts`,
  `aceptar-deuda.android.spec.ts`, `pagar-deuda.android.spec.ts`.
- `PETICION_TESTID.md` con la tabla de testID propuestos por pantalla.
- Aportes a `DISCREPANCIAS.md` con las respuestas a las preguntas 5, 6 y 7
  de la sección 12.
- Instrucción en el README para generar el APK
  (`npx expo run:android --variant release` o EAS Build local).

### Etiquetas Allure obligatorias
- `parentSuite = Jest` o `parentSuite = Appium`
- `tag = SP-01` para Jest, `tag = SP-03` para Appium
- `severity` según la tabla de la sección 2.4
- `tag = riesgo-conocido` solo en CPA-F01

### Notas
- CPA-F01 puede fallar. Se deja fallar y se etiqueta `riesgo-conocido`.
- Si la lógica del reparto está dentro de la pantalla y no en una función,
  no refactorizar producción. Probar por medio del componente y anotarlo
  en `DISCREPANCIAS.md`.
- Mientras no existan testID, usar selectores por texto visible con
  comentario `TODO testID`.
- La amistad sin QR depende del ayudante que entregue Várquez Suárez.

## 4. Várquez Suárez Jorge Gabriel — API con Playwright

### Casos asignados (12)
CPA-A01, CPA-A02, CPA-A03, CPA-A04, CPA-A05, CPA-A06, CPA-A07, CPA-A08,
CPA-A09, CPA-A10, CPA-A11, CPA-A12.

### Secciones de la especificación que aplican
Sección 0 completa, sección 1, sección 2, sección 3, sección 6 completa,
sección 10 y sección 12 preguntas 3 y 8.

### Entregables
- `tests-automatizadas/web-api/playwright.config.ts` con el proyecto
  `api` (sin navegador, fixture `request`, reporteros `list`, `html` y
  `allure-playwright`).
- `tests-automatizadas/web-api/helpers/api.ts` con los ayudantes de la
  sección 2.2 (registrar, iniciar sesión, hacer amigos, crear grupo,
  crear deuda, llevar a estado). Este archivo lo reutiliza Matos Uc.
- `tests-automatizadas/web-api/tests/api/auth.api.spec.ts`,
  `debts.api.spec.ts`, `groups.api.spec.ts`.
- Script SQL de apoyo para crear amistad si no hay endpoint usable, y su
  anotación en `DISCREPANCIAS.md`.
- Aportes a `DISCREPANCIAS.md` con los endpoints reales leídos del Swagger
  y las respuestas a las preguntas 3 y 8 de la sección 12.

### Etiquetas Allure obligatorias
- `parentSuite = Playwright API`
- `tag = SP-02` más los riesgos RP del caso
- `severity = critical` para FS-01, FS-05, FS-06 y `normal` para FS-02,
  FS-03, FS-04
- `tag = riesgo-conocido` solo en CPA-A11

### Notas
- CPA-A11 puede fallar. Se deja fallar y se etiqueta `riesgo-conocido`.
- Para cada rechazo aceptar cualquier 4xx del proyecto, nunca 2xx ni 5xx.
- Adjuntar petición y respuesta al reporte cuando una verificación falle.
- Este bloque desbloquea a Matos Uc (Android) y a Villarino Budip (web)
  porque entrega los ayudantes de API y el script de amistad.

## 5. Villarino Budip Daniela — Web, Seguridad, Allure y documentación

### Casos asignados (10)
Web: CPA-W01, CPA-W02, CPA-W03, CPA-W04, CPA-W05, CPA-W06.
Seguridad: CPA-S01, CPA-S02, CPA-S03, CPA-S04.

### Secciones de la especificación que aplican
Sección 0 completa, sección 1, sección 2, sección 3, sección 7 completa,
sección 9 completa, sección 10 completa, sección 11 completa y sección 12
pregunta 9.

### Entregables
- `tests-automatizadas/web-api/playwright.config.ts` con los proyectos
  `chromium`, `firefox`, `webkit` y `edge` (`channel: 'msedge'`),
  `baseURL = WEB_URL`, captura y video solo al fallar, traza en el primer
  reintento.
- `tests-automatizadas/web-api/tests/web/registro.web.spec.ts`,
  `login.web.spec.ts`, `deuda-rapida.web.spec.ts`,
  `deuda-entre-usuarios.web.spec.ts`, `deuda-grupal.web.spec.ts`.
- `tests-automatizadas/security/` con la configuración y los scripts de
  Semgrep, Dependency-Check, Trivy y ZAP.
- `tests-automatizadas/security/semgrep-hallazgos.md` y
  `dependencias-hallazgos.md` con tablas vacías de justificaciones.
- `tests-automatizadas/package.json` con los scripts `test:api`,
  `test:web`, `test:android`, `sec:semgrep`, `sec:depcheck`, `sec:trivy`,
  `sec:zap`, `sec:all`, `report`, `clean`.
- `tests-automatizadas/allure-results/environment.properties` con SO, JDK,
  Node, Playwright, Appium, Android, `API_URL`, `WEB_URL` y
  `git describe --tags --always`.
- `tests-automatizadas/.env.example` y `.gitignore` que cubra
  `node_modules`, `allure-results`, `allure-report`, `security/reports`,
  `target` y `.env`.
- `README.md` final con instalación, variables de entorno y comandos para
  Windows y macOS/Linux, incluyendo el orden recomendado de la sección 11.
- `DISCREPANCIAS.md` consolidado con los aportes de los cuatro
  integrantes y la respuesta a la pregunta 9 de la sección 12.

### Etiquetas Allure obligatorias
- `parentSuite = Playwright Web` o `parentSuite = Seguridad`
- `tag = SP-03` para web, `tag = SP-04` para seguridad
- `severity` según la tabla de la sección 2.4
- `tag = riesgo-conocido` solo en CPA-W05

### Notas
- CPA-W05 puede fallar. Se deja fallar y se etiqueta `riesgo-conocido`.
- Usar `getByTestId` primero, luego `getByRole`, por último texto visible.
  Mientras Matos Uc no entregue los testID, usar texto con `TODO testID`.
- Los escaneos activos de ZAP solo contra `ledgerly_test`.
- Este bloque depende de los ayudantes de API de Várquez Suárez y de los
  testID de Matos Uc. Se puede avanzar en paralelo con selectores por
  texto.

## 6. Orden de trabajo y dependencias entre integrantes

| Semana | Quién | Qué entrega | A quién desbloquea |
|---|---|---|---|
| 1 | Ceballos Medina | `pom.xml` con JUnit 5, Mockito, Allure y JaCoCo más respuestas 1, 2, 4 y 10 en `DISCREPANCIAS.md` | A todos |
| 1 | Várquez Suárez | `helpers/api.ts`, endpoints reales y script de amistad | A Matos Uc y a Villarino Budip |
| 2 | Matos Uc | Configuración Jest y `PETICION_TESTID.md` | A Villarino Budip y a sí mismo |
| 2 | Villarino Budip | `package.json` de `tests-automatizadas`, `.env.example`, `.gitignore` y Allure 3 instalado | A todos |
| 3 | Los cuatro | Casos de prueba de su bloque | — |
| 4 | Villarino Budip | `README.md` final, `DISCREPANCIAS.md` consolidado, `environment.properties` y reporte Allure unificado | Entrega final |

## 7. Reglas compartidas por los cuatro integrantes

1. Leer el código real antes de escribir. Cualquier diferencia va a
   `DISCREPANCIAS.md`.
2. No cambiar una verificación para que pase. Si el sistema falla, la
   prueba falla.
3. Los casos "Puede fallar" (CPA-B11, CPA-A11, CPA-F01, CPA-W05) se dejan
   fallar y se etiquetan `riesgo-conocido`.
4. Los casos sin resultado esperado definido (CPA-B01 monto 0 y los
   marcados "Registrar comportamiento") llevan nota al reporte indicando
   que la decisión está pendiente.
5. Cada prueba es independiente. Crea sus propios datos con correos
   `auto.<timestamp>.<random>@example.com` y teléfonos `999xxxxxxx`.
6. Sin contraseñas ni claves en código. Todo sale de variables de entorno
   de la sección 3.2.
7. Comentarios y nombres de prueba en español. Prosa sencilla, sin rayas
   largas ni punto y coma.
8. Etiquetas Allure obligatorias de la sección 10.2 en cada prueba.

## 8. Checklist de entrega por integrante

Antes de cerrar el bloque, cada integrante verifica:

- [ ] Todos los casos de su bloque existen con el ID en el nombre.
- [ ] Cada caso tiene las etiquetas Allure de la sección 10.2.
- [ ] Cada caso se ejecuta solo, sin depender de otros.
- [ ] Los entregables de su bloque están en las rutas indicadas.
- [ ] Sus aportes a `DISCREPANCIAS.md` están escritos.
- [ ] No hay contraseñas ni claves en su código.
- [ ] Los casos "Puede fallar" están etiquetados y no omitidos.
- [ ] Los casos con comportamiento pendiente llevan nota en el reporte.