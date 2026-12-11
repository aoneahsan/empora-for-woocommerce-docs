---
id: returns-advanced
title: "Devoluciones y reembolsos (avanzado)"
description: "Dé a los clientes un formulario de devolución en Mi cuenta y a la tienda una cola de trabajo: aprobar o rechazar, registrar el envío, escribirle al cliente y reembolsar."
keywords:
  - woocommerce returns
  - rma
  - refund workflow
  - return requests
format: md
---
## Objetivo {#goal}

Dar a los clientes un formulario de solicitud de devolución en Mi cuenta y darle a la tienda una cola de trabajo:
aprobar o rechazar una solicitud, registrar el envío de la devolución, intercambiar mensajes con el cliente y emitir
el reembolso mediante WooCommerce. Las solicitudes llevan un número y se siguen con su propio estado.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `returns-advanced` |
| Pestaña de administración | `rma` |
| Clave del módulo | `returns-advanced` |
| Prefijo de los ajustes | `aiowc_rma_` |

Los hooks se registran solo cuando `aiowc_module_enabled_returns-advanced` es verdadero y la licencia permite la
autorización `returns-advanced`.

## El ciclo de vida de una solicitud {#the-request-lifecycle}

Un cliente abre una solicitud sobre uno de sus pedidos y elige un motivo y los artículos que incluye. Los estados
que usa `Service/RMAService.php` son `pending`, `approved`, `rejected`, `shipped` y `received`, más el estado final
de reembolsado.

- Una solicitud se rechaza si el pedido tiene más de `return_window_days` días de antigüedad.
- Con `require_approval` activado, la solicitud empieza en `pending` y la tienda la aprueba o la rechaza. La
  aprobación abre un plazo de `ship_back_window_days` para que el cliente devuelva la mercancía.
- Los datos de seguimiento que se registran en la solicitud la pasan a `shipped` y luego a `received`.
- El reembolso se crea con la propia función `wc_create_refund()` de WooCommerce. Con `auto_refund` activado se emite
  de forma automática; si no, lo inicia la tienda.
- `restocking_fee_default` se aplica cuando se crea la solicitud.

Cada solicitud recibe un número con la forma `RMA-<date>-<random>`.

## Lo que no está conectado {#what-is-not-wired}

Dos servicios existen en el módulo, pero nada dentro de él los llama, así que su comportamiento no está disponible
en esta versión:

| Servicio | Comportamiento previsto | Estado |
| --- | --- | --- |
| `Service/LabelService.php` | Escribe una etiqueta de devolución imprimible en HTML en el directorio de subidas | Nada lo llama, y ninguna ruta REST lo expone |
| `Service/ExchangeService.php` | Resuelve una devolución como un cambio en lugar de un reembolso | Nada lo llama |

Cuatro ajustes están declarados pero nunca se leen: `allow_exchange` y `allow_store_credit` (las resoluciones que
describen no están implementadas), `notify_admin_email` y `rma_number_prefix`; el generador de números RMA tiene el
prefijo `RMA` fijo en el código en lugar de leer el ajuste.

## Ajustes {#settings}

Se leen con `ModuleSettings` y el prefijo `aiowc_rma_`; los valores predeterminados están en
`ReturnsAdvancedModule::DEFAULTS`.

| Ajuste | Valor predeterminado | Significado | Se usa |
| --- | --- | --- | --- |
| `return_window_days` | `30` | Días después de un pedido durante los que se puede pedir una devolución | Sí |
| `ship_back_window_days` | `14` | Días después de la aprobación para devolver la mercancía | Sí |
| `require_approval` | `true` | Si una solicitud espera a la tienda antes de seguir | Sí |
| `auto_refund` | `false` | Si el reembolso se emite sin un paso manual | Sí |
| `restocking_fee_default` | `0.0` | Cargo que se aplica al crear una solicitud | Sí |
| `allow_exchange` | `true` | Pensado para ofrecer un cambio como resolución | **No** |
| `allow_store_credit` | `true` | Pensado para ofrecer saldo de tienda como resolución | **No** |
| `notify_admin_email` | vacío | Destinatario previsto de los avisos para la tienda | **No** |
| `rma_number_prefix` | `RMA` | Prefijo previsto del número RMA | **No**: el prefijo está fijo en el código |

## Pantallas de administración {#admin-screens}

Hay dos.

- **La pestaña de administración `rma` del plugin**. Lista
  las solicitudes por estado, abre una para leer su conversación y responderla, aprueba, rechaza, registra el
  seguimiento y emite el reembolso, gestiona los motivos de devolución e incluye el formulario de ajustes.
- **Una página aparte en el menú de administración de WordPress**, registrada por `Frontend/AdminHandler.php` en
  `admin_menu`, con su propio formulario que envía a `admin_post_aiowc_rma_action`.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/ReturnsSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_returns_adv_requests` | La solicitud: pedido, cliente, número RMA, motivo, resolución, estado |
| `{prefix}aiowc_returns_adv_items` | Las líneas del pedido que se devuelven |
| `{prefix}aiowc_returns_adv_messages` | La conversación entre el cliente y la tienda |
| `{prefix}aiowc_returns_adv_reasons` | Motivos de devolución configurables |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido.

### Rutas para clientes {#customer}

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| POST | `/rma/create` | Abrir una solicitud; también acepta `reason_id`, `resolution`, `customer_note` | `order_id`, `items` | Con sesión iniciada |
| GET | `/rma/my` | Las solicitudes propias del cliente | — | Con sesión iniciada |
| GET | `/rma/{id}` | Leer una solicitud | `id` | Titular o gestor de la tienda |
| POST | `/rma/{id}/message` | Publicar un mensaje en la conversación | `id`, `message` | Titular o gestor de la tienda |
| GET | `/rma/reasons` | Listar los motivos de devolución activos | — | Lectura pública con límite de solicitudes |

### Rutas de la tienda {#shop}

Permiso: administrar.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/rma/admin/requests` | Listar las solicitudes, con filtro por `status`, paginadas | — |
| POST | `/rma/{id}/approve` | Aprobar una solicitud, con una `note` opcional | `id` |
| POST | `/rma/{id}/reject` | Rechazar una solicitud, con una `note` opcional | `id` |
| POST | `/rma/{id}/tracking` | Registrar el envío de la devolución | `id`, `carrier`, `number` |
| POST | `/rma/{id}/refund` | Emitir el reembolso de WooCommerce | `id` |
| POST | `/rma/reasons` | Crear un motivo; también acepta `slug`, `requires_evidence`, `sort_order`, `is_active` | `label` |
| PATCH | `/rma/reasons/{id}` | Actualizar un motivo | `id` |
| DELETE | `/rma/reasons/{id}` | Borrar un motivo | `id` |
| GET | `/rma/settings` | Leer los ajustes | — |
| PUT / PATCH / POST | `/rma/settings` | Actualizar los ajustes | — |

## Integración con WooCommerce y WordPress {#woocommerce-and-wordpress-integration}

### Mi cuenta {#my-account}

| Hook | Efecto |
| --- | --- |
| `init` | Registra el endpoint de cuenta `aiowc-returns` |
| `query_vars` | Registra la variable de consulta del endpoint |
| `woocommerce_account_menu_items` | Agrega el elemento de menú Devoluciones |
| `woocommerce_account_aiowc-returns_endpoint` | Muestra la pestaña de devoluciones, que respeta `return_window_days` al listar los pedidos que se pueden devolver |

### Administración {#admin}

| Hook | Efecto |
| --- | --- |
| `admin_menu` | Registra la página independiente de administración de WordPress |
| `admin_post_aiowc_rma_action` | Procesa el envío del formulario de esa página |

### Shortcode {#shortcode}

| Shortcode | Propósito |
| --- | --- |
| `[aiowc_returns]` | Muestra la interfaz de devoluciones fuera de Mi cuenta |

No se registra ningún bloque. Los reembolsos pasan por la propia función `wc_create_refund()` de WooCommerce, así que
los procesa la pasarela que haya usado el pedido; el plugin no incluye ningún proveedor de pagos propio.

## Tareas en segundo plano {#background-jobs}

Las dos se ejecutan a diario con el programador cron de WordPress.

| Hook | Propósito |
| --- | --- |
| `aiowc_rma_expire` | Cierra las solicitudes cuyo plazo para devolver la mercancía ya venció |
| `aiowc_rma_reminders` | Envía recordatorios sobre las solicitudes que siguen pendientes y sobre las aprobadas que todavía no se enviaron, con sus propios umbrales de días |

## Límites de la autorización {#entitlement-limits}

La autorización `returns-advanced` controla el módulo completo. Los plazos para pedir la devolución y para enviar la
mercancía son ajustes de la tienda, no límites de la licencia, y no hay ningún tope implementado en las solicitudes.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
