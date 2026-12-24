---
id: google-listings-ads
title: "Google Listings & Ads"
description: "Sincronización con Google Merchant Center conectada por OAuth, con envíos incrementales de productos, lectura del estado de las fichas y de los problemas de validación, y tokens guardados cifrados."
keywords:
  - google merchant center
  - woocommerce google shopping
  - product sync
  - google content api
format: md
---
## Descripción general {#overview}

El módulo Google Listings & Ads conecta la tienda con una cuenta de Google Merchant Center mediante **OAuth** y le envía productos a través de la Content API. Cada producto recibe una fila de asignación que registra su ID de oferta de Google, el estado de su ficha tal como lo informa Google (pendiente, aprobada, rechazada o por vencer) y los problemas de validación que haya señalado Google.

La sincronización es incremental por diseño: cada asignación lleva un **hash de sincronización**, así que en cada ejecución solo se envía lo que realmente cambió, no todo el catálogo.

Cada sincronización escribe un registro con lo que se procesó, lo que falló y por qué, y el módulo incluye un diagnóstico con una acción de reparación para corregir su propio estado.

Está pensado para tiendas que anuncian su catálogo en Google.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `google_listings_ads` |
| Nivel | Premium |
| Clave de autorización | `google_listings_ads` |
| Pestaña de administración | `google-listings-ads` |
| Opción de activación | `aiowc_module_enabled_google_listings_ads` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

`registerHooks()` solo registra las rutas REST y las tareas. **Este módulo no se engancha a nada de WooCommerce**: no filtra precios, no modifica el carrito ni muestra nada en la tienda. Lee productos y se comunica con Google.

## Ajustes {#settings}

Los ajustes del feed y los de sincronización están separados, cada uno con sus propias rutas.

| Ajuste del feed | Valor predeterminado | Significado |
| --- | --- | --- |
| `target_country` | `US` | El país al que se dirige el feed. |
| `content_language` | `en` | El idioma del feed. |
| `channel` | `online` | `online` o `local`. |
| `include_variations` | `true` | Si las variaciones se envían como ofertas separadas. |
| `include_out_of_stock` | `false` | Si se envían los productos agotados. **Desactivado de forma predeterminada.** |
| `shipping_settings`, `tax_settings`, `category_mappings` | – | Configuración del feed, guardada como valores estructurados. |

## Conexión {#connecting}

El módulo implementa un flujo OAuth completo con Google:

- `POST /google-listings-ads/connect` lo inicia.
- `GET /google-listings-ads/oauth/callback` recibe la redirección de Google. Es una ruta **pública y con límite de solicitudes**, porque Google la llama desde el navegador del usuario y no como una solicitud autenticada.
- `POST /google-listings-ads/disconnect` revoca los tokens.

Solicita los alcances `content` y `userinfo.email`, y al desconectar revoca los tokens mediante el endpoint de revocación de Google, en lugar de solo olvidar el token localmente.

🔴 **Los tokens se guardan cifrados.** El módulo los guarda en un repositorio dedicado que cifra antes de escribir y descifra al leer, en lugar de guardarlos como un ajuste común. Es una posición claramente mejor que la del módulo hermano [Feed de Google Shopping](/modules/reference/google-shopping-feed); vea las limitaciones de esa página.

## Sincronización {#syncing}

Una sincronización es `full`, `incremental` o `single`, y cada ejecución escribe una fila de registro con la cantidad de elementos procesados y fallidos, las horas de inicio y de fin, un mensaje de error y los detalles.

Las asignaciones traen de vuelta la visión propia de Google: `listing_status` refleja lo que dice Merchant Center sobre la oferta, y `validation_issues` guarda lo que objetó, así que un producto rechazado por Google se ve en WordPress sin entrar a Merchant Center.

## Pantalla de administración {#admin-screen}

La pestaña **Google Listings & Ads** administra la conexión, muestra la cuenta de Merchant Center y un resumen, edita los ajustes del feed y de sincronización, muestra una vista previa del feed generado y permite descargarlo, lanza una sincronización en el momento, muestra el estado y los registros de sincronización, enumera las asignaciones de productos y ejecuta el diagnóstico con una acción de reparación.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`. Todas requieren `manage_woocommerce`, excepto el callback de OAuth.

| Método | Ruta | Propósito |
| --- | --- | --- |
| POST | `/google-listings-ads/connect` | Iniciar el flujo OAuth. |
| GET | `/google-listings-ads/oauth/callback` | Recibir la redirección de Google. Pública, con límite de solicitudes. |
| POST | `/google-listings-ads/disconnect` | Revocar y olvidar los tokens. |
| GET | `/google-listings-ads/connection` | Si la tienda está conectada. |
| GET | `/google-listings-ads/merchant` | La cuenta de Merchant Center conectada. |
| GET | `/google-listings-ads/overview` | Resumen de las fichas y del estado de sincronización. |
| GET / POST | `/google-listings-ads/feed/settings` | Leer y escribir los ajustes del feed. |
| GET | `/google-listings-ads/feed/preview` | Ver una vista previa del feed generado. |
| GET | `/google-listings-ads/feed/download` | Descargarlo. |
| GET / POST | `/google-listings-ads/sync/settings` | Leer y escribir los ajustes de sincronización. |
| POST | `/google-listings-ads/sync/now` | Ejecutar una sincronización de inmediato. |
| GET | `/google-listings-ads/sync/status` | Si hay una sincronización en curso. |
| GET | `/google-listings-ads/sync/logs` | Sincronizaciones anteriores. |
| GET | `/google-listings-ads/sync/logs/{id}` | Una ejecución en detalle. |
| POST | `/google-listings-ads/sync/logs/clear` | Vaciar el registro de sincronización. |
| GET | `/google-listings-ads/mappings` | Asignaciones de productos a Google y su estado. |
| GET | `/google-listings-ads/diagnostics` | Problemas detectados. |
| POST | `/google-listings-ads/diagnostics/repair` | Repararlos. |

## Integración con WooCommerce {#woocommerce-integration}

Ninguna. El módulo no registra ningún hook de WooCommerce: lee los productos mediante las API propias de WooCommerce cuando se ejecuta una sincronización y, el resto del tiempo, se mantiene fuera de la solicitud.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_google_feed_settings` | La configuración del feed: país de destino, idioma, canal, indicadores de inclusión, envío, impuestos y asignaciones de categorías. |
| `{prefix}aiowc_google_product_mappings` | Una fila por producto: los ID de producto y de oferta de Google, el estado de la ficha, la hora de la última sincronización, un hash de sincronización y los problemas de validación. |
| `{prefix}aiowc_google_sync_logs` | Cada ejecución: tipo, estado, elementos procesados y fallidos, tiempos, mensaje de error y detalles. |

Los tokens de OAuth **no** están en estas tablas: están en su propia opción cifrada.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_google_product_sync` | configurable, de 1 hora en adelante | Envía a Merchant Center los productos que cambiaron. |
| `aiowc_google_sync_cleanup` | cada día | Elimina los registros de sincronización antiguos. |

El intervalo de sincronización es un ajuste y no una constante, así que un catálogo grande puede sincronizarse con menos frecuencia.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_google_feed_settings_created` / `_updated` | Cambian los ajustes del feed. |
| `aiowc_google_mapping_created` / `_updated` / `_deleted` | Cambia la asignación de un producto. |
| `aiowc_google_sync_log_created` / `_updated` | Empieza o termina una sincronización. |
| `aiowc_track_event` | Se activa o se desactiva el módulo. |

## Límites de la autorización {#entitlement-limits}

`google_listings_ads` es un permiso de sí o no, sin tope de productos, asignaciones ni sincronizaciones. Del lado de Google se aplican las cuotas propias de Merchant Center.

## Comprobación de estado {#health-check}

La ruta de diagnóstico informa el estado propio del módulo (conexión, tokens, asignaciones), y la acción de reparación corrige lo que puede.

## Limitaciones conocidas {#known-gaps}

- **Para conectar se necesita una cuenta de Google con acceso a Merchant Center y un cliente OAuth.** El plugin no incluye ninguno, así que el módulo no hace nada hasta que la tienda completa esa configuración del lado de Google.
- **Otro módulo, que se superpone con este, también envía productos a Google**: [Feed de Google Shopping](/modules/reference/google-shopping-feed). Los dos tienen tablas, ajustes y tareas de sincronización separados, y nada detecta que ambos estén activos. Una tienda debe elegir uno; este es la implementación más segura.
- Como no se engancha a nada de WooCommerce, un producto editado en la administración no se envía hasta la siguiente sincronización programada. El hash de sincronización permite detectar el cambio, pero no de inmediato.
- El estado de la ficha en Google solo está tan al día como la última sincronización, así que un rechazo que Google emita entre dos ejecuciones no se ve hasta la siguiente.
