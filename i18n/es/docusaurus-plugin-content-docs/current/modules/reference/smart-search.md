---
id: smart-search
title: "Búsqueda inteligente de productos"
description: "Autocompletado enganchado al propio cuadro de búsqueda del tema, con coincidencia aproximada, sugerencias escritas a mano y de tendencia, y una caché de resultados con contador de aciertos."
keywords:
  - woocommerce search autocomplete
  - smart search
  - trending searches
  - search suggestions
format: md
---
## Descripción general {#overview}

Búsqueda inteligente de productos se engancha al campo de búsqueda que la tienda ya tiene y agrega un autocompletado debajo. Las sugerencias salen de una tabla que mezcla dos orígenes: las entradas que un administrador agregó a mano y las que el módulo obtuvo de lo que los clientes buscaron de verdad.

Lo que lo distingue son las **tendencias**: una tarea en segundo plano destaca las consultas que se están buscando ahora, así que las sugerencias que ve un cliente reflejan la demanda actual y no una lista fija.

También guarda en caché los conjuntos de resultados por consulta, con un contador de aciertos; así, una búsqueda popular se responde desde la caché, y la propia caché muestra qué consultas llevan la carga.

Está pensado para tiendas que quieren un mejor cuadro de búsqueda sin reemplazar su formulario de búsqueda.

[Búsqueda AJAX en vivo](/modules/reference/search) es la que reemplaza el buscador y responde desde su propio índice de texto completo, con ponderación y sinónimos.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `smart-search` |
| Nivel | Premium |
| Clave de autorización | `smart-search` |
| Pestaña de administración | `smart-search` |
| Opción de activación | `aiowc_module_enabled_smart-search` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se guardan los valores predeterminados y se programan las dos tareas.

`registerHooks()` termina antes de tiempo cuando la licencia no concede `smart-search`.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_ss_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_smart_search` | `true` | Si se usa la búsqueda del módulo. |
| `enable_autocomplete` | `true` | Si las sugerencias aparecen mientras el cliente escribe. |
| `enable_fuzzy` | `true` | Si un error de ortografía sigue encontrando coincidencias. |
| `search_sku` | `true` | Si se busca en los SKU. |
| `search_tags` | `true` | Si se busca en las etiquetas. |
| `max_suggestions` | `8` | Cuántas sugerencias se ofrecen. |
| `autocomplete_delay` | `200` | Milisegundos de espera después de una pulsación de tecla. |
| `analytics_retention` | `90` | Cuántos días de registros de consultas se conservan. |
| `input_selector` | `input[name="s"]` | **El selector CSS del cuadro de búsqueda al que se engancha el módulo.** |

`input_selector` es el ajuste que decide si este módulo funciona o no con un tema concreto. De forma predeterminada apunta al campo de búsqueda estándar de WordPress; un tema que use otro nombre o un componente personalizado necesita cambiar el selector para que coincida.

## Sugerencias {#suggestions}

| Campo | Significado |
| --- | --- |
| `suggestion` | El texto que se le ofrece al cliente. |
| `weight` | Cuánta preferencia tiene. |
| `source` | De dónde salió. `manual` de forma predeterminada; la tarea de tendencias escribe otros valores. |
| `product_id` | El producto al que apunta, si apunta a uno. |
| `is_active` | Si se ofrece. |

Como `source` distingue las sugerencias escritas a mano de las obtenidas, lo que obtiene la tarea no sobrescribe las entradas de un administrador.

## Registro de consultas y tendencias {#query-logging-and-trending}

Cada búsqueda escribe una fila con la consulta, una forma **normalizada** de ella, la cantidad de resultados, el producto en el que se hizo clic si lo hubo, la sesión y el usuario si hay una sesión iniciada.

La normalización importa: hace que “Zapatos Rojos” y “zapatos rojos”, o las mismas palabras con un espacio de más, cuenten como una sola consulta cuando la tarea de tendencias las ordena.

La tarea de tendencias se ejecuta a diario y convierte ese registro en sugerencias ponderadas. Los registros se depuran para conservar solo `analytics_retention` días.

## Caché {#caching}

Una fila de caché guarda una consulta, sus resultados y un vencimiento, más un **contador de aciertos** que aumenta con cada uso. Ese contador es útil de verdad: identifica qué consultas llevan el tráfico, que es el conjunto que vale la pena optimizar.

## Pantalla de administración {#admin-screen}

La pestaña **Búsqueda inteligente** tiene tres secciones: **Sugerencias** gestiona la lista de sugerencias, para agregar y quitar entradas; **Lo que busca la gente** presenta el registro de búsquedas, y **Ajustes** edita los nueve ajustes de arriba, incluido `input_selector`. Cada sección se conserva en la URL, así que al recargar se vuelve a la misma.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/smart-search/autocomplete` | Sugerencias para una consulta parcial (`q`). | Pública, con límite de solicitudes | `q` |
| GET | `/smart-search/results` | Resultados de búsqueda de una consulta (`q`). | Pública, con límite de solicitudes | `q` |
| GET | `/smart-search/suggestions` | La lista de sugerencias activas. | Pública, con límite de solicitudes | – |
| POST | `/smart-search/suggestions` | Agregar una sugerencia (`text`). | `manage_woocommerce` | `text` |
| DELETE | `/smart-search/suggestions/{id}` | Quitar una sugerencia. | `manage_woocommerce` | `id` |
| GET | `/smart-search/analytics` | Consultas, cantidades y clics en los resultados. | `manage_woocommerce` | – |
| GET | `/smart-search/settings` | Los nueve ajustes de arriba. | `manage_woocommerce` | – |
| PATCH | `/smart-search/settings` | Actualizar cualquier subconjunto de ellos. | `manage_woocommerce` | – |

El par de rutas de ajustes se agregó el 13 de septiembre de 2026; antes, los nueve ajustes no se podían leer ni escribir por REST. Una escritura actualiza solo las claves que envía, y los valores se ajustan a sus límites documentados (`max_suggestions` a 50 como máximo, `autocomplete_delay` a un mínimo de 50 ms), así que un valor fuera de rango se corrige en lugar de rechazarse. Enviar un `input_selector` vacío restaura el valor predeterminado en lugar de guardar un selector que no coincidiría con nada.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `pre_get_posts` | Aplica la búsqueda del módulo a la consulta de productos. |
| `wp_enqueue_scripts` | Carga los recursos del autocompletado, configurados con `input_selector`. |

Una integración pequeña a propósito: el módulo se engancha desde JavaScript al campo que el tema ya tiene en lugar de reemplazar el formulario de búsqueda de WordPress, y por eso no usa `get_search_form` como lo hace [Búsqueda AJAX en vivo](/modules/reference/search).

El módulo **no registra ningún shortcode**.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_smart_search_queries` | Cada búsqueda: la consulta y su forma normalizada, la cantidad de resultados, el producto en el que se hizo clic, la sesión y el usuario. |
| `{prefix}aiowc_search_suggestions` | Las sugerencias: texto, peso, origen, producto opcional, marca de activa. |
| `{prefix}aiowc_search_cache` | Conjuntos de resultados en caché: la clave de caché y la consulta, los resultados, un contador de aciertos y un vencimiento. |

La tabla de consultas lleva el prefijo `smart_search_` porque [Filtros de producto avanzados](/modules/reference/filters-advanced) es dueño del nombre más simple, `aiowc_search_queries`. Las dos nunca comparten una fila.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_smart_search_index_rebuild` | cada hora | Reconstruye los datos de búsqueda del módulo. |
| `aiowc_search_trending` | diaria | Convierte las consultas populares del momento en sugerencias ponderadas. |

Las dos se ejecutan con WP-Cron, y se programan por primera vez una hora después de que se activa el módulo.

⚠️ Tenga en cuenta que el hook de la tarea de tendencias es `aiowc_search_trending`, sin el prefijo `smart_search`, mientras que la tarea de índice que la acompaña sí lo lleva. Conviene saberlo al leer una lista de cron.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

El módulo no dispara eventos de búsqueda ni ofrece ningún filtro de relevancia.

## Límites de la autorización {#entitlement-limits}

`smart-search` es un permiso de sí o no, sin tope en sugerencias, consultas o filas en caché. El período de conservación y la cantidad de sugerencias son ajustes de la tienda.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Si el módulo está desactivado, lo indica.

## Limitaciones conocidas {#known-gaps}

- `analytics_retention` no se puede poner en `0`. La tarea de tendencias documenta `0` como “conservar todo el historial de búsquedas” y lo implementa, pero el mínimo de la ruta es `1`, así que esa salida no se puede usar desde ninguna pantalla de administración. La pestaña ofrece de 1 a 3650 días.
- **Se incluyen dos módulos de búsqueda, y cada uno mantiene sus propios datos.** Este y [Búsqueda AJAX en vivo](/modules/reference/search) tienen cada uno un registro de consultas y una tarea de reconstrucción aparte. Usar los dos indexa el catálogo dos veces y divide el registro de lo que buscaron los clientes. Una tienda debe elegir uno, y el otro módulo ofrece además sinónimos, seguimiento de clics y una columna de peso en el índice.
- **Tres módulos se enganchan a `pre_get_posts` para cambiar la consulta de productos**: este, [Filtros de producto](/modules/reference/product-filters) y [Filtros de producto avanzados](/modules/reference/filters-advanced). Usar más de uno significa que varios módulos reescriben la misma consulta.
- Las consultas de búsqueda se guardan con un ID de sesión y, en el caso de los clientes con sesión iniciada, con un ID de usuario, y se conservan 90 días de forma predeterminada. Eso debe figurar en el aviso de privacidad de la tienda.

## Cambios del 13 de septiembre de 2026 {#changed-on-2026-09-13}

- 🔴 **El autocompletado nunca funcionó en ningún tema, por un motivo que esta página no mencionaba.** La parte pública apuntaba a `aiowc/v1/search/autocomplete` y a `.../search/results`, y ninguna de esas rutas existe: este módulo registra `/smart-search/autocomplete` y `/smart-search/results`. Cada solicitud devolvía un 404, sin importar el tema ni el selector. Eso ya está corregido, y eso, más que `input_selector`, es el motivo probable de que el módulo pareciera muerto.
- **`input_selector` ya no falla en silencio.** Hay una cadena de alternativas documentada y una advertencia en la consola que indica qué caso se dio: CSS no válido, una alternativa en su lugar o ninguna coincidencia. La advertencia solo se muestra en sitios con `WP_DEBUG` y a los usuarios que pueden administrar WooCommerce, así que le llega a quien puede corregirlo y nunca a un comprador. Cada alternativa requiere `name="s"`, la variable de consulta de búsqueda de WordPress, así que la cadena no puede engancharse a un campo que no tenga relación.
- **Los nueve ajustes recibieron una ruta REST y luego una pantalla de administración.** Antes no tenían ninguna y no se podían leer ni escribir de ninguna forma. Ahora hay una pestaña **Ajustes** en la página de Búsqueda inteligente, que se conserva en la URL como las otras dos. Después de guardar, se vuelve a cargar con la respuesta guardada, así que lo que se ve después es el valor ajustado a su límite (o el valor predeterminado restaurado en lugar de un `input_selector` vaciado), y no lo que se escribió.
