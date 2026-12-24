---
id: recently-viewed
title: "Productos vistos recientemente"
description: "Registre qué productos de WooCommerce vio un visitante y vuelva a mostrárselos, guardados en su cuenta si inició sesión, o en una sesión con una cookie si navega como invitado."
keywords:
  - woocommerce recently viewed
  - browsing history
  - product recall
  - storefront widget
format: md
---
## Objetivo {#goal}

Registrar qué productos miró un visitante y volver a mostrárselos. Las vistas se guardan en el servidor asociadas al
usuario con sesión iniciada o, para los invitados, a un ID de sesión que guarda una cookie, así que la lista se
conserva entre dispositivos para una cuenta y entre páginas para un invitado.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `recently-viewed` |
| Pestaña de administración | `recently-viewed` |
| Clave del módulo | `recently-viewed` |
| Prefijo de los ajustes | `aiowc_rv_` |

Los hooks se registran solo cuando `aiowc_module_enabled_recently-viewed` es verdadero y la licencia permite la
autorización `recently-viewed`.

## Qué hace el código {#what-the-code-does}

- Una vista se registra en `template_redirect` cuando se muestra la página individual de un producto, y también se
  puede registrar con una llamada REST.
- A los usuarios con sesión iniciada se los sigue por su ID de usuario. A los invitados, por un ID de sesión anónimo
  guardado en la cookie `aiowc_rv_sid`, y solo cuando `anonymous_tracking` está activado.
- La lista se muestra después de la plantilla del producto individual, en el escritorio de Mi cuenta cuando `show_on_account` está activado, y en cualquier lugar con el bloque `empora/recently-viewed` o el shortcode.
- El visitante puede vaciar su propia lista.
- La tienda puede ver los productos más vistos en un período.
- Una tarea diaria depura las filas de vistas de más de 90 días. El período de conservación es una constante en
  `Jobs/CleanupJob.php`, no un ajuste.

## Ajustes {#settings}

A diferencia de la mayoría de los módulos, los cuatro valores se guardan juntos en **una sola opción de tipo
arreglo**, `aiowc_rv_settings`, que se lee con `RecentlyViewedModule::getAllSettings()` y se combina sobre
`DEFAULTS`. Una actualización solo acepta claves que existen en `DEFAULTS` y convierte cada una al tipo de su valor
predeterminado.

| Ajuste | Valor predeterminado | Significado | Se usa |
| --- | --- | --- | --- |
| `enable_tracking` | `true` | Interruptor general para registrar y mostrar las vistas | Sí: tanto el servicio de seguimiento como el de visualización |
| `max_products` | `10` | Cuántos productos muestra la lista | Sí: el servicio de visualización, con un mínimo de 1 |
| `anonymous_tracking` | `true` | Si a los invitados se los sigue por cookie | Sí: el servicio de visualización solo recurre a la lista de la cookie cuando está activado |
| `show_on_account` | `true` | Mostrar la lista en el escritorio de Mi cuenta | Sí: se engancha a `woocommerce_account_dashboard` |

La lista aparece después de la plantilla del producto individual, en el escritorio de Mi cuenta y dondequiera que se
coloque el bloque o el shortcode.

## Pantalla de administración {#admin-screen}

Pestaña de administración `recently-viewed`. Muestra los productos más vistos en la cantidad de días que se elija y
los ajustes de arriba.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/RecentlyViewedSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_product_views` | Una fila por cada vista de producto, identificada por el ID de usuario o el ID de sesión anónimo |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido.

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| POST | `/viewed/track` | Registrar una vista de producto | `product_id` | Comprobación de escritura pública |
| GET | `/viewed/recent` | Los productos vistos recientemente por quien llama, hasta `limit` | — | Lectura pública con límite de solicitudes |
| POST | `/viewed/clear` | Vaciar la lista de quien llama | — | Comprobación de escritura pública |
| GET | `/viewed/admin/top` | Los productos más vistos en `days` días, hasta `limit` | — | Administrar |
| GET | `/viewed/settings` | Leer los ajustes | — | Administrar |
| POST | `/viewed/settings` | Actualizar los ajustes | — | Administrar |

## Integración con WooCommerce y WordPress {#woocommerce-and-wordpress-integration}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `template_redirect` | predeterminada | Registra una vista cuando se carga la página individual de un producto |
| `woocommerce_after_single_product` | 20 | Muestra la lista de productos vistos recientemente |

### Shortcode {#shortcode}

| Shortcode | Propósito |
| --- | --- |
| `[aiowc_recently_viewed]` | Muestra la lista de productos vistos recientemente |

### Bloque {#block}

`empora/recently-viewed` (**Productos vistos recientemente**, en la categoría de bloques de WooCommerce) se genera en
el servidor con el mismo código que el shortcode, así que la vista previa del editor y la tienda muestran la misma
lista. Su único atributo, `count`, vale 4 de forma predeterminada y se ajusta a un valor entre 1 y 12. El shortcode se
mantiene.

El módulo no se engancha a ninguna acción de pedidos, carrito ni correos.

## Tareas en segundo plano {#background-jobs}

| Hook | Programación | Propósito |
| --- | --- | --- |
| `aiowc_views_cleanup` | Diaria, con el programador cron de WordPress | Depura las filas de vistas de más de 90 días |

## Nota sobre la privacidad {#privacy-note}

El seguimiento de invitados escribe una cookie (`aiowc_rv_sid`) y guarda una fila por cada vista de producto. Si se
desactiva `anonymous_tracking`, deja de usarse la lista de invitados basada en esa cookie.

## Límites de la autorización {#entitlement-limits}

La autorización `recently-viewed` controla el módulo completo. `max_products` es un ajuste de visualización, no un
límite de la licencia, y no hay ningún tope de filas de vistas guardadas más allá de la limpieza de 90 días.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
