---
id: dynamic-pricing
title: "Precios dinámicos: las reglas gratuitas"
sidebar_label: "Precios dinámicos"
description: "El motor de precios del núcleo gratuito, tres herramientas en una: reglas que cambian el precio de un producto, descuentos en todo el carrito y regalos que se agregan al cumplir las condiciones."
keywords:
  - woocommerce dynamic pricing
  - cart discount rules
  - free gift rule
  - automatic discounts
format: md
---
## Descripción general {#overview}

El módulo Precios dinámicos es uno de los ocho módulos del núcleo gratuito. Aplica reglas que cambian lo que paga un cliente de tres maneras distintas: ajustando el **precio de un producto**, aplicando un **descuento sobre el carrito** o agregando un **regalo** al carrito cuando se cumplen las condiciones de la regla.

Son tres mecanismos realmente distintos. Una regla de precio de producto filtra los métodos de WooCommerce que devuelven el precio, así que el nuevo precio aparece en todos los lugares donde se muestra un precio: el listado de la tienda, la página del producto, los precios de las variaciones, la línea del carrito. Un descuento sobre el carrito es un cargo negativo en los totales del carrito. Una regla de regalo pone un producto en el carrito y lo mantiene ahí según las condiciones del módulo, no las del cliente.

Es el motor de precios del núcleo gratuito, y está disponible en todos los planes.

Para tramos de cantidad por rol de cliente, con insignia de descuento y caché de precios, el módulo premium [Reglas de precios dinámicos](/modules/reference/dynamic-pricing-rules) llega más lejos, solo en el precio del producto.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `dynamic_pricing` |
| Nivel | **Free**, parte del núcleo gratuito |
| Clave de autorización | `dynamic_pricing` |
| Pestaña de administración | `dynamic-pricing` |
| Opción de activación | `aiowc_module_enabled_dynamic_pricing` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo y se programa la tarea de limpieza.

`registerHooks()` no hace ninguna comprobación de licencia propia ni lee ningún ajuste de activación: registra sin condiciones las rutas REST, los tres aplicadores, los controladores de la tienda y el listener de la tarea. Como pertenece al nivel gratuito, la autorización se le concede en todos los planes de todos modos.

## Ajustes {#settings}

Dos ajustes de todo el módulo se guardan juntos en la opción `aiowc_dyp_settings`, que se crea con sus valores en la primera carga:

| Clave | Valor predeterminado | Qué hace |
| --- | --- | --- |
| `conflict_strategy` | `highest_priority` | Cómo se concilian varias reglas que coinciden: `highest_priority`, `first`, `best_discount` o `stack_all`. |
| `usage_retention_days` | `90` | Cuánto tiempo se conservan las filas de uso, 7–3650 días; el valor pasa luego por `aiowc_dynamic_pricing_usage_retention_days`. |

Se editan en la pestaña **Ajustes** de la pantalla de administración o mediante `/dynamic-pricing/settings`. Todo lo demás se expresa por regla, y por eso cada fila de regla lleva sus propios campos de exclusividad, de productos en oferta y de límite de uso.

## Tipos de regla {#rule-types}

| `rule_type` | Qué hace |
| --- | --- |
| `product_price` | Cambia el precio de un producto mediante los filtros de precio de WooCommerce. |
| `cart_discount` | Aplica un descuento al carrito como un cargo negativo. |
| `free_gift` | Agrega un producto al carrito sin costo cuando se cumplen las condiciones. |

| `discount_type` | Significado |
| --- | --- |
| `percentage` | Un porcentaje de descuento. |
| `fixed` | Un monto fijo de descuento. |
| `fixed_product` | Un precio fijo para el producto, en lugar de un monto de descuento. |

El estado de una regla es `active`, `draft`, `scheduled` o `expired`, y la tarea de limpieza marca como vencidas las reglas que pasaron su fecha de fin.

## Reglas {#rules}

| Campo | Significado |
| --- | --- |
| `conditions` | Cuándo se aplica la regla, guardado como JSON. |
| `discount_config` | Qué hace cuando se aplica, guardado como JSON. |
| `priority` | Qué regla gana cuando coinciden varias. |
| `start_date`, `end_date` | El período en que la regla está vigente. |
| `usage_limit` | Cuántas veces se puede usar la regla en total. |
| `usage_limit_per_user` | Cuántas veces puede usarla un mismo cliente. |
| `is_exclusive` | Si está activado, la regla se aplica sola y ninguna otra se acumula con ella. |
| `exclude_sale_items` | No toca los productos que ya están en oferta. |
| `created_by` | El administrador que creó la regla. |

Cada aplicación queda registrada en la tabla de uso con la regla, el pedido, el cliente y el monto descontado: así se hacen cumplir los límites, y eso es lo que cuentan las estadísticas de cada regla.

## Regalos {#free-gifts}

Una regla de regalo agrega su producto al carrito. El módulo controla esa línea: reemplaza su precio, su nombre, el control de cantidad y el enlace para quitarla, y reacciona cuando el cliente la quita o cuando el carrito cambia de forma que la regla ya no se aplica. Por eso el módulo se engancha a tanta parte de la presentación de los artículos del carrito: un regalo al que el cliente pudiera cambiarle el precio, o que pudiera conservar después de dejar de cumplir las condiciones, no sería un regalo.

## Conflictos entre reglas {#conflicts-between-rules}

Varias reglas pueden coincidir con un mismo producto o carrito. Una regla exclusiva gana sola; si no hay ninguna, el resolutor de conflictos aplica la `conflict_strategy` guardada, y si dos reglas concretas pueden acumularse lo decide el filtro `aiowc_dynamic_pricing_can_stack_rules`. Un tipo de condición que el módulo no reconoce se pasa a `aiowc_dynamic_pricing_evaluate_condition`, así que una tienda puede agregar los suyos sin modificar el módulo.

## Pantalla de administración {#admin-screen}

La pestaña **Precios dinámicos** enumera las reglas con un resumen de cuántas hay y cuántas veces se aplicaron, las crea y las edita, duplica una, elimina varias a la vez y muestra estadísticas por regla. Un endpoint de **vista previa** calcula el precio de una regla hipotética antes de guardarla. Una pestaña **Ajustes** edita la estrategia ante conflictos y la conservación del historial de uso.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`, responden con la estructura `{ success, data, message }` y requieren `manage_woocommerce`.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/dynamic-pricing/rules` | Todas las reglas. | – |
| POST | `/dynamic-pricing/rules` | Crear una regla. | `name`, `rule_type` |
| GET | `/dynamic-pricing/rules/{id}` | Una regla. | `id` |
| PATCH / PUT / POST | `/dynamic-pricing/rules/{id}` | Actualizar una regla. Los tres verbos están registrados. | `id` |
| DELETE | `/dynamic-pricing/rules/{id}` | Eliminar una regla. | `id` |
| POST | `/dynamic-pricing/rules/{id}/duplicate` | Copiar una regla. | `id` |
| GET | `/dynamic-pricing/rules/{id}/stats` | Cuántas veces se aplicó la regla y por cuánto. | `id` |
| POST | `/dynamic-pricing/bulk` | Aplicar una acción a varias reglas a la vez. | `action`, `ids` |
| GET | `/dynamic-pricing/overview` | Las cifras que muestra el resumen. | – |
| POST | `/dynamic-pricing/preview` | Calcular el precio de una regla sin guardarla. | `rule_type` |
| GET | `/dynamic-pricing/settings` | El conjunto de ajustes, normalizado y acotado. | – |
| POST / PUT / PATCH | `/dynamic-pricing/settings` | Escribir solo las claves enviadas; responde con lo que se guardó. | – |

Todas las rutas son solo para administradores; la tienda obtiene sus precios mediante los filtros de WooCommerce, no llamando a la API.

## Integración con WooCommerce {#woocommerce-integration}

Este módulo tiene la superficie de hooks más amplia de todos los módulos de precios, porque cambiar un precio de forma convincente significa cambiarlo en todos los lugares donde se muestra.

| Área | Hooks |
| --- | --- |
| Precio del producto | `woocommerce_product_get_price`, `_get_regular_price`, `_get_sale_price`, `_is_on_sale`, y los tres filtros `product_variation_get_*` equivalentes, además de `woocommerce_variation_prices_price` |
| Presentación del precio | `woocommerce_get_price_html`, `woocommerce_after_shop_loop_item_title`, `woocommerce_single_product_summary` |
| Totales del carrito | `woocommerce_before_calculate_totals`, `woocommerce_cart_calculate_fees`, `woocommerce_cart_totals_before_order_total`, `woocommerce_review_order_before_order_total` |
| Líneas del carrito | `woocommerce_cart_item_price`, `_subtotal`, `_name`, `_quantity`, `_remove_link`, `_removed` |
| Ciclo de vida del carrito | `woocommerce_add_to_cart`, `woocommerce_cart_updated`, `woocommerce_cart_loaded_from_session` |
| Cupones | `woocommerce_applied_coupon`, `woocommerce_removed_coupon`, para que una regla pueda reaccionar cuando se usa un cupón |
| Pedido | `woocommerce_checkout_create_order`, `woocommerce_checkout_order_processed`, `woocommerce_order_status_completed`, para registrar el uso |
| Presentación del pedido | `woocommerce_order_details_after_order_table`, `woocommerce_admin_order_data_after_billing_address` |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_pricing_rules` | La regla: nombre, slug, descripción, tipo, estado, prioridad, condiciones y configuración del descuento en JSON, período de vigencia, límites de uso y recuento, exclusividad, exclusión de productos en oferta, creador. |
| `{prefix}aiowc_rule_usage` | Una fila por aplicación: la regla, el pedido, el cliente y el monto descontado. |

`aiowc_pricing_rules` es la tabla de este módulo. El módulo premium [Reglas de precios dinámicos](/modules/reference/dynamic-pricing-rules) guarda la suya con un prefijo `dpr_`, así que el módulo gratuito y el premium nunca comparten una fila.

## Tareas en segundo plano {#background-jobs}

| Hook | Tarea |
| --- | --- |
| `aiowc_dynamic_pricing_cleanup` | Marca como vencidas las reglas que pasaron su fecha de fin y elimina las filas de uso antiguas. |

La tarea se ejecuta con Action Scheduler.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Propósito |
| --- | --- |
| `aiowc_dynamic_pricing_evaluate_condition` | Filtro: evaluar un tipo de condición que el módulo no conoce. |
| `aiowc_dynamic_pricing_can_stack_rules` | Filtro: decidir si dos reglas que coinciden se pueden combinar. |
| `aiowc_dynamic_pricing_usage_retention_days` | Filtro: cuánto tiempo se conservan las filas de uso. |
| `aiowc_track_event` | Se activa o se desactiva el módulo. |
| `aiowc_capture_error` | Se captura un error al evaluar o aplicar una regla. |

## Límites de la autorización {#entitlement-limits}

`dynamic_pricing` se concede en todos los planes, incluido el gratuito, sin tope en la cantidad de reglas. Los límites de uso son ajustes de cada regla, no límites de la licencia.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- **Dos módulos filtran `woocommerce_product_get_price`**: este y el premium [Reglas de precios dinámicos](/modules/reference/dynamic-pricing-rules). Con los dos activados, ambos ajustan el mismo precio sin saber uno del otro, así que el precio final depende del orden de los filtros y no de la resolución de conflictos de ninguno de los dos módulos. Una tienda debe usar uno u otro.
- Los ajustes no tienen un interruptor para apagarlo solo en la tienda: el módulo está activo con todos sus hooks o desactivado por completo.
- Las reglas vencen mediante una tarea en segundo plano y no se comprueban al leerlas, así que una regla puede seguir aplicándose un rato después de su fecha de fin, hasta la siguiente ejecución de la tarea.
- El endpoint de vista previa calcula una regla de forma aislada; no muestra cómo interactuaría con las demás reglas ya activas.
