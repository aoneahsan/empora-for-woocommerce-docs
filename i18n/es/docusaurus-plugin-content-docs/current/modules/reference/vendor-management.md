---
id: vendor-management
title: "Gestión de vendedores"
description: "Convierta una tienda en un marketplace: los vendedores son dueños de sus productos, los pedidos se dividen en líneas por vendedor, la comisión se calcula al completarse y los pagos los gestiona un administrador."
keywords:
  - woocommerce marketplace
  - multi vendor
  - vendor commission
  - vendor payouts
format: md
---
## Descripción general {#overview}

El módulo Vendedores convierte una sola tienda en un marketplace. Los vendedores son dueños de sus productos, cada pedido se divide en líneas por vendedor al realizarse, la comisión se calcula cuando el pedido se completa, y el saldo adeudado se liquida mediante pagos que un administrador abre y marca como completados.

Cada vendedor tiene una página de tienda pública en `/vendor/{slug}/`, una página **Panel del vendedor** en Mi cuenta y una línea “Vendido por” en sus productos. Las solicitudes se pueden recibir mediante un shortcode, y las aprueba un administrador.

Está pensado para tiendas que venden mercancía de otros. El movimiento de dinero se registra, no se ejecuta: el módulo abre un pago, registra una referencia de transacción y lo marca como completado o fallido; no incluye ningún proveedor de pagos.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `vendor_management` |
| Nivel | Premium |
| Clave de autorización | `vendor_management` |
| Pestaña de administración | `vendors`, en **Operaciones** |
| Opción de activación | `aiowc_module_enabled_vendor_management` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las cinco tablas de abajo, se cargan los valores predeterminados, se agrega el rol `aiowc_vendor`, se programan las dos tareas y se marcan las reglas de reescritura para regenerarlas en el próximo `init`. Al desactivarlo se cancela la programación de las tareas.

## El rol de vendedor {#the-vendor-role}

`onEnable()` agrega un rol de WordPress `aiowc_vendor` con `read`, `edit_products`, `delete_products` y `upload_files`, y expresamente **sin** `publish_products`, `edit_posts`, `delete_posts` ni `view_woocommerce_reports`. Así, un vendedor puede crear borradores de productos y editarlos, pero no publicarlos, y eso es lo que le da sentido a la aprobación.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_vm_settings`; las opciones antiguas por clave se migran en la primera lectura.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_registration` | `true` | Aceptar solicitudes de vendedores. |
| `registration_approval` | `true` | Un vendedor nuevo entra como `pending` y hay que aprobarlo. |
| `default_commission_rate` | `10` | La comisión que se usa cuando un vendedor o un producto no tiene una tasa propia. |
| `commission_type` | `percentage` | `percentage`, `fixed` o `tiered`. |
| `minimum_payout_amount` | `50` | El ciclo de pagos omite a los vendedores con un saldo inferior a este. |
| `payout_schedule` | `monthly` | `weekly`, `biweekly` o `monthly`: cuándo considera la tarea de pagos que le toca ejecutarse. |
| `auto_approve_products` | `false` | Se lee al asignar un producto, pero las dos ramas dan el mismo resultado: vea [Limitaciones conocidas](#known-gaps). |
| `vendor_dashboard_page` | `0` | ID de la página que contiene el shortcode del panel. |
| `enable_vendor_ratings` | `true` | Se guarda, pero nada escribe una valoración: vea [Limitaciones conocidas](#known-gaps). |
| `show_vendor_on_product` | `true` | Dibujar la línea “Vendido por” en la página del producto. |
| `vendor_store_page_enabled` | `true` | Servir el archivo de tienda `/vendor/{slug}/`. |

Los dos últimos se leen una sola vez, al registrar los hooks: desactivar cualquiera de ellos significa que los hooks correspondientes nunca se conectan.

## Pantalla de administración {#admin-screen}

La pestaña **Gestión multivendedor** es una sola pantalla con dos tablas.

**Vendedores** lista todos los vendedores con su tienda, su tasa de comisión, sus ganancias pendientes y su estado, y ofrece las acciones de aprobar, suspender, abrir un pago y quitar, además de un cuadro de diálogo **Agregar vendedor** que pide un correo, un nombre de contacto, un nombre de tienda y una tasa de comisión opcional.

**Pagos pendientes** lista los pagos abiertos y recibe una referencia de transacción para marcar uno como completado, o lo marca como fallido.

## Flujo de los pedidos {#order-flow}

1. **`woocommerce_checkout_order_processed`**: el pedido se divide en una línea de pedido de vendedor por cada artículo que pertenece a un vendedor.
2. **`woocommerce_order_status_completed`**: la división se vuelve a ejecutar (es idempotente) y se calcula la comisión de cada línea pendiente: el monto de la comisión y la ganancia del vendedor se escriben en la línea y en la tabla de comisiones, y se actualizan los totales del vendedor.
3. **Conciliación**: la tarea horaria recorre hasta 100 líneas que siguen marcadas como pendientes, busca cada pedido y, o bien calcula la línea (pedido completado), o bien la anula (pedido cancelado, reembolsado, fallido o enviado a la papelera). Anular revierte las ganancias ya acreditadas y marca las líneas como canceladas, y omite todo lo que ya se pagó.

La anulación solo ocurre en esa pasada horaria. Ningún hook se dispara con `woocommerce_order_status_cancelled` ni con `_refunded`, así que la comisión de un pedido cancelado se revierte en la siguiente conciliación y no de inmediato.

## Pagos {#payouts}

`createPayout()` abre un pago por el saldo no pagado de un vendedor. `runPayoutCycle()` recorre los vendedores cuyo saldo es igual o superior a `minimum_payout_amount`, omite a cualquier vendedor que ya tenga un pago pendiente y abre uno para cada uno de los demás. Después, un pago se completa con una referencia de transacción o se marca como fallido con una nota; en los dos casos quedan registrados el administrador que actuó y la hora.

La tarea de pagos está programada cada día, pero solo actúa cuando `payout_schedule` indica que le toca, comparando con la última ejecución en la zona horaria del sitio.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`. Las rutas CRUD de vendedores responden con los datos **sin envolver** en la estructura; las demás usan `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/vendors` | Listar los vendedores; filtros `status`, `search`, `page`, `per_page`. | `manage_woocommerce` | – |
| POST | `/vendors` | Crear un vendedor. | `manage_woocommerce` | `store_name` |
| GET | `/vendors/{id}` | Leer un vendedor. | `manage_woocommerce` | `id` |
| PUT / PATCH / POST | `/vendors/{id}` | Actualizar un vendedor. | `manage_woocommerce` | `id` |
| DELETE | `/vendors/{id}` | Borrar un vendedor. | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/status` | Fijar el estado de un vendedor; así se aprueba o se suspende una solicitud. | `manage_woocommerce` | `id`, `status` |
| GET | `/vendors/{id}/products` | Los productos asignados a un vendedor. | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/products` | Asignar un producto, si se desea con su propia tasa y tipo de comisión. | `manage_woocommerce` | `id`, `product_id` |
| DELETE | `/vendors/{id}/products/{product_id}` | Quitar la asignación de un producto. | `manage_woocommerce` | `id`, `product_id` |
| GET | `/vendors/{id}/orders` | Las líneas de pedido de un vendedor. | `manage_woocommerce` | `id` |
| GET | `/vendors/{id}/payouts` | Los pagos de un vendedor. | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/payouts` | Abrir un pago para un vendedor. | `manage_woocommerce` | `id` |
| GET | `/vendors/payouts` | Todos los pagos; filtros `status`, `vendor_id`, `page`, `per_page`. | `manage_woocommerce` | – |
| POST | `/vendors/payouts/{id}/complete` | Marcar un pago como completado con un `transaction_id`. | `manage_woocommerce` | `id` |
| POST | `/vendors/payouts/{id}/fail` | Marcar un pago como fallido con `notes`. | `manage_woocommerce` | `id` |
| GET | `/vendors/settings` | Leer los ajustes de arriba. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/vendors/settings` | Actualizar los ajustes de arriba. | `manage_woocommerce` | – |
| GET | `/vendors/me` | Los datos del panel propio del vendedor que inició sesión. | Usuario con sesión iniciada | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `woocommerce_checkout_order_processed` | 10 | Divide el pedido en líneas por vendedor. |
| `woocommerce_order_status_completed` | 10 | Calcula la comisión de las líneas pendientes de ese pedido. |
| `woocommerce_single_product_summary` | 7 | Dibuja la línea “Vendido por” (cuando `show_vendor_on_product` está activado). |
| `woocommerce_account_menu_items` | 10 | Agrega **Panel del vendedor** a Mi cuenta. |
| `woocommerce_account_vendor-dashboard_endpoint` | 10 | Muestra el panel en Mi cuenta. |
| `template_redirect` | 10 | Atiende una solicitud de alta de vendedor enviada. |
| `pre_get_posts` / `posts_join` | 10 | Limita el archivo `/vendor/{slug}/` a los productos de ese vendedor. |
| `woocommerce_archive_description` | 10 | Dibuja el encabezado de la tienda en ese archivo. |
| `init` | 10 | Registra el endpoint de la cuenta y las dos reglas de reescritura de `/vendor/{slug}/`. |

**Shortcodes**

| Shortcode | Muestra |
| --- | --- |
| `[empora_vendor_dashboard]` | El panel del vendedor que inició sesión. |
| `[empora_vendor_register]` | El formulario de solicitud para vendedores. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_vendors` | El vendedor: ID de usuario, nombre y slug de la tienda, descripción, logotipo y banner, tasa y tipo de comisión, estado, totales acumulados de ventas y ganancias, valoración, método y datos de pago, dirección, teléfono, enlaces a redes sociales. Único por ID de usuario y por slug de la tienda. |
| `{prefix}aiowc_vendor_products` | Qué productos pertenecen a qué vendedor, con una comisión opcional por producto. |
| `{prefix}aiowc_vendor_orders` | Una línea por vendedor y por artículo del pedido: cantidad, total de la línea, monto de la comisión, ganancia del vendedor, estado, estado de la comisión, ID del pago. |
| `{prefix}aiowc_vendor_payouts` | Pagos: monto, método, datos, ID de la transacción, estado, notas, quién lo procesó y cuándo. |
| `{prefix}aiowc_vendor_commissions` | El registro de comisión detrás de cada línea: tasa, tipo, monto, ganancia, estado, ID del pago, hora del cálculo y hora del pago. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_vendor_commissions_reconcile` | cada hora | Calcula o anula hasta 100 líneas de pedido pendientes que los hooks en vivo no procesaron. |
| `aiowc_vendor_payouts_process` | cada día | Ejecuta el ciclo de pagos cuando `payout_schedule` indica que le toca, y registra la hora de la ejecución. |

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_vendor_registered` | Se crea el registro de un vendedor, con su estado. |
| `aiowc_vendor_status_changed` | Un vendedor cambia de estado. |
| `aiowc_vendor_commission_calculated` | Se calcula la comisión de una línea. |
| `aiowc_vendor_payout_created` | Se abre un pago. |
| `aiowc_vendor_payout_completed` | Un pago se marca como completado. |
| `aiowc_vendor_payout_failed` | Un pago se marca como fallido. |

## Límites de la autorización {#entitlement-limits}

`vendor_management` es un permiso de sí o no, sin tope de vendedores, productos ni pagos. Los límites numéricos son ajustes de la tienda y constantes: el monto mínimo de pago, el calendario de pagos y el lote de conciliación de 100 líneas.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo. En los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- **No se ejecuta ningún pago.** Completar un pago registra una referencia de transacción que aporta un administrador; no se envía nada a ningún proveedor de pagos.
- `commission_type` acepta `tiered`, y los registros de vendedor y de producto llevan cada uno un tipo, pero no existe una tabla de escalones: una tasa escalonada no tiene dónde definir sus tramos.
- No hay pantalla de administración para asignar productos a los vendedores ni para consultar las líneas de pedido de un vendedor; las dos cosas solo se pueden hacer por REST.
- **Las valoraciones de vendedores nunca se escriben.** `enable_vendor_ratings` es un ajuste, la fila del vendedor tiene `rating_average` y `rating_count`, y existe `VendorRepository::updateRating()`, pero nada lo llama, y ninguna ruta ni pantalla recoge una valoración.
- **`auto_approve_products` no tiene ningún efecto.** En `VendorService::assignProduct()`, las dos ramas de su operador ternario dan `'active'`, así que un producto asignado queda activo en cualquier caso (`includes/Modules/VendorManagement/Service/VendorService.php:305`).
