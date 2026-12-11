---
id: addons
title: "Complementos de producto"
description: "Agregue a un producto campos configurables, como un texto para grabar, un mensaje de regalo o un archivo subido, súmeles un precio en el artículo y lleve las respuestas hasta el pedido."
keywords:
  - woocommerce product addons
  - product custom fields
  - product personalisation
  - addon pricing
format: md
---
## Descripción general {#overview}

Complementos de producto agrega campos extra a un producto (un texto para grabar, un mensaje de regalo, una lista desplegable de acabados, un archivo subido) y lleva las respuestas del cliente a través del carrito hasta el pedido terminado. Cada complemento puede ajustar el precio, así que el campo es a la vez una pregunta y una línea de ingresos.

Un complemento es global (se ofrece en todos los productos) o se dirige a productos y categorías concretos, con una lista de exclusiones. Las respuestas se guardan en el artículo del carrito, se vuelven a aplicar en cada cálculo de totales, se le muestran al cliente en el carrito y se escriben en la línea del pedido cuando se completa el pago.

Está pensado para tiendas que venden productos configurables o personalizados.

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

Un complemento de archivo envía a `/addons/upload`. El servicio rechaza un archivo más grande que `max_file_size` y acepta `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `application/pdf` y `text/plain`, además de cualquier otro tipo `image/*`. El tipo MIME se vuelve a deducir a partir del nombre del archivo en lugar de confiar en el que declara la subida.

`allow_file_upload` se aplica donde se dibuja el formulario: con el ajuste apagado, el campo de un complemento `file` **se omite por completo** en lugar de desactivarse, porque un campo desactivado que además es obligatorio no se puede completar y bloquearía el pago. El ajuste controla el formulario, no la ruta; vea los límites más abajo.

Si la tienda tiene un almacenamiento de archivos conectado, la subida se le entrega mediante el filtro `aiowc_fileshub_store_file` y la acción `aiowc_fileshub_store`; si no, el archivo se guarda con el propio `wp_handle_upload()` de WordPress. La tarea de limpieza borra las subidas que nunca llegan a un pedido.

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
| GET | `/addons/for-product/{product_id}` | Los complementos que se aplican a un producto. | Pública, con límite de solicitudes | – |
| POST | `/addons/calculate-price` | Calcular el precio de una selección sin tocar el carrito. | Pública, con límite de solicitudes | `product_id`, `selections` |
| POST | `/addons/upload` | Subir un archivo para un complemento de tipo archivo. | Comprobación de subida | – |

Las dos lecturas públicas tienen un límite de solicitudes en lugar de estar abiertas sin más, porque la tienda las llama para visitantes que no iniciaron sesión.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Dibuja el formulario de complementos en la página del producto. |
| `woocommerce_add_cart_item_data` | Guarda las respuestas enviadas en el artículo del carrito. |
| `woocommerce_get_cart_item_from_session` | Restaura esas respuestas cuando el carrito se reconstruye a partir de la sesión. |
| `woocommerce_before_calculate_totals` | Aplica los ajustes de precio, con prioridad 20. |
| `woocommerce_get_item_data` | Muestra las respuestas debajo del artículo en el carrito y en la página de pago. |
| `woocommerce_checkout_create_order_line_item` | Escribe las respuestas y el monto cobrado en la línea del pedido. |
| `woocommerce_product_data_tabs` / `_panels` | Agrega el panel de complementos a la pantalla de edición del producto. |

**Shortcode** `[aiowc_addons_for product_id="123"]` muestra una lista de solo lectura de los complementos que se aplican a un producto. No devuelve nada si falta el identificador o si no se aplica ningún complemento.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_addons` | El complemento en sí: nombre, etiqueta, tipo de campo, marcas de obligatorio y de global, segmentación por productos y categorías con exclusiones, precios, reglas condicionales, orden y marca de activo. |
| `{prefix}aiowc_addon_options` | Las opciones de un complemento de lista, de botones de opción o de selección múltiple: valor, etiqueta, su propio ajuste de precio y orden. |
| `{prefix}aiowc_addon_values` | Una fila por cada respuesta guardada: el pedido y el artículo del pedido al que pertenece, el complemento y su etiqueta en ese momento, el valor y el precio aplicado. |

Una respuesta guarda `addon_label` junto con el identificador del complemento, así que cambiar más tarde el nombre de un complemento no reescribe lo que los pedidos anteriores dicen que se compró.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_addons_cleanup_uploads` | diaria | Borra los valores guardados de más de 7 días que nunca llegaron a un pedido y le pide al almacenamiento que borre el archivo. |

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_fileshub_store` | Una subida se entrega al almacenamiento de archivos. |
| `aiowc_fileshub_store_file` | Filtro: permite que el almacenamiento se quede con la subida y devuelva su URL guardada. |
| `aiowc_fileshub_delete` | La tarea de limpieza descarta una subida abandonada. |
| `aiowc_track_event` | El módulo se activa o se desactiva, y después de cada limpieza. |

## Límites de la autorización {#entitlement-limits}

`addons` es un permiso de todo o nada, sin tope en la cantidad de complementos, opciones o valores guardados. Los límites numéricos son ajustes de la tienda (el tamaño de subida), más el límite de solicitudes de las dos lecturas públicas.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- La lista de complementos no tiene acciones masivas; los complementos se crean, editan y borran uno por uno.
- Las rutas REST de los complementos se registran tanto si `enable_addons` está activado como si no, pero las dos
  rutas de lectura **públicas** (`for-product`, `calculate-price`) ahora rechazan la solicitud con `addons_disabled`
  mientras el interruptor está apagado. Las rutas de **administración** siguen disponibles a propósito: son la forma de
  volver a encender el módulo, y un interruptor que apagara su propio control ya no se podría volver a encender.
- La retención de 7 días de la tarea de limpieza es una constante de la tarea, no un ajuste.

## Cambios del 13 de septiembre de 2026 {#changed-on-2026-09-13}

Esta página indicaba antes que **`allow_file_upload` ocultaba el campo sin cerrar la ruta**, así que una
solicitud enviada directamente a `/addons/upload` se aceptaba con el ajuste apagado. Ahora el ajuste se comprueba
en la función de permisos de la ruta, que rechaza la solicitud con `addon_upload_disabled` antes de leer o guardar
ningún archivo. La ruta queda cerrada por defecto, y ocultar el campo ya no es lo único que separa el ajuste de
una subida.

Una versión anterior de esta página, publicada el mismo día, indicaba además que las dos rutas públicas de lectura
seguían respondiendo con `enable_addons` apagado. Ahora rechazan la solicitud con `addons_disabled`, por la misma
razón: el interruptor de un módulo debe controlar lo que responde el servidor, no solo lo que dibuja la tienda. Las
rutas de administración quedan excluidas a propósito.
