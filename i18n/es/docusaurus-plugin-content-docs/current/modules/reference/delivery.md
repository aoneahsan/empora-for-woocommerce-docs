---
id: delivery
title: "Fecha y franjas horarias de entrega"
description: "Permita que los clientes elijan una fecha y una franja horaria de entrega en la página de pago, con plantillas semanales de franjas, cupo y cargo por franja, fechas bloqueadas y recordatorios."
keywords:
  - woocommerce delivery date
  - delivery time slots
  - checkout delivery picker
  - delivery scheduling
format: md
---
## Descripción general {#overview}

El módulo Fecha y franjas horarias de entrega permite que el cliente elija cuándo llega su pedido. En la página de pago elige una fecha y, si hay franjas configuradas, una franja horaria; la elección se valida, se cobra si la franja tiene un cargo y se guarda en el pedido, de modo que aparece en la pantalla del pedido, en la cuenta del cliente y en los correos del pedido.

Las franjas son plantillas semanales, no filas con fecha: una franja dice “martes, de 09:00 a 11:00, diez pedidos como máximo, dos libras”. Una fecha se ofrece cuando su día de la semana tiene franjas, está lo bastante lejos para cumplir la antelación mínima, cae dentro del período de reserva y no está bloqueada.

Está pensado para tiendas que hacen sus propias entregas y necesitan controlar cuándo.

Fecha de entrega registra cuándo debe llegar un pedido, no dónde está el paquete. Para poner un transportista y un número de seguimiento en los correos del pedido y en la cuenta del cliente, agregue [Seguimiento de envíos](/modules/reference/shipment-tracking).

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `delivery` |
| Nivel | Premium |
| Clave de autorización | `delivery` |
| Pestaña de administración | `delivery` |
| Opción de activación | `aiowc_module_enabled_delivery` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programan las tareas de limpieza, de recordatorios y de generación de franjas.

`registerHooks()` no hace ninguna comprobación de licencia propia ni lee ningún ajuste de activación: registra sin condiciones las rutas REST, los controladores de la página de pago y del pedido, y los listeners de las tareas. La autorización se aplica de forma centralizada (el registro de módulos solo llama a `registerHooks()` en los módulos activados y autorizados), así que el módulo queda bien restringido, pero no hay un segundo interruptor, por ajuste, para desactivar el campo de la página de pago dejando el módulo activado.

## Ajustes {#settings}

Se guardan juntos en la fila de opciones `aiowc_del_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_date_picker` | `true` | Si se muestra el campo de fecha en la página de pago. |
| `enable_time_slots` | `true` | Si se ofrece una franja horaria junto con la fecha. |
| `lead_days` | `1` | Con cuántos días de antelación está la primera fecha que se puede elegir. |
| `max_days_ahead` | `30` | Con cuánta antelación máxima puede reservar el cliente. |
| `delivery_days` | `[1,2,3,4,5]` | Días de la semana en que hay entregas, guardados como una cadena JSON. El lunes es 1. |
| `slot_duration_minutes` | `120` | Duración de una franja generada. |
| `max_orders_per_slot` | `10` | Cupo de una franja generada. |
| `cleanup_days` | `90` | Cuánto tiempo se conservan los registros de entrega. |
| `reminder_hours_before` | `24` | Con cuánta antelación a la entrega se envía el recordatorio. |
| `enable_reminders` | `true` | Si se envían recordatorios. |

`delivery_days` se guarda como la cadena JSON literal `[1,2,3,4,5]`, no como un arreglo, y el código que la lee la decodifica. Escribir un arreglo real en esa clave no se comportará igual que el valor predeterminado guardado.

## Elegir una entrega {#choosing-a-delivery}

El controlador de la página de pago agrega los campos de fecha y franja después de las notas del pedido. Al enviar, `woocommerce_checkout_process` valida la elección y `woocommerce_cart_calculate_fees` agrega al carrito el cargo de la franja, así que el cliente ve el costo de la entrega en los totales antes de pagar. `woocommerce_checkout_order_processed` guarda en el pedido la fecha y la franja elegidas.

Una fecha se ofrece cuando se cumple todo esto: su día de la semana figura en `delivery_days`, está al menos a `lead_days` días, no está a más de `max_days_ahead` días y no es una fecha bloqueada. Una franja deja de ofrecerse para una fecha cuando ya recibió `max_orders` pedidos para esa fecha.

Esas cuatro comprobaciones se aplican cuando se **arma el calendario**. La comprobación de la selección **enviada** exige una fecha que se pueda interpretar y que no esté en el pasado, y una franja que exista para ese día de la semana, que no esté bloqueada y que todavía tenga cupo; `lead_days` y `max_days_ahead` también se vuelven a comprobar ahí, y las fechas se calculan en la zona horaria de la tienda (vea el cambio registrado más abajo).

## Fechas bloqueadas {#blackout-dates}

Una fecha bloqueada quita un día del calendario y guarda el motivo. Una fecha bloqueada marcada como `recurring_yearly` se aplica ese mismo día todos los años, y así se manejan los feriados. El generador de franjas borra las fechas bloqueadas pasadas que no se repiten.

## Pantalla de administración {#admin-screen}

La pestaña **Franjas de entrega** administra las plantillas semanales de franjas, las fechas bloqueadas y los ajustes del módulo, y enumera los pedidos con su entrega asignada. Las franjas se crean por día de la semana, con una hora de inicio, una hora de fin, un cupo y un cargo.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/delivery/slots` | Todas las plantillas de franja. | `manage_woocommerce` | – |
| POST | `/delivery/slots` | Crear una plantilla de franja. | `manage_woocommerce` | `day_of_week`, `start_time`, `end_time` |
| PATCH / PUT / POST | `/delivery/slots/{id}` | Actualizar una plantilla de franja. | `manage_woocommerce` | – |
| DELETE | `/delivery/slots/{id}` | Eliminar una plantilla de franja. | `manage_woocommerce` | – |
| GET | `/delivery/shipping-methods` | Métodos de envío a los que se puede vincular una franja. | `manage_woocommerce` | – |
| GET | `/delivery/slots/{date}` | Las franjas disponibles en una fecha, con el cupo restante. | Pública, con límite de solicitudes | – |
| GET | `/delivery/available-dates` | Las fechas que puede elegir un cliente. | Pública, con límite de solicitudes | – |
| GET | `/delivery/blackout-dates` | Todas las fechas bloqueadas. | `manage_woocommerce` | – |
| POST | `/delivery/blackout-dates` | Agregar una fecha bloqueada. | `manage_woocommerce` | `date` |
| DELETE | `/delivery/blackout-dates/{id}` | Quitar una fecha bloqueada. | `manage_woocommerce` | – |
| POST | `/delivery/orders/{order_id}` | Asignar una fecha y una franja de entrega a un pedido. | Nonce, con límite de solicitudes | `delivery_date`, `slot_id` |
| PATCH / PUT | `/delivery/orders/{order_id}` | Cambiar la fecha y la franja de entrega de un pedido. | `manage_woocommerce` | `delivery_date`, `slot_id` |
| GET | `/delivery/settings` | Leer los ajustes del módulo. | `manage_woocommerce` | – |
| PATCH / PUT / POST | `/delivery/settings` | Actualizar los ajustes del módulo. | `manage_woocommerce` | – |

Las dos lecturas públicas tienen límite de solicitudes porque la página de pago las llama para visitantes que no iniciaron sesión. `POST /delivery/orders/{order_id}` es la escritura propia de la tienda: requiere un nonce REST válido y tiene un límite de 30 solicitudes por minuto, mientras que las formas `PATCH` y `PUT` de la misma ruta son del administrador y requieren `manage_woocommerce`.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_after_order_notes` | Muestra los campos de fecha y franja de entrega en la página de pago. |
| `woocommerce_checkout_process` | Valida la fecha y la franja elegidas, y rechaza las que no son válidas. |
| `woocommerce_cart_calculate_fees` | Agrega el cargo de la franja al total del carrito. |
| `woocommerce_checkout_order_processed` | Registra la entrega en el pedido. |
| `woocommerce_thankyou` | Muestra la entrega en la página de pedido recibido. |
| `woocommerce_order_details_after_order_table` | La muestra en la página de detalles del pedido y en la tabla de artículos. |
| `woocommerce_email_after_order_table` | La agrega a los correos del pedido. |
| `woocommerce_view_order` | La muestra en la cuenta del cliente. |
| `woocommerce_my_account_my_orders_columns` | Agrega una columna de entrega a la lista de pedidos de la cuenta. |
| `woocommerce_admin_order_data_after_shipping_address` | La muestra en la pantalla del pedido en la administración, debajo de la dirección de envío. |
| `wp_enqueue_scripts` | Carga los archivos del selector de fecha en la página de pago. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_delivery_slots` | Plantillas semanales de franja: día de la semana, hora de inicio y de fin, cupo, cargo, los métodos de envío a los que se aplica, indicador de activa. |
| `{prefix}aiowc_delivery_orders` | Una fila por cada pedido con entrega: la fecha, la franja, la franja horaria tal como se reservó, el cargo cobrado, la nota del cliente, un estado. |
| `{prefix}aiowc_delivery_blackout_dates` | Fechas sin entregas: la fecha, un motivo y si se repite todos los años. |

Una fila de entrega guarda la franja horaria junto al ID de la franja, así que editar después una plantilla de franja no reescribe lo que se le prometió a un pedido anterior.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_delivery_slot_cleanup` | cada día | Borra los registros de entrega más antiguos que `cleanup_days`. |
| `aiowc_delivery_reminder` | cada hora | Envía un correo a los clientes cuya entrega está a `reminder_hours_before` horas. |
| `aiowc_delivery_generate_slots` | cada día | Crea plantillas de franja predeterminadas para cada día de entrega y borra las fechas bloqueadas pasadas. |

Las tareas se ejecutan con Action Scheduler, en el grupo `aiowc`. Si Action Scheduler no está disponible, las llamadas de programación terminan sin hacer nada.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | Se activa o se desactiva el módulo. |

## Límites de la autorización {#entitlement-limits}

`delivery` es un permiso de sí o no, sin tope de franjas, pedidos ni fechas bloqueadas. Los límites numéricos son ajustes de la tienda (la antelación mínima, el período de reserva, el cupo por franja), más el límite de solicitudes de las lecturas públicas.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- `enable_date_picker` y `enable_time_slots` solo controlan los campos de la página de pago; las rutas REST responden sin importar ninguno de los dos ajustes.
- La ruta de reprogramación de la administración (`PUT`/`PATCH /delivery/orders/{id}`) **no** aplica `lead_days` ni `max_days_ahead`, y es a propósito. Mover un pedido dentro del plazo de antelación es trabajo legítimo de operaciones para quien administra la tienda, así que el período se aplica donde el cliente envía su elección, no donde el personal corrige.

## Cambios del 2026-09-13 {#changed-on-2026-09-13}

Se resolvieron cinco limitaciones que esta página enumeraba antes. Se nombran en lugar de quitarlas sin aviso, porque
esta página las publicó y conviene poder encontrar la corrección:

- **El generador de franjas ya se ejecuta.** `SlotGeneratorJob` se programa al activar el módulo y se cancela al
  desactivarlo, junto con las tareas de limpieza y de recordatorios. `slot_duration_minutes` y
  `max_orders_per_slot` ahora lo alimentan, en lugar de escribirse solo a mano. Esa misma tarea limpia las fechas
  bloqueadas pasadas, así que esas filas ya no se acumulan.
- **`lead_days` y `max_days_ahead` se vuelven a comprobar cuando se envía una fecha**, con mensajes distintos para
  una fecha demasiado próxima y para una demasiado lejana. La comprobación también se hace en el momento en que se
  asigna una franja, que es donde llega el POST de la página de pago clásica: los límites del selector de fecha son
  una ayuda, no una barrera.
- **`GET /delivery/slots/{date}` ahora consulta `delivery_days`**, igual que el calendario y la búsqueda de la
  próxima fecha disponible, así que ya no pueden discrepar sobre si un día admite entregas. El ajuste tenía cuatro
  decodificadores distintos y una ruta que nunca lo leía; ahora hay un único lector.
- **Las fechas de entrega se calculan en la zona horaria de la tienda**, no en UTC. Las columnas guardadas
  `created_at` / `updated_at` siguen en UTC, sin cambios y correctamente: la conversión se hace donde se decide una
  fecha del calendario.
- Un cambio de comportamiento que vale la pena mencionar: `getNextAvailableDate()` ahora se detiene en
  `max_days_ahead` en lugar de revisar hasta un día antes, que es lo que el rango anunciado siempre prometió.
