---
id: seo
title: "SEO y marcado de esquema"
description: "Metatítulos y metadescripciones por objeto, datos estructurados de productos, etiquetas Open Graph, un sitemap XML y redirecciones con registro de errores 404. Núcleo gratuito."
keywords:
  - woocommerce seo
  - product schema
  - open graph
  - xml sitemap
format: md
---
## Objetivo {#goal}

Dar a una tienda WooCommerce lo básico de SEO sin un plugin de SEO aparte: metatítulos y metadescripciones por
objeto, datos estructurados de productos, etiquetas Open Graph, un sitemap XML, redirecciones con registro de errores
404 y una puntuación por página que indica lo que falta.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | **Núcleo gratuito** |
| Clave de autorización | `seo` |
| Pestaña de administración | `seo` |
| Clave del módulo | `seo` |
| Prefijo de los ajustes | `aiowc_seo_` |

Es uno de los cinco módulos de este grupo que se incluyen en el nivel gratuito. Aun así, los hooks se registran solo
cuando `aiowc_module_enabled_seo` es verdadero.

## Qué hace el código {#what-the-code-does}

### Metaetiquetas y títulos {#meta-tags-and-titles}

`Frontend/MetaTagHandler.php` escribe las metaetiquetas en `wp_head` con prioridad 1 y reemplaza el título del
documento mediante `pre_get_document_title` y `document_title_parts`, ambos con prioridad 20. Los metadatos se
guardan por objeto, identificados por el tipo y el ID del objeto, así que un producto, una entrada, una página o un
término pueden tener cada uno los suyos.

### Datos estructurados {#structured-data}

`Frontend/SchemaHandler.php` escribe JSON-LD en `wp_head` con prioridad 5 y emite `Product` (con `Offer`, `Brand` y
`AggregateRating` anidados), `Organization`, `WebSite` y `BreadcrumbList`.

**Desactiva los equivalentes del propio WooCommerce** para que la página no lleve dos grafos en competencia:

```php
add_filter('woocommerce_structured_data_product', '__return_empty_array');
add_filter('woocommerce_structured_data_breadcrumblist', '__return_empty_array');
```

Conviene saberlo antes de activar el módulo junto con otro plugin de SEO que también emita el esquema de
producto.

### Sitemap {#sitemap}

Dos reglas de reescritura, agregadas en `init` y servidas en `template_redirect`:

| URL | Sirve |
| --- | --- |
| `/aiowc-sitemap.xml` | El índice de sitemaps |
| `/aiowc-sitemap-{type}-{page}.xml` | Un sitemap paginado por tipo de objeto |

Los tipos de contenido que se incluyen salen del ajuste `sitemap_post_types`. El sitemap en caché se invalida en
`save_post`, `delete_post`, `edited_term` y `delete_term`, todos con prioridad 20.

Fíjese en los nombres de archivo: este es el sitemap propio del plugin, en `aiowc-sitemap.xml`, no el
`wp-sitemap.xml` del núcleo de WordPress.

### Redirecciones y errores 404 {#redirects-and-404s}

`Frontend/RedirectHandler.php` procesa las redirecciones en `template_redirect` con prioridad 1 y registra los
errores 404 con prioridad 99. Vigila `post_updated` para que un enlace permanente modificado pueda generar una
redirección, y agrega un filtro `allowed_redirect_hosts` para que se permita un destino externo cuando haya uno
configurado. Cada fila de redirección lleva su propio `redirect_type`, así que el código de estado es por redirección
y no global.

### Puntuación {#score}

`Service/ScoreService.php` califica un objeto sobre 100 y devuelve una nota en letra. Las comprobaciones son: la
longitud del metatítulo (de 30 a 60 caracteres), la longitud de la metadescripción (de 120 a 160), la presencia de una
palabra clave principal, que la palabra clave aparezca en el título, en la descripción y en el contenido, la longitud
del contenido, una imagen destacada para compartir en redes sociales, las etiquetas Open Graph y la presencia de
enlaces internos.

## Ajustes {#settings}

Se leen con `ModuleSettings` y el prefijo `aiowc_seo_`; los valores predeterminados vienen de `SeoModule::defaults()`.
Dos de ellos se guardan como JSON.

| Ajuste | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_schema` | `true` | Emitir datos estructurados JSON-LD |
| `enable_og` | `true` | Emitir etiquetas Open Graph |
| `enable_sitemap` | `true` | Servir el sitemap XML |
| `enable_redirects` | `true` | Procesar las redirecciones y registrar los errores 404 |
| `default_og_image` | vacío | Imagen que se usa cuando un objeto no tiene una |
| `schema_organization` | JSON: nombre del sitio, URL de inicio y un logotipo vacío | El nodo `Organization` del grafo |
| `sitemap_post_types` | JSON: `["product","post","page"]` | Qué tipos cubre el sitemap |
| `auto_redirect_404` | `false` | Si un error 404 registrado se convierte automáticamente en una redirección |
| `replace_woo_schema` | `true` | Quitar los datos estructurados de producto y de ruta de navegación propios de WooCommerce, para que el esquema de este módulo sea el único |

## Pantalla de administración {#admin-screen}

Pestaña de administración `seo`. Lista los metadatos por objeto con
su puntuación, gestiona las redirecciones, muestra una vista previa del esquema de un producto, lanza la regeneración
del sitemap e incluye el formulario de ajustes.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/DatabaseSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_seo_meta` | Metatítulo, metadescripción, palabra clave principal y puntuación por objeto |
| `{prefix}aiowc_seo_redirects` | URL de origen, URL de destino y tipo de redirección |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido, y todas las rutas requieren el permiso
de administrar.

### Metadatos y puntuación {#meta-and-score}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/seo/meta` | Listar las filas de metadatos, con filtro por `object_type`, paginadas | — |
| GET | `/seo/meta/{object_type}/{object_id}` | Leer los metadatos de un objeto | — |
| POST | `/seo/meta/{object_type}/{object_id}` | Guardar los metadatos de un objeto | — |
| DELETE | `/seo/meta/{object_type}/{object_id}` | Borrar los metadatos de un objeto | — |
| GET | `/seo/score/{object_type}/{object_id}` | La puntuación y el detalle de cada comprobación de un objeto | — |
| GET | `/seo/overview` | Cifras agregadas para el resumen de la administración | — |

### Redirecciones {#redirects}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/seo/redirects` | Listar las redirecciones, paginadas | — |
| POST | `/seo/redirects` | Crear una redirección; `redirect_type` es opcional | `source_url`, `target_url` |
| PUT / PATCH / POST | `/seo/redirects/{id}` | Actualizar una redirección | — |
| DELETE | `/seo/redirects/{id}` | Borrar una redirección | — |

### Esquema, sitemap y ajustes {#schema-sitemap-and-settings}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/seo/schema/preview/{product_id}` | El JSON-LD que se emitiría para un producto | — |
| POST | `/seo/sitemap/regenerate` | Reconstruir el sitemap ahora | — |
| GET | `/seo/settings` | Leer los ajustes | — |
| PUT / PATCH / POST | `/seo/settings` | Actualizar los ajustes | — |

## Integración con WordPress y WooCommerce {#wordpress-and-woocommerce-integration}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `wp_head` | 1 | Metaetiquetas y Open Graph |
| `wp_head` | 5 | Datos estructurados JSON-LD |
| `pre_get_document_title` | 20 | Reemplaza el título del documento |
| `document_title_parts` | 20 | Ajusta las partes del título |
| `woocommerce_structured_data_product` | — | Se vacía, para que WooCommerce no emita también el esquema de producto |
| `woocommerce_structured_data_breadcrumblist` | — | Se vacía; lo mismo para las migas de pan |
| `template_redirect` | 1 | Aplica la redirección que coincida |
| `template_redirect` | 99 | Registra un error 404 |
| `post_updated` | 10 | Detecta un cambio de enlace permanente |
| `init` | — | Agrega las dos reglas de reescritura del sitemap |
| `query_vars` | — | Registra `aiowc_sitemap` y `aiowc_sitemap_page` |
| `save_post` / `delete_post` / `edited_term` / `delete_term` | 20 | Invalida el sitemap en caché |

No se registra ningún shortcode ni ningún bloque.

## Tareas en segundo plano {#background-jobs}

Las dos se ejecutan con Action Scheduler en el grupo `aiowc-seo`.

| Hook | Programación | Propósito |
| --- | --- | --- |
| `aiowc_seo_sitemap_regenerate` | A diario, desde la medianoche | Reconstruye el sitemap |
| `aiowc_seo_score_recalculate` | Cada semana, desde la medianoche del domingo | Recalcula las puntuaciones de los objetos |

## Límites de la autorización {#entitlement-limits}

`seo` es una autorización del nivel gratuito, así que el módulo está disponible sin una licencia premium. No hay ningún
tope implementado en filas de metadatos, redirecciones ni entradas del sitemap; el tamaño del sitemap se resuelve con
paginación.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
