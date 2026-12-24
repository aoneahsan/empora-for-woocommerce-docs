---
id: filters-advanced
title: "Filtros de producto avanzados"
description: "Conjuntos de filtros con nombre que se colocan como widget o shortcode o se obtienen por slug, con analíticas que registran qué filtros usan los clientes y qué resultados dan."
keywords:
  - woocommerce advanced filters
  - filter widget
  - filter analytics
  - filter sets
format: md
---
## Descripción general {#overview}

El módulo Filtros de producto avanzados es el módulo de filtrado premium. Un **conjunto de filtros** es una configuración de filtros con nombre y su propio slug. Se puede poner en una barra lateral como widget, insertar con un shortcode u obtener por su slug mediante una ruta pública, para una tienda personalizada.

Lo que lo distingue son las **analíticas**: cada filtro que aplica un cliente se registra con la cantidad de resultados que produjo, y cada búsqueda queda registrada junto a ellos. Eso responde preguntas que un panel de filtros no puede responder por sí solo: qué filtros usa realmente la gente y qué combinaciones no devuelven nada.

Los datos registrados se depuran según un ajuste de conservación, en lugar de guardarse para siempre.

Está pensado para tiendas que quieren aprender de cómo se recorre su catálogo.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `filters-advanced` |
| Nivel | Premium |
| Clave de autorización | `filters-advanced` |
| Pestaña de administración | `filters-advanced` |
| Opción de activación | `aiowc_module_enabled_filters-advanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas.

`registerHooks()` termina antes de tiempo en dos casos: cuando la licencia no autoriza `filters-advanced`, y cuando `enable_filters` está desactivado. Así, desactivar ese ajuste saca por completo de la solicitud las rutas REST y todos los hooks.

## Ajustes {#settings}

Se guardan juntos en la fila de opciones `aiowc_flt_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_filters` | `true` | Interruptor general. Desactivado significa sin hooks, sin rutas y sin interfaz de filtros. |
| `mobile_as_dropdown` | `true` | Si el panel se pliega en un menú desplegable en pantallas pequeñas. |
| `enable_ajax` | `true` | Si el filtrado actualiza la cuadrícula sin recargar la página. |
| `analytics_retention` | `90` | Cuántos días de registros de filtros y búsquedas se conservan. |
| `count_cache_ttl` | `3600` | Cuánto tiempo se guardan en caché los recuentos de opciones, en segundos. |

## Conjuntos de filtros {#filter-sets}

| Campo | Significado |
| --- | --- |
| `name` | Cómo se llama el conjunto. |
| `slug` | Su identificador estable, y la forma en que lo obtiene la tienda. |
| `config` | Qué filtros ofrece y cómo se presentan. |
| `placement` | Dónde está previsto que aparezca. De forma predeterminada, `sidebar`. |
| `is_active` | Si el conjunto se ofrece. |

Un conjunto se puede leer **públicamente por su slug**, y eso es lo que permite que una tienda con tema propio o headless muestre su propio panel a partir de la misma configuración que usa el widget.

## Analíticas {#analytics}

Se registran dos cosas, cada una con la sesión y, si el cliente inició sesión, el usuario:

- **Uso de filtros**: el conjunto, el tipo y el valor del filtro aplicado, y la cantidad de resultados que produjo.
- **Búsquedas**: el texto buscado y cuántos resultados devolvió.

La cantidad de resultados es la parte útil. Un filtro que se usa mucho y no devuelve nada es un problema del catálogo, y estos son los datos que lo muestran.

La tarea de limpieza depura los dos registros para conservar solo `analytics_retention` días.

## Pantalla de administración {#admin-screen}

La pestaña **Filtros avanzados** administra los conjuntos de filtros y presenta las analíticas: qué filtros se usan y qué devuelven.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/filters/sets` | Los conjuntos de filtros activos. | Pública, con límite de solicitudes | – |
| GET | `/filters/sets/{slug}` | Un conjunto por su slug, para que lo muestre la tienda. | Pública, con límite de solicitudes | `slug` |
| GET | `/filters/sets/all` | Todos los conjuntos, incluidos los inactivos. | `manage_woocommerce` | – |
| POST | `/filters/sets` | Crear un conjunto. | `manage_woocommerce` | `name` |
| PATCH | `/filters/sets/{id}` | Actualizar un conjunto. | `manage_woocommerce` | – |
| DELETE | `/filters/sets/{id}` | Eliminar un conjunto. | `manage_woocommerce` | `id` |
| GET | `/filters/analytics` | Por qué filtraron y buscaron los clientes. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/filters/settings` | Leer y escribir los ajustes del módulo. | `manage_woocommerce` | – |
| GET | `/products/filter` | Los productos que coinciden con una combinación de filtros. | Pública, con límite de solicitudes | – |

Tenga en cuenta que `/filters/sets` y `/filters/sets/all` son dos rutas distintas con dos permisos distintos: la pública solo devuelve los conjuntos activos, y la de administrador devuelve todo.

`GET /products/filter` está en el nivel superior del espacio de nombres y no dentro de `/filters/`, así que no choca con `/product-filters/filter` del módulo [Filtros de producto](/modules/reference/product-filters).

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `pre_get_posts` | Aplica los filtros a la consulta de productos. |
| `widgets_init` | Registra el widget de filtros. |
| `wp_enqueue_scripts` | Carga los archivos de los filtros. |

**Shortcode** `[aiowc_filters]`: muestra un conjunto de filtros en cualquier página.

Esta superficie de hooks es mucho más reducida que la del módulo gratuito [Filtros de producto](/modules/reference/product-filters), que además se muestra en el listado de la tienda, invalida las cachés cuando cambian productos y términos, y gestiona el SEO de las páginas filtradas. Este módulo no hace nada de eso.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_filter_sets` | Los conjuntos: nombre, slug, configuración, ubicación, indicador de activo. |
| `{prefix}aiowc_filter_usage` | Una fila por filtro aplicado: el conjunto, el tipo y el valor del filtro, la cantidad de resultados, la sesión y el usuario. |
| `{prefix}aiowc_search_queries` | Una fila por búsqueda: el texto buscado, la cantidad de resultados, la sesión y el usuario. |

`aiowc_search_queries` es la tabla de este módulo. El módulo independiente [Búsqueda inteligente de productos](/modules/reference/smart-search) guarda su propio registro de búsquedas como `aiowc_smart_search_queries`, así que los dos no comparten filas, aunque sí registran cosas que se superponen.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_filters_update_counts` | cada hora | Actualiza los recuentos de opciones en caché. |
| `aiowc_filters_cleanup` | cada día | Elimina las filas de uso y de búsquedas que superan `analytics_retention`. |

Las dos se ejecutan con WP-Cron y se programan por primera vez una hora después de activar el módulo.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | Se activa o se desactiva el módulo. |

El módulo no dispara eventos de filtros ni de analíticas, así que una integración no puede observar en el momento cuándo se aplica un filtro; solo puede leer el historial registrado.

## Límites de la autorización {#entitlement-limits}

`filters-advanced` es un permiso de sí o no, sin tope en la cantidad de conjuntos o de filas registradas. El período de conservación es un ajuste de la tienda.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- **Los recuentos se guardan en caché por tiempo, sin invalidación por eventos.** A diferencia del módulo gratuito [Filtros de producto](/modules/reference/product-filters), este no vacía su caché cuando cambia un producto o una categoría, así que un recuento puede estar mal durante hasta `count_cache_ttl` después de un cambio en el catálogo.
- **Este módulo no hace nada por el SEO de las páginas filtradas.** El módulo gratuito las marca como no indexables de forma predeterminada; este no, así que una tienda que solo usa este módulo puede exponer una gran cantidad de URL filtradas a los rastreadores.
- **Tres módulos usan `pre_get_posts` para cambiar la consulta de productos**: este, [Filtros de producto](/modules/reference/product-filters) y [Búsqueda inteligente de productos](/modules/reference/smart-search). Usar más de uno significa que varios módulos reescriben la misma consulta. Una tienda debe elegir uno.
- El uso de los filtros se registra con un ID de sesión y, si el cliente inició sesión, un ID de usuario. Son datos de comportamiento sobre clientes identificables, que se conservan 90 días de forma predeterminada, y deben figurar en el aviso de privacidad de la tienda.
- Las analíticas no se pueden exportar, así que los datos solo se ven en la pantalla de administración.
