---
id: multi-currency
title: "Multimoneda: precios en más monedas"
sidebar_label: "Multimoneda"
description: "Venda en varias monedas con tipos de cambio programados, redondeo y margen por moneda, precios fijos por producto, geolocalización del visitante y límites por pasarela."
keywords:
  - woocommerce multi currency
  - currency switcher
  - exchange rates
  - geolocation currency
format: md
---
## Descripción general {#overview}

Multimoneda permite que una tienda muestre precios y cobre en varias monedas. Cada moneda es una fila guardada con su símbolo, su formato, su tipo de cambio, su redondeo y un recargo opcional, y el módulo convierte los precios en todos los lugares donde WooCommerce muestra uno.

La conversión no es todo. Una moneda se puede **detectar** a partir de la ubicación del visitante y el cliente puede cambiarla, un **precio fijo** puede sustituir a la conversión para un producto concreto en una moneda concreta, las pasarelas de pago se pueden restringir por moneda, y la moneda elegida se refleja en los datos estructurados y en la URL canónica, para que los buscadores no vean una moneda y los clientes otra.

Los tipos de cambio llegan de un proveedor de forma programada, y cada consulta queda guardada en una tabla de historial.

Está pensado para tiendas que venden a otros países.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `multi_currency` |
| Nivel | Premium |
| Clave de autorización | `multi_currency` |
| Pestaña de administración | `multi-currency` |
| Opción de activación | `aiowc_module_enabled_multi_currency` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo y se programan las tareas de actualización de tipos de cambio y de limpieza del historial.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica la barrera de la autorización de forma centralizada antes de llamarlo.

## Ajustes {#settings}

Se guardan con el prefijo `aiowc_mc_`. El ajuste que más importa es `rate_provider`, cuyo valor predeterminado es **`open_exchange_rates`**.

## Monedas {#currencies}

| Campo | Significado |
| --- | --- |
| `code`, `name`, `symbol` | La moneda y cómo se llama y se marca. |
| `symbol_position` | `left`, `right`, `left_space` o `right_space`. |
| `decimal_separator`, `thousand_separator`, `decimals` | Cómo se da formato a los importes. |
| `exchange_rate`, `rate_updated_at` | El tipo de cambio respecto a la moneda base, con diez decimales, y cuándo se fijó. |
| `is_default`, `is_enabled`, `priority` | Qué moneda es la base, cuáles se ofrecen y en qué orden. |
| `rounding_type`, `rounding_value` | `none`, `up`, `down` o `nearest`, y el incremento al que se redondea. |
| `pricing_markup` | Un porcentaje que se suma al convertir, para cubrir el costo de vender en el extranjero. |
| `flag_emoji` | La bandera que aparece en el selector. |

El redondeo y el recargo son lo que convierte una conversión en bruto en un precio de venta razonable: un 18.47 convertido se puede presentar como 18.99 en lugar de como el resultado aritmético.

## Tipos de cambio {#exchange-rates}

Hay dos proveedores implementados: **Open Exchange Rates** (el predeterminado) y **ExchangeRate-API**.

🔴 **Los dos necesitan una clave de API, y ninguno la trae incluida.** Un proveedor se declara sin configurar mientras su clave está vacía, así que sin clave la actualización programada no trae nada. No es un estado de error: el módulo sigue funcionando, porque un tipo de cambio se puede fijar a mano para cada moneda con `PUT /multi-currency/rates/{currency}` o desde la pantalla de administración. Lo que una tienda no obtiene sin clave es la actualización **automática** de los tipos de cambio.

Cada tipo de cambio que se trae queda escrito en una tabla de historial con su proveedor y su fecha y hora, así que una conversión pasada se puede explicar. El historial lo depura su propia tarea.

## Precios fijos {#fixed-prices}

La conversión se puede sustituir por producto y moneda: una fila de precio fijo lleva un precio normal, un precio rebajado y el período de la oferta para un producto o una variación en una moneda. Cuando existe un precio fijo, se usa en lugar de convertir; así es como una tienda pone un precio local redondo en lugar de uno convertido.

## Pasarelas de pago {#payment-gateways}

Las pasarelas se pueden configurar por moneda, y `woocommerce_available_payment_gateways` se filtra en consecuencia: una pasarela que no puede cobrar en la moneda elegida no se ofrece, en lugar de fallar al final del pago.

## Detección y cambio de moneda {#detection-and-switching}

La moneda del cliente se guarda en una cookie que dura 30 días. Se puede detectar a partir de su ubicación, sugerírsela o cambiarla de forma explícita, y cada una de esas vías tiene su propia ruta pública. El selector de moneda está disponible como widget y como el shortcode `[aiowc_currency_switcher]`.

## Tratamiento del SEO {#seo-handling}

El módulo se engancha a `get_canonical_url`, `woocommerce_structured_data_product` y a `wpseo_canonical` y `wpseo_sitemap_entry` de Yoast. La idea es que un rastreador vea una sola página canónica con datos estructurados coherentes, y no un precio distinto en cada visita.

## Pantalla de administración {#admin-screen}

La pestaña **Multimoneda** administra las monedas (crear, editar, acciones masivas, fijar la predeterminada), muestra un resumen, lista los proveedores de tipos de cambio y su estado de configuración, fija un tipo de cambio a mano, lanza una actualización de los tipos de cambio, muestra el historial de tipos por moneda, administra los precios fijos por producto y configura la disponibilidad de las pasarelas por moneda.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con el sobre `{ success, data, message }`.

### Rutas de administrador (`manage_woocommerce`) {#administrator-routes--manage_woocommerce}

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET / POST | `/multi-currency/currencies` | Listar y crear monedas. |
| GET / PATCH / PUT / POST / DELETE | `/multi-currency/currencies/{id}` | Administrar una moneda. |
| POST | `/multi-currency/currencies/{id}/set-default` | Convertir una moneda en la base. |
| POST | `/multi-currency/currencies/bulk` | Actuar sobre varias a la vez. |
| GET | `/multi-currency/overview` | Resumen de la configuración. |
| GET | `/multi-currency/providers` | Los proveedores de tipos de cambio y si cada uno está configurado. |
| PATCH / PUT / POST | `/multi-currency/rates/{currency}` | Fijar un tipo de cambio a mano. |
| GET | `/multi-currency/rates/history` | Tipos de cambio anteriores de una moneda. |
| POST | `/multi-currency/rates/update` | Traer los tipos de cambio ahora. |
| GET / POST | `/multi-currency/products/{product_id}/prices` | Leer y fijar precios fijos. |
| DELETE | `/multi-currency/products/{product_id}/prices/{currency}` | Quitar un precio fijo. |
| GET | `/multi-currency/gateways` | Disponibilidad de las pasarelas por moneda. |
| PATCH / PUT / POST | `/multi-currency/gateways/{gateway_id}` | Fijar el modo de una pasarela. |
| GET / PATCH / PUT / POST | `/multi-currency/settings` | Leer y escribir los ajustes. |

### Rutas de la tienda (públicas, con límite de solicitudes) {#storefront-routes--public-rate-limited}

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET | `/public/currencies` | Las monedas que se ofrecen. |
| GET | `/public/currency` | La moneda actual del visitante. |
| POST | `/public/currency/switch` | Cambiar de moneda (`code`). |
| POST | `/public/currency/detect` | Detectar una moneda a partir de la ubicación. |
| GET | `/public/currency/suggest` | Sugerir una sin cambiarla. |
| GET | `/public/currency/gateways` | Qué pasarelas funcionan con la moneda actual. |
| GET | `/public/convert` | Convertir un precio (`price`). |
| POST | `/public/convert/batch` | Convertir muchos precios a la vez (`prices`). |

La ruta por lotes existe para que una página del catálogo convierta los precios en una sola solicitud, y no en una por producto.

## Integración con WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Moneda | `woocommerce_currency`, `woocommerce_currency_symbol`, `wc_price_args` |
| Precio del producto | `woocommerce_product_get_price`, `_get_regular_price`, `_get_sale_price`, sus tres equivalentes `product_variation_get_*`, `woocommerce_variation_prices`, `woocommerce_get_variation_prices_hash` |
| Visualización | `woocommerce_get_price_html`, `woocommerce_cart_item_price`, `_cart_item_subtotal` |
| Carrito | `woocommerce_before_calculate_totals`, `woocommerce_before_cart`, `woocommerce_add_to_cart_fragments`, `woocommerce_widget_shopping_cart_before_buttons` |
| Pago | `woocommerce_before_checkout_form`, `_checkout_process`, `_checkout_create_order`, `_checkout_order_created` |
| Pasarelas | `woocommerce_available_payment_gateways` |
| Envío | `woocommerce_package_rates` |
| Cupones | `woocommerce_coupon_get_amount` |
| Pedido | `woocommerce_admin_order_data_after_billing_address`, `woocommerce_email_order_meta_fields` |
| SEO | `get_canonical_url`, `woocommerce_structured_data_product`, `wpseo_canonical`, `wpseo_sitemap_entry` |
| Otros | `widgets_init`, `wp_head`, `wp_enqueue_scripts`, `wp_ajax_aiowc_get_mini_cart` y su equivalente `nopriv` |

El filtro del **hash** de los precios de las variaciones importa: sin él, WooCommerce guardaría en caché los precios de las variaciones en una sola moneda y se los serviría a todo el mundo.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_currencies` | Las monedas: código, nombre, símbolo y su posición, separadores y decimales, tipo de cambio y cuándo se fijó, marcas de predeterminada y de activada, prioridad, redondeo, recargo y bandera. |
| `{prefix}aiowc_exchange_rate_history` | Cada tipo de cambio traído: la moneda, la base, el tipo, el proveedor y cuándo. |
| `{prefix}aiowc_currency_fixed_prices` | Sustituciones por producto y por moneda: precio normal y rebajado, y el período de la oferta. |

## Tareas en segundo plano {#background-jobs}

| Hook | Tarea |
| --- | --- |
| `aiowc_multi_currency_rate_update` | Trae los tipos de cambio del proveedor configurado. |
| `aiowc_multi_currency_history_cleanup` | Depura el historial de tipos de cambio. |

Se ejecutan con Action Scheduler. El módulo registra su propio conjunto de intervalos (cada hora, dos veces al día, diario y semanal), así que la frecuencia de actualización la elige la tienda en lugar de estar fijada.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Propósito |
| --- | --- |
| `aiowc_currency_changed` | El visitante cambió de moneda. |
| `aiowc_multi_currency_order_created` | Se creó un pedido, con la moneda en la que se realizó. |
| `aiowc_mini_cart_fragments` | Filtro: ajusta los fragmentos del minicarrito que actualiza el módulo. |
| `aiowc_track_event`, `aiowc_capture_error` | Ciclo de vida del módulo y errores capturados. |

Este módulo también **ofrece** `aiowc_get_enabled_currencies` y `aiowc_get_exchange_rate`, que [Tarjetas de regalo y saldo de tienda](/modules/reference/gift-cards) lee para poner precio a una tarjeta en la moneda del cliente.

## Límites de la autorización {#entitlement-limits}

`multi_currency` es un permiso de sí o no, sin tope en la cantidad de monedas, tipos de cambio o precios fijos.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- **La actualización automática de los tipos de cambio necesita una clave de API de uno de los dos proveedores, y no se incluye ninguna.** Sin clave, la tarea programada no trae nada y los tipos de cambio se quedan donde se fijaron por última vez, sin avisar. Fije los tipos a mano o agregue una clave. El endpoint que lista los proveedores indica cuáles están configurados, así que se puede comprobar.
- El módulo filtra los precios de los productos con los mismos hooks de WooCommerce que usan los dos módulos de precios. Usar Multimoneda junto con [Precios dinámicos](/modules/reference/dynamic-pricing) o [Reglas de precios dinámicos](/modules/reference/dynamic-pricing-rules) significa que varios filtros ajustan un mismo precio, y el resultado depende del orden de los filtros.
- El recargo y la regla de redondeo son por moneda, no por producto ni por categoría, así que una tienda no puede aplicar un recargo solo a los artículos cuyo envío al extranjero es caro.
- El historial de tipos de cambio se depura de forma programada, sin un ajuste de conservación junto a las demás opciones de moneda.
