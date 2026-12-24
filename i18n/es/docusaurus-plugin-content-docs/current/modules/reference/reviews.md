---
id: reviews
title: "Reseñas mejoradas"
description: "Amplíe las reseñas de WooCommerce en lugar de reemplazarlas: ventajas y desventajas, valoraciones por aspecto, una marca de recomendación y fotos asociadas al comentario de WordPress."
keywords:
  - woocommerce reviews
  - verified purchase
  - review photos
  - sub-ratings
format: md
---
## Objetivo {#goal}

Ampliar las reseñas de producto del propio WooCommerce en lugar de reemplazarlas. Una reseña sigue siendo un
comentario de WordPress; este módulo le agrega datos estructurados (ventajas y desventajas, valoraciones por aspecto,
una marca de recomendación, fotos y videos, votos de utilidad y una respuesta de la tienda) y muestra un resumen de
valoraciones encima de la lista de reseñas.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | **Núcleo gratuito** |
| Clave de autorización | `reviews` |
| Pestaña de administración | `reviews` |
| Clave del módulo | `reviews` |
| Prefijo de los ajustes | `aiowc_rev_` |

Es uno de los cinco módulos de este grupo que se incluyen en el nivel gratuito; los demás son premium. Aun así, los
hooks se registran solo cuando `aiowc_module_enabled_reviews` es verdadero.

## Qué hace el código {#what-the-code-does}

- Campos adicionales agregados al formulario de reseñas de WooCommerce y guardados en `comment_post` junto al
  comentario.
- Un resumen de valoraciones que se muestra encima de la lista de reseñas del producto.
- Una insignia de compra verificada insertada en el texto de la reseña mediante el filtro `comment_text`.
- Los medios de la reseña y los botones de voto de utilidad, que se muestran después del texto de cada reseña.
- Votos de utilidad registrados por reseña, y un endpoint que devuelve las reseñas más útiles de un producto.
- Una respuesta de la tienda guardada con la reseña, con su propia marca de tiempo.
- Moderación de medios: las subidas quedan retenidas hasta su aprobación salvo que `auto_approve_media` esté
  activado, y la tienda puede listarlas, aprobarlas o borrarlas.
- Cuando se borra el comentario de una reseña, se eliminan las filas propias del módulo para esa reseña
  (`delete_comment`).

### Campos estructurados que se guardan por reseña {#structured-fields-stored-per-review}

`pros`, `cons`, `quality_rating`, `value_rating`, `features_rating` y `recommended`.

### Manejo de las subidas de medios {#media-upload-handling}

Las subidas pasan por el manejo de medios de WordPress en `wp_handle_upload()`. La comprobación del tipo se hace
sobre los bytes guardados en disco con `wp_check_filetype_and_ext()` y no sobre el `Content-Type` que envía el
cliente, y solo se aceptan `image/jpeg`, `image/png`, `image/gif`, `image/webp` y `video/mp4`. El tipo verificado
es el que se le pasa a WordPress.

## Ajustes {#settings}

Opciones individuales, cada una con el prefijo `aiowc_rev_`, registradas en el grupo `aiowc_reviews` en `admin_init`.
Los valores predeterminados vienen de `ReviewsModule::getDefaultSettings()`.

| Opción (`aiowc_rev_` + clave) | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_pros_cons` | `true` | Ofrecer los campos de ventajas y desventajas |
| `enable_sub_ratings` | `true` | Ofrecer las valoraciones de calidad, relación calidad-precio y funciones |
| `enable_recommendations` | `true` | Ofrecer la marca “Lo recomendaría” |
| `enable_voting` | `true` | Ofrecer los votos de utilidad |
| `enable_photos` | `true` | Aceptar fotos |
| `enable_videos` | `false` | Aceptar videos |
| `auto_approve_media` | `false` | Publicar los medios subidos sin moderación |
| `max_photos` | `5` | Fotos permitidas por reseña |
| `enable_reminders` | `true` | Enviar correos de recordatorio para dejar una reseña |
| `reminder_days` | `7` | Días después de un pedido en que se envía el recordatorio |
| `auto_hide_reports` | `5` | Cantidad de reportes con la que una reseña se oculta automáticamente |
| `verified_badge_only` | `false` | Mostrar solo las reseñas de compradores verificados |

## Pantalla de administración {#admin-screen}

Pestaña de administración `reviews`. Tiene tres pestañas, y la
pestaña activa se guarda en el hash de la URL con `reviewsTab`:

- **Resumen**: la actividad de las reseñas.
- **Medios de reseñas**: la cola de moderación de medios, con aprobar y borrar.
- **Ajustes**: las opciones de arriba.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/DatabaseSchema.php` en la versión de esquema `1.0.0`. La reseña en sí sigue siendo un comentario de
WordPress; estas tablas guardan solo los datos adicionales.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_reviews_meta` | Ventajas, desventajas, valoraciones por aspecto y la marca de recomendación, por ID de comentario |
| `{prefix}aiowc_reviews_votes` | Votos de utilidad y reportes |
| `{prefix}aiowc_reviews_media` | Fotos y videos subidos, con su estado de aprobación |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Estas rutas devuelven el cuerpo de la respuesta tal cual, sin el sobre compartido.

### Rutas públicas y para clientes {#public-and-customer}

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/products/{product_id}/reviews/summary` | Resumen de valoraciones de un producto | `product_id` | Lectura pública con límite de solicitudes |
| GET | `/products/{product_id}/reviews/helpful` | Las reseñas más útiles, hasta `limit` | `product_id` | Lectura pública con límite de solicitudes |
| GET | `/reviews/{id}` | Leer los datos adicionales de una reseña | `id` | Lectura pública con límite de solicitudes |
| POST | `/reviews/{id}/vote` | Emitir un voto de utilidad o un reporte; `reason` es opcional | `id`, `vote_type` | Comprobación de escritura pública |
| POST | `/reviews/{id}/meta` | Guardar ventajas, desventajas, valoraciones por aspecto y la marca de recomendación | `id` | Autor de la reseña |
| POST | `/reviews/{id}/media` | Subir una foto o un video | `id` | Autor de la reseña |

### Rutas de la tienda {#shop}

Permiso: administrador.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| POST | `/reviews/{id}/reply` | Publicar la respuesta de la tienda a una reseña | `id`, `reply` |
| GET | `/reviews/media` | Cola de medios, con filtro por `status`, hasta `limit` | — |
| POST | `/reviews/media/{id}/approve` | Aprobar un elemento multimedia | `id` |
| GET | `/reviews/summary` | Totales de valoraciones de toda la tienda | — |
| DELETE | `/reviews/media/{id}` | Borrar un elemento multimedia | `id` |
| GET | `/reviews/settings` | Leer los ajustes | — |
| POST | `/reviews/settings` | Actualizar los ajustes | — |

## Integración con WooCommerce y WordPress {#woocommerce-and-wordpress-integration}

| Hook | Efecto |
| --- | --- |
| `woocommerce_before_single_product_reviews` | Muestra el resumen de valoraciones |
| `woocommerce_product_review_comment_form_args` | Ajusta los argumentos del formulario de reseñas |
| `comment_form_before_fields` | Agrega los campos ampliados al formulario |
| `comment_post` | Guarda los campos ampliados con el comentario nuevo |
| `comment_text` | Agrega la insignia de compra verificada |
| `woocommerce_review_after_comment_text` | Muestra los medios de la reseña y los botones de voto |
| `wp_enqueue_scripts` | Carga los recursos del módulo |
| `delete_comment` | Elimina las filas del módulo de una reseña borrada |

No se registra ningún shortcode ni ningún bloque.

## Tareas en segundo plano {#background-jobs}

Las dos se ejecutan con Action Scheduler en el grupo `aiowc-reviews`.

| Hook | Programación | Propósito |
| --- | --- | --- |
| `aiowc_reviews_moderation` | Cada hora | Oculta las reseñas cuya cantidad de reportes llegó a `auto_hide_reports`; el aviso a la tienda se limita a una vez al día por reseña |
| `aiowc_reviews_send_reminders` | A diario, con la primera ejecución a las 10:00 | Envía un correo a los clientes `reminder_days` días después de su pedido para pedirles una reseña |

## Límites de la autorización {#entitlement-limits}

`reviews` es una autorización del nivel gratuito, así que el módulo está disponible sin una licencia premium.
`max_photos` es un ajuste por reseña y no un límite de la licencia, y no hay ningún tope implementado en reseñas, votos
ni en el total de medios.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
