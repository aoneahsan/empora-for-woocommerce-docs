---
id: size-guide
title: "Guía de tallas y medidas"
description: "Muestre una tabla de tallas en la página del producto y sugiera una talla a partir de las medidas que ingresa el comprador, para reducir las devoluciones por problemas de talla."
keywords:
  - woocommerce size guide
  - size chart
  - fit recommendation
  - reduce returns
format: md
---
## Objetivo {#goal}

Mostrar una tabla de tallas en la página del producto y sugerir una talla a partir de las medidas que ingresa el
comprador, para reducir las devoluciones por problemas de talla. Las guías se asignan por categoría de producto, se
guardan en unidades métricas o imperiales y se convierten al leerlas.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `size-guide` |
| Pestaña de administración | `size-guide` |
| Clave del módulo | `size-guide` |
| Prefijo de los ajustes | `aiowc_sg_` |

Los hooks se registran solo cuando `aiowc_module_enabled_size-guide` es verdadero y la licencia permite la
autorización `size-guide`.

## Qué hace el código {#what-the-code-does}

- Guías de tallas, cada una con un nombre, un slug, una categoría, un sistema de unidades y una marca de activa.
- Tablas de tallas que pertenecen a una guía: las filas de medidas que lee el comprador.
- Una recomendación de talla: el comprador envía sus medidas corporales, `Service/RecommendationService.php` las
  normaliza al sistema de unidades de la guía y puntúa cada fila de la tabla, y devuelve la que más se acerca.
- Conversión de unidades entre `metric` e `imperial`, tanto al leer como al recomendar, así que una guía escrita en
  un sistema se puede mostrar en el otro.
- Las recomendaciones se registran con un ID de usuario o un ID de sesión, que es sobre lo que informa el endpoint de
  analítica.
- La guía se muestra en el resumen del producto, y en cualquier lugar mediante un shortcode.

## La pantalla de administración es una maqueta estática {#the-admin-screen-is-a-static-mock-up}

La pestaña **Guía de tallas** muestra un encabezado fijo, un botón **Crear guía de tallas**
y una tabla de una sola fila con los valores literales “Ropa (estándar)” y
“Camisetas, sudaderas, chaquetas”, con un botón **Editar tabla**.

Nada de eso está conectado. El archivo no tiene ningún controlador `onClick`, ningún efecto ni ninguna llamada a la
API; en la aplicación de administración no hay ningún cliente `api/size-guide`. La fila que se muestra no se lee de la
base de datos, y los botones no hacen nada. El manifiesto del módulo lo registra como
`admin page named inert by the August audit`.

Los endpoints REST de abajo están registrados y funcionan (la tienda y cualquier otro cliente pueden usarlos), pero
**en esta versión las guías no se pueden crear ni editar desde la pantalla de administración del plugin**.

## Ajustes {#settings}

Se guardan juntos en una sola opción de tipo arreglo, `aiowc_sg_settings`, que se escribe al activar el módulo solo
si la opción está vacía. Se consultan los cuatro.

| Ajuste | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_size_guide` | `true` | Interruptor general de la guía en la página del producto |
| `show_popup` | `true` | Si la guía se abre como ventana emergente en la página del producto. Tanto este ajuste como `enable_size_guide` deben estar activados para que se muestre en la página del producto |
| `enable_recommendations` | `true` | Si se ofrece la recomendación basada en medidas |
| `unit_system` | `metric` | Sistema de unidades predeterminado para mostrar |

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/SizeGuideSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_size_guides` | La guía: nombre, slug, categoría, sistema de unidades, marca de activa |
| `{prefix}aiowc_size_charts` | Filas de tabla que pertenecen a una guía |
| `{prefix}aiowc_size_recommendations` | Recomendaciones hechas, por usuario o por sesión |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido.

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/size-guides` | Listar las guías, con filtro por `category_id` | — | Lectura pública con límite de solicitudes |
| GET | `/size-guides/{id}` | Leer una guía y sus tablas, convertidas a `unit_system` si se pide | `id` | Lectura pública con límite de solicitudes |
| POST | `/size-guides` | Crear una guía; también acepta `slug`, `category_id`, `unit_system`, `is_active` | `name` | Administrar |
| PUT / PATCH / POST | `/size-guides/{id}` | Actualizar una guía | `id` | Administrar |
| DELETE | `/size-guides/{id}` | Borrar una guía | `id` | Administrar |
| POST | `/size-guides/{id}/recommend` | Recomendar una talla a partir de las medidas enviadas | `id`, `product_id` | Comprobación de escritura pública |
| GET | `/size-guides/analytics` | Cifras de las recomendaciones | — | Administrar |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 25 | Muestra la guía de tallas de la categoría del producto |

### Shortcode {#shortcode}

| Shortcode | Propósito |
| --- | --- |
| `[aiowc_size_guide]` | Muestra una guía de tallas |

No se registra ningún bloque, y el módulo no se engancha a ninguna acción de pedidos, carrito ni correos.

## Tareas en segundo plano {#background-jobs}

| Hook | Programación | Propósito |
| --- | --- | --- |
| `aiowc_size_guide_cleanup` | A diario, con el programador cron de WordPress | Depura las filas de recomendaciones de más de 90 días |

El propio comentario de la tarea indica que se buscaba una frecuencia mensual; WordPress no trae una programación
`monthly` integrada, así que se ejecuta a diario y depura por antigüedad. El período de 90 días es una constante, no un
ajuste.

## Límites de la autorización {#entitlement-limits}

La autorización `size-guide` controla el módulo completo. Aparte de la limpieza de 90 días, no hay ningún tope
implementado en guías, tablas o recomendaciones.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
