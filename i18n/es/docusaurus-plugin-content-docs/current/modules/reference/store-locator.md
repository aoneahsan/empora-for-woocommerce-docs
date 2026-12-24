---
id: store-locator
title: "Localizador de tiendas: horarios y recogida"
sidebar_label: "Localizador de tiendas"
description: "Muestre sus tiendas físicas con direcciones geolocalizadas, horarios, datos de recogida y existencias por tienda, y deje que los clientes encuentren la más cercana."
keywords:
  - woocommerce store locator
  - find a store
  - store finder map
  - per store inventory
format: md
---
## Descripción general {#overview}

Localizador de tiendas guarda las ubicaciones físicas del comercio y permite que un cliente encuentre la más cercana. Cada tienda lleva su dirección, sus coordenadas, sus datos de contacto, su horario de atención (con la pausa del mediodía incluida) y si es un punto de recogida con sus propias instrucciones.

También guarda el **inventario por tienda**: cuántas unidades de un producto tiene cada ubicación, con un umbral de stock bajo, y una tarea en segundo plano lo mantiene al día. Eso es lo que permite que la página del producto responda “qué tienda tiene esto en stock”.

Una tarea de geocodificación convierte las direcciones en coordenadas, así que cada tienda se carga como una dirección y aparece en un mapa sin que nadie tenga que escribir latitudes.

Está pensado para comercios con tiendas físicas, puntos de recogida o puntos de venta.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `store_locator` |
| Nivel | Premium |
| Clave de autorización | `store_locator` |
| Pestaña de administración | `store-locator` |
| Opción de activación | `aiowc_module_enabled_store_locator` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo y se programan las tareas de geocodificación y de inventario.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica la autorización de forma centralizada antes de llamarlo.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada **`aiowc_storelocator_settings`**, y a propósito no en `aiowc_sl_settings`, porque ese prefijo pertenece al módulo Inicio de sesión social y los dos pueden estar registrados a la vez.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `google_maps_api_key` | `''` | La clave de Google Maps. **Vacía de forma predeterminada**: vea *Geocodificación* más abajo. |
| `default_zoom` | `12` | El zoom inicial del mapa. |
| `default_radius` | `25` | Hasta dónde llega una búsqueda de tiendas cercanas. |
| `radius_unit` | `km` | La unidad en la que se expresa ese radio. |
| `max_results` | `20` | Cuántas tiendas devuelve una búsqueda. |
| `enable_inventory_check` | `true` | Si se muestra el stock por tienda. |
| `show_store_hours` | `true` | Si se muestra el horario de atención. |
| `show_directions` | `true` | Si se ofrece un enlace con indicaciones para llegar. |
| `sync_interval_hours` | `6` | Cada cuánto se actualiza el inventario por tienda. |

## Geocodificación {#geocoding}

La tarea de geocodificación convierte una dirección en coordenadas; también se puede hacer a pedido para una sola tienda.

🔴 **El módulo no trae ninguna clave de API de Google Maps, y funciona sin ella.** Con una clave, geocodifica mediante la Geocoding API de Google. Con la clave vacía, recurre a **Nominatim**, el geocodificador gratuito de OpenStreetMap.

Esa alternativa es lo que permite usar el módulo desde el primer momento, y tiene dos consecuencias prácticas que conviene conocer: Nominatim es un servicio de voluntarios, con una política de uso estricta y un límite de solicitudes bajo, así que geocodificar en masa una cadena grande a través de él no es rápido ni respetuoso con el servicio; y el mapa en sí es un asunto aparte de la geocodificación: una tienda que quiera las teselas de mapa de Google necesita la clave de todos modos.

En cualquier caso, cada dirección se envía a un servicio externo de geocodificación. Eso es inherente a convertir una dirección en coordenadas, pero debería ser una decisión consciente y no una sorpresa.

## Tiendas {#stores}

| Campo | Significado |
| --- | --- |
| `name`, `slug`, `description` | Cómo se llama la tienda y cómo se describe. |
| `address_line_1`, `_2`, `city`, `state`, `postal_code`, `country` | La dirección postal. |
| `latitude`, `longitude` | Las completa la geocodificación, con ocho decimales cada una. |
| `phone`, `email`, `website` | Datos de contacto. |
| `is_active` | Si la tienda aparece en la lista. |
| `is_pickup_location` | Si los clientes pueden recoger aquí sus pedidos. **Activado de forma predeterminada.** |
| `pickup_instructions` | Qué decirle a un cliente que viene a recoger. |
| `meta_data` | Datos adicionales libres, en JSON. |

## Horario de atención {#opening-hours}

El horario es por tienda y por día de la semana, con una hora de apertura y otra de cierre, un indicador de cerrado para los días en que la tienda no atiende y una franja de **pausa**, así que una tienda que cierra a la hora de comer queda bien representada en lugar de partirse en dos filas separadas.

## Inventario por tienda {#per-store-inventory}

Una fila de inventario registra la cantidad de un producto o de una variación en una tienda, un umbral de stock bajo, un indicador de disponibilidad y cuándo se sincronizó por última vez. La cantidad pasa por el filtro `aiowc_store_locator_inventory_quantity`, así que una tienda que lleva su stock en un sistema externo puede aportar la cifra real en lugar de la guardada.

## Pantalla de administración {#admin-screen}

La pestaña **Localizador de tiendas** administra las ubicaciones, sus horarios y su inventario, lanza la geocodificación de una tienda y edita los nueve ajustes del módulo.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/store-locator/stores` | Todas las tiendas. | `manage_woocommerce` | – |
| GET / POST | `/store-locator/locations` | Listar y crear ubicaciones. | `manage_woocommerce` | `name` al crear |
| PATCH / PUT / POST / DELETE | `/store-locator/locations/{id}` | Administrar una ubicación. | `manage_woocommerce` | `id` |
| POST | `/store-locator/stores/{id}/geocode` | Geocodificar una tienda ahora. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/stores/{id}/hours` | Leer y escribir el horario de atención. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/stores/{id}/inventory` | Leer y escribir el stock por tienda. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/store-locator/settings` | Leer y escribir los ajustes. | `manage_woocommerce` | – |
| GET | `/store-locator/nearby` | Tiendas cerca de un punto (`lat`, `lng`). | Pública, con límite de solicitudes | `lat`, `lng` |
| GET | `/store-locator/geocode` | Convertir en coordenadas un lugar escrito (`q`). | Pública, con límite de solicitudes | `q` |

Las dos rutas públicas son las que usa el mapa de la parte pública: el visitante escribe un lugar, `/geocode` lo resuelve y `/nearby` devuelve las tiendas que hay alrededor. Las dos tienen límite de solicitudes, y eso importa porque cada una puede provocar una solicitud saliente a un servicio de geocodificación.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_single_product_summary` | Muestra la disponibilidad por tienda del producto que se está viendo. |
| `wp_enqueue_scripts` | Carga los recursos del mapa. |

**Shortcode** `[empora_store_locator]` muestra el localizador (el mapa, la búsqueda y los resultados) en cualquier página.

Tenga en cuenta que el prefijo del shortcode es `empora_`, igual que en los dos shortcodes de Gestión de vendedores; los de los demás módulos usan `aiowc_`.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_stores` | Las ubicaciones: nombre, slug, descripción, dirección completa, coordenadas, datos de contacto, indicadores de activa y de punto de recogida, instrucciones de recogida, metadatos libres en JSON. |
| `{prefix}aiowc_store_hours` | El horario de atención por tienda y día de la semana, con horas de apertura y de cierre, un indicador de cerrado y una franja de pausa. |
| `{prefix}aiowc_store_inventory` | El stock por tienda: el producto o la variación, la cantidad, el umbral de stock bajo, la disponibilidad y la hora de la última sincronización. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo de cron | Tarea |
| --- | --- | --- |
| `aiowc_store_locator_geocode` | cada hora | Geocodifica las tiendas que tienen dirección pero no coordenadas. |
| `aiowc_store_locator_sync_inventory` | cada hora | Actualiza el stock por tienda, pero solo cuando ya pasó `sync_interval_hours`. |

Las dos se ejecutan con WP-Cron y están desfasadas a propósito (una empieza cinco minutos después de activar el módulo y la otra, quince), para que no se ejecuten las dos en la misma pasada.

La programación de la tarea de inventario y su frecuencia **real** son dos cosas distintas. El evento de cron se dispara cada hora; luego la tarea comprueba cuánto tiempo pasó desde la última sincronización y **termina sin hacer nada** hasta que haya pasado `sync_interval_hours`. Por eso, cambiar ese ajuste tiene efecto de inmediato, sin necesidad de volver a programar el evento de cron, y por eso el ajuste y la programación no coinciden en el papel pero sí en la práctica.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Propósito |
| --- | --- |
| `aiowc_store_locator_inventory_quantity` | Filtro: aporta la cantidad real desde un sistema de stock externo. |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

## Límites de la autorización {#entitlement-limits}

`store_locator` es un permiso de sí o no, sin tope en la cantidad de tiendas, horarios o filas de inventario. El radio de búsqueda y la cantidad de resultados son ajustes de la tienda.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- **La geocodificación envía cada dirección a un servicio externo**: a Google si hay clave, a Nominatim si no la hay. La política de uso de Nominatim lo vuelve poco adecuado para geocodificar en masa una cadena grande.
- La tarea de geocodificación se ejecuta cada hora y no tiene un ajuste de intervalo propio, así que, en una tienda con muchas direcciones sin geocodificar, las va procesando de hora en hora.
- El shortcode es `[empora_store_locator]`, mientras que el de la mayoría de los módulos empieza por `aiowc_` (los dos de Gestión de vendedores también usan `empora_`), y eso es fácil de confundir al escribirlo de memoria.
- No hay importación masiva de tiendas, así que una cadena se carga ubicación por ubicación o mediante las rutas REST.
- El horario de atención no contempla días festivos ni cierres temporales: solo el patrón semanal.
