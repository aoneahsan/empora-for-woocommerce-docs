---
id: search
title: "Búsqueda AJAX en vivo"
description: "Cambie el buscador de WooCommerce por resultados en vivo del índice propio del módulo, con sinónimos, tolerancia a errores de escritura, ponderación y analítica de clics."
keywords:
  - woocommerce ajax search
  - live product search
  - search synonyms
  - fuzzy search
format: md
---
## Descripción general {#overview}

Búsqueda AJAX en vivo reemplaza el cuadro de búsqueda de WooCommerce por uno que responde mientras el cliente escribe. Los resultados salen de la **tabla de índice propia** del módulo y no de una consulta `LIKE` sobre las entradas, así que la búsqueda de coincidencias es rápida y el índice se puede ponderar.

Tres cosas hacen que las coincidencias sean mejores que en una búsqueda simple. El índice guarda por separado el título, el contenido, el SKU y los términos, así que la tienda puede decidir en qué se busca. Los **sinónimos** relacionan un término que escribe el cliente con los términos que usa el catálogo. Y la **coincidencia aproximada** tolera un error de ortografía, con un umbral configurable.

Las búsquedas se registran con su cantidad de resultados, y un clic en un resultado queda asociado a la búsqueda que lo produjo; eso es lo que permite responder “¿qué buscó la gente y lo encontró?”.

Está pensado para tiendas con un catálogo demasiado grande para recorrerlo a mano.

Reemplaza el buscador. [Búsqueda inteligente de productos](/modules/reference/smart-search) es el otro módulo de búsqueda: conserva el buscador del tema y le agrega autocompletado con las búsquedas del momento.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `search` |
| Nivel | Premium |
| Clave de autorización | `search` |
| Pestaña de administración | `search` |
| Opción de activación | `aiowc_module_enabled_search` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo y se programan las tareas de reconstrucción del índice y de limpieza del registro.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica el control de la autorización de forma centralizada antes de llamarlo.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_als_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `min_chars` | `2` | Cuántos caracteres hacen falta para que se lance una búsqueda. |
| `max_results` | `10` | Cuántos resultados muestra la lista desplegable. |
| `search_in` | `title,content,sku` | En qué campos indexados se busca, como lista separada por comas. |
| `fuzzy_enabled` | `true` | Si una coincidencia aproximada sigue contando. |
| `fuzzy_threshold` | `70` | Cuánto se debe parecer una coincidencia aproximada, como porcentaje de similitud. |
| `debounce_ms` | `300` | Milisegundos de espera después de una pulsación de tecla antes de buscar. |
| `show_images` | `true` | Si los resultados muestran una imagen del producto. |
| `show_prices` | `true` | Si los resultados muestran un precio. |
| `show_categories` | `true` | Si los resultados muestran la categoría del producto. |

`search_in` es el ajuste que vale la pena entender: quitar `content` hace la búsqueda mucho más estricta y, por lo general, más precisa, porque una palabra que aparece en cualquier parte de una descripción larga deja de contar como coincidencia.

## El índice {#the-index}

Cada fila indexada guarda el tipo y el ID del objeto, su título, su contenido, su SKU y sus términos, y un **peso**, así que un producto se puede subir o bajar en los resultados sin cambiar su contenido.

La búsqueda usa el propio **índice de texto completo** de MySQL, en modo booleano, y los resultados se ordenan por la puntuación de relevancia de texto completo **multiplicada por el peso de la fila**. Las búsquedas por SKU y por título se resuelven como consultas aparte de prefijo y de subcadena, así que un cliente que escribe un número de pieza no depende de la relevancia por palabras. Esto significa que el módulo necesita una base de datos cuyo motor de almacenamiento admita índices de texto completo en la tabla del índice.

El índice se mantiene de forma incremental: el módulo se engancha a `woocommerce_new_product`, `woocommerce_update_product`, `woocommerce_trash_product` y `before_delete_post`, así que un producto editado en la administración se vuelve a indexar de inmediato, sin esperar a la tarea de reconstrucción. La tarea es la red de seguridad, no el mecanismo.

## Sinónimos {#synonyms}

Una fila de sinónimos relaciona un término con una lista de alternativas, guardada como JSON. Así es como “sofá” encuentra “sillón”, o como la palabra que usa un cliente para un producto encuentra la del fabricante. Los sinónimos se gestionan con sus propias rutas.

## Analítica de búsquedas {#search-analytics}

Cada búsqueda escribe una fila con la consulta, la cantidad de resultados, la sesión y, si hay una sesión iniciada, el usuario. Después, `POST /search/click` registra qué producto se abrió desde esa búsqueda y vincula el resultado con la consulta.

Una búsqueda con resultados en los que nadie hace clic es un problema distinto de una búsqueda sin resultados, y aquí se pueden distinguir.

## Pantalla de administración {#admin-screen}

La pestaña **Búsqueda** muestra un resumen y la analítica de búsquedas, gestiona los sinónimos, informa las estadísticas del índice, lanza una reconstrucción y edita los nueve ajustes.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/search` | Buscar en el índice (`q`). | Pública, con límite de solicitudes | `q` |
| GET | `/search/suggestions` | Sugerencias para una consulta parcial. | Pública, con límite de solicitudes | – |
| POST | `/search/click` | Registrar qué resultado se abrió. | Pública, con límite de solicitudes | `log_id`, `product_id` |
| GET | `/search/analytics` | Consultas, cantidades y clics en los resultados. | `manage_woocommerce` | – |
| GET | `/search/overview` | Resumen de la actividad de búsqueda. | `manage_woocommerce` | – |
| GET | `/search/index/stats` | Tamaño y actualidad del índice. | `manage_woocommerce` | – |
| POST | `/search/index/rebuild` | Reconstruir el índice ahora. | `manage_woocommerce` | – |
| GET | `/search/synonyms` | Todos los sinónimos. | `manage_woocommerce` | – |
| POST | `/search/synonyms` | Agregar un sinónimo. | `manage_woocommerce` | `term`, `synonyms` |
| DELETE | `/search/synonyms/{id}` | Quitar un sinónimo. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/search/settings` | Leer y escribir los ajustes. | `manage_woocommerce` | – |

`/search/click` es una escritura pública, algo poco habitual pero necesario: el clic ocurre en el navegador del cliente y solo lleva un ID de registro y un ID de producto.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `get_search_form`, `get_product_search_form` | Reemplaza el formulario de búsqueda por el de búsqueda en vivo. |
| `woocommerce_before_shop_loop` | Muestra el cuadro de búsqueda encima del catálogo. |
| `woocommerce_no_products_found` | Ofrece sugerencias cuando una búsqueda no devuelve nada. |
| `woocommerce_product_query_meta_query` | Aplica la búsqueda a la consulta de productos. |
| `woocommerce_new_product`, `_update_product`, `_trash_product`, `before_delete_post` | Mantiene el índice al día con el catálogo. |
| `the_title` | Se usa al mostrar los resultados. |
| `wp_enqueue_scripts`, `wp_footer` | Carga los recursos de búsqueda y el contenedor de resultados. |

El módulo **no registra ningún shortcode**: el cuadro de búsqueda se coloca reemplazando el propio formulario de búsqueda de WordPress, no insertándolo en una página.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_search_index` | La copia buscable de cada producto: tipo e ID, título, contenido, SKU, términos y un peso. |
| `{prefix}aiowc_search_synonyms` | Relaciones entre un término y sus alternativas, guardadas como JSON. |
| `{prefix}aiowc_search_log` | Cada búsqueda: la consulta, la cantidad de resultados, la sesión, el usuario y el producto en el que se hizo clic desde ella. |

## Tareas en segundo plano {#background-jobs}

| Hook | Tarea |
| --- | --- |
| `aiowc_search_index_rebuild` | Reconstruye todo el índice, como red de seguridad detrás de las actualizaciones en vivo. |
| `aiowc_search_log_cleanup` | Depura las filas antiguas del registro de búsquedas. |

Las dos se ejecutan con Action Scheduler.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |
| `aiowc_capture_error` | Se detecta un error al indexar o al buscar. |

El módulo no ofrece ningún filtro para ajustar la relevancia ni el orden de los resultados.

## Límites de la autorización {#entitlement-limits}

`search` es un permiso de sí o no, sin tope en el índice, los sinónimos o las filas del registro.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Si el módulo está desactivado, lo indica.

## Limitaciones conocidas {#known-gaps}

- **Se incluyen dos módulos de búsqueda, y cada uno mantiene su propio índice.** Este y [Búsqueda inteligente de productos](/modules/reference/smart-search) tienen cada uno un índice aparte, un registro de consultas aparte y una tarea de reconstrucción aparte. Usar los dos significa indexar el catálogo dos veces y reunir dos imágenes incompletas de lo que buscaron los clientes. Una tienda debe elegir uno.
- La tarea de limpieza del registro **no tiene un ajuste de conservación**: a diferencia de [Búsqueda inteligente de productos](/modules/reference/smart-search) y [Filtros de producto avanzados](/modules/reference/filters-advanced), que tienen cada uno un ajuste `analytics_retention`, el tiempo que se guardan los registros de búsqueda no se ofrece como opción.
- Las consultas de búsqueda se guardan con un ID de sesión y, en el caso de los clientes con sesión iniciada, con un ID de usuario. Son datos de comportamiento de personas identificables y deben figurar en el aviso de privacidad de la tienda.
- No hay ningún filtro de relevancia, así que el orden de los resultados solo se puede influir mediante el peso de cada fila del índice.
- `weight` está en la fila del índice, pero no hay ninguna ruta ni pantalla para definirlo, así que para destacar un producto hay que escribir directamente en la tabla.
