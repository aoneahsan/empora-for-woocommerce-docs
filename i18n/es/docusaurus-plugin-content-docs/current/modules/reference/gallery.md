---
id: gallery
title: "Galería de producto: video y vistas de 360°"
sidebar_label: "Galería de producto"
description: "Cambie la galería de producto de WooCommerce por una que admite video y vistas de 360 grados, con su propio orden y texto alternativo y un diseño que usted elige por producto."
keywords:
  - woocommerce product gallery
  - product video
  - 360 product view
  - gallery layout
format: md
---
## Descripción general {#overview}

El módulo Galería de producto reemplaza la galería de producto de WooCommerce por una que también admite videos y elementos de 360 grados, mantiene su propio orden y texto alternativo, y permite un diseño distinto en cada producto. Las URL de YouTube y Vimeo se convierten en un reproductor incrustado y una miniatura.

Está pensado para tiendas cuyos medios de producto son más que una fila de fotos: un video de demostración junto a las fotografías, una vista giratoria, un diseño en un producto distinto del de los demás.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `gallery` |
| Nivel | Premium |
| Clave de autorización | `gallery` |
| Pestaña de administración | `gallery`, en **Experiencia de producto** |
| Opción de activación | `aiowc_module_enabled_gallery` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo, se cargan los valores predeterminados y se programa la tarea de limpieza de miniaturas.

## Ajustes {#settings}

Valores predeterminados de toda la tienda, guardados juntos en la fila de opciones `aiowc_gal_settings`; las opciones antiguas por clave `aiowc_gal_<key>` se migran en la primera lectura.

| Nombre en la API | Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- | --- |
| `enableZoom` | `enable_zoom` | `true` | Zoom en la imagen principal. |
| `enableLightbox` | `enable_lightbox` | `true` | Abrir los medios en un lightbox. |
| `enableVideo` | `enable_video` | `true` | Permitir videos en la galería. |
| `enable360` | `enable_360` | `false` | Permitir elementos de 360 grados. |
| `thumbnailPosition` | `thumbnail_position` | `bottom` | Dónde va la tira de miniaturas: `bottom`, `top`, `left` o `right`. |
| `galleryLayout` | `gallery_layout` | `slider` | Diseño predeterminado de toda la tienda. |
| `zoomType` | `zoom_type` | `inner` | `inner`, `window` o `lens`. |
| `lightboxAnimation` | `lightbox_animation` | `fade` | `fade`, `slide` o `zoom`. |
| `videoAutoplay` | `video_autoplay` | `false` | Si un video incrustado se reproduce solo. |
| `thumbnailsPerRow` | `thumbnails_per_row` | `4` | Miniaturas por fila en la tira. |

Un producto puede reemplazar el diseño, y tener sus propias opciones, mediante las rutas de ajustes por producto; esas filas están en una tabla aparte, con una clave única por producto.

## Elementos multimedia {#media-items}

Cada elemento pertenece a un producto y lleva un tipo, la URL del medio, una URL de miniatura opcional, un texto alternativo, un orden y un bloque JSON de opciones. El tipo es `image`, `video` o `360`, y lo impone la definición de la columna.

Las URL de video se interpretan para YouTube (en sus formas watch, embed, enlace corto y Shorts) y para Vimeo. El servicio obtiene el ID del video, genera el código para incrustarlo con el tamaño pedido y con reproducción automática opcional, y resuelve una miniatura para el elemento.

## Pantallas de administración {#admin-screens}

### Pestaña de administración del plugin {#plugin-admin-tab}

La pestaña **Galería** contiene el formulario de ajustes de toda la tienda: diseño, posición y cantidad de miniaturas, zoom activado o no y su tipo, lightbox activado o no y su animación, compatibilidad con videos y 360 grados, y reproducción automática de videos. Guarda mediante la ruta de ajustes.

### Pantalla de edición del producto {#product-edit-screen}

El módulo agrega una caja meta **Galería de producto mejorada** a la columna lateral del editor de productos, con los medios del producto y controles para agregar, quitar y elegir el diseño de ese producto. Guarda en `save_post_product`.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y requieren `manage_woocommerce` (además de un nonce REST en las solicitudes autenticadas por cookie), excepto la lectura de los medios del producto, que es abierta y tiene un límite de 120 solicitudes por minuto.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/gallery/products/{product_id}/media` | Los elementos de la galería del producto. Lectura abierta. | `product_id` |
| POST | `/gallery/products/{product_id}/media` | Agregar un elemento; acepta `media_type`, `thumbnail_url`, `alt_text`, `sort_order`. | `product_id`, `media_url` |
| PUT / PATCH / POST | `/gallery/media/{id}` | Actualizar la URL, la miniatura, el texto alternativo o la posición de un elemento. | `id` |
| DELETE | `/gallery/media/{id}` | Eliminar un elemento. | `id` |
| PUT / PATCH / POST | `/gallery/products/{product_id}/reorder` | Reordenar los elementos de un producto. | `product_id`, `order` |
| GET | `/gallery/products/{product_id}/settings` | Leer los ajustes de galería propios del producto. | `product_id` |
| POST | `/gallery/products/{product_id}/settings` | Actualizarlos; acepta `layout`. | `product_id` |
| GET | `/gallery/settings` | Leer los ajustes de toda la tienda de arriba. | – |
| POST | `/gallery/settings` | Actualizar los ajustes de toda la tienda de arriba. | – |

## Integración con WooCommerce {#woocommerce-integration}

Los controladores de la tienda se omiten dentro de `wp-admin`, y el controlador de administración solo se ejecuta ahí.

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `wp_enqueue_scripts` | 10 | Carga los archivos de la galería. |
| `woocommerce_single_product_image_thumbnail_html` | 10 | Filtra el marcado de las miniaturas propio de WooCommerce. |
| `woocommerce_before_single_product_summary` | 5 | Reemplaza la galería predeterminada por la de este módulo. |
| `add_meta_boxes` | 10 | Agrega la caja meta de la galería al editor de productos. |
| `save_post_product` | 10 | Guarda la caja meta. |
| `admin_enqueue_scripts` | 10 | Carga los archivos de la caja meta. |

El módulo no registra ningún shortcode ni ningún bloque.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_gallery_media` | Elementos de la galería: producto, tipo (`image`, `video`, `360`), URL del medio, URL de la miniatura, orden, texto alternativo, opciones en JSON. |
| `{prefix}aiowc_gallery_settings` | Diseño y opciones por producto, una fila por producto. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | Tarea |
| --- | --- | --- | --- |
| `aiowc_gallery_thumbnail_cleanup` | 24 horas | `aiowc-gallery` | Quita las miniaturas generadas a las que ya no hace referencia ningún elemento de la galería. |

## Límites de la autorización {#entitlement-limits}

`gallery` es un permiso de sí o no, sin tope por parte de la licencia en elementos multimedia ni en productos. `thumbnailsPerRow` es un ajuste de presentación, no un límite de cuántos medios puede tener un producto.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad.
