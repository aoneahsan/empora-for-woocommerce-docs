---
id: gift-cards
title: "Tarjetas de regalo y saldo de tienda"
description: "Un tipo de producto de tarjeta de regalo con libro de movimientos del saldo, canje parcial, multimoneda, entrega programada, vales en PDF y saldo de tienda emitido por un administrador."
keywords:
  - woocommerce gift cards
  - gift card balance
  - store credit
  - gift voucher pdf
format: md
---
## Descripción general {#overview}

El módulo Tarjetas de regalo y saldo de tienda agrega a WooCommerce un **tipo de producto de tarjeta de regalo**. Al comprar una, se emite una tarjeta con un código, un saldo, un destinatario y un mensaje personal opcional, que se entrega por correo, de inmediato o en la fecha que elija quien la compra.

La tarjeta es un verdadero libro de movimientos, no un cupón: cada canje escribe una transacción que registra el monto, el saldo antes y después, y el pedido al que pertenece. El canje parcial deja el resto en la tarjeta, y la tarjeta tiene su propia moneda con el tipo de cambio fijado al emitirla, así que una tarjeta comprada en una moneda conserva su valor cuando se gasta en otra.

La misma tabla también puede guardar **saldo de tienda**: una tarjeta de tipo `store_credit`, que emite un administrador en lugar de comprarse. El módulo [Saldo de tienda](/modules/reference/store-credit) es el dueño del saldo de tienda, así que esto solo se aplica mientras su libro de movimientos no esté listo; vea *Saldo de tienda y el libro de movimientos* más abajo.

Está pensado para tiendas que venden tarjetas de regalo y emiten saldo a la cuenta de un cliente.

Es el más grande de los dos módulos de tarjetas de regalo; [Tarjetas de regalo y vales](/modules/reference/gift-cards-advanced) es el más pequeño, pensado en torno a los diseños de marca.

## Saldo de tienda y el libro de movimientos {#store-credit-and-the-ledger}

Una vez que el libro de movimientos de Saldo de tienda está listo (con Saldo de tienda activado en la versión actual), el saldo de tienda de este módulo pasa por `StoreCreditLedger` con claves de idempotencia que empiezan por `gift_cards:`:

- **El saldo de tienda nuevo** (la ruta `/store-credit/issue`, o un reembolso recibido como saldo de tienda) es un crédito en el libro de movimientos, no una tarjeta nueva.
- **Una tarjeta `store_credit` existente** pasa al libro de movimientos la primera vez que se lee el saldo de su dueño, la primera vez que se prueba su código en la página de pago, o mediante un lote limitado durante las cargas de páginas de la administración (opción `aiowc_gc_ledger_migration_version`). El libro de movimientos recibe un crédito con clave; la tarjeta registra un débito `adjustment`, así que su propio historial muestra adónde fue el dinero. La tarjeta, su código y sus transacciones se conservan.
- Una tarjeta en una moneda distinta de la de la tienda **no** se traslada; sigue siendo una tarjeta que se puede gastar.

Si Saldo de tienda nunca se activó, este módulo sigue emitiendo y canjeando tarjetas de saldo de tienda como antes, los saldos no se combinan con los de ningún otro módulo, y lo indica un aviso de administración en la pantalla de Empora y en el panel.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `gift_cards` |
| Nivel | Premium |
| Clave de autorización | 🔴 **`vouchers`**, no `gift_cards` |
| Pestaña de administración | `gift-cards` |
| Opción de activación | `aiowc_module_enabled_gift_cards` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |
| Tipo de producto | `gift_card` |

**La clave de autorización es `vouchers`, no la clave del módulo.** Una licencia que autoriza `vouchers` desbloquea este módulo; una licencia que nombra `gift_cards`, no. Conviene saberlo al leer los datos de una licencia o al investigar por qué el módulo no se activa.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica la autorización de forma centralizada antes de llamarlo.

## Ajustes {#settings}

Este módulo no tiene una constante `DEFAULTS`. Sus ajustes se leen y se escriben mediante `GET`/`PUT /gift-cards/settings`, y los guarda el propio manejo de ajustes del módulo en lugar de declararse como una constante en la clase del módulo.

## La tarjeta {#the-card}

| Campo | Significado |
| --- | --- |
| `code` | El código de canje, que genera el módulo. |
| `type` | `purchased` de forma predeterminada, o `store_credit` para una tarjeta que emitió un administrador. |
| `status` | `active` y los demás estados del ciclo de vida. |
| `initial_balance`, `current_balance` | Cuánto valía y cuánto queda, con cuatro decimales. |
| `currency_code`, `locked_exchange_rate` | La moneda propia de la tarjeta y el tipo de cambio fijado al emitirla. |
| `purchaser_*`, `recipient_*` | Quién la compró y para quién es, por ID de usuario y correo. |
| `personal_message`, `sender_name` | Lo que escribió quien la compró. |
| `delivery_date`, `delivered_at` | Cuándo debe enviarse y cuándo se envió. |
| `expires_at`, `reminder_sent_at` | Cuándo vence y si ya se avisó al cliente. |
| `is_transferable` | Si el destinatario puede pasarla a otra persona. Activado de forma predeterminada, **excepto** en el saldo de tienda, que nunca es transferible. |
| `is_physical` | Si la tarjeta es un artículo físico en lugar de un correo. |
| `template_id` | El diseño de vale que se usa para su PDF. |

## Canjear {#redeeming}

El cliente aplica un código en el carrito o en la página de pago. Se admite el canje parcial: gastar menos que el saldo deja el resto, y cada movimiento escribe una fila de transacción con el saldo antes y después, así que el libro de movimientos se reconstruye solo.

También se manejan los reembolsos: el módulo se engancha a `woocommerce_order_refunded` y `woocommerce_create_refund`, así que un pedido reembolsado puede devolver el valor a la tarjeta en lugar de dejarlo perdido.

## Vales, PDF y códigos QR {#vouchers-pdfs-and-qr-codes}

Una tarjeta se puede generar como vale en PDF a partir de un diseño guardado. Los PDF se generan con **Dompdf**, que viene con el plugin; si el sitio tiene TCPDF, se usa TCPDF en su lugar.

El código QR del vale lo genera la primera biblioteca disponible, en este orden: `chillerlan/php-qrcode` y luego `endroid/qr-code`; si no está instalada ninguna de las dos, recurre a **una URL de imagen de Google Charts**.

🔴 **Ninguna de las dos bibliotecas de QR viene con el plugin**, así que en una instalación predeterminada se usa la alternativa. Eso tiene dos consecuencias, y las dos importan:

- La imagen QR del vale se carga desde un **endpoint externo de Google**, y la URL de canje, que contiene el código de la tarjeta de regalo, va en la cadena de consulta de esa solicitud. Quien trate el código de una tarjeta de regalo como un token de portador debe tenerlo en cuenta.
- Ese endpoint es el antiguo servicio Image Charts de Google. Una tienda que necesite un código QR confiable debe instalar una de las dos bibliotecas de QR, y así el módulo genera la imagen localmente.

## Multimoneda {#multi-currency}

El módulo tiene su propio servicio de monedas y lee la configuración de monedas de la tienda mediante los filtros `aiowc_get_enabled_currencies` y `aiowc_get_exchange_rate`, los mismos que ofrece [Multimoneda](/modules/reference/multi-currency). Una tarjeta registra su moneda y el tipo de cambio fijado al emitirla, y una transacción registra el monto y la moneda originales junto al monto convertido.

## Pantalla de administración {#admin-screen}

La pestaña **Tarjetas de regalo** enumera las tarjetas y permite emitirlas, editarlas y eliminarlas, ajustar un saldo, reenviar una tarjeta y revisar sus transacciones. También administra las **plantillas** de vales con una vista previa, muestra estadísticas de todas las tarjetas e incluye un endpoint de **diagnóstico** para comprobar la configuración del propio módulo en una tienda concreta.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

### Rutas de administrador (`manage_woocommerce`) {#administrator-routes--manage_woocommerce}

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET / POST | `/gift-cards` | Listar las tarjetas; emitir una (`amount`, `recipient_email`). |
| GET | `/gift-cards/{id}` | Una tarjeta. |
| PATCH / PUT / POST | `/gift-cards/{id}` | Actualizar una tarjeta. |
| DELETE | `/gift-cards/{id}` | Eliminar una tarjeta. |
| POST | `/gift-cards/{id}/adjust` | Cambiar un saldo (`amount`). |
| POST | `/gift-cards/{id}/resend` | Volver a enviar la tarjeta. |
| GET | `/gift-cards/{id}/transactions` | El libro de movimientos de esa tarjeta. |
| GET | `/gift-cards/statistics` | Totales de todas las tarjetas. |
| GET | `/gift-cards/diagnostics` | El detalle del estado del propio módulo. |
| GET / PATCH / PUT / POST | `/gift-cards/settings` | Leer y escribir los ajustes. |
| GET / POST | `/gift-cards/templates` | Listar y crear diseños de vales. |
| GET / PATCH / PUT / POST / DELETE | `/gift-cards/templates/{id}` | Administrar un diseño. |
| GET | `/gift-cards/templates/{id}/preview` | Generar un diseño para revisarlo. |
| GET | `/store-credit/customer/{user_id}` | El saldo de tienda de un cliente. |
| POST | `/store-credit/issue` | Emitir saldo de tienda (`user_id`, `amount`). |

### Rutas para clientes {#customer-routes}

| Método | Ruta | Propósito | Permiso |
| --- | --- | --- | --- |
| GET | `/public/gift-cards/check` | Consultar el saldo de un código (`code`). | Pública, con límite de solicitudes |
| POST | `/public/gift-cards/apply` | Aplicar un código al carrito (`code`). | Nonce, con límite de solicitudes |
| DELETE | `/public/gift-cards/remove` | Quitar un código aplicado (`code`). | Nonce, con límite de solicitudes |
| GET | `/public/gift-cards/applied` | Lo que está aplicado a este carrito. | Pública, con límite de solicitudes |
| GET | `/public/gift-cards/my-cards` | Las tarjetas del cliente que inició sesión. | Usuario con sesión iniciada |
| POST | `/public/gift-cards/transfer` | Pasar una tarjeta a otra persona. | Usuario con sesión iniciada |

La transferencia requiere un cliente con sesión iniciada, y eso es lo que vincula cada transferencia a una identidad responsable.

## Integración con WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Tipo de producto | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_product_options_general_product_data`, `woocommerce_process_product_meta_gift_card` |
| Carrito | `woocommerce_add_cart_item_data`, `_get_cart_item_from_session`, `_get_item_data`, `_add_to_cart_validation`, `_after_cart_item_quantity_update`, `_cart_item_removed`, `_cart_emptied` |
| Totales | `woocommerce_before_calculate_totals`, `_cart_calculate_fees`, `_cart_totals_before_order_total`, `_review_order_before_order_total` |
| Cupones | `woocommerce_applied_coupon`, `_removed_coupon`, `_cart_coupon` |
| Pedido | `woocommerce_checkout_create_order_line_item`, `_order_status_processing`, `_order_status_completed`, para emitir la tarjeta una vez pagado el pedido |
| Reembolsos | `woocommerce_create_refund`, `woocommerce_order_refunded` |
| Cuenta | `woocommerce_account_menu_items`, `woocommerce_account_dashboard` y el endpoint de cuenta propio del módulo |
| Presentación del pedido | `woocommerce_order_details_after_order_table`, `woocommerce_admin_order_totals_after_total` |
| AJAX | `wp_ajax_aiowc_apply_gift_card` / `_remove_gift_card`, y el par `nopriv` para los clientes sin sesión iniciada |

El módulo también registra **disparadores de automatización de correo** mediante `aiowc_ea_register_triggers`, para que los eventos de las tarjetas de regalo puedan poner en marcha las secuencias del módulo Correo y automatizaciones.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_gift_cards` | Las tarjetas, incluido el saldo de tienda, con saldos, moneda, destinatario, entrega y vencimiento. |
| `{prefix}aiowc_gift_card_transactions` | Cada movimiento: tipo, monto, saldo antes y después, moneda y monto original, el pedido, una tarjeta relacionada en caso de transferencia y una nota. |
| `{prefix}aiowc_gift_card_templates` | Diseños de vales: nombre, slug, si es el predeterminado, la configuración del diseño en JSON, una URL de vista previa. |

Estos nombres son de este módulo. El módulo independiente [Tarjetas de regalo y vales](/modules/reference/gift-cards-advanced) guarda los suyos con un prefijo `gc_`, así que los dos nunca comparten una fila.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_gc_scheduled_delivery` | cada 15 minutos | Envía las tarjetas cuya fecha de entrega ya llegó. |
| `aiowc_gc_expiration_check` | cada día, a medianoche | Marca como vencidas las tarjetas cuya fecha pasó. |
| `aiowc_gc_expiration_reminder` | cada día, a las 9:00 | Avisa a los clientes cuya tarjeta está por vencer. |
| `aiowc_gc_log_cleanup` | cada semana | Elimina las filas de registro antiguas. |

Las cuatro se ejecutan con WP-Cron a horas elegidas a propósito, y no a la hora en que se haya activado el módulo.

## Hooks de acción para integradores {#action-hooks-for-integrators}

Este módulo tiene la superficie para integradores más grande del plugin. Los eventos del ciclo de vida son `aiowc_gift_card_created`, `_delivered`, `_redeemed`, `_expiring`, `_expired`, `_transferred`, `_applied_to_cart`, `_removed_from_cart`, `_balance_adjusted`, `_code_generated` y `aiowc_store_credit_issued`.

Los filtros son `aiowc_gift_card_validation`, `_pdf_template`, `_email`, `_delivery_email`, `_reminder_email`, `_redemption_base_url`, más `aiowc_get_enabled_currencies` y `aiowc_get_exchange_rate` para la moneda, y `aiowc_ea_fire_trigger` para la automatización de correo.

## Límites de la autorización {#entitlement-limits}

La autorización `vouchers` es un permiso de sí o no, sin tope en la cantidad de tarjetas, transacciones o plantillas. Los límites de monto son ajustes de la tienda.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad. La ruta `/gift-cards/diagnostics` da más detalle que la comprobación de estado por sí sola.

## Limitaciones conocidas {#known-gaps}

- **La alternativa para el código QR llama a un endpoint externo de Google con la URL de canje en la cadena de consulta**, porque el plugin no incluye ninguna biblioteca de QR. Instale `chillerlan/php-qrcode` o `endroid/qr-code` para generar la imagen localmente.
- **La clave de autorización es `vouchers`, mientras que la clave del módulo es `gift_cards`**: una trampa real al leer una licencia o al conectar una integración.
- Hasta que se active Saldo de tienda, las tarjetas de saldo de tienda de este módulo siguen separadas de los saldos de [Cupones inteligentes avanzados](/modules/reference/smart-coupons-advanced); el aviso de administración es la única señal.
- Los ajustes no se declaran como valores predeterminados en el módulo, así que no hay un único lugar en el código que diga cuáles son los ajustes del módulo y sus valores predeterminados.
