---
id: quantity-rules
title: "Reglas de cantidad mínima y máxima"
description: "Cantidades mínimas, máximas y por múltiplos según producto, variación, categoría, rol de cliente o carrito completo, aplicadas en el campo de cantidad y en cada cambio del carrito."
keywords:
  - woocommerce minimum quantity
  - maximum order quantity
  - step quantity
  - wholesale minimums
format: md
---
## Descripción general {#overview}

El módulo Reglas de cantidad mínima y máxima limita las cantidades que un cliente puede poner en el carrito: un mínimo, un máximo y un incremento para que las cantidades avancen en múltiplos. Una regla se aplica a un producto, una variación, una categoría, un rol de cliente o el carrito completo.

La restricción se aplica en los dos lugares que importan. El campo de cantidad de la página del producto recibe los límites de la regla, así que el propio control no ofrece un número no permitido; y el carrito se vuelve a comprobar al agregar y al actualizar, así que una cantidad que llega por otra vía igualmente se rechaza.

Está pensado para tiendas que venden por paquetes, con mínimos mayoristas o con topes por cliente.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `quantity-rules` |
| Nivel | Premium |
| Clave de autorización | `quantity-rules` |
| Pestaña de administración | `quantity-rules` |
| Opción de activación | `aiowc_module_enabled_quantity-rules` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crea la tabla de abajo y se cargan los valores predeterminados.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica la barrera de la autorización de forma centralizada antes de llamarlo.

## Ajustes {#settings}

Se guardan en la fila de opciones `aiowc_mm_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_quantity_rules` | `true` | Interruptor general. Si está desactivado, se permite cualquier cantidad. |
| `show_validation_messages` | `true` | Si una cantidad rechazada se explica con un aviso. |
| `enforce_step_quantity` | `true` | Si se aplica la regla de incremento, o solo el mínimo y el máximo. |

A diferencia de la mayoría de los módulos, estos valores predeterminados se escriben directamente en la fila de opciones al activar el módulo, y no mediante el asistente de ajustes compartido. La fila solo se escribe si todavía no existe, así que volver a activar el módulo no sobrescribe lo que eligió la tienda.

## Reglas {#rules}

| Campo | Significado |
| --- | --- |
| `rule_type` | A qué se aplica la regla: `product`, `variation`, `category`, `role` o `cart`. |
| `target_id` | El id del producto, la variación o la categoría. Obligatorio para esos tres tipos. |
| `target_key` | La clave del rol. Obligatoria para una regla `role`. |
| `min_qty` | La cantidad mínima permitida. `0` significa sin mínimo. |
| `max_qty` | La cantidad máxima permitida. `0` significa sin máximo. |
| `step_qty` | Las cantidades deben ser múltiplo de este valor. De forma predeterminada, `1`. |
| `message` | El aviso que se muestra cuando la regla rechaza una cantidad. |
| `priority` | Qué regla gana cuando se aplica más de una. |
| `is_active` | Si la regla se aplica. |

Al crearla, una regla se rechaza si indica un tipo que necesita un destino y no lo aporta: las reglas `product`, `variation` y `category` requieren un `target_id` positivo, y una regla `role` requiere un `target_key`. El mensaje personalizado tiene una longitud máxima, y uno más largo se rechaza en lugar de recortarse.

## Pantalla de administración {#admin-screen}

La pestaña **Reglas de cantidad** lista las reglas y las crea, edita y borra, con una acción masiva para varias a la vez. También tiene un **comprobador**: se indican un producto y una cantidad, y responde si las reglas la permitirían; así es como una tienda confirma una regla antes de que un cliente se tope con ella. El comprobador respeta el interruptor general del propio módulo: con `enable_quantity_rules` desactivado, cualquier cantidad aparece como permitida, porque eso es lo que haría la tienda.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con el sobre `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/quantity-rules` | Todas las reglas. | `manage_woocommerce` | – |
| POST | `/quantity-rules` | Crear una regla. | `manage_woocommerce` | `rule_type` |
| GET | `/quantity-rules/{id}` | Una regla. | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/quantity-rules/{id}` | Actualizar una regla. Los tres verbos están registrados. | `manage_woocommerce` | `id` |
| DELETE | `/quantity-rules/{id}` | Borrar una regla. | `manage_woocommerce` | `id` |
| POST | `/quantity-rules/bulk` | Aplicar una acción a varias reglas a la vez. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/quantity-rules/settings` | Leer y escribir los ajustes del módulo. | `manage_woocommerce` | – |
| POST | `/quantity-rules/validate` | Consultar si una cantidad estaría permitida. | Público, con límite de solicitudes | `product_id` |

`/validate` es pública y tiene límite de solicitudes porque la página del producto la llama para visitantes sin sesión iniciada; también es lo que usa el comprobador de la administración.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_quantity_input_args` | Fija el mínimo, el máximo y el incremento en el control de cantidad, así que el propio campo aplica la regla. |
| `woocommerce_add_to_cart_validation` | Rechaza agregar al carrito si se rompe una regla. |
| `woocommerce_update_cart_validation` | Rechaza una actualización del carrito que rompe una regla. |
| `woocommerce_check_cart_items` | Vuelve a comprobar todo el carrito, que es lo que detecta una regla de carrito completo y un carrito que era válido cuando se armó y ya no lo es. |
| `wp_enqueue_scripts` | Carga los recursos del control de cantidad. |

La restricción se aplica en el control **y** en cada vía de escritura, así que una cantidad enviada fuera de la interfaz igualmente se rechaza.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_quantity_rules` | Una fila por regla: su tipo, el id del destino o la clave del rol, el mínimo, el máximo y el incremento, el mensaje personalizado, la prioridad y la marca de activa. |

## Tareas en segundo plano {#background-jobs}

Este módulo no programa ninguna tarea en segundo plano. Las reglas se evalúan en la solicitud que las necesita.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

El módulo no expone ningún filtro para agregar un tipo de regla ni para cambiar una decisión.

## Límites de la autorización {#entitlement-limits}

`quantity-rules` es un permiso de sí o no, sin tope en la cantidad de reglas.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- Los ajustes se escriben directamente en la fila de opciones, y no mediante el asistente de ajustes compartido, así que este módulo no participa en la migración diferida desde las antiguas opciones por clave que usan los demás.
- No hay ningún filtro para agregar un tipo de regla, así que una restricción que los cinco tipos no pueden expresar exige modificar el módulo.
- El `message` de una regla es un texto fijo sin marcadores, así que un aviso no puede citar la cantidad que causó el rechazo ni el límite que se rompió.
- Las reglas solo se aplican a cantidades. No hay un equivalente basado en el importe: aquí no se puede expresar un total mínimo de pedido.
