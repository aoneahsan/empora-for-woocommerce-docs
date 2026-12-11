---
id: import-export
title: "Importación y exportación de productos"
description: "Importe y exporte productos en CSV o XML mediante trabajos por lotes: los campos básicos en el plan Free y todos los campos con variaciones en un plan de pago, con validación por fila, un registro y asignaciones de columnas reutilizables."
keywords:
  - woocommerce product import
  - csv export
  - xml product feed
  - catalogue migration
format: md
---
## Descripción general {#overview}

El módulo Importación y exportación de productos mueve productos hacia dentro y hacia fuera de una tienda en CSV o XML. Cada archivo subido se convierte en un trabajo; el trabajo se procesa por lotes, cada fila se valida y se escribe mediante la API de productos de WooCommerce, con un registro por fila. Las asignaciones de columnas se pueden detectar a partir de los encabezados del propio archivo y guardarse para reutilizarlas.

Está pensado para migrar catálogos y hacer mantenimiento masivo: importar el feed de un proveedor, sacar una copia del catálogo, pasar un catálogo a otra tienda, y repetir cualquiera de esas tareas sin volver a describir las columnas cada vez.

## Lo que mueve cada plan {#what-each-plan-moves}

| | Plan Free y la versión de WordPress.org | Cualquier plan de pago, versión premium |
| --- | --- | --- |
| Campos | 12: `id`, `type`, `sku`, `name`, `status`, `short_description`, `description`, `regular_price`, `sale_price`, `stock_quantity`, `stock_status`, `categories` | Los 50, abajo |
| Variaciones | No se exportan | Una fila cada una, justo después de su producto padre |
| Productos exportados | Todos los estados excepto la papelera: publicado, programado, borrador, pendiente y privado | Igual |
| Una columna de importación fuera del plan | Se omite; la fila se guarda igual | Se lee |
| Ejecuciones por mes | Sin tope | Sin tope |

Los 50 campos, en el orden en que los escribe una exportación: `id`, `type`, `sku`, `global_unique_id` (GTIN, UPC, EAN o ISBN, en WooCommerce 9.2 y posteriores), `name`, `slug`, `parent`, `status`, `featured`, `catalog_visibility`, `short_description`, `description`, `regular_price`, `sale_price`, `date_on_sale_from`, `date_on_sale_to`, `tax_status`, `tax_class`, `manage_stock`, `stock_quantity`, `stock_status`, `low_stock_amount`, `backorders`, `sold_individually`, `virtual`, `downloadable`, `downloads`, `download_limit`, `download_expiry`, `weight`, `length`, `width`, `height`, `shipping_class`, `categories`, `tags`, `brands`, `images`, `attributes`, `default_attributes`, `upsells`, `cross_sells`, `grouped_products`, `product_url`, `button_text`, `purchase_note`, `reviews_allowed`, `menu_order`, `date_created`, `meta`.

Cómo se escriben los campos más difíciles, para poder preparar un archivo a mano:

- **Productos vinculados** (`parent`, `upsells`, `cross_sells`, `grouped_products`) por SKU, o `id:123` para un producto que no tiene SKU. Un vínculo a un producto que la tienda todavía no tiene se omite, así que ponga los productos padre antes que sus variaciones.
- **Categorías** como rutas, `Clothing > Shirts`; una categoría que falta se crea bajo el padre correcto.
- **Atributos** como JSON: una lista de `{name, taxonomy, options, visible, variation}` en un producto, y un objeto de atributo a valor en una variación (`{"pa_colour": "red"}`). Un atributo global que la tienda no tiene se crea.
- **Descargas** como una lista JSON de `{name, file}`; WooCommerce sigue comprobando cada archivo contra sus directorios de descarga aprobados.
- **Campos personalizados** (`meta`) como un objeto JSON. Las claves que empiezan con guion bajo guardan el estado interno de otros plugins y no se exportan ni se importan.
- **Campos de sí/no** como `yes` o `no`; las fechas, en ISO 8601.

Las cifras de ventas y las valoraciones no se mueven: describen pedidos y reseñas, no el producto.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `import_export` |
| Nivel | Free (los campos básicos); un plan de pago mueve todos los campos |
| Clave de autorización | `import_export` |
| Pestaña de administración | `import-export`, en **Operaciones** |
| Opción de activación | `aiowc_module_enabled_import_export` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se carga la fila de ajustes con sus valores iniciales y se programa la tarea de limpieza.

## Ajustes {#settings}

Se guardan en la fila de opciones `aiowc_ie_settings`.

| Clave | Valor predeterminado | Significado |
| --- | --- | --- |
| `default_format` | `csv` | El formato que se ofrece primero. |
| `batch_size` | `50` | Filas procesadas por lote, tanto por la tarea como por la ruta de procesamiento. |
| `enable_scheduled_imports` | `false` | Indicador guardado. En esta versión, ninguna vía de importación programada lo lee. |
| `import_images` | `true` | Si una importación descarga las imágenes de los productos. |
| `update_existing` | `true` | Si un producto que coincide se actualiza en lugar de omitirse. |
| `export_fields` | `id`, `name`, `sku`, `regular_price`, `sale_price`, `stock_quantity`, `categories` | Los campos que incluye una exportación de forma predeterminada. |

## Formatos y archivos {#formats-and-files}

Solo se aceptan archivos subidos con extensión `.csv` o `.xml`; cualquier otro se rechaza. Las exportaciones se escriben como `export-<jobId>-<hash>.<format>`, también en CSV o XML, en una carpeta protegida dentro de uploads; el hash evita que se pueda adivinar el nombre en un servidor que ignora `.htaccess`.

## Cómo se ejecuta un trabajo {#how-a-job-runs}

1. `POST /import-export/import` sube el archivo, lo valida, cuenta sus filas y crea una fila de trabajo con el formato, la ruta, el total de filas, la asignación de columnas y las opciones.
2. `POST /import-export/jobs/{id}/process` procesa un lote de `batch_size` filas y devuelve el nuevo estado del trabajo.
3. El primer lote se programa al crear el trabajo y, mientras el estado siga siendo `processing`, la tarea en segundo plano se vuelve a programar para el siguiente, así que un trabajo termina aunque la pantalla de administración no esté abierta.
4. `GET /import-export/jobs/{id}` informa el progreso; `GET /import-export/jobs/{id}/logs` devuelve el registro por fila; `GET /import-export/jobs/{id}/download` devuelve una exportación terminada.

Las exportaciones siguen el mismo esquema mediante `POST /import-export/export`.

## Asignaciones {#mappings}

`POST /import-export/detect-mapping` lee los encabezados de un archivo y propone una asignación a los campos del producto. Una asignación se puede guardar, listar y eliminar, así que el mismo archivo de un proveedor se puede volver a importar sin rehacer el trabajo con las columnas.

## Pantalla de administración {#admin-screen}

La pestaña **Importar/exportar** lleva todo el proceso: subir un archivo, revisar la asignación detectada, iniciar una importación o una exportación, seguir la lista de trabajos y administrar las asignaciones guardadas y los ajustes.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y requieren `manage_woocommerce`, además de un nonce REST en las solicitudes autenticadas por cookie. Igual que las rutas de edición masiva, estas devuelven sus datos directamente, sin envolverlos en la estructura de respuesta compartida.

| Método | Ruta | Propósito |
| --- | --- | --- |
| POST | `/import-export/import` | Subir un archivo y crear un trabajo de importación. El archivo se envía como `file`. |
| POST | `/import-export/export` | Crear un trabajo de exportación. |
| POST | `/import-export/detect-mapping` | Proponer una asignación de columnas a partir de los encabezados de un archivo. |
| GET | `/import-export/fields` | Los campos de producto disponibles para asignar o exportar. |
| GET | `/import-export/jobs` | Listar los trabajos. |
| GET | `/import-export/jobs/{id}` | Leer el estado y el progreso de un trabajo. |
| POST | `/import-export/jobs/{id}/process` | Procesar el siguiente lote de ese trabajo. |
| GET | `/import-export/jobs/{id}/logs` | El registro por fila de ese trabajo. |
| GET | `/import-export/jobs/{id}/download` | Descargar una exportación terminada. |
| GET | `/import-export/mappings` | Listar las asignaciones guardadas. |
| POST | `/import-export/mappings` | Guardar una asignación. |
| DELETE | `/import-export/mappings/{id}` | Eliminar una asignación. |
| GET | `/import-export/settings` | Leer los ajustes de arriba. |
| POST | `/import-export/settings` | Actualizar los ajustes de arriba. |

Ninguna de estas rutas declara argumentos individuales; los datos se leen del cuerpo JSON, de la cadena de consulta o del archivo subido.

## Integración con WooCommerce {#woocommerce-integration}

El módulo no registra ningún hook en la tienda, ningún shortcode ni ningún bloque. Los productos se leen y se escriben mediante la API de productos de WooCommerce, así que una importación respeta la validación propia de WooCommerce y una exportación refleja lo que informa WooCommerce, no las filas en bruto de la base de datos.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_import_jobs` | Trabajos: tipo, formato, ruta del archivo, filas totales y procesadas, asignación, opciones y estado. |
| `{prefix}aiowc_import_mappings` | Asignaciones de columnas guardadas. |
| `{prefix}aiowc_import_logs` | Una fila por cada fila procesada, con su resultado. |

## Tareas en segundo plano {#background-jobs}

| Hook | Programación | Tarea |
| --- | --- | --- |
| `aiowc_ie_process_import` | Acción única que se reprograma sola | Procesa un lote de importación y luego se vuelve a programar mientras el trabajo sigue en proceso. |
| `aiowc_ie_process_export` | Acción única que se reprograma sola | Lo mismo para las exportaciones. |
| `aiowc_ie_cleanup` | Cada día | Borra los archivos subidos y exportados con más de 7 días, y las filas de registro con más de 30 días. Las dos antigüedades están fijadas en la tarea; no son ajustes. |

## Límites de la autorización {#entitlement-limits}

`import_export` está activado en todos los planes, y ningún plan limita cuántas ejecuciones hace; el único límite de un trabajo es `batch_size` por lote. Lo que decide el plan es el conjunto de campos de la tabla de arriba.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas; en los demás casos, indica que funciona con normalidad.
