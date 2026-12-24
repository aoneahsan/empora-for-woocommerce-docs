---
id: rewards-points
title: "Recompensas y puntos"
description: "Un libro de puntos de fidelidad: puntos por compras, registros, reseñas y referidos, multiplicadores para los niveles más altos, puntos que vencen y puntos que se gastan en el pago."
keywords:
  - woocommerce loyalty points
  - rewards program
  - points redemption
  - loyalty tiers
format: md
---
## Descripción general {#overview}

Recompensas y puntos les da puntos a los clientes por lo que hacen (comprar, registrarse, dejar una reseña, recomendar a alguien) y les permite gastar esos puntos como descuento en el pago.

Los puntos son un libro de movimientos. Cada movimiento escribe una fila con el tipo, la cantidad de puntos, el saldo antes y después, de dónde vino y cuándo vence. Junto a él se mantiene una fila de saldo por cliente como total acumulado, así que un carrito no tiene que sumar todo el libro de movimientos para saber cuánto tiene un cliente.

Los **niveles** van encima: un nivel es un umbral de puntos con un multiplicador, así que un cliente que ya ganó más gana más rápido. Pasar de un nivel a otro dispara sus propios eventos.

Está pensado para tiendas con un programa de fidelización.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `rewards_points` |
| Nivel | Premium |
| Clave de autorización | `rewards_points` |
| Pestaña de administración | `rewards-points` |
| Opción de activación | `aiowc_module_enabled_rewards_points` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las cuatro tablas de abajo y se programan las tres tareas.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica el control de la autorización de forma centralizada antes de llamarlo. También registra los **disparadores de automatización de correo** del módulo, para que los eventos de puntos puedan poner en marcha las secuencias del módulo Correo y automatizaciones.

## Ajustes {#settings}

Los valores predeterminados están declarados en `Service/RewardsSettings.php`: un punto por unidad de moneda y puntos que vencen a los 365 días, entre otros. La pantalla de administración los lee y los escribe mediante `GET`/`PUT /rewards/settings`.

## Ganar puntos {#earning}

Una regla de acumulación decide lo que recibe un cliente:

| Campo | Significado |
| --- | --- |
| `rule_type` | Lo que premia la regla: una compra, un registro, una reseña, una recomendación. |
| `points_per_currency` | Puntos que se otorgan por unidad de valor del pedido, con cuatro decimales. |
| `bonus_points` | Una cantidad fija, para las reglas que no son proporcionales al gasto. |
| `multiplier` | Se aplica sobre la cantidad base. |
| `target_type`, `target_ids` | Limita la regla a ciertos productos o categorías. |
| `min_order_value` | Un mínimo por debajo del cual la regla no se dispara. |
| `valid_from`, `valid_until` | El período en que la regla está vigente. |
| `priority`, `is_active` | El orden y si la regla se ejecuta. |

Los puntos se otorgan con eventos reales: `woocommerce_order_status_completed` para una compra, `user_register` para un registro, y `comment_post` más `wp_set_comment_status` para una reseña; así, los puntos por reseña se otorgan cuando la reseña pasa la **moderación**, no con solo enviarla.

Los puntos se retiran cuando un pedido deja de ser válido: el módulo se engancha a `woocommerce_order_status_cancelled`, `_failed` y `woocommerce_order_refunded`, y dispara `aiowc_rp_order_points_reversed` cuando lo hace.

## Niveles {#tiers}

| Campo | Significado |
| --- | --- |
| `tier_id`, `name` | La clave del nivel y su nombre visible. |
| `min_points`, `max_points` | El rango de puntos acumulados en total que cubre. |
| `multiplier` | Cuánto más rápido se gana en este nivel. |
| `benefits` | Lo que da el nivel, como texto. |
| `color`, `icon` | Cómo se presenta el nivel. |

Cruzar un límite dispara `aiowc_rp_tier_upgraded` o `aiowc_rp_tier_downgraded`; los descensos también cuentan, así que un nivel no es permanente salvo que los umbrales de la tienda lo hagan así.

## Canjear {#redeeming}

Un cliente con sesión iniciada aplica puntos en el carrito, y el módulo los convierte en un descuento en `woocommerce_cart_calculate_fees`. `/public/rewards/max-redeemable` indica cuántos puntos se pueden gastar en el carrito actual, así que el control puede ponerse su propio tope en lugar de fallar después.

## Vencimiento {#expiry}

Los puntos llevan un `expires_at`. Una tarea diaria vence los que ya pasaron su fecha y una tarea semanal recalcula los saldos, que es lo que mantiene el total por cliente fiel al libro de movimientos. Primero se avisa a los clientes: la fila de saldo lleva `expiring_soon` y `next_expiry_date`, y una tarea de recordatorio les envía un correo.

## Pantalla de administración {#admin-screen}

La pestaña **Recompensas y puntos** muestra un resumen, la lista de clientes con sus saldos, los clientes que más puntos acumulan y la distribución por niveles; gestiona las reglas de acumulación y los niveles; ajusta los puntos de un cliente con registro de auditoría; muestra la actividad reciente y los movimientos de un cliente, e incluye un endpoint de **diagnóstico** para revisar la configuración del módulo en una tienda concreta.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

### Rutas de administración: `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET | `/rewards/overview` | Totales del programa. |
| GET | `/rewards/customers` | Los clientes y sus saldos. |
| GET | `/rewards/customers/{id}` | Un cliente. |
| GET | `/rewards/customers/{id}/transactions` | El libro de movimientos de ese cliente. |
| POST | `/rewards/customers/{id}/recalculate` | Recalcular ahora el saldo de un cliente. |
| POST | `/rewards/customers/{id}/adjust` | Sumar o quitar puntos (`points`). |
| GET | `/rewards/top-earners` | Los saldos más altos. |
| GET | `/rewards/activity` | Los movimientos recientes de todos los clientes. |
| GET / POST | `/rewards/earning-rules` | Listar y crear reglas de acumulación. |
| GET / PATCH / PUT / POST / DELETE | `/rewards/earning-rules/{id}` | Gestionar una regla. |
| GET / POST | `/rewards/tiers` | Listar y crear niveles. |
| GET / PATCH / PUT / POST / DELETE | `/rewards/tiers/{id}` | Gestionar un nivel. |
| GET | `/rewards/tiers/distribution` | Cómo se reparten los clientes entre los niveles. |
| GET | `/rewards/diagnostics` | El detalle de estado del propio módulo. |
| POST | `/rewards/diagnostics/recalculate` | Recalcular ahora todos los saldos. |
| POST | `/rewards/diagnostics/expire` | Hacer vencer los puntos que vencen ahora. |
| GET / PATCH / PUT / POST | `/rewards/settings` | Leer y escribir los ajustes. |

### Rutas para clientes {#customer-routes}

| Método | Ruta | Propósito | Permiso |
| --- | --- | --- | --- |
| GET | `/public/rewards/balance` | El saldo de quien llama. | Cliente con sesión iniciada |
| GET | `/public/rewards/transactions` | El libro de movimientos de quien llama. | Cliente con sesión iniciada |
| GET | `/public/rewards/tier` | El nivel de quien llama. | Cliente con sesión iniciada |
| GET | `/public/rewards/expiring` | Los puntos que están por vencer. | Cliente con sesión iniciada |
| GET | `/public/rewards/max-redeemable` | Lo máximo que se puede gastar en este carrito. | Cliente con sesión iniciada |
| POST | `/public/rewards/apply` | Gastar puntos en el carrito (`points`). | Cliente con sesión iniciada |
| DELETE | `/public/rewards/remove` | Quitar del carrito los puntos aplicados. | Cliente con sesión iniciada |
| GET | `/public/rewards/applied` | Lo que está aplicado en este carrito. | Cliente con sesión iniciada |
| GET | `/public/rewards/calculate` | Lo que ganaría un pedido; se puede usar sin sesión iniciada. | Pública, con límite de solicitudes |

Cada ruta que toca un saldo obtiene el cliente de la sesión, así que un cliente nunca puede ver por estas rutas los datos de otro. `/calculate` es la única excepción y no lee nada personal: responde “¿cuánto ganaría esto?”, que es lo que permite que la página del producto anuncie los puntos a un visitante que no inició sesión.

## Integración con WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Acumulación | `woocommerce_order_status_completed`, `_processing`, `user_register`, `comment_post`, `wp_set_comment_status` |
| Reversión | `woocommerce_order_status_cancelled`, `_failed`, `woocommerce_order_refunded` |
| Carrito | `woocommerce_cart_calculate_fees`, `_before_cart_totals`, `_cart_totals_before_order_total`, `_cart_emptied` |
| Pago | `woocommerce_checkout_order_processed` |
| Visualización | `woocommerce_single_product_summary`, `_after_shop_loop_item_title`, `woocommerce_thankyou` |
| Cuenta | `woocommerce_account_menu_items`, `woocommerce_account_dashboard` |
| Visualización del pedido | `woocommerce_order_details_after_order_table`, `woocommerce_email_after_order_table` |
| AJAX | `wp_ajax_aiowc_rp_apply_points`, `wp_ajax_aiowc_rp_remove_points` |

Los controladores AJAX **no tienen una versión `nopriv`**, lo cual concuerda con el diseño del módulo: los puntos pertenecen a una cuenta, así que un visitante sin sesión iniciada no tiene ninguno que aplicar.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_points_ledger` | Cada movimiento: cliente, tipo, puntos, saldo antes y después, origen e identificador del origen, descripción, vencimiento y quién lo hizo. |
| `{prefix}aiowc_points_earning_rules` | Las reglas: tipo, nombre, puntos por unidad de moneda, segmentación, multiplicador, valor mínimo del pedido, puntos de bonificación, período de vigencia. |
| `{prefix}aiowc_points_user_balance` | Una fila por cliente: totales ganados, canjeados y vencidos, saldo actual, puntos que vencen pronto y cuándo, su nivel, última actividad. |
| `{prefix}aiowc_points_tiers` | Los niveles: clave, nombre, rango de puntos, multiplicador, beneficios, color e ícono. |

La fila de saldo es un **total acumulado que se mantiene junto al libro de movimientos**, no la fuente de verdad. La tarea semanal de recálculo existe para volver a alinearla con el libro de movimientos si alguna vez se separan.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_rp_expire_points` | diaria | Vence los puntos que pasaron su fecha y escribe las filas correspondientes en el libro de movimientos. |
| `aiowc_rp_expiration_reminder` | diaria | Envía un correo a los clientes cuyos puntos están por vencer. |
| `aiowc_rp_balance_recalc` | semanal | Reconstruye cada fila de saldo a partir del libro de movimientos. |

Cada tarea dispara su propio evento de finalización (`aiowc_rp_expiration_job_completed`, `_reminder_job_completed`, `_recalc_job_completed`), así que una tienda puede comprobar que de verdad se ejecutaron.

## Hooks de acción para integradores {#action-hooks-for-integrators}

Eventos de puntos: `aiowc_rp_points_added`, `_subtracted`, `_redeemed`, `_refunded`, `_expiring`, `_expired`, `_balance_adjusted`, `_applied_to_cart`, `_removed_from_cart`.

Eventos de asignación: `aiowc_rp_order_points_awarded`, `_order_points_reversed`, `_signup_bonus_awarded`, `_review_bonus_awarded`, `_referral_bonus_awarded`.

Eventos de nivel: `aiowc_rp_tier_upgraded`, `aiowc_rp_tier_downgraded`.

También `aiowc_rp_earning_rule_created`, `aiowc_rp_settings_updated`, los tres eventos de finalización de tareas de arriba y `aiowc_ea_fire_trigger` para la automatización de correo.

## Límites de la autorización {#entitlement-limits}

`rewards_points` es un permiso de sí o no, sin tope en la cantidad de reglas, niveles, clientes o filas del libro de movimientos. Los valores de los puntos y los umbrales son ajustes de la tienda.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. La ruta `/rewards/diagnostics` da más detalle que la comprobación de estado por sí sola.

## Limitaciones conocidas {#known-gaps}

- **El saldo por cliente es un total en caché que se concilia cada semana.** Entre una conciliación y otra, es lo que ven el carrito y el cliente. Un administrador puede recalcular el saldo de un cliente, o el de todos, en cualquier momento.
- **Se dispara un evento de bonificación por recomendación, pero el módulo no tiene un mecanismo de referidos propio**: `aiowc_rp_referral_bonus_awarded` existe para que lo llame otra parte, así que los puntos por recomendación dependen de otro módulo o de código personalizado que aporte el referido.
- El nivel asignado se guarda en la fila de saldo, así que se actualiza con la misma frecuencia que el saldo y no en el instante en que se cruza un umbral.
- Los puntos son un descuento en el carrito; no hay forma de gastarlos en un producto concreto ni de convertirlos en saldo de tienda.
