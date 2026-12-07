# INC-003 - Verificación de la clave JWT

Fecha: 2026-12-06 18:55:38 CST
Commit base: b074f49

## Configuración actual

```
18:jwt.secret=${JWT_SECRET}
```

Resultado: la clave se lee únicamente de la variable de entorno JWT_SECRET; no hay valor por defecto en el archivo.

## Búsqueda del valor anterior (sin mostrarlo)

- Longitud del valor anterior: 21 caracteres Base64 (120 bits aprox.)
- Archivos del árbol de trabajo que lo contienen: 0
- Commits del historial donde aparece o se elimina:
  - e2cc891 2026-11-30 ledgerly back y front para pruebas

El valor sigue en el historial de git: debe considerarse comprometido y no reutilizarse en ningún entorno.

## Pruebas de arranque del backend

Base de datos: MySQL 8.0.41 en Docker (contenedor ledgerly-mysql, base ledgerly_test, datos no productivos)

| Escenario | Resultado | Evidencia en el log |
|---|---|---|
| Sin JWT_SECRET | NO ARRANCÓ (esperado) | Could not resolve placeholder 'JWT_SECRET' in value  |
| Clave de 128 bits | NO ARRANCÓ (esperado) | WeakKeyException: The specified key byte array is 128 bits which is not secure enough for any JWT HMAC-SHA algorithm |
| Clave aleatoria de 384 bits | ARRANCÓ (esperado) | WeakKeyException en el log: 0 |

La clave usada en cada escenario se generó en memoria con /dev/urandom y no se escribió en ningún archivo.
