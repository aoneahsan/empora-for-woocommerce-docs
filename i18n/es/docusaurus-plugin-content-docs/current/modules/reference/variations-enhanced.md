---
id: variations-enhanced
title: "Variaciones de producto mejoradas"
description: "Muestras en lugar de los desplegables de atributos, el precio, el stock y la descripción de la variación elegida debajo del formulario, y edición masiva de variaciones."
keywords:
  - woocommerce variation swatches
  - variable products
  - bulk edit variations
  - colour swatches
format: md
---
## Descripción general {#overview}

El módulo Variaciones hace tres cosas con los productos variables de WooCommerce: reemplaza los desplegables de atributos por muestras, presenta el precio, el stock y la descripción de la variación elegida debajo del formulario de variaciones, y permite editar los campos de las variaciones de forma masiva en lugar de una por una.

Está pensado para tiendas cuyos productos varían por color, material o talla, donde una fila de recuadros de color se entiende mejor que un `<select>`, y cuyo catálogo tiene tantas variaciones que editarlas una por una no es práctico.

Las muestras se vinculan a los **términos** de atributo, no a los productos, así que una sola definición de muestra sirve para todos los productos que usan ese término.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `variations-enhanced` |
| Nivel | Premium |
| Clave de autorización | `variations-enhanced` |
| Pestaña de administración | `variations-enhanced`, en **Experiencia de producto** |
| Opción de activación | `aiowc_module_enabled_variations-enhanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo y se cargan los valores predeterminados. Al desinstalarlo se eliminan las tablas y se borra la fila de ajustes. `registerHooks()` termina de inmediato cuando la licencia no autoriza `variations-enhanced`.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_ve_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_swatches` | `true` | Registrar el generador de muestras. Desactivado, los desplegables de WooCommerce quedan intactos. |
| `swatch_size` | `medium` | Clase de tamaño que se aplica a las muestras generadas. |
| `enable_tooltips` | `true` | Mostrar el texto de ayuda de una muestra al pasar el cursor. |
| `show_variation_stock` | `true` | Mostrar la disponibilidad de la variación elegida debajo del formulario. |
| `show_variation_price` | `true` | Mostrar el precio de la variación elegida debajo del formulario. |
| `enable_bulk_update` | `true` | Registrar el control de actualización masiva en la pantalla de edición del producto. |

`enable_swatches` y `enable_bulk_update` se leen una sola vez, al registrar los hooks. Cuando `show_variation_stock` y `show_variation_price` están los dos desactivados, el bloque de detalles no se imprime en absoluto.

## Tipos de muestra {#swatch-types}

| Tipo | Se muestra como | Campo usado |
| --- | --- | --- |
| `color` | Un recuadro de color. | `color_value`, que se valida como un valor hexadecimal de 3 o 6 dígitos. |
| `image` | Una miniatura. | `image_url` |
| `button` | Un botón con texto. | `button_label` |
| `label` | Una etiqueta de texto. | `button_label` |

Cada muestra lleva además un texto de ayuda opcional y un orden, y es única por la combinación del slug del atributo y el ID del término.

## Pantalla de administración {#admin-screen}

La pestaña **Variaciones de producto mejoradas** tiene dos subpestañas y existe porque las rutas de administrador del módulo no tenían quién las llamara.

**Muestras** crea, edita y borra las muestras de un atributo: `POST`, `PATCH` y `DELETE` en `/variations/swatches`.

**Datos de variación** edita los metadatos de las variaciones: `PATCH /variations/{id}/meta` para una variación y `POST /variations/bulk-update` para muchas.

Las muestras también se pueden editar donde viven los términos: el módulo agrega campos de muestra a los formularios para agregar y editar términos de cada taxonomía de atributos de producto de WooCommerce, así que una muestra de color se puede definir al crear el término del color.

## Actualización masiva {#bulk-update}

`POST /variations/bulk-update` recibe una lista de actualizaciones y aplica solo estos campos; todo lo demás que traiga una actualización se ignora:

`price`, `regular_price`, `sale_price`, `stock_quantity`, `stock_status`, `sku`, `description`, `weight`, `dimensions`, `custom_meta`.

`stock_status` acepta `instock`, `outofstock` u `onbackorder`. Los metadatos personalizados se escriben en la tabla de metadatos de variaciones propia del módulo, no en los metadatos de la entrada.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/variations/{id}/meta` | Leer los metadatos adicionales de una variación. | Lectura abierta, 120 por minuto | `id` |
| PATCH | `/variations/{id}/meta` | Escribir los metadatos adicionales de una variación. | `edit_products` | `id`, `fields` |
| POST | `/variations/bulk-update` | Aplicar los campos permitidos a muchas variaciones. | `edit_products` | `updates` |
| GET | `/variations/swatches/{attribute_slug}` | Listar las muestras de un atributo. | Lectura abierta, 120 por minuto | `attribute_slug` |
| POST | `/variations/swatches` | Crear una muestra. | `manage_woocommerce` | `attribute_slug`, `term_id`, `swatch_type` |
| PATCH | `/variations/swatches/{id}` | Actualizar una muestra. | `manage_woocommerce` | `id` |
| DELETE | `/variations/swatches/{id}` | Borrar una muestra. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/variations/settings` | Leer y escribir los ajustes del módulo. | `manage_woocommerce` | – |

Las dos rutas de escritura de datos de variación requieren `edit_products` en lugar de `manage_woocommerce`, así que un gestor de la tienda o un editor que pueda editar productos puede usarlas.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_dropdown_variation_attribute_options_html` | Reemplaza el desplegable del atributo por muestras cuando ese atributo tiene alguna. |
| `woocommerce_after_variations_form` | Imprime el bloque de precio, stock y descripción, que completa el evento `found_variation`. |
| `wp_enqueue_scripts` | Carga la hoja de estilos y el script de las muestras, solo en las páginas de producto. |
| `admin_init` | Agrega campos de muestra a los formularios de términos de cada taxonomía de atributos de producto. |
| `created_pa_*` / `edited_pa_*` | Guarda los campos de muestra junto con el término. |
| `woocommerce_product_options_general_product_data` | Dibuja el control de actualización masiva en la pantalla de edición del producto. |
| `admin_enqueue_scripts` | Carga los recursos de ese control. |

Un atributo sin muestras queda como está: el filtro devuelve sin cambios el marcado propio de WooCommerce.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_variation_swatches` | Una fila por término de atributo: tipo, color, URL de la imagen, texto del botón, texto de ayuda, orden. Única por slug del atributo más ID del término. |
| `{prefix}aiowc_variation_meta` | Metadatos adicionales por variación, como clave y valor, únicos por ID de variación más clave. |

## Tareas en segundo plano {#background-jobs}

Ninguna. El módulo no tiene trabajo programado, y `onDisable()` solo registra el evento.

## Límites de la autorización {#entitlement-limits}

`variations-enhanced` es un permiso de sí o no, sin tope numérico. No hay límite en la cantidad de muestras, variaciones o actualizaciones masivas.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo. En los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- El bloque de detalles de la variación lo completa un script en línea ligado al evento jQuery `found_variation` de WooCommerce, así que depende del formulario de variaciones predeterminado; un tema que reemplace ese formulario no lo completará.
- `swatch_size` se pasa al generador como nombre de clase; el módulo incluye una sola hoja de estilos y no valida el valor de ninguna otra forma.
