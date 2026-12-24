---
id: compare
title: "Comparador de productos: listas lado a lado"
sidebar_label: "Comparador de productos"
description: "Los clientes reúnen productos de WooCommerce en una lista y ven lado a lado el precio, la valoración, las existencias, los atributos y las medidas. Es parte del núcleo gratuito, sin licencia."
keywords:
  - woocommerce compare products
  - comparison table
  - free woocommerce module
  - product comparison
format: md
---
## Descripción general {#overview}

El módulo Comparador permite que un comprador reúna varios productos en una lista de comparación y los vea lado a lado: precio, descripción, calificación, SKU, stock, peso, medidas y atributos en común. Una barra flotante muestra lo que hay en la lista, y la tabla de comparación se puede colocar en cualquier página con un shortcode.

Es el módulo de experiencia de producto del nivel gratuito: no necesita licencia ni ningún servicio externo.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `compare` |
| Nivel | **Núcleo gratuito** |
| Clave de autorización | `compare` |
| Pestaña de administración | `compare`, en **Experiencia de producto** |
| Opción de activación | `aiowc_module_enabled_compare` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Que sea del nivel gratuito significa que la autorización `compare` se concede de forma predeterminada, así que el módulo se puede activar sin una clave de licencia. Aun así, está apagado hasta que se enciende. Al activarlo se crea la tabla de abajo y se programa la tarea de limpieza.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_cmp_settings`; las opciones antiguas por clave, `aiowc_cmp_<key>`, se migran en la primera lectura.

| Nombre en la API | Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- | --- |
| `maxProducts` | `max_products` | `4` | Cuántos productos puede tener una lista. Si se intenta agregar otro, se rechaza. |
| `compareFields` | `compare_fields` | `price`, `description`, `rating`, `sku`, `stock`, `weight`, `dimensions` | Los campos que se ofrecen en la tabla de comparación. |
| `showButtonPosition` | `show_button_position` | `after_add_to_cart` | Dónde va el botón en una página de producto (vea abajo). |
| `enableForGuests` | `enable_for_guests` | `true` | Si los visitantes sin cuenta pueden armar una lista. |
| `comparePageId` | `compare_page_id` | `0` | La página a la que enlazan la barra y los botones para la comparación completa. |

`showButtonPosition` acepta `before_add_to_cart`, `after_add_to_cart` y `after_summary`. Con cualquier otro valor no se muestra ningún botón en la página individual del producto; el botón del listado de la tienda se agrega de todos modos.

`enableForGuests` solo se consulta cuando la solicitud no tiene ni un usuario con sesión iniciada ni un identificador de sesión de WooCommerce. Un invitado común con una sesión de WooCommerce pasa esa comprobación, así que, en la práctica, apagar el ajuste no bloquea a la mayoría de los invitados.

## Pantalla de administración {#admin-screen}

La pestaña **Comparador** tiene un pequeño formulario de ajustes con tres controles: permitir la comparación a invitados, cantidad máxima de artículos y mostrar el botón en la tienda.

El formulario envía `guest_compare`, `max_items` y `show_on_shop`. La ruta de ajustes solo acepta `maxProducts`, `compareFields`, `showButtonPosition`, `enableForGuests` y `comparePageId`, e ignora todo lo demás, así que hoy lo que se guarda desde esta pantalla no cambia los ajustes guardados. La ruta de ajustes funciona; los nombres de los campos de la pantalla no coinciden con ella.

## Listas e identidad {#lists-and-identity}

Una lista pertenece al identificador de un usuario con sesión iniciada o al identificador de sesión de WooCommerce de un invitado. `getOrCreate` asocia al visitante actual con una lista en cada lectura o escritura. En el servicio y en el repositorio existe una rutina de fusión que pasaría la lista de un invitado a una cuenta, pero nada la llama, así que la lista de un invitado no se conserva al iniciar sesión.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`.

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/compare` | La lista del visitante actual. | – | Lectura abierta, con límite de solicitudes |
| GET | `/compare/data` | La matriz de comparación de la lista actual. | – | Lectura abierta, con límite de solicitudes |
| POST | `/compare/add` | Agregar un producto a la lista. | `product_id` | Escritura pública (nonce, con límite de solicitudes) |
| POST | `/compare/remove` | Quitar un producto de la lista. | `product_id` | Escritura pública (nonce, con límite de solicitudes) |
| DELETE | `/compare/clear` | Vaciar la lista. | – | Escritura pública (nonce, con límite de solicitudes) |
| GET | `/compare/overview` | Totales para el resumen de la administración. | – | Administrar (`manage_woocommerce`) |
| GET | `/compare/settings` | Leer los ajustes de arriba. | – | Administrar |
| PUT / PATCH / POST | `/compare/settings` | Actualizar los ajustes de arriba. | – | Administrar |

Las lecturas abiertas tienen un límite de 120 solicitudes por minuto por solicitante; las escrituras públicas, de 30 por minuto, y requieren un nonce REST.

## Integración con WooCommerce {#woocommerce-integration}

Los controladores de la parte pública se omiten dentro de `wp-admin`.

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `woocommerce_before_add_to_cart_button` | 10 | Botón de comparar, cuando `showButtonPosition` es `before_add_to_cart`. |
| `woocommerce_after_add_to_cart_button` | 10 | Botón de comparar, cuando `showButtonPosition` es `after_add_to_cart`. |
| `woocommerce_after_single_product_summary` | 6 | Botón de comparar, cuando `showButtonPosition` es `after_summary`. |
| `woocommerce_after_shop_loop_item` | 16 | Botón de comparar en el listado de la tienda. |
| `wp_enqueue_scripts` | 10 | Carga los recursos del comparador. |
| `wp_footer` | 10 | Muestra la barra flotante solo en las páginas de producto, tienda, categoría, etiqueta y comparación. |
| `template_redirect` | 10 | Cuando `aiowc-compare` está en la cadena de consulta, engancha la tabla al contenido de la página. |
| `the_content` | 10 | Inserta la tabla de comparación, solo en la consulta principal. |

### Shortcode {#shortcode}

| Shortcode | Muestra |
| --- | --- |
| `[aiowc_compare]` | La tabla de comparación completa. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_compare_lists` | Una lista por usuario o por sesión de invitado, con los identificadores de los productos que contiene. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | Tarea |
| --- | --- | --- | --- |
| `aiowc_compare_cleanup` | 24 horas | `aiowc-compare` | Borra las listas de invitados de más de 30 días. Los 30 días están fijos en la tarea; no son un ajuste. |

## Límites de la autorización {#entitlement-limits}

`compare` se concede en el nivel gratuito, así que en la práctica no hay ningún control de licencia ni cuota. El único límite con el que se encuentra un comprador es `maxProducts`, un ajuste de la tienda que de forma predeterminada es 4.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando falta su tabla o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad.
