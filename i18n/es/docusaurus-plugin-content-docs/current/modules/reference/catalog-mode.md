---
id: catalog-mode
title: "Modo catálogo y solicitud de cotización"
description: "Oculte los precios y el botón de agregar al carrito y reciba consultas en su lugar, para tiendas mayoristas, de productos por encargo y profesionales que cotizan en lugar de publicar precios."
keywords:
  - woocommerce catalog mode
  - hide prices
  - quote request
  - enquiry form
format: md
---
## Descripción general {#overview}

El módulo Modo catálogo convierte una tienda WooCommerce en un catálogo que se puede recorrer: puede ocultar los precios, quitar el botón de agregar al carrito y ofrecer en su lugar un formulario de consulta. Las consultas se guardan, se responden desde la pantalla de administración y se envían por correo a las dos partes.

Está pensado para tiendas mayoristas, de productos por encargo y para profesionales, donde el precio se cotiza en lugar de publicarse, y para tiendas que quieren mantener abierto el catálogo mientras el pago está cerrado.

Aquí una consulta es un mensaje. Si la tienda debe enviar ofertas con precio que el cliente acepta y convierte en pedido, eso es [Solicitar una cotización](/modules/reference/quotes).

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `catalog_mode` |
| Nivel | Premium |
| Clave de autorización | `catalog_mode` |
| Pestaña de administración | `catalog-mode`, en **Precios y promociones** |
| Opción de activación | `aiowc_module_enabled_catalog_mode` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo, se cargan los valores predeterminados y se programa la tarea de limpieza. Todo el comportamiento en la tienda está apagado de forma predeterminada: activar el módulo no cambia nada de lo que ve un comprador hasta que se enciende al menos uno de `hide_prices`, `hide_add_to_cart` o `enable_inquiry_form`.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_cm_settings`; las opciones antiguas por clave, `aiowc_cm_<key>`, se migran en la primera lectura.

| Nombre en la API | Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- | --- |
| `hidePrices` | `hide_prices` | `false` | Registrar los filtros de precio. |
| `hideAddToCart` | `hide_add_to_cart` | `false` | Registrar los filtros del botón del carrito. |
| `enableInquiryForm` | `enable_inquiry_form` | `false` | Registrar el botón de consulta, la ventana modal y el controlador de envío. |
| `inquiryEmail` | `inquiry_email` | correo del administrador del sitio | Dirección que recibe el aviso de una consulta nueva y remitente de la respuesta. |
| `showCallForPrice` | `show_call_for_price` | `true` | Mostrar un texto de reemplazo donde habría ido un precio. |
| `replacementText` | `replacement_text` | "Contact us for pricing" | El texto que se muestra en lugar del precio. |
| `applyToRoles` | `apply_to_roles` | `[]` (todos los usuarios) | Si se define, el modo catálogo solo se aplica a los usuarios con estos roles. |
| `applyToCategories` | `apply_to_categories` | `[]` (todos los productos) | Si se define, el modo catálogo solo se aplica a los productos de estas categorías. |
| `cleanupDays` | `cleanup_days` | `180` | Antigüedad a partir de la cual se borran las consultas cerradas. `0` o menos desactiva la limpieza. |

Los tres interruptores se leen una sola vez, al registrar los hooks, así que un cambio surte efecto en la siguiente solicitud y no a mitad de una solicitud.

## Reglas {#rules}

Además de los interruptores generales del módulo, el modo catálogo se puede acotar con reglas. Cada regla tiene un tipo, un conjunto de identificadores de destino, sus propias marcas `hide_price`, `hide_cart` y `show_inquiry`, un texto de reemplazo opcional, una prioridad y una marca de activa.

Las reglas se resuelven de la más específica a la más general (`product`, después `role`, después `category`, después `global`) y, dentro de un mismo tipo, gana el número de prioridad más bajo. Gana exactamente una regla por producto y visitante; los resultados se guardan en caché por producto y rol durante la solicitud.

## Pantalla de administración {#admin-screen}

La pestaña **Modo catálogo** tiene tres subpestañas, y la activa se guarda en la URL:

| Subpestaña | Qué ofrece |
| --- | --- |
| **Reglas** | Crear, editar y borrar reglas del catálogo con un cuadro de diálogo de edición de reglas. |
| **Consultas** | La cola de consultas, un cuadro de diálogo de detalle, cambios de estado, notas de administración y respuestas. |
| **Ajustes** | Un formulario con los ajustes del módulo de arriba. |

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`. La administración requiere `manage_woocommerce` más un nonce REST en las solicitudes autenticadas por cookie. La ruta de envío acepta invitados, pero requiere un nonce REST y tiene un límite de 30 solicitudes por minuto.

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| POST | `/catalog-mode/inquire` | Enviar una consulta; acepta `customer_phone` y `message`. | `product_id`, `customer_name`, `customer_email` | Escritura pública |
| GET | `/catalog-mode/inquiries` | Listar las consultas; acepta `status`, `page`, `per_page`. | – | Administrar |
| GET | `/catalog-mode/inquiries/{id}` | Leer una consulta. | `id` | Administrar |
| PUT / PATCH / POST | `/catalog-mode/inquiries/{id}` | Actualizar el estado o las notas de administración. | `id` | Administrar |
| DELETE | `/catalog-mode/inquiries/{id}` | Borrar una consulta. | `id` | Administrar |
| POST | `/catalog-mode/inquiries/{id}/reply` | Enviar por correo una respuesta al cliente y registrarla; acepta `admin_notes`. | `id`, `reply_text` | Administrar |
| GET | `/catalog-mode/rules` | Listar las reglas; acepta `limit`, `offset`. | – | Administrar |
| POST | `/catalog-mode/rules` | Crear una regla; acepta `target_ids`, `hide_price`, `hide_cart`, `show_inquiry`, `replacement_text`, `priority`, `is_active`. | `rule_type` | Administrar |
| PUT / PATCH / POST | `/catalog-mode/rules/{id}` | Actualizar una regla. | `id` | Administrar |
| DELETE | `/catalog-mode/rules/{id}` | Borrar una regla. | `id` | Administrar |
| GET | `/catalog-mode/settings` | Leer los ajustes de arriba. | – | Administrar |
| PUT / PATCH / POST | `/catalog-mode/settings` | Actualizar los ajustes de arriba. | – | Administrar |

## Integración con WooCommerce {#woocommerce-integration}

Los controladores de la parte pública se omiten dentro de `wp-admin`, y cada grupo se registra solo cuando su interruptor está encendido.

### Ocultar precios (`hide_prices`) {#hiding-prices-hide_prices}

| Filtro | Prioridad |
| --- | --- |
| `woocommerce_get_price_html` | 100 |
| `woocommerce_cart_item_price` | 100 |
| `woocommerce_cart_item_subtotal` | 100 |
| `woocommerce_variable_price_html` | 100 |

### Ocultar el botón del carrito (`hide_add_to_cart`) {#hiding-the-cart-button-hide_add_to_cart}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `woocommerce_loop_add_to_cart_link` | 100 | Reemplaza el botón del listado. |
| `woocommerce_is_purchasable` | 100 | Marca el producto como no comprable. |
| `woocommerce_single_product_summary` | 1 | Quita la salida de agregar al carrito de la página individual del producto. |
| `woocommerce_add_to_cart_validation` | 100 | Rechaza un intento directo de agregar al carrito. |

Como se filtran tanto la posibilidad de compra como la validación de agregar al carrito, un producto oculto no se puede agregar enviando una solicitud directamente a la URL del carrito.

### Formulario de consulta (`enable_inquiry_form`) {#enquiry-form-enable_inquiry_form}

| Hook | Efecto |
| --- | --- |
| `woocommerce_single_product_summary` (35) | Muestra el botón de consulta en la página del producto. |
| `woocommerce_after_shop_loop_item` (15) | Muestra el botón de consulta en el listado. |
| `wp_footer` | Muestra la ventana modal de consulta. |
| `wp_ajax_aiowc_submit_inquiry`, `wp_ajax_nopriv_aiowc_submit_inquiry` | Atiende el envío del formulario para visitantes con sesión iniciada e invitados. |
| `wp_enqueue_scripts` | Carga los recursos del formulario de consulta. |

Por eso, el formulario se puede enviar por admin-ajax o por `POST /catalog-mode/inquire`.

### Correo {#email}

Una consulta nueva se envía por correo a `inquiry_email` o, si está vacío, a la dirección del administrador del sitio. La respuesta se le envía al cliente desde esa misma dirección. Los dos correos pasan por `wp_mail`, así que usan lo que el sitio ya tenga configurado para enviar correo.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_catalog_mode_rules` | Reglas: tipo, identificadores de destino, marcas de ocultación por regla, texto de reemplazo, prioridad y estado activo. |
| `{prefix}aiowc_catalog_inquiries` | Consultas: producto, nombre del cliente, correo, teléfono, mensaje, estado, notas de administración y respuestas. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_catalog_inquiry_cleanup` | 24 horas | Borra las consultas cerradas más antiguas que `cleanupDays`. Termina de inmediato cuando ese ajuste es `0` o menos. |

## Límites de la autorización {#entitlement-limits}

`catalog_mode` es un permiso de todo o nada, sin cuota del lado de la licencia en reglas ni consultas. El volumen de consultas está acotado por el límite de escritura pública, de 30 solicitudes por minuto por solicitante, y su retención, por `cleanupDays`.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad.
