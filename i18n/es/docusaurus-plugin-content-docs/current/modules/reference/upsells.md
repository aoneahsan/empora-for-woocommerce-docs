---
id: upsells
title: "Embudos de venta y ventas adicionales"
description: "Ofrezca más productos en cuatro momentos: un order bump en el pago, una oferta posterior a la compra, “frecuentemente comprados juntos” y una venta cruzada en el carrito, con pruebas A/B."
keywords:
  - woocommerce upsells
  - order bump
  - post purchase offer
  - cross-sell
format: md
---
## Descripción general {#overview}

El módulo Ventas adicionales ofrece más productos en cuatro puntos del recorrido de compra: un order bump en la revisión del pedido del pago, una oferta posterior a la compra en la página de agradecimiento, un bloque de “frecuentemente comprados juntos” en la página del producto y un bloque de venta cruzada debajo de la tabla del carrito.

Cada oferta registra sus propias impresiones, conversiones e ingresos, y dos ofertas pueden competir entre sí en una prueba A/B que una tarea diaria resuelve cuando ya hubo suficiente tráfico.

Está pensado para tiendas que quieren subir el valor promedio del pedido sin otro plugin de embudos. Las ofertas se guardan en la tabla propia del plugin, no como productos de WooCommerce.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `upsells` |
| Nivel | Premium |
| Clave de autorización | `upsells` |
| Pestaña de administración | `upsells`, en **Precios y promociones** |
| Opción de activación | `aiowc_module_enabled_upsells` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas mediante Action Scheduler. Al desactivarlo, esas tareas se cancelan.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_up_settings`; las opciones antiguas por clave, `aiowc_up_<key>`, se migran en la primera lectura, que `registerHooks()` provoca antes de leer cualquier ajuste.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_order_bumps` | `true` | Registrar el controlador de order bumps del pago. |
| `enable_post_purchase` | `true` | Registrar el controlador de la página de agradecimiento. |
| `enable_fbt` | `true` | Registrar el controlador de “frecuentemente comprados juntos”. |
| `fbt_algorithm` | `manual` | Lo registra y lo devuelve la ruta de ajustes; las sugerencias salen de las ofertas que coinciden. |
| `default_discount_type` | `percentage` | El tipo de descuento con el que empieza una oferta nueva. |
| `ab_test_min_sample` | `100` | Impresiones que necesita una variante antes de poder resolver una prueba A/B. |

Los tres ajustes `enable_*` se leen una sola vez, al registrar los hooks: desactivar uno significa que ese controlador nunca se construye en la solicitud. El controlador de venta cruzada del carrito no tiene interruptor y siempre se registra.

## Tipos de oferta {#offer-types}

| Tipo | Dónde aparece |
| --- | --- |
| `order_bump` | En el pago, antes del botón que envía el pedido. |
| `post_purchase` | En la página de agradecimiento, después de realizar el pedido. |
| `fbt` | En la página individual del producto, debajo del resumen. |
| `cross_sell` | Debajo de la tabla del carrito. |

Cada oferta lleva los ID de los productos que la activan, los ID de los productos ofrecidos, un tipo de descuento (`percentage`, `fixed` o `free`) y su valor, una prioridad, una posición de visualización, un bloque JSON de condiciones y un estado. Las impresiones, las conversiones y los ingresos se acumulan en la fila de la oferta.

## Pruebas A/B {#ab-tests}

Una prueba empareja dos ID de oferta como variante A y variante B con un reparto del tráfico, que de forma predeterminada es 50. `AbTestEvaluationJob` se ejecuta cada día y resuelve una prueba cuando cada variante tiene al menos `ab_test_min_sample` impresiones, y escribe en la fila de la prueba el ID de la ganadora y la hora en que terminó.

## Pantalla de administración {#admin-screen}

La pestaña **Ventas adicionales y order bumps** muestra tres recuadros de resumen y una tabla de ofertas, y llama a `GET /upsells/offers`.

Antes de confiar en ella, conviene saber dos cosas:

- **La tabla de ofertas no se llena.** La ruta responde con un objeto paginado (`items`, `total`, `page`, `perPage`, `totalPages`), mientras que el cliente de la administración tipa los datos como un arreglo simple y la página recurre a una lista vacía cuando no lo son. El resultado es una tabla vacía, tenga lo que tenga la base de datos.
- **El botón “Crear oferta” no crea nada.** Muestra un mensaje que remite a “Productos → Añadir nuevo; elija el tipo de producto Oferta de venta adicional”, y en el módulo no existe ese tipo de producto ni esa pantalla de edición de productos. Las ofertas solo se pueden crear con las rutas REST de abajo.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`, requieren `manage_woocommerce` (y un nonce REST en las solicitudes autenticadas por cookie) y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/upsells/offers` | Ofertas paginadas; filtros `type` y `status`, además de `page` y `per_page`. | – |
| POST | `/upsells/offers` | Crear una oferta. | – |
| GET | `/upsells/offers/{id}` | Leer una oferta. | – |
| PUT / PATCH / POST | `/upsells/offers/{id}` | Actualizar una oferta. | – |
| DELETE | `/upsells/offers/{id}` | Borrar una oferta. | – |
| GET | `/upsells/ab-tests` | Listar las pruebas A/B. | – |
| POST | `/upsells/ab-tests` | Crear una prueba A/B entre dos variantes de oferta. | – |
| GET | `/upsells/ab-tests/{id}` | Los resultados de una prueba. | – |
| GET | `/upsells/analytics` | Impresiones, conversiones e ingresos de todas las ofertas. | – |
| GET | `/upsells/settings` | Leer los ajustes de arriba. | – |
| PUT / PATCH / POST | `/upsells/settings` | Actualizar los ajustes de arriba. | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `woocommerce_review_order_before_submit` | 20 | Dibuja los order bumps en el pago. |
| `woocommerce_checkout_order_processed` | 10 | Aplica al pedido los order bumps aceptados. |
| `woocommerce_thankyou` | 5 | Dibuja las ofertas posteriores a la compra. |
| `woocommerce_after_single_product_summary` | 15 | Dibuja el bloque de “frecuentemente comprados juntos”. |
| `woocommerce_after_cart_table` | 10 | Dibuja el bloque de venta cruzada del carrito. |
| `wp_enqueue_scripts` | 10 | Carga los recursos de cada controlador. |

Aceptar o rechazar una oferta pasa por `admin-ajax.php`, registrado tanto para compradores con sesión iniciada como para invitados:

| Acción AJAX | Efecto |
| --- | --- |
| `aiowc_accept_order_bump` | Aceptar un order bump del pago. |
| `aiowc_accept_post_purchase` | Aceptar una oferta posterior a la compra. |
| `aiowc_decline_post_purchase` | Rechazar una oferta posterior a la compra. |
| `aiowc_add_fbt_bundle` | Agregar al carrito un conjunto de “frecuentemente comprados juntos”. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_upsell_offers` | Ofertas: título, tipo, ID de los productos que la activan y de los ofrecidos, descuento, prioridad, posición, condiciones, estado y los contadores acumulados de impresiones, conversiones e ingresos. |
| `{prefix}aiowc_upsell_ab_tests` | Pruebas: ID de la oferta, los ID de las dos variantes, reparto del tráfico, estado, ganadora y marcas de tiempo. |
| `{prefix}aiowc_upsell_logs` | Una fila por cada impresión, aceptación y rechazo, con la variante y los ingresos. |

Las lecturas de ofertas se guardan en caché durante una hora, en transients con la clave `aiowc_up_offer_*`.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_upsell_ab_evaluate` | cada día | Resuelve las pruebas A/B cuyas variantes superaron `ab_test_min_sample` impresiones. |
| `aiowc_upsell_log_cleanup` | cada semana | Borra las filas de registro con más de 180 días, un plazo que se puede filtrar con `aiowc_upsell_log_retention_days`. |

## Límites de la autorización {#entitlement-limits}

`upsells` es un permiso de sí o no, sin tope numérico. Los límites numéricos del módulo son ajustes de la tienda y constantes: la muestra mínima de las pruebas A/B, la conservación de registros de 180 días y la caché de ofertas de una hora.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo. En los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- La tabla de ofertas de la administración lee una forma de respuesta que la ruta no devuelve, así que siempre está vacía.
- El control “Crear oferta” remite a un tipo de producto que no existe; no hay interfaz para crear, editar o borrar ofertas, ni pantalla de pruebas A/B o de analítica.
- `fbt_algorithm` se guarda y se devuelve, pero no selecciona ningún algoritmo: las sugerencias de “frecuentemente comprados juntos” salen de las ofertas cuyos productos activadores coinciden, sea cual sea el valor.
