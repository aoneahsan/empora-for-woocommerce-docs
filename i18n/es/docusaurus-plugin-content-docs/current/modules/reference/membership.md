---
id: membership
title: "Membresías y control de acceso"
description: "Dé a un usuario de WordPress un nivel de membresía por un período fijo y reserve a los miembros de ese nivel las entradas, los extractos y los productos de WooCommerce que se pueden comprar."
keywords:
  - woocommerce membership
  - content restriction
  - membership tiers
  - member access
format: md
---
## Objetivo {#goal}

Restringir contenido y productos a los miembros de un nivel. Una membresía vincula a un usuario de WordPress con un
nivel durante un período; después, el módulo filtra el contenido de las entradas, los extractos y la posibilidad de
comprar productos de WooCommerce según esa membresía. Está pensado para tiendas que venden acceso por niveles: un
área de miembros, productos exclusivos para miembros o contenido que se libera según un calendario.

Para limitar cuántas veces se puede descargar un archivo comprado, y no quién puede leer una página, use [Descargas digitales](/modules/reference/digital-downloads).

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `membership` |
| Pestaña de administración | `membership` |
| Clave del módulo | `membership` |
| Prefijo de los ajustes | `aiowc_mb_` |

Como todos los módulos, registra sus hooks solo cuando `aiowc_module_enabled_membership` es verdadero **y** la
licencia permite la autorización `membership`.

## Qué hace el código {#what-the-code-does}

- Registros de membresía con un ciclo de vida: crear, activar, pausar, reanudar, cancelar, renovar y cambiar de nivel.
- Niveles guardados en su propia tabla, con un endpoint público que los lista y un conjunto CRUD de administración.
- Reglas de acceso guardadas por tipo de contenido e ID de contenido, que se resuelven según la membresía activa del
  usuario.
- Filtrado del contenido en `the_content` y `the_excerpt` con prioridad 99, con una vista previa opcional de los
  primeros N caracteres antes del mensaje de restricción.
- Bloqueo de productos mediante `woocommerce_is_purchasable`, con el texto y el enlace de agregar al carrito del
  listado filtrados, para que un producto restringido se lea como exclusivo para miembros en lugar de parecer
  comprable.
- Un aviso de exclusivo para miembros en el resumen de la página del producto.
- Correos de recordatorio de renovación y de vencimiento, que envían dos tareas programadas.
- Contenido por goteo, controlado por un ajuste.

### Lo que no está conectado {#what-is-not-wired}

`MembershipService::processOrder()` existe y acepta un ID de pedido, pero nada lo llama: el módulo no se engancha a
ninguna acción de pedidos ni de pagos de WooCommerce. En esta versión, una membresía se crea con el endpoint REST de
administración, no automáticamente a partir de una compra. `createMembership()`, `renewMembership()` y
`changeTier()` aceptan un ID de pedido, así que el registro puede hacer referencia a un pedido, pero el vínculo lo
tiene que crear quien llama.

## Ajustes {#settings}

Se leen con el asistente compartido `ModuleSettings` y el prefijo `aiowc_mb_`. Los valores predeterminados salen de
`MembershipModule::defaults()`.

| Ajuste | Valor predeterminado | Significado |
| --- | --- | --- |
| `restrict_message` | “Este contenido es solo para miembros…” | Se muestra en lugar del contenido restringido de una entrada |
| `restrict_product_message` | “Este producto está disponible solo para miembros.” | Se muestra en un producto restringido |
| `renewal_reminder_days` | `7` | Días antes del vencimiento en que se envía el correo de recordatorio |
| `send_renewal_emails` | `true` | Si se envían los recordatorios de renovación |
| `send_expiry_emails` | `true` | Si se envían los avisos de vencimiento |
| `grace_period_days` | `3` | Días que una membresía vencida conserva el acceso antes de expirar |
| `allow_content_preview` | `true` | Si el contenido restringido muestra un fragmento antes del mensaje |
| `preview_length` | `200` | Caracteres de vista previa cuando las vistas previas están permitidas |
| `drip_content_enabled` | `true` | Si se aplica la liberación programada del contenido |
| `default_tier_id` | `0` | El nivel que se asigna cuando no se indica ninguno; `0` significa ninguno |

## Pantalla de administración {#admin-screen}

Pestaña de administración `membership`. Tiene tres pestañas, y la activa queda guardada en el hash de la URL, bajo
`mbTab`:

- **Miembros**: la lista de membresías y sus acciones de ciclo de vida.
- **Niveles**: alta, consulta, edición y borrado de niveles.
- **Ajustes**: las opciones de arriba.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/DatabaseSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_memberships` | Una fila por membresía de usuario, con su estado y su período |
| `{prefix}aiowc_membership_tiers` | Definiciones de los niveles |
| `{prefix}aiowc_member_access` | Reglas de acceso que asocian contenido con niveles |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido. Cuando varios métodos comparten un
callback, aparecen juntos.

### Membresías {#memberships}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/memberships` | Listar las membresías, con filtro por estado y usuario, paginadas | — |
| POST | `/memberships` | Crear una membresía | `user_id`, `tier_id` |
| GET | `/memberships/{id}` | Leer una membresía | — |
| PUT / PATCH / POST | `/memberships/{id}` | Actualizar una membresía | — |
| DELETE | `/memberships/{id}` | Borrar una membresía | — |
| POST | `/memberships/{id}/{action}` | Acción del ciclo de vida; `action` es `activate`, `pause`, `resume` o `cancel` | — |
| GET | `/memberships/overview` | Cifras agregadas para el resumen de la administración | — |

Permiso: administrar.

### Niveles y reglas de acceso {#tiers-and-access-rules}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/memberships/admin/tiers` | Listar todos los niveles | — |
| POST | `/memberships/admin/tiers` | Crear un nivel | — |
| GET | `/memberships/admin/tiers/{id}` | Leer un nivel | — |
| PUT / PATCH / POST | `/memberships/admin/tiers/{id}` | Actualizar un nivel | — |
| DELETE | `/memberships/admin/tiers/{id}` | Borrar un nivel | — |
| GET | `/memberships/access-rules` | Listar las reglas de acceso, con filtro por tipo de contenido, ID de contenido y nivel | — |
| POST | `/memberships/access-rules` | Crear una regla de acceso | — |
| PUT / PATCH / POST | `/memberships/access-rules/{id}` | Actualizar una regla de acceso | — |
| DELETE | `/memberships/access-rules/{id}` | Borrar una regla de acceso | — |
| POST | `/memberships/access-rules/bulk` | Actualizar varias reglas de acceso en una sola llamada | — |

Permiso: administrar.

### Ajustes {#settings-1}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/memberships/settings` | Leer los ajustes | — |
| PUT / PATCH / POST | `/memberships/settings` | Actualizar los ajustes | — |

Permiso: administrar.

### Para clientes {#customer-facing}

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/memberships/tiers` | Listar los niveles que se pueden comprar o a los que se puede unir | — | Lectura pública con límite de solicitudes |
| GET | `/memberships/my` | Las membresías del usuario con sesión iniciada | — | Con sesión iniciada |
| POST | `/memberships/access-check` | Consultar si el usuario con sesión iniciada puede ver un contenido concreto | `content_type`, `content_id` | Con sesión iniciada |

## Integración con WooCommerce y WordPress {#woocommerce-and-wordpress-integration}

### Filtros {#filters}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `the_content` | 99 | Reemplaza el contenido restringido por el mensaje de restricción, si corresponde después de una vista previa |
| `the_excerpt` | 99 | El mismo tratamiento para los extractos |
| `woocommerce_is_purchasable` | 10 | Hace que un producto restringido no se pueda comprar |
| `woocommerce_product_add_to_cart_text` | 10 | Reemplaza el texto del botón en un producto restringido |
| `woocommerce_loop_add_to_cart_link` | 10 | Reemplaza el enlace de agregar al carrito del listado en un producto restringido |

### Acciones {#actions}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 6 | Imprime el aviso de exclusivo para miembros encima del precio |
| `wp_enqueue_scripts` | predeterminada | Carga los recursos del módulo para la parte pública |

### Shortcodes {#shortcodes}

| Shortcode | Propósito |
| --- | --- |
| `[aiowc_restricted_content]` | Envuelve contenido que solo ven los miembros de un nivel |
| `[aiowc_member_content]` | Envuelve contenido visible para los miembros |
| `[aiowc_membership_info]` | Imprime los datos de la membresía del usuario actual |

No se registra ningún bloque.

## Tareas en segundo plano {#background-jobs}

Las dos usan el programador cron de WordPress.

| Hook | Programación | Propósito |
| --- | --- | --- |
| `aiowc_membership_expire` | Cada hora | Da por vencidas las membresías que pasaron su fecha de fin y su período de gracia |
| `aiowc_membership_renewal_reminders` | Diaria | Envía los recordatorios de renovación `renewal_reminder_days` días antes del vencimiento |

## Límites de la autorización {#entitlement-limits}

La autorización `membership` controla el módulo completo; el código del módulo no pone ningún tope a la cantidad de
niveles, membresías o reglas de acceso.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
