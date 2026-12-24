---
id: popups
title: "Creador de ventanas emergentes y de intención de salida"
description: "Muestre ventanas en la tienda con su propio contenido, activadores como la intención de salida y reglas de segmentación, y cuente las impresiones y conversiones de cada una."
keywords:
  - woocommerce popups
  - exit intent
  - popup targeting
  - conversion tracking
format: md
---
## Objetivo {#goal}

Mostrar una ventana emergente segmentada en la tienda y medir si funcionó. Las ventanas emergentes se guardan como
registros con su propio contenido, diseño, conjunto de disparadores y reglas de segmentación; la tienda le pregunta al
plugin qué ventanas corresponden a la página actual y las muestra. Las visualizaciones y las conversiones quedan
registradas, y se pueden enfrentar dos variantes de la misma ventana emergente.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `popups` |
| Pestaña de administración | `popups` |
| Clave del módulo | `popups` |
| Prefijo de los ajustes | `aiowc_pop_` |

Los hooks se registran solo cuando `aiowc_module_enabled_popups` es verdadero y la licencia permite la autorización
`popups`.

## Qué hace el código {#what-the-code-does}

- Registros de ventanas emergentes con un nombre, un tipo, contenido, los datos del diseño, una lista de disparadores,
  reglas de segmentación y un estado que de forma predeterminada es `draft`.
- Seis tipos de disparador, en una lista permitida en `Service/TriggerService.php`: `exit_intent`, `time_delay`,
  `scroll_depth`, `click`, `page_load` e `inactivity`. Cada disparador puede llevar un valor entero: segundos para
  un retraso o un período de inactividad, y un porcentaje para la profundidad de desplazamiento.
- Segmentación evaluada en el servidor, en `Service/TargetingService.php`, con cinco grupos de reglas: fragmentos de
  la URL de la página, categorías de productos o de entradas, dispositivo, rol del usuario y rutas excluidas. Las
  exclusiones se aplican antes que las inclusiones, así que una ruta excluida siempre gana.
- Supresión en el carrito y el pago: cuando `disable_on_cart_checkout` está activado, cualquier URL que contenga
  `/cart` o `/checkout` corta el proceso antes de leer las reglas.
- Registro de visualizaciones y conversiones según un ID de sesión que aporta quien llama.
- Pruebas A/B: variantes asociadas a una ventana emergente, con una tarea diaria que elige una ganadora mediante una
  prueba z de proporciones con aproximación normal y un umbral de confianza de 0.95, y termina las variantes
  perdedoras.

## Ajustes {#settings}

Se leen con `ModuleSettings` y el prefijo `aiowc_pop_`; los valores predeterminados están en `PopupsModule::DEFAULTS`.

| Ajuste | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_popups` | `true` | Interruptor general de la visualización en la tienda |
| `disable_on_cart_checkout` | `true` | Suprime todas las ventanas emergentes en las URL del carrito y del pago |
| `enable_mobile_popups` | `true` | Si las ventanas emergentes pueden mostrarse en dispositivos móviles |
| `frequency_days` | `7` | Días antes de volver a mostrarle una ventana emergente al mismo visitante |
| `max_popups_per_session` | `1` | Tope de ventanas emergentes que se muestran en una sesión de un visitante |

## Pantalla de administración {#admin-screen}

Pestaña de administración `popups`. La pantalla administra la lista de ventanas emergentes y el editor (contenido,
diseño, disparadores y reglas de segmentación) y lee el endpoint de analítica de cada ventana.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/PopupsSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_popups` | La ventana emergente en sí: `name`, `popup_type`, `content`, `design`, `triggers`, `rules`, `status` |
| `{prefix}aiowc_popup_displays` | Una fila por visualización, que se usa para contar las impresiones |
| `{prefix}aiowc_popup_conversions` | Una fila por conversión, con un tipo y unos datos opcionales |
| `{prefix}aiowc_popup_ab_tests` | Las variantes de una ventana emergente, con la fecha y hora en que terminan |

`content`, `design`, `triggers` y `rules` se guardan como texto JSON.

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido.

### Administración {#management}

Permiso: administrar.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/popups` | Listar las ventanas emergentes, con filtro por `status` y `popup_type`, paginadas | — |
| POST | `/popups` | Crear una ventana emergente | — |
| GET | `/popups/{id}` | Leer una ventana emergente | `id` |
| PUT / PATCH / POST | `/popups/{id}` | Actualizar una ventana emergente | `id` |
| DELETE | `/popups/{id}` | Borrar una ventana emergente | `id` |
| POST | `/popups/{id}/ab-test` | Agregar una variante A/B | `id`, `variant_name` |
| GET | `/popups/{id}/analytics` | Impresiones, conversiones y cifras de las variantes | `id` |
| GET / PATCH / PUT / POST | `/popups/settings` | Leer y escribir los ajustes del módulo | — |

### Tienda {#storefront}

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/popups/active` | Las ventanas emergentes que coinciden con los valores actuales de `url`, `post_id` y `device` | — | Lectura pública con límite de solicitudes |
| POST | `/popups/{id}/display` | Registrar una visualización | `id`, `session_id` | Comprobación de escritura pública |
| POST | `/popups/{id}/convert` | Registrar una conversión | `id`, `session_id`, `conversion_type` | Comprobación de escritura pública |

## Integración con WordPress y WooCommerce {#wordpress-and-woocommerce-integration}

| Hook | Efecto |
| --- | --- |
| `wp_enqueue_scripts` | Carga los recursos de las ventanas emergentes |
| `wp_footer` | Imprime los datos iniciales que lee el script del cliente |

El módulo no se engancha a ninguna acción de pedidos, productos ni correos de WooCommerce, y no registra ningún
shortcode ni ningún bloque. Su único comportamiento propio de WooCommerce es la supresión en las URL del carrito y del
pago que se describe arriba.

### Acción emitida {#emitted-action}

| Acción | Se dispara cuando |
| --- | --- |
| `aiowc_popup_ab_winner_picked` | La tarea diaria elige una variante ganadora; recibe el ID de la ventana emergente y el ID de la variante ganadora |

## Tareas en segundo plano {#background-jobs}

Las dos se ejecutan a diario con el programador cron de WordPress.

| Hook | Propósito |
| --- | --- |
| `aiowc_popups_cleanup` | Depura las filas de visualizaciones de más de 30 días. El período de conservación es una constante, no un ajuste |
| `aiowc_popups_ab_winner` | Revisa las pruebas A/B en curso y termina las perdedoras cuando una variante alcanza una confianza de 0.95 |

## Límites de la autorización {#entitlement-limits}

La autorización `popups` controla el módulo completo. Los topes por visitante, `frequency_days` y
`max_popups_per_session`, son ajustes, no límites de la licencia, y el módulo no pone ningún tope a la cantidad de
ventanas emergentes que pueden existir.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
