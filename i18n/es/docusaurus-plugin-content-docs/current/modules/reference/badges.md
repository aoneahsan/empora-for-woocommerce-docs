---
id: badges
title: "Insignias y etiquetas de producto"
description: "Muestre etiquetas de oferta, novedad y agotado sobre las imágenes de los productos, a mano o con reglas que una tarea en segundo plano vuelve a evaluar contra el catálogo."
keywords:
  - woocommerce product badges
  - sale labels
  - product ribbons
  - badge rules
format: md
---
## Descripción general {#overview}

El módulo Insignias dibuja una pequeña etiqueta sobre la imagen de un producto: “Oferta”, “Nuevo”, “Agotado” o cualquier otra que defina la tienda. Una insignia se puede asignar a un producto a mano, o de forma automática con reglas que una tarea en segundo plano vuelve a evaluar contra el catálogo.

Está pensado para tiendas que quieren marcar productos en el listado de la tienda y en la página del producto sin editar una plantilla del tema.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `badges` |
| Nivel | Premium |
| Clave de autorización | `badges` |
| Pestaña de administración | `badges`, en **Precios y promociones** |
| Opción de activación | `aiowc_module_enabled_badges` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programa la tarea que evalúa las reglas. Al desactivarlo se cancela esa tarea.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_bdg_settings`; las opciones antiguas por clave, `aiowc_bdg_<key>`, se migran en la primera lectura.

| Nombre en la API | Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- | --- |
| `enableOnShop` | `enable_on_shop` | `true` | Dibujar insignias en los listados de la tienda y de las categorías. |
| `enableOnSingle` | `enable_on_single` | `true` | Dibujar insignias en la página individual del producto. |
| `maxBadgesPerProduct` | `max_badges_per_product` | `3` | Cantidad máxima de insignias que se dibujan para un producto. |
| `defaultPosition` | `default_position` | `top_left` | La esquina que ocupa una insignia que no tiene una propia. |
| `newProductDays` | `new_product_days` | `30` | Antigüedad por debajo de la cual la condición de regla `new` considera nuevo un producto. |

Los dos ajustes de visualización se leen una sola vez, al registrar los hooks: apagar `enableOnShop` o `enableOnSingle` significa que el controlador correspondiente nunca se construye en esa solicitud.

## Pantalla de administración {#admin-screen}

La pestaña **Insignias** es provisional. Muestra un encabezado, un botón “Agregar insignia” y una tabla de una fila con una insignia de ejemplo, “Gran oferta”. Ninguno de los controles está conectado a una solicitud y la página no llama a ningún endpoint: a las rutas de insignias, reglas y asignaciones de abajo solo se llega llamando directamente a la API.

## Registros de insignias {#badge-records}

Una fila de insignia lleva su título, un tipo (`text` de forma predeterminada), el texto que se dibuja, el color de fondo y el del texto, el tamaño de fuente, el radio del borde, la posición, una URL de imagen opcional, un SVG en línea opcional y una clase CSS opcional. Los colores predeterminados son fondo rojo con texto blanco.

## Reglas {#rules}

Una regla asigna una insignia a los productos que cumplen una condición. El motor de reglas entiende ocho tipos de condición, y cualquier otro se evalúa como sin coincidencia:

| Tipo de condición | Coincide según |
| --- | --- |
| `on_sale` | Que el producto esté en oferta. |
| `new` | Fecha de publicación dentro de `newProductDays`. |
| `featured` | La marca de destacado de WooCommerce. |
| `stock_status` | El estado del stock. |
| `price_range` | El precio comparado con el valor de la regla. |
| `category` | La categoría del producto. |
| `tag` | La etiqueta del producto. |
| `custom_field` | Un valor de metadato del producto, por su nombre. |

Cada regla lleva un operador y una prioridad, además de su tipo de condición y su valor.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y requieren `manage_woocommerce` (más un nonce REST en las solicitudes autenticadas por cookie), excepto la lectura por producto, que es abierta y tiene un límite de 120 solicitudes por minuto.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/badges` | Listar las insignias. | – |
| POST | `/badges` | Crear una insignia; acepta `title`, `type`, `text`, `position`. | `title` |
| GET | `/badges/{id}` | Leer una insignia. | `id` |
| PUT / PATCH / POST | `/badges/{id}` | Actualizar una insignia. | `id` |
| DELETE | `/badges/{id}` | Borrar una insignia. | `id` |
| GET | `/badges/overview` | Totales para el resumen de la administración. | – |
| GET | `/badges/settings` | Leer los ajustes de arriba. | – |
| PUT / PATCH / POST | `/badges/settings` | Actualizar los ajustes de arriba. | – |
| POST | `/badges/{badge_id}/assign` | Asignar una insignia a un producto. | `badge_id`, `product_id` |
| POST | `/badges/{badge_id}/unassign` | Quitar una insignia de un producto. | `badge_id`, `product_id` |
| GET | `/badges/{badge_id}/rules` | Listar las reglas de una insignia. | `badge_id` |
| POST | `/badges/{badge_id}/rules` | Crear una regla; acepta `condition_value`, `operator`, `priority`. | `badge_id`, `condition_type` |
| PUT / PATCH / POST | `/badges/rules/{rule_id}` | Actualizar una regla. | `rule_id` |
| DELETE | `/badges/rules/{rule_id}` | Borrar una regla. | `rule_id` |
| GET | `/badges/product/{product_id}` | Las insignias que se aplican ahora a un producto. Lectura abierta, con límite de solicitudes. | `product_id` |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `woocommerce_before_shop_loop_item_title` | 9 | Dibuja las insignias del producto en el listado (solo si `enableOnShop` está activado). |
| `woocommerce_sale_flash` | 10 | Filtra la etiqueta de oferta propia de WooCommerce. |
| `woocommerce_before_single_product_summary` | 9 | Dibuja las insignias del producto en la página del producto (solo si `enableOnSingle` está activado). |
| `wp_enqueue_scripts` | 10 | Carga la hoja de estilos de las insignias. |
| `wp_head` | 99 | Emite el CSS en línea de cada insignia. |

Los controladores de la parte pública se omiten por completo dentro de `wp-admin`.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_badges` | Definiciones de insignias: texto, colores, tamaño, radio, posición, imagen o SVG y clase. |
| `{prefix}aiowc_badge_rules` | Reglas: tipo de condición, valor, operador y prioridad por insignia. |
| `{prefix}aiowc_badge_assignments` | Asignaciones directas de insignias a productos. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | Tarea |
| --- | --- | --- | --- |
| `aiowc_badge_rule_evaluate` | 6 horas | `aiowc-badges` | Vuelve a evaluar todas las reglas contra el catálogo y actualiza las asignaciones. |

## Límites de la autorización {#entitlement-limits}

`badges` es un permiso de todo o nada. La licencia no fija un tope en la cantidad de insignias, reglas o asignaciones; el único límite numérico es `maxBadgesPerProduct`, que es un ajuste de la tienda y no de la licencia.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad.
