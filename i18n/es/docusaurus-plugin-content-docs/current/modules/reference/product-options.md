---
id: product-options
title: "Opciones de producto: conjuntos reutilizables"
sidebar_label: "Opciones de producto"
description: "Un conjunto de opciones, como Grabado o Enmarcado, asignado a muchos productos, categorías o etiquetas, con campos condicionales, archivos y precios fijos o por fórmula."
keywords:
  - woocommerce product options
  - option sets
  - configurable products
  - formula pricing
format: md
---
## Descripción general {#overview}

El módulo Opciones de producto agrupa campos configurables en **conjuntos de opciones** que se asignan a productos, categorías, etiquetas o a todo a la vez. Mientras que [Complementos de producto](/modules/reference/addons) define cada campo por separado, un conjunto de opciones es un paquete reutilizable (“Grabado”, “Envoltura para regalo”, “Enmarcado”) que se asigna donde corresponda y se edita en un solo lugar.

Los campos de un conjunto se guardan en JSON en el propio conjunto, junto con su lógica condicional, así que agregar un campo a un conjunto cambia todos los productos a los que está asignado. El precio admite un importe fijo, un porcentaje y una **fórmula** que se evalúa con el precio del producto y el valor introducido.

Está pensado para tiendas en las que la misma configuración se repite en todo el catálogo.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `product_options` |
| Nivel | Premium |
| Clave de autorización | `product_options` |
| Pestaña de administración | `product-options` |
| Opción de activación | `aiowc_module_enabled_product_options` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo y se programa la tarea de limpieza de archivos.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica la barrera de la autorización de forma centralizada antes de llamarlo.

## Ajustes {#settings}

Dos ajustes de subida de archivos para toda la tienda viven en un solo paquete, en la opción `aiowc_popt_settings`, que se crea con sus valores iniciales en la primera carga:

| Clave | Valor predeterminado | Qué hace |
| --- | --- | --- |
| `max_upload_mb` | `5` | El archivo más grande que puede subir un comprador, de 1 a 50 MB. La regla `max_size` propia de un campo se sigue aplicando dentro de ese límite. |
| `allow_pdf_uploads` | `true` | Si PDF está en la lista de tipos aceptados, junto a los tipos de imagen. |

Se editan en la pestaña **Ajustes** de la pantalla de administración, o mediante `/product-options/settings`. Todo lo demás se configura en cada conjunto de opciones; vea *Subidas de archivos* más abajo para saber cómo se aplican los dos filtros por encima.

## Conjuntos de opciones {#option-sets}

| Campo | Significado |
| --- | --- |
| `name`, `slug` | Cómo se llama el conjunto y su identificador estable. |
| `description` | Una nota interna. |
| `is_global` | Si el conjunto se aplica a todos los productos, sin importar las asignaciones. |
| `priority` | El orden en que se aplican los conjuntos cuando varios llegan a un mismo producto. |
| `status` | `draft`, `active` o `archived`. **Un conjunto nuevo es `draft` de forma predeterminada.** |
| `fields` | Los campos del conjunto, guardados en JSON. |
| `conditional_logic` | Reglas que muestran u ocultan campos según otras respuestas, guardadas en JSON. |

Un conjunto es `draft` hasta que se activa, así que crearlo y asignarlo no basta para que aparezca en la tienda.

## Asignaciones {#assignments}

Una asignación vincula un conjunto con un destino:

| `target_type` | Vincula el conjunto con |
| --- | --- |
| `product` | Un producto, por id. |
| `category` | Todos los productos de una categoría. |
| `tag` | Todos los productos que llevan una etiqueta. |
| `all` | Todos los productos. |

Las asignaciones tienen su propia prioridad, así que una asignación a nivel de producto puede ir antes que una a nivel de categoría.

## Validación de los campos {#field-validation}

Cada campo lleva reglas de validación, que se aplican cuando el cliente envía el formulario: `required`, un valor mínimo y máximo, una longitud mínima y máxima, y un `pattern` de expresión regular. A un patrón sin delimitadores se le agregan antes de usarlo, así que una expresión simple funciona tal como se escribe.

## Precios {#pricing}

| Tipo | Efecto |
| --- | --- |
| `fixed` | Suma un importe fijo. |
| `percent` | Suma un porcentaje del precio del producto. |
| `formula` | Evalúa una expresión aritmética. |

Una fórmula puede usar los marcadores `{base_price}`, `{value}` y `{qty}`, y los operadores `+`, `-`, `*`, `/` con paréntesis. El propio módulo la divide en tokens y la evalúa (**no** el evaluador de PHP), y el tokenizador solo acepta dígitos, un punto decimal, esos cuatro operadores, paréntesis y espacios, así que una fórmula no se puede usar para ejecutar código. La división entre cero da `0.0` en lugar de un error, y un valor introducido que no es numérico se trata como `0`.

## Subidas de archivos {#uploads}

Un campo de archivo envía a `/product-options/upload`. Se aceptan `image/jpeg`, `image/png`, `image/gif` e `image/webp`, además de `application/pdf` mientras `allow_pdf_uploads` está activado, hasta `max_upload_mb` (**5 MB** de forma predeterminada). La lista resultante y el límite en bytes pasan después por `aiowc_product_options_allowed_mime_types` y `aiowc_product_options_max_upload_bytes`, así que un fragmento de código todavía puede ajustar cualquiera de los dos.

Un archivo subido se registra en la sesión del visitante con un vencimiento, y un pedido lo reclama cuando se completa el pago. La tarea de limpieza borra los archivos que nunca se reclaman.

## Pantalla de administración {#admin-screen}

La pestaña **Opciones de producto** lista los conjuntos de opciones y los crea, edita, duplica y borra, edita los campos y la lógica condicional de cada conjunto y administra las asignaciones que deciden a qué productos llega un conjunto. Una pestaña **Ajustes** edita el límite de tamaño de las subidas y si se aceptan archivos PDF.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con el sobre `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/product-options/option-sets` | Todos los conjuntos de opciones. | `manage_woocommerce` | – |
| POST | `/product-options/option-sets` | Crear un conjunto de opciones. | `manage_woocommerce` | `name` |
| GET | `/product-options/option-sets/{id}` | Un conjunto de opciones. | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/product-options/option-sets/{id}` | Actualizar un conjunto. Los tres verbos están registrados. | `manage_woocommerce` | `id` |
| DELETE | `/product-options/option-sets/{id}` | Borrar un conjunto. | `manage_woocommerce` | `id` |
| POST | `/product-options/option-sets/{id}/duplicate` | Copiar un conjunto, con sus campos. | `manage_woocommerce` | `id` |
| GET | `/product-options/option-sets/{id}/assignments` | Las asignaciones del conjunto. | `manage_woocommerce` | `id` |
| POST | `/product-options/option-sets/{id}/assignments` | Vincular el conjunto con un destino. | `manage_woocommerce` | `id`, `target_type` |
| DELETE | `/product-options/assignments/{id}` | Quitar una asignación. | `manage_woocommerce` | `id` |
| GET | `/product-options/products/{id}/option-sets` | Los conjuntos que se aplican a un producto. | Público, con límite de solicitudes | `id` |
| POST | `/product-options/upload` | Subir un archivo para un campo de archivo. | Comprobación de subida | – |
| DELETE | `/product-options/upload/{fileId}` | Descartar una subida antes del pago. | Comprobación de subida | `fileId` |
| GET | `/product-options/settings` | El paquete de ajustes, con los tipos forzados y los valores acotados. | `manage_woocommerce` | – |
| POST / PUT / PATCH | `/product-options/settings` | Escribe solo las claves enviadas; responde con lo que quedó guardado. | `manage_woocommerce` | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Dibuja los campos de opciones en la página del producto. |
| `woocommerce_add_to_cart_validation` | Impide agregar al carrito si un campo obligatorio está vacío o falla una regla. |
| `woocommerce_add_cart_item_data` | Guarda las respuestas en el artículo del carrito. |
| `woocommerce_cart_item_key` | Hace que las respuestas formen parte de la identidad del artículo del carrito, así que dos copias de un mismo producto configuradas de forma distinta quedan en líneas separadas. |
| `woocommerce_before_calculate_totals` | Aplica los precios. |
| `woocommerce_get_item_data` | Muestra las respuestas en el carrito y en el pago. |
| `woocommerce_checkout_create_order_line_item` | Escribe las respuestas en la línea del pedido. |
| `woocommerce_checkout_order_processed` | Reclama para el pedido los archivos subidos. |
| `woocommerce_order_item_name` / `_meta_end` | Muestra la configuración en el pedido. |
| `woocommerce_before_order_itemmeta` | La muestra en la pantalla del pedido de la administración. |
| `wp_enqueue_scripts` | Carga los recursos de los campos de opciones. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_option_sets` | El conjunto: nombre, slug, descripción, marca de global, prioridad, estado, y sus campos y su lógica condicional en JSON. |
| `{prefix}aiowc_option_set_assignments` | Qué conjuntos llegan a qué destinos: el conjunto, el tipo y el id del destino, y una prioridad. |
| `{prefix}aiowc_uploaded_files` | Archivos a la espera de un pedido: el id del archivo, la sesión, el conjunto y el campo, el nombre original, el tamaño y el tipo MIME, el pedido que lo reclama y un vencimiento. |

Las columnas `fields` y `conditional_logic` son de tipo `JSON` de MySQL, así que este módulo necesita una base de datos que admita ese tipo.

## Tareas en segundo plano {#background-jobs}

| Hook | Tarea |
| --- | --- |
| `aiowc_product_options_file_cleanup` | Borra los archivos subidos que pasaron su vencimiento sin que ningún pedido los reclamara. |

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Propósito |
| --- | --- |
| `aiowc_product_options_max_upload_bytes` | Filtro: el límite de tamaño de las subidas en bytes, después de `max_upload_mb`. |
| `aiowc_product_options_allowed_mime_types` | Filtro: los tipos MIME aceptados. |
| `aiowc_product_options_set_created` | Se crea un conjunto de opciones. |
| `aiowc_product_options_set_updated` | Se actualiza un conjunto de opciones. |
| `aiowc_product_options_set_deleted` | Se borra un conjunto de opciones. |
| `aiowc_product_options_set_duplicated` | Se copia un conjunto de opciones. |
| `aiowc_product_options_assignment_created` | Se vincula un conjunto con un destino. |
| `aiowc_product_options_assignment_deleted` | Se quita una asignación. |
| `aiowc_product_options_delete_file` | Se descarta una subida que ningún pedido reclamó. |
| `aiowc_track_event`, `aiowc_capture_error` | Eventos del ciclo de vida del módulo y errores capturados. |

Es la superficie para integradores más completa de los módulos de configuración de productos; una tienda puede reaccionar a cada cambio de conjuntos y de asignaciones sin consultar periódicamente.

## Límites de la autorización {#entitlement-limits}

`product_options` es un permiso de sí o no, sin tope en la cantidad de conjuntos, campos o asignaciones.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- **Un conjunto de opciones nuevo se crea como borrador**, y un conjunto en borrador no se aplica en la tienda. Crear un conjunto y asignarlo no basta; además hay que activarlo, algo fácil de pasar por alto.
- Los tipos de imagen distintos de los cuatro de la lista solo se pueden agregar mediante el filtro MIME; los ajustes solo activan o desactivan PDF.
- Los ajustes no incluyen un interruptor para apagarlo solo en la tienda: el módulo está activado, con todos sus hooks, o desactivado por completo.
- Dos módulos pueden agregar campos al mismo producto, este y [Complementos de producto](/modules/reference/addons), y cada uno tiene sus propias tablas, su propia pantalla de administración y sus propios datos en la línea del pedido. Nada los concilia ni avisa de que los dos están activos.
