---
id: sms-advanced
title: "Marketing y notificaciones por SMS"
description: "Escriba a los clientes por SMS con su propia cuenta de Twilio: una lista de suscriptores con consentimiento, campañas inmediatas o programadas y mensajes automáticos cuando cambia un pedido."
keywords:
  - woocommerce sms
  - twilio integration
  - sms campaigns
  - order notifications
format: md
---
## Descripción general {#overview}

El módulo de SMS envía mensajes de texto desde la tienda a través de Twilio. Cubre tres cosas: una lista de suscriptores formada por quienes se suscriben en el pago o con una palabra clave entrante, campañas de marketing que se pueden enviar al momento o programar, y mensajes automáticos de estado del pedido para los clientes que dieron su consentimiento.

Está pensado para tiendas que ya tienen una cuenta de Twilio. El módulo no tiene credenciales propias y no envía nada hasta que se ingresan un Account SID, un token de autenticación y un número de envío.

También procesa los mensajes entrantes: un cliente que envía por SMS una palabra clave registrada al número de envío puede suscribirse, darse de baja o recibir como respuesta un código de cupón o un texto fijo.

Si sus clientes prefieren recibir las novedades del pedido por WhatsApp, eso es un módulo aparte, con su propia cuenta y sus plantillas de mensajes: [Mensajería de WhatsApp Cloud](/modules/reference/whatsapp-advanced).

Una tienda en Pakistán que prefiera enviar los SMS desde su propio teléfono Android y su SIM, sin cuenta de Twilio, puede usar [SMS App](/ecosystem/smsapp), otra aplicación de Zaions; no forma parte de este módulo.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `sms-advanced` |
| Nivel | Premium |
| Clave de autorización | `sms-advanced` |
| Pestaña de administración | `sms`, en **Marketing y correo** |
| Opción de activación | `aiowc_module_enabled_sms-advanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las cuatro tablas de abajo, se guardan los valores predeterminados y se programan las dos tareas en segundo plano. Al desactivarlo, esas tareas se quitan de la programación. Al desinstalarlo, se eliminan las tablas y se borra la fila de ajustes.

Cada hook y cada ruta REST dependen de la autorización: `registerHooks()` termina de inmediato cuando la licencia no concede `sms-advanced`, así que en una tienda sin ella las rutas ni siquiera se registran.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_sms_settings`, escrita con autoload desactivado; las opciones antiguas por clave, `aiowc_sms_<key>`, se migran en la primera lectura.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_sms` | `true` | Interruptor general de los envíos. |
| `twilio_account_sid` | `''` | El Account SID de Twilio. |
| `twilio_auth_token` | `''` | El token de autenticación de Twilio. Solo de escritura por REST: un valor vacío conserva el que está guardado. |
| `from_number` | `''` | El número de envío, en formato E.164. |
| `opt_in_required` | `true` | Enviar mensajes solo a los números que se suscribieron por la tienda o con una palabra clave. |
| `message_retention` | `180` | Días de historial de mensajes que se conservan antes de que la tarea de limpieza los borre. Se limita a 1–3650 al guardar. |

Si falta el SID, el token o el número de envío, `SMSGatewayService::send()` se niega con `no_credentials` y la comprobación de estado emite una advertencia.

## Pantalla de administración {#admin-screen}

La pestaña **SMS** es una sola pantalla sin subpestañas:

- **Conexión**: si está conectado o no, el proveedor, el número de envío y una nota cuando los envíos están desactivados.
- **Saldo de la cuenta**: el saldo que informa Twilio, o el motivo por el que no se pudo leer.
- **Configuración del proveedor**: un formulario con los seis ajustes de arriba, que se valida en el navegador antes de enviarse.
- **Enviar SMS de prueba**: un diálogo que envía un mensaje a un número que usted escriba, para confirmar que las credenciales funcionan.

La pantalla llama a cuatro rutas: `GET /sms/status`, `GET /sms/settings`, `PUT /sms/settings` y `POST /sms/send-test`. Las campañas, las palabras clave, los suscriptores y la analítica no tienen pantalla; vea [Limitaciones conocidas](#known-gaps).

## Acciones de las palabras clave {#keyword-actions}

Una fila de palabra clave lleva una acción, y el controlador de entrada toma la primera palabra clave que encuentra en el cuerpo del mensaje, sin distinguir mayúsculas de minúsculas:

| Acción | Efecto |
| --- | --- |
| `opt_in` | Suscribe el número que envía. |
| `opt_out` | Da de baja el número que envía. |
| `coupon` | Responde con el código de cupón de la palabra clave. |
| `info` / `custom` | Responde con la plantilla de respuesta de la palabra clave. |

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`. Salvo que se indique otra cosa, requieren `manage_woocommerce` (más un nonce de REST en las solicitudes autenticadas por cookie) y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/sms/settings` | Leer los ajustes de arriba. | – |
| PUT / PATCH / POST | `/sms/settings` | Actualizar los ajustes de arriba; solo se escriben los campos enviados. | – |
| GET | `/sms/status` | Estado de la conexión, número de envío y saldo de Twilio. | – |
| POST | `/sms/send-test` | Enviar un mensaje al momento. | `phone`, `message` |
| GET | `/sms/campaigns` | Listar las campañas. | – |
| POST | `/sms/campaigns` | Crear una campaña. | – |
| POST | `/sms/campaigns/{id}/send` | Poner la campaña en cola para su segmento ahora. | `id` |
| POST | `/sms/campaigns/{id}/schedule` | Programar la campaña para más adelante. | `id`, `scheduled_for` |
| GET | `/sms/analytics` | Estadísticas de mensajes de un período de `days` días (30 de forma predeterminada). | – |
| GET | `/sms/keywords` | Listar las palabras clave entrantes. | – |
| POST | `/sms/keywords` | Crear una palabra clave. | – |
| DELETE | `/sms/keywords/{id}` | Borrar una palabra clave. | `id` |
| POST | `/sms/subscribe` | Suscribir un número. Abierta a invitados; requiere un nonce de REST, 30 solicitudes por minuto. | `phone` |
| POST | `/sms/opt-out` | Dar de baja un número. La misma protección que la suscripción. | `phone` |
| POST | `/sms/webhook` | El webhook de mensajes entrantes de Twilio. Responde con TwiML, no con la estructura. | – |

La ruta del webhook acepta solicitudes sin autenticar porque las envía Twilio, y autentica cada una recalculando el HMAC de `X-Twilio-Signature` con el token de autenticación guardado y comparándolo en tiempo constante. Una solicitud que no pasa esa comprobación se rechaza con `403 invalid_signature`.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_checkout_after_terms_and_conditions` | Muestra la casilla de consentimiento para SMS en el formulario de pago. |
| `woocommerce_checkout_create_order` | Suscribe el teléfono de facturación cuando se marcó la casilla y guarda `_aiowc_sms_opt_in` en el pedido. |
| `woocommerce_order_status_changed` | Pone en cola un mensaje de estado para el número de facturación cuando es un suscriptor activo. |

Se generan mensajes de pedido para `processing`, `completed`, `on-hold`, `cancelled` y `refunded`. Cualquier otro estado no genera ningún mensaje. No se envía nada durante la propia solicitud: los mensajes se ponen en cola y los vacía el cron.

**Shortcode**: `[aiowc_sms_subscribe]` muestra un formulario de suscripción; su POST se procesa en `init`.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_sms_subscribers` | Una fila por número de teléfono: estado, fecha y hora de la suscripción y de la baja, ID de usuario opcional. |
| `{prefix}aiowc_sms_campaigns` | Texto de la campaña, segmento, programación, estado y cantidades de enviados, entregados y fallidos. |
| `{prefix}aiowc_sms_messages` | Cada mensaje en cola, enviado y entrante, con su SID de Twilio y el texto del error. |
| `{prefix}aiowc_sms_keywords` | Palabra clave, acción, plantilla de respuesta y código de cupón opcional. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_sms_send_queue` | 5 minutos (`aiowc_every_5_minutes`, que agrega la propia tarea) | Envía hasta 50 mensajes en cola por pasada y actualiza los conteos de las campañas. |
| `aiowc_sms_cleanup` | diaria | Borra los mensajes entregados con más de `message_retention` días y marca como completada una campaña en envío o programada cuando sus conteos muestran que terminó. |

## Límites de la autorización {#entitlement-limits}

`sms-advanced` es un permiso de sí o no. No tiene una cuota de mensajes propia: el saldo y los precios de la cuenta de Twilio son el verdadero límite, y por eso la pantalla de administración lee el saldo. Este módulo no aplica los límites del plan que fija la licencia (productos, pedidos, clientes, exportaciones).

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas, cuando WooCommerce está inactivo o cuando falta el SID, el token de autenticación o el número de envío. En los demás casos, indica que funciona con normalidad.

## Limitaciones conocidas {#known-gaps}

- La pantalla de administración solo cubre la conexión, los ajustes y un envío de prueba. Las campañas, las palabras clave, los suscriptores y el registro de mensajes se pueden usar por REST, pero no tienen pantalla.
- El segmento de una campaña se guarda como JSON libre en la fila de la campaña; no hay un constructor de segmentos.
- Twilio es la única pasarela. `SMSGatewayService` envía directamente a la API de Twilio y no tiene una capa de abstracción de proveedores.
