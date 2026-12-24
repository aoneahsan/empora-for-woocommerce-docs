---
id: bundles
title: "Paquetes de productos: fijos o a elección"
sidebar_label: "Paquetes de productos"
description: "Un paquete que es un producto en sí mismo: un conjunto fijo o una selección a elección del cliente, con descuento porcentual, fijo o por artículo, y con sus líneas siempre juntas."
keywords:
  - woocommerce product bundles
  - mix and match
  - product kits
  - bundle discount
format: md
---
## Descripción general {#overview}

Paquetes de productos vende varios productos como una sola compra. Un paquete es **fijo** (una lista cerrada de productos que el cliente compra juntos) o **para combinar**, donde el cliente elige de un grupo de productos hasta la cantidad que fija el paquete.

El descuento se define en el paquete: un porcentaje, un monto fijo o una rebaja por artículo. El precio del contenido del paquete se recalcula cada vez que se calculan los totales del carrito, así que el ahorro sigue a los productos en lugar de quedar escrito una sola vez.

El carrito trata un paquete como un grupo: las líneas hijas están atadas a su línea principal, quitar la principal quita las hijas y el propio control de cantidad del paquete rige todo el grupo.

Está pensado para tiendas que venden kits, canastas de regalo y conjuntos que arma el cliente.

[Paquetes de productos (mejorado)](/modules/reference/bundles-enhanced) es el otro módulo de paquetes: allí el cliente arma un paquete sobre un producto existente, comprobado con reglas.

Un paquete es un producto en sí mismo. Para ofrecer un artículo más junto a un producto, bajo el carrito o en el pago, use en su lugar [Embudos de venta y ventas adicionales](/modules/reference/upsells).

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `bundles` |
| Nivel | Premium |
| Clave de autorización | `bundles` |
| Pestaña de administración | `bundles` |
| Opción de activación | `aiowc_module_enabled_bundles` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programa la sincronización del inventario.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica el control de la autorización de forma centralizada antes de llamarlo.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_bun_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_quantity_editing` | `true` | Si el cliente puede cambiar las cantidades de los artículos dentro de un paquete. |
| `default_pricing_type` | `per_item` | El tipo de descuento con el que empieza un paquete nuevo. |
| `show_savings` | `true` | Si el ahorro se muestra junto al precio del paquete. |
| `min_discount_display` | `5` | El ahorro mínimo que vale la pena mostrar; por debajo de este valor no se muestra. |

## Paquetes {#bundles}

| Campo | Significado |
| --- | --- |
| `title`, `slug`, `description` | Cómo se llama el paquete y cómo se describe. |
| `bundle_type` | `fixed` o `mix_match`. |
| `discount_type` | `percentage`, `fixed` o `per_item`. |
| `discount_value` | El monto que se aplica, interpretado según el tipo de descuento. |
| `min_quantity`, `max_quantity` | En un paquete para combinar, cuántos artículos se deben y se pueden elegir. `0` significa sin máximo. |
| `is_active` | Si el paquete se ofrece. |

Cada artículo del paquete indica un producto y, si se desea, una variación, una cantidad predeterminada, su propio mínimo y máximo, un descuento por artículo opcional que reemplaza al del paquete y si el artículo es **opcional**: el cliente puede dejar fuera del paquete un artículo opcional.

En un paquete para combinar, el grupo de productos entre los que el cliente puede elegir se guarda en su propia tabla, separado de la lista fija de artículos.

## Stock {#stock}

La disponibilidad de un paquete se deriva de su contenido: el módulo tiene un servicio de stock que calcula lo que de verdad se puede armar con los componentes, y una tarea en segundo plano lo mantiene alineado con el stock de los productos. `woocommerce_check_cart_items` vuelve a revisar el carrito, así que un paquete con un componente que se agotó después de agregarlo se detecta antes del pago.

## Pantalla de administración {#admin-screen}

La pestaña **Paquetes** lista los paquetes, con las páginas de producto de **Se muestra en** de cada paquete debajo de su nombre, y los crea, edita y borra. Los cuatro ajustes del módulo se editan desde la misma pantalla.

### Contenido del paquete {#bundle-contents}

El cuadro de diálogo del paquete edita los ajustes de arriba y dos secciones más.

**Contenido** es una lista de hasta **50 artículos**. Para cada artículo se define:

- el producto, que se elige buscando mientras escribe (como máximo 20 resultados, con una línea que indica cuántos más coinciden);
- una variación, que solo se pide cuando el producto es variable;
- la cantidad predeterminada, mínima y máxima, donde mínima ≤ predeterminada ≤ máxima y una máxima de 0 significa sin límite;
- un descuento opcional para el artículo, en la unidad de descuento del paquete; si se deja en blanco, se aplica el descuento del paquete;
- si el artículo es **opcional**.

Un asa de arrastre reordena los artículos; también mueve un artículo con las flechas del teclado y anuncia el movimiento. Al quitar un artículo se ofrece **Deshacer**, y una línea muestra el precio del paquete con las cantidades predeterminadas.

**Se muestra en** elige las páginas de producto que muestran la oferta del paquete. Un enlace agrega las páginas de los productos que ya están en el paquete.

### Comprobaciones al guardar {#checks-on-save}

Al guardar se ejecutan todas las comprobaciones y se muestra un resumen en el que se puede hacer clic, con un mensaje en cada campo que se actualiza a medida que lo corrige. Un paquete se rechaza cuando tiene:

- ningún artículo, o un artículo cuyo producto está eliminado o es desconocido;
- una variación que pertenece a otro producto;
- cantidades en el orden equivocado, o un artículo obligatorio con un mínimo de 0;
- un descuento porcentual de más del 100%, o un descuento fijo de artículo mayor que el precio del artículo;
- el interruptor **Activo** encendido y ninguna página de producto en **Se muestra en**.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`. Todas requieren `manage_woocommerce`, excepto la ruta del carrito.

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET | `/bundles` | Todos los paquetes. |
| POST | `/bundles` | Crear un paquete. |
| GET | `/bundles/{id}` | Un paquete, con sus artículos. |
| PATCH / PUT / POST | `/bundles/{id}` | Actualizar un paquete. Los tres verbos están registrados. |
| DELETE | `/bundles/{id}` | Borrar un paquete. |
| GET / PATCH / PUT / POST | `/bundles/{id}/contents` | Leer y guardar los productos de un paquete. |
| GET | `/bundles/products/{id}/variations` | Las variaciones de un producto. |
| GET | `/bundles/product-search` | Buscar productos para agregar a un paquete. |
| POST | `/bundles/{id}/items` | Agregar un artículo a un paquete. |
| PATCH / PUT / POST | `/bundles/items/{id}` | Actualizar un artículo del paquete. |
| DELETE | `/bundles/items/{id}` | Quitar un artículo del paquete. |
| GET / POST | `/bundles/settings` | Leer y escribir los ajustes del módulo. |
| POST | `/bundles/{id}/cart` | Agregar al carrito un paquete configurado. Nonce, con límite de solicitudes. |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_before_add_to_cart_form` / `_after_add_to_cart_form` | Dibuja el constructor del paquete alrededor del formulario para agregar al carrito. |
| `woocommerce_before_calculate_totals` | Aplica el descuento del paquete a las líneas agrupadas. |
| `woocommerce_get_price_html` | Muestra el precio del paquete y el ahorro cuando alcanza `min_discount_display`. |
| `woocommerce_before_shop_loop_item_title` | Marca los paquetes en el listado de la tienda. |
| `woocommerce_cart_item_class` | Da estilo a la línea principal y a las hijas como un solo grupo. |
| `woocommerce_cart_item_quantity` | Le da al grupo un solo control de cantidad, respetando `enable_quantity_editing`. |
| `woocommerce_cart_item_remove_link` / `_removed` | Quita todo el paquete cuando se quita la línea principal. |
| `woocommerce_check_cart_items` | Vuelve a comprobar que el paquete todavía se puede armar con el stock disponible. |
| `woocommerce_get_item_data` | Muestra el contenido del paquete debajo de la línea del carrito. |
| `woocommerce_checkout_create_order_line_item` | Escribe la estructura del paquete en el pedido. |
| `woocommerce_order_item_name`, `_display_meta_key`, `_hidden_order_itemmeta`, `_after_order_itemmeta` | Presenta el paquete en el pedido sin mostrar sus claves de metadatos internas. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_bundles` | El paquete: título, slug, descripción, tipo y valor del descuento, cantidad mínima y máxima, tipo de paquete y marca de activo. |
| `{prefix}aiowc_bundle_items` | El contenido: producto y variación, cantidad predeterminada, mínima y máxima, descuento propio, marca de opcional y orden. |
| `{prefix}aiowc_bundle_products` | El grupo de productos del que toma un paquete para combinar. |

Estos nombres son de este módulo. El módulo independiente [Paquetes de productos (mejorado)](/modules/reference/bundles-enhanced) guarda sus propias tablas con otro prefijo, así que los dos nunca comparten una fila.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_bundle_inventory_sync` | 6 horas | Vuelve a alinear la disponibilidad de cada paquete con el stock de sus componentes. |

La tarea se ejecuta con Action Scheduler.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |
| `aiowc_capture_error` | Se captura un error al calcular el precio o al armar el paquete. |

El módulo no ofrece ningún filtro para reemplazar el cálculo de precio de los paquetes.

## Límites de la autorización {#entitlement-limits}

`bundles` es un permiso de todo o nada, sin tope en la cantidad de paquetes o artículos.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- **Se incluyen dos módulos de paquetes y los dos pueden estar encendidos a la vez.** Este y [Paquetes de productos (mejorado)](/modules/reference/bundles-enhanced) se enganchan al carrito y los dos calculan el precio de los paquetes, con tablas y pantallas de administración separadas. Nada detecta que ambos estén activos ni concilia su comportamiento, así que una tienda debería elegir uno.
- La disponibilidad de los paquetes se actualiza en un ciclo de seis horas y no cuando cambia el stock de los componentes, así que un paquete puede aparecer como disponible hasta seis horas después de que se agotaron sus componentes. Lo que de verdad evita vender de más es la nueva comprobación del carrito.
- No hay ningún filtro para el precio de los paquetes, así que un descuento que no se puede expresar con los tres tipos requiere modificar el módulo.
- Borrar un paquete no afecta a los pedidos ya hechos, que conservan su propia copia de la estructura del paquete.
