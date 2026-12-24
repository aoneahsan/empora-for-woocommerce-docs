---
id: quotes
title: "Solicitar una cotización: cesta y ofertas"
sidebar_label: "Solicitar una cotización"
description: "Los clientes llenan una cesta de cotización con productos de precio negociado, escriben a la tienda, reciben precios y, al aceptar, la cotización pasa a ser un pedido de WooCommerce."
keywords:
  - woocommerce request a quote
  - quote basket
  - b2b quoting
  - negotiated pricing
format: md
---
## Objetivo {#goal}

Cambiar “agregar al carrito” por “solicitar una cotización” en los productos cuyo precio se negocia. Un visitante
reúne productos en una lista de cotización, envía una solicitud, intercambia mensajes con la tienda y recibe los
precios ofrecidos. Una cotización aceptada se convierte en un pedido real de WooCommerce. Está pensado para tiendas que
venden a profesionales, al por mayor o por encargo.

Si la tienda solo necesita ocultar los precios y recibir consultas, sin ofertas con precio, [Modo catálogo](/modules/reference/catalog-mode) es el módulo más ligero.

Si los clientes mayoristas pagan siempre el mismo precio rebajado, no hay nada que negociar: [Ventas al por mayor](/modules/reference/wholesale) se lo muestra en cuanto inician sesión.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `quotes` |
| Pestaña de administración | `quotes` |
| Clave del módulo | `quotes` |
| Prefijo de los ajustes | `aiowc_qt_` |

Los hooks se registran solo cuando `aiowc_module_enabled_quotes` es verdadero y la licencia permite la autorización
`quotes`.

## Qué hace el código {#what-the-code-does}

- Una lista de cotización por visitante, que funciona con tres acciones de admin-ajax registradas tanto para los
  visitantes con sesión iniciada como para los que no la tienen.
- Un botón **Agregar a la cotización** que se muestra después del botón de agregar al carrito, en la página individual
  del producto y en el listado de la tienda.
- Solicitudes de cotización con el correo, el nombre, el teléfono, la empresa y las notas del cliente, además de los
  artículos solicitados.
- Una conversación en cada cotización, en la que escriben tanto el cliente como la tienda.
- Precios ofrecidos que la tienda fija por artículo, y una acción de aceptar para el cliente.
- Conversión de una cotización aceptada en un pedido de WooCommerce mediante `wc_create_order()`.
- Un endpoint **Cotizaciones** agregado al área Mi cuenta de WooCommerce, con su propia opción de menú y su propio
  título de página.
- Seis correos transaccionales enviados con `wp_mail`, que disparan las propias acciones del módulo y no el sistema de
  correos de WooCommerce.

### Estados de una cotización {#quote-statuses}

`updateStatus()` acepta exactamente seis: `pending`, `replied`, `accepted`, `declined`, `expired` y
`converted`. Cualquier otro valor se rechaza.

## Ajustes {#settings}

Se leen con `ModuleSettings` y el prefijo `aiowc_qt_`; los valores predeterminados están en `QuotesModule::DEFAULTS`.

| Ajuste | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_for_guests` | `true` | Si un visitante sin sesión iniciada puede pedir una cotización |
| `require_login` | `false` | Si una solicitud exige tener una cuenta |
| `quote_validity_days` | `14` | Días que una cotización sigue vigente antes de que la tarea de vencimiento la cierre |
| `notification_email` | vacío | La dirección a la que se envían las copias para la tienda |
| `enable_negotiations` | `true` | Si se ofrece la conversación |
| `min_quote_amount` | `0` | El importe mínimo que debe alcanzar la lista de una solicitud |
| `show_on_all_products` | `false` | Si el botón de cotización aparece en todos los productos y no solo en un grupo elegido |
| `basket_page_id` | `0` | La página que contiene el shortcode de la lista de cotización |
| `reminder_days_before` | `3` | Días antes del vencimiento en que se envía el recordatorio |

## Pantalla de administración {#admin-screen}

Pestaña de administración `quotes`. Lista las cotizaciones con filtros de estado y de búsqueda, abre una cotización
para leer y responder su conversación, fija los precios ofrecidos, cambia el estado, convierte en pedido una
cotización aceptada y muestra las cifras del resumen.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/DatabaseSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_quotes` | La solicitud en sí: los datos del cliente, el estado, las notas y la vigencia |
| `{prefix}aiowc_quote_items` | Los productos solicitados, las cantidades y los precios ofrecidos |
| `{prefix}aiowc_quote_messages` | La conversación entre el cliente y la tienda |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido.

### Cliente {#customer}

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| POST | `/quotes` | Enviar una solicitud de cotización; también acepta `name`, `phone`, `company`, `customer_notes` | `email`, `items` | Comprobación de escritura pública |
| GET | `/quotes/my-quotes` | Las cotizaciones del propio cliente, paginadas | — | Cliente |
| GET | `/quotes/{id}` | Leer una cotización | `id` | Cliente |
| POST | `/quotes/{id}/accept` | Aceptar los precios ofrecidos | `id` | Cliente |
| GET | `/quotes/{id}/messages` | Leer la conversación | `id` | Cliente |
| POST | `/quotes/{id}/messages` | Publicar un mensaje del cliente | `id`, `message` | Cliente |

### Tienda {#shop}

Permiso: administrar.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/quotes/admin` | Listar las cotizaciones, con filtro por `status` y `search`, paginadas | — |
| GET | `/quotes/overview` | Cifras agregadas para el resumen de la administración | — |
| POST | `/quotes/{id}/offer` | Fijar los precios ofrecidos para los artículos de la cotización | `id`, `prices` |
| POST | `/quotes/{id}/reply` | Publicar un mensaje de la tienda | `id`, `message` |
| PUT / PATCH / POST | `/quotes/{id}/status` | Cambiar el estado; opcionalmente registra `notes` | `id`, `status` |
| POST | `/quotes/{id}/convert` | Crear un pedido de WooCommerce a partir de la cotización | `id` |
| GET | `/quotes/settings` | Leer los ajustes | — |
| PUT / PATCH / POST | `/quotes/settings` | Actualizar los ajustes | — |

## Integración con WooCommerce y WordPress {#woocommerce-and-wordpress-integration}

### Tienda {#storefront}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `woocommerce_after_add_to_cart_button` | predeterminada | Muestra el botón de cotización en la página del producto |
| `woocommerce_after_shop_loop_item` | 15 | Muestra el botón de cotización en el listado de la tienda |
| `wp_enqueue_scripts` | predeterminada | Carga los recursos del módulo |

### Mi cuenta {#my-account}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `init` | predeterminada | Registra el endpoint de cuenta `quotes` |
| `woocommerce_account_menu_items` | predeterminada | Agrega la opción de menú Cotizaciones |
| `woocommerce_account_quotes_endpoint` | predeterminada | Muestra la página de cotizaciones |
| `the_title` | 10 | Da el título de la página del endpoint |

### Lista de cotización {#basket}

| Hook | Efecto |
| --- | --- |
| `wp_ajax_aiowc_add_to_quote_basket` / `wp_ajax_nopriv_…` | Agrega un artículo a la lista |
| `wp_ajax_aiowc_remove_from_quote_basket` / `wp_ajax_nopriv_…` | Quita un artículo |
| `wp_ajax_aiowc_update_quote_basket` / `wp_ajax_nopriv_…` | Actualiza las cantidades |

### Shortcode {#shortcode}

| Shortcode | Propósito |
| --- | --- |
| `[aiowc_quote_basket]` | Muestra la lista de cotización |

No se registra ningún bloque.

### Correos y las acciones que los disparan {#emails-and-the-actions-behind-them}

El servicio de avisos escucha cuatro de las acciones propias del módulo y envía con `wp_mail`.

| Acción | Correos que se envían |
| --- | --- |
| `aiowc_quote_created` | Aviso a la tienda y confirmación al cliente |
| `aiowc_quote_status_changed` | Aviso al cliente de aceptación, rechazo, vencimiento o conversión |
| `aiowc_quote_admin_reply` | Aviso de respuesta al cliente |
| `aiowc_quote_customer_message` | Aviso de mensaje a la tienda |

## Tareas en segundo plano {#background-jobs}

Las tres se ejecutan con el programador cron de WordPress.

| Hook | Programación | Propósito |
| --- | --- | --- |
| `aiowc_raq_check_expiration` | Cada hora | Da por vencidas las cotizaciones que superan `quote_validity_days` |
| `aiowc_quote_reminder` | Dos veces al día | Envía el recordatorio `reminder_days_before` días antes del vencimiento |
| `aiowc_raq_cleanup` | Diaria | Quita los datos de cotizaciones obsoletos |

## Límites de la autorización {#entitlement-limits}

La autorización `quotes` controla el módulo completo. `min_quote_amount` es un mínimo que fija la tienda para una
solicitud, no un límite de la licencia, y el módulo no pone tope ni a la cantidad de cotizaciones ni a los artículos de
cada una.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
