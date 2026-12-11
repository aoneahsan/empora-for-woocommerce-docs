---
id: multi-step-checkout
title: "Pago en varios pasos"
description: "Divida el pago en pasos que se guardan, con validación por paso, progreso que se recupera, insignias de confianza y una oferta adicional de un solo producto."
keywords:
  - woocommerce multi step checkout
  - checkout steps
  - save checkout progress
  - order bump
format: md
---
## Descripción general {#overview}

Pago en varios pasos divide la página de pago única de WooCommerce en una secuencia de pasos (de forma predeterminada, carrito, envío, pago y revisión) y guarda el progreso a medida que el cliente avanza por ellos. Un cliente que se va y vuelve retoma el paso al que había llegado, con lo que ya había escrito.

Como cada paso se valida por separado, al cliente se le avisa de un problema en el paso que lo causó, en lugar de encontrarse con todos los errores juntos al enviar.

El módulo también trae dos funciones para la conversión: insignias de confianza junto al paso de pago y una **oferta adicional en el pago** (order bump), es decir, un solo producto que se ofrece durante el pago.

Está pensado para pagos largos, en los que un único formulario hace que la gente abandone.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `multi-step-checkout` |
| Nivel | Premium |
| Clave de autorización | `multi-step-checkout` |
| Pestaña de administración | `multi-step-checkout` |
| Opción de activación | `aiowc_module_enabled_multi-step-checkout` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo, se cargan los valores predeterminados y se programa la tarea de limpieza de sesiones.

`registerHooks()` termina antes de tiempo cuando la licencia no concede `multi-step-checkout`.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_msc_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_multi_step` | `true` | Si el pago se divide en pasos. |
| `step_labels` | `['Cart','Shipping','Payment','Review']` | Los nombres de los cuatro pasos que muestra el indicador de progreso. |
| `show_trust_badges` | `true` | Si se muestran las insignias de confianza. |
| `trust_badges` | Secure Checkout (lock), Money-Back Guarantee (shield) | Las propias insignias: cada una con un texto y un nombre de icono. |
| `order_bump_product_id` | `0` | El producto que se ofrece como oferta adicional. `0` significa ninguno. |
| `session_ttl_days` | `30` | Cuánto tiempo se conserva una sesión de pago guardada. |

🔴 **Las insignias de confianza predeterminadas hacen una afirmación que la tienda quizá no pueda cumplir.** `Money-Back Guarantee` viene como insignia predeterminada y se muestra a los clientes en cuanto el módulo está activado. Si la tienda no ofrece esa garantía, quite esa insignia o cambie su texto antes de poner el módulo en marcha: es una declaración ante el cliente, no un adorno.

## Pasos y progreso guardado {#steps-and-saved-progress}

Cada paso se guarda en la tabla de sesiones del módulo a medida que el cliente lo completa, identificado por un id de sesión y, si el cliente inició sesión, por su id de usuario. Los datos guardados de los pasos y el último paso alcanzado son lo que devuelve `GET /checkout/restore`, así que el indicador de progreso y el formulario vuelven al punto donde el cliente lo dejó.

Las sesiones tienen un vencimiento que se calcula a partir de `session_ttl_days`, y la tarea de limpieza las borra una vez pasado.

## Campos de los pasos {#step-fields}

El módulo tiene su propia tabla de campos para poder asignar un campo a un paso concreto, con su propio texto, tipo, marca de obligatorio, opciones, reglas de validación y orden. Así se consigue que un campo aparezca en el paso 2 y no donde lo pondría el formulario de pago de otro modo.

## Oferta adicional en el pago {#order-bump}

Cuando `order_bump_product_id` indica un producto, se ofrece en `woocommerce_review_order_before_payment`, junto a la sección de pago, en el momento en que el cliente se está decidiendo. Un solo producto, no una lista.

## Pantalla de administración {#admin-screen}

La pestaña **Pago en varios pasos** edita los nombres de los pasos, las insignias de confianza, el producto de la oferta adicional y la duración de las sesiones, y administra los campos de cada paso.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con el sobre `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/checkout/steps/fields` | Todas las definiciones de campos de los pasos. | `manage_woocommerce` | – |
| POST | `/checkout/steps/fields` | Crear un campo de paso. | `manage_woocommerce` | – |
| PATCH | `/checkout/steps/fields/{id}` | Actualizar un campo de paso. | `manage_woocommerce` | `id` |
| DELETE | `/checkout/steps/fields/{id}` | Borrar un campo de paso. | `manage_woocommerce` | `id` |
| POST | `/checkout/save-step` | Guardar el progreso del cliente en un paso. | Nonce, con límite de solicitudes | – |
| POST | `/checkout/validate-step` | Validar un paso sin enviar el pedido. | Nonce, con límite de solicitudes | – |
| GET | `/checkout/restore` | Recuperar el paso y los datos de una sesión guardada. | Público, con límite de solicitudes | – |

Estas rutas están bajo `/checkout/steps/` y los tres verbos de paso, mientras que el módulo independiente [Campos personalizados del pago](/modules/reference/checkout) es dueño de `/checkout/fields` y `/checkout/settings`, así que ninguno tapa al otro.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_before_checkout_form` | Dibuja el indicador de progreso de los pasos encima del formulario. |
| `woocommerce_checkout_fields` | Asigna los campos configurados a sus pasos. |
| `woocommerce_checkout_process` | Valida el envío a lo largo de todos los pasos. |
| `woocommerce_review_order_before_payment` | Muestra las insignias de confianza y la oferta adicional. |
| `wp_enqueue_scripts` | Carga los recursos de la navegación entre pasos y del guardado del progreso. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_checkout_sessions` | El progreso guardado: el id de sesión, el cliente si inició sesión, los datos de los pasos, el último paso alcanzado y un vencimiento. |
| `{prefix}aiowc_msc_checkout_fields` | Definiciones de los campos de los pasos: clave, texto, tipo, el paso al que pertenece, marca de obligatorio, opciones, reglas de validación, orden y marca de activado. |

La tabla de campos lleva el prefijo `msc_` porque el nombre más simple pertenece al módulo independiente [Campos personalizados del pago](/modules/reference/checkout).

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_checkout_cleanup_sessions` | diaria | Borra las sesiones guardadas que ya vencieron. |

La tarea se ejecuta con WP-Cron, y se programa por primera vez una hora después de activar el módulo.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

## Límites de la autorización {#entitlement-limits}

`multi-step-checkout` es un permiso de sí o no, sin tope en la cantidad de campos de paso ni de sesiones guardadas. La oferta adicional es de **un** producto por diseño, no por un límite que imponga la licencia.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- **La insignia de confianza predeterminada `Money-Back Guarantee` es una afirmación sobre la tienda** que se muestra de forma predeterminada, y una tienda concreta quizá no ofrezca esa garantía. Conviene revisarla antes de poner el módulo en marcha.
- **Dos módulos filtran `woocommerce_checkout_fields`**: este y [Campos personalizados del pago](/modules/reference/checkout). Con los dos activados, ambos modifican el mismo arreglo de campos, y nada coordina el resultado ni avisa de que los dos están activos.
- La cantidad de pasos está fijada en cuatro por los nombres predeterminados; el ajuste cambia el nombre de los pasos, pero no agrega ni quita ninguno.
- La oferta adicional es un único id de producto, sin segmentación: se ofrece a todos los clientes, tenga lo que tenga el carrito.
- Una sesión guardada conserva lo que el cliente escribió hasta que vence, a los 30 días de forma predeterminada. Son datos del pago guardados, y conviene tenerlos en cuenta en la política de conservación y de privacidad de la tienda.
