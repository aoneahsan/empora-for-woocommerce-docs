---
id: countdown-timer
title: "Contadores regresivos de ofertas"
description: "Contadores regresivos programados y avisos de pocas existencias en las páginas de producto, tienda y carrito de WooCommerce. Cada contador tiene un final real, y una oferta porcentual es un precio real que solo existe mientras el contador está en marcha."
keywords:
  - woocommerce countdown timer
  - sale countdown
  - scheduled sale price
  - low stock counter
format: md
---
## Descripción general {#overview}

El módulo Contadores regresivos de ofertas muestra una cuenta regresiva (y, si se desea, una línea de pocas
existencias) en la página del producto, en el listado de la tienda y encima del carrito. Cada contador puede llevar una oferta
porcentual, que el módulo aplica como un precio real exactamente mientras el contador está en marcha.

Cada contador tiene una programación real. Un contador que todavía no empezó o que ya terminó no muestra nada, y una
cuenta regresiva nunca se reinicia para un comprador que ya la vio terminar.

Es un módulo premium. Actívelo en **Empora → Módulos** cuando su licencia incluya `countdown-timer`; al activarlo se
crea su tabla.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `countdown-timer` |
| Nivel | Premium, a partir del plan **Starter** |
| Clave de autorización | `countdown-timer` |
| Opción de activación | `aiowc_module_enabled_countdown-timer` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

## Programaciones {#schedules}

| Modo | Cuándo termina | Oferta |
| --- | --- | --- |
| `fixed` | En la fecha de fin que usted fije (con un inicio opcional). El mismo momento para todos los compradores. | Un precio de oferta de WooCommerce, que se aplica al inicio y se quita al final. |
| `evergreen` | Al cumplirse una duración que usted fija, de 1 minuto a 30 días, contada desde que cada comprador lo ve por primera vez. | Se aplica solo a ese comprador, mientras su período sigue abierto. |
| `product_sale` | En la fecha de fin de la oferta de WooCommerce de cada producto incluido. Un producto sin esa fecha no muestra contador. | Ninguna: se aplica el precio de oferta propio del producto. |

Las fechas escritas sin zona horaria se interpretan en la zona horaria de su sitio.

Un contador se rechaza cuando no tiene una programación real: un contador fijo sin fin, o uno que termina antes de
empezar; una duración evergreen fuera del rango de 1 minuto a 30 días; una oferta superior al 90%. Una oferta, y
también el modo `product_sale`, deben dirigirse a productos o categorías elegidos, no a toda la tienda.

:::note Cómo se aplican las ofertas
En el modo **fixed**, el módulo escribe el precio de oferta y sus fechas en cada producto incluido (hasta 200) cuando
se abre el período, y restaura el precio de oferta y las fechas originales del producto cuando se cierra. Un producto
que ya tiene el descuento de otro contador se omite, nunca se descuenta dos veces, y las variaciones se descuentan una
por una.

En el modo **evergreen**, el precio cambia solo en la tienda, para el único comprador cuyo período está abierto, así
que la página del producto, el carrito y el pedido cobran el mismo monto. Un producto que ya está en una oferta más
baja conserva su precio más bajo.
:::

La hora en que un comprador vio por primera vez un contador evergreen se guarda en una cookie del navegador y, si
inició sesión, en su cuenta, así que abrir el sitio en otro navegador no reinicia la cuenta regresiva.

## Campos del contador {#timer-fields}

| Campo | Valores |
| --- | --- |
| `name` | Obligatorio. |
| `status` | `active` o `paused`. |
| `mode` | `fixed`, `evergreen` o `product_sale`. |
| `starts_at`, `ends_at` | Fechas ISO-8601 (contadores fijos). |
| `evergreen_minutes` | 1–43,200 (contadores evergreen). |
| `target_type`, `target_ids` | `all`, `products` o `categories`, con hasta 200 IDs. |
| `placements` | Uno o más de `product`, `shop`, `cart`. |
| `style` | `bar`, `badge`, `inline` o `sticky`. |
| `heading` | Hasta 40 caracteres. |
| `offer_percent` | 0–90. |
| `background_color`, `text_color` | Colores en hexadecimal. |
| `show_stock` | Agrega “Solo quedan N disponibles” cuando el producto gestiona su inventario y le quedan pocas existencias. |
| `priority` | Cuando varios contadores coinciden en un mismo lugar, gana el número más bajo. |

## Ajustes {#settings}

Se guardan juntos en la fila de opciones `aiowc_cdt_settings`.

| Clave | Valor predeterminado | Qué hace |
| --- | --- | --- |
| `show_on_product` | activado | Contadores en la página del producto. |
| `show_on_shop` | activado | Contadores en el listado de la tienda y de las categorías. |
| `show_on_cart` | desactivado | Contadores encima del carrito. |
| `evergreen_cookie_days` | `30` | Cuánto dura la cookie de primera visualización (1–365 días). |
| `stock_threshold` | `10` | La línea de pocas existencias aparece con esta cantidad o menos (1–1000). |

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas requieren permisos de administrador.

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET | `/countdown-timers` | Una página de contadores (hasta 50 por página). |
| POST | `/countdown-timers` | Crear un contador. |
| GET | `/countdown-timers/{id}` | Un contador. |
| PUT / PATCH / POST | `/countdown-timers/{id}` | Actualizar un contador. |
| DELETE | `/countdown-timers/{id}` | Eliminar un contador. |
| GET | `/countdown-timers/{id}/coverage` | Cada producto incluido: su fecha de fin de oferta, si la oferta está aplicada y si recibe un contador. |
| GET | `/countdown-timers/settings` | Leer los ajustes. |
| PUT / PATCH / POST | `/countdown-timers/settings` | Actualizar los ajustes. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_countdown_timers` | Una fila por contador: los campos de arriba, con las horas guardadas en UTC. |

Se crea al activar el módulo y se conserva al desactivarlo.

## Integración con WooCommerce {#woocommerce-integration}

El contador se genera en el servidor con su hora de fin y el tiempo restante, así que se lee correctamente sin
JavaScript. Un pequeño script lo actualiza una vez por segundo, o una vez por minuto si el visitante prefiere
movimiento reducido, y solo se carga en las páginas que muestran un contador.

| Hook | Agrega |
| --- | --- |
| `woocommerce_single_product_summary` | El contador en la página de un producto |
| `woocommerce_after_shop_loop_item_title` | El contador en el listado de la tienda |
| `woocommerce_before_cart` | El contador encima del carrito |

:::caution Caché de página
Los contadores fijos funcionan bien detrás de una caché de página completa. Los evergreen no: una página en caché
mostraría a un comprador la hora de fin de otro. Excluya de su caché de página las páginas que muestran contadores
evergreen.
:::

## Límites de la autorización {#entitlement-limits}

La autorización es un único permiso de sí o no. Sin `countdown-timer`, el módulo sigue bloqueado y no se carga nada
de lo anterior.
