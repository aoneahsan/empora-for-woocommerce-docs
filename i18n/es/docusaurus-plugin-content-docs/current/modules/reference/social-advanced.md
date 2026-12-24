---
id: social-advanced
title: "Integración con redes sociales (avanzado)"
description: "Botones para compartir con contador, fotos de compradores moderadas y envío del catálogo a Facebook, Instagram y Pinterest."
keywords:
  - woocommerce social sharing
  - user generated content
  - product catalogue feed
format: md
---
## Descripción general {#overview}

El módulo de redes sociales hace tres cosas distintas: muestra botones para compartir en la página del producto y cuenta lo que se comparte; acepta fotos o videos que los compradores envían sobre un producto y los retiene para moderarlos, y envía el catálogo de productos a Facebook, Instagram y Pinterest. Los botones para iniciar sesión son del módulo [Inicio de sesión social](/modules/reference/social-login).

Está pensado para tiendas que quieren que las páginas de producto muestren cuántas veces se compartieron y fotos de compradores, y que ya tienen credenciales de desarrollador de Meta y Pinterest. Sin esas credenciales no pasa nada fuera del sitio: la sincronización del catálogo devuelve cero sincronizados en lugar de fallar.

Es un módulo del nivel gratuito: lo conceden las autorizaciones predeterminadas, así que funciona sin licencia.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `social-advanced` |
| Nivel | Free |
| Clave de autorización | `social-advanced` |
| Pestaña de administración | `social-advanced`, en **Marketing y correo** |
| Opción de activación | `aiowc_module_enabled_social-advanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo, se guardan los valores predeterminados y se programa la tarea del catálogo. Al desactivarlo, la tarea se quita.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_soc_settings`; las opciones antiguas por clave, `aiowc_soc_<key>`, se migran en la primera lectura.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_share_buttons` | `true` | Mostrar los botones para compartir y los contadores en la página del producto. |
| `enable_user_content` | `true` | Acepta fotos y videos de los compradores. Desactivado, la ruta responde 403. |
| `facebook_access_token` | `''` | Token de la Graph API que usa la sincronización del catálogo. |
| `facebook_catalog_id` | `''` | Catálogo de destino de la sincronización con Facebook e Instagram. |
| `pinterest_feed_key` | `''` | Condición para escribir el archivo del feed de Pinterest; vacío significa que el feed se omite. |

El ajuste de los botones para compartir se lee una vez, al registrar los hooks: si está desactivado, los botones no se agregan en esa solicitud.

La subpestaña **Ajustes** edita estos valores mediante `GET` y `PATCH`/`POST`/`PUT` en `/social/settings`, solo para administradores. 🔴 **La lectura oculta las credenciales**: `facebook_access_token` y `pinterest_feed_key` se aceptan al escribir y nunca se devuelven al leer.

## Pantalla de administración {#admin-screen}

La pestaña **Redes sociales** tiene dos subpestañas.

**Revisión de contenido** tiene dos tarjetas. **Contribuciones** es la cola de moderación, que se lee de `GET /social/content/queue`: una tabla paginada con ID, producto, tipo, contenido, leyenda y fecha de envío, filtrada según si una contribución espera revisión, está aprobada o está rechazada, con aprobar y rechazar en cada fila. Las dos decisiones se aplican de inmediato y no se pueden deshacer. Debajo, una segunda tarjeta lee el contenido _aprobado_ de un ID de producto, para poder confirmar una aprobación tal como la vería un comprador.

**Sincronización del catálogo** envía el catálogo a una plataforma o a todas, e informa los resultados por plataforma. Una plataforma que falta en la respuesta no se ejecutó, y la pantalla la distingue de una plataforma que se ejecutó y no sincronizó nada.

## Seguimiento de lo que se comparte {#share-tracking}

Se reconocen seis plataformas: `facebook`, `twitter`, `pinterest`, `linkedin`, `whatsapp`, `email`. Cualquier otra se rechaza. Cada vez que se comparte se cuenta por producto y plataforma en una sola fila con una clave única para el par, así que los conteos se acumulan en lugar de duplicarse.

## Sincronización del catálogo {#catalogue-sync}

| Plataforma | Qué pasa |
| --- | --- |
| Facebook | Envía los productos a `graph.facebook.com/v18.0/{catalog_id}/products`. Necesita el token y el ID del catálogo; sin ellos devuelve cero sincronizados y ningún error. |
| Instagram | Delega en la sincronización de Facebook: es el mismo catálogo, no una integración aparte. |
| Pinterest | Escribe un archivo de feed XML en el directorio de subidas. Necesita que `pinterest_feed_key` esté definido. |

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| POST | `/social/share` | Registrar que un producto se compartió en una plataforma y devolver el conteo nuevo. | Abierta a invitados, nonce de REST, 30 solicitudes por minuto | `product_id`, `platform` |
| GET | `/social/content/{product_id}` | Listar el contenido **aprobado** de un producto, con un máximo de 50 filas. | Lectura abierta, 120 solicitudes por minuto | `product_id` |
| GET | `/social/content/queue` | La cola de moderación: contribuciones por `status` (de forma predeterminada `pending`), paginadas con `page` y `per_page` (máximo 50). | `manage_woocommerce` | – |
| POST | `/social/content` | Enviar contenido sobre un producto; se guarda con el estado `pending`. | Usuario con sesión iniciada | `product_id`, `content_url` |
| POST | `/social/content/{id}/approve` | Aprobar una contribución. | `manage_woocommerce` | `id` |
| POST | `/social/content/{id}/reject` | Rechazar una contribución. | `manage_woocommerce` | `id` |
| POST | `/social/sync-catalog` | Ejecutar la sincronización del catálogo para `facebook`, `instagram`, `pinterest` o `all`. | `manage_woocommerce` | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 38 | Muestra los seis botones para compartir (solo cuando `enable_share_buttons` está activado). |
| `woocommerce_product_meta_end` | 10 | Muestra los contadores de lo compartido debajo de los metadatos del producto. |

**Shortcodes**

| Shortcode | Muestra |
| --- | --- |
| `[aiowc_social_share product_id="123"]` | Los botones para compartir de un producto indicado. |
| `[aiowc_social_gallery product_id="123" limit="12"]` | El contenido aprobado de los compradores de un producto. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_social_shares` | Una fila por producto y plataforma, con su conteo de veces compartido y la última actualización. |
| `{prefix}aiowc_user_content` | Contribuciones de compradores: producto, usuario, tipo, URL, leyenda y estado. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_social_sync_catalog` | diaria | Ejecuta las sincronizaciones con Facebook, Instagram y Pinterest y registra los conteos. |

## Límites de la autorización {#entitlement-limits}

`social-advanced` se concede en el nivel gratuito, así que la autorización no impone nada. Los límites prácticos son los del propio módulo: 50 elementos aprobados por lectura de producto y 2,000 productos en el feed de Pinterest.

## Limitaciones conocidas {#known-gaps}

- **La lectura pública por producto solo devuelve contenido aprobado.** `listContent` tiene el estado `approved` fijo en el código y no recibe ningún argumento de estado, lo cual es correcto para una página de la tienda. Todo lo demás (pendiente o rechazado) solo se puede ver mediante la ruta de la cola de administración.
- Instagram no es una integración aparte: reutiliza la llamada al catálogo de Facebook.
