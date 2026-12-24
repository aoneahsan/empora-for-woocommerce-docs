---
id: pre-orders-advanced
title: "Preventas (avanzado)"
description: "Venda un producto de WooCommerce antes de que lleguen las existencias: cobre un anticipo en el pago, siga cada preventa por sus propios estados y cobre el resto en el lanzamiento."
keywords:
  - woocommerce pre-orders
  - deposit payment
  - balance capture
  - release date
format: md
---
## Objetivo {#goal}

Vender un producto antes de tenerlo en stock, cobrar un anticipo en el pago y cobrar el saldo cuando el producto sale a
la venta. A partir del pedido del cliente se crea un registro de preventa, que se sigue con su propio estado y que
liquida una tarea programada usando la pasarela de pago de WooCommerce que la tienda ya tiene.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `pre-orders-advanced` |
| Pestaña de administración | `pre-orders` |
| Clave del módulo | `pre-orders-advanced` |
| Prefijo de los ajustes | `aiowc_po_` |

Los hooks se registran solo cuando `aiowc_module_enabled_pre-orders-advanced` es verdadero y la licencia permite la
autorización `pre-orders-advanced`.

## Qué hace el código {#what-the-code-does}

- Dos campos meta del producto lo marcan como preventa y le dan una fecha de disponibilidad prevista.
- Un producto marcado como preventa se declara en stock mediante `woocommerce_product_is_in_stock`, así que se
  puede seguir comprando aunque esté agotado, y muestra una insignia en el resumen del producto.
- Cuando se procesa un pedido, cada artículo de preventa que contiene se convierte en un registro de preventa con el
  producto, la variación, el cliente, el pedido, el tipo y el importe del anticipo, el precio del producto y la fecha
  de disponibilidad.
- El saldo se cobra tomando el token de pago de WooCommerce que el cliente tiene guardado como predeterminado para la
  pasarela que usó el pedido, y llamando al propio `process_payment` de esa pasarela. El plugin no trae ningún
  proveedor de pagos propio; usa la pasarela que la tienda ya tenga.
- Un cobro que no puede seguir adelante marca la preventa como `failed` con un motivo:
  `wc_unavailable`, `order_missing`, `no_customer_or_gateway`, `no_token`, `gateway_unavailable`,
  `gateway_failed` o `exception`.
- Avisos al cliente, registrados por preventa y enviados con `wp_mail`. Los tipos son `confirmation`,
  `reminder`, `charge_due`, `charged`, `shipping_soon`, `shipped` y `failed`.
- Un shortcode con el que el cliente puede ver el estado de sus preventas.

## Ajustes {#settings}

Se leen con `ModuleSettings` y el prefijo `aiowc_po_`; los valores predeterminados están en
`PreOrdersAdvancedModule::DEFAULTS`. El endpoint de ajustes acepta exactamente estas seis claves.

| Ajuste | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_pre_orders` | `true` | Interruptor general del comportamiento de preventa |
| `require_deposit` | `false` | Si se cobra un anticipo en lugar del precio completo |
| `deposit_type` | `percentage` | Cómo se interpreta `deposit_amount` |
| `deposit_amount` | `50.0` | El tamaño del anticipo, como porcentaje o como importe fijo según el tipo |
| `auto_charge_on_release` | `true` | Si la tarea diaria de cobro liquida los saldos automáticamente |
| `notify_before_days` | `7` | Días antes de la fecha de disponibilidad en que se envía el recordatorio |

## Campos del producto {#product-fields}

Se muestran en el editor de productos de WooCommerce en `woocommerce_product_options_advanced` y se guardan en
`woocommerce_process_product_meta`. El controlador de guardado comprueba `edit_product` y verifica por su cuenta el
nonce de los metadatos del producto, en lugar de dar por hecho que WooCommerce ya lo hizo.

| Clave meta | Campo | Significado |
| --- | --- | --- |
| `_aiowc_po_enabled` | Activar preventa (casilla) | Se guarda como `yes` o `no` |
| `_aiowc_po_availability` | Fecha de disponibilidad (`YYYY-MM-DD`) | Fecha de lanzamiento prevista |

## Pantalla de administración {#admin-screen}

Pestaña de administración `pre-orders`. Lista las preventas por estado y ofrece las acciones por registro que expone
la capa REST (cobrar, cancelar, marcar como cumplida y enviar un aviso), además del formulario de ajustes.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/PreOrdersSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_pre_orders` | Una fila por artículo en preventa, con el anticipo, el saldo pendiente, el estado y la fecha de disponibilidad |
| `{prefix}aiowc_pre_order_notifications` | Un registro de los avisos enviados para una preventa |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido.

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/pre-orders` | Listar las preventas, con filtro por `status`, paginadas | — | Administrar |
| POST | `/pre-orders` | Crear un registro de preventa | `product_id`, `order_id` | Administrar |
| GET | `/pre-orders/{id}` | Leer una preventa | `id` | Registro propio o administrar |
| POST | `/pre-orders/{id}/charge` | Cobrar ahora el saldo pendiente | `id` | Administrar |
| POST | `/pre-orders/{id}/cancel` | Cancelar la preventa | `id` | Administrar |
| POST | `/pre-orders/{id}/fulfill` | Marcar la preventa como cumplida | `id` | Administrar |
| POST | `/pre-orders/{id}/notify` | Enviar un aviso del `type` indicado | `id`, `type` | Administrar |
| GET | `/pre-orders/my` | Las preventas del cliente con sesión iniciada | — | Con sesión iniciada |
| GET | `/pre-orders/settings` | Leer los ajustes | — | Administrar |
| PUT / PATCH / POST | `/pre-orders/settings` | Actualizar los ajustes | — | Administrar |

`POST /pre-orders` también acepta `variation_id`, `user_id`, `deposit_type`, `deposit_amount`,
`product_price` y `availability_date`.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `woocommerce_product_options_advanced` | predeterminada | Muestra los dos campos del producto |
| `woocommerce_process_product_meta` | 10 | Guarda los dos campos del producto |
| `woocommerce_product_is_in_stock` | 10 | Declara en stock un producto en preventa |
| `woocommerce_single_product_summary` | 24 | Imprime la insignia de preventa |
| `woocommerce_checkout_order_processed` | 30 | Crea registros de preventa a partir de los artículos del pedido |

### Shortcode {#shortcode}

| Shortcode | Propósito |
| --- | --- |
| `[aiowc_pre_order_status]` | Muestra el estado de las preventas del cliente actual |

No se registra ningún bloque.

### Acciones emitidas {#emitted-actions}

| Acción | Se dispara cuando |
| --- | --- |
| `aiowc_pre_order_charged` | Un cobro del saldo sale bien, o no quedaba nada por cobrar |
| `aiowc_track_event` con `pre_order_charged` | Un cobro con la pasarela sale bien |

## Tareas en segundo plano {#background-jobs}

Las dos se ejecutan a diario con el programador cron de WordPress.

| Hook | Propósito |
| --- | --- |
| `aiowc_pre_orders_charge` | Cobra los saldos de las preventas ya lanzadas cuando `auto_charge_on_release` está activado |
| `aiowc_pre_orders_notify` | Envía recordatorios de disponibilidad `notify_before_days` días antes de la fecha de lanzamiento |

## Límites de la autorización {#entitlement-limits}

La autorización `pre-orders-advanced` controla el módulo completo. El código del módulo no implementa ningún tope en
la cantidad de productos o registros de preventa.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
