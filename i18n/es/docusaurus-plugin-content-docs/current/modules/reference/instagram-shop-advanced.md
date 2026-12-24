---
id: instagram-shop-advanced
title: "Integración con Instagram Shop (avanzada)"
description: "Muestre en la tienda una cuadrícula con las publicaciones de una cuenta de Instagram conectada, registre vistas y clics, y envíe productos al catálogo de Facebook en el que se apoya Instagram Shop."
keywords:
  - woocommerce instagram
  - instagram shop
  - facebook catalogue
  - social commerce
format: md
---
## Descripción general {#overview}

El módulo Instagram trae a la tienda las publicaciones recientes de una cuenta de Instagram conectada, las muestra en una cuadrícula, registra las vistas y los clics en esas publicaciones, envía los productos de WooCommerce al catálogo de Facebook en el que se apoya Instagram Shop y etiqueta un producto en una publicación, en una posición concreta.

Está pensado para tiendas que ya venden por Instagram y quieren las mismas publicaciones y el mismo catálogo en su propio sitio.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `instagram-shop-advanced` |
| Nivel | Premium |
| Clave de autorización | `instagram-shop-advanced` |
| Pestaña de administración | `instagram`, en **Integraciones** |
| Opción de activación | `aiowc_module_enabled_instagram-shop-advanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

`registerHooks()` y `onEnable()` vuelven a comprobar la autorización y terminan de inmediato si falta.

## Conexión {#connection}

El módulo se comunica con la API Graph de Facebook, versión 18.0, para las dos mitades del trabajo: `<ig_user_id>/media` para leer el feed y `<media_id>/product_tags` para etiquetar una publicación, y `<catalog_id>/products` para enviar productos al catálogo. Cada solicitud tiene un tiempo de espera de diez segundos, y una respuesta que no es 2xx se devuelve como un fallo, sin lanzar una excepción.

Los datos de conexión los aporta el dueño de la tienda y se guardan en las opciones del propio sitio, en la fila de ajustes agrupada.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_ig_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `access_token` | vacío | Credencial de Instagram Graph para leer las publicaciones y etiquetarlas. |
| `ig_user_id` | vacío | La cuenta de Instagram cuyas publicaciones se leen. |
| `facebook_access_token` | vacío | Credencial que se usa para enviar productos al catálogo. |
| `facebook_catalog_id` | vacío | El catálogo al que se envían los productos. |
| `show_feed_on_site` | `false` | Si está activado, la cuadrícula del feed se imprime en el pie de página del sitio. |
| `feed_count` | `12` | Publicaciones que se muestran de forma predeterminada; se ajusta a un valor entre 1 y 50. |
| `auto_sync_catalog` | `true` | Envía los productos al catálogo una vez al día. Desactivado, quita la tarea. |
| `auto_refresh_feed` | `true` | Trae las publicaciones nuevas cada hora. Desactivado, quita la tarea. |

Sin credenciales guardadas, el servicio de la API informa que no está configurado, y tanto la lectura como el envío se detienen sin escribir nada.

## Pantalla de administración {#admin-screen}

La pestaña **Instagram** tiene dos subpestañas. **Feed** muestra las publicaciones guardadas con sus cifras: publicaciones en el feed, y vistas y clics en 30 días. **Ajustes** reúne los datos de conexión, las opciones de visualización y las dos tareas automáticas.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`.

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/instagram/feed` | Publicaciones recientes guardadas; acepta `limit`. | – | Lectura abierta, con límite de solicitudes |
| POST | `/instagram/posts/{id}/track-click` | Sumar un clic al contador de una publicación. Responde 404 si la publicación no existe. | `id` | Escritura pública |
| POST | `/instagram/sync` | Enviar productos al catálogo de Facebook, hasta 500 por ejecución. | – | Administrar |
| POST | `/instagram/tag-products` | Etiquetar un producto en una publicación, en las coordenadas `x` e `y`. | `post_id`, `product_id` | Administrar |
| DELETE | `/instagram/tags/{id}` | Quitar una etiqueta. | `id` | Administrar |
| GET | `/instagram/analytics` | Vistas y clics en una ventana fija de 30 días. | – | Administrar |
| GET / PATCH / PUT / POST | `/instagram/settings` | Leer y escribir los ajustes del módulo. | – | Administrar |

“Administrar” significa `manage_woocommerce` más un nonce REST en las solicitudes autenticadas por cookie. Las lecturas abiertas tienen un límite de 120 solicitudes por minuto por solicitante; las escrituras públicas, de 30 por minuto, y además requieren un nonce REST.

La ventana de la analítica está fijada en 30 días en el controlador y no se puede configurar.

## Salida en la tienda {#storefront-output}

| Hook | Qué hace el módulo |
| --- | --- |
| `wp_footer` | Imprime la cuadrícula del feed, pero solo cuando `show_feed_on_site` está activado. No imprime nada dentro de `wp-admin`, ni tampoco cuando no hay publicaciones guardadas. |

La cuadrícula es una cuadrícula CSS adaptable con los estilos en línea, y se construye con las filas de publicaciones guardadas, no con una llamada en vivo a la API.

### Shortcodes {#shortcodes}

| Shortcode | Muestra |
| --- | --- |
| `[aiowc_instagram_feed count="12"]` | Una cuadrícula de publicaciones recientes. `count` se ajusta a un valor entre 1 y 50. |
| `[aiowc_instagram_post]` | Una sola publicación guardada. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_ig_posts` | Las publicaciones traídas de la cuenta, con sus contadores de vistas y clics. |
| `{prefix}aiowc_ig_products` | El estado de envío de cada producto de WooCommerce respecto al catálogo de Facebook. |
| `{prefix}aiowc_ig_tags` | Las etiquetas de producto colocadas en una publicación, con sus coordenadas. |

## Tareas en segundo plano {#background-jobs}

| Hook | Programación | Tarea |
| --- | --- | --- |
| `aiowc_instagram_refresh_feed` | Cada hora | Trae las publicaciones recientes a la tabla de publicaciones. |
| `aiowc_instagram_sync_catalog` | Diaria | Envía los productos al catálogo de Facebook. |

Las dos son eventos de WP-Cron. Cada una se programa mientras su ajuste `auto_*` está activado, y las dos se quitan al desactivar el módulo. Sin credenciales guardadas, las dos se ejecutan y se detienen sin escribir nada.

## Límites de la autorización {#entitlement-limits}

`instagram-shop-advanced` es un permiso de sí o no, sin cupo del lado de la licencia. Los topes que hay en el módulo son suyos: 500 productos por sincronización del catálogo, entre 1 y 50 publicaciones por cuadrícula y una ventana de analítica de 30 días. Por encima se aplican los límites de solicitudes de la propia API de Facebook, que el módulo no gestiona.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad.
