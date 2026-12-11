---
id: affiliates-advanced
title: "Afiliados (avanzado)"
description: "Gestione un programa de referidos dentro de su propia tienda: alta de afiliados, códigos de referido, seguimiento de clics, comisiones sobre pedidos completados y pagos a afiliados."
keywords:
  - woocommerce affiliates
  - affiliate commission
  - affiliate payouts
  - referral tracking
format: md
---
## Descripción general {#overview}

El módulo Afiliados permite que los clientes con sesión iniciada se den de alta como afiliados, le da a cada uno un código de referido, registra los clics en sus enlaces y abona una comisión cuando se completa un pedido referido. El personal de la tienda aprueba a los afiliados, publica material promocional y marca como pagadas las solicitudes de pago desde la pantalla de administración.

Está pensado para tiendas que gestionan por su cuenta un programa de referidos o de socios. Nada le paga a un afiliado de forma automática: el módulo registra lo que se debe y lo que se ha solicitado, y una persona lo liquida fuera del plugin.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `affiliates-advanced` |
| Nivel | Premium |
| Clave de autorización | `affiliates-advanced` |
| Pestaña de administración | `affiliates`, en **Marketing y correo** |
| Opción de activación | `aiowc_module_enabled_affiliates-advanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

`registerHooks()` vuelve a comprobar la autorización de la licencia y termina de inmediato si no está, así que el seguimiento, los shortcodes, las tareas y las rutas REST solo existen mientras el módulo esté activado y autorizado. Al activarlo se crean las cinco tablas de abajo y se programan las tres tareas; al desactivarlo se cancela su programación. La desinstalación elimina las tablas.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_aff_settings`; las opciones antiguas por clave, `aiowc_aff_<key>`, se migran en la primera lectura.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `require_approval` | `true` | Si un afiliado nuevo empieza como `pending` en lugar de `approved`. |
| `default_commission_rate` | `10.0` | Porcentaje que se aplica al total del pedido cuando el afiliado no tiene una tasa propia. |
| `cookie_duration` | `30` | Días de vida de la cookie de referido. |
| `min_payout_amount` | `50.0` | Saldo que necesita un afiliado para que se acepte una solicitud de pago. |
| `exclude_coupon_orders` | `false` | Si está activado, un pedido en el que se usó cualquier cupón no genera comisión. |
| `two_tier_enabled` | `false` | Si está activado, cuando el afiliado que refiere tiene un afiliado superior, este también gana la mitad de la comisión del primero. |
| `commission_on_refund` | `deduct` | Política guardada para un pedido reembolsado. |
| `click_retention_days` | `180` | Antigüedad a partir de la cual la tarea de limpieza borra las filas de clics. |

Dos ajustes no llegan a la ruta REST. `AffiliatesController` crea sus propios `AffiliateService` y `PayoutService` sin argumentos, así que `POST /affiliates/register` siempre se comporta como si `require_approval` fuera `true`, y `POST /affiliates/request-payout` siempre aplica el mínimo predeterminado del propio servicio, 50. `commission_on_refund` se carga en el servicio de comisiones y se expone con `commissionOnRefundPolicy()`, pero no hay ningún hook de reembolso registrado y nada llama a `markRefunded()`, así que hoy ese ajuste no cambia nada.

## Pantalla de administración {#admin-screen}

La pestaña **Afiliados** es un directorio de socios:

- Un filtro de estado (activos, pendientes de aprobación, suspendidos, rechazados) que alimenta `GET /affiliates/admin/affiliates?status=…`.
- Una tabla de afiliados con el socio, su código, la tasa de comisión, las ganancias aprobadas y el estado.
- Acciones por fila para aprobar, suspender y rechazar, cada una un `PATCH` al afiliado.
- Una cifra de resumen de las comisiones aprobadas.

El material promocional y los pagos tienen rutas REST de administración, pero no tienen pantalla; solo se llega a ellos llamando directamente a la API.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`. “Administrar” significa `manage_woocommerce` más un nonce REST en las solicitudes autenticadas por cookie.

### Para afiliados {#affiliate-facing}

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| POST | `/affiliates/register` | Dar de alta como afiliado al usuario actual; acepta `payment_email` y `tax_info`. | – | Con sesión iniciada |
| GET | `/affiliates/dashboard` | Totales de la cuenta de afiliado del usuario actual. | – | Con sesión iniciada |
| GET | `/affiliates/commissions` | Las filas de comisión del usuario actual. | – | Con sesión iniciada |
| POST | `/affiliates/generate-link` | Crear una URL de referido; si no se indica `target_url`, se usa la página de inicio del sitio. | – | Con sesión iniciada |
| POST | `/affiliates/request-payout` | Solicitar un pago. `payment_method` es una etiqueta que se guarda en la solicitud y su valor predeterminado es `paypal`; el plugin no cobra ni envía ningún pago. | – | Con sesión iniciada |
| GET | `/affiliates/materials` | Listar el material promocional activo (hasta 100). | – | Abierta, con límite de solicitudes |

`request-payout` rechaza a un afiliado cuyo estado no sea `approved`, y rechaza la solicitud cuando el saldo está por debajo del mínimo.

### Administración {#administration}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/affiliates/admin/affiliates` | Listar los afiliados; lee un filtro `status`, que de forma predeterminada es `pending`. | – |
| PUT / PATCH / POST | `/affiliates/admin/affiliates/{id}` | Cambiar el estado de un afiliado. | `status` |
| GET | `/affiliates/admin/materials` | Listar el material promocional. | – |
| POST | `/affiliates/admin/materials` | Crear un registro de material. | – |
| PUT / PATCH / POST | `/affiliates/admin/materials/{id}` | Actualizar un registro de material. | – |
| DELETE | `/affiliates/admin/materials/{id}` | Borrar un registro de material. | – |
| GET | `/affiliates/admin/payouts` | Listar las solicitudes de pago. | – |
| PUT / PATCH / POST | `/affiliates/admin/payouts/{id}` | Cambiar el estado de un pago; acepta una `note`. | `status` |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `init` (prioridad 5) | Lee `ref` o `aff` de la cadena de consulta, registra una fila de clic y escribe una cookie `aiowc_aff` con el código y el identificador del clic durante `cookie_duration` días. |
| `woocommerce_order_status_completed` | Lee la cookie, comprueba que el afiliado esté aprobado, registra la conversión asociada al clic y crea la fila de comisión. |
| `cron_schedules` | Registra un intervalo semanal para la tarea de pagos. |

La comisión se calcula sobre el total del pedido. Si `exclude_coupon_orders` está activado y el pedido usó cualquier cupón, no se abona nada. Si `two_tier_enabled` está activado y el afiliado tiene un afiliado superior, a este se le abona la mitad del monto del primero. Pero ninguna ruta incluida asigna un afiliado superior, así que no hay forma de llegar a ese caso mediante la API.

### Shortcodes {#shortcodes}

| Shortcode | Muestra |
| --- | --- |
| `[aiowc_affiliate_dashboard]` | El panel propio del afiliado con sesión iniciada. |
| `[aiowc_affiliate_register]` | El formulario de alta de afiliados. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_affiliates` | Cuentas de afiliado: usuario, código, estado, correo de pago, datos fiscales y afiliado superior opcional. |
| `{prefix}aiowc_affiliate_commissions` | Filas de comisión por pedido, con nivel y estado. |
| `{prefix}aiowc_affiliate_clicks` | Clics de referido con IP, agente de usuario, sitio de origen y URL de llegada. |
| `{prefix}aiowc_affiliate_payouts` | Solicitudes de pago y su estado. |
| `{prefix}aiowc_affiliate_materials` | Registros de material promocional. |

## Tareas en segundo plano {#background-jobs}

Eventos de WP-Cron, que se programan al activar el módulo y se quitan al desactivarlo.

| Hook | Programación | Tarea |
| --- | --- | --- |
| `aiowc_affiliate_process_commissions` | Diaria | Aprueba las comisiones pendientes cuyo pedido está completado, en lotes de 500. No hace nada mientras `require_approval` está activado. |
| `aiowc_affiliate_payouts` | Semanal | Cuenta los pagos solicitados y dispara `aiowc_affiliate_payouts_pending_notice`. No mueve dinero ni cambia el estado de un pago. |
| `aiowc_affiliate_cleanup_clicks` | Diaria | Borra las filas de clics más antiguas que `click_retention_days`. |

## Límites de la autorización {#entitlement-limits}

`affiliates-advanced` es un permiso de todo o nada que se comprueba dos veces: una antes de que el módulo se pueda activar y otra dentro de `registerHooks()`. La licencia no fija cuotas por afiliado, por clic ni por comisión. Los únicos límites numéricos del módulo son sus propios ajustes y los tamaños de lote de arriba (500 comisiones por ejecución, 500 solicitudes de pago leídas, 100 materiales listados y 200 afiliados por cada llamada al listado de administración).

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad.
