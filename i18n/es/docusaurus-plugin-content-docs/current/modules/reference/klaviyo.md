---
id: klaviyo
title: "Integración con Klaviyo"
description: "Envíe a Klaviyo los eventos de la tienda, los perfiles de clientes y el catálogo de productos, con una cola de entrega idempotente, reintentos registrados y consentimientos separados para correo y SMS."
keywords:
  - klaviyo woocommerce
  - email marketing integration
  - customer profile sync
  - catalog sync
format: md
---
## Descripción general {#overview}

Integración con Klaviyo envía la actividad de la tienda a Klaviyo para que sus flujos de correo y SMS puedan actuar a partir de ella. Se mueven tres cosas: los **eventos** (un producto visto o agregado al carrito, un pedido realizado, cancelado o reembolsado), los **perfiles** (el registro del cliente, con su consentimiento) y el **catálogo** (los productos, para que Klaviyo pueda mostrarlos en un correo).

Lo que distingue a este módulo de un simple webhook es que da por hecho que la entrega puede fallar. Cada evento entra en una cola de una tabla local con una **clave de idempotencia**, un estado, un contador de intentos y la hora del siguiente reintento, y una tarea de reintentos se ocupa de los fallos. La respuesta de Klaviyo queda guardada junto al evento, así que un fallo se puede diagnosticar en lugar de adivinar.

El consentimiento se modela de forma explícita: la correspondencia de perfiles registra por separado el consentimiento para correo y el consentimiento para SMS.

Está pensado para tiendas que llevan su marketing en Klaviyo.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `klaviyo` |
| Nivel | Premium |
| Clave de autorización | `klaviyo` |
| Pestaña de administración | `klaviyo` |
| Opción de activación | `aiowc_module_enabled_klaviyo` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

`registerHooks()` registra las rutas REST y las tareas, y después registra los listeners de eventos de WooCommerce **solo cuando la tienda está conectada**. Así debe ser: sin credenciales no se captura ningún evento de la tienda, y no se acumula una cola detrás de una conexión que no existe.

## Ajustes {#settings}

Los ajustes se leen y se escriben con `GET`/`POST /klaviyo/settings`. Las credenciales se guardan en un repositorio de credenciales propio, no junto a los ajustes comunes.

## Eventos {#events}

El listener captura estos eventos de WooCommerce y WordPress:

| Hook | Qué significa para Klaviyo |
| --- | --- |
| `woocommerce_add_to_cart` | Se agregó un producto a un carrito. |
| `woocommerce_checkout_init` | Se inició el proceso de pago. |
| `woocommerce_checkout_order_processed` | Se realizó un pedido. |
| `woocommerce_order_status_completed` | Se completó un pedido. |
| `woocommerce_order_status_cancelled` | Se canceló un pedido. |
| `woocommerce_order_status_refunded` | Se reembolsó un pedido. |
| `woocommerce_created_customer` | Se creó una cuenta de cliente. |
| `woocommerce_customer_save_address`, `profile_update` | Cambiaron los datos de un cliente. |

Cada uno se convierte en una fila con su tipo y su nombre, el correo y el id del cliente, los datos en JSON y una **clave de idempotencia**. Esa clave es lo que impide que un hook que se vuelve a disparar, o una tarea que se reintenta, registre el mismo evento dos veces en Klaviyo.

## Entrega y reintentos {#delivery-and-retries}

El estado de un evento es `pending`, `sent`, `failed` o `retrying`, con un contador de intentos, la hora del último intento y la del siguiente. Una tarea de envío vacía la cola y una tarea de reintentos se ocupa de los fallos, y guarda en la fila el mensaje de error y la respuesta que devolvió Klaviyo.

Los reintentos también se pueden lanzar a mano: `/klaviyo/events/retry` reintenta uno y `/klaviyo/events/retry-all` reintenta todo lo pendiente, que es lo que usa un administrador después de corregir una credencial o de una caída del servicio.

## Perfiles y consentimiento {#profiles-and-consent}

La correspondencia de un perfil vincula a un cliente de WooCommerce con un id de perfil de Klaviyo y registra el correo, el teléfono, **el consentimiento para correo y el consentimiento para SMS por separado**, además de un hash de las propiedades enviadas la última vez, para no volver a enviar un perfil que no cambió.

Los indicadores de consentimiento separados importan: aceptar correos no es aceptar SMS, y un módulo que junta los dos deja a la tienda en el lado equivocado de esa diferencia.

## Catálogo {#catalogue}

Los elementos del catálogo vinculan un producto de WooCommerce con un id de elemento de Klaviyo, con un hash de sincronización y un estado `pending`, `synced` o `failed`, además del error cuando falló.

## Pantalla de administración {#admin-screen}

La pestaña **Klaviyo** conecta y desconecta la cuenta, muestra la conexión y un resumen, lista las listas de Klaviyo y los perfiles vinculados, lanza una sincronización de perfiles o del catálogo y muestra el estado del catálogo, lee y vacía el registro de eventos, reintenta los eventos fallidos uno por uno o todos a la vez, edita los ajustes y ejecuta un diagnóstico con una acción de reparación.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`, responden con el sobre `{ success, data, message }` y requieren un administrador.

| Método | Ruta | Propósito |
| --- | --- | --- |
| POST | `/klaviyo/connect` | Conectar la cuenta. |
| POST | `/klaviyo/disconnect` | Desconectarla. |
| GET | `/klaviyo/connection` | Si la tienda está conectada. |
| GET | `/klaviyo/overview` | Resumen de los eventos, los perfiles y el estado del catálogo. |
| GET | `/klaviyo/lists` | Las listas de la cuenta conectada. |
| GET | `/klaviyo/profiles` | Los perfiles de clientes vinculados. |
| POST | `/klaviyo/profiles/sync` | Sincronizar los perfiles ahora. |
| GET | `/klaviyo/catalog/status` | El estado de la sincronización del catálogo. |
| POST | `/klaviyo/catalog/sync` | Sincronizar el catálogo ahora. |
| GET | `/klaviyo/events/logs` | La cola de eventos y su historial. |
| POST | `/klaviyo/events/retry` | Reintentar un evento. |
| POST | `/klaviyo/events/retry-all` | Reintentar todo lo pendiente. |
| POST | `/klaviyo/events/logs/clear` | Vaciar el registro. |
| GET / POST | `/klaviyo/settings` | Leer y escribir los ajustes. |
| GET | `/klaviyo/diagnostics` | Los problemas detectados. |
| POST | `/klaviyo/diagnostics/repair` | Repararlos. |

## Integración con WooCommerce {#woocommerce-integration}

Además de los hooks de eventos de arriba, el módulo registra `cron_schedules` para agregar el intervalo con el que corren sus tareas de sincronización. No muestra nada en la tienda ni cambia ningún comportamiento de WooCommerce: observa e informa.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_klaviyo_event_logs` | La cola de eventos: tipo y nombre, correo e id del cliente, datos, clave de idempotencia, estado, intentos, último intento y siguiente reintento, mensaje de error y respuesta de Klaviyo. |
| `{prefix}aiowc_klaviyo_profile_mappings` | Cliente vinculado a un perfil de Klaviyo: id del perfil, correo, teléfono, consentimiento para correo y para SMS, un hash de las propiedades y la hora de la última sincronización. |
| `{prefix}aiowc_klaviyo_catalog_items` | Producto vinculado a un elemento de Klaviyo: id del elemento, hash de sincronización, estado, hora de la última sincronización y el error, si lo hubo. |

## Tareas en segundo plano {#background-jobs}

| Hook | Tarea |
| --- | --- |
| `aiowc_klaviyo_send_event` | Vacía la cola de eventos pendientes. |
| `aiowc_klaviyo_retry_failed` | Vuelve a intentar los eventos fallidos según su calendario de reintentos. |
| `aiowc_klaviyo_profile_sync` | Sincroniza los perfiles de clientes. |
| `aiowc_klaviyo_catalog_sync` | Sincroniza el catálogo de productos. |
| `aiowc_klaviyo_log_cleanup` | Depura las filas de eventos antiguas. |

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_klaviyo_event_log_created` / `_updated` | Un evento entra en la cola o cambia su estado. |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

## Límites de la autorización {#entitlement-limits}

`klaviyo` es un permiso de sí o no, sin tope de eventos, perfiles ni elementos del catálogo. Del lado de Klaviyo se aplican los límites de su propia cuenta.

## Comprobación de estado {#health-check}

La ruta de diagnóstico informa del estado del propio módulo, y la acción de reparación corrige lo que puede.

## Limitaciones conocidas {#known-gaps}

- **Hacen falta una cuenta de Klaviyo y credenciales de API**, y el plugin no trae ninguna. Hasta que la tienda conecte una, el módulo no captura ningún evento. Es el comportamiento correcto, pero significa que “no pasa nada” es el estado esperado antes de conectar.
- 🔴 **Los datos personales de los clientes salen de la tienda.** Los eventos llevan el correo del cliente y unos datos en JSON; los perfiles llevan el correo y el teléfono. Ese es todo el propósito de la integración, pero es una transferencia de datos de clientes identificables a un tercero, y debe figurar en el aviso de privacidad de la tienda, con una base legal y, cuando corresponda, un acuerdo de procesamiento de datos con Klaviyo.
- El módulo registra en el perfil el consentimiento para correo y para SMS, pero ese consentimiento hay que recogerlo en otro lugar; nada en este módulo se lo pide al cliente.
- Los datos de cada evento se guardan completos en local, así que el propio registro de eventos es un almacén de datos de clientes, y solo lo depura la tarea de limpieza.
- No se expone ningún filtro para modificar o suprimir un evento antes de que entre en la cola, así que excluir un tipo de evento concreto exige desactivar el hook en el código.
