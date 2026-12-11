---
id: wholesale
title: "Ventas al por mayor"
description: "Dé precios propios a los clientes mayoristas aprobados: roles mayoristas con descuentos y exención de impuestos, y precios de producto por rol con tramos por cantidad."
keywords:
  - woocommerce wholesale
  - b2b pricing
  - trade prices
  - quantity tiers
format: md
---
## Descripción general {#overview}

El módulo Venta mayorista da precios propios a los clientes mayoristas aprobados. Define roles mayoristas, cada uno con un descuento y una exención de impuestos opcional; guarda precios por producto y por rol con tramos por cantidad; filtra el precio de WooCommerce para que un cliente mayorista con sesión iniciada vea y pague el precio mayorista; y recibe solicitudes B2B que aprueba un administrador.

Está pensado para tiendas que venden al público y a mayoristas desde un mismo catálogo.

La API REST que hay detrás de todo esto está completa. La pantalla de administración no lo está: lea [Pantalla de administración](#admin-screen) antes de contar con ella.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `wholesale` |
| Nivel | Premium |
| Clave de autorización | `wholesale` |
| Pestaña de administración | `wholesale`, en **Fidelización y clientes** |
| Opción de activación | `aiowc_module_enabled_wholesale` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |
| Problema registrado | “la auditoría de agosto calificó de inerte la página de administración” |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programa la tarea de sincronización de precios mediante Action Scheduler en el grupo `aiowc-wholesale`. Al desactivarlo, la tarea se cancela.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_ws_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_registration` | `true` | Aceptar solicitudes B2B. |
| `registration_approval` | `true` | Una solicitud entra como `pending`; con esto desactivado, se aprueba en el acto. |
| `min_order_amount` | `0` | Mínimo que debe alcanzar un pedido en toda la tienda; cada rol puede fijar el suyo. |
| `hide_prices_guests` | `false` | Ocultar los precios y bloquear la compra a los visitantes que no iniciaron sesión. |
| `tax_exempt_roles` | `[]` | Roles que se tratan como exentos de IVA en el carrito. |

## Roles, precios y reglas {#roles-prices-and-rules}

Tres conceptos, en el orden en que los consulta la lógica que resuelve el precio:

1. **Un precio por producto con un tramo por cantidad**: una fila identificada por producto, variación, rol y cantidad mínima. Gana la mejor fila para la cantidad que hay en el carrito.
2. **Una regla por categoría**: una fila de regla del rol con el tipo `category_discount`, cuyos datos JSON indican `category_ids`, un `discount_type` y un `discount_value`. Se evalúan todas las reglas que coinciden y gana el mejor precio.
3. **El descuento propio del rol**: `percentage` o `fixed`, aplicado al precio normal del producto. Un rol con descuento cero no aporta nada.

Se usa el primero de los tres que da un precio; si ninguno lo da, el cliente paga el precio normal.

Un cliente mayorista es un usuario de WordPress cuyo metadato de estado mayorista vale `approved` y que tiene un rol asignado. Las solicitudes, las aprobaciones y los rechazos se registran en los metadatos del usuario, no en una tabla.

## Pantalla de administración {#admin-screen}

**La pestaña Venta mayorista es provisional y no funciona.** Muestra un encabezado, un botón “Agregar rol mayorista” sin controlador y una tabla Roles con una fila de ejemplo fija en el código (“Mayorista Oro, 25% de descuento, Exento de impuestos: Sí”) que no se lee de la base de datos. Sus pestañas _Solicitudes_ y _Ajustes_ no tienen ningún contenido: existen los botones de las pestañas, pero no sus paneles.

La pantalla no llama a ningún endpoint. Hasta que esa pantalla se construya, a todo lo que sigue solo se llega mediante la API REST.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`. Todo requiere `manage_woocommerce` (y un nonce REST en las solicitudes autenticadas por cookie), excepto las dos rutas de solicitud que indican otra cosa.

### Roles {#roles}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/wholesale/roles` | Listar los roles. | – |
| POST | `/wholesale/roles` | Crear un rol; acepta `discount_type`, `discount_value`, `min_order_amount`, `tax_exempt`. | `role_key`, `name` |
| PUT / PATCH / POST | `/wholesale/roles/{id}` | Actualizar un rol. | `id` |
| DELETE | `/wholesale/roles/{id}` | Borrar un rol. | `id` |

### Precios y reglas {#prices-and-rules}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/wholesale/prices` | Precios, filtrados por `product_id` y `role_id`. | – |
| POST | `/wholesale/prices` | Crear o actualizar una fila de precio, con `variation_id` y `min_quantity`. | `product_id`, `role_id`, `price` |
| DELETE | `/wholesale/prices/{id}` | Borrar una fila de precio. | `id` |
| GET | `/wholesale/rules` | Reglas, filtradas por `role_id`. | – |
| POST | `/wholesale/rules` | Crear una regla. | `role_id`, `rule_type`, `rule_data` |
| PUT / PATCH / POST | `/wholesale/rules/{id}` | Actualizar una regla. | `id` |
| DELETE | `/wholesale/rules/{id}` | Borrar una regla. | `id` |

### Solicitudes, resumen y ajustes {#registrations-overview-and-settings}

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| POST | `/wholesale/register` | Enviar una solicitud, con nombre de la empresa, identificación fiscal, teléfono, dirección y mensaje. | Usuario con sesión iniciada | `role_id` |
| GET | `/wholesale/register/status` | El estado de la solicitud propia de quien hace la consulta. | Usuario con sesión iniciada | – |
| GET | `/wholesale/registrations` | Solicitudes pendientes de revisión. | `manage_woocommerce` | – |
| POST | `/wholesale/registrations/{user_id}/approve` | Aprobar una solicitud y asignar el rol solicitado. | `manage_woocommerce` | `user_id` |
| POST | `/wholesale/registrations/{user_id}/reject` | Rechazar una, con un `reason` opcional. | `manage_woocommerce` | `user_id` |
| GET | `/wholesale/overview` | Totales para el resumen del administrador. | `manage_woocommerce` | – |
| GET | `/wholesale/settings` | Leer los ajustes de arriba. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wholesale/settings` | Actualizar los ajustes de arriba. | `manage_woocommerce` | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `woocommerce_product_get_price` | 99 | Sustituye el precio por el precio mayorista. |
| `woocommerce_product_get_regular_price` | 99 | Sustituye el precio normal para un cliente mayorista. |
| `woocommerce_product_variation_get_price` | 99 | Lo mismo para las variaciones. |
| `woocommerce_product_variation_get_regular_price` | 99 | Lo mismo para las variaciones. |
| `woocommerce_get_price_html` | 99 | Reescribe el precio que se muestra. |
| `woocommerce_get_price_html` | 100 | Oculta el precio a los invitados cuando `hide_prices_guests` está activado. |
| `woocommerce_is_purchasable` | 100 | Bloquea la compra a los invitados con ese mismo ajuste. |
| `woocommerce_before_calculate_totals` | 99 | Aplica los precios mayoristas al carrito. |
| `woocommerce_check_cart_items` | 10 | Hace cumplir el monto mínimo del pedido. |
| `woocommerce_cart_totals_before_order_total` y `woocommerce_review_order_before_order_total` | 10 | Muestra cuánto ahorró el cliente. |
| `woocommerce_customer_is_vat_exempt` | 10 | Aplica la exención de impuestos del rol. |
| `woocommerce_cart_item_name` | 10 | Marca una línea del carrito como de precio mayorista. |
| `woocommerce_account_menu_items` | 10 | Agrega a Mi cuenta la página de solicitud mayorista. |
| `woocommerce_account_wholesale-register_endpoint` | 10 | Muestra esa página. |
| `woocommerce_register_form` | 10 | Agrega los campos mayoristas al formulario de registro. |
| `woocommerce_created_customer` | 10 | Procesa una solicitud mayorista enviada al registrarse. |
| `wp_loaded` | 10 | Atiende el POST del formulario de solicitud independiente. |

El controlador de solicitudes no se registra dentro de `wp-admin`; los controladores de precios y del carrito se registran siempre.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_wholesale_roles` | Roles: clave (única), nombre, tipo y valor del descuento, monto mínimo del pedido, indicador de exento de impuestos, indicador de activo. |
| `{prefix}aiowc_wholesale_prices` | Precios por producto: producto, variación, rol, precio, cantidad mínima. Únicos por esa combinación. |
| `{prefix}aiowc_wholesale_rules` | Reglas de los roles: tipo, datos JSON, indicador de activa, prioridad. |

Los datos de la solicitud, el rol solicitado, el estado de aprobación y el motivo de un rechazo, si lo hay, se guardan en los **metadatos del usuario**, no en una tabla.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | Tarea |
| --- | --- | --- | --- |
| `aiowc_wholesale_price_sync` | 6 horas | `aiowc-wholesale` | Traslada el precio por rol de un producto variable a las variaciones que no tienen uno, y borra las filas de precio cuyo producto o variación se eliminó. |

## Límites de la autorización {#entitlement-limits}

`wholesale` es un permiso de sí o no, sin tope de roles, precios ni clientes mayoristas. Los límites numéricos son ajustes de la tienda: los montos mínimos de pedido de toda la tienda y de cada rol.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo. En los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- **La pantalla de administración es provisional.** Su tabla de roles muestra un ejemplo fijo en el código, su botón no hace nada y sus pestañas de solicitudes y de ajustes no muestran contenido. En la práctica, los roles, los precios, las reglas, las solicitudes y los ajustes solo se manejan por REST.
- No hay pantalla para fijar el precio mayorista de un producto, así que los precios se tienen que enviar directamente a `/wholesale/prices`.
- `rule_type` es una cadena libre en la tabla y la ruta de creación acepta cualquier valor, pero la lógica que resuelve el precio solo busca `category_discount`. Una regla de cualquier otro tipo se guarda y nunca se consulta.
