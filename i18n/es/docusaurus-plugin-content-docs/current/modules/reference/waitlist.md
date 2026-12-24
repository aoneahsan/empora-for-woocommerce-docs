---
id: waitlist
title: "Lista de espera de productos"
description: "La lista de espera más sencilla: una casilla de consentimiento, un formulario por producto o variación, y el correo de que ya hay existencias, enviado solo o cuando usted elija."
keywords:
  - woocommerce waitlist
  - out of stock
  - back in stock email
  - product interest
format: md
---
## Descripción general {#overview}

El módulo Lista de espera permite que un comprador registre su interés en un producto agotado y reciba un correo cuando vuelva. En la página del producto se dibuja un formulario para unirse, las entradas se guardan por producto o por variación, y los correos salen automáticamente cuando vuelve el stock o manualmente desde la pantalla de administración.

Está pensado para tiendas que quieren una fila de espera en sus productos agotados y controlar cuándo se envía el correo de “ya volvió”: el ajuste de retraso existe para poder revisar una reposición antes de avisar a cientos de clientes.

Se superpone con [Avisos de nueva disponibilidad](/modules/reference/stock-alerts), que hace el mismo trabajo con doble opt-in, análisis de la demanda y un registro de avisos. Este módulo es el más sencillo de los dos: el consentimiento es una sola casilla obligatoria y no hay paso de confirmación del opt-in.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `waitlist` |
| Nivel | Premium |
| Clave de autorización | `waitlist` |
| Pestaña de administración | `waitlist`, en **Experiencia de producto** |
| Opción de activación | `aiowc_module_enabled_waitlist` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas. Al desactivarlo se cancela su programación.

## Ajustes {#settings}

Se guardan en la fila de opciones `aiowc_wl_settings`, que se escribe con autoload desactivado. Solo se cargan cuando esa fila está vacía.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_waitlist` | `true` | Aceptar entradas nuevas. Desactivado, todo intento de unirse falla con `waitlist_disabled`. |
| `require_login` | `false` | Rechazar con `login_required` la inscripción de un invitado. |
| `auto_notify` | `true` | Enviar automáticamente cuando vuelve el stock. Desactivado, solo envía el control de la administración. |
| `notification_delay` | `0` | Minutos de espera después de una reposición antes de enviar. Por encima de cero, se programa un evento único en lugar de enviar en el momento. |
| `max_waitlist_size` | `0` | Tope por producto; `0` significa sin tope. Una lista llena rechaza con `waitlist_full`. |
| `priority_window_hours` | `24` | Se carga, pero no se lee en ningún lado: vea [Limitaciones conocidas](#known-gaps). |

> El prefijo de ajustes `aiowc_wl_` también lo usa el módulo [Lista de deseos](/modules/reference/wishlist), así que los dos escriben en la misma fila `aiowc_wl_settings`. Vea [Limitaciones conocidas](#known-gaps).

## Unirse a la lista {#joining}

`WaitlistService::joinWaitlist()` rechaza en este orden, cada caso con su propio código de error: una dirección de correo no válida, la falta de consentimiento, el módulo desactivado, un invitado cuando `require_login` está activado, un producto desconocido, un producto que **ya tiene stock**, una dirección que ya está en la lista de ese producto y una lista que llegó a `max_waitlist_size`. Solo entonces se escribe la entrada, con el estado `active` y el consentimiento registrado.

## Pantalla de administración {#admin-screen}

La pestaña **Lista de espera de productos** envía los correos de nueva disponibilidad. Usted escribe un ID de producto y, si lo desea, un ID de variación, y luego elige **Mostrar quién espera**, que lee `GET /waitlist/entries` para ese producto, o **Avisar a todos los que esperan**, que se envía después de una confirmación. La pantalla dice con claridad que el correo real llega a clientes reales y que no se puede deshacer, e informa cuántos se enviaron y cuántos fallaron.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| POST | `/waitlist/join` | Unirse a la lista de espera de un producto o de una variación. | Abierta a invitados, nonce REST, 30 solicitudes por minuto | `product_id`, `email`, `consent` |
| DELETE | `/waitlist/{id}/leave` | Salir de una entrada. Se comprueba que pertenezca al usuario con sesión iniciada. | Usuario con sesión iniciada | `id` |
| GET | `/waitlist/my-items` | Las entradas propias del usuario con sesión iniciada. | Usuario con sesión iniciada | – |
| GET | `/waitlist/entries` | Una página de entradas, que se puede acotar con `product_id`. `per_page` tiene un tope de 50 y un valor predeterminado de 20. | `manage_woocommerce` | – |
| POST | `/waitlist/notify-all` | Escribir por correo a todos los que esperan un producto. Envía de inmediato; devuelve `sent` y `failed`. | `manage_woocommerce` | `product_id` |
| GET | `/waitlist/settings` | Leer los ajustes. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/waitlist/settings` | Actualizar los ajustes. | `manage_woocommerce` | – |

`notify-all` no hace nada e informa cero cuando el producto no tiene stock en el momento en que se ejecuta.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 32 | Dibuja el formulario para unirse. |
| `woocommerce_product_set_stock_status` | 10 | Con `instock`, dispara los avisos de ese producto. |
| `woocommerce_variation_set_stock_status` | 10 | Con `instock`, dispara los avisos del producto principal de esa variación y de la variación. |

Los dos hooks de stock respetan `auto_notify`. Cuando `notification_delay` es mayor que cero, programan un evento único `aiowc_waitlist_check_stock` en lugar de enviar en el momento.

**Shortcode** `[aiowc_waitlist_form]` muestra el formulario para unirse fuera de la página del producto.

El correo se envía con `wp_mail()`.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_waitlists` | Una fila por comprador en espera: producto, variación, ID de usuario, correo, estado, consentimiento, fecha del aviso. |
| `{prefix}aiowc_waitlist_notifications` | Una fila por aviso enviado, con una columna `opened_at`. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_waitlist_check_stock` | cada hora | Recorre los productos con entradas activas y avisa de los que volvieron a tener stock. Termina de inmediato cuando `auto_notify` está desactivado. |
| `aiowc_waitlist_cleanup` | cada día | Elimina las entradas caducadas. |

## Límites de la autorización {#entitlement-limits}

`waitlist` es un permiso de sí o no, sin tope numérico. Los límites numéricos son `max_waitlist_size`, un ajuste de la tienda, y el tope de 50 filas por página de la ruta de entradas.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo. En los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- **El prefijo de ajustes choca con Lista de deseos.** Los dos módulos declaran `SETTINGS_PREFIX = 'aiowc_wl_'` y los dos guardan en `aiowc_wl_settings`. Lista de espera solo carga sus valores predeterminados cuando esa fila está vacía, así que, si Lista de deseos se activa primero, la fila ya existe y las claves de Lista de espera nunca se escriben: su servicio recurre entonces a sus propios valores predeterminados, fijos en el código, y el administrador no puede cambiarlos.
- ~~No hay ruta ni pantalla de ajustes.~~ **Corregido el 14 de septiembre de 2026:** los ajustes se pueden editar desde la pestaña **Ajustes** mediante `GET`/`PATCH /waitlist/settings`. 🔴 El choque de prefijos de arriba sigue vigente: un formulario no sirve de nada si Lista de deseos es dueña de la fila donde se escriben los valores.
- `priority_window_hours` se carga y nunca se lee.
- La tabla de avisos tiene una columna `opened_at`, pero nada la escribe: no hay seguimiento de aperturas.
- La vía con retraso programa el hook de la tarea horaria como un evento único, así que avisa de todos los productos que volvieron a tener stock, no solo del que lo provocó.
