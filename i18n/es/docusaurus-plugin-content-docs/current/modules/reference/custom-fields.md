---
id: custom-fields
title: "Campos personalizados de producto"
description: "Datos de producto que completa la tienda y no el cliente: un ISBN, un material, un código de proveedor. Se definen una vez, se fijan por producto o variación y se pueden buscar por REST."
keywords:
  - woocommerce custom fields
  - product attributes
  - product metadata
  - searchable product fields
format: md
---
## Descripción general {#overview}

El módulo Campos personalizados de producto agrega a los productos campos estructurados que pertenecen a la propia tienda: un ISBN, un material, un período de garantía, un código de proveedor. A diferencia de [Complementos de producto](/modules/reference/addons), no son preguntas que se le hacen al cliente ni cambian el precio: son atributos del producto, y los completa quien lo edita.

Un campo se define una vez, con una clave, un tipo y sus reglas de validación, y luego se completa en cada producto desde un panel de la pantalla de edición del producto. Los valores se pueden mostrar en la página del producto y hacerse buscables con la consulta REST de productos de WooCommerce.

Está pensado para tiendas cuyo catálogo tiene datos para los que WooCommerce no tiene un campo.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `custom-fields` |
| Nivel | Premium |
| Clave de autorización | `custom-fields` |
| Pestaña de administración | `custom-fields` |
| Opción de activación | `aiowc_module_enabled_custom-fields` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo y se cargan los valores predeterminados.

`registerHooks()` termina antes de tiempo cuando la licencia no autoriza `custom-fields`. Las rutas REST y el panel de edición del producto siempre se registran; los dos controladores opcionales solo se registran cuando su ajuste está activado.

## Ajustes {#settings}

Se guardan juntos en la fila de opciones `aiowc_cf_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `allow_frontend_display` | `true` | Si los campos marcados para mostrarse se imprimen en la página del producto. |
| `search_custom_fields` | `true` | Si los campos marcados como buscables se incluyen en la consulta REST de productos de WooCommerce. |

Cada ajuste activa o desactiva un controlador completo, así que desactivar uno quita sus hooks de la solicitud en lugar de ocultar la salida después.

## Campos {#fields}

Una definición de campo tiene:

| Campo | Significado |
| --- | --- |
| `name`, `label` | El nombre interno y la etiqueta que ve quien completa el campo. |
| `field_key` | La clave estable con la que se guarda y se consulta el valor. |
| `field_type` | El control que se usa. De forma predeterminada, `text`. |
| `options` | Las opciones, en los tipos de campo que las tienen. |
| `validation_rules` | Las reglas que se aplican a un valor enviado. |
| `is_searchable` | Si el valor participa en la búsqueda de productos. |
| `is_frontend_display` | Si el valor se muestra en la página del producto. Activado de forma predeterminada. |
| `scope` | A qué se asocia el campo. De forma predeterminada, `product`. |
| `applies_to` | Limita el campo a ciertos productos o categorías. |
| `sort_order` | El orden en que aparecen los campos en el panel de edición. |

Un valor se guarda por producto y, opcionalmente, por variación, así que un producto variable puede tener un valor distinto en cada variación.

## Pantalla de administración {#admin-screen}

La pestaña **Campos personalizados** define los campos: permite crearlos, editarlos, eliminarlos y editarlos en bloque. Los valores se completan en otro lugar: el módulo agrega su propia pestaña y su panel a la **pantalla de edición del producto** de WooCommerce, y guarda lo que se escribe ahí en `woocommerce_process_product_meta`.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/custom-fields` | Todas las definiciones de campo. | `manage_woocommerce` | – |
| POST | `/custom-fields` | Crear una definición de campo. | `manage_woocommerce` | `name`, `key`, `label`, `field_type` |
| PATCH | `/custom-fields/{id}` | Actualizar una definición de campo. | `manage_woocommerce` | `id` |
| DELETE | `/custom-fields/{id}` | Eliminar una definición de campo y sus valores. | `manage_woocommerce` | – |
| POST | `/custom-fields/bulk` | Aplicar una acción a varias definiciones a la vez. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/custom-fields/settings` | Leer y escribir los ajustes del módulo. | `manage_woocommerce` | – |
| GET | `/products/{id}/fields` | Los valores de los campos de un producto. | Pública, con límite de solicitudes | `id` |
| PUT | `/products/{id}/fields` | Escribir los valores de los campos de un producto. | `edit_products` | `id` |

La ruta de escritura requiere `edit_products` en lugar de `manage_woocommerce`, así que alguien con permiso para editar productos puede completar los valores de los campos sin recibir la gestión completa de la tienda.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_product_data_tabs` | Agrega la pestaña de campos personalizados a la pantalla de edición del producto. |
| `woocommerce_product_data_panels` | Muestra los campos en esa pestaña. |
| `woocommerce_process_product_meta` | Guarda los valores escritos cuando se guarda el producto. |
| `woocommerce_product_meta_end` | Imprime los valores visibles en la página del producto. |
| `woocommerce_rest_product_object_query` | Amplía la consulta REST de productos para que se pueda filtrar por los campos buscables. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_custom_fields` | Las definiciones de campo: nombre, clave, etiqueta, tipo, opciones, reglas de validación, indicadores de búsqueda y de visualización, ámbito, segmentación, orden. |
| `{prefix}aiowc_custom_field_values` | Los valores: el campo, el producto, opcionalmente la variación, y el valor en sí. |

## Tareas en segundo plano {#background-jobs}

Este módulo no programa tareas en segundo plano.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | Se activa o se desactiva el módulo. |

## Límites de la autorización {#entitlement-limits}

`custom-fields` es un permiso de sí o no, sin tope en la cantidad de definiciones o valores.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- Eliminar una definición de campo borra también sus valores guardados; no se archivan ni se exportan antes.
- `is_searchable` solo llega a la consulta **REST** de productos de WooCommerce. No amplía el buscador normal de la tienda, así que un comprador que escribe en la búsqueda del sitio no necesariamente encuentra un campo marcado como buscable.
- El módulo no ofrece ningún filtro para agregar un tipo de campo o una regla de validación propios.
- No se pueden completar en bloque: los valores se escriben producto por producto en la pantalla de edición, o un producto a la vez mediante REST.
