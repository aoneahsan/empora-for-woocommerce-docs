---
id: wallet
title: "Monedero: saldo que recargan los clientes"
sidebar_label: "Monedero"
description: "Dinero que ingresa el cliente: un saldo que se recarga con un pedido, se gasta en el pago y puede vencer, con un libro que guarda el saldo después de cada movimiento."
keywords:
  - woocommerce wallet
  - store credit balance
  - customer top-up
  - credit ledger
format: md
---
## Descripción general {#overview}

El módulo Monedero da a cada cliente un saldo que puede recargar, gastar en el pago y ver vencer. El dinero se mueve mediante un único servicio que escribe a la vez la transacción y el saldo resultante, así que el libro de movimientos siempre lleva el saldo que produjo cada movimiento.

Un cliente recarga pagando un pedido de WooCommerce que el módulo crea para eso; cuando ese pedido se completa, el saldo se acredita. En el pago puede marcar una casilla para pagar con su saldo y, de forma opcional, un reembolso se puede devolver como saldo en lugar de al método de pago original.

Está pensado para tiendas que manejan saldos prepagados o sistemas de depósito. Monedero guarda el dinero que aportó el cliente; el módulo independiente [Saldo de tienda](/modules/reference/store-credit) guarda el valor que emitió la tienda, como un saldo de cortesía o por una devolución. Los dos vienen incluidos, llevan libros de movimientos separados, y el pago muestra un único saldo combinado, del que se gasta primero el saldo emitido.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `wallet` |
| Nivel | Premium |
| Clave de autorización | `wallet` |
| Pestaña de administración | `wallet`, en **Fidelización y clientes** |
| Opción de activación | `aiowc_module_enabled_wallet` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas. `registerHooks()` termina antes de tiempo en dos casos: cuando la licencia no autoriza `wallet` y cuando `enable_wallet` está desactivado, así que desactivar ese ajuste quita por completo de la solicitud las rutas REST y todos los hooks.

En cada solicitud, el módulo también ejecuta `WalletSchema::upgradeIfNeeded()` en `init` con prioridad 5, que lleva un libro de movimientos antiguo a la versión actual del esquema y completa las claves de referencia que faltan.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_wal_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_wallet` | `true` | Interruptor general. Desactivado, no hay hooks, ni rutas, ni interfaz del monedero. |
| `min_top_up` | `5.0` | La recarga más pequeña que se acepta; un monto menor no genera ningún pedido. |
| `refund_as_credit` | `false` | Devolver al monedero un reembolso de WooCommerce en lugar de dejarlo en manos de la pasarela. |
| `credit_expiry_days` | `365` | Vida de los montos acreditados, que se usa cuando se fija una fecha de vencimiento en una transacción. |

## Idempotencia {#idempotency}

Cada transacción puede llevar una `reference_key`, única en toda la tabla. `WalletService::credit()` se niega a escribir una segunda transacción con una clave que ya existe, y eso es lo que impide que un webhook repetido o un hook de pedido que se vuelve a disparar acrediten dos veces a un cliente.

Los libros de movimientos antiguos, escritos antes de esa columna, los completa la actualización del esquema: la primera fila de cada grupo `(type, source, source_ref)` recibe la clave que habría tenido, y las filas posteriores del mismo grupo (justo los duplicados que la clave existe para evitar) se marcan en lugar de borrarse, así que siguen visibles en el libro de movimientos.

## Recargas {#top-ups}

`TopUpService::createTopUpOrder()` crea un pedido pendiente de WooCommerce con una sola línea de **cargo** por el monto, sin producto y sin impuestos, marcado con `_aiowc_wallet_topup` y `_aiowc_wallet_topup_amount`. El cliente lo paga como cualquier otro pedido. Con `woocommerce_order_status_completed`, el servicio lee la marca y acredita el monedero con la clave `topup:order:{order_id}`, así que una finalización que se dispare otra vez no puede acreditar dos veces.

Un monto inferior a `min_top_up` no genera ningún pedido.

## Gastar en el pago {#spending-at-checkout}

Un cliente con sesión iniciada y saldo positivo puede pagar con él una parte o la totalidad de un pedido, en el pago clásico y en el bloque de pago. En el pago, el saldo de tienda y el dinero del monedero son un solo saldo: **primero se usa el saldo de tienda y después el monedero**. Cuando el saldo cubre todo el pedido, no hace falta ningún método de pago.

- **Pago clásico:** una casilla **Usar mi saldo (… disponible)** aparece antes del botón **Realizar el pedido**, y los montos pagados con el saldo se enumeran antes del total del pedido.
- **Bloque de pago:** un paso **Pagar con su saldo** aparece entre las opciones de envío y las de pago, y el resumen del pedido suma un grupo **Pagado con saldo**. Si solo está activado Saldo de tienda, el cliente escribe un monto (o usa el atajo “Usar …”) y lo aplica; un monto mayor que el que permite el pedido se rechaza en el propio campo.

Un cliente que no inició sesión ve “Inicie sesión para usar su saldo”. Si el saldo cambia mientras el cliente está pagando, el monto se vuelve a calcular a la baja, nunca al alza, y el paso lo indica antes de que se realice el pedido.

Las escrituras del débito en el libro de movimientos y el registro del cobro en el pedido se confirman juntos, así que un pago repetido o fallido no puede gastar el saldo dos veces. El otro libro de movimientos está en [Saldo de tienda](/modules/reference/store-credit).

### Pedidos pagados de más {#overpaid-orders}

Cuando un pedido pagado en parte con saldo se edita para cobrar menos, el recuadro **Pagado con saldo** de la pantalla del pedido muestra el monto pagado de más y el motivo, con un botón **Devolver … al saldo del cliente**. La confirmación explica que primero se devuelve la línea del monedero y después el saldo de tienda, y muestra el resultado. Después, el recuadro muestra **Devuelto hasta ahora** y agrega una nota al pedido. Cancelar el pedido, o reembolsarlo por completo, devuelve el resto automáticamente. Si no se puede hacer una devolución (por ejemplo, porque el módulo Monedero está desactivado), el recuadro lo indica y no cambia nada.

## Vencimiento y recordatorios {#expiry-and-reminders}

`ExpiryService` recorre los créditos cuyo `expires_at` ya pasó y los debita, con cada débito limitado al saldo actual del monedero para que un monedero no pueda quedar en negativo, y registra el movimiento con el tipo `expire`. Lleva la cuenta de lo que ya venció para cada referencia, así que el mismo crédito no vence dos veces.

`RemindersJob` mira 30 días hacia adelante, toma una fila por cliente con saldo positivo y envía por correo un recordatorio de que hay saldo por vencer.

## Pantalla de administración {#admin-screen}

La pestaña **Monedero** ajusta el saldo de un cliente: un ID de usuario, un monto cuyo **signo es la operación** (positivo acredita, negativo debita) y un motivo. Se rechaza el cero, igual que un ID de usuario cero, los dos con el código `adjust_invalid`. El cambio queda registrado a nombre del administrador que lo hizo como `admin:{id}` y tiene efecto de inmediato; no hay ruta para revertirlo, así que un error se corrige registrando el ajuste opuesto.

**Consultar el saldo** lee el saldo actual de ese cliente y su historial paginado mediante `GET /wallet/admin/balance`, y luego la confirmación indica el saldo antes y después. Cuando no se puede leer el saldo, la pantalla lo dice en lugar de dar a entender que sabe qué resultado dará el ajuste.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/wallet/balance` | El saldo del cliente que inició sesión. | Usuario con sesión iniciada | – |
| GET | `/wallet/history` | El libro de movimientos del cliente que inició sesión; `page`, `per_page`, `type`. | Usuario con sesión iniciada | – |
| POST | `/wallet/add` | Crear un pedido de recarga para el cliente que inició sesión y devolver su URL de pago. | Usuario con sesión iniciada | `amount` |
| POST | `/wallet/spend` | Debitar el monedero del cliente que inició sesión, si se desea asociado a un `order_id`. | Usuario con sesión iniciada | `amount` |
| GET | `/wallet/admin/balance` | El saldo y el historial paginado de un cliente concreto. `per_page` con tope de 50. | `manage_woocommerce` | `user_id` |
| POST | `/wallet/{user_id}/adjust` | Acreditar o debitar a un cliente. El signo de `amount` es la operación. | `manage_woocommerce` | `user_id`, `amount` |
| GET / PATCH / PUT / POST | `/wallet/settings` | Leer y escribir los ajustes del módulo. | `manage_woocommerce` | – |

Las dos lecturas para clientes obtienen el usuario de `get_current_user_id()`, así que siempre describen a quien hace la solicitud y nunca a otro cliente.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_review_order_after_payment` | Dibuja la casilla “Usar mi saldo (%s disponible)” cuando el saldo es positivo. |
| `woocommerce_checkout_order_processed` | Debita el monedero cuando se marcó la casilla. |
| `woocommerce_order_refunded` | Acredita el reembolso al monedero cuando `refund_as_credit` está activado. |
| `woocommerce_order_status_completed` | Acredita un pedido de recarga completado. |
| `woocommerce_account_menu_items` | Agrega **Monedero** a Mi cuenta, después del elemento Escritorio. |
| `woocommerce_account_wallet_endpoint` | Muestra la página del monedero: saldo, historial y el formulario de recarga. |
| `template_redirect` | Atiende el envío del formulario de recarga, protegido por un nonce verificado. |
| `init` | Registra el endpoint de cuenta `wallet` y ejecuta la actualización del esquema. |

**Shortcode** `[aiowc_wallet_balance]` muestra el saldo del cliente que inició sesión.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_wallets` | Una fila por cliente: saldo, total acreditado y total debitado acumulados, un indicador de bloqueo. Única por ID de usuario. |
| `{prefix}aiowc_wallet_transactions` | Cada movimiento: monto, saldo resultante, tipo, origen y referencia del origen, clave de referencia única, descripción, vencimiento. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_wallet_expire_credits` | cada día | Aplica el vencimiento de los créditos cuya fecha ya pasó, con el saldo actual como tope. |
| `aiowc_wallet_reminders` | cada semana | Escribe por correo a los clientes cuyo saldo vence en los próximos 30 días, una vez por cliente. |

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_wallet_credited` | Se acredita un monedero, con el usuario, el monto, el nuevo saldo y el tipo. |
| `aiowc_wallet_debited` | Se debita un monedero, con los mismos argumentos. |

## Límites de la autorización {#entitlement-limits}

`wallet` es un permiso de sí o no, sin tope de saldos ni de transacciones. Los límites numéricos son ajustes de la tienda (la recarga mínima y el plazo de vencimiento), además del tope de 50 filas por página en las dos lecturas paginadas.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo. En los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- **En una recarga no interviene ningún proveedor de pagos aparte del propio WooCommerce.** El módulo crea un pedido con una línea de cargo; cobra la pasarela que la tienda ya tenga.
- No hay una lista de monederos en la administración: la lectura del administrador es por cliente, por ID, así que para saber quién tiene saldo hay que conocer de antemano el ID de usuario.
- No hay ruta para revertir un ajuste; las correcciones se hacen registrando el monto opuesto.
- Un ajuste rechazado responde `adjust_invalid` tanto si el monto es cero como si el ID de usuario es cero, así que quien llama no puede saber cuál de los dos estaba mal.
