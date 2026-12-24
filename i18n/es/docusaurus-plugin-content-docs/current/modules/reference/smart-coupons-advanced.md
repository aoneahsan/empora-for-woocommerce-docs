---
id: smart-coupons-advanced
title: "Cupones inteligentes avanzados"
description: "Amplía los cupones de WooCommerce: cupones que se aplican solos, cupones en un enlace, ofertas de compre uno y llévese otro, y un saldo de tienda para cada cliente."
keywords:
  - woocommerce auto apply coupon
  - url coupon
  - bogo coupon
  - store credit balance
format: md
---
## Descripción general {#overview}

Cupones inteligentes avanzados amplía los cupones del propio WooCommerce en lugar de reemplazarlos. A un cupón de WooCommerce se le agrega una fila en la tabla de este módulo que indica cómo debe comportarse: aplicarse solo cuando el carrito cumple las condiciones, aplicarse mediante un enlace o funcionar como una oferta “compre uno, lleve otro”.

También mantiene un **saldo de tienda** por cliente, que se puede gastar en el pago y que vence, más un porcentaje de recompensa configurable que convierte los pedidos completados en saldo.

Como se apoya en los cupones de WooCommerce, la lógica de descuento, los límites de uso y las restricciones que la tienda ya conoce siguen funcionando; este módulo decide cuándo y cómo llega el cupón al carrito.

Está pensado para tiendas con promociones en las que el cliente no debería necesitar conocer un código.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `smart-coupons-advanced` |
| Nivel | Premium |
| Clave de autorización | `smart-coupons-advanced` |
| Pestaña de administración | `smart-coupons` |
| Opción de activación | `aiowc_module_enabled_smart-coupons-advanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las cuatro tablas de abajo, se guardan los valores predeterminados y se programan las tres tareas.

`registerHooks()` termina antes de tiempo cuando la licencia no concede `smart-coupons-advanced`. Después, cada función se construye con su ajuste como parámetro, así que una función desactivada queda inerte dentro del servicio y no solo oculta.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_sc_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_auto_apply` | `true` | Si los cupones que cumplen las condiciones se aplican solos. |
| `enable_url_coupons` | `true` | Si un cupón se puede aplicar al visitar un enlace. |
| `enable_bogo` | `true` | Si se procesan los cupones “compre uno, lleve otro”. |
| `enable_store_credit` | `true` | Si el saldo de tienda se ofrece en el pago. |
| `allow_coupon_stacking` | `false` | Si se pueden aplicar varios cupones a la vez. **Desactivado de forma predeterminada.** |
| `show_coupon_notification` | `true` | Si se le avisa al cliente de que se le aplicó un cupón. |
| `reminder_days_before` | `3` | Con cuánta anticipación al vencimiento se envía un recordatorio. |
| `credit_expiry_days` | `365` | Cuánto dura el saldo de tienda emitido. |
| `reward_percent` | `0.0` | Porcentaje de un pedido completado que se devuelve como saldo de tienda. **Cero de forma predeterminada: la función de recompensa está desactivada hasta que una tienda lo define.** |

## Comportamientos de los cupones {#coupon-behaviours}

| `coupon_type` / marca | Comportamiento |
| --- | --- |
| `auto_apply` | El cupón se aplica solo cuando el carrito cumple sus restricciones. Es el tipo predeterminado. |
| `url_coupon` | El cupón se aplica cuando el cliente llega desde un enlace que lleva su código. |
| BOGO | Se configura en `bogo_config` y da un artículo cuando se compra un artículo que cumple las condiciones. |

`restrictions` guarda las condiciones adicionales propias del módulo, y `expires_at` le da a un cupón inteligente su propio vencimiento, independiente del vencimiento del cupón de WooCommerce.

Si dos cupones se pueden aplicar juntos lo decide `allow_coupon_stacking`, que está **desactivado** de forma predeterminada; así que, si no se cambia, se aplica un cupón a la vez.

## Saldo de tienda {#store-credit}

Una fila de crédito lleva un saldo, un origen (`admin` de forma predeterminada), el pedido del que salió y un vencimiento. Al gastarlo se escribe una fila de movimiento con el monto, el tipo, una descripción y el pedido.

Con `reward_percent` por encima de cero, un pedido completado le devuelve al cliente un crédito por ese porcentaje del pedido, que vence después de `credit_expiry_days`.

🔴 **Los saldos viven en el libro de movimientos de Saldo de tienda.** El módulo [Saldo de tienda](/modules/reference/store-credit) es el dueño del saldo de tienda. Una vez que su libro de movimientos está listo (con Saldo de tienda activado en la versión actual), cada saldo que este módulo lee o escribe pasa por `StoreCreditLedger` con claves de idempotencia que empiezan por `smart_coupons:`, y el pago gasta ese único saldo.

Las filas propias de este módulo en `aiowc_store_credits` pasan al libro de movimientos una sola vez: las de un cliente cuando su saldo se lee por primera vez, y el resto en lotes de 100 en las cargas de páginas de administración hasta terminar (opción `aiowc_sc_ledger_migration_version`). Una fila trasladada conserva su ID y su historial; su saldo queda en cero con un movimiento `debit` que dice “Trasladado al libro de movimientos de Saldo de tienda”. No se borra nada.

Si Saldo de tienda nunca se activó, este módulo sigue usando sus propias tablas, los saldos se pueden seguir gastando pero no se combinan con ningún otro, y lo indica un aviso de administración en la pantalla de Empora y en el panel.

## Pantalla de administración {#admin-screen}

La pestaña **Cupones inteligentes** lista las filas de cupones inteligentes y las crea, edita y borra, muestra la analítica de cada cupón y edita los nueve ajustes del módulo.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/coupons/smart` | Todas las filas de cupones inteligentes. | `manage_woocommerce` | – |
| POST | `/coupons/smart` | Asociar un comportamiento inteligente a un cupón. | `manage_woocommerce` | `coupon_type` |
| PATCH | `/coupons/smart/{id}` | Actualizarlo. | `manage_woocommerce` | `id` |
| DELETE | `/coupons/smart/{id}` | Quitarlo. | `manage_woocommerce` | `id` |
| GET | `/coupons/{id}/analytics` | Cuántas veces se usó el cupón y por qué monto. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/coupons/settings` | Leer y escribir los ajustes. | `manage_woocommerce` | – |
| GET | `/coupons/auto-apply` | Los cupones que se aplicarían a este carrito. | Pública, con límite de solicitudes | – |
| POST | `/coupons/url-apply/{code}` | Aplicar un cupón por código desde un enlace. | Nonce, con límite de solicitudes | – |
| GET | `/store-credits/balance` | El saldo del cliente con sesión iniciada. | Usuario con sesión iniciada | – |
| POST | `/store-credits/apply` | Gastar saldo en el carrito actual. | Usuario con sesión iniciada | – |

Las dos rutas de saldo de tienda requieren un cliente con sesión iniciada, así que el saldo siempre se lee para quien llama y nunca para un ID de usuario indicado.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `init` | Registra el controlador de cupones por URL, para que un enlace aplique su cupón al llegar. |
| `woocommerce_before_calculate_totals` | Aplica al carrito los cupones automáticos, las ofertas BOGO y el saldo de tienda. |
| `woocommerce_applied_coupon` | Reacciona cuando se aplica un cupón, también cuando lo aplica el cliente. |
| `woocommerce_checkout_order_processed` | Registra el uso del cupón. |
| `woocommerce_order_status_completed` | Emite el crédito de recompensa, si `reward_percent` está definido. |

**Shortcodes**: `[aiowc_my_coupons]` lista los cupones disponibles del cliente, y `[aiowc_store_credit]` muestra su saldo.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_smart_coupons` | El comportamiento asociado a un cupón de WooCommerce: tipo, marcas de aplicación automática y de URL, configuración BOGO, restricciones y su propio vencimiento. |
| `{prefix}aiowc_coupon_usage_log` | Una fila por uso: el cupón, el cliente, el pedido y el monto descontado. |
| `{prefix}aiowc_store_credits` | El crédito de un cliente: saldo, origen, pedido de origen, vencimiento. |
| `{prefix}aiowc_store_credit_transactions` | Movimientos de un crédito: monto, tipo, descripción, pedido. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_coupons_expire_check` | diaria | Vence los cupones inteligentes que pasaron su fecha. |
| `aiowc_coupons_send_reminders` | diaria | Avisa a los clientes de un cupón que vence en `reminder_days_before` días. |
| `aiowc_store_credits_expire` | diaria | Vence el saldo de tienda que superó `credit_expiry_days`. |

Las tres se ejecutan con WP-Cron, y se programan por primera vez una hora después de que se activa el módulo.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

El módulo no dispara eventos del ciclo de vida de los cupones ni del saldo, así que una integración no puede reaccionar cuando un cupón se aplica solo ni cuando se emite o se gasta saldo.

## Límites de la autorización {#entitlement-limits}

`smart-coupons-advanced` es un permiso de sí o no, sin tope en la cantidad de cupones inteligentes, créditos o movimientos.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Si el módulo está desactivado, lo indica.

## Limitaciones conocidas {#known-gaps}

- Hasta que se active Saldo de tienda, los saldos de este módulo siguen separados de las tarjetas de saldo de tienda de Tarjetas de regalo; el aviso de administración es la única señal.
- `reward_percent` vale `0.0` de forma predeterminada, así que la función de recompensa por pedido parece no hacer nada hasta que una tienda nota el ajuste.
- No se dispara ningún hook del ciclo de vida, así que una integración no puede detectar cuándo un cupón se aplica solo ni cuándo se emite saldo.
- La analítica es por cupón; no hay una vista de toda la tienda de lo que ha costado la aplicación automática.
- El módulo amplía los cupones de WooCommerce, así que una fila de cupón inteligente cuyo cupón de WooCommerce se borra queda sin su cupón. Nada limpia esas filas.
