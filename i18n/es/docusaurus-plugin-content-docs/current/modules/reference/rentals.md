---
id: rentals
title: "Alquiler de productos: entrega, devolución y cargos"
sidebar_label: "Alquiler de productos"
description: "Alquile un producto por día, semana o mes: un depósito en el pago, fechas reservadas con tiempo de preparación, y cargos por retraso y daños calculados en la devolución."
keywords:
  - woocommerce rentals
  - equipment hire
  - rental deposit
  - rental calendar
format: md
---
## Descripción general {#overview}

Alquiler de productos vende un producto por un período en lugar de venderlo de forma definitiva. El cliente elige una fecha de inicio y una de fin, el módulo calcula el precio del alquiler a partir de los períodos de alquiler del producto, cobra un depósito y sigue el artículo hasta que vuelve.

Lo que lo distingue de una reserva es lo que pasa **después** del alquiler. Un alquiler tiene una fecha de devolución prevista y una real; cuando se registra la devolución, se calcula un recargo por demora según los días de atraso. Se puede registrar un cargo por daños en el alquiler, y el depósito tiene su propio estado, así que puede quedar retenido, devolverse o quedarse en la tienda.

La disponibilidad es un calendario de fechas reservadas por producto, que también es la forma en que un administrador bloquea fechas por mantenimiento: el mismo mecanismo, con otro tipo de bloqueo.

Está pensado para negocios de alquiler: equipos, disfraces, vehículos, artículos para fiestas.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `rentals` |
| Nivel | Premium |
| Clave de autorización | `rentals` |
| Pestaña de administración | `rentals` |
| Opción de activación | `aiowc_module_enabled_rentals` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se guardan los valores predeterminados y se programan las dos tareas.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica el control de la autorización de forma centralizada antes de llamarlo.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_rt_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_daily_rentals` | `true` | Si se ofrece el alquiler por día. |
| `enable_weekly_rentals` | `true` | Si se ofrece el alquiler por semana. |
| `enable_monthly_rentals` | `true` | Si se ofrece el alquiler por mes. |
| `default_rental_period` | `daily` | Con qué período empieza un producto. |
| `min_rental_days` | `1` | El alquiler más corto que se acepta. |
| `max_rental_days` | `30` | El alquiler más largo que se acepta. |
| `require_deposit` | `true` | Si se cobra un depósito. |
| `default_deposit_percent` | `20` | El depósito, como porcentaje del precio del alquiler. |
| `enable_late_fees` | `true` | Si se cobra por una devolución tardía. |
| `late_fee_daily_percent` | `5` | El recargo diario por demora, como porcentaje. |
| `reminder_days_before` | `2` | Con cuánta anticipación a la fecha de devolución sale un recordatorio. |
| `buffer_days_between` | `1` | Días que quedan libres entre alquileres, para limpieza y preparación. |
| `allow_same_day_pickup` | `false` | Si un alquiler puede empezar hoy. **Desactivado de forma predeterminada.** |
| `show_availability_calendar` | `true` | Si el calendario se muestra en la página del producto. |
| `auto_mark_overdue_days` | `1` | Días después de la fecha de devolución antes de marcar un alquiler como atrasado. |

`buffer_days_between` es el ajuste que distingue a este módulo de un calendario básico: sin él, la fecha de devolución de un cliente y la fecha en que el siguiente cliente recoge el artículo pueden caer el mismo día.

## Períodos de alquiler {#rental-periods}

Cada producto tiene sus propias filas de períodos, así que los precios son por producto y no globales:

| Campo | Significado |
| --- | --- |
| `period_type` | `daily`, `weekly` o `monthly`. |
| `price` | Lo que cuesta un período. |
| `min_duration`, `max_duration` | Cuántos períodos se pueden alquilar. |
| `deposit_percent`, `deposit_fixed` | El depósito, como porcentaje o como monto fijo. |
| `late_fee_percent`, `late_fee_fixed` | El recargo por demora, de la misma forma. |
| `is_active` | Si el período se ofrece. |

Los valores por producto reemplazan los predeterminados del módulo, así que un artículo valioso puede llevar un depósito mayor que el resto del catálogo.

## El alquiler {#the-rental}

| Campo | Significado |
| --- | --- |
| `rental_start`, `rental_end` | El período de alquiler tal como se reservó. |
| `actual_return_date` | Cuándo volvió de verdad el artículo. Vacío mientras está fuera. |
| `status` | En qué punto de su ciclo de vida está el alquiler. `pending` al crearse. |
| `rental_price` | El cargo del alquiler. |
| `deposit_amount`, `deposit_status` | El depósito y si está retenido, se devolvió o se lo quedó la tienda. |
| `late_fee`, `damage_fee` | Cargos que se agregan después. |
| `late_fee_order_id`, `damage_fee_order_id` | El pedido de WooCommerce que cobra cada cargo, una vez creado. |
| `legacy_reservation_id` | La reserva del módulo Reservas y alquileres de la que se copió la fila, si la hay (única). |
| `pickup_location`, `return_location` | Dónde se recoge y dónde se devuelve el artículo, que pueden ser lugares distintos. |
| `notes` | Cualquier anotación sobre el alquiler. |

## Cobro de los recargos por demora y por daños {#charging-late-and-damage-fees}

Cuando se registra una devolución mediante `/rentals/{id}/return`, cada cargo distinto de cero se convierte en **un pedido nuevo de WooCommerce propio**, vinculado al alquiler y al pedido del que salió el alquiler:

- una línea de cargo con el nombre del cobro, con el cliente, las direcciones y la moneda copiados del pedido original;
- los metadatos de pedido `_aiowc_rental_id`, `_aiowc_rental_original_order_id` y `_aiowc_rental_fee_kind`, más una nota en los dos pedidos;
- el estado **Pendiente de pago**, y se envía el propio correo de factura al cliente de WooCommerce, que lleva el enlace para pagar el pedido.

Los totales del pedido original no cambian. Cada cargo se crea como máximo una vez por alquiler: la columna `late_fee_order_id` / `damage_fee_order_id` del alquiler se reserva antes de escribir el pedido, así que una devolución procesada dos veces, o dos solicitudes simultáneas, producen un solo pedido por cargo. Un alquiler sin pedido o sin cliente guarda el cargo solo en la fila del alquiler, y la ruta lo indica. La ruta de devolución responde con `feeOrders`, el resultado por tipo de cargo.

Los cargos **no llevan impuestos de forma predeterminada**. Una tienda que deba aplicarles impuestos devuelve un estado fiscal desde el filtro `aiowc_rental_fee_tax_status` (`'none'` de forma predeterminada; recibe el tipo de cargo y el alquiler).

El módulo cobra solo mediante pedidos de WooCommerce. No registra ninguna pasarela de pago propia, y el módulo [Square](/modules/reference/square) tampoco.

## Alquileres copiados desde Reservas {#rentals-copied-from-bookings}

Alquiler de productos es el dueño de los alquileres. Las reservas de alquiler que el módulo [Reservas y alquileres](/modules/reference/bookings) guardó en `aiowc_rental_reservations` se copian aquí, en un lote acotado por cada carga de una página de administración, hasta que la ejecución termina:

- cada reserva se convierte en una fila de `aiowc_rentals`: el producto sale del artículo de inventario de la reserva, y el pedido y el cliente, de la reserva original; si sigue reservada o el artículo ya se entregó, también bloquea sus fechas en el calendario;
- las filas de `aiowc_rental_inventory` no se copian (este módulo lee la capacidad del propio stock del producto), pero su cantidad queda anotada en el resumen de la ejecución (opción `aiowc_rentals_legacy_migration`) para que la tienda pueda revisar el stock;
- las tablas heredadas se leen y nunca se modifican, eliminan ni vacían, y `legacy_reservation_id` hace que una segunda ejecución no copie nada.

## El calendario de disponibilidad {#the-availability-calendar}

Cada día reservado es una fila que indica el producto, la cantidad reservada y un **tipo de bloqueo**, que de forma predeterminada es `rental`. Cuando un administrador bloquea fechas, escribe filas con otro tipo de bloqueo, así que el mantenimiento y los alquileres comparten un calendario y se siguen distinguiendo.

## Pantalla de administración {#admin-screen}

La pestaña **Alquileres** lista los alquileres con un resumen, registra una devolución, cancela un alquiler, gestiona los períodos de alquiler de cada producto, bloquea y desbloquea fechas y edita los quince ajustes.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/rentals` | Todos los alquileres. | `manage_woocommerce` | – |
| GET | `/rentals/{id}` | Un alquiler. | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/rentals/{id}` | Actualizar un alquiler. | `manage_woocommerce` | `id` |
| POST | `/rentals/{id}/return` | Registrar la devolución. | `manage_woocommerce` | `id`, `return_date` |
| POST | `/rentals/{id}/cancel` | Cancelar un alquiler. | `manage_woocommerce` | `id` |
| POST | `/rentals/quote` | Calcular el precio de un alquiler para las fechas elegidas; pública y con límite de solicitudes. | Pública, con límite de solicitudes | `product_id`, `start`, `end`, `period` |
| GET | `/rentals/overview` | Conteos y totales. | `manage_woocommerce` | – |
| GET / POST | `/rentals/products/{product_id}/periods` | Leer y definir los períodos de alquiler de un producto. | `manage_woocommerce` | `product_id`, `periods` al escribir |
| POST / DELETE | `/rentals/products/{product_id}/block-dates` | Bloquear y desbloquear fechas. | `manage_woocommerce` | `product_id`, `start_date`, `end_date` |
| GET / PATCH / PUT / POST | `/rentals/settings` | Leer y escribir los ajustes. | `manage_woocommerce` | – |
| GET | `/rentals/my-rentals` | Los alquileres propios de quien llama. | Usuario con sesión iniciada | – |
| GET | `/rentals/products/{product_id}/calendar` | La disponibilidad de un producto durante un mes. | Pública, con límite de solicitudes | `product_id`, `month` |
| GET | `/rentals/products/{product_id}/options` | Las opciones de alquiler de un producto. | Pública, con límite de solicitudes | `product_id` |
| POST | `/rentals/check-availability` | Si un período está libre. | Pública, con límite de solicitudes | `product_id`, `start_date`, `end_date` |
| POST | `/rentals/calculate-price` | Calcular el precio de un alquiler propuesto. | Pública, con límite de solicitudes | `product_id`, `period_type`, `duration` |

No hay una ruta de creación: un alquiler se crea cuando el cliente lo compra, no cuando un administrador lo envía.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Dibuja el selector de fechas y el calendario de disponibilidad. |
| `woocommerce_add_to_cart_validation` | Rechaza un alquiler cuyas fechas no están disponibles o quedan fuera de los límites. |
| `woocommerce_add_cart_item_data` | Guarda las fechas elegidas en el artículo del carrito. |
| `woocommerce_get_item_data` | Muestra el período de alquiler en el carrito y en el pago. |
| `woocommerce_checkout_create_order_line_item` | Escribe el alquiler en la línea del pedido. |
| `woocommerce_order_status_processing` / `_completed` | Crea el alquiler y reserva las fechas. |
| `wp_enqueue_scripts` | Carga los recursos del calendario. |

El módulo **no registra ningún shortcode** ni agrega un tipo de producto: cualquier producto se puede alquilar en cuanto tiene períodos de alquiler.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_rentals` | Los alquileres: pedido y artículo, producto, cliente, cantidad, el período tal como se reservó y tal como se devolvió, estado, precio, depósito y su estado, recargos por demora y por daños y los pedidos que los cobran, los lugares donde se recoge y se devuelve el artículo, notas y el identificador de la reserva heredada. |
| `{prefix}aiowc_rental_periods` | Precios por producto: tipo de período, precio, límites de duración, depósito y recargo por demora en porcentaje o como monto fijo. |
| `{prefix}aiowc_rental_calendar` | Una fila por día reservado: el producto, el alquiler, la fecha, la cantidad reservada y el tipo de bloqueo. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_rentals_return_reminders` | cada hora | Avisa a los clientes cuya fecha de devolución está a `reminder_days_before` días. |
| `aiowc_rentals_process_overdue` | diaria | Cambia a `overdue` el estado de los alquileres que pasaron más de `auto_mark_overdue_days` días de su fecha de devolución y dispara `aiowc_rental_overdue` por cada uno. No calcula ningún recargo. |

Las dos se ejecutan con WP-Cron. La tarea de atrasos arranca tres horas después de que se activa el módulo, y la de recordatorios, una hora después, para que no coincidan.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_rental_overdue` | Un alquiler pasa su fecha de devolución. |
| `aiowc_rental_return_reminder` | Toca enviar un recordatorio de devolución. |
| `aiowc_rental_fee_tax_status` | Filtro: el estado fiscal de una línea de cargo. Valor predeterminado `none`. |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

## Límites de la autorización {#entitlement-limits}

`rentals` es un permiso de sí o no, sin tope en alquileres, períodos o filas del calendario. Los límites de duración y los cargos son ajustes de la tienda.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Si el módulo está desactivado, lo indica.

## Limitaciones conocidas {#known-gaps}

- El recargo por demora se calcula cuando se registra la devolución: a partir del período de alquiler del producto, o de `late_fee_daily_percent` si el período no tiene uno. Un pedido de cargo espera a que el cliente lo pague; el módulo no cobra por su cuenta.
- Del mismo modo, `deposit_status` registra lo que debería pasar con un depósito (retenerlo, devolverlo o quedárselo), pero el módulo no mueve dinero para que eso ocurra.
- Como el cargo se calcula al momento de la devolución, un alquiler atrasado y **todavía sin devolver** muestra un `late_fee` de cero. El total acumulado que debe un cliente no se ve hasta que el artículo vuelve.
- El calendario de disponibilidad usa una fila por día reservado, así que un alquiler largo de un producto popular produce muchas filas, y no hay ninguna tarea que archive las fechas pasadas.
- No hay una ruta de creación, así que un alquiler acordado por teléfono se tiene que cargar como un pedido de WooCommerce en lugar de registrarse directamente.
