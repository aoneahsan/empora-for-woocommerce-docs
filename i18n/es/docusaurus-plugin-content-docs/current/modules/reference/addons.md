---
id: addons
title: "Complementos de producto: campos con precio"
sidebar_label: "Complementos de producto"
description: "Pida en un producto el texto de un grabado, un mensaje de regalo o un archivo, sume el precio de cada respuesta al artículo y llévela por el carrito hasta el pedido terminado."
keywords:
  - woocommerce product addons
  - product custom fields
  - product personalisation
  - addon pricing
format: md
---
## Descripción general {#overview}

Complementos de producto agrega campos extra a un producto (un texto para grabar, un mensaje de regalo, una lista desplegable de acabados, un archivo subido) y lleva las respuestas del cliente a través del carrito hasta el pedido terminado. Cada complemento puede ajustar el precio, así que el campo es a la vez una pregunta y una línea de ingresos.

Un complemento es global (se ofrece en todos los productos) o se dirige a productos y categorías concretos, con una lista de exclusiones. Las respuestas se guardan en el artículo del carrito, su precio se suma al artículo una sola vez, se le muestran al cliente en el carrito y se escriben en la línea del pedido cuando se completa el pago.

Está pensado para tiendas que venden productos configurables o personalizados.

Cada complemento se configura por separado. Para usar un mismo grupo de campos en muchos productos, vea [Opciones de producto](/modules/reference/product-options); para datos que completa la tienda y no el cliente, [Campos personalizados de producto](/modules/reference/custom-fields).

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `addons` |
| Nivel | Premium |
| Clave de autorización | `addons` |
| Pestaña de administración | `product-addons` |
| Opción de activación | `aiowc_module_enabled_addons` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programa la tarea de limpieza.

`registerHooks()` termina antes de tiempo cuando la licencia no concede `addons`. **Las rutas REST se registran antes de la comprobación de `enable_addons`**, así que apagar ese ajuste quita el comportamiento en la tienda (el formulario del producto, el precio en el carrito, la captura en el pedido) pero deja respondiendo las rutas de administración. Eso es lo que mantiene usable la pantalla de administración en una tienda que apagó la función para los clientes.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_pa_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_addons` | `true` | Interruptor de la tienda. Apagado, deja activas las rutas REST pero no registra hooks de WooCommerce. |
| `allow_file_upload` | `true` | Si los complementos de tipo archivo aceptan una subida. |
| `max_file_size` | `5242880` | Tamaño máximo de subida en bytes: 5 MB. No puede ser menor que 1024 bytes. |
| `show_price_adjustments` | `true` | Si el cambio de precio se muestra junto a cada opción en la página del producto. |

## Tipos de campo {#field-types}

`field_type` decide tanto el control que se dibuja en la página del producto como la forma de validar la respuesta. Se dibujan diez tipos (`text`, `textarea`, `number`, `checkbox`, `select`, `multi_select`, `radio`, `color`, `date` y `file`) y `text` es el tipo de respaldo para cualquier otro valor, incluido un valor guardado que no se reconoce.

| Tipo | Se valida como |
| --- | --- |
| `select`, `radio` | Debe ser una de las opciones guardadas del propio complemento. |
| `multi_select` | Cada valor enviado debe ser una de las opciones guardadas. |
| `number` | Numérico. |
| `date` | Una fecha que se pueda interpretar. |
| `color` | Un color hexadecimal de tres o seis dígitos, comparado con `#rgb`/`#rrggbb`. |
| `checkbox` | Uno de `0`, `1`, `true`, `false`, `on`, `off` o vacío. |
| todo lo demás | Se acepta como texto. `text`, `textarea` y `file` entran aquí. |

Un complemento obligatorio con la respuesta vacía se rechaza. Las reglas condicionales muestran u ocultan un complemento según la respuesta de otro campo, con los operadores `equals`, `not_equals`, `contains`, `not_empty` y `empty`.

## Precios {#pricing}

`price_adjustment_type` decide cuánto cuesta la respuesta:

| Tipo | Efecto |
| --- | --- |
| `flat` | Suma el monto fijo. |
| `percent` | Suma un porcentaje del precio del producto. |
| `per_char` | Multiplica el monto por la cantidad de caracteres escritos. |
| `none` | El complemento recoge una respuesta y no cambia ningún precio. |

Una opción individual puede llevar su propio ajuste, que se compara con el valor enviado y se usa en lugar del monto del complemento.

## Subidas de archivos {#uploads}

El archivo de un complemento se envía con el formulario de agregar al carrito y se guarda en la carpeta de archivos subidos de este mismo sitio. Un archivo más grande que `max_file_size`, o que por su contenido no sea JPEG, PNG, GIF, WebP o PDF, se rechaza con un aviso y no se agrega nada al carrito.

`allow_file_upload` se aplica tanto en la ruta de subida como donde se dibuja el formulario: con el ajuste apagado, el campo de un complemento `file` **se omite por completo** en lugar de desactivarse, porque un campo desactivado que además es obligatorio no se puede completar y bloquearía el pago.

Un archivo que llega a un pedido se conserva, y su dirección queda en la línea del pedido. El que nunca llega a un pedido se borra a los 30 días.

## Pantalla de administración {#admin-screen}

La pestaña **Complementos de producto** tiene dos pestañas propias, y la activa se guarda en la URL para que, al recargar, vuelva a ella.

- **Complementos** lista los complementos y los crea, edita y borra mediante las cuatro rutas `/addons`.
- **Subidas de archivos** es una prueba contra `/addons/upload`, para confirmar que las subidas funcionan en esta tienda.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/addons` | Listar todos los complementos. | `manage_woocommerce` | – |
| POST | `/addons` | Crear un complemento, con sus opciones. | `manage_woocommerce` | `name`, `label`, `field_type` |
| PATCH | `/addons/{id}` | Actualizar un complemento. | `manage_woocommerce` | – |
| DELETE | `/addons/{id}` | Borrar un complemento. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/addons/settings` | Leer y escribir los ajustes del módulo. | `manage_woocommerce` | – |
| GET | `/addons/for-product/{product_id}` | Los complementos que se aplican a un producto. | Pública, con límite de solicitudes | – |
| POST | `/addons/calculate-price` | Calcular el precio de una selección sin tocar el carrito. | Pública, con límite de solicitudes | `product_id`, `selections` |
| POST | `/addons/upload` | Subir un archivo para un complemento de tipo archivo. | Comprobación de subida | – |

Las dos lecturas públicas tienen un límite de solicitudes en lugar de estar abiertas sin más, porque la tienda las llama para visitantes que no iniciaron sesión.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Dibuja el formulario de complementos en la página del producto. |
| `woocommerce_add_to_cart_validation` | Rechaza el producto hasta que se respondan los complementos obligatorios. |
| `woocommerce_add_cart_item_data` | Guarda las respuestas y los archivos enviados en el artículo del carrito. |
| `woocommerce_get_cart_item_from_session` | Restaura esas respuestas cuando el carrito se reconstruye a partir de la sesión. |
| `woocommerce_before_calculate_totals` | Suma los complementos al precio de la línea una sola vez, mediante `CartPrice`. |
| `woocommerce_get_item_data` | Muestra las respuestas debajo del artículo en el carrito y en la página de pago. |
| `woocommerce_checkout_create_order_line_item` | Escribe cada respuesta en la línea del pedido con la etiqueta del complemento. |
| `woocommerce_product_data_tabs` / `_panels` | Agrega el panel de complementos a la pantalla de edición del producto. |

**Shortcode** `[aiowc_addons_for product_id="123"]` muestra una lista de solo lectura de los complementos que se aplican a un producto. No devuelve nada si falta el identificador o si no se aplica ningún complemento.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_addons` | El complemento en sí: nombre, etiqueta, tipo de campo, marcas de obligatorio y de global, segmentación por productos y categorías con exclusiones, precios, reglas condicionales, orden y marca de activo. |
| `{prefix}aiowc_addon_options` | Las opciones de un complemento de lista, de botones de opción o de selección múltiple: valor, etiqueta, su propio ajuste de precio y orden. |
| `{prefix}aiowc_addon_uploads` | Archivos que aún no están en un pedido: la dirección y cuándo se guardaron. |

La línea del pedido conserva como texto la etiqueta del complemento y la respuesta, así que cambiar más tarde el nombre de un complemento no reescribe lo que los pedidos anteriores dicen que se compró.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_addons_cleanup_uploads` | diaria | Borra los archivos de más de 30 días que nunca llegaron a un pedido. |

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva, y después de cada limpieza. |

## Límites de la autorización {#entitlement-limits}

`addons` es un permiso de todo o nada, sin tope en la cantidad de complementos u opciones. Los límites numéricos son ajustes de la tienda (el tamaño de subida), más el límite de solicitudes de las dos lecturas públicas.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- La lista de complementos no tiene acciones masivas; los complementos se crean, editan y borran uno por uno.
- Las rutas REST de los complementos se registran tanto si `enable_addons` está activado como si no, pero las dos
  rutas de lectura **públicas** (`for-product`, `calculate-price`) ahora rechazan la solicitud con `addons_disabled`
  mientras el interruptor está apagado. Las rutas de **administración** siguen disponibles a propósito: son la forma de
  volver a encender el módulo, y un interruptor que apagara su propio control ya no se podría volver a encender.
- La retención de 30 días de la tarea de limpieza es una constante de la tarea, no un ajuste.
