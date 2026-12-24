---
id: google-shopping-feed
title: "Feed de Google Shopping"
description: "Un feed de productos público con GTIN, MPN, marca y categoría de Google por producto, asignaciones de categorías, validación del feed y sincronización opcional con la Content API."
keywords:
  - google shopping feed
  - product feed xml
  - gtin mpn
  - merchant feed
format: md
---
## Descripción general {#overview}

El módulo Feed de Google Shopping genera un feed de productos en una URL pública que Google Merchant Center, o cualquier otro servicio que consuma un feed de productos, puede leer de forma periódica. Es la más simple de las dos maneras de llevar un catálogo a Google, y no necesita OAuth.

Los productos tienen los identificadores que necesita un feed de Shopping: **GTIN**, **MPN**, marca y una categoría de producto de Google, que se editan por producto desde la pestaña de inventario de WooCommerce. Una tabla de asignaciones traduce las categorías y los valores propios de la tienda a los de Google.

Un producto se puede excluir del feed individualmente, y cada producto registra cuándo se sincronizó por última vez y qué error encontró.

El módulo también puede enviar directamente a la Content API si se le da un ID de comerciante y un token de acceso, pero vea las limitaciones sobre cómo se guarda ese token.

Está pensado para tiendas que quieren un feed de Shopping sin una conexión OAuth.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `google-shopping-feed` |
| Nivel | Premium |
| Clave de autorización | `google-shopping-feed` |
| Pestaña de administración | `google-shopping-feed` |
| Opción de activación | `aiowc_module_enabled_google-shopping-feed` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas.

`registerHooks()` termina antes de tiempo cuando la licencia no autoriza `google-shopping-feed`.

## Ajustes {#settings}

Se guardan juntos en la fila de opciones `aiowc_gs_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `auto_sync` | `false` | Si los productos se envían a la API automáticamente. **Desactivado de forma predeterminada.** |
| `include_variations` | `true` | Si las variaciones aparecen como elementos separados. |
| `exclude_out_of_stock` | `true` | Si se dejan fuera los productos agotados. **Activado de forma predeterminada.** |
| `default_brand` | `''` | Marca que se usa cuando un producto no tiene. |
| `default_condition` | `new` | El estado que se declara para los artículos. |
| `default_google_category` | `''` | Categoría que se usa cuando un producto no tiene. |
| `merchant_id` | `''` | La cuenta de Merchant Center, para la sincronización por API. |
| `access_token` | `''` | El token de la API. **Vea las limitaciones de abajo.** |
| `feed_url` | `''` | Dónde se sirve el feed generado. |
| `feed_name` | `aiowc-google-shopping` | El nombre del feed. |

## Datos por producto {#per-product-data}

Cada producto puede tener sus propios identificadores para el feed, que se editan desde la pestaña **Inventario** de la pantalla del producto de WooCommerce:

| Campo | Significado |
| --- | --- |
| `gtin` | El número mundial de artículo comercial. |
| `mpn` | El número de pieza del fabricante. |
| `brand` | Reemplaza a `default_brand`. |
| `google_category` | Reemplaza a `default_google_category`. |
| `is_excluded` | Deja el producto fuera del feed. |
| `last_synced_at`, `last_error` | Cuándo salió por última vez y qué falló. |

Poner estos campos en la pestaña Inventario, y no en una pantalla aparte, significa que se editan donde está el SKU, que es donde ya trabaja quien mantiene los identificadores de los productos.

## El feed público {#the-public-feed}

El feed se sirve en una ruta pública con límite de solicitudes y mediante un controlador de la tienda registrado en `template_redirect` con su propia variable de consulta, así que el feed tiene una URL limpia que Google puede consultar periódicamente, y no solo una ruta REST.

Como el feed es público, todo lo que contiene es público: los títulos de los productos, los precios, la disponibilidad y los identificadores de arriba. Para eso sirve un feed de Shopping, pero conviene usar `is_excluded` a conciencia con los productos que no deben publicarse.

## Validación {#validation}

`POST /feeds/validate` comprueba el feed contra los requisitos antes de que lo haga Google, y así una tienda encuentra un GTIN faltante o una categoría sin asignar sin esperar a que Merchant Center rechace un producto.

## Pantalla de administración {#admin-screen}

La pestaña **Feed de Google Shopping** enumera los productos del feed y edita sus identificadores, administra las asignaciones de categorías y valores, genera el feed, lanza una sincronización, valida el feed y muestra los registros de ejecución.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/feeds/google-shopping` | El feed generado. | Pública, con límite de solicitudes | – |
| POST | `/feeds/generate` | Volver a generar el feed ahora. | `manage_woocommerce` | – |
| POST | `/feeds/sync` | Enviar a la Content API. | `manage_woocommerce` | – |
| POST | `/feeds/validate` | Buscar problemas en el feed. | `manage_woocommerce` | – |
| GET | `/feeds/products` | Los productos y sus identificadores para el feed. | `manage_woocommerce` | – |
| PATCH | `/feeds/products/{product_id}` | Editar los identificadores de un producto. | `manage_woocommerce` | `product_id` |
| GET | `/feeds/mappings` | Las asignaciones de un tipo. | `manage_woocommerce` | `type` |
| POST | `/feeds/mappings` | Crear una asignación. | `manage_woocommerce` | `type`, `local_value`, `mapped_value` |
| DELETE | `/feeds/mappings/{id}` | Quitar una asignación. | `manage_woocommerce` | `id` |
| GET | `/feeds/logs` | Generaciones y sincronizaciones anteriores. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/feeds/settings` | Leer y escribir los ajustes del módulo. | `manage_woocommerce` | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_product_options_inventory_product_data` | Agrega los campos de identificadores del feed a la pestaña Inventario. |
| `woocommerce_process_product_meta` | Los guarda cuando se guarda el producto. |
| `init`, `query_vars`, `template_redirect` | Sirve el feed en su propia URL. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_feed_products` | Datos del feed por producto: GTIN, MPN, marca, categoría de Google, indicador de exclusión, última sincronización y último error. |
| `{prefix}aiowc_feed_mappings` | Traducciones de valores: el tipo de asignación, el valor local y su equivalente. |
| `{prefix}aiowc_feed_logs` | Cada ejecución: tipo, estado, mensaje, cantidad de productos, duración y tiempos. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_feeds_regenerate` | cada hora | Reconstruye el archivo del feed. |
| `aiowc_feeds_sync_google` | cada día | Envía a la Content API, si está configurada. |

Las dos se ejecutan con WP-Cron, en horarios desfasados entre sí.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | Se activa o se desactiva el módulo. |

El módulo no dispara eventos del feed ni de sincronización, así que una integración no puede observar cuándo se regenera un feed o falla una sincronización.

## Límites de la autorización {#entitlement-limits}

`google-shopping-feed` es un permiso de sí o no, sin tope de productos, asignaciones ni filas de registro.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- El token de acceso a la Content API está **cifrado en reposo** (AES-256-GCM, con una clave derivada del `AUTH_KEY` del sitio) y nunca se devuelve al leer los ajustes: en su lugar, responde con un booleano `access_token_set`. Un token que una versión anterior guardó sin cifrar se migra al formato cifrado la primera vez que se lee. Un token que no se puede descifrar, porque se cambiaron las claves del sitio, se rechaza en lugar de usarse: la sincronización informa que faltan credenciales en lugar de enviar un token de portador dañado.
- 🔴 El cifrado usa una clave derivada de `AUTH_KEY`. **Cambiar esa constante vuelve ilegible el token guardado**, y hay que volver a pegarlo.
- Aquí no hay flujo OAuth: `access_token` se obtiene en otro lugar y se pega, y nada lo renueva, así que la sincronización por API se detiene cuando el token vence, y el fallo aparece como un error de sincronización en lugar de un aviso de vencimiento.
- **Otro módulo, que se superpone con este, también envía productos a Google**: [Google Listings & Ads](/modules/reference/google-listings-ads). Usar los dos significa dos conjuntos de asignaciones de productos y dos calendarios de sincronización contra la misma cuenta de Merchant Center. Una tienda debe elegir uno.
- No se dispara ningún evento del feed ni de sincronización, así que los fallos solo se ven leyendo los registros.
- El feed es público por diseño; no hay una URL de feed firmada ni con token para una tienda que prefiera no publicar su catálogo abiertamente.
