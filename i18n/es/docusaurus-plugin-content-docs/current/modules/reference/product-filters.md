---
id: product-filters
title: "Filtros de producto: el panel gratuito"
sidebar_label: "Filtros de producto"
description: "El panel de filtros del núcleo gratuito: precio, categoría, atributo, etiqueta, valoración y existencias, con un recuento por opción, el estado en la URL y las páginas filtradas sin indexar."
keywords:
  - woocommerce product filters
  - ajax filters
  - filter by attribute
  - faceted search
format: md
---
## Descripción general {#overview}

El módulo Filtros de producto permite que los clientes acoten la tienda por precio, categoría, atributo, etiqueta, calificación y stock. Es uno de los ocho módulos del núcleo gratuito.

Dos cosas lo distinguen de un simple widget de filtros. Los **recuentos de resultados** junto a cada opción se calculan y se guardan en caché, así que el cliente ve cuántos productos le dejaría cada opción antes de hacer clic. Y el estado del filtrado vive en la **URL**, con un prefijo de parámetro configurable, así que una vista filtrada se puede compartir, guardar en marcadores y volver a abrir.

También toma una postura deliberada ante los buscadores: las páginas filtradas **no se indexan de forma predeterminada**, que es lo correcto para evitar miles de URL casi duplicadas que compiten con la página canónica de la categoría.

Es el motor de filtrado del núcleo gratuito, disponible en todos los planes.

El módulo premium [Filtros de producto avanzados](/modules/reference/filters-advanced) es otra herramienta: conjuntos de filtros con nombre que se colocan donde usted quiera, con analítica de lo que filtran los clientes.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `product_filters` |
| Nivel | **Free**, parte del núcleo gratuito |
| Clave de autorización | `product_filters` |
| Pestaña de administración | `product-filters` |
| Opción de activación | `aiowc_module_enabled_product_filters` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo y se programa la tarea de precarga de la caché.

`registerHooks()` no hace ninguna comprobación de licencia propia; como es del nivel gratuito, la barrera de la autorización lo concede en todos los planes.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_pf_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_on_shop` | `true` | Si los filtros aparecen en la página principal de la tienda. |
| `enable_on_archives` | `true` | Si aparecen en los archivos de categorías y etiquetas. |
| `enable_ajax` | `true` | Si el filtrado actualiza la cuadrícula sin recargar la página. |
| `seo_index_filtered` | `false` | Si las páginas filtradas se pueden indexar. **Desactivado de forma predeterminada.** |
| `cache_ttl` | `3600` | Cuánto tiempo se guardan en caché los recuentos calculados, en segundos. |
| `url_param_prefix` | `pf_` | El prefijo de cada parámetro de filtro en la URL. |
| `debounce_delay` | `300` | Milisegundos de espera antes de aplicar un cambio, para que arrastrar un control deslizante no lance una solicitud por cada píxel. |
| `show_result_count` | `true` | Si se muestra el recuento junto a cada opción. |
| `show_active_filters` | `true` | Si los filtros aplicados se listan encima de los resultados. |
| `scroll_to_results` | `true` | Si la página se desplaza hasta la cuadrícula después de filtrar. |

## Preajustes de filtros {#filter-presets}

Un preajuste es una configuración de filtros guardada:

| Campo | Significado |
| --- | --- |
| `name`, `slug`, `description` | Cómo se llama el preajuste. |
| `context_type`, `context_value` | Dónde se aplica: `global` de forma predeterminada, o un contexto con nombre. |
| `filters_config` | Qué filtros ofrece, en JSON. |
| `display_config` | Cómo se presentan, en JSON. |
| `status` | `draft` de forma predeterminada. **Un preajuste nuevo no se aplica hasta que se publica.** |
| `priority` | Qué preajuste gana cuando se aplican varios. |

## Caché e invalidación {#caching-and-invalidation}

Los recuentos son costosos, así que se guardan en caché con un hash de contexto y un vencimiento, y una tarea en segundo plano los precarga.

La caché también **se invalida por eventos**, no solo por tiempo: el módulo se engancha a `woocommerce_new_product`, `woocommerce_update_product` y `woocommerce_delete_product`, además de `created_term`, `edited_term` y `delete_term`. Por eso, agregar un producto o cambiar el nombre de una categoría descarta la caché afectada, en lugar de dejar un recuento desactualizado hasta que venza.

## Tratamiento del SEO {#seo-handling}

Con `seo_index_filtered` desactivado, que es lo predeterminado, el módulo marca las páginas filtradas para que no se indexen y mantiene la URL canónica apuntando a la página sin filtrar. Si Yoast está instalado, se integra con él mediante `wpseo_canonical`, `wpseo_opengraph_url` y `wpseo_robots`, para que los dos no discrepen sobre qué es una URL filtrada.

## Pantalla de administración {#admin-screen}

La pestaña **Filtros de producto** administra los preajustes (crear, editar, duplicar, borrar), muestra un resumen, lista los atributos de producto disponibles para filtrar, muestra las estadísticas de la caché y la vacía, y edita los diez ajustes.

También tiene un endpoint de **explicación de la consulta**, que devuelve la consulta que produce una combinación de filtros. Es un diagnóstico de verdad: responde por qué un filtro devolvió lo que devolvió, en lugar de dejarlo a la adivinación.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con el sobre `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/product-filters/filter` | Productos que coinciden con una combinación de filtros. | Público, con límite de solicitudes | – |
| GET | `/product-filters/counts` | Recuentos por opción para un preajuste. | Público, con límite de solicitudes | `preset_id` |
| GET | `/product-filters/price-range` | Los límites de precio del contexto actual. | Público, con límite de solicitudes | – |
| GET / POST | `/product-filters/presets` | Listar y crear preajustes. | `manage_woocommerce` | `name` al crear |
| GET / PATCH / PUT / POST / DELETE | `/product-filters/presets/{id}` | Administrar un preajuste. | `manage_woocommerce` | `id` |
| POST | `/product-filters/presets/{id}/duplicate` | Copiar un preajuste. | `manage_woocommerce` | `id` |
| GET | `/product-filters/attributes` | Los atributos disponibles para filtrar. | `manage_woocommerce` | – |
| GET | `/product-filters/overview` | Resumen de la configuración. | `manage_woocommerce` | – |
| GET | `/product-filters/cache/stats` | Tamaño de la caché e información de aciertos. | `manage_woocommerce` | – |
| POST | `/product-filters/cache/clear` | Vaciar la caché. | `manage_woocommerce` | – |
| GET | `/product-filters/debug/explain` | La consulta que produce una combinación de filtros. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/product-filters/settings` | Leer y escribir los ajustes. | `manage_woocommerce` | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `pre_get_posts` | Aplica los filtros a la consulta de productos. |
| `posts_request` | Lo usa el diagnóstico de explicación para capturar la consulta tal como se construyó. |
| `woocommerce_before_shop_loop` / `_after_shop_loop` | Muestra el panel de filtros y la lista de filtros activos. |
| `woocommerce_new_product`, `_update_product`, `_delete_product` | Invalida las cachés afectadas. |
| `created_term`, `edited_term`, `delete_term` | Invalida las cachés cuando cambian las taxonomías. |
| `wp_head`, `wpseo_canonical`, `wpseo_opengraph_url`, `wpseo_robots` | Mantiene las páginas filtradas fuera del índice. |
| `wp_enqueue_scripts` | Carga los recursos de los filtros. |

**Shortcodes**: `[aiowc_product_filters]` muestra el panel de filtros, `[aiowc_filtered_products]` la cuadrícula de resultados y `[aiowc_active_filters]` la lista de lo que está aplicado, así que las tres partes se pueden colocar por separado en un diseño personalizado.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_filter_presets` | Los preajustes: nombre, slug, descripción, contexto, configuración de los filtros y de la presentación en JSON, estado, prioridad y creador. |
| `{prefix}aiowc_filter_cache` | Recuentos y resultados en caché: una clave y un tipo de caché, el valor, un hash de contexto y un vencimiento. |

## Tareas en segundo plano {#background-jobs}

| Hook | Tarea |
| --- | --- |
| `aiowc_product_filters_cache_warmup` | Calcula los recuentos por adelantado para que el primer cliente no cargue con ese cálculo. |

La tarea se ejecuta con Action Scheduler.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |
| `aiowc_capture_error` | Se captura un error al filtrar. |

El módulo no expone ningún filtro para agregar un tipo de filtro propio.

## Límites de la autorización {#entitlement-limits}

`product_filters` se concede en todos los planes, incluido el gratuito, sin tope de preajustes ni de filas en caché.

## Limitaciones conocidas {#known-gaps}

- **Un preajuste nuevo se crea como borrador** y no se aplica hasta que se publica, algo fácil de pasar por alto cuando un preajuste recién creado no aparece en la tienda.
- **Tres módulos se enganchan a `pre_get_posts` para cambiar la consulta de productos**: este, [Filtros de producto avanzados](/modules/reference/filters-advanced) y [Búsqueda inteligente de productos](/modules/reference/smart-search). Usar más de uno significa que varios módulos reescriben la misma consulta, y el resultado depende del orden de los hooks. Una tienda debería elegir un módulo de filtrado y uno de búsqueda.
- No hay ningún filtro para agregar un tipo de filtro, así que todo lo que vaya más allá de precio, categoría, atributo, etiqueta, calificación y stock exige modificar el módulo.
- El diagnóstico de explicación solo está disponible por REST; ninguna pantalla lo muestra.
