---
id: tax-advanced
title: "Calculadora de impuestos avanzada"
description: "Exenciones de impuestos por cliente, inversión del sujeto pasivo de la UE a partir de un número de IVA en un formato válido de la UE y un informe mensual de impuestos consolidado a partir de pedidos reales."
keywords:
  - woocommerce tax
  - eu vat reverse charge
  - vat validation
  - tax report
format: md
---
## Descripción general {#overview}

El módulo de impuestos agrega tres cosas que WooCommerce no hace por sí solo: exenciones de impuestos por cliente, la inversión del sujeto pasivo de la UE (reverse charge) a partir de un número de IVA en un formato válido de la UE y un informe mensual de impuestos consolidado a partir de pedidos reales.

También guarda su propia tabla de reglas de impuestos por ubicación y expone un endpoint de cálculo que las aplica. Ese motor de reglas se puede usar por REST y sirve para el endpoint de cálculo; no reemplaza las tablas de tasas propias de WooCommerce en el carrito (vea [Limitaciones conocidas](#known-gaps)).

Está pensado para tiendas que venden de empresa a empresa, o entre países de la UE, donde a algunos clientes no se les deben cobrar impuestos y la tienda necesita un registro auditable del motivo.

El informe mensual cubre solo los impuestos. Las cifras de ventas, clientes y existencias están en [Informes y analítica avanzados](/modules/reference/reporting).

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `tax-advanced` |
| Nivel | Premium |
| Clave de autorización | `tax-advanced` |
| Pestaña de administración | `tax`, en **Operaciones** |
| Opción de activación | `aiowc_module_enabled_tax-advanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programa la tarea del informe. Al desactivarlo se cancela la programación de esa tarea. Al desinstalarlo se eliminan las tablas y se borra la fila de ajustes.

`registerHooks()` termina de inmediato cuando la licencia no autoriza `tax-advanced`, así que en una tienda sin esa autorización no existen ni los filtros ni las rutas.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_tx_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_engine` | `true` | Registra los controladores del carrito, del pago y de Mi cuenta. Desactivado, no se construye ninguno. |
| `eu_reverse_charge` | `false` | Permitir la inversión del sujeto pasivo para clientes de otro país de la UE con un certificado de IVA aprobado. |
| `store_country` | `''` | El código de país ISO de la propia tienda, que se usa para decidir qué es “transfronterizo”. Si está vacío, se usa el país base de WooCommerce. |
| `auto_exempt_roles` | `[]` | Roles de WordPress que quedan exentos sin presentar un certificado. |
| `enable_reports` | `true` | Si la tarea del informe mensual produce algo. |

## Pantalla de administración {#admin-screen}

La pestaña **Automatización de impuestos** tiene dos subpestañas.

**Ajustes** reúne el interruptor del motor de impuestos, el de la inversión del sujeto pasivo de la UE, el de los informes mensuales, el campo del país de la tienda y un selector de roles para las exenciones automáticas. Llama a `GET /tax/settings` y `PUT /tax/settings`.

**Certificados de exención** lista lo que presentaron los clientes, con los filtros _Pendiente de revisión_, _Aprobado_, _Rechazado_ o _Todos_, y aprueba o rechaza cada uno. Como `GET /tax/certificates` se amplía a todos los certificados cuando el usuario puede `manage_woocommerce`, la misma ruta sirve tanto para esta pantalla como para la lista propia del cliente.

## Exenciones {#exemptions}

Un cliente está exento cuando se cumple cualquiera de estas condiciones:

1. Uno de sus roles de WordPress figura en `auto_exempt_roles`.
2. Tiene una fila de exención activa que coincide por clase de impuesto y país.

Una fila de exención lleva un tipo (`permanent` de forma predeterminada), un alcance y el valor de ese alcance, un ID de certificado opcional y un vencimiento opcional. Las exenciones las crea y las revoca un administrador por REST.

## Certificados e inversión del sujeto pasivo de la UE {#certificates-and-eu-reverse-charge}

Un cliente presenta un certificado (número de certificado, país, número de IVA, razón social y una URL opcional de un comprobante) desde la página **Certificados fiscales** de Mi cuenta, o por REST. Entra con el estado `pending` y un administrador lo aprueba o lo rechaza.

La inversión del sujeto pasivo solo se aplica cuando se cumple todo lo siguiente, y se comprueba en cada cálculo:

- `eu_reverse_charge` está activado;
- el país de la tienda (`store_country` o, si está vacío, el país base de WooCommerce) es un Estado miembro de la UE;
- el país del cliente es un Estado miembro de la UE y no es el país de la tienda;
- el cliente tiene un certificado **aprobado** para ese país con un número de IVA en un formato válido de la UE.

En el pago se agrega un campo **Número de IVA** a la sección de facturación. El valor enviado se guarda en el pedido como `_aiowc_tx_vat_number`, y además el pedido se marca con `_aiowc_tx_reverse_charge` cuando se cumplen las condiciones anteriores.

## Reglas de impuestos {#tax-rules}

Una fila de regla lleva un nombre, país, estado y código postal, clase de impuesto, tasa, etiqueta, indicadores de compuesto y de envío, una prioridad y un indicador de activa. `TaxCalculationService::calculateTaxForLine()` selecciona las reglas activas para una ubicación y una clase de impuesto y las suma: las reglas no compuestas se aplican al precio neto, y las compuestas, al precio neto más el impuesto acumulado hasta ese momento. Una regla que no se aplica al envío se omite en una línea de envío. El resultado informa el impuesto, las reglas aplicadas y si la línea estaba exenta y por qué.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| POST | `/tax/calculate` | Ejecutar el motor de reglas sobre un precio neto, una clase de impuesto y una dirección. | Lectura abierta, con límite de solicitudes | – |
| GET | `/tax/rules` | Listar las reglas de impuestos. | `manage_woocommerce` | – |
| POST | `/tax/rules` | Crear una regla. | `manage_woocommerce` | `name` |
| PUT / PATCH / POST | `/tax/rules/{id}` | Actualizar una regla. | `manage_woocommerce` | `id` |
| DELETE | `/tax/rules/{id}` | Borrar una regla. | `manage_woocommerce` | `id` |
| GET | `/tax/exemptions` | Listar las exenciones. | `manage_woocommerce` | – |
| POST | `/tax/exemptions` | Crear una exención. | `manage_woocommerce` | `user_id` |
| DELETE | `/tax/exemptions/{id}` | Revocar una exención. | `manage_woocommerce` | `id` |
| GET | `/tax/certificates` | De doble alcance: un administrador recibe todos los certificados, con el nombre y el correo de quien los presentó, filtrados por `status`; cualquier otro usuario con sesión iniciada recibe solo los suyos. | Usuario con sesión iniciada | – |
| POST | `/tax/certificates` | Presentar un certificado. | Usuario con sesión iniciada | `certificate_number`, `country`, `business_name` |
| POST | `/tax/certificates/{id}/approve` | Aprobar un certificado. | `manage_woocommerce` | `id` |
| POST | `/tax/certificates/{id}/reject` | Rechazar un certificado, con un `reason` opcional. | `manage_woocommerce` | `id` |
| GET | `/tax/report` | Un informe mensual para `year` y `month`. | `manage_woocommerce` | – |
| GET | `/tax/settings` | Leer los ajustes de arriba. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/tax/settings` | Actualizar los ajustes de arriba. | `manage_woocommerce` | – |

## Integración con WooCommerce {#woocommerce-integration}

Solo se registran cuando `enable_engine` está activado.

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_product_get_tax_class` | Devuelve una clase de impuesto vacía para un cliente exento con sesión iniciada. |
| `woocommerce_calc_taxes` | Devuelve `false` para un cliente exento con sesión iniciada, así que WooCommerce no calcula ningún impuesto. |
| `woocommerce_checkout_fields` | Agrega el campo de facturación **Número de IVA** con prioridad 125. |
| `woocommerce_checkout_create_order` | Guarda el número de IVA y, cuando corresponde, el indicador de inversión del sujeto pasivo. |
| `woocommerce_account_menu_items` | Agrega **Certificados fiscales** a Mi cuenta, después de **Pedidos**. |
| `woocommerce_account_aiowc-tax-certificates_endpoint` | Muestra la página de certificados; su POST se verifica con un nonce. |

El informe mensual lee los pedidos mediante `wc_get_orders()` y la API de `WC_Order`, así que es correcto con los dos modos de almacenamiento de pedidos, HPOS incluido. Lee una cantidad limitada de pedidos por informe, y el resultado deja constancia de cuándo se alcanzó ese límite.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_tax_rules` | Reglas por ubicación: país, estado, código postal, clase de impuesto, tasa, etiqueta, indicadores de compuesto y de envío, prioridad. |
| `{prefix}aiowc_tax_exemptions` | Exenciones por usuario: tipo, alcance, valor del alcance, ID del certificado, vencimiento. |
| `{prefix}aiowc_tax_certificates` | Certificados presentados: número (único), país, número de IVA, razón social, URL del comprobante, estado, vencimiento. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_tax_reports_generate` | `monthly` (un intervalo de 30 días que registra el módulo) | Consolida los pedidos del mes anterior en `aiowc_tx_report_YYYY_MM` y dispara `aiowc_tax_report_ready`. No hace nada cuando `enable_reports` está desactivado. |

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_tax_certificate_submitted` | Un cliente presenta un certificado. |
| `aiowc_tax_certificate_approved` | Se aprueba un certificado. |
| `aiowc_tax_certificate_rejected` | Se rechaza un certificado, con el motivo. |
| `aiowc_tax_report_ready` | Se guardó un informe mensual. |

## Límites de la autorización {#entitlement-limits}

`tax-advanced` es un permiso de sí o no, sin tope numérico. El único límite del módulo es la cantidad de pedidos que leerá un informe mensual, y el resultado del informe lo indica en lugar de ocultarlo.

## Limitaciones conocidas {#known-gaps}

- **La tabla de reglas no determina los totales del carrito de WooCommerce.** `CalcHandler` solo suprime los impuestos de los clientes exentos; no inyecta las tasas propias del módulo en el cálculo de WooCommerce, así que una tienda sigue llevando sus tasas en las tablas de impuestos estándar de WooCommerce. El motor de reglas responde a `POST /tax/calculate` y a nada más.
- No hay pantalla de administración para la tabla de reglas. Las reglas solo se pueden crear, editar y borrar por REST.
- Los números de IVA solo se comprueban por su **formato**. Nada valida un número contra VIES ni contra ningún otro registro.
- Los informes mensuales se guardan en una fila de opciones por mes (`aiowc_tx_report_YYYY_MM`), sin un índice de los que existen; a `GET /tax/report` hay que pedirle un año y un mes concretos.
