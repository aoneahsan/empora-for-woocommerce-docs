---
id: wishlist
title: "Lista de deseos: listas guardadas y avisos de precio"
sidebar_label: "Lista de deseos"
description: "Los clientes, también los invitados, guardan productos de WooCommerce en más de una lista, comparten una por enlace y reciben un correo cuando baja el precio de algo guardado."
keywords:
  - woocommerce wishlist
  - saved products
  - price drop alert
  - share wishlist
format: md
---
## Descripción general {#overview}

El módulo Lista de deseos permite que los compradores guarden productos para después, tengan más de una lista, compartan una lista con un enlace y reciban un correo cuando algo que guardaron baja de precio. Los invitados también tienen lista de deseos, ligada a su sesión de WooCommerce, que se fusiona con su cuenta cuando inician sesión.

Está pensado para tiendas donde la gente mira mucho antes de comprar, y donde vale la pena avisar por correo sobre una lista de artículos guardados cuando cambia el precio.

Es un módulo del nivel gratuito: lo conceden las autorizaciones predeterminadas, así que funciona sin licencia.

Para los clientes que dudan entre unos pocos productos parecidos, el módulo gratuito [Comparador de productos](/modules/reference/compare) los pone lado a lado.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `wishlist` |
| Nivel | Free |
| Clave de autorización | `wishlist` |
| Pestaña de administración | `wishlist`, en **Fidelización y clientes** |
| Opción de activación | `aiowc_module_enabled_wishlist` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas mediante Action Scheduler en el grupo `aiowc-wishlist`. Al desactivarlo, esas tareas se cancelan. Los controladores de la parte pública no se construyen dentro de `wp-admin`.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_wl_settings`; las opciones antiguas por clave, `aiowc_wl_<key>`, se migran en la primera lectura. La capa REST expone cada clave con un nombre en camelCase, que se vuelve a convertir al escribir.

| Nombre en la API | Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- | --- |
| `enableForGuests` | `enable_for_guests` | `true` | Permitir listas de deseos a los compradores que no iniciaron sesión. |
| `defaultPrivacy` | `default_privacy` | `private` | `private`, `shared` (por enlace) o `public`. |
| `buttonPosition` | `button_position` | `after_add_to_cart` | Dónde se dibuja el botón para guardar en la página del producto. |
| `showCount` | `show_count` | `true` | Lo lee la API de ajustes, pero ningún controlador de la parte pública: vea [Limitaciones conocidas](#known-gaps). |
| `priceDropThreshold` | `price_drop_threshold` | `10` | Caída porcentual que cuenta como bajada de precio. |
| `priceDropEmail` | `price_drop_email` | `true` | Enviar el correo de bajada de precio. Desactivado, la tarea termina sin comprobar nada. |
| `maxWishlistsPerUser` | `max_wishlists_per_user` | `5` | Tope de listas por comprador. |
| `cleanupDays` | `cleanup_days` | `90` | Antigüedad a partir de la cual la tarea de limpieza elimina una lista de invitado abandonada. |

> El prefijo de ajustes `aiowc_wl_` también lo usa el módulo [Lista de espera](/modules/reference/waitlist), así que los dos escriben en la misma fila `aiowc_wl_settings`. Vea [Limitaciones conocidas](#known-gaps).

## Identidad: con sesión iniciada e invitado {#identity-signed-in-and-guest}

Una fila de lista de deseos lleva un `user_id` o un `session_id`, nunca los dos. Para un invitado, el ID de sesión es el ID de cliente de WooCommerce, así que la lista se conserva entre cargas de página sin necesidad de una cuenta. Con `wp_login`, el módulo fusiona las listas de invitado de esa sesión con las del usuario que inició sesión.

`wishlist_session_permission` es la protección de casi todas las rutas: limita a 120 solicitudes por minuto, exige un nonce REST y rechaza directamente a un invitado con `aiowc_wishlist_login_required` cuando `enableForGuests` está desactivado.

## Privacidad y compartir {#privacy-and-sharing}

Cada lista tiene uno de tres valores de privacidad. `GET /wishlists/{id}/share` devuelve una URL para compartir construida con el slug de la lista, y `GET /wishlists/shared/{slug}` es la única lectura pública: no pide credenciales y tiene límite de solicitudes.

## Bajadas de precio {#price-drops}

`PriceDropService::checkAndNotify()` compara el `price_at_add` de cada artículo guardado con el precio actual, reúne todo lo que bajó al menos un `priceDropThreshold` por ciento, lo agrupa por comprador y envía un correo por comprador. Después de un envío correcto, reescribe `price_at_add` para que la misma bajada no se informe otra vez.

Toda la tarea termina de inmediato cuando `priceDropEmail` está desactivado.

## Pantalla de administración {#admin-screen}

La pestaña **Lista de deseos y favoritos** es una sola pantalla:

- Cuatro recuadros: listas de deseos, artículos guardados, compradores con sesión iniciada y listas de deseos de invitados.
- **Productos más guardados**, una tabla de lo que aparece en más listas.
- **Comportamiento en la tienda**, un formulario con los ajustes de arriba: listas de deseos para invitados, conteo de guardados, correos de bajada de precio, privacidad predeterminada, posición del botón, umbral, máximo de listas y días para la limpieza.

Llama a `GET /wishlists/overview`, `GET /wishlists/settings` y `PUT /wishlists/settings`.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`. Salvo que se indique otra cosa, el permiso es la protección de sesión descrita arriba.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/wishlists` | Las listas de quien hace la solicitud. | Protección de sesión | – |
| POST | `/wishlists` | Crear una lista, con `privacy`. | Protección de sesión | `title` |
| GET | `/wishlists/{id}` | Leer una lista con sus artículos. | Protección de sesión | `id` |
| PUT / PATCH / POST | `/wishlists/{id}` | Cambiar el nombre de una lista o su privacidad. | Protección de sesión | `id` |
| DELETE | `/wishlists/{id}` | Borrar una lista. | Protección de sesión | `id` |
| POST | `/wishlists/{id}/items` | Agregar un producto, con `variation_id` y `quantity`. | Protección de sesión | `id`, `product_id` |
| DELETE | `/wishlists/items/{item_id}` | Quitar un artículo. | Protección de sesión | `item_id` |
| POST | `/wishlists/{id}/move-to-cart` | Pasar al carrito todos los artículos de la lista. | Protección de sesión | `id` |
| GET | `/wishlists/{id}/share` | La URL para compartir una lista. | Protección de sesión | `id` |
| POST | `/wishlists/quick-add` | Agregar un producto a la lista predeterminada de quien hace la solicitud y crearla si hace falta. | Protección de sesión | `product_id` |
| GET | `/wishlists/shared/{slug}` | Leer una lista compartida por su slug. Sin credenciales. | Lectura abierta, 120 por minuto | `slug` |
| GET | `/wishlists/overview` | Totales y productos más guardados para la pantalla de administración. | `manage_woocommerce` | – |
| GET | `/wishlists/settings` | Leer los ajustes de arriba, en camelCase. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wishlists/settings` | Actualizar los ajustes de arriba. | `manage_woocommerce` | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_before_add_to_cart_button` / `woocommerce_after_add_to_cart_button` / `woocommerce_after_single_product_summary` | Dibuja el botón para guardar en la posición que indique `buttonPosition`. |
| `woocommerce_after_shop_loop_item` (15) | Dibuja el botón para guardar en el listado de la tienda. |
| `woocommerce_cart_item_remove_link` | Agrega un enlace “Mover a la lista de deseos” junto a cada línea del carrito. |
| `wp_loaded` | Atiende ese traslado. |
| `wp_login` | Fusiona con la cuenta las listas de deseos de la sesión de invitado. |
| `woocommerce_account_menu_items` | Agrega **Listas de deseos** a Mi cuenta. |
| `woocommerce_account_wishlists_endpoint` | Muestra la página de listas de deseos. |
| `init` | Registra el endpoint de cuenta `wishlists`. |
| `the_title` | Fija el título de la página en ese endpoint. |
| `wp_enqueue_scripts` | Carga los recursos de la parte pública. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_wishlists` | Una fila por lista: ID de usuario **o** ID de sesión, título, slug, indicador de predeterminada, privacidad. |
| `{prefix}aiowc_wishlist_items` | Artículos guardados: producto, variación, cantidad, fecha en que se agregó, nota, prioridad y el precio en el momento de guardarlo. Únicos por lista, producto y variación. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | Tarea |
| --- | --- | --- | --- |
| `aiowc_wishlist_price_drop_check` | 12 horas | `aiowc-wishlist` | Busca los artículos que superaron el umbral de bajada y escribe por correo a sus dueños. |
| `aiowc_wishlist_cleanup` | cada día | `aiowc-wishlist` | Elimina las listas abandonadas durante más de `cleanupDays`. |

## Límites de la autorización {#entitlement-limits}

`wishlist` se concede en el nivel gratuito, así que la autorización no impone nada. Los límites propios de la tienda son `maxWishlistsPerUser`, el plazo de `cleanupDays` y el límite de 120 solicitudes por minuto de las rutas con protección de sesión.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo. En los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- **El prefijo de ajustes choca con Lista de espera.** Los dos módulos declaran `SETTINGS_PREFIX = 'aiowc_wl_'` y los dos guardan en `aiowc_wl_settings`. Lista de deseos lee mediante `ModuleSettings`, que combina sus propios valores predeterminados con lo que tenga la fila, así que sigue funcionando; pero las claves de los dos módulos comparten una sola fila, y Lista de espera, que solo carga sus valores cuando la fila está vacía, nunca escribe los suyos.
- **La privacidad de una lista de deseos predeterminada se lee de una opción antigua.** `WishlistRepository::createDefault()` llama a `get_option('aiowc_wl_default_privacy', 'private')` en lugar de leer el ajuste agrupado. Una vez que existe la fila agrupada, la migración borra esa clave antigua, así que una lista predeterminada recién creada siempre es `private`, sea cual sea `defaultPrivacy` (`includes/Modules/Wishlist/Repository/WishlistRepository.php:143`).
- **`showCount` no tiene ningún efecto en la tienda.** Se guarda, lo devuelve la API de ajustes y aparece en el formulario de la administración, pero ningún controlador de la parte pública lo lee.
- No hay pantalla de administración para consultar o editar listas de deseos concretas; el resumen solo informa los totales y los productos más guardados.
