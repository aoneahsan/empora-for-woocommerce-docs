---
id: bookings
title: "Reservas y alquileres"
description: "Productos reservables con disponibilidad calculada, recursos de personal, salas y equipos, zona horaria por reserva, una máquina de estados protegida y sincronización opcional con un calendario."
keywords:
  - woocommerce bookings
  - appointment booking
  - booking resources
  - availability rules
format: md
---
## Descripción general {#overview}

Reservas y alquileres agrega un **tipo de producto reservable**: algo que se vende como un bloque de tiempo y no como una unidad de stock. Una cita, una mesa, una habitación, un equipo para un fin de semana.

La disponibilidad se calcula; no se guarda como una lista. Las reglas definen cuándo se puede reservar un producto (de forma global, por producto o por recurso) y un generador de horarios convierte esas reglas en los horarios que el cliente ve de verdad, descontando lo que ya está ocupado. Después, un detector de conflictos vuelve a comprobar en el momento de la reserva, así que dos clientes que compiten por el último horario no se lo llevan los dos.

Los **recursos** son lo que consume una reserva: personal, salas, equipos, vehículos. Un recurso tiene una capacidad y puede modificar el precio, así que reservar con el estilista con más experiencia o la sala grande cuesta más.

Las reservas llevan una **zona horaria** y guardan el precio desglosado en base, recurso y por persona, así que lo que se cobró se puede explicar más adelante.

Está pensado para citas, reservas y alquileres.

El alquiler con depósitos, devoluciones y cargos por retraso corresponde a [Alquiler de productos](/modules/reference/rentals); este módulo vende la franja horaria.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `bookings` |
| Nivel | Premium |
| Clave de autorización | `bookings` |
| Pestaña de administración | `bookings` |
| Opción de activación | `aiowc_module_enabled_bookings` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |
| Tipo de producto | Producto reservable |

Al activar el módulo se crean las tablas de abajo y se programan cuatro tareas.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica el control de la autorización de forma centralizada. Registra el tipo de producto, la parte pública, las tareas, las clases de correo de WooCommerce, el proveedor de calendario y los disparadores de la automatización de correo.

## Ajustes {#settings}

Cuatro ajustes generales del módulo forman un solo grupo en la opción `aiowc_bkg_settings`. En la primera carga, el grupo se crea a partir de los valores predeterminados e importa los valores que una tienda hubiera escrito a mano en la opción antigua `aiowc_booking_settings`.

| Clave | Valor predeterminado | Qué hace |
| --- | --- | --- |
| `expire_pending_after_minutes` | `30` | Cuánto tiempo retiene su horario una reserva pendiente sin pagar antes de que la tarea de vencimiento lo libere, de 0 a 1440. `0` desactiva el vencimiento. |
| `send_expiry_notification` | `false` | Si se le envía un correo al cliente cuando vence su reserva pendiente. |
| `reminder_hours_before` | `[24, 2]` | Cuándo salen los correos de recordatorio, en horas antes de la reserva: hasta tres valores, cada uno de 1 a 168. |
| `log_retention_days` | `365` | Cuánto tiempo se conservan las filas del registro de transiciones, de 0 a 3650. `0` desactiva la limpieza del registro. |

Se editan en la pestaña **Ajustes** de la pantalla de administración o mediante `/bookings/settings`. Todo lo demás se configura por producto, por recurso y por regla de disponibilidad. Las claves de Google Calendar no forman parte del grupo; vea *Sincronización con el calendario*.

## La reserva {#the-booking}

| Campo | Significado |
| --- | --- |
| `start_datetime`, `end_datetime`, `all_day` | Cuándo es la reserva. |
| `timezone` | La zona en la que se hizo: se guarda por reserva, no se supone. |
| `duration_value`, `duration_unit` | Su duración, en minutos, horas, días o semanas. |
| `persons` | Para cuántas personas es. |
| `status` | `pending`, `confirmed`, `complete`, `cancelled`, `expired` o `no_show`. |
| `payment_status` | `unpaid`, `paid`, `refunded` o `partial`. |
| `base_price`, `resource_price`, `person_price`, `total_price` | El precio desglosado en sus partes. |
| `customer_*` | Correo, nombre y teléfono, que se guardan incluso en una reserva de invitado. |
| `notes`, `internal_notes` | Lo que dijo el cliente y lo que anotó el personal. **Se guardan por separado.** |
| `custom_fields` | Cualquier otro dato que recoja la tienda, en JSON. |
| `external_calendar_id`, `external_event_id`, `calendar_synced_at` | El evento de calendario vinculado. |
| `confirmed_at`, `cancelled_at`, `cancelled_by`, `cancellation_reason` | La auditoría de lo que pasó y de quién lo hizo. |

Guardar una zona horaria por reserva, en lugar de convertirla a una única zona de la tienda, es lo que permite que una reserva conserve su sentido después de un cambio de horario de verano.

## Recursos {#resources}

| Campo | Significado |
| --- | --- |
| `type` | `staff`, `room`, `equipment`, `vehicle` o `custom`. |
| `capacity` | Cuántas reservas atiende a la vez. |
| `price_modifier_type`, `price_modifier` | `none`, `fixed`, `percent` o `multiply`, y el monto. |
| `availability_override` | Reglas propias de este recurso, en JSON. |
| `display_order`, `is_active` | Cómo se presenta y si se ofrece. |

Una reserva se vincula con sus recursos mediante una tabla de unión, así que una reserva puede consumir más de uno.

## Reglas de disponibilidad {#availability-rules}

Una regla tiene un **alcance** (`global`, `product` o `resource`), así que una tienda define una sola vez su horario general de atención y lo reemplaza donde un producto o un miembro del personal sea distinto.

## Máquina de estados {#status-machine}

Los cambios de estado pasan por una máquina de estados en lugar de fijarse libremente, y cada transición se escribe en un registro que se puede leer en `/bookings/{id}/logs`. Si un cliente puede cancelar lo decide el filtro `aiowc_booking_cancellation_allowed`, así que una tienda puede definir su propio plazo de cancelación.

## Sincronización con el calendario {#calendar-sync}

El módulo define una interfaz de proveedor de calendario con dos implementaciones: un proveedor de **Google Calendar** y un **proveedor nulo** que no hace nada.

🔴 **El proveedor nulo es el que se ejecuta salvo que Google Calendar esté configurado.** Es un diseño deliberado: el módulo funciona sin un calendario externo y la tarea de sincronización no tiene nada que hacer. El `external_event_id` de una reserva queda vacío y `calendar_synced_at` nunca se completa.

La elección del proveedor y las credenciales de Google se leen de la opción antigua `aiowc_booking_settings`, no del grupo de ajustes, y ninguna pantalla los ofrece: el proveedor de Google tiene una URL de autorización y un controlador de callback, pero todavía nada en el plugin llama a ninguno de los dos, así que una tienda no puede conectar un calendario desde la administración.

## Pantalla de administración {#admin-screen}

La pestaña **Reservas** lista las reservas y las confirma, cancela, completa, cambia de fecha o marca como no presentadas, una por una o en bloque; gestiona los recursos y las reglas de disponibilidad; muestra estadísticas; exporta reservas y muestra el registro de transiciones de una reserva. Su pestaña **Ajustes** edita los cuatro ajustes de arriba. Su pestaña **Alquileres** ya no gestiona alquileres: indica que el stock de alquiler, los depósitos, las devoluciones y los recargos por demora corresponden a [Alquiler de productos](/modules/reference/rentals) y enlaza allí. Un servicio de **diagnóstico** respalda una comprobación de la propia configuración del módulo.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

### Rutas de administración: `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET / POST | `/bookings` | Listar y crear reservas. |
| GET / PATCH / DELETE | `/bookings/{id}` | Gestionar una reserva. |
| POST | `/bookings/{id}/confirm` | Confirmarla. |
| POST | `/bookings/{id}/cancel` | Cancelarla. |
| POST | `/bookings/{id}/complete` | Marcarla como completada. |
| POST | `/bookings/{id}/no-show` | Marcar que el cliente no se presentó. |
| POST | `/bookings/{id}/reschedule` | Cambiarla de fecha. |
| GET | `/bookings/{id}/logs` | Su historial de transiciones. |
| GET | `/bookings/diagnostics` | El detalle de estado del propio módulo. |
| POST | `/bookings/bulk/confirm` / `/bulk/cancel` | Actuar sobre varias a la vez. |
| GET | `/bookings/export` | Exportar reservas. |
| GET / POST / PUT / PATCH | `/bookings/settings` | Leer el grupo de ajustes; escribir solo las claves enviadas. |
| GET | `/bookings/statistics` | Conteos y totales. |
| GET / POST | `/bookings/resources` | Listar y crear recursos. |
| GET / PATCH / DELETE | `/bookings/resources/{id}` | Gestionar un recurso. |
| POST | `/bookings/resources/reorder` | Cambiar su orden de visualización. |
| GET / POST | `/bookings/rules` | Listar y crear reglas de disponibilidad. |
| GET / PATCH / DELETE | `/bookings/rules/{id}` | Gestionar una regla. |

### Rutas para clientes {#customer-routes}

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/public/bookings/slots` | Horarios disponibles de un producto en un rango de fechas. | Pública, con límite de solicitudes | `productId`, `startDate`, `endDate` |
| GET | `/public/bookings/resources` | Los recursos que ofrece un producto. | Pública, con límite de solicitudes | `productId` |
| POST | `/public/bookings/price` | Calcular el precio de una reserva propuesta. | Pública, con límite de solicitudes | – |
| GET | `/public/bookings/my-bookings` | Las reservas de quien llama. | Comprobación del cliente | – |
| GET | `/public/bookings/{id}` | Una de las reservas de quien llama. | Comprobación del cliente | `id` |
| POST | `/public/bookings/{id}/cancel` | Cancelar su propia reserva. | Comprobación del cliente | `id` |
| POST | `/public/bookings/{id}/reschedule` | Cambiar de fecha su propia reserva. | Comprobación del cliente | `id`, `startDatetime`, `endDatetime` |

Las tres rutas para clientes que indican el identificador de una reserva ejecutan una **comprobación de permisos del cliente**, así que un cliente no puede leer ni cambiar una reserva ajena adivinando un identificador.

## Integración con WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Tipo de producto | `product_type_selector`, `product_type_options`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_process_product_meta` |
| Página del producto | `woocommerce_before_add_to_cart_button`, `woocommerce_product_single_add_to_cart_text`, `woocommerce_quantity_input_args` / `_classes` |
| Carrito | `woocommerce_add_to_cart_validation`, `_add_cart_item_data`, `_cart_id`, `_get_item_data`, `_before_calculate_totals`, `_check_cart_items` |
| Pago | `woocommerce_checkout_process`, `woocommerce_checkout_create_order_line_item` |
| Estado del pedido | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_failed`, `_refunded` |
| Cuenta | `woocommerce_account_menu_items`, `woocommerce_account_bookings_endpoint` |
| Correos | `woocommerce_email_classes`: el módulo incluye los correos de confirmación, cancelación y recordatorio como clases de correo reales de WooCommerce, así que se pueden editar en los propios ajustes de correo de WooCommerce |
| Visualización del pedido | `woocommerce_order_item_meta_end` |

**Shortcodes**: `[aiowc_booking_calendar]`, `[aiowc_booking_search]` y `[aiowc_my_bookings]`.

`woocommerce_cart_id` merece atención: hace que cada reserva sea una línea distinta del carrito, así que dos horarios diferentes del mismo producto no se juntan en una sola línea con cantidad 2.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_bookings` | Las reservas, tal como se describen arriba. |
| `{prefix}aiowc_booking_resources` | Los recursos: tipo, capacidad, modificador de precio y reglas propias de disponibilidad. |
| `{prefix}aiowc_booking_resource_assignments` | Qué recursos consume una reserva. |
| `{prefix}aiowc_booking_availability_rules` | Cuándo se pueden hacer reservas, con alcance global, por producto o por recurso. |
| `{prefix}aiowc_booking_logs` | Cada transición de estado, con quién la hizo y por qué. |
| `{prefix}aiowc_rental_inventory` | Stock de alquiler que guarda este módulo. |
| `{prefix}aiowc_rental_reservations` | Reservas de alquiler que guarda este módulo. |

Las dos últimas son heredadas. **[Alquiler de productos](/modules/reference/rentals) es el dueño de los alquileres**: este módulo ya no las lee ni las escribe, y Alquiler de productos copia una sola vez sus reservas a sus propias tablas (vea esa página). Las tablas se conservan; nunca se modifican ni se eliminan.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_booking_expiry` | cada 15 minutos | Marca como vencidas las reservas pendientes que nunca se pagaron. |
| `aiowc_booking_reminder` | cada hora | Envía recordatorios de las próximas reservas. |
| `aiowc_booking_calendar_sync` | cada hora | Envía las reservas al calendario externo, si está configurado. |
| `aiowc_booking_cleanup` | diaria | Depura las filas antiguas del registro. |

La tarea de vencimiento de cada 15 minutos es la que libera un horario retenido por un pago abandonado, y por eso se ejecuta mucho más seguido que las demás.

## Hooks de acción para integradores {#action-hooks-for-integrators}

Ciclo de vida: `aiowc_booking_created`, `_confirmed`, `_cancelled`, `_completed`, `_rescheduled`, `_no_show`, `_expired`, `_reminder_sent`.

Filtros: `aiowc_booking_cancellation_allowed`, `aiowc_booking_max_cart_age`, `aiowc_customer_booking_actions`, y tres para los datos, el contenido y los encabezados del correo de recordatorio.

También `aiowc_booking_cleanup_complete`, `aiowc_booking_calendar_sync_complete` y `aiowc_email_automation_trigger`.

## Límites de la autorización {#entitlement-limits}

`bookings` es un permiso de todo o nada, sin tope en reservas, recursos o reglas.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. El servicio de diagnóstico da más detalle.

## Limitaciones conocidas {#known-gaps}

- **La sincronización con el calendario no hace nada hasta que se configura Google Calendar**: el proveedor nulo es el predeterminado, y la tarea de sincronización se ejecuta cada hora de todos modos, sin nada que hacer.
- Un plazo de cancelación predeterminado no es un ajuste; se expresa por regla, por producto o mediante `aiowc_booking_cancellation_allowed`.
- Las reservas guardan el nombre, el correo y el teléfono del cliente directamente en la fila de la reserva, también en las reservas de invitados. Son datos personales del cliente fuera de las tablas de pedidos de WooCommerce y deben tenerse en cuenta en una política de retención.
