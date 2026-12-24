---
id: dropshipping
title: "Automatización de dropshipping"
description: "Gestión de proveedores con asignación de cada producto a su proveedor, reenvío automático de pedidos por correo, API o webhook, seguimiento que vuelve al pedido y ganancia por pedido."
keywords:
  - woocommerce dropshipping
  - supplier management
  - order forwarding
  - dropship tracking
format: md
---
## Descripción general {#overview}

El módulo Automatización de dropshipping gestiona los proveedores que preparan y envían los pedidos de una tienda. Cada producto se asigna a un proveedor con un costo; cuando entra un pedido, las líneas correspondientes se reenvían a ese proveedor, se siguen hasta la entrega y el número de seguimiento queda registrado en el pedido de WooCommerce.

Como cada asignación lleva el **costo** del proveedor, el módulo puede informar la **ganancia** de un pedido (lo que pagó el cliente frente a lo que cobraron los proveedores), que es la cifra con la que realmente funciona una tienda de dropshipping.

Los proveedores son genéricos y no están atados a un marketplace. Cada uno tiene un método de notificación: **correo electrónico**, una llamada a la **API**, un **webhook** o **manual**, para un proveedor al que simplemente se le llama por teléfono.

Está pensado para tiendas cuyo inventario guarda y envía un tercero.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `dropshipping` |
| Nivel | Premium |
| Clave de autorización | `dropshipping` |
| Pestaña de administración | `dropshipping` |
| Opción de activación | `aiowc_module_enabled_dropshipping` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo y se programan sus tareas.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica la autorización de forma centralizada.

## Ajustes {#settings}

Se guardan con el prefijo `aiowc_ds_` y se registran mediante la API de ajustes de WordPress en `admin_init`, además de la ruta REST de ajustes.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `auto_forward` | `true` | Si los pedidos se reenvían a los proveedores automáticamente. |
| `auto_forward_statuses` | `['processing']` | Qué estados del pedido disparan el reenvío. |
| `notify_supplier` | `true` | Si se notifica al proveedor. |
| `notification_method` | `email` | El método de notificación predeterminado para un proveedor que no indica ninguno. |
| `enable_inventory_sync` | `true` | Si se sincroniza el inventario del proveedor. |
| `sync_interval` | `hourly` | Cada cuánto se ejecuta esa sincronización. |
| `low_stock_threshold` | `5` | El nivel a partir del cual el inventario del proveedor se considera bajo. |
| `default_margin_type` | `percentage` | Cómo se expresa el margen predeterminado: un porcentaje o un monto fijo. |
| `default_margin_value` | `20` | El margen predeterminado: un 20% sobre el costo del proveedor, salvo que un producto lo reemplace. |
| `order_email_template` | `''` | La plantilla con la que se notifica un pedido al proveedor. **Vacía de forma predeterminada.** |
| `tracking_email_template` | `''` | La plantilla para una actualización del seguimiento. **Vacía de forma predeterminada.** |

También se puede fijar un margen por producto, que reemplaza a `default_margin_value`; el tipo y el valor del margen están en la asignación del producto, además de en estos valores predeterminados.

## Proveedores {#suppliers}

| Campo | Significado |
| --- | --- |
| `name`, `email`, `phone`, `website` | Quiénes son y cómo contactarlos. |
| `api_url`, `api_key`, `api_secret` | Credenciales de un proveedor que se notifica por API. **Vea las limitaciones.** |
| `notification_method` | `email`, `api`, `webhook` o `manual`. Correo electrónico de forma predeterminada. |
| `webhook_url` | Adónde se envía una notificación por webhook. |
| `default_shipping_method` | Cómo suelen enviar. |
| `processing_time_days` | Cuánto tardan, que es la base para calcular una estimación de entrega. |
| Campos de dirección | Desde dónde envían. |
| `notes`, `is_active` | Notas internas, y si se usan. |

Tener cuatro métodos de notificación, incluido `manual`, es un diseño honesto: no todos los proveedores tienen API, y un módulo que diera por hecho que la tienen sería inutilizable con la mayoría de los proveedores reales.

## Reenvío de pedidos {#order-forwarding}

Cuando cambia el estado de un pedido, el módulo revisa sus líneas y crea un pedido de dropshipping por proveedor, con el costo del proveedor, la cantidad y un estado que pasa por `pending`, `sent`, `confirmed`, `processing`, `shipped`, `delivered`, y `cancelled` o `failed`.

El reenvío también se ejecuta como tarea en segundo plano, y se puede lanzar para un pedido con `POST /dropshipping/orders/{wc_order_id}/forward`, que es lo que usa un administrador cuando a un proveedor no le llegó una notificación.

## Seguimiento {#tracking}

Un pedido de dropshipping registra el número de seguimiento, su URL, el transportista y la hora de envío. El seguimiento se escribe mediante `POST /dropshipping/orders/{id}/tracking`, así que la respuesta del proveedor llega al pedido de WooCommerce y, a través de él, al cliente.

## Ganancia {#profit}

`GET /dropshipping/orders/{wc_order_id}/profit` calcula lo que dejó el pedido: el pago del cliente frente a los costos de los proveedores. Como el costo está en la asignación y se copia al pedido de dropshipping, la cifra refleja lo que cobró el proveedor **en el momento del pedido**, no lo que cobra ahora.

## Pantalla de administración {#admin-screen}

La pestaña **Dropshipping** administra los proveedores y las asignaciones de productos, enumera los pedidos de dropshipping con su estado, reenvía un pedido, registra el seguimiento y muestra la ganancia de un pedido. El módulo también agrega una caja meta a la pantalla del producto para asignarlo a su proveedor, una columna en la lista de pedidos de WooCommerce y un panel en la pantalla de detalles del pedido.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`, responden con la estructura `{ success, data, message }` y requieren permisos de administrador.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/dropshipping/orders` | Todos los pedidos de dropshipping. | – |
| POST | `/dropshipping/orders/{wc_order_id}/forward` | Reenviar un pedido a sus proveedores. | `wc_order_id` |
| POST / PUT | `/dropshipping/orders/{id}/tracking` | Registrar el seguimiento de un pedido de dropshipping. | `id`, `tracking_number` |
| GET | `/dropshipping/orders/{wc_order_id}/profit` | La ganancia de un pedido. | `wc_order_id` |
| GET | `/dropshipping/stats` | Totales para el resumen de administración. | – |
| POST | `/dropshipping/sync-inventory` | Ejecutar ahora la sincronización de existencias. | – |
| GET / PATCH / PUT / DELETE | `/dropshipping/suppliers/{id}` | Administrar un proveedor. | `id` |
| GET / POST | `/dropshipping/suppliers` | Listar y agregar proveedores. | `name` |
| GET | `/dropshipping/products/{product_id}/mapping` | La asignación de un producto a su proveedor. | `product_id` |
| POST / PUT | `/dropshipping/products/{product_id}/mapping` | Asignar un producto a un proveedor. | `product_id`, `supplier_id` |
| DELETE | `/dropshipping/products/{product_id}/mapping` | Quitar la asignación. | `product_id` |
| GET | `/dropshipping/settings` | Leer los ajustes. | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_order_status_changed` | Reenvía las líneas del pedido a sus proveedores. |
| `add_meta_boxes` | Agrega la caja de asignación de proveedor a la pantalla del producto. |
| `woocommerce_process_product_meta` | Guarda esa asignación. |
| `woocommerce_admin_order_data_after_order_details` | Muestra el estado del dropshipping en la pantalla del pedido. |
| `manage_shop_order_posts_custom_column` | Agrega una columna de dropshipping a la lista de pedidos. |
| `admin_init` | Registra los ajustes. |
| `admin_notices` | Muestra los problemas en la administración. |

El módulo no registra ningún shortcode ni muestra nada en la tienda: el cliente nunca ve que su pedido se envió por dropshipping, y de eso se trata.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_dropship_suppliers` | Los proveedores: datos de contacto, credenciales de API, método de notificación y URL del webhook, envío predeterminado, tiempo de preparación, dirección, notas, indicador de activo. |
| `{prefix}aiowc_dropship_orders` | Una fila por proveedor y por pedido: el pedido y el artículo de WooCommerce, el proveedor y su ID de pedido, producto y variación, cantidad, costo y total, estado, número de seguimiento, URL y transportista, hora de envío. |
| `{prefix}aiowc_dropship_products` | Asignaciones de producto a proveedor, con su costo. |

## Tareas en segundo plano {#background-jobs}

| Hook | Tarea |
| --- | --- |
| Tarea de reenvío de pedidos | Envía a sus proveedores los pedidos de dropshipping pendientes. |
| `aiowc_dropshipping_sync_inventory` | Actualiza los niveles de inventario de los proveedores. |

Las dos se ejecutan con Action Scheduler, en el grupo propio del módulo, y la sincronización empieza diez minutos después de activar el módulo para no competir con la activación.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | Se activa o se desactiva el módulo. |

El módulo no dispara eventos de proveedores ni de pedidos, así que una integración no puede reaccionar cuando se reenvía un pedido o llega un número de seguimiento.

## Límites de la autorización {#entitlement-limits}

`dropshipping` es un permiso de sí o no, sin tope de proveedores, asignaciones ni pedidos de dropshipping.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- Las claves y los secretos de API de los proveedores están **cifrados en reposo** (AES-256-GCM, con una clave derivada del `AUTH_KEY` del sitio). La API REST nunca los devuelve (un proveedor se lee con los booleanos `api_key_set` / `api_secret_set` en su lugar), y enviar un valor vacío conserva el guardado en lugar de borrarlo. Una credencial que no se puede descifrar, porque se cambiaron las claves del sitio o se manipuló la fila, se rechaza en lugar de usarse, y el proveedor figura como sin integración por API.
- 🔴 El cifrado usa una clave derivada de `AUTH_KEY`. **Cambiar esa constante vuelve ilegibles todas las credenciales de proveedores guardadas**, y hay que volver a escribirlas. Es el mismo compromiso que ya acepta la credencial de la licencia, y es la razón por la que las claves de seguridad de un sitio (las salts) deben tratarse como parte de su copia de seguridad y no cambiarse a la ligera.
- **No incluye ninguna integración con marketplaces.** El módulo es una gestión genérica de proveedores: no hay importador de AliExpress, Spocket ni CJ, y tampoco ninguna importación de productos. Los productos se crean en WooCommerce como de costumbre y luego se asignan a un proveedor.
- **Los datos del cliente se envían a los proveedores** cuando se reenvía un pedido: como mínimo, una dirección de envío, porque el proveedor despacha el paquete. Es una transferencia de datos personales a un tercero y debe figurar en el aviso de privacidad de la tienda.
- No se dispara ningún hook del ciclo de vida, así que una integración no puede observar el reenvío ni el seguimiento sin consultar las tablas periódicamente.
- La ganancia es por pedido. No hay un informe de margen de toda la tienda.
- **Las dos plantillas de correo están vacías de forma predeterminada**, así que una tienda que dependa de la notificación por correo debe completarlas antes de activar el reenvío automático.
- Los ajustes de margen describen el margen previsto sobre el costo del proveedor, pero el módulo no fija el precio de los productos a partir de ellos: el precio de venta se fija en WooCommerce como de costumbre, y el margen sirve para los informes, no para calcular lo que se le cobra al cliente.
