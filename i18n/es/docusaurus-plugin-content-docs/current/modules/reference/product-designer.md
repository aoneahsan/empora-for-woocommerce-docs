---
id: product-designer
title: "Diseñador de productos"
description: "Los clientes colocan su texto y sus imágenes dentro de las áreas de impresión que usted define. El diseño pasa del carrito al pedido con una vista previa y un archivo de producción en su sitio."
keywords:
  - woocommerce product designer
  - product personalisation
  - custom t-shirt designer
  - print areas
format: md
---
## Descripción general {#overview}

Diseñador de productos permite que un cliente personalice un producto, con texto e imágenes colocados dentro de las
áreas de impresión que usted define, antes de agregarlo al carrito. El diseño se guarda con una imagen de vista
previa, viaja con el artículo del carrito hasta el pedido y aparece en la pantalla del pedido con su vista previa y su
archivo de producción, listos para que usted los descargue.

Los archivos se quedan en su propio sitio, en la carpeta de subidas de WordPress. No se envía nada a ningún servicio
de almacenamiento externo.

Es un módulo premium. Actívelo en **Empora → Módulos** cuando su licencia incluya `product-designer`; al activarlo
se crean sus dos tablas y se programa la tarea diaria de limpieza.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `product-designer` |
| Nivel | Premium, desde el plan **Business** |
| Clave de autorización | `product-designer` |
| Opción de activación | `aiowc_module_enabled_product-designer` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

## Plantillas de producto {#product-templates}

El diseñador se activa producto por producto, mediante la plantilla de cada producto.

| Campo de la plantilla | Valores |
| --- | --- |
| Activado | Muestra el diseñador en este producto. |
| Obligatorio | El producto no se puede agregar al carrito sin un diseño. |
| Áreas de impresión | De 1 a 10 áreas, cada una con un nombre, su posición sobre la imagen del producto y su ancho y alto impresos. |
| Fuentes | Hasta 20 fuentes que los clientes pueden usar. |
| Colores de tinta | Hasta 50 colores que los clientes pueden usar. |
| Subidas | De 0 a 20 imágenes por diseño; tipos permitidos `png`, `jpg` y `svg` (PNG y JPG de forma predeterminada); de 1 a 50 MB cada una (10 de forma predeterminada). |
| Nitidez mínima | De 300 a 10,000 px (1,500 de forma predeterminada). Una imagen más pequeña se acepta con un aviso de que puede imprimirse poco nítida. |
| Formato de producción | `png300` (predeterminado), `pdf` o `svg`, registrado en la plantilla. Por ahora, el archivo de producción se guarda como PNG. |

Un diseño solo puede tener capas de texto y capas de imagen. Una capa de imagen solo puede hacer referencia a una
imagen que el propio módulo guardó, nunca a una URL externa, y cada posición se mantiene dentro de su área de
impresión.

:::note Subidas de SVG
SVG está desactivado salvo que una plantilla lo permita. Cuando está permitido, cada SVG se reconstruye a partir de
una lista de elementos y atributos de dibujo seguros: se quitan los scripts, los controladores de eventos, el
contenido incrustado y los enlaces externos, y se rechaza todo archivo que no se pueda reducir a esa forma segura.
:::

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_pd_settings`.

| Clave | Valor predeterminado | Qué hace |
| --- | --- | --- |
| `max_design_kb` | `200` | El diseño guardado más grande (de 10 a 2,048 KB). |
| `max_preview_kb` | `2048` | La imagen de vista previa más grande (de 100 a 8,192 KB). |
| `max_layers` | `50` | Capas por diseño (de 1 a 200). |
| `draft_retention_days` | `30` | Los diseños que nunca se pidieron y las imágenes subidas que ningún pedido usa se borran pasado este plazo (de 1 a 365 días). |
| `ordered_upload_retention` | `90d` | Las imágenes que el cliente subió para un pedido se borran `90d` o `1y` después de completarse el pedido, o se conservan (`never`). El diseño y su archivo de producción se conservan siempre. |

La respuesta de los ajustes también indica dónde se guardan los archivos: `uploads`.

## Dónde se guardan los archivos {#where-files-are-kept}

Los archivos se guardan en `wp-content/uploads/aiowc-designs/`, en carpetas por año y mes, con nombres aleatorios de
32 caracteres, un `.htaccess` que bloquea las solicitudes directas en Apache y un `index.php` vacío.

:::caution Servidores que ignoran .htaccess
En nginx y en otros servidores que ignoran `.htaccess`, el nombre aleatorio del archivo es lo único que impide una
descarga directa. Agregue una regla que niegue el acceso directo a `wp-content/uploads/aiowc-designs/`. Los
administradores descargan los archivos mediante rutas REST autenticadas, y las rutas de los archivos nunca se les
muestran a los clientes.
:::

## Endpoints de la API REST {#rest-api-endpoints}

| Método | Ruta | Quién | Propósito |
| --- | --- | --- | --- |
| POST | `/product-designer/designs` | Tienda, invitados incluidos | Guardar un diseño con su vista previa; devuelve una clave de diseño. |
| POST | `/product-designer/uploads` | Tienda, invitados incluidos | Subir una imagen; devuelve su clave, su tamaño, sus DPI efectivos y los avisos que haya. |
| GET | `/product-designer/uploads/{key}` | Tienda, invitados incluidos | Leer una imagen subida por su clave. |
| GET | `/product-designer/products/{id}/template` | Administrador | Leer la plantilla de un producto. |
| PUT / PATCH / POST | `/product-designer/products/{id}/template` | Administrador | Guardar la plantilla de un producto. |
| GET | `/product-designer/products` | Administrador | Productos que se pueden diseñar. |
| GET | `/product-designer/orders` | Administrador | Pedidos que incluyen diseños. |
| POST | `/product-designer/designs/{key}/production/retry` | Administrador | Volver a crear los archivos de impresión de un diseño. |
| GET | `/product-designer/orders/{order_id}/designs` | Administrador | Los diseños de un pedido. |
| GET | `/product-designer/designs/{key}/preview` | Administrador | Descargar la imagen de vista previa. |
| GET | `/product-designer/designs/{key}/production` | Administrador | Descargar el archivo de producción. |
| GET | `/product-designer/settings` | Administrador | Leer los ajustes. |
| PUT / PATCH / POST | `/product-designer/settings` | Administrador | Actualizar los ajustes. |

Las dos rutas de la tienda requieren el nonce REST de WordPress y tienen un límite de solicitudes por dirección IP.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_product_designs` | Una fila por diseño: su clave, el producto, el cliente, los datos del diseño, las rutas de los archivos, el pedido y el estado. |
| `{prefix}aiowc_product_design_uploads` | Una fila por imagen que sube un cliente: su clave, su dueño, el tipo, el tamaño y la ruta del archivo. |

## Integración con WooCommerce {#woocommerce-integration}

- La configuración del diseñador solo se carga en los productos que tienen el diseñador activado; el resto de las
  páginas no se ve afectado.
- Agregar al carrito lleva la clave del diseño. Debe pertenecer a un diseño en borrador de ese mismo producto, y un
  producto cuya plantilla exige un diseño no se deja agregar sin uno.
- En el pago, el diseño se vincula a la línea del pedido y se marca como pedido.
- La pantalla del pedido muestra la vista previa y los enlaces al archivo de producción de cada línea personalizada.
  Los pedidos se leen con la API de pedidos de WooCommerce, así que las tiendas con HPOS son compatibles.

## Tareas en segundo plano {#background-jobs}

`DraftCleanupJob` (`aiowc_product_designer_cleanup`) se ejecuta a diario, de 200 en 200 filas. Borra los borradores
vencidos y las imágenes subidas que no se usan, aplica la conservación de las imágenes de los pedidos y nunca borra un
diseño que se pidió. Se desprograma cuando se desactiva el módulo; las filas y los archivos se quedan.

## Límites de la autorización {#entitlement-limits}

La autorización es un único permiso de sí o no. Sin `product-designer`, el módulo sigue bloqueado y no se carga nada
de lo anterior.
