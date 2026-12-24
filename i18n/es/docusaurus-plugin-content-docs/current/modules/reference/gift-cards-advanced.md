---
id: gift-cards-advanced
title: "Tarjetas de regalo y vales"
description: "El más pequeño de los dos módulos de tarjetas de regalo de Empora: una tarjeta con diseño de marca, enviada ahora o en una fecha, canjeable por partes y con los límites de importe que usted fije."
keywords:
  - woocommerce gift vouchers
  - gift card designs
  - scheduled gift card
  - gift card balance check
format: md
---
## Descripción general {#overview}

El módulo Tarjetas de regalo y vales es el más pequeño de los dos módulos de tarjetas de regalo del plugin. Agrega un tipo de producto de tarjeta de regalo, emite una tarjeta con un código y un saldo, la aplica en el carrito y se la envía al destinatario, de inmediato o en una fecha programada.

Lo que lo distingue son los **diseños**: cada tarjeta se emite con un diseño guardado, que tiene una imagen y una plantilla HTML, así que la tarjeta entregada puede llevar una marca distinta para cada ocasión.

Mientras que el módulo más grande, [Tarjetas de regalo y saldo de tienda](/modules/reference/gift-cards), incluye multimoneda, vales en PDF, transferencias y un libro completo de movimientos, este se limita a lo esencial y expresa sus límites de monto como ajustes.

Está pensado para tiendas que quieren tarjetas de regalo sin toda la maquinaria que las rodea.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `gift-cards-advanced` |
| Nivel | Premium |
| Clave de autorización | `gift-cards-advanced` |
| Pestaña de administración | `gift-cards-advanced` |
| Opción de activación | `aiowc_module_enabled_gift-cards-advanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo y se cargan los valores predeterminados.

`registerHooks()` termina antes de tiempo cuando la licencia no autoriza `gift-cards-advanced`, y otra vez cuando `enable_gift_cards` está desactivado, pero esto último ocurre **después** de registrar las rutas REST, así que la pantalla de administración sigue funcionando aunque la tienda haya desactivado la función para los compradores.

## Ajustes {#settings}

Se guardan juntos en la fila de opciones `aiowc_gc_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_gift_cards` | `true` | Interruptor de la tienda pública. Desactivado, las rutas siguen activas, pero no se registra ningún hook. |
| `allow_partial_redemption` | `true` | Si una tarjeta se puede gastar en varios pedidos. |
| `expiry_months` | `12` | Durante cuánto tiempo es válida una tarjeta nueva. |
| `min_amount` | `10.0` | La tarjeta más pequeña que puede comprar un cliente. |
| `max_amount` | `500.0` | La tarjeta más grande que puede comprar un cliente. |
| `allow_scheduled_delivery` | `true` | Si quien compra puede elegir una fecha de entrega futura. |

Estos ajustes se leen una sola vez al arrancar el módulo y se pasan a los servicios, así que los límites los aplican los objetos que hacen el trabajo, en lugar de volver a leerse en cada lugar donde se usan.

## La tarjeta {#the-card}

| Campo | Significado |
| --- | --- |
| `code` | El código de canje. |
| `initial_balance`, `current_balance` | Cuánto valía y cuánto queda. |
| `recipient_email` | Para quién es. |
| `sender_email`, `sender_name` | De quién es. |
| `message` | La nota de quien la compró. |
| `design_id` | El diseño con el que se genera la tarjeta. |
| `scheduled_for`, `sent_at` | Cuándo debe enviarse y cuándo se envió. |
| `expires_at` | Cuándo vence; se fija a partir de `expiry_months` al emitirla. |
| `status` | `active` de forma predeterminada. |

Cada movimiento escribe una fila de transacción con el monto, el tipo, el saldo resultante y una descripción, así que el historial de una tarjeta se puede reconstruir.

## Diseños {#designs}

Un diseño tiene un nombre, una URL de imagen, una plantilla HTML, un indicador de activo y un orden. Los diseños se pueden leer **públicamente** (`GET /gift-cards-advanced/designs` es una ruta pública con límite de solicitudes), así que la tienda puede mostrarle a quien compra cómo se verá la tarjeta antes de comprarla.

## Pantalla de administración {#admin-screen}

La pestaña **Tarjetas de regalo y vales** enumera las tarjetas emitidas, emite una directamente y administra los diseños.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/gift-cards-advanced/list` | Todas las tarjetas emitidas. | `manage_woocommerce` | – |
| POST | `/gift-cards-advanced` | Emitir una tarjeta. | `manage_woocommerce` | `amount` |
| POST | `/gift-cards-advanced/send` | Enviar una tarjeta a su destinatario. | Comprobación de envío | `card_id` |
| GET | `/gift-cards-advanced/designs` | Los diseños disponibles. | Pública, con límite de solicitudes | – |
| POST | `/gift-cards-advanced/designs` | Crear un diseño. | `manage_woocommerce` | `name` |
| GET / PATCH / PUT / POST | `/gift-cards-advanced/settings` | Leer y escribir los ajustes del módulo. | `manage_woocommerce` | – |
| GET | `/gift-cards-advanced/{code}/balance` | Consultar el saldo de un código. | Pública, con límite de solicitudes | – |
| POST | `/gift-cards-advanced/{code}/apply` | Aplicar un código al carrito. | Nonce, con límite de solicitudes | – |

En las rutas de saldo y de aplicación, el código va en la **ruta** y no en la cadena de consulta, algo que conviene saber al revisar los registros del servidor: por lo general, más partes del sistema registran la ruta que la cadena de consulta.

No hay ninguna ruta para actualizar ni eliminar una tarjeta. Una tarjeta que no debió emitirse se corrige ajustando su saldo en la pantalla de administración, no eliminándola.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `product_type_selector`, `woocommerce_product_class` | Registra el tipo de producto de tarjeta de regalo. |
| `woocommerce_product_options_general_product_data` | Agrega los campos de la tarjeta a la pantalla de edición del producto. |
| `woocommerce_process_product_meta` | Los guarda. |
| `woocommerce_before_calculate_totals` | Aplica al carrito el valor de una tarjeta aplicada. |
| `woocommerce_checkout_order_processed` | Emite la tarjeta cuando se realiza el pedido. |
| `cron_schedules` | Registra el intervalo personalizado con el que se ejecuta la tarea de entrega programada. |

**Shortcode** `[aiowc_gift_card_balance]`: muestra una consulta de saldo.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_gc_gift_cards` | Las tarjetas: código, saldos, destinatario y remitente, mensaje, diseño, programación, vencimiento, estado. |
| `{prefix}aiowc_gc_gift_card_transactions` | Cada movimiento: la tarjeta, el pedido, el monto, el tipo, el saldo resultante y una descripción. |
| `{prefix}aiowc_gift_card_designs` | Los diseños: nombre, imagen, plantilla HTML, indicador de activo, orden. |

Las dos primeras llevan el prefijo `gc_` porque los nombres más simples son del módulo independiente [Tarjetas de regalo y saldo de tienda](/modules/reference/gift-cards). Los dos módulos nunca comparten una fila.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_gift_cards_send_scheduled` | intervalo personalizado | Envía las tarjetas cuya fecha programada ya llegó. |
| `aiowc_gift_cards_expire` | cada día | Marca como vencidas las tarjetas cuya fecha pasó. |
| `aiowc_gift_cards_reminders` | cada hora | Avisa a los clientes cuya tarjeta está por vencer. |

Las tres se ejecutan con WP-Cron. La tarea de entrega programada registra su propio intervalo mediante `cron_schedules` en lugar de usar uno de los intervalos que trae WordPress.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | Se activa o se desactiva el módulo. |

**Este módulo no dispara eventos del ciclo de vida de las tarjetas de regalo.** No se envía nada cuando una tarjeta se emite, se envía, se canjea o vence, así que una integración no puede reaccionar a esos momentos. El módulo más grande, [Tarjetas de regalo y saldo de tienda](/modules/reference/gift-cards), los dispara todos.

## Límites de la autorización {#entitlement-limits}

`gift-cards-advanced` es un permiso de sí o no, sin tope en la cantidad de tarjetas, transacciones o diseños. Los límites de monto son ajustes de la tienda.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- **Se incluyen dos módulos de tarjetas de regalo, y los dos registran un tipo de producto de tarjeta de regalo.** Este y [Tarjetas de regalo y saldo de tienda](/modules/reference/gift-cards). Usar los dos significa dos tipos de producto, dos libros de movimientos y dos grupos de tarjetas que no se pueden combinar entre sí. Una tienda debe elegir uno, y el otro módulo es la implementación más completa.
- **No se dispara ningún hook del ciclo de vida**, así que nada fuera del módulo puede reaccionar cuando una tarjeta se emite, se envía, se canjea o vence.
- No hay ninguna ruta para actualizar ni eliminar una tarjeta, ni una ruta que liste las transacciones, así que el historial de una tarjeta solo se ve en la pantalla de administración.
- En dos rutas, el código de la tarjeta forma parte de la ruta de la URL, y eso lo deja en los registros normales de solicitudes.
- Los diseños se pueden leer públicamente, incluida su plantilla HTML. Eso permite la vista previa en la tienda, pero significa que un diseño no es un recurso privado.
