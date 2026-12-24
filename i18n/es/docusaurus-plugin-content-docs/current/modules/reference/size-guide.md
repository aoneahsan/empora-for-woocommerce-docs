---
id: size-guide
title: "Guía de tallas y medidas"
description: "Muestre una tabla de tallas en la página de un producto de WooCommerce y sugiera una talla según las medidas que escribe el cliente, para que vuelvan menos pedidos por la talla equivocada."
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

## Pantalla de administración {#admin-screen}

La pestaña **Guía de tallas** tiene dos pestañas, **Guías** y **Ajustes**. **Guías** lista las guías de tallas de la tienda. **Agregar guía de tallas** crea una: un nombre, la categoría en **Se aplica a** (0 aplica la guía a todos los productos) y si está **Activa**; una guía inactiva queda guardada, pero no se muestra a los clientes. **Editar** cambia esos datos, **Ver tabla** muestra las filas de medidas de la guía en cualquiera de los dos sistemas de unidades, y allí **Editar filas** agrega, renombra, reordena y quita tallas y medidas. **Eliminar** borra la guía. Puede pegar en las filas un bloque de celdas de una hoja de cálculo. **Ajustes** contiene las opciones de abajo, incluidas las **Unidades predeterminadas**.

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
| GET / PATCH / PUT / POST | `/size-guides/settings` | Leer y escribir los ajustes del módulo | — | Administrar |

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
