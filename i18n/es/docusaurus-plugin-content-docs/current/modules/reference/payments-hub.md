---
id: payments-hub
title: "Centro de pagos: compre ahora, pague en cuotas"
sidebar_label: "Centro de pagos"
description: "Una pasarela de compra ahora y paga después que divide un pedido en cuotas programadas, con reglas de elegibilidad, mensajes promocionales y un registro de eventos por plan."
keywords:
  - woocommerce bnpl
  - buy now pay later
  - installment payments
  - payment plans
format: md
---
## Descripción general {#overview}

El Centro de pagos agrega a WooCommerce una pasarela de pago de tipo **compra ahora, paga después**. En el pago, un cliente que cumple los requisitos puede dividir un pedido en cuotas (cuatro de forma predeterminada, cada dos semanas), y el módulo crea un plan, programa las cuotas y las sigue hasta que se completan o hasta el incumplimiento.

Alrededor de la pasarela están las piezas que necesita una oferta de este tipo: **reglas de elegibilidad** que deciden a quién se le ofrece, **mensajes promocionales** en la página del producto y en el carrito para que la opción se vea antes del pago, y un registro de cada evento de un plan.

🔴 **Lea la sección *Cómo se cobra* de abajo antes de activar esto en una tienda en funcionamiento.** La programación de los planes está completa; el cobro de las cuotas posteriores a la primera no lo está, y el módulo viene con el modo de prueba activado.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `payments_hub` |
| Nivel | Premium |
| Clave de autorización | `payments_hub` |
| Pestaña de administración | `payments-hub` |
| Opción de activación | `aiowc_module_enabled_payments_hub` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |
| Pasarela | Se registra mediante `woocommerce_payment_gateways` |

`registerHooks()` registra las rutas REST y la pasarela, y después **termina antes de tiempo si el módulo no está activado**: así, la pasarela queda registrada en WooCommerce incluso con el módulo desactivado, y los controladores de la parte pública y las tareas no.

## Ajustes {#settings}

Los ajustes se leen y se escriben con `GET`/`PUT /payments-hub/settings`. El que más importa es **`testMode`, cuyo valor predeterminado es `true`**.

Las credenciales de la pasarela se guardan aparte, mediante `/payments-hub/credentials`, con una ruta de estado que indica si existen sin devolverlas.

## El plan {#the-plan}

| Campo | Significado |
| --- | --- |
| `plan_id` | El identificador del plan. |
| `total_amount` | El total del pedido que se reparte. |
| `installment_amount` | Cuánto cuesta cada cuota. |
| `installments_count` | Cuántas cuotas hay. **Cuatro de forma predeterminada.** |
| `installments_paid` | Cuántas se registraron como pagadas. |
| `payment_frequency` | `weekly`, `biweekly` o `monthly`. Cada dos semanas de forma predeterminada. |
| `status` | `active`, `completed`, `cancelled` o `defaulted`. |
| `next_payment_date` | Cuándo vence la siguiente cuota. |

Cada cuota es una fila propia con una fecha de vencimiento, una fecha de pago, un estado `pending`, `paid`, `failed` o `refunded`, un contador de reintentos, el último error y el id de transacción de la pasarela.

## Elegibilidad {#eligibility}

Las reglas de elegibilidad deciden a qué clientes y a qué carritos se les ofrecen cuotas; por ejemplo, un importe mínimo del pedido. `POST /payments-hub/eligibility/test` evalúa un caso hipotético con las reglas actuales, para que la tienda pueda confirmar que la oferta aparece donde quiere antes de que la vea un cliente.

## Cómo se cobra {#taking-payment}

Esta es la parte que hay que entender antes de poner el módulo en marcha.

**La creación del plan funciona.** En el pago, la pasarela arma el plan, programa cada cuota y lo registra.

**El cobro de una cuota tiene tres caminos**, y el predeterminado no cobra dinero:

1. **Modo de prueba, el predeterminado.** `testMode` viene en `true`, y en modo de prueba cada cobro devuelve éxito de inmediato con un identificador `test_…` generado. No se envía nada a ninguna pasarela.
2. **Un filtro se encarga del cobro.** `aiowc_bnpl_process_gateway_payment` es el verdadero punto de integración. Una tienda que implemente este filtro puede cobrar con el token guardado a través de su propia pasarela y devolver el resultado, y ese resultado es el que se usa.
3. 🔴 **Sin filtro y con el modo de prueba desactivado: el camino alternativo.** El módulo comprueba que la pasarela del pedido existe y admite tokenización, y después **agrega una nota al pedido, genera un id de transacción ficticio, dispara `aiowc_bnpl_installment_charged` y devuelve éxito.** **No** llama a la pasarela. La cuota se marca como `paid`, el contador avanza y el plan termina por completarse, **sin que se cobre dinero después del primer pago.**

El código fuente no lo oculta: el camino del cobro está comentado como simulado.

**Lo que el módulo sí hace bien alrededor de ese hueco** merece decirse, porque significa que la pieza que falta es de verdad la llamada de cobro y no el diseño que la rodea. El token de pago guardado se busca en los metadatos del pedido, se resuelve mediante `WC_Payment_Tokens` y **se comprueba que pertenece al propio cliente del pedido** antes de usarlo, así que el manejo del token es correcto. También se comprueba que la pasarela admite tokenización. Todo lo que rodea al cobro está; la llamada que mueve el dinero, no.

**Antes de activar esto en una tienda en funcionamiento**, implemente `aiowc_bnpl_process_gateway_payment` para su pasarela, o no ofrezca las cuotas como opción de pago.

## Pantalla de administración {#admin-screen}

La pestaña **Centro de pagos** muestra un resumen y las transacciones, abre un plan con sus cuotas, administra las credenciales y los ajustes, edita y prueba las reglas de elegibilidad, configura los mensajes promocionales, lista las pasarelas disponibles, lee el registro de eventos y ejecuta una transacción de prueba.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`, responden con el sobre `{ success, data, message }` y requieren `manage_woocommerce`.

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET | `/payments-hub/overview` | Cantidad de planes y totales. |
| GET | `/payments-hub/transactions` | Todos los planes. |
| GET | `/payments-hub/transactions/{id}` | Un plan con sus cuotas. |
| GET / PUT | `/payments-hub/settings` | Leer y escribir los ajustes. |
| POST / DELETE | `/payments-hub/credentials` | Guardar y quitar las credenciales de la pasarela. |
| GET | `/payments-hub/credentials/status` | Si existen credenciales. |
| GET / PUT | `/payments-hub/eligibility/rules` | Leer y escribir las reglas de elegibilidad. |
| POST | `/payments-hub/eligibility/test` | Evaluar un cliente hipotético con esas reglas. |
| GET / PUT | `/payments-hub/promo/settings` | Los mensajes promocionales que se muestran en la tienda. |
| GET | `/payments-hub/gateways` | Las pasarelas disponibles para cobrar. |
| GET | `/payments-hub/logs` | El registro de eventos de los planes. |
| GET | `/payments-hub/diagnostics` | El detalle del estado del propio módulo. |
| POST | `/payments-hub/test-transaction` | Crear un plan de prueba. |

La ruta de estado de las credenciales indica a propósito si existen, en lugar de devolver sus valores.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_payment_gateways` | Registra la pasarela de compra ahora y paga después. |
| `woocommerce_update_options_payment_gateways_*` | Guarda los ajustes de la pasarela. |
| `woocommerce_review_order_before_payment` | Muestra las opciones de cuotas en el pago. |
| `woocommerce_review_order_before_order_total` / `woocommerce_cart_totals_before_order_total` | Muestra el desglose de las cuotas en los totales. |
| `wp_ajax_aiowc_bnpl_calculate_plan` y su equivalente `nopriv` | Vuelve a calcular el plan cuando el cliente cambia las opciones. |
| `wp_enqueue_scripts` | Carga los recursos de la calculadora de planes. |

El controlador AJAX `nopriv` existe porque un invitado en el pago tiene que poder ver su plan de cuotas.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_bnpl_transactions` | Los planes: pedido y cliente, id del plan, total e importe de cada cuota, cantidad de cuotas y cuotas pagadas, frecuencia, estado, moneda y fecha del siguiente pago. |
| `{prefix}aiowc_bnpl_installments` | Cada cuota: número, importe, fechas de vencimiento y de pago, estado, contador de reintentos, último error e id de transacción de la pasarela. |
| `{prefix}aiowc_bnpl_logs` | Los eventos de un plan: tipo, mensaje y contexto. |

## Tareas en segundo plano {#background-jobs}

| Hook | Tarea |
| --- | --- |
| `aiowc_bnpl_process_due_installments` | Busca las cuotas que vencen y programa el procesamiento de cada una. |
| `aiowc_bnpl_process_installment` | Procesa una cuota. |
| Tarea de pagos vencidos | Se ocupa de las cuotas que no se pagaron, hasta declarar el incumplimiento. |

Se ejecutan con Action Scheduler, y que la tarea por lotes programe una acción por cuota es el diseño correcto: un cobro lento o fallido no puede frenar a los demás.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Propósito |
| --- | --- |
| `aiowc_bnpl_process_gateway_payment` | 🔴 **Filtro: el punto de integración que de verdad cobra una cuota.** Devuelva un arreglo de resultado para cobrar; si devuelve `null`, el módulo sigue por el camino que no hace nada, descrito arriba. |
| `aiowc_bnpl_installment_charged` | Se registró una cuota como cobrada. |
| `aiowc_bnpl_plan_defaulted` | Un plan entró en incumplimiento. |

## Límites de la autorización {#entitlement-limits}

`payments_hub` es un permiso de sí o no, sin tope de planes ni de cuotas. La cantidad y la frecuencia de las cuotas son ajustes de la tienda.

## Comprobación de estado {#health-check}

La ruta de diagnóstico del módulo informa de su estado de configuración, incluido si existen credenciales.

## Limitaciones conocidas {#known-gaps}

- 🔴 **Tal como viene, las cuotas posteriores a la primera no se cobran de verdad.** Con `testMode` activado, que es lo predeterminado, cada cobro es un éxito simulado. Con el modo de prueba desactivado y sin el filtro `aiowc_bnpl_process_gateway_payment` implementado, el módulo escribe una nota en el pedido, inventa un id de transacción y marca la cuota como pagada **sin llamar a la pasarela**. Una tienda tiene que implementar ese filtro antes de ofrecer cuotas con dinero real.
- El módulo ofrece cuotas, pero no hace ninguna evaluación de crédito; la elegibilidad son las propias reglas de la tienda sobre el importe del pedido y el cliente, no una comprobación de la capacidad de pago. Eso tiene implicaciones regulatorias sobre el crédito al consumo en muchas jurisdicciones, y le corresponde a la tienda resolverlas.
- La pasarela se registra en WooCommerce antes de comprobar si el módulo está activado, así que puede aparecer en la lista de ajustes de pago de WooCommerce aunque el propio módulo esté desactivado.
- El camino de pagos vencidos marca el plan como `defaulted`; nada cobra el saldo pendiente ni revierte el pedido.
