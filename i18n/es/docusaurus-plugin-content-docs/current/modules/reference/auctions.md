---
id: auctions
title: "Subastas: pujas automáticas, cerradas y reserva"
sidebar_label: "Subastas"
description: "Subastas estándar, con puja automática y a sobre cerrado, con precio de reserva y de compra inmediata, incrementos de puja por tramos, extensiones contra pujas de último momento, plazos de pago para el ganador y nueva publicación."
keywords:
  - woocommerce auctions
  - proxy bidding
  - sealed bid auction
  - anti sniping
format: md
---
## Descripción general {#overview}

Subastas agrega un tipo de producto subasta con tres modelos de puja. Una subasta **estándar** se adjudica a la puja más alta. Una subasta con **puja automática** recibe el máximo de un cliente y puja por él hasta ese tope, así que gana con el incremento mínimo sobre el siguiente postor, no con su tope. Una subasta **a sobre cerrado** oculta todas las pujas hasta que la subasta cierra.

Alrededor está la mecánica que necesita una subasta de verdad: un precio de reserva que hay que alcanzar, un precio de compra inmediata opcional, incrementos de puja fijos o por tramos según el valor, y la **protección contra pujas de último momento** (anti-sniping): una puja hecha en los últimos minutos alarga la subasta, hasta un tope, para que nadie la gane por pujar último en lugar de pujar más alto.

Cuando una subasta termina, se determina el ganador, se le da un plazo para pagar y se le envían recordatorios; si no paga, se le puede ofrecer una segunda oportunidad al segundo mejor postor y la subasta se puede volver a publicar.

Está pensado para tiendas que venden mediante pujas.

## Cómo llega una puja nueva a una página abierta {#how-a-new-bid-reaches-an-open-page}

Con un servicio de notificaciones conectado (**Subastas → Ajustes → Actualizaciones en vivo**, compartido con [Chat en vivo](/modules/reference/livechat)), una puja aparece en todas las páginas abiertas de la subasta en un segundo, más o menos. Al servicio solo se le dice que la subasta cambió. Nunca recibe la puja ni quién la hizo. Sin un servicio, la página lee la subasta cuando un cliente la abre, vuelve a ella o hace una puja.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `auctions` |
| Nivel | Premium |
| Clave de autorización | `auctions` |
| Pestaña de administración | `auctions` |
| Opción de activación | `aiowc_module_enabled_auctions` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |
| Tipo de producto | Subasta |

Al activar el módulo se crean las cuatro tablas de abajo y se programan cinco tareas.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica el control de la autorización de forma centralizada. Registra el tipo de producto, la parte pública, las tareas y las clases de correo de WooCommerce.

## Ajustes {#settings}

Este módulo no declara ninguna constante `DEFAULTS`. Los ajustes se leen y se escriben mediante `GET`/`PUT /auctions/settings`, y casi todo lo que rige una subasta está en la propia fila de la subasta.

## La subasta {#the-auction}

| Campo | Significado |
| --- | --- |
| `auction_type` | `standard`, `proxy` o `sealed`. |
| `status` | `draft`, `scheduled`, `active`, `ended`, `closed` o `cancelled`. |
| `start_datetime`, `end_datetime`, `original_end_datetime` | Cuándo está en curso y cuándo debía terminar **originalmente**, antes de las extensiones. |
| `timezone` | Se guarda por subasta en lugar de suponerse. |
| `starting_price` | Donde empiezan las pujas. |
| `reserve_price`, `reserve_met` | Un mínimo por debajo del cual el artículo no se vende, y si ya se alcanzó. |
| `buy_now_price`, `buy_now_enabled` | Un precio de compra inmediata. |
| `current_bid`, `bid_count` | El estado en curso. |
| `increment_type`, `increment_value`, `increment_tiers` | `fixed` o `tiered`; los tramos hacen que el incremento crezca con el precio. |
| `anti_sniping_enabled`, `_minutes`, `_extension`, `extension_count`, `max_extensions` | La protección contra pujas de último momento y cuántas veces se activó. |
| `winner_user_id`, `winner_bid_id`, `winning_price` | El resultado. |
| `payment_due_hours` | Cuánto tiempo tiene el ganador para pagar. 48 de forma predeterminada. |
| `pay_now_token`, `pay_now_expires` | Un enlace de un solo uso para que el ganador pague, con su propio vencimiento. |
| `allow_auto_relist` | Si una subasta sin vender se vuelve a publicar sola. |
| `featured` | Si se destaca en los listados. |

Guardar `original_end_datetime` junto con `end_datetime` es lo que permite auditar una subasta extendida: se ve que se extendió y cuánto.

## Pujas {#bids}

| Campo | Significado |
| --- | --- |
| `bid_amount`, `max_bid` | La puja hecha y el tope de una puja automática. |
| `is_proxy`, `is_sealed`, `is_winning` | Qué tipo de puja es y si va ganando en este momento. |
| `user_id`, `user_email`, `user_name` | Quién la hizo. |
| `ip_address`, `user_agent` | **Se registran en cada puja.** Vea los límites más abajo. |
| `triggered_extension` | Si esta puja provocó una extensión contra pujas de último momento. |

Las pujas tienen un límite de frecuencia, que se controla con el filtro `aiowc_auction_max_bids_per_minute`.

## Cierre de una subasta {#ending-an-auction}

Una tarea de cierre se ejecuta **cada minuto**, y eso es lo que hace que una subasta termine a la hora indicada y no en la siguiente revisión horaria. Determina el ganador, fija el precio ganador y emite el token de pago.

Si ninguna puja alcanzó la reserva, la subasta termina sin ganador y, si `allow_auto_relist` está activado, se vuelve a publicar sola. Si el ganador no paga dentro de `payment_due_hours`, se envían recordatorios según umbrales configurables y la tienda puede ofrecer el artículo al siguiente postor.

## Pantalla de administración {#admin-screen}

La pestaña **Subastas** lista y gestiona las subastas (iniciar, terminar, cancelar y volver a publicar, en bloque o una por una), muestra estadísticas y una lista de ganadores, ofrece una segunda oportunidad o envía un recordatorio de pago, permite revisar las pujas por subasta o por usuario, exporta subastas y muestra el registro de una subasta.

También incluye **diagnósticos con una acción de reparación**: `GET /auctions/diagnostics` informa las inconsistencias y `POST /auctions/diagnostics/repair` corrige las que se indiquen. Es poco común en este plugin y útil para un módulo cuyo estado depende de tareas programadas.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`. Todas las rutas de administración requieren `manage_woocommerce`.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET / POST | `/auctions` | Listar y crear subastas. | `product_id`, `end_datetime`, `starting_price` al crear |
| GET / PATCH / PUT / POST / DELETE | `/auctions/{id}` | Gestionar una subasta. | `id` |
| POST | `/auctions/{id}/start` / `/end` | Iniciarla o terminarla ahora. | `id` |
| POST | `/auctions/{id}/cancel` | Cancelarla, con un motivo. | `id`, `reason` |
| POST | `/auctions/{id}/relist` | Volver a publicarla con una nueva hora de fin. | `id`, `end_datetime` |
| GET | `/auctions/{id}/logs` | Su historial. | `id` |
| GET | `/auctions/bids` | Pujas de todas las subastas. | – |
| GET | `/auctions/export` | Exportar las subastas. | – |
| POST | `/auctions/bulk/end` / `/bulk/cancel` | Actuar sobre varias a la vez. | `ids` |
| GET | `/auctions/{auction_id}/bids` | Las pujas de una subasta. | `auction_id` |
| DELETE | `/auctions/{auction_id}/bids/{bid_id}` | Retirar una puja: **el motivo es obligatorio.** | `auction_id`, `bid_id`, `reason` |
| GET | `/auctions/winners` | Las subastas con ganador. | – |
| POST | `/auctions/winners/{id}/remind` | Recordarle a un ganador que pague. | `id` |
| POST | `/auctions/winners/{id}/offer-second` | Ofrecer el artículo al siguiente postor. | `id` |
| GET | `/auctions/statistics` / `/export` | Informes y exportación. | – |
| GET | `/auctions/diagnostics` | Inconsistencias detectadas. | – |
| POST | `/auctions/diagnostics/repair` | Reparar las inconsistencias indicadas. | `repairs` |
| GET / PATCH / PUT / POST | `/auctions/settings` | Leer y escribir los ajustes. | – |
| GET | `/bids`, `/bids/{id}`, `/bids/recent`, `/bids/statistics`, `/bids/user/{user_id}` | Revisar las pujas de todas las subastas. | – |
| GET | `/public/auctions` | El listado público de subastas. | Pública, con límite de solicitudes |

Exigir un `reason` para retirar una puja o cancelar una subasta es una decisión deliberada: las dos son intervenciones en un proceso competitivo, y el motivo queda registrado.

## Integración con WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Tipo de producto | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_process_product_meta_auction` |
| Página del producto | `woocommerce_single_product_summary`, `woocommerce_product_tabs`, `woocommerce_get_price_html` |
| Carrito | `woocommerce_add_to_cart_validation`, `woocommerce_cart_item_class`, `_cart_item_name`, `_cart_item_quantity`, `woocommerce_before_calculate_totals` |
| Pago | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_processed` |
| Estado del pedido | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_refunded` |
| Visualización del pedido | `woocommerce_order_item_meta_start`, `woocommerce_admin_order_item_headers` / `_values` |
| Cuenta | `woocommerce_account_menu_items` |
| Correos | `woocommerce_email_classes`: siete correos de subastas vienen como clases de correo reales de WooCommerce |
| Lista de administración | `manage_product_posts_custom_column` |
| Otros | `query_vars`, `template_redirect`, `body_class` |

**Shortcodes**: `[aiowc_active_auctions]`, `[aiowc_auction_search]`, `[aiowc_my_auction_bids]` y `[aiowc_my_watchlist]`.

Los hooks del carrito importan porque ganar una subasta no es un agregado al carrito normal: la cantidad está fija en uno y el precio es el precio ganador, así que el cliente no puede cambiar ninguno de los dos.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_auctions` | La subasta, tal como se describe arriba. |
| `{prefix}aiowc_auction_bids` | Cada puja: monto, tope de la puja automática, marcas, identidad del postor, dirección IP y agente de usuario, y si provocó una extensión. |
| `{prefix}aiowc_auction_watchlist` | Qué clientes siguen qué subastas. |
| `{prefix}aiowc_auction_logs` | El historial de la subasta, que se depura según un filtro de retención. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_auction_closing` | cada minuto | Termina las subastas a la hora indicada y determina el ganador. |
| `aiowc_auction_start` | cada 15 minutos | Inicia las subastas programadas. |
| `aiowc_auction_ending_soon` | cada 15 minutos | Avisa a quienes siguen una subasta y a los postores que está por cerrar. |
| `aiowc_auction_payment_reminder` | cada hora | Les recuerda el pago a los ganadores que no pagaron. |
| `aiowc_auction_cleanup` | diaria | Depura los registros que superan el período de retención. |

Cuando las subastas no terminan a tiempo, la tarea de cierre de cada minuto es lo primero que hay que revisar: depende de que WP-Cron se ejecute de verdad, lo que en un sitio con poco tráfico significa un cron real del sistema en lugar del cron que disparan las visitas a las páginas.

## Hooks de acción para integradores {#action-hooks-for-integrators}

Ciclo de vida: `aiowc_auction_created`, `_updated`, `_deleted`, `_status_changed`, `_extended`, `_bid_placed`, `_user_outbid`, `_buy_now`, `_auto_relist`, `aiowc_sealed_bids_revealed`.

Notificaciones: `aiowc_auction_started_notification`, `_ended_notification`, `_ended_seller_notification`, `_no_winner_notification`, `_winner_notification`, `_second_chance_notification`, `_cancelled_notify`, `_payment_reminder`, `_payment_overdue`, `_payment_confirmation`, y las dos notificaciones de las subastas a sobre cerrado.

Filtros: `aiowc_auction_max_bids_per_minute`, `aiowc_auction_log_retention_days`, `aiowc_ending_soon_notification_windows`, `aiowc_payment_reminder_thresholds`.

## Límites de la autorización {#entitlement-limits}

`auctions` es un permiso de todo o nada, sin tope en subastas, pujas o entradas de seguimiento. El límite de frecuencia de las pujas es un filtro.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. La ruta de diagnósticos da bastante más detalle, incluidas las inconsistencias que puede reparar.

## Limitaciones conocidas {#known-gaps}

- **Cada puja guarda la dirección IP y el agente de usuario del postor.** En una subasta tiene justificación (es el registro que permite investigar las pujas ficticias y las disputas), y debe aparecer en el aviso de privacidad de la tienda. Desde el 13 de septiembre de 2026 tiene un límite: la tarea de limpieza vacía `ip_address` y `user_agent` en las pujas más antiguas que `aiowc_auction_bid_retention_days`, cuyo valor predeterminado es el que resulte de `aiowc_auction_log_retention_days`, así que una tienda tiene un solo control de retención, salvo que quiera dos a propósito.
- 🔴 **La fila de la puja se conserva y solo se vacían las dos columnas que identifican al postor.** La fila es el registro de la subasta de una venta completada; borrarla reescribiría un resultado ya cerrado.
- 🔴 **La tarea de cierre se ejecuta cada minuto, y WP-Cron solo se dispara con una solicitud de página.** En una tienda con poco movimiento, la revisión se ejecuta cuando llega el siguiente visitante, así que una subasta puede aceptar pujas después de su hora de fin. Una tienda que vende por subasta necesita un cron real del sistema más `DISABLE_WP_CRON`; es un requisito del servidor, no un ajuste.
- El módulo no tiene una constante de ajustes, así que los valores predeterminados de una subasta nueva no están en un solo lugar del código.
- Las pujas de una subasta a sobre cerrado están ocultas para los clientes, pero cualquier administrador puede leerlas con las rutas de pujas mientras la subasta sigue en curso.
- Las ofertas de segunda oportunidad y la nueva publicación son acciones manuales, salvo cuando la subasta tiene activado `allow_auto_relist`.
