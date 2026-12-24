---
id: stock-alerts
title: "Avisos de nueva disponibilidad"
description: "El módulo más completo para avisar de la reposición: un formulario con doble confirmación, un correo cuando vuelven las existencias, un registro de cada aviso y un informe de lo que se espera."
keywords:
  - woocommerce back in stock
  - notify me
  - stock alerts
  - restock email
format: md
---
## Descripción general {#overview}

El módulo Avisos de stock pone un formulario de “Avisarme” en los productos agotados, guarda la lista de las personas que esperan y les escribe por correo cuando el producto vuelve. Funciona con los productos simples y con cada variación de un producto variable.

Está pensado para las tiendas que pierden ventas en las páginas de productos agotados y quieren saber qué productos espera de verdad la gente. El módulo también consolida esa demanda, de modo que la lista de espera sirve además como señal de qué conviene reponer.

[Lista de espera de productos](/modules/reference/waitlist) hace el mismo trabajo de forma más sencilla: una casilla de consentimiento, sin confirmación doble y sin informe de demanda.

Las suscripciones pueden exigir un clic de confirmación antes de contar (doble opt-in, activado de forma predeterminada), y cada correo de aviso lleva un enlace de baja que funciona sin iniciar sesión.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `stock_alerts` |
| Nivel | Premium |
| Clave de autorización | `stock_alerts` |
| Pestaña de administración | `stock-alerts`, en **Experiencia de producto** |
| Opción de activación | `aiowc_module_enabled_stock_alerts` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas mediante Action Scheduler en el grupo `aiowc`. Al desactivarlo, esas tareas se cancelan.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_bis_settings`, que se escribe con autoload desactivado.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_guest_subscriptions` | `true` | Aceptar suscripciones de compradores que no iniciaron sesión. |
| `require_double_optin` | `true` | Una suscripción solo cuenta cuando se abre el enlace de confirmación enviado por correo. |
| `notification_email_template` | `default` | Qué plantilla usa el correo de aviso. |
| `batch_size` | `50` | Máximo de avisos que se envían en una pasada para un mismo producto. |
| `auto_unsubscribe_after_days` | `90` | Antigüedad a partir de la cual la tarea de limpieza retira las suscripciones caducadas. |
| `show_waitlist_count` | `false` | Mostrar en la página del producto cuántas personas ya están esperando. |

## Pantalla de administración {#admin-screen}

La pestaña **Avisos de stock** es una sola pantalla: una tabla paginada de suscripciones a avisos de reposición, con un cuadro de búsqueda por dirección de correo y un filtro de estado con _Esperando reposición_, _Aviso enviado_, _Dado de baja_ y _Todos_. Cada fila muestra cuándo se hizo la suscripción, el producto (con el ID de la variación, si la hay), el correo del cliente, el estado y la fecha del aviso.

Llama a `GET /stock-alerts/subscriptions` con `page`, `per_page`, `status` y `search`. Las rutas de análisis de la demanda y de historial de avisos que aparecen abajo no tienen pantalla.

## Estados de la suscripción {#subscription-states}

| Estado | Significado |
| --- | --- |
| `active` | Esperando a que vuelva el producto. |
| `notified` | Ya se envió el correo de nueva disponibilidad. |
| `unsubscribed` | La retiró el cliente, o la tarea de limpieza al cumplirse el plazo de caducidad. |

Con el doble opt-in activado, cada fila nueva se escribe con un `optin_token` y no recibe aviso hasta que `optin_confirmed_at` tenga un valor. Cuando se exige el doble opt-in, `NotificationService` solo lee las suscripciones confirmadas.

## Enlaces de baja y de confirmación {#unsubscribe-and-confirmation-links}

Un enlace de baja se abre desde un cliente de correo, así que no puede llevar un nonce de WordPress: los nonces están ligados a una sesión y vencen en menos de un día. En su lugar, el módulo deriva un token con `wp_hash()` bajo el esquema `nonce`, a partir de la dirección de correo, el ID del producto y el ID de la variación. El token es la credencial: sin él, el controlador aceptaría una dirección y un ID de producto tomados tal cual de la cadena de consulta, y cualquiera podría dar de baja a cualquier otra persona.

Los dos lados normalizan la dirección con `sanitize_email()` y convierten los ID a enteros antes de calcular el hash, porque el controlador recibe la dirección ya decodificada de la URL y el generador la recibe tal como está guardada.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`. Las rutas de administrador requieren `manage_woocommerce` y, en las solicitudes autenticadas por cookie, un nonce REST.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/stock-alerts/subscriptions` | Suscripciones paginadas; filtros `status`, `product_id`, `search`. | `manage_woocommerce` | – |
| GET | `/stock-alerts/subscriptions/{id}` | Leer una suscripción. | `manage_woocommerce` | – |
| DELETE | `/stock-alerts/subscriptions/{id}` | Borrar una suscripción. | `manage_woocommerce` | – |
| GET | `/stock-alerts/demand` | La demanda de todos los productos: los productos con más demanda, los totales y las estadísticas de avisos. | `manage_woocommerce` | – |
| GET | `/stock-alerts/demand/{product_id}` | La demanda de un producto: personas en espera, estado del stock, conversión y tendencia. | `manage_woocommerce` | – |
| GET | `/stock-alerts/notifications` | Historial de avisos; filtros `status`, `product_id`, `search`. | `manage_woocommerce` | – |
| GET | `/stock-alerts/settings` | Leer los ajustes de arriba. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/stock-alerts/settings` | Actualizar los ajustes de arriba. | `manage_woocommerce` | – |
| POST | `/stock-alerts/subscribe` | Suscribir una dirección a un producto o a una variación. Responde `201`. | Abierta a invitados, nonce REST, 30 solicitudes por minuto | `product_id`, `email` |
| POST | `/stock-alerts/unsubscribe` | Dar de baja una dirección de un producto. | Lectura abierta, 120 solicitudes por minuto | `email`, `product_id` |
| POST | `/stock-alerts/confirm` | Confirmar con su token una suscripción con doble opt-in. | Lectura abierta, 120 solicitudes por minuto | `token` |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 31 | Dibuja el formulario de aviso, pero solo cuando el producto es simple y está agotado. |
| `woocommerce_after_variations_form` | 10 | Dibuja el formulario de aviso por variación en los productos variables. |
| `wp_enqueue_scripts` | 10 | Carga los recursos de la parte pública. |
| `wp_loaded` | 10 | Atiende un envío del formulario sin JavaScript. |
| `wp_ajax_aiowc_bis_subscribe` / `wp_ajax_nopriv_aiowc_bis_subscribe` | 10 | Atiende la suscripción por AJAX de compradores con sesión iniciada y de invitados. |
| `init` | 10 | Atiende los enlaces de baja y de confirmación enviados por correo. |

El correo de aviso se envía con `wp_mail()`, así que sale por el sistema de envío de correo que ya use la tienda.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_stock_subscriptions` | Una fila por comprador en espera: producto, variación, correo, ID de usuario, estado, token y confirmación del opt-in, fecha del aviso. |
| `{prefix}aiowc_stock_notification_log` | Cada intento de aviso, con su estado y su mensaje de error. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | Tarea |
| --- | --- | --- | --- |
| `aiowc_bis_stock_check` | 30 minutos | `aiowc` | Busca los productos con suscriptores en espera que volvieron a tener stock y envía el lote. |
| `aiowc_bis_cleanup` | cada día | `aiowc` | Retira las suscripciones más antiguas que `auto_unsubscribe_after_days`. |

## Límites de la autorización {#entitlement-limits}

`stock_alerts` es un permiso de sí o no, sin tope numérico. El único límite numérico es `batch_size`, que es un ajuste de la tienda y no de la licencia, y acota cuántos correos envía una pasada para un mismo producto.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo. En los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- La pantalla de administración solo lista las suscripciones. El análisis de la demanda y el historial de avisos se pueden consultar por REST, pero no tienen pantalla.
- `notification_email_template` acepta un valor, pero el correo de aviso se arma en `NotificationService` en lugar de elegirse de un conjunto de plantillas.
- `StockCheckJob` también incluye su propio asistente `schedule()`, que registraría un `wp_schedule_event` cada hora. El módulo no lo llama (la programación pasa por la cola de tareas, cada 30 minutos), así que ese asistente no se usa.
