---
id: abandoned-cart
title: "Recuperación de carritos abandonados"
description: "Registre los carritos que se abandonan antes de pagar y envíe al comprador un enlace que los restaura, con un cupón de un solo uso si lo desea, según el calendario que usted defina."
keywords:
  - woocommerce abandoned cart
  - cart recovery email
  - recovery coupon
  - empora abandoned cart
format: md
---
## Descripción general {#overview}

El módulo Recuperación de carritos abandonados registra los carritos que los compradores dejan sin pagar y les envía por correo un enlace que restaura el carrito, si se desea con un cupón de WooCommerce de un solo uso. El seguimiento se ejecuta según el calendario que defina quien administra la tienda.

Está pensado para las tiendas que quieren dar seguimiento a las compras que quedaron a medias sin agregar un servicio externo. La captura, la programación, el envío y la limpieza se ejecutan dentro de la propia instalación de WordPress de la tienda, y el correo sale por `wp_mail`.

Envía recordatorios de carrito y nada más. Para escribir a los clientes después de otros eventos, como un primer pedido, un reembolso o un producto que vuelve a tener existencias, cree un flujo en [Correo y automatizaciones](/modules/reference/email-automation).

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `abandoned_cart` |
| Nivel | Premium |
| Clave de autorización | `abandoned_cart` |
| Pestaña de administración | `abandoned-cart`, en **Marketing y correo** |
| Opción de activación | `aiowc_module_enabled_abandoned_cart` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

La clase del módulo se construye durante el arranque, pero no registra hooks, rutas REST ni tareas hasta que el módulo se enciende desde la pantalla Módulos, y solo se puede encender mientras la licencia conceda la autorización `abandoned_cart`. Al activarlo se crean las tres tablas que se indican abajo, se cargan los ajustes predeterminados y se programan las tres tareas en segundo plano. Al desactivarlo se cancela su programación; las tablas y sus filas se quedan donde están.

## Ajustes {#settings}

Los ajustes se guardan en una sola fila de opciones, `aiowc_ac_settings`, con `autoload=false`. Las instalaciones anteriores a esa fila única conservan una opción por clave con el nombre `aiowc_ac_<key>`; esas opciones se migran en la primera lectura después de la actualización.

| Nombre en la API | Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- | --- |
| `abandonTimeout` | `abandon_timeout` | `60` | Minutos de inactividad tras los cuales un carrito capturado se considera abandonado. |
| `enableGuestCapture` | `enable_guest_capture` | `true` | Si el script de la página de pago captura una dirección de correo de los visitantes que no iniciaron sesión. |
| `emailSequence` | `email_sequence` | `[1, 3, 7]` | Retrasos, **en horas**, con los que se programa cada correo de recuperación después del abandono. |
| `autoCoupon` | `auto_coupon` | `true` | Si se crea un cupón de recuperación y se incluye en el correo. |
| `couponDiscountType` | `coupon_discount_type` | `percent` | `percent` crea un cupón porcentual; cualquier otro valor crea un descuento fijo en el carrito. |
| `couponValue` | `coupon_value` | `10` | Monto del descuento, interpretado según el tipo anterior. |
| `couponExpiry` | `coupon_expiry` | `7` | Días hasta que vence el cupón generado. |
| `cleanupDays` | `cleanup_days` | `30` | Antigüedad en días a partir de la cual la tarea de limpieza borra las filas de carritos no recuperados. |
| `emailFromName` | `email_from_name` | título del sitio | Nombre del remitente en los correos de recuperación. |
| `emailFromAddress` | `email_from_address` | correo del administrador del sitio | Dirección del remitente en los correos de recuperación. |

`emailSequence` se escribe en la opción como un arreglo JSON y se vuelve a leer como arreglo. Cada valor se pasa a `strtotime()` como un número de horas, así que el valor predeterminado envía los correos aproximadamente 1, 3 y 7 horas después de que el carrito se marca como abandonado. Horas, no días.

El módulo incluye tres asuntos (“Dejó algo pendiente.”, “Su carrito le espera”, “Última oportunidad para completar su compra”). Se asignan por posición, y una secuencia de más de tres entradas reutiliza el primer asunto en todos los mensajes siguientes. Los asuntos no se pueden configurar.

## Pantalla de administración {#admin-screen}

La pestaña **Carritos abandonados** muestra las estadísticas de recuperación y los carritos capturados:

- Cifras de resumen leídas de `GET /abandoned-carts/stats`.
- Una tabla paginada de carritos (cliente, cantidad de artículos, valor del carrito, tiempo desde el abandono y estado) con un filtro de estado que ofrece todos los carritos, abandonados, recuperados, convertidos y vencidos.
- Un control para actualizar y, cuando una solicitud falla, otro para reintentar.

La pantalla solo lee. Los endpoints de ajustes de abajo existen, pero ningún control de esta pantalla escribe en ellos, así que se aplican los valores predeterminados de fábrica salvo que se llame directamente a la ruta de ajustes.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en el espacio de nombres `aiowc/v1`. Abajo, “Administrar” significa que se necesita `manage_woocommerce`, además de un nonce REST válido cuando la solicitud se autentica por cookie.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/abandoned-carts` | Listar los carritos; acepta `page`, `per_page`, `status`. | – |
| GET | `/abandoned-carts/{id}` | Leer un carrito. | `id` |
| POST | `/abandoned-carts/capture` | Capturar un carrito y su correo desde la página de pago. | `email` |
| GET | `/abandoned-carts/overview` | Totales para el resumen de la administración. | – |
| GET / POST | `/abandoned-carts/unsubscribe` | Detener los recordatorios para la dirección de un enlace firmado del correo; pública y con límite de solicitudes. | `e`, `t` |
| GET | `/abandoned-carts/stats` | Estadísticas de recuperación. | – |
| GET | `/abandoned-carts/settings` | Leer los ajustes de arriba. | – |
| PUT / PATCH / POST | `/abandoned-carts/settings` | Actualizar los ajustes de arriba. | – |
| GET | `/abandoned-carts/track/open/{email_id}` | Registrar la apertura de un correo. | `email_id` |
| GET | `/abandoned-carts/track/click/{email_id}` | Registrar un clic en un enlace. | `email_id` |

Los permisos cambian según la ruta:

| Grupo de rutas | Permiso |
| --- | --- |
| Todo excepto la captura y el seguimiento | Administrar (`manage_woocommerce`). |
| `/abandoned-carts/capture` | Abierta a invitados, pero requiere un nonce REST y tiene un límite de 10 solicitudes por minuto. |
| Las dos rutas `/abandoned-carts/track/...` | Lecturas abiertas, con un límite de 120 solicitudes por minuto por solicitante. |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `wp_enqueue_scripts` | Solo en la página de pago, carga `assets/js/cart-capture.js` y le pasa la URL de captura, un nonce REST, el ajuste de captura de invitados y si el visitante inició sesión. |
| `woocommerce_checkout_order_processed` | Registra que el carrito llegó a convertirse en un pedido. |
| `woocommerce_order_status_completed` | Marca como convertido el carrito correspondiente. |
| `woocommerce_payment_complete` | Marca como convertido el carrito correspondiente. |
| `template_redirect` | Atiende un enlace de recuperación entrante. |
| `woocommerce_applied_coupon` | Registra el uso de un cupón de recuperación. |

### Enlaces de recuperación {#recovery-links}

Un enlace de recuperación lleva `aiowc_recover` (el identificador del carrito), `aiowc_t` (una firma sobre los identificadores del carrito y del correo) y, de forma opcional, `email_id` y `coupon`. La firma se verifica antes de cargar cualquier registro, porque los identificadores de carrito son correlativos y la restauración escribe la dirección del cliente original en la sesión de WooCommerce del visitante actual. Un enlace sin firma o modificado termina sin ningún efecto.

### Cupones {#coupons}

Cuando `autoCoupon` está activado, el módulo crea un `WC_Coupon` real con un código del tipo `AIOWC-XXXXXXXX`, marcado como de uso individual exclusivo, con límite de uso 1 y con un vencimiento calculado a partir de `couponExpiry`. Mientras un cupón siga sin usarse, se reutiliza para el mismo carrito.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_abandoned_carts` | Carritos capturados, con su contenido, valor, dirección del cliente y estado. |
| `{prefix}aiowc_recovery_emails` | Mensajes de recuperación programados y enviados, con su estado. |
| `{prefix}aiowc_recovery_coupons` | Cupones generados para un carrito, con tipo, valor, vencimiento y uso. |

## Tareas en segundo plano {#background-jobs}

Las tres son acciones recurrentes de Action Scheduler en el grupo `aiowc`, que se programan al activar el módulo y se cancelan al desactivarlo.

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_ac_detect_abandoned` | 15 minutos | Marca como abandonados los carritos capturados una vez que pasa `abandonTimeout` y programa la secuencia de correos. |
| `aiowc_ac_send_recovery_email` | 5 minutos | Envía los mensajes cuyo momento ya llegó. Si un carrito ya no está abandonado, sus mensajes pendientes se cancelan. |
| `aiowc_ac_cleanup` | 24 horas | Borra las filas de carritos más antiguas que `cleanupDays`, las filas de seguimiento vencidas y los cupones de WooCommerce vencidos cuyo código empieza con `AIOWC-`. |

## Límites de la autorización {#entitlement-limits}

La autorización es un permiso de todo o nada: sin `abandoned_cart` el módulo sigue bloqueado y, mientras falte, no se carga nada de lo anterior. La licencia no fija una cuota por registro para este módulo: la cantidad de carritos, correos y cupones solo la limitan los ajustes de arriba.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad.
