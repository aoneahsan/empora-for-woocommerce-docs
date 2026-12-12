---
id: checkout
title: "Campos personalizados del pago"
description: "Agregue campos a la página de pago de WooCommerce con lógica condicional y validación, guardados en el pedido y visibles en la pantalla del pedido, en la página de la cuenta y en los correos."
keywords:
  - woocommerce checkout fields
  - custom checkout
  - checkout validation
  - conditional checkout fields
format: md
---
## Descripción general {#overview}

Campos personalizados del pago agrega campos a la página de pago de WooCommerce: una instrucción de entrega, un número de identificación fiscal, una referencia de orden de compra, la fecha para la que el cliente necesita el pedido. Cada campo declara dónde va, si es obligatorio, cómo se valida y en qué condiciones aparece.

Los valores se guardan asociados al pedido en la propia tabla del módulo y se muestran dondequiera que aparezca el pedido: la pantalla del pedido en la administración, la página de detalle del pedido del cliente y los correos del pedido.

Se puede guardar una disposición: así, la organización del formulario de pago queda guardada y se puede cambiar por otra, en lugar de ser un conjunto de posiciones de campos sueltas.

Está pensado para tiendas que necesitan recoger un dato que la página de pago de WooCommerce no pide.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `checkout` |
| Nivel | Premium |
| Clave de autorización | `checkout` |
| Pestaña de administración | `checkout` |
| Opción de activación | `aiowc_module_enabled_checkout` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programa la tarea de limpieza.

`registerHooks()` no hace ninguna comprobación de licencia propia; el registro de módulos aplica el control de la autorización de forma centralizada antes de llamarlo.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_co_settings`. Los valores predeterminados los genera un método en lugar de declararse como constante, porque uno de ellos se codifica en JSON durante la ejecución.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `field_positions` | `["billing","shipping","order"]` | Las secciones en las que se pueden colocar campos, guardadas como una cadena JSON. |
| `enable_field_validation` | `true` | Si se aplican las reglas de validación propias del módulo. |
| `enable_conditional_logic` | `true` | Si se evalúan las reglas condicionales. |

## Campos {#fields}

| Campo | Significado |
| --- | --- |
| `field_key` | La clave estable con la que se guarda el valor. |
| `label` | La etiqueta que ve el cliente. |
| `field_type` | El control que se usa. `text` de forma predeterminada. |
| `placeholder` | El texto de ejemplo del control. |
| `required` | Si el pago no puede continuar sin él. |
| `section` | `billing`, `shipping` u `order`. `billing` de forma predeterminada. |
| `position` | Dónde va el campo dentro de esa sección. `after_billing_form` de forma predeterminada. |
| `priority` | El orden en que aparecen los campos. |
| `options` | Las opciones, para un tipo de campo que las tiene. Se guardan en JSON. |
| `conditional_rules` | Cuándo se muestra el campo. Se guardan en JSON. |
| `validation_rules` | Cómo se comprueba un valor enviado. Se guardan en JSON. |
| `enabled` | Si el campo está en el formulario. |

## Disposiciones {#layouts}

Una disposición es una organización del formulario de pago, guardada y con nombre, y `is_active` decide cuál está vigente. **Ninguna disposición está activa de forma predeterminada**, así que una tienda que no eligió una obtiene las posiciones campo por campo en lugar de una disposición.

## Validación {#validation}

La validación se ejecuta en `woocommerce_after_checkout_validation`, así que un valor que no pasa se informa junto con los demás errores de pago de WooCommerce y no en una revisión aparte. El módulo también ofrece `POST /checkout/validate` para comprobar un valor antes del envío, y eso es lo que permite que el formulario señale un problema mientras el cliente escribe.

## Pantalla de administración {#admin-screen}

La pestaña **Pago** define los campos (los crea, edita, borra y reordena), gestiona las disposiciones y edita los ajustes del módulo. Un endpoint de resumen respalda una vista general de lo configurado, y los valores recogidos de cada campo se pueden revisar desde la misma pantalla.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`. Todas requieren `manage_woocommerce`, excepto `/checkout/validate`.

| Método | Ruta | Propósito |
| --- | --- | --- |
| GET | `/checkout/fields` | Todas las definiciones de campos. |
| POST | `/checkout/fields` | Crear un campo. |
| GET | `/checkout/fields/{id}` | Un campo. |
| PATCH / PUT / POST | `/checkout/fields/{id}` | Actualizar un campo. Los tres verbos están registrados. |
| DELETE | `/checkout/fields/{id}` | Borrar un campo. |
| GET | `/checkout/fields/{id}/values` | Los valores recogidos para un campo. |
| POST | `/checkout/fields/reorder` | Reordenar los campos. |
| GET | `/checkout/overview` | Un resumen de la configuración del pago. |
| GET / PATCH / PUT / POST | `/checkout/settings` | Leer y escribir los ajustes del módulo. |
| POST | `/checkout/validate` | Validar un valor antes del envío. Nonce, con límite de solicitudes. |

Estas rutas están bajo `/checkout/`, mientras que el módulo independiente [Pago en varios pasos](/modules/reference/multi-step-checkout) es dueño de `/checkout/steps/` y de sus propias rutas de pasos, así que ninguno tapa al otro.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_checkout_fields` | Agrega los campos configurados al formulario de pago. |
| `woocommerce_billing_fields` / `woocommerce_shipping_fields` | Coloca campos dentro de esas dos secciones. |
| `woocommerce_before_checkout_form` / `_after_checkout_form` | Muestra los campos colocados fuera de las secciones estándar. |
| `woocommerce_after_checkout_validation` | Aplica las reglas de validación junto con las de WooCommerce. |
| `woocommerce_checkout_create_order` | Guarda los valores enviados asociados al pedido. |
| `woocommerce_admin_order_data_after_billing_address` / `_shipping_address` | Muestra los valores en la pantalla del pedido en la administración. |
| `woocommerce_order_details_after_order_table` | Los muestra en la página del pedido del cliente. |
| `woocommerce_email_after_order_table` | Los agrega a los correos del pedido. |
| `wp_enqueue_scripts`, `wp_footer` | Carga los recursos de la lógica condicional y de la validación. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_checkout_fields` | Las definiciones de campos: clave, etiqueta, tipo, texto de ejemplo, marca de obligatorio, sección y posición, prioridad, opciones, reglas condicionales y de validación en JSON, y marca de activado. |
| `{prefix}aiowc_checkout_layouts` | Disposiciones del formulario con nombre, de las que una puede estar activa, con la organización guardada como su configuración. |
| `{prefix}aiowc_checkout_field_values` | Una fila por cada valor recogido: el campo, el pedido y el valor. |

La tabla de campos se llama `aiowc_checkout_fields`. El módulo independiente [Pago en varios pasos](/modules/reference/multi-step-checkout) guarda su propia tabla de campos con el prefijo `msc_`, así que los dos nunca comparten una fila.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_checkout_field_cleanup` | diaria | Borra los valores recogidos cuya **definición de campo** ya no existe. |

La tarea se ejecuta con Action Scheduler, en el grupo `aiowc`.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

El módulo no ofrece ningún filtro para agregar un tipo de campo ni una regla de validación.

## Límites de la autorización {#entitlement-limits}

`checkout` es un permiso de todo o nada, sin tope en la cantidad de campos, disposiciones o valores guardados.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- **Dos módulos filtran `woocommerce_checkout_fields`**: este y [Pago en varios pasos](/modules/reference/multi-step-checkout). Con los dos activados, ambos modifican el mismo arreglo de campos, y nada coordina el resultado ni avisa de que los dos están activos.
- Ninguna disposición está activa de forma predeterminada, así que la función de disposiciones no hace nada hasta que se elige una de forma explícita, y es fácil confundir eso con que la función no funciona.
- No hay ningún filtro para tipos de campo ni reglas de validación, así que cualquier cosa que el módulo no implemente ya requiere modificarlo.
- **Borrar un campo borra los valores recogidos con él**, incluidos los de pedidos completados, así que lo que escribió un cliente anterior se pierde junto con la definición. No hay ninguna confirmación de esa consecuencia ni una exportación previa.
- Mover un pedido a la papelera **no** quita sus valores de campos de pago; eliminarlo de forma permanente, sí. Es a
  propósito: un pedido en la papelera se puede restaurar, y estos valores no se pueden recuperar una vez borrados, así
  que quitarlos al mover el pedido a la papelera destruiría datos que la tienda todavía cree tener. Vaciar la papelera
  los borra.

## Cambios del 13 de septiembre de 2026 {#changed-on-2026-09-13}

Esta página indicaba antes que **eliminar un pedido no quitaba sus valores de campos de pago**: el repositorio tenía
un método para borrar por pedido al que nada llamaba, y la tarea de limpieza solo quitaba los valores huérfanos de un
*campo* borrado, que es otro asunto. Ahora la eliminación permanente de un pedido los quita, tanto para los pedidos en
`wp_posts` como para los pedidos en las tablas de HPOS. Se deja constancia del cambio, en lugar de quitarlo en silencio,
porque esta página lo había publicado y porque cambia lo que debe decir una respuesta sobre retención de datos.
