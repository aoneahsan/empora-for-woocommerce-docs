---
id: subscriptions
title: "Suscripciones: cobros recurrentes en WooCommerce"
sidebar_label: "Suscripciones"
description: "Cobros recurrentes con períodos de prueba, cuotas de inscripción, renovaciones programadas, un calendario de reintentos que queda registrado, transiciones de estado controladas y autogestión por parte del cliente."
keywords:
  - woocommerce subscriptions
  - recurring payments
  - subscription renewals
  - payment retries
format: md
---
## Descripción general {#overview}

Suscripciones agrega un tipo de producto de suscripción y todo el mecanismo que mantiene en marcha un pago recurrente: un período y un intervalo de facturación, un período de prueba gratuito opcional, una cuota de inscripción opcional y una fecha del próximo pago a partir de la cual trabaja la tarea de renovación.

Una renovación crea un pedido nuevo de WooCommerce y cobra con el token de la pasarela que está guardado. Cuando eso falla, la suscripción no se detiene sin más: un **calendario de reintentos** hace nuevos intentos, y cada uno queda registrado con su resultado y la respuesta de la pasarela, así que un fallo tiene un historial y no un único desenlace.

Cada cambio de estado se escribe en su propio registro con el motivo y quién lo hizo, y las transiciones de estado pasan por un control en lugar de fijarse libremente.

Los clientes gestionan sus propias suscripciones desde su cuenta: pueden cancelarlas, pausarlas, reanudarlas y actualizar la dirección de facturación o de envío de una suscripción en curso.

Está pensado para tiendas que venden cualquier cosa de forma recurrente.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `subscriptions` |
| Nivel | Premium |
| Clave de autorización | `subscriptions` |
| Pestaña de administración | `subscriptions` |
| Opción de activación | `aiowc_module_enabled_subscriptions` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |
| Tipo de producto | Suscripción |

Al activar el módulo se crean las cuatro tablas de abajo y se programan sus tareas.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica la autorización de forma centralizada. Registra el tipo de producto, la parte pública, las tareas y los disparadores de automatización de correo.

## Ajustes {#settings}

Este módulo no declara ninguna constante `DEFAULTS`. Sus ajustes se leen y se escriben mediante `GET`/`PUT /subscriptions/settings`.

## La suscripción {#the-subscription}

| Campo | Significado |
| --- | --- |
| `status` | En qué punto de su ciclo de vida está. `pending` al crearse. |
| `parent_order_id`, `last_order_id` | El pedido que la creó y la renovación más reciente. |
| `start_date`, `trial_end_date`, `next_payment_date`, `end_date` | El calendario. |
| `billing_period`, `billing_interval` | `month` cada `1` de forma predeterminada; así, “cada 3 meses” es el período más el intervalo. |
| `recurring_total`, `recurring_tax`, `recurring_shipping` | Lo que se repite, guardado aparte de la cuota de inscripción. |
| `signup_fee` | Se cobra una sola vez, al inicio. |
| `payment_method`, `payment_token` | La pasarela y **su token**, no los datos de la tarjeta. |
| `billing_address`, `shipping_address` | Se guardan en la suscripción, así que un cambio se aplica a las renovaciones futuras sin tocar los pedidos anteriores. |
| `requires_manual_renewal` | Se activa cuando la pasarela no puede cobrar automáticamente. |
| `retry_count` | Cuántos intentos de recuperación se hicieron. |

Guardar `payment_token` en lugar de los datos de la tarjeta es lo correcto: el token es lo que emitió la pasarela, y el plugin nunca guarda el medio de pago en sí.

## Renovaciones y reintentos {#renewals-and-retries}

La tarea de renovación crea un pedido de renovación y lo cobra. Si el cobro falla, toma el relevo la tabla de reintentos: cada intento registra su número, cuándo se programó y cuándo se intentó, el resultado y la respuesta de la pasarela.

`requires_manual_renewal` es la salida honesta: con una pasarela que no cobra mediante tokens no se puede facturar automáticamente, y la suscripción lo dice en lugar de fallar en silencio en cada período.

Una renovación también se puede forzar desde la administración con `POST /subscriptions/{id}/force-renewal`, que es lo que usa un administrador para recuperar una suscripción a mano.

## Manejo de estados {#status-handling}

El filtro `aiowc_subscription_can_transition` controla las transiciones, así que una tienda puede rechazar una transición que sus propias reglas no permiten. Cada cambio escribe una fila en el registro de estados con el estado anterior y el nuevo, un motivo y quién lo hizo.

Las pasarelas de pago se pueden filtrar por suscripción mediante `aiowc_subscription_filter_payment_gateways`, y el módulo también filtra `woocommerce_available_payment_gateways`, así que una pasarela que no admite pagos recurrentes no se ofrece en la compra de una suscripción.

## Informes {#reporting}

`GET /subscriptions/overview` calcula los **ingresos recurrentes mensuales** (MRR) y una **tasa de cancelación** a partir de la cartera de suscripciones (las cancelaciones en proporción a las cancelaciones más las suscripciones activas), junto con los totales por estado. Son informes reales derivados de los datos, no un simple conteo de filas.

## Pantalla de administración {#admin-screen}

La pestaña **Suscripciones** lista las suscripciones y muestra el resumen con el MRR y la tasa de cancelación; cancela, pausa, reanuda, reprograma y fuerza la renovación de una suscripción; consulta sus pedidos, su historial de estados y su historial de reintentos; y edita los ajustes. Una ruta de **diagnóstico** informa del estado de configuración del propio módulo.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

### Rutas de administrador (`manage_woocommerce`) {#administrator-routes--manage_woocommerce}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/subscriptions` | Todas las suscripciones. | – |
| GET | `/subscriptions/{id}` | Una suscripción. | `id` |
| POST | `/subscriptions/{id}/cancel` | Cancelarla. | `id` |
| POST | `/subscriptions/{id}/pause` | Pausarla. | `id` |
| POST | `/subscriptions/{id}/resume` | Reanudarla. | `id` |
| POST | `/subscriptions/{id}/reschedule` | Mover el próximo pago. | `id`, `next_payment_date` |
| POST | `/subscriptions/{id}/force-renewal` | Renovarla ahora. | `id` |
| GET | `/subscriptions/{id}/orders` | Sus pedidos. | `id` |
| GET | `/subscriptions/{id}/status-history` | Su registro de estados. | `id` |
| GET | `/subscriptions/{id}/retry-history` | Sus intentos de pago. | `id` |
| POST | `/subscriptions/cleanup` | Ejecutar la limpieza ahora. | – |
| GET | `/subscriptions/overview` | MRR, tasa de cancelación y totales por estado. | – |
| GET | `/subscriptions/diagnostics` | El detalle del estado del propio módulo. | – |
| GET / PATCH / PUT / POST | `/subscriptions/settings` | Leer y escribir los ajustes. | – |

### Rutas para clientes (comprobación de permisos de cliente) {#customer-routes--customer-permission-check}

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET | `/subscriptions/me` | Las suscripciones de quien hace la solicitud. |
| GET | `/subscriptions/me/{id}` | Una de sus suscripciones. |
| POST | `/subscriptions/me/{id}/cancel` | Cancelar una propia. |
| POST | `/subscriptions/me/{id}/pause` | Pausar una propia. |
| POST | `/subscriptions/me/{id}/resume` | Reanudar una propia. |
| PATCH / PUT / POST | `/subscriptions/me/{id}/billing-address` | Actualizar la dirección de facturación. |
| PATCH / PUT / POST | `/subscriptions/me/{id}/shipping-address` | Actualizar la dirección de envío. |

Las rutas para clientes son una rama `/me/` aparte, protegida por una comprobación de permisos de cliente, y no las rutas de administrador con un permiso más laxo. Esa separación es lo que impide que un cliente lea la suscripción de otro adivinando un ID.

## Integración con WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Tipo de producto | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_product_options_general_product_data`, `woocommerce_process_product_meta_subscription` |
| Página del producto | `woocommerce_subscription_add_to_cart` |
| Carrito | `woocommerce_add_cart_item_data`, `_get_cart_item_from_session`, `_add_to_cart_validation`, `_get_item_data`, `_cart_item_price`, `_cart_item_subtotal`, `_cart_calculate_fees`, `_cart_totals_after_order_total` |
| Pago | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_created`, `woocommerce_checkout_registration_required`, `woocommerce_review_order_before_submit`, `_review_order_after_order_total` |
| Pasarelas | `woocommerce_available_payment_gateways`, `woocommerce_before_pay_action` |
| Cobro | `woocommerce_payment_complete`, `woocommerce_order_status_pending_to_processing` |
| Estado del pedido | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_failed` |
| Cuenta | `woocommerce_account_menu_items` y el endpoint de cuenta propio del módulo |

`woocommerce_checkout_registration_required` merece atención: una suscripción necesita una cuenta para gestionarla después, así que el módulo obliga a registrarse cuando el carrito contiene una.

El módulo **no registra ningún shortcode**.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_subscriptions` | La suscripción, tal como se describe arriba. |
| `{prefix}aiowc_subscription_items` | Lo que abarca la suscripción: producto, variación, nombre, cantidad y montos recurrentes. |
| `{prefix}aiowc_subscription_status_log` | Cada cambio de estado: estado anterior y nuevo, motivo y quién lo hizo. |
| `{prefix}aiowc_subscription_retry_log` | Cada intento de recuperación: número de intento, cuándo se programó y cuándo se intentó, resultado y respuesta de la pasarela. |

Los artículos llevan su propio `name` y sus montos recurrentes, así que una suscripción sigue describiendo lo que se compró al precio acordado, incluso después de que el producto cambie de nombre o de precio.

## Tareas en segundo plano {#background-jobs}

| Hook | Tarea |
| --- | --- |
| `aiowc_subscription_renewal` | Crea y cobra los pedidos de renovación cuya fecha ya llegó. |
| `aiowc_subscription_retry` | Vuelve a intentar una renovación fallida según el calendario de reintentos. |
| `aiowc_subscription_renewal_reminder` | Avisa a un cliente de que se acerca una renovación. |
| `aiowc_subscription_cleanup` | Elimina las filas antiguas. |

## Hooks de acción para integradores {#action-hooks-for-integrators}

Ciclo de vida: `aiowc_subscription_created`, `_activated`, `_cancelled`, `_pending_cancel`, `_paused`, `_resumed`, `_reactivated`, `_on_hold`, `_expired`, `_rescheduled`, `_status_changed`.

Pagos: `aiowc_subscription_payment_failed`, `_renewal_order_created`, `_renewal_payment_complete`, `_payment_method_updated`, `_manual_renewal_required` y `aiowc_process_subscription_payment`.

Filtros: `aiowc_subscription_can_transition`, `_filter_payment_gateways`, `_allow_cart_mixing`, `_price_html`, `_add_to_cart_text`, `_single_add_to_cart_text`, `_add_to_cart_url`, `_customer_action`.

`aiowc_subscription_allow_cart_mixing` decide si una suscripción y un producto de compra única pueden compartir carrito, lo cual es una política de la tienda y no una restricción técnica; por eso es un filtro.

## Límites de la autorización {#entitlement-limits}

`subscriptions` es un permiso de sí o no, sin tope en la cantidad de suscripciones, artículos o renovaciones.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. La ruta de diagnóstico da más detalle.

## Limitaciones conocidas {#known-gaps}

- **No existe un tipo de producto de suscripción variable.** La suscripción es un único tipo de producto; un plan con varias opciones de facturación se modela como productos separados y no como variaciones de uno solo.
- **Un cliente no puede cambiar su método de pago mediante las rutas propias del módulo.** Puede cancelar, pausar, reanudar y actualizar las direcciones; actualizar el token de pago guardado depende de los flujos propios de la pasarela, y `aiowc_subscription_payment_method_updated` existe para que lo dispare otro componente.
- La renovación automática depende de que la pasarela admita cobros mediante tokens. Cuando no los admite, se activa `requires_manual_renewal` y el cliente tiene que pagar cada renovación a mano: una alternativa honesta, pero que conviene entender antes de elegir una pasarela.
- El módulo no tiene una constante de ajustes, así que los valores predeterminados no están declarados en un solo lugar del código.
- El MRR y la tasa de cancelación se calculan sobre toda la cartera de suscripciones y no para un período elegido, así que responden a “cómo está la cartera” y no a “cómo se compara el mes pasado”.
