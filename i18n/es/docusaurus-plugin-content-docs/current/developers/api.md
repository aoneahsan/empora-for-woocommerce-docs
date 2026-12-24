---
id: api
title: "La API de Empora: rutas y ejemplos"
sidebar_label: "La API de Empora"
description: "Todas las rutas de la API de Empora con ejemplos en curl y respuestas reales: lea sus licencias, sitios, plan y conexiones de tienda, desactive un sitio o cambie el nombre de una conexión."
sidebar_position: 3
keywords:
  - empora api
  - empora rest api
  - woocommerce licence api
  - empora openapi
  - deactivate licence site api
last_update:
  date: 2026-11-21
---

# La API de Empora

**La API de Empora lee sus propias licencias, los sitios en los que están activadas, su plan y sus conexiones de
tiendas, y hace dos cambios: desactivar un sitio y cambiar el nombre de una conexión.** Desconectar una tienda se puede
pedir, y luego espera su confirmación en Empora. Su dirección es:

```text
https://empora-api.aoneahsan.com/api/v1
```

Cada ruta de abajo responde en JSON y solo accede a la cuenta a la que pertenece la clave. Un registro de la cuenta de
otra persona responde `404`, nunca `403`, así que una clave ni siquiera puede saber que existe.

La descripción legible por máquina es [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json)
(OpenAPI 3.1, también en [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md)). No necesita clave, y se genera
a partir de la misma lista que las rutas, así que una ruta de esta página que no aparezca ahí es un error de esta página.

## Cómo autenticar las solicitudes {#signing-requests}

Envíe una [clave de acceso](./access-keys.md) como token bearer:

```bash
export EMPORA_KEY='em_pat_…'

curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

Si la clave falta, se quitó, venció o está mal escrita, la respuesta es `401`:

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Send an access key as a bearer token: Authorization: Bearer em_pat_…"
  }
}
```

La API solo acepta claves. El inicio de sesión de su navegador en el panel no funciona aquí, y una clave de licencia
tampoco.

## Qué devuelve {#what-comes-back}

Un solo elemento se devuelve dentro de `data`:

```json
{ "success": true, "data": { "id": 4182, "plan": "professional" } }
```

Una lista se devuelve como un arreglo dentro de `data`, con el cursor de la página siguiente en `meta`:

```json
{ "success": true, "data": [ { "id": 4182 } ], "meta": { "next_cursor": null } }
```

Las fechas están en ISO 8601 con desfase horario, como `2026-11-21T09:14:03+00:00`. Un campo sin valor es `null`,
nunca falta: cada respuesta de una parte lleva los mismos campos.

## Errores {#errors}

Todos los errores tienen la misma forma:

```json
{
  "success": false,
  "error": {
    "code": "SCOPE_REQUIRED",
    "message": "This key was not given that. Make a new key and tick it.",
    "details": { "scope": "stores:write" }
  }
}
```

| Estado | `code` | Cuándo |
|---|---|---|
| 401 | `UNAUTHENTICATED` | No hay clave, o la clave se quitó, venció o no es una clave real |
| 403 | `SCOPE_REQUIRED` | La clave no tiene marcada la casilla que necesita esta ruta. `details.scope` la nombra |
| 404 | `NOT_FOUND` | No hay nada con ese id en su cuenta |
| 422 | `VALIDATION_FAILED` | Un parámetro o el cuerpo es incorrecto. `details` indica cuál |
| 422 | `INVALID_CURSOR` | El cursor no es uno que Empora haya dado para esta lista, o tiene más de 15 minutos |
| 429 | `DAILY_REQUEST_LIMIT` | Ya se usaron las solicitudes de hoy de su plan |
| 429 | `TOO_MANY_REQUESTS` | Más de 120 solicitudes en un minuto desde una misma dirección |

Lea `code`, no `message`. Los códigos no cambian; los mensajes están escritos para personas y pueden reformularse.

## Páginas de resultados {#pages-of-results}

Las listas muestran primero lo más reciente, 20 por página. Pida hasta 50 con `limit`. Cuando
`meta.next_cursor` es una cadena, devuélvala como `cursor` para obtener la página siguiente; cuando es `null`, ya tiene
la última página.

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?limit=50&cursor=$NEXT" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

Un cursor dura 15 minutos y pertenece a una sola lista. No se puede reutilizar en otra lista ni leer para ver lo que contiene.

## Límites de solicitudes {#rate-limits}

Cada llamada hecha con una clave válida cuenta para las **solicitudes al día** de su plan, incluida una llamada
rechazada por no tener marcada una casilla. El conteo se reinicia a la medianoche UTC. Cada respuesta lleva:

| Encabezado | Contiene |
|---|---|
| `RateLimit-Limit` | Las solicitudes al día de su plan |
| `RateLimit-Remaining` | Lo que queda hoy |
| `RateLimit-Reset` | Los segundos que faltan para la medianoche UTC |

Pasado el límite, la respuesta es `429`, con `Retry-After` en segundos y `details.resets_at`. No se cobra nada ni se
pone nada en cola: vuelva a llamar después del reinicio. Las cifras de cada plan están en
[Límites de cada plan](./index.md#limits-on-each-plan).

## Su cuenta {#your-account}

### `GET /account` {#get-account}

Su nombre, su plan, lo que puede hacer esta clave y el uso de hoy de los límites de su plan. Cualquier clave puede
llamar a esta ruta. La respuesta aparece en [Comprobar qué puede hacer una clave](./access-keys.md#checking-what-a-key-can-do).

## Licencias {#licences}

Requiere **Licencias, Leer** (`licences:read`).

### `GET /licences` {#get-licences}

Sus licencias, de la más reciente a la más antigua.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 4182,
      "plan": "professional",
      "status": "active",
      "expires_at": "2027-11-21T09:14:03+00:00",
      "max_sites": 1,
      "active_sites": 1,
      "created_at": "2025-11-21T09:12:40+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`status` es `active`, `expired`, `suspended` o `revoked`. `expires_at` es `null` para una licencia que no vence.
`active_sites` cuenta los sitios activados en ella ahora. La clave de licencia en sí nunca aparece en una respuesta.

### `GET /licences/{id}` {#get-licence}

Una licencia, con la misma forma.

## Sitios {#sites}

Para leer se necesita **Sitios, Leer** (`sites:read`).

### `GET /sites` {#get-sites}

Dónde están activadas sus licencias, del sitio más reciente al más antiguo. Agregue `licence_id` para ver solo los
sitios de una licencia.

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?licence_id=4182" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 9031,
      "licence_id": 4182,
      "site_url": "https://shop.example.com",
      "site_name": "Harbour Tea Co.",
      "wp_version": "6.8.3",
      "wc_version": "10.3.0",
      "plugin_version": "1.0.0",
      "is_active": true,
      "activated_at": "2026-02-03T11:20:15+00:00",
      "last_validated_at": "2026-11-21T06:00:02+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

Las versiones son las que informó el plugin la última vez que se comunicó con el servidor, así que pueden estar un día
atrasadas respecto de su tienda.

### `POST /sites/{id}/deactivate` {#deactivate-site}

Requiere **Sitios, Desactivar un sitio** (`sites:write`). Libera el lugar del sitio en su licencia, igual que
**Desactivar** en su panel. El plugin de ese sitio deja de validarse con esta licencia hasta que se vuelva a activar.
Los datos propios de la tienda no se tocan.

```bash
curl -s -X POST https://empora-api.aoneahsan.com/api/v1/sites/9031/deactivate \
  -H "Authorization: Bearer $EMPORA_KEY"
```

La respuesta es el sitio con `"is_active": false`. Desactivar un sitio que ya está inactivo no cambia nada y devuelve la
misma respuesta.

## Plan y facturación {#plan}

### `GET /plan` {#get-plan}

Requiere **Plan y facturación, Leer** (`plan:read`).

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/plan \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "plan": "professional",
    "status": "active",
    "current_period_end": "2026-12-21T09:14:03+00:00",
    "cancel_at_period_end": false,
    "pending_plan": null
  }
}
```

Una cuenta sin plan de pago responde `"status": "none"` con su plan, normalmente `free`. `pending_plan` indica un cambio
de plan ya programado para más adelante, y es `null` cuando no hay ninguno. Los datos de tarjetas nunca están aquí; los guarda Polar.

## Conexiones de tiendas {#stores}

Para leer se necesita **Conexiones de tiendas, Leer** (`stores:read`).

### `GET /stores` {#get-stores}

Las tiendas conectadas a su panel, de la más reciente a la más antigua.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/stores \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 311,
      "name": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "status": "connected",
      "last_sync_at": "2026-11-21T08:00:11+00:00",
      "last_sync_status": "ok",
      "totals": { "orders": 12, "revenue": 340.5 },
      "created_at": "2026-03-14T16:41:09+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`totals` contiene las cifras que su página Resumen muestra para esa tienda, solo números y como máximo 20, y es `null`
antes de la primera sincronización. Qué cifras aparecen depende de lo que informó la tienda. Un nombre, un correo o
cualquier otro dato de un comprador no puede viajar en este campo: todo lo que no sea un número se descarta. Las claves
de WooCommerce que Empora guarda para la conexión nunca aparecen en una respuesta.

### `GET /stores/{id}` {#get-store}

Una conexión de tienda, con la misma forma.

### `PATCH /stores/{id}` {#rename-store}

Requiere **Conexiones de tiendas, Cambiar el nombre de una conexión** (`stores:write`). Solo cambia el nombre en
Empora; la tienda en sí no se toca.

```bash
curl -s -X PATCH https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "Harbour Tea, wholesale"}'
```

El nombre tiene de 1 a 120 caracteres, y se le quita cualquier HTML. La respuesta es la conexión con su nombre nuevo.

### `DELETE /stores/{id}` {#disconnect-store}

Requiere **Conexiones de tiendas, Desconectar una tienda** (`stores:delete`). Esto no desconecta nada. Solo lo pide, y
responde `202` con un enlace para usted:

```bash
curl -s -X DELETE https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "ref": "rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "status": "waiting",
    "kind": "store",
    "asked_by": "Monthly sales sheet",
    "preview": {
      "store": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "connected_at": "2026-03-14T16:41:09+00:00"
    },
    "confirm_url": "https://empora.aoneahsan.com/dashboard/confirm/rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "expires_at": "2026-11-21T09:24:03+00:00",
    "note": "Nothing happens unless you say yes here."
  }
}
```

## Las eliminaciones esperan su confirmación {#removals-wait-for-you}

Una eliminación que pide una clave o un asistente es solo una solicitud. Usted abre `confirm_url`, con la sesión
iniciada en Empora, y lee lo que se va y lo que se queda:

- **Lo que se va:** la conexión entre esa tienda y su panel, las claves de WooCommerce que Empora guarda para ella
  (eliminadas definitivamente) y sus totales en su página Resumen.
- **Lo que se queda:** su tienda, con sus pedidos, clientes y productos; el plugin de Empora en ella; y su licencia.

Luego elige **Desconectar** o **Mantenerla conectada**. Ni la clave ni un asistente pueden responder por usted. Una
solicitud dura 10 minutos; después vence y no cambia nada. Las solicitudes que siguen en espera también aparecen en la
parte superior de Otras aplicaciones.

### `GET /removals/{ref}` {#get-removal}

Indica si se respondió una solicitud que hizo esta cuenta. Cualquier clave puede llamar a esta ruta.

| `status` | Significa |
|---|---|
| `waiting` | Nadie respondió todavía, y no pasaron los 10 minutos |
| `done` | Usted dijo que sí, y la tienda está desconectada |
| `kept` | Usted dijo que no. No cambió nada |
| `gone` | Usted dijo que sí, pero la conexión ya no existía |
| `expired` | Nadie respondió en 10 minutos. No cambió nada |

## Lo que la API nunca entrega {#what-the-api-never-serves}

- Las claves de licencia, y las claves de WooCommerce detrás de una conexión de tienda.
- Información sobre sus compradores o pedidos. Está en su tienda, y la API no tiene ninguna ruta hacia ella.
- Los datos de tarjetas o su inicio de sesión con Google.
- Las licencias, los sitios o las tiendas de cualquier otra persona.
- Cambios en la cuenta más allá de los tres de esta página: ni licencias nuevas, ni cambios de plan, ni eliminación de la cuenta.
