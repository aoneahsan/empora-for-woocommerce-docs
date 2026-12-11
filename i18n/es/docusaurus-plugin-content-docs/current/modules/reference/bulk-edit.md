---
id: bulk-edit
title: "Edición masiva de productos"
description: "Cambie precios, stock, medidas, visibilidad y taxonomías de muchos productos a la vez, con una tabla de historial que permite revertir una ejecución."
keywords:
  - woocommerce bulk edit
  - bulk price change
  - batch product update
  - revert bulk edit
format: md
---
## Descripción general {#overview}

El módulo Edición masiva cambia muchos productos en una sola operación: precios, stock, medidas, visibilidad, taxonomías y ajustes de impuestos. Registra cada ejecución en una tabla de historial con los valores anteriores, así que una ejecución se puede revertir dentro de un período de retención, y puede guardar un conjunto de cambios como una plantilla reutilizable.

Está pensado para tiendas que hacen cambios en todo el catálogo (un ajuste de precios de temporada, un reinicio de stock, la corrección de una clase de envío) que, de otro modo, tendrían que hacer producto por producto.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `bulk_edit` |
| Nivel | Premium |
| Clave de autorización | `bulk_edit` |
| Pestaña de administración | `bulk-edit`, en **Operaciones** |
| Opción de activación | `aiowc_module_enabled_bulk_edit` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo y la fila de ajustes.

## Ajustes {#settings}

Se guardan en una sola fila de opciones, `aiowc_be_settings`, que se escribe una vez al activar el módulo si todavía no existe. Este módulo escribe la fila directamente en lugar de usar el ayudante de ajustes compartido, así que no hay opciones antiguas por clave que migrar.

| Clave | Valor predeterminado | Significado |
| --- | --- | --- |
| `max_products_per_edit` | `500` | Una ejecución con más identificadores de producto que este número se rechaza con `too_many_products`. |
| `enable_undo` | `true` | Si se guardan los valores anteriores antes de una ejecución y si se permite deshacerla. |
| `undo_retention_days` | `30` | Antigüedad a partir de la cual ya no se puede revertir una ejecución aplicada. |
| `editable_fields` | los 20 campos de abajo | Los campos que la ruta de ajustes informa como editables. |

## Campos editables {#editable-fields}

`regular_price`, `sale_price`, `stock_quantity`, `stock_status`, `manage_stock`, `weight`, `length`, `width`, `height`, `status`, `catalog_visibility`, `featured`, `categories`, `tags`, `sku`, `backorders`, `sold_individually`, `tax_status`, `tax_class`, `shipping_class`.

Los campos numéricos aceptan una operación, no solo un valor literal. Los precios admiten `set`, `increase_fixed`, `decrease_fixed`, `increase_percent` y `decrease_percent`; la cantidad en stock admite `set`, `increase` y `decrease`.

## Pantalla de administración {#admin-screen}

La pestaña **Edición masiva** es provisional. Muestra un encabezado, un botón “Aplicar cambios masivos” y una tabla de ejemplo de una fila. Ningún control está conectado a una solicitud y la página no llama a ningún endpoint, así que a las rutas de abajo solo se llega llamando directamente a la API.

## Cómo se comporta una ejecución {#how-a-run-behaves}

`POST /bulk-edit/apply` se ejecuta de forma síncrona dentro de la solicitud. En este orden: rechaza una lista de productos vacía o un conjunto de cambios vacío; valida los cambios; rechaza una lista más larga que `max_products_per_edit`; si deshacer está activado, guarda el valor actual de cada campo que cambia en todos los productos; escribe una fila de historial `pending` con los campos, los identificadores de producto y los valores guardados; y después aplica los cambios producto por producto, reuniendo los errores de cada producto en lugar de detenerse.

Deshacer lee la fila del historial y se rechaza cuando deshacer está desactivado, cuando la fila no está en `applied` o cuando la fila es más antigua que `undo_retention_days`; en los demás casos, vuelve a escribir los valores guardados.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y requieren `manage_woocommerce`, más un nonce REST en las solicitudes autenticadas por cookie. A diferencia de la mayoría de los módulos de esta documentación, estas rutas devuelven sus datos directamente, sin la estructura de respuesta compartida.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| POST | `/bulk-edit/apply` | Aplicar un conjunto de cambios. El cuerpo lleva `productIds`, `changes` y un `presetId` opcional. | – |
| POST | `/bulk-edit/products` | Listar los productos que coinciden con un conjunto de filtros. El cuerpo lleva `filters`, `limit` (50 de forma predeterminada) y `offset`. | – |
| GET | `/bulk-edit/filter-options` | Los valores disponibles para armar un filtro. | – |
| GET | `/bulk-edit/editable-fields` | Los campos que puede cambiar una ejecución. | – |
| GET | `/bulk-edit/history` | Ejecuciones anteriores; acepta `limit`, `offset`, `status`. | – |
| POST | `/bulk-edit/undo/{id}` | Revertir una ejecución aplicada. | `id` |
| GET | `/bulk-edit/presets` | Listar las plantillas guardadas; acepta `search`. | – |
| POST | `/bulk-edit/presets` | Crear una plantilla. | – |
| GET | `/bulk-edit/presets/{id}` | Leer una plantilla. | `id` |
| PATCH | `/bulk-edit/presets/{id}` | Actualizar una plantilla. | `id` |
| DELETE | `/bulk-edit/presets/{id}` | Borrar una plantilla. | `id` |
| GET | `/bulk-edit/settings` | Leer los ajustes de arriba. | – |
| POST | `/bulk-edit/settings` | Actualizar los ajustes de arriba. | – |

## Integración con WooCommerce {#woocommerce-integration}

El módulo no registra hooks en la tienda, ni shortcodes, ni bloques. Cada escritura de producto pasa por la API de `WC_Product` (`wc_get_product()` y los setters del producto), así que los cambios respetan la propia capa de datos de WooCommerce.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_bulk_edit_presets` | Conjuntos de cambios guardados. |
| `{prefix}aiowc_bulk_edit_history` | Una fila por ejecución: plantilla, usuario, cantidad de productos, los campos cambiados, los identificadores de producto, los valores anteriores guardados y el estado de la ejecución. |

## Tareas en segundo plano {#background-jobs}

`BulkApplyJob` existe y escucha en `aiowc_be_bulk_apply` (lotes de 50), pero nada lo programa: nada llama a `BulkApplyJob::schedule()` y la ruta de aplicación hace el trabajo en la misma solicitud. En esta versión, cada edición masiva se ejecuta en la solicitud que la inició, y eso es lo que protege `max_products_per_edit`.

## Límites de la autorización {#entitlement-limits}

`bulk_edit` es un permiso de todo o nada, sin cuota del lado de la licencia. El tamaño de una ejecución lo limita `max_products_per_edit`, un ajuste de la tienda.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas; en los demás casos, indica que funciona con normalidad.
