---
id: referral-program
title: "Programa de referidos"
description: "Dé a cada cliente un código de referido, atribúyale los registros y pedidos que trae, anote la recompensa que gana con cada uno y ordene a los clientes en una clasificación."
keywords:
  - woocommerce referral program
  - referral codes
  - customer rewards
  - referral leaderboard
format: md
---
## Objetivo {#goal}

Dar a cada cliente un código de referido, atribuir las altas y los pedidos a quien hizo la recomendación y
registrar una recompensa para el referidor. Está pensado para tiendas que quieren que sus clientes atraigan a otros clientes, con
una tabla de clasificación y niveles opcionales.

Para pagar a socios que promocionan la tienda, y no recompensar a clientes que traen amigos, use [Afiliados](/modules/reference/affiliates-advanced). Lleva un saldo de comisiones y las solicitudes de pago de cada socio.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `referral-program` |
| Pestaña de administración | `referrals` |
| Clave del módulo | `referral-program` |
| Prefijo de los ajustes | `aiowc_ref_` |

Los hooks se registran solo cuando `aiowc_module_enabled_referral-program` es verdadero y la licencia permite la
autorización `referral-program`.

## Cómo funciona la atribución {#how-attribution-works}

1. Un visitante llega con `?ref=CODE`. En `init`, con prioridad 5, se registra el clic y el código se guarda en la
   cookie `aiowc_ref` durante `cookie_duration` días.
2. En `user_register`, se registra un alta a nombre del código de la cookie. La autorreferencia se rechaza salvo que
   `allow_self_referral` esté activado.
3. En `woocommerce_checkout_order_processed`, el código se resuelve a un referidor y se crea una fila de referido
   para el pedido. Si ya existe un referido pendiente para el mismo pedido y el mismo referidor, no se duplica.
4. En `woocommerce_order_status_completed`, el referido queda listo para recibir una recompensa.
5. La tarea diaria de recompensas emite las recompensas de los referidos que cumplen los requisitos, sujeta a
   `min_order_total` y `require_approval`.

## Recompensas: cómo se entrega un pago {#rewards--how-a-payout-is-delivered}

`Service/RewardService.php` escribe una fila de recompensa, intenta entregarla y pasa la recompensa a `issued` y el
referido a `paid` **solo cuando un callback confirma que la recompensa llegó de verdad**. Cada tipo de recompensa
dispara una acción para los callbacks de terceros y luego lee un filtro que indica si la entrega se completó:

| `reward_type` | Acción que se dispara | Filtro de entrega | Quién responde |
| --- | --- | --- | --- |
| `store_credit` | `aiowc_award_store_credit` | `aiowc_referral_store_credit_delivered` | El módulo **Monedero**, si está activado |
| `coupon` | `aiowc_create_coupon_for_user` | `aiowc_referral_coupon_delivered` | El propio módulo Programa de referidos |
| `cash` | No se dispara ninguna acción | — | Nadie; vea más abajo |

Una recompensa `store_credit` se acredita en el monedero del cliente, así que necesita el módulo Monedero activado.
Con Monedero desactivado, nadie responde al filtro, la entrega no se confirma y la recompensa se queda en `pending`
en lugar de marcarse como pagada. Un sitio puede aportar su propio callback para cualquiera de los dos filtros.

`cash` falta a propósito: no hay ningún pago automático, así que la recompensa se queda en `pending` y el referido no
cambia de estado hasta que una persona registra el pago.

`redeemReward()` solo pasa una fila de recompensa de `issued` a `redeemed`.

## Ajustes {#settings}

Se leen con `ModuleSettings` y el prefijo `aiowc_ref_`; los valores predeterminados están en
`ReferralProgramModule::DEFAULTS`. Se consultan los diez.

| Ajuste | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_referrals` | `true` | Interruptor general |
| `commission_type` | `percentage` | Cómo se interpreta `commission_rate` |
| `commission_rate` | `10.0` | Valor de la recompensa, como porcentaje o como monto fijo |
| `reward_type` | `store_credit` | Uno de `store_credit`, `coupon` o `cash` |
| `min_order_total` | `0.0` | Valor que debe alcanzar el pedido de un referido para ganar una recompensa |
| `cookie_duration` | `30` | Días que dura la cookie `aiowc_ref` |
| `require_approval` | `false` | Si un referido debe aprobarse antes de que se emita una recompensa |
| `allow_self_referral` | `false` | Si un usuario puede canjear su propio código |
| `enable_tiers` | `true` | Si se aplica el sistema de niveles |
| `show_leaderboard` | `true` | Si se ofrece la tabla de clasificación pública |

## Pantalla de administración {#admin-screen}

Pestaña de administración `referrals`. Lista los referidos
por estado, muestra las estadísticas del programa e incluye el formulario de ajustes.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/ReferralsSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_referral_codes` | Un código por cada usuario participante |
| `{prefix}aiowc_referrals` | Altas y pedidos atribuidos, con su estado |
| `{prefix}aiowc_referral_rewards` | Filas de recompensa, con un `reward_type` que de forma predeterminada es `store_credit` y un estado `issued` o `redeemed` |
| `{prefix}aiowc_referral_tiers` | Definiciones de los niveles; el nivel actual de un usuario se guarda en el metadato de usuario `_aiowc_referral_tier_id` |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido.

### Rutas para participantes {#participant}

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/referrals/my-code` | El código de referido del usuario con sesión iniciada | — | Con sesión iniciada |
| GET | `/referrals/stats` | Las cifras propias del usuario con sesión iniciada | — | Con sesión iniciada |
| GET | `/referrals/rewards` | Las recompensas del usuario con sesión iniciada | — | Con sesión iniciada |
| POST | `/referrals/redeem` | Canjear una recompensa | `reward_id` | Con sesión iniciada |

### Rutas públicas {#public}

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/referrals/leaderboard` | Los principales referidores, hasta `limit` | — | Lectura pública con límite de solicitudes |
| POST | `/referrals/track-click` | Registrar un clic en un código | `code` | Comprobación de escritura pública |

### Rutas de la tienda {#shop}

Permiso: administrar.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/referrals/admin/referrals` | Listar los referidos, con filtro por `status`, paginados | — |
| GET | `/referrals/admin/stats` | Estadísticas del programa | — |
| GET | `/referrals/settings` | Leer los ajustes | — |
| PUT / PATCH / POST | `/referrals/settings` | Actualizar los ajustes | — |

## Integración con WooCommerce y WordPress {#woocommerce-and-wordpress-integration}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `init` | 5 | Lee `?ref=` de la solicitud, registra el clic y crea la cookie `aiowc_ref` |
| `user_register` | 10 | Atribuye un alta al código de la cookie |
| `woocommerce_checkout_order_processed` | 10 | Crea la fila de referido del pedido |
| `woocommerce_order_status_completed` | 10 | Deja el referido listo para recibir una recompensa |

### Shortcode {#shortcode}

| Shortcode | Propósito |
| --- | --- |
| `[aiowc_referral_dashboard]` | El código, las estadísticas y las recompensas del propio participante |

No se registra ningún bloque.

### Acciones emitidas {#emitted-actions}

| Acción | Se dispara cuando |
| --- | --- |
| `aiowc_award_store_credit` | Se emite una recompensa `store_credit`; la procesa el módulo Monedero, si está activado |
| `aiowc_create_coupon_for_user` | Se emite una recompensa `coupon`; la procesa el propio módulo Programa de referidos |
| `aiowc_track_event` con `referral_reward_issued` | Se escribe una fila de recompensa |
| `aiowc_track_event` con `referral_reward_redeemed` | Se canjea una recompensa |

## Tareas en segundo plano {#background-jobs}

Las tres se ejecutan a diario con el programador cron de WordPress.

| Hook | Propósito |
| --- | --- |
| `aiowc_referral_process_rewards` | Emite las recompensas de los referidos que cumplen los requisitos |
| `aiowc_referral_tier_updates` | Recalcula el nivel de cada participante y escribe `_aiowc_referral_tier_id` |
| `aiowc_referral_cleanup` | Depura los datos de referidos que superan el período de conservación |

## Límites de la autorización {#entitlement-limits}

La autorización `referral-program` controla el módulo completo. `min_order_total` y `commission_rate`
son ajustes del programa, no límites de la licencia, y no hay ningún tope implementado en códigos, referidos o
recompensas.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
