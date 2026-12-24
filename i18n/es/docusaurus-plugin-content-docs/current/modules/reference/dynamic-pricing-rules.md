---
id: dynamic-pricing-rules
title: "Reglas de precios dinámicos"
description: "El motor premium de precios por cantidad: reglas por tramos según producto, categoría o rol del cliente, con una insignia de descuento, el precio anterior tachado y una caché de precios."
keywords:
  - woocommerce bulk pricing
  - tiered pricing
  - role based pricing
  - quantity discounts
format: md
---
## Descripción general {#overview}

El módulo Reglas de precios dinámicos es el motor de precios premium, centrado en los precios por cantidad: cuanto más se compra, menos se paga. Una regla lleva tramos, un tipo de descuento y un objetivo (productos, categorías o roles de cliente concretos, cada uno en su propia tabla), y el precio calculado se guarda en caché para que una página del catálogo no vuelva a evaluar todas las reglas de cada producto en cada solicitud.

Mientras que el módulo gratuito [Precios dinámicos](/modules/reference/dynamic-pricing) abarca precios de producto, descuentos en el carrito y regalos, este se concentra en el precio del producto y hace más con él: una insignia de descuento con texto configurable, el precio original tachado, una opción explícita de acumulación y una caché con duración configurable.

Está pensado para tiendas que venden por volumen, donde el precio depende de la cantidad y de quién compra.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `dynamic-pricing-rules` |
| Nivel | Premium |
| Clave de autorización | `dynamic-pricing-rules` |
| Pestaña de administración | `pricing-rules` |
| Opción de activación | `aiowc_module_enabled_dynamic-pricing-rules` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las seis tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas.

`registerHooks()` termina antes de tiempo en dos casos: cuando la licencia no autoriza `dynamic-pricing-rules`, y cuando `enable_dynamic_pricing` está desactivado. Así, desactivar ese ajuste saca por completo de la solicitud las rutas REST y todos los filtros de precio.

## Ajustes {#settings}

Se guardan juntos en la fila de opciones `aiowc_dpr_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_dynamic_pricing` | `true` | Interruptor general. Desactivado significa sin hooks, sin rutas y sin cambios de precio. |
| `show_discount_badge` | `true` | Si se muestra una insignia en un producto con descuento. |
| `badge_text` | `Save {amount}!` | El texto de la insignia. `{amount}` se reemplaza por el ahorro. |
| `show_original_price` | `true` | Si se muestra el precio sin descuento junto al nuevo. |
| `apply_to_sale_products` | `false` | Si los productos que ya están en oferta reciben un descuento adicional. **Desactivado de forma predeterminada.** |
| `stack_rules` | `false` | Si varias reglas que coinciden se combinan, o solo se aplica la mejor. **Desactivado de forma predeterminada.** |
| `cache_duration` | `3600` | Cuánto tiempo se guarda en caché un precio calculado, en segundos: una hora. |

Los tres últimos se pasan al servicio de precios cuando arranca el módulo, así que cambiarlos cambia cómo se calculan los precios, no solo cómo se muestran.

## Reglas {#rules}

| Campo | Significado |
| --- | --- |
| `rule_type` | El tipo de regla. De forma predeterminada, `bulk`. |
| `discount_type` | `percentage` o `fixed`. De forma predeterminada, porcentaje. |
| `discount_value` | El monto, guardado con cuatro decimales. |
| `tiers` | Los tramos de una regla “Tramos de cantidad”: desde, hasta y descuento. |
| `priority` | Qué regla se prefiere cuando coinciden varias. |
| `stack_rules` | Reemplaza, solo para esta regla, el ajuste de acumulación de todo el módulo. |
| `apply_to_sale_products` | Reemplaza, solo para esta regla, el ajuste de todo el módulo sobre los productos en oferta. |
| `date_from`, `date_to` | El período en que la regla está vigente. |
| `status` | De forma predeterminada, `active`: a diferencia del módulo gratuito, aquí una regla nueva entra en vigor de inmediato. |

La segmentación es relacional, no JSON: los productos, las categorías y los roles de una regla están cada uno en su propia tabla, así que una regla puede nombrar muchos de cada uno y la coincidencia es un join, no un bloque decodificado.

## Cuándo se aplica una regla {#when-a-rule-starts}

| Condición | Lo que usted escribe | Se aplica cuando |
| ------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| La cantidad que se compra | Desde la cantidad | una línea del carrito llega a esa cantidad |
| Tramos de cantidad | Tramos: desde qué cantidad, y el descuento de cada uno | una línea del carrito llega a un tramo; se aplica el más alto alcanzado |
| El total del carrito | Desde qué total del carrito | los productos del carrito suman ese importe, antes de descuentos, extras, envío e impuestos |
| Una combinación de productos | Al menos dos ID de producto | todos los productos indicados están en el carrito; el descuento se resta de esos productos |
| Una categoría de productos | Al menos un ID de categoría | el producto está en una de ellas |
| El rol del cliente | Al menos un rol | el cliente tiene uno de ellos |
| Un rango de fechas | Una fecha de inicio, una de fin o ambas | empieza el día de inicio, y hasta que termina el día de fin |

Una regla sin su número se rechaza al guardarla, porque descontaría todos los artículos de la tienda.

## Cómo se elige un precio {#how-a-price-is-chosen}

Se reúnen las reglas candidatas para el producto, se ordenan por prioridad y luego **se aplica la mejor** o **se acumulan todas**, según el ajuste de acumulación. El resultado se guarda en caché con una clave derivada del producto, la variación, el precio base y el contexto de la solicitud, así que dos clientes con roles distintos no comparten un precio en caché.

Una tarea en segundo plano actualiza la caché, que también se puede invalidar directamente. Crear, actualizar o eliminar una regla la invalida, y el TTL se mantiene como respaldo (vea el cambio registrado más abajo).

## Pantalla de administración {#admin-screen}

La pestaña **Reglas de precios** enumera las reglas, las crea y las edita con sus tramos y su segmentación, y muestra el uso de cada una. Los siete ajustes del módulo se editan en la misma pantalla.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/pricing-rules` | Todas las reglas. | `manage_woocommerce` | – |
| POST | `/pricing-rules` | Crear una regla. | `manage_woocommerce` | – |
| PUT, PATCH, POST | `/pricing-rules/{id}` | Actualizar una regla. | `manage_woocommerce` | `id` |
| DELETE | `/pricing-rules/{id}` | Eliminar una regla. | `manage_woocommerce` | `id` |
| GET | `/pricing-rules/{id}/usage` | Cuántas veces se aplicó la regla. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/pricing-rules/settings` | Leer y escribir los ajustes del módulo. | `manage_woocommerce` | – |
| POST | `/pricing-rules/calculate` | Calcular el precio de un producto con las reglas actuales. | Pública, con límite de solicitudes | `product_id` |

`/calculate` es pública y tiene límite de solicitudes para que la página del producto pueda mostrar en vivo el precio del tramo mientras el cliente cambia la cantidad.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_product_get_price` | Devuelve el precio de un producto ajustado por las reglas. |
| `woocommerce_product_variation_get_price` | Lo mismo para una variación. |
| `woocommerce_before_calculate_totals` | Aplica el precio ajustado a las líneas del carrito. |
| `woocommerce_get_price_html` | Muestra la insignia y el precio original junto al nuevo. |

Es una superficie deliberadamente reducida comparada con la del módulo gratuito: este cambia el precio y cómo se lee, y no toca la presentación del carrito ni del pedido.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_dpr_pricing_rules` | La regla: nombre, tipo, tipo y valor del descuento, tramos, prioridad, sus dos reemplazos, período de vigencia, estado. |
| `{prefix}aiowc_pricing_rule_conditions` | Condiciones de una regla: tipo, operador y valor. |
| `{prefix}aiowc_pricing_rule_products` | Los productos a los que apunta una regla. |
| `{prefix}aiowc_pricing_rule_categories` | Las categorías a las que apunta una regla. |
| `{prefix}aiowc_pricing_rule_roles` | Los roles de cliente a los que apunta una regla. |
| `{prefix}aiowc_pricing_rule_usage` | Una fila por aplicación: la regla, el cliente, el pedido y el monto descontado. |

La tabla de reglas lleva el prefijo `dpr_` porque el nombre más simple, `aiowc_pricing_rules`, es del módulo gratuito [Precios dinámicos](/modules/reference/dynamic-pricing). Los dos módulos nunca comparten una fila.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_pricing_cache_refresh` | cada hora | Reconstruye la caché de precios calculados. |
| `aiowc_pricing_rules_cleanup` | cada día | Elimina las reglas vencidas y las filas de uso antiguas. |

Las dos se ejecutan con WP-Cron y se programan por primera vez una hora después de activar el módulo.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | Se activa o se desactiva el módulo. |

A diferencia del módulo gratuito, este **no** expone ningún filtro para agregar un tipo de condición ni para cambiar la acumulación: eso son ajustes, no puntos de extensión.

## Límites de la autorización {#entitlement-limits}

`dynamic-pricing-rules` es un permiso de sí o no, sin tope en la cantidad de reglas, tramos u objetivos.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- **Dos módulos filtran `woocommerce_product_get_price`**: este y el gratuito [Precios dinámicos](/modules/reference/dynamic-pricing). Con los dos activados, ambos ajustan el mismo precio sin saber uno del otro, así que el resultado depende del orden de los filtros. Una tienda debe usar uno u otro.
- No hay herramienta de vista previa ni de prueba; el efecto de una regla se confirma mirando un producto.
- `badge_text` solo admite el marcador `{amount}`, así que una insignia no puede citar la cantidad ni el tramo que produjo el ahorro.

## Cambios del 2026-09-13 {#changed-on-2026-09-13}

- 🔴 **Editar una regla ahora tiene efecto de inmediato.** La caché de precios era solo por tiempo, así que un cambio podía tardar hasta `cache_duration` (una hora de forma predeterminada) en verse. Crear, actualizar o eliminar una regla ahora invalida la caché, y el TTL se mantiene como respaldo. Había una segunda capa: el propio método de invalidación no hacía nada en ninguna caché de objetos sin vaciado por grupo, porque borraba una clave que nada escribía nunca. Ahora incrementa un número de generación que forma parte de la clave de caché, y eso funciona con cualquier backend de caché.
- **La ruta de actualización acepta `PATCH` y `POST` además de `PUT`**, igual que los módulos comparables. Un cliente de la API escrito para esos métodos ahora funciona aquí sin cambios.
