---
id: advanced-shipping
title: "Reglas de envío avanzadas"
description: "Tarifas de envío condicionales como un método de envío de WooCommerce: reglas con condiciones, seis tipos de tarifa y cinco estrategias para cuando varias reglas coinciden con un mismo carrito."
keywords:
  - woocommerce advanced shipping
  - conditional shipping rates
  - shipping rules engine
  - tiered shipping
format: md
---
## Descripción general {#overview}

Reglas de envío avanzadas agrega a WooCommerce un método de envío cuya tarifa deciden unas reglas y no una tabla fija. Una regla lleva un conjunto de condiciones (total del carrito, peso, destino, rol del cliente, la fecha) y una configuración de tarifa que dice cuánto cobrar cuando esas condiciones se cumplen.

Varias reglas pueden coincidir con un mismo carrito. Lo que pasa entonces lo decide una estrategia de resolución: tomar la regla de mayor prioridad, la más barata o la más cara, o sumarlas todas. Una regla marcada como exclusiva anula todo eso: la regla exclusiva de mayor prioridad se aplica sola.

Está pensado para tiendas cuyos costos de envío no caben en una tarifa plana ni en una tabla por peso.

Otros dos módulos trabajan con el envío de otra manera: [Envío por tabla de tarifas](/modules/reference/table-rate-shipping) busca el costo por tramos, y [Reglas de envío condicionales](/modules/reference/shipping-rules) modifica las tarifas que producen otros métodos.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `advanced_shipping` |
| Nivel | Premium |
| Clave de autorización | `advanced_shipping` |
| Pestaña de administración | `advanced-shipping` |
| Opción de activación | `aiowc_module_enabled_advanced_shipping` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |
| Método de envío | `aiowc_advanced_shipping` |

Al activar el módulo se crean las tres tablas de abajo y se programa la tarea de limpieza.

`registerHooks()` no hace ninguna comprobación de licencia propia. No la necesita: el registro de módulos solo lo llama para los módulos que están activados y que la licencia concede, así que el control de la autorización se aplica una sola vez, de forma centralizada, antes de que cualquier módulo registre nada.

## Ajustes {#settings}

Los ajustes generales del módulo forman un solo grupo en la opción `aiowc_ash_settings`, que se crea en la primera carga:

| Clave | Valor predeterminado | Qué hace |
| --- | --- | --- |
| `conflict_strategy` | `highest_priority` | Cómo se concilian varias reglas que coinciden: una de las cinco estrategias de abajo. |
| `usage_retention_days` | `365` | Cuánto tiempo se conservan las filas de uso, de 7 a 3650 días. El filtro de retención de abajo se sigue aplicando encima. |

Se editan en la pestaña **Ajustes** de la pantalla de administración o mediante `/shipping-rules/settings`.

Todo lo demás está en otros dos lugares:

- **Cada regla** es una fila de la base de datos, que se crea y se edita desde la pantalla de administración o con las rutas REST.
- **La instancia del método de envío** se configura por zona de envío en **WooCommerce → Ajustes → Envío**, con cuatro campos: el título del método, el estado del impuesto, una tarifa de respaldo que se usa cuando ninguna regla coincide y un resumen de solo lectura de las reglas en juego.

Es decir, la tienda agrega el método a una zona desde las pantallas de WooCommerce y escribe las reglas en las de Empora.

## Reglas {#rules}

Una regla tiene un estado, una prioridad, un tipo de tarifa y un conjunto de condiciones.

| Estado | Significado |
| --- | --- |
| `active` | Puede coincidir. |
| `draft` | Guardada; nunca coincide. |
| `scheduled` | Esperando su fecha de inicio. |
| `expired` | Pasó su fecha de fin. Lo marca la tarea de limpieza. |

| Tipo de tarifa | Cobra |
| --- | --- |
| `flat` | Un monto fijo. |
| `percentage` | Un porcentaje del carrito. |
| `per_item` | Un monto por cada artículo. |
| `per_weight` | Un monto por cada unidad de peso. |
| `tiered` | Un monto tomado de los tramos de la propia regla. |
| `free` | Nada. |

## Condiciones {#conditions}

Las condiciones se agrupan, y cada grupo lleva un tipo de coincidencia, así que una regla puede exigir que se cumplan todas sus condiciones o cualquiera de ellas.

Se evalúan trece tipos de condición: `cart_total`, `cart_quantity`, `cart_weight`, `product_in_cart`, `category_in_cart`, `user_role`, `user_order_count`, `shipping_country`, `shipping_state`, `shipping_postcode`, `shipping_class`, `date_range` y `time_range`. Cualquier otro se pasa al filtro `aiowc_advanced_shipping_evaluate_condition`, así que una tienda puede agregar su propio tipo de condición sin tocar el módulo.

Los operadores son `=`, `!=`, `>`, `>=`, `<`, `<=`, `between`, `contains`, `not_contains`, `in`, `not_in` y `starts_with`. `user_role` trata a un invitado como un rol propio, en lugar de saltárselo.

## Cómo se resuelven varias reglas que coinciden {#resolving-several-matching-rules}

`ConflictResolver` aplica la estrategia guardada en `conflict_strategy`, que de forma predeterminada es la de mayor prioridad:

| Estrategia | Resultado |
| --- | --- |
| `highest_priority` | La regla con la mejor prioridad. **La predeterminada.** |
| `first` | La primera coincidencia, en el orden en que se devolvieron las reglas. |
| `lowest_rate` | La tarifa calculada más barata; los empates se resuelven por prioridad. |
| `highest_rate` | La tarifa calculada más cara; los empates se resuelven por prioridad. |
| `stack_all` | Todas las reglas no exclusivas, sumadas. |

Una regla exclusiva se salta todo esto: cuando alguna regla que coincide está marcada como exclusiva, se aplica sola la regla exclusiva de mayor prioridad. Si dos reglas se pueden sumar también pasa por el filtro `aiowc_advanced_shipping_can_stack_rules`.

## Pantalla de administración {#admin-screen}

La pestaña **Envíos avanzados** tiene tres pestañas y una herramienta de prueba.

- **Resumen** cuenta las reglas, las activas y los cálculos realizados.
- **Reglas** es la lista paginada de reglas: crear, editar, duplicar y borrar, además de una acción masiva y estadísticas por regla. Una regla nueva se empieza eligiendo su tipo de tarifa en un menú, así que el formulario se abre ya preparado para una tarifa fija, porcentual, por artículo, por peso, por tramos o gratuita.
- **Ajustes** edita los dos ajustes de arriba: la estrategia de conflicto y la retención del historial de uso.
- **Prueba de la calculadora de envío** envía un carrito de muestra (total, cantidad, peso, país, estado, código postal y zona) a `/shipping-rules/test` y muestra lo que cobrarían las reglas por él, sin hacer ningún pedido.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`, responden con la estructura `{ success, data, message }` y requieren `manage_woocommerce`.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/shipping-rules` | Lista paginada de reglas; se puede filtrar por `status` y `rate_type`. | – |
| POST | `/shipping-rules` | Crear una regla, con condiciones y tramos. | `name`, `rate_config` |
| GET | `/shipping-rules/{id}` | Una regla. | `id` |
| PATCH / PUT / POST | `/shipping-rules/{id}` | Actualizar una regla. Los tres verbos están registrados. | `id` |
| DELETE | `/shipping-rules/{id}` | Borrar una regla. | `id` |
| POST | `/shipping-rules/{id}/duplicate` | Copiar una regla. | `id` |
| GET | `/shipping-rules/{id}/stats` | Cuántas veces se aplicó la regla. | `id` |
| POST | `/shipping-rules/bulk` | Aplicar una acción a varias reglas a la vez. | `action`, `ids` |
| GET | `/shipping-rules/overview` | Los totales que muestra la pestaña de resumen. | – |
| POST | `/shipping-rules/test` | Calcular el precio de un carrito de muestra con las reglas. | – |
| GET | `/shipping-rules/settings` | El grupo de ajustes, normalizado y dentro de sus límites. | – |
| POST / PUT / PATCH | `/shipping-rules/settings` | Escribir solo las claves enviadas; responde con lo que quedó guardado. | – |

Los tres verbos de escritura de `/shipping-rules/{id}` llegan a la misma función de actualización, así que un cliente puede usar el que prefiera.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_shipping_init` | Carga la clase del método de envío. |
| `woocommerce_shipping_methods` | Registra `aiowc_advanced_shipping` para que se pueda agregar a una zona. |
| `woocommerce_cart_updated` | Vuelve a evaluar las reglas cuando cambia el carrito. |
| `woocommerce_checkout_create_order_shipping_item` | Registra en el pedido qué regla produjo la tarifa. |
| `woocommerce_checkout_order_processed` | Escribe la fila de uso con la que se calculan las estadísticas. |
| `woocommerce_admin_order_item_headers` | Agrega la columna de la regla a los artículos de envío de la pantalla del pedido. |
| `woocommerce_update_options_shipping_*` | Guarda los ajustes de la instancia del método. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_advanced_shipping_rules` | La regla: nombre, slug, descripción, estado, prioridad, sus condiciones y su configuración de tarifa, exclusividad, tarifa de respaldo, fechas de inicio y fin, y las zonas a las que se aplica. |
| `{prefix}aiowc_shipping_rate_tiers` | Los tramos de una regla por tramos. |
| `{prefix}aiowc_shipping_rule_usage` | Una fila por cada vez que una regla produjo una tarifa, que es lo que cuentan las estadísticas por regla. |

La tabla de reglas se llama `aiowc_advanced_shipping_rules` y no `aiowc_shipping_rules` porque el nombre más simple pertenece a otro módulo, [Reglas de envío condicionales](/modules/reference/shipping-rules). Cada módulo es dueño de sus tablas; ninguno lee las del otro.

## Tareas en segundo plano {#background-jobs}

| Hook | Programación | Tarea |
| --- | --- | --- |
| `aiowc_advanced_shipping_cleanup` | diaria, desde la 1 a. m. | Marca como vencidas las reglas que pasaron su fecha de fin, borra las filas de uso más antiguas que el período de retención y limpia las cachés de tarifas desactualizadas. |

Esta tarea se ejecuta con **Action Scheduler**, no con WP-Cron, y se programa en el grupo `aiowc-advanced-shipping`. Si Action Scheduler no está disponible, la llamada de programación termina sin hacer nada, así que la tarea no se ejecuta y no aparece ningún error.

Las filas de uso se conservan durante `usage_retention_days` (**365** de forma predeterminada), y ese valor pasa después por el filtro `aiowc_advanced_shipping_usage_retention_days`.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Propósito |
| --- | --- |
| `aiowc_advanced_shipping_evaluate_condition` | Filtro: evaluar un tipo de condición que el módulo no conoce. |
| `aiowc_advanced_shipping_can_stack_rules` | Filtro: decidir si dos reglas que coinciden se pueden sumar. |
| `aiowc_advanced_shipping_usage_retention_days` | Filtro: cuánto tiempo se conservan las filas de uso. |
| `aiowc_track_event` | El módulo se activa o se desactiva. |
| `aiowc_capture_error` | Se captura un error durante la evaluación de las reglas. |

## Límites de la autorización {#entitlement-limits}

`advanced_shipping` es un permiso de todo o nada, sin tope en la cantidad de reglas, tramos o filas de uso.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- La caché de tarifas se limpia según un calendario y no al editar una regla, así que una tarifa puede servirse desde la caché hasta que se ejecute la tarea diaria.
- La tarea de limpieza depende de Action Scheduler, que viene con WooCommerce; en un sitio donde falta, la tarea nunca se ejecuta y las reglas vencidas nunca se marcan, sin que la comprobación de estado muestre ninguna advertencia.
