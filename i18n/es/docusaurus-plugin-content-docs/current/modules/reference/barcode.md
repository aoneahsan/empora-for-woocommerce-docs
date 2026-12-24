---
id: barcode
title: "Códigos de barras y SKU"
description: "Guarde un código de barras en cada producto y variación de WooCommerce, genere en segundo plano los que falten y encuentre un producto a partir de un código escaneado."
keywords:
  - woocommerce barcode
  - sku management
  - barcode lookup
  - product labels
format: md
---
## Descripción general {#overview}

El módulo Código de barras le da a cada producto y variación un valor de código de barras guardado, genera en segundo plano los que faltan, encuentra un producto a partir de un código escaneado y prepara los datos de las etiquetas para imprimir.

Está pensado para tiendas que preparan y empacan su propio stock y quieren un código que puedan escanear para llegar a un producto. El módulo guarda y resuelve los _valores_ de los códigos de barras; dibujar las barras e imprimir la hoja queda a cargo del cliente que consume los datos de impresión.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `barcode` |
| Nivel | Premium |
| Clave de autorización | `barcode` |
| Pestaña de administración | `barcode`, en **Operaciones** |
| Opción de activación | `aiowc_module_enabled_barcode` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crea su tabla, se cargan los valores predeterminados y se programa la tarea que genera los códigos que faltan; al desactivarlo se cancela esa tarea.

## Simbologías compatibles {#supported-symbologies}

| Valor | Simbología |
| --- | --- |
| `code128` | Code 128. Se genera como un prefijo, una semilla numérica y un sufijo alfanumérico aleatorio. |
| `ean13` | EAN-13, construido con un prefijo seudoaleatorio entre 200 y 299 (el rango de uso interno) y un dígito de control. |
| `upc-a` | UPC-A, construido a partir de la semilla con un dígito de control. |
| `code39` | Code 39, semilla más un sufijo alfanumérico aleatorio. |

Los valores EAN-13 y UPC-A generados son códigos internos: tienen el formato correcto y un dígito de control válido, pero no están registrados en GS1 y no sirven como identificadores comerciales fuera de la tienda.

La generación es idempotente. Si el producto o la variación ya tiene una fila, se devuelve su valor existente sin cambios. Un valor nuevo que choca con una fila existente se vuelve a construir, hasta cinco intentos.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_bc_settings`; las opciones antiguas por clave, `aiowc_bc_<key>`, se migran en la primera lectura.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_barcodes` | `true` | Lo leen y escriben las rutas de ajustes, y aparece en el formulario de administración. |
| `barcode_type` | `code128` | Simbología que se usa al generar un código de barras desde la página del producto, en bloque o con la tarea. |
| `auto_generate` | `true` | Si la tarea en segundo plano completa los códigos de barras que faltan. |
| `include_variations` | `true` | Si la tarea también genera códigos para las variaciones de un producto variable. |

`enable_barcodes` se guarda y se devuelve, pero ningún código lo lee: el campo del producto, las rutas REST y la tarea se ejecutan sea cual sea su valor. Hoy, apagarlo no desactiva nada.

## Pantalla de administración {#admin-screen}

La pestaña **Código de barras** tiene tres tarjetas:

- **Ajustes**: un formulario con los cuatro ajustes de arriba, que se valida en el navegador y se guarda con la ruta de ajustes.
- **Generar para un producto**: genera y guarda un código de barras para un producto o una variación.
- **Buscar un código**: encuentra el producto al que corresponde un código.

## Pantalla de edición del producto {#product-edit-screen}

En el panel de datos del producto de WooCommerce, el módulo agrega a la pestaña **Inventario** un selector del tipo de código de barras y un campo para su valor, con un botón Generar junto al campo. El valor admite hasta 64 caracteres, y el guardado verifica su propio nonce.

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_product_options_inventory_product_data` | Muestra los campos de tipo y valor del código de barras. |
| `woocommerce_process_product_meta` | Guarda el código de barras enviado. |

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y requieren `manage_woocommerce`, más un nonce REST en las solicitudes autenticadas por cookie. El módulo no tiene rutas públicas: escanear es una acción autenticada del personal, no de un comprador.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| POST | `/barcodes/generate` | Generar y guardar un código de barras; acepta `variation_id` y `type`. | `product_id` |
| GET | `/barcodes/lookup` | Buscar un código de barras por `sku` o por `value`. | – |
| POST | `/barcodes/scan` | Resolver un código escaneado a su producto, variación, SKU, nombre y estado de stock. | `value` |
| POST | `/barcodes/print` | Preparar los datos de las etiquetas; `layout` es uno de `4x6`, `2x1`, `3x2`, `a4-sheet`, con `4x6` de forma predeterminada. | `ids` |
| GET | `/barcodes/settings` | Leer los ajustes de arriba. | – |
| PUT / PATCH / POST | `/barcodes/settings` | Actualizar los ajustes de arriba. | – |

`POST /barcodes/print` devuelve el diseño elegido y, para cada identificador solicitado, el valor del código de barras, su tipo, el nombre del producto y el SKU. No devuelve ninguna imagen ni ningún PDF.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_barcodes` | Una fila por producto o variación: el valor del código de barras, su tipo y los identificadores a los que pertenece. |

## Tareas en segundo plano {#background-jobs}

| Hook | Programación | Tarea |
| --- | --- | --- |
| `aiowc_barcodes_generate_missing` | Diaria | Termina de inmediato si `auto_generate` está apagado. Si no, genera códigos para hasta 200 productos que no tienen uno y, cuando `include_variations` está activado, para hasta 200 variaciones por producto variable. Los fallos se registran; no se lanzan como errores. |

## Límites de la autorización {#entitlement-limits}

`barcode` es un permiso de todo o nada, sin cuota por código. El único límite es el tamaño de lote de la tarea, 200 por ejecución.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando falta su tabla o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad.
