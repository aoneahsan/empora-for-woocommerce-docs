---
id: recommendations
title: "Recomendaciones de productos"
description: "Sugiera productos a partir de lo que de verdad hacen los compradores en la tienda: interacciones registradas y puntuaciones recalculadas de forma programada, no listas elegidas a mano."
keywords:
  - woocommerce recommendations
  - related products
  - behavioural scoring
  - cross-sell
format: md
---
## Objetivo {#goal}

Sugerir productos que probablemente quiera un comprador, a partir de lo que de verdad hacen los compradores en la
tienda y no de listas de ventas adicionales elegidas a mano. Las interacciones se registran, las puntuaciones se
recalculan de forma programada y tres estrategias se combinan en una sola clasificación.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `recommendations` |
| Pestaña de administración | `recommendations` |
| Clave del módulo | `recommendations` |
| Prefijo de los ajustes | `aiowc_rec_` |

`registerHooks()` se protege dos veces: termina antes de tiempo si la licencia no permite el módulo, y otra vez si
`enable_recommendations` está desactivado. La comprobación propia del registro, de que el módulo esté activado y
autorizado, se aplica antes que las dos.

## Cómo funciona la clasificación {#how-the-ranking-works}

Tres servicios producen puntuaciones, que `Service/RecommendationEngine.php` combina según su peso y filtra con una
puntuación mínima:

| Estrategia | Servicio | Base |
| --- | --- | --- |
| Colaborativa | `CollaborativeFilteringService` | Productos con los que interactuaron los compradores que interactuaron con este |
| Basada en el contenido | `ContentBasedService` | Coincidencia de atributos y de taxonomías del producto |
| En tendencia | `TrendingAnalysisService` | Volumen de interacciones en las últimas 24 horas |

A cada estrategia se le pide el triple de la cantidad de candidatos solicitada, los resultados se combinan según su
peso, se descarta todo lo que quede por debajo de `min_score_threshold` y el resultado combinado se guarda en caché
durante `cache_duration` segundos.

## Ajustes {#settings}

Se leen con `ModuleSettings` y el prefijo `aiowc_rec_`; los valores predeterminados están en
`RecommendationsModule::DEFAULTS`. Se leen y se escriben con `/recommendations/settings`
(solo administradores).

| Ajuste | Valor predeterminado | Significado | Se usa |
| --- | --- | --- | --- |
| `enable_recommendations` | `true` | Interruptor general; si está desactivado, no se registra ningún hook | Sí |
| `collaborative_weight` | `40` | Peso de la puntuación colaborativa | Sí |
| `content_based_weight` | `30` | Peso de la puntuación basada en el contenido | Sí |
| `trending_weight` | `30` | Peso de la puntuación de tendencia | Sí |
| `min_score_threshold` | `0.3` | Puntuación combinada por debajo de la cual se descarta un candidato | Sí |
| `cache_duration` | `3600` | Segundos que un resultado combinado se guarda en caché | Sí |
| `interaction_days` | `90` | Antigüedad a partir de la cual se depuran las filas de interacciones | Sí: se pasa a la tarea de limpieza |
| `show_on_product_page` | `true` | Si se muestran las filas de productos de la página del producto | Sí: decide si el hook se agrega o no |
| `show_on_cart` | `true` | Si se muestran las ventas cruzadas del carrito | Sí: decide si el hook se agrega o no |
| `max_recommendations` | `8` | Longitud de la lista de los shortcodes | Sí: cuando un shortcode no indica `limit`; la fila de la página del producto sigue usando `8` |

## Pantalla de administración {#admin-screen}

Pestaña de administración `recommendations`. Lee los endpoints de tendencias y de recomendaciones por producto, y
ofrece la acción de actualización manual.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/RecommendationsSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_recommendation_views` | Las vistas de productos que alimentan las estrategias |
| `{prefix}aiowc_recommendation_interactions` | Interacciones de otros tipos, incluidas las compras |
| `{prefix}aiowc_recommendation_scores` | Las puntuaciones que escribe la tarea de recálculo |
| `{prefix}aiowc_recommendation_cache` | Resultados combinados en caché, identificados por algoritmo |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido.

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/recommendations/{product_id}` | Recomendaciones para un producto, hasta `limit` | `product_id` | Lectura pública con límite de solicitudes |
| GET | `/recommendations/personalized` | Recomendaciones para quien llama, hasta `limit` | — | Lectura pública con límite de solicitudes |
| GET | `/recommendations/trending` | Productos en tendencia, hasta `limit` | — | Lectura pública con límite de solicitudes |
| POST | `/recommendations/track` | Registrar una interacción del `type` indicado | `product_id`, `type` | Comprobación de escritura pública |
| POST | `/recommendations/refresh` | Recalcular las puntuaciones ahora | — | Administrar |
| GET / POST / PUT / PATCH | `/recommendations/settings` | Leer y escribir los ajustes de arriba | — | Administrar |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 15 | Muestra dos filas de productos, “Comprados juntos con frecuencia” y “También le puede interesar”, y registra una vista. Solo se agrega cuando `show_on_product_page` está activado |
| `woocommerce_cart_collaterals` | 20 | Muestra las ventas cruzadas del carrito. Solo se agrega cuando `show_on_cart` está activado |
| `woocommerce_order_status_completed` | 10 | Registra una interacción `purchase` para los productos del pedido |

### Shortcodes {#shortcodes}

| Shortcode | Propósito |
| --- | --- |
| `[aiowc_recommendations]` | Muestra una fila de recomendaciones |
| `[aiowc_trending]` | Muestra la fila de tendencias |

### Bloque {#block}

`empora/recommendations` (**Recomendaciones de productos**, en la categoría de bloques de WooCommerce) se genera en el
servidor con el mismo código que los shortcodes. Atributos:

| Atributo | Valor predeterminado | Significado |
| --- | --- | --- |
| `source` | `trending` | `trending` muestra la fila de tendencias; `product` muestra las recomendaciones relacionadas con un producto. |
| `productId` | `0` | El producto para `source: product`. `0` usa el producto que se está viendo en una página individual de producto. |
| `count` | `4` | Cuántos productos, entre 1 y 12. |

Los dos shortcodes se mantienen.

## Tareas en segundo plano {#background-jobs}

Las tres se ejecutan con el programador cron de WordPress.

| Hook | Programación | Propósito |
| --- | --- | --- |
| `aiowc_recommendations_calculate` | Cada 6 horas, con el intervalo personalizado `aiowc_every_6_hours` que registra la tarea | Recalcula las puntuaciones con los últimos 90 días de historial |
| `aiowc_trending_update` | Cada hora | Vuelve a calcular la lista de tendencias en una ventana de 24 horas, normaliza las puntuaciones y las guarda en caché durante una hora |
| `aiowc_recommendations_cleanup` | Diaria | Depura las filas de interacciones más antiguas que `interaction_days` |

La ventana de 90 días de historial que usa la tarea de recálculo es una constante de la tarea, independiente del
ajuste `interaction_days` que usa la tarea de limpieza.

## Límites de la autorización {#entitlement-limits}

La autorización `recommendations` controla el módulo, y `registerHooks()` la vuelve a comprobar antes de hacer nada.
No hay ningún cupo implementado para las interacciones registradas ni para las recomendaciones generadas.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
