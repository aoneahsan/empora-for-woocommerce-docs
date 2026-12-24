---
id: store-credit
title: "Saldo de tienda: el saldo que otorga la tienda"
sidebar_label: "Saldo de tienda"
description: "Un saldo que da la tienda, por cortesía o por una devolución, con su propio libro de movimientos, y que en el pago se gasta antes que el dinero que haya recargado el cliente."
keywords:
  - woocommerce store credit
  - customer balance
  - credit ledger
  - goodwill credit
format: md
---
## Descripción general {#overview}

Saldo de tienda guarda, por cliente, un saldo que emitió la **tienda**: por cortesía, como compensación, por una promoción o por el valor de una devolución. Junto a él hay un libro de movimientos al que solo se le agregan entradas. El saldo se suma o se descuenta mediante un único servicio que escribe a la vez la transacción y el saldo resultante, así que cada movimiento lleva el saldo que produjo.

El dinero que recarga el propio cliente corresponde a [Monedero](/modules/reference/wallet), que lleva sus movimientos aparte; en el pago se gasta primero este saldo.

Es un módulo premium. Actívelo desde **Empora → Módulos** cuando su licencia incluya `store_credit`; al activarlo se crean sus dos tablas, se escriben los ajustes predeterminados y se programa la tarea de vencimiento.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `store_credit` |
| Nivel | Premium |
| Clave de autorización | `store_credit` |
| Pestaña de administración | `store-credit`, en **Precios y promociones** |
| Opción de activación | `aiowc_module_enabled_store_credit` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

## Saldo de tienda y Monedero son dos libros de movimientos {#store-credit-and-wallet-are-two-ledgers}

Los dos módulos vienen incluidos, y una tienda puede usar uno de ellos o los dos.

- **Monedero** guarda dinero que aportó el **cliente**: una recarga que hizo por su cuenta.
- **Saldo de tienda** guarda valor que emitió la **tienda**. El comprador nunca pagó por él.

Cada uno tiene sus propias tablas y su propio libro de movimientos, porque no son el mismo dinero y un contador necesita distinguirlos. Lo que comparten es el momento de gastar: el pago muestra al cliente **un único saldo combinado**, y el pedido necesita una sola decisión sobre de dónde salió el dinero.

:::note El saldo emitido se gasta primero
Cuando un cliente paga con su saldo, se descuenta primero de Saldo de tienda y después de Monedero. El saldo emitido es un pasivo de la propia tienda y a menudo tiene vencimiento; el dinero del monedero es del cliente y no lo tiene. Gastar el dinero propio del cliente mientras el saldo emitido espera a vencer sería hacerlo al revés.
:::

Aplicar el saldo solo en parte es un resultado normal, no un error: un cliente con 5.00 de saldo frente a un pedido de 30.00 paga los 25.00 restantes con el método de siempre. Ninguno de los dos libros puede quedar por debajo de cero: cada débito tiene como tope el saldo de su propio libro.

Como cualquiera de los dos módulos puede estar desactivado, cada lectura de saldo se protege dos veces: el módulo tiene que estar presente **y** activado. Un libro que falta aporta cero en lugar de provocar un error. La otra mitad está en [Monedero](/modules/reference/wallet).

## Qué hace el módulo {#what-the-module-does}

`StoreCreditService` implementa: leer un monedero, leer un saldo, sumar saldo, descontar saldo, aplicar saldo a un pedido, reembolsar saldo de un pedido, un ajuste de administrador que queda registrado con el ID del administrador que lo hizo, el procesamiento de vencimientos, el historial de transacciones y un cálculo para el pago que determina qué parte del total de un pedido puede cubrir el saldo del cliente.

## El único libro de movimientos del saldo de tienda {#the-one-store-credit-ledger}

El módulo Saldo de tienda es el dueño del saldo de tienda en todo el plugin. [Cupones inteligentes avanzados](/modules/reference/smart-coupons-advanced) y [Tarjetas de regalo y saldo de tienda](/modules/reference/gift-cards) antes guardaban sus propios saldos de tienda; ahora leen y escriben este libro de movimientos mediante `StoreCreditLedger`:

| Operación | Qué hace |
| --- | --- |
| `credit(user, amount, key, …)` | Suma valor. Un reintento con la misma clave no escribe nada. |
| `debit(user, amount, key, …)` | Gasta valor. La misma regla. |
| `balance(user)` | Lo que tiene el cliente en este momento. |

La **clave de idempotencia** sale del evento que causó la escritura (por ejemplo, `smart_coupons:redeem:order:123`). Se comprueba antes de escribir y la impone un índice único, así que un hook que se dispara dos veces, una tarea que se reintenta o una migración que se ejecuta dos veces registran el dinero una sola vez.

El libro de movimientos está **listo** una vez que este módulo se activó en la versión actual y sus tablas tienen la columna de la clave. A partir de entonces, los otros dos módulos lo usan aunque Saldo de tienda se desactive más adelante, así que los saldos que ya se trasladaron aquí nunca se gastan dos veces. Sus saldos antiguos se trasladan una sola vez: el de un cliente, la primera vez que se lee su saldo; el resto, en lotes limitados durante las cargas de páginas de la administración. Las filas antiguas quedan en cero con un débito registrado y nunca se borran; una tarjeta de regalo en una moneda distinta de la de la tienda no se traslada y sigue siendo una tarjeta que se puede gastar.

:::note Si Saldo de tienda nunca se activó
Cupones inteligentes avanzados y Tarjetas de regalo conservan sus propios registros. Los saldos se pueden seguir gastando, pero no se combinan, y cada módulo lo indica con un aviso de administración en la pantalla de Empora y en el panel. Al activar Saldo de tienda, esos saldos pasan a este libro de movimientos.
:::

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_storecredit_settings` y se escriben al activar el módulo: un interruptor para el pago, un monto mínimo para aplicar, un porcentaje máximo de un pedido que el saldo puede cubrir, interruptores de visualización en la cuenta y en el encabezado, un plazo de vencimiento en días, el pago parcial, un correo con el saldo y si se permite un saldo negativo.

## Endpoints de la API REST {#rest-api-endpoints}

Las registra `StoreCreditRest::register_routes()` en `rest_api_init`. Las rutas para clientes leen el saldo propio del cliente que inició sesión; las demás requieren un administrador.

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET | `/store-credit/wallet` | El saldo del cliente que inició sesión. |
| GET | `/store-credit/transactions` | El libro de movimientos del cliente que inició sesión. |
| GET | `/store-credit/checkout-info` | Cuánto saldo se puede aplicar a un total de pedido dado. |
| POST | `/store-credit/apply` | Aplicar saldo a un pedido. |
| GET | `/store-credit/overview` | Totales para el resumen del administrador. |
| GET | `/store-credit/users` | Los clientes con saldo. |
| GET | `/store-credit/users/{user_id}` | El monedero de un cliente, leído por un administrador. |
| POST | `/store-credit/adjust` | Ajustar el saldo de un cliente. |
| POST | `/store-credit/bulk-adjust` | Ajustar el saldo de varios clientes a la vez. |
| GET | `/store-credit/reconciliation` | Saldos que no coinciden con su libro de movimientos. |
| POST | `/store-credit/orders/{id}/return-overpayment` | Devolver el saldo cobrado por encima del total de un pedido. |
| GET | `/store-credit/recent-transactions` | Las entradas más recientes del libro de movimientos, de todos los clientes. |
| GET | `/store-credit/settings` | Leer los ajustes. |
| PUT / PATCH / POST | `/store-credit/settings` | Actualizar los ajustes. |

## Esquema de la base de datos {#database-schema}

Las crea `Schema/DatabaseSchema.php` al activar el módulo.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_store_credit` | Una fila por cliente: saldo, crédito y débito acumulados, moneda, indicador de activo. |
| `{prefix}aiowc_credit_transactions` | Cada movimiento: monto, tipo, referencia, saldo resultante, descripción, ID del administrador, vencimiento, clave de idempotencia (única). |

## Integración con WooCommerce {#woocommerce-integration}

`CreditDisplayHandler` agrega un banner con el saldo en el carrito y en la página de pago, una página **Saldo de tienda** en Mi cuenta, una opción de saldo en la revisión del pedido del pago, y el saldo usado en los correos del pedido y en la página de detalles del pedido. Cada grupo depende de su propio ajuste de visualización.

| Hook | Agrega |
| --- | --- |
| `woocommerce_before_cart` | Banner con el saldo en el carrito |
| `woocommerce_before_checkout_form` | Banner con el saldo en la página de pago |
| `woocommerce_account_menu_items` | Entrada **Saldo de tienda** en Mi cuenta |
| `woocommerce_account_store-credit_endpoint` | La página de saldo de Mi cuenta |
| `woocommerce_review_order_before_payment` | La opción de saldo en la revisión del pedido |
| `woocommerce_email_order_meta` | Saldo usado, en los correos del pedido |
| `woocommerce_order_details_after_order_table` | Saldo usado, en la página de detalles del pedido |

### Pagar con saldo de tienda en la página de pago {#paying-from-store-credit-at-checkout}

El saldo de tienda puede pagar una parte o la totalidad de un pedido en el pago clásico y en el bloque de pago, junto con el Monedero cuando los dos están activados (primero se usa el saldo de tienda). Los pasos del pago, el nuevo cálculo cuando cambia un saldo y la devolución de un pago de más se describen en [Monedero → Gastar en el pago](/modules/reference/wallet#spending-at-checkout).

La página de administración **Saldo de tienda** conserva su aviso “Algunos pedidos necesitan revisión”, ahora como una lista con un conteo por fila y un enlace **Mostrar estos pedidos**: devoluciones que todavía se deben, pagos de más sin resolver y pedidos de versiones anteriores, que se dejan como están.

## Tareas en segundo plano {#background-jobs}

`CreditExpiryJob` (`aiowc_store_credit_expiry`) aplica los vencimientos del saldo según un calendario, y su programación se cancela al desactivar el módulo.

## Límites de la autorización {#entitlement-limits}

La autorización es un único permiso de sí o no: sin `store_credit` el módulo sigue bloqueado y, mientras falte, no se carga nada de lo anterior. La licencia no aplica ninguna cuota por cliente ni por saldo.
