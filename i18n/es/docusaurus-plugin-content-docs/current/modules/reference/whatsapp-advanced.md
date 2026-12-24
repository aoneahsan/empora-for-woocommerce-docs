---
id: whatsapp-advanced
title: "Mensajería de WhatsApp Cloud"
description: "Conecte WooCommerce a la API de WhatsApp Business Cloud: una lista de contactos, mensajes salientes en cola, sincronización de plantillas, un webhook firmado y un botón de chat."
keywords:
  - woocommerce whatsapp
  - whatsapp business api
  - order notifications
  - chat button
format: md
---
## Descripción general {#overview}

El módulo WhatsApp conecta la tienda con la API de WhatsApp Business Cloud. Guarda una lista de contactos, pone en cola los mensajes salientes y los envía según un calendario, sincroniza las plantillas de mensajes aprobadas desde la cuenta comercial, recibe eventos entrantes mediante un webhook firmado y puede poner en la tienda un botón flotante de “Chatear por WhatsApp”.

Está pensado para tiendas que ya tienen una cuenta de WhatsApp Business, un ID de número de teléfono y un token de acceso permanente de Meta. No se envía nada hasta que se ingresan esos datos.

Los mensajes de estado del pedido se envían como **plantillas**, no como texto libre, porque WhatsApp solo permite que una empresa inicie una conversación con una plantilla aprobada.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `whatsapp-advanced` |
| Nivel | Premium |
| Clave de autorización | `whatsapp-advanced` |
| Pestaña de administración | `whatsapp`, en **Marketing y correo** |
| Opción de activación | `aiowc_module_enabled_whatsapp-advanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas. `registerHooks()` termina de inmediato cuando la licencia no autoriza `whatsapp-advanced`, así que sin esa autorización no existen ni los hooks ni las rutas.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_wa_settings`. Los tres secretos son de solo escritura por REST: enviar un valor vacío conserva lo guardado, y las lecturas devuelven un booleano `*_set` en lugar del valor.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_whatsapp` | `true` | Interruptor general de los envíos. |
| `phone_number_id` | `''` | El ID del número de teléfono de la Cloud API desde el que se envían los mensajes. |
| `access_token` | `''` | Token de acceso de Meta. De solo escritura. |
| `business_account_id` | `''` | ID de la cuenta de WhatsApp Business, que usa la sincronización de plantillas. |
| `business_phone` | `''` | El número público detrás del botón de chat y del enlace `wa.me`. |
| `webhook_verify_token` | `''` | Solo protege la verificación de suscripción `GET`, que se hace una sola vez. De solo escritura. |
| `app_secret` | `''` | Secreto de la app de Meta, que se usa para verificar la firma de cada evento entrante. De solo escritura. |
| `enable_chat_button` | `true` | Dibujar el botón flotante de chat. |
| `chat_button_label` | `''` | Texto del botón; si está vacío, se usa “Chatear por WhatsApp”. |
| `notify_order_status` | `true` | Enviar una plantilla cuando un pedido cambia de estado. |
| `status_templates` | `processing → order_confirmed`, `completed → order_delivered`, `shipped → order_shipped` | Qué plantilla envía cada estado del pedido. |

`webhook_verify_token` y `app_secret` son credenciales distintas para comprobaciones distintas, y hacen falta las dos: la primera es la que Meta devuelve cuando se suscribe el webhook por primera vez, y la segunda es la que demuestra que cada evento posterior vino realmente de Meta.

## Pantalla de administración {#admin-screen}

La pestaña **WhatsApp** tiene tres subpestañas.

**Conexión** muestra si el módulo está conectado (si hay a la vez un ID de número de teléfono y un token de acceso), la cuenta comercial y el teléfono, la URL de chat `wa.me`, la URL del webhook que hay que registrar en Meta, si el token de verificación y el secreto de la app están configurados, la cantidad de plantillas por estado, cuándo se sincronizaron las plantillas por última vez y la cantidad de contactos por estado.

**Plantillas** lista las plantillas sincronizadas y lanza una nueva sincronización.

**Automatizaciones** reúne los campos de arriba.

## Mensajes y contactos {#messages-and-contacts}

Un contacto es un número de teléfono con un estado (`pending` hasta que queda activo), un ID de WhatsApp opcional, un nombre y un usuario vinculado opcional.

Los mensajes salientes nunca se envían dentro de la solicitud de una página. Se escriben en la tabla de mensajes con el estado `queued`, y la tarea de envío los va vaciando por lotes. Cada mensaje registra su ID de mensaje de WhatsApp y, a medida que el webhook las informa, sus horas de envío, de entrega y de lectura.

Los mensajes de estado del pedido solo se ponen en cola cuando el número de facturación coincide con un contacto **activo**: a un cliente que nunca dio su consentimiento no se le envían mensajes.

## Webhook {#webhook}

Dos endpoints comparten la misma ruta y los dos están abiertos, porque Meta los llama sin autenticación:

- `GET /whatsapp/webhook` responde a la verificación de suscripción de Meta devolviendo el desafío cuando `hub_verify_token` coincide con `webhook_verify_token`.
- `POST /whatsapp/webhook` verifica el `X-Hub-Signature-256` de Meta (un HMAC-SHA256 del cuerpo sin procesar de la solicitud, con `app_secret` como clave, comparado en tiempo constante) antes de que los datos lleguen a cualquier controlador. **Sin un secreto de la app configurado, la comprobación falla de forma cerrada** y el evento se rechaza con `403 whatsapp_app_secret_missing`, así que una tienda tiene que configurar el secreto para que los eventos entrantes funcionen.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`. Salvo las dos rutas del webhook, todas requieren `manage_woocommerce` y un nonce REST en las solicitudes autenticadas por cookie, y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/whatsapp/status` | Estado de la conexión, URL del webhook, indicadores de credenciales, cantidad de plantillas y de contactos. | – |
| GET | `/whatsapp/settings` | Los ajustes, con cada secreto reducido a un indicador `*_set`. | – |
| PUT / PATCH / POST | `/whatsapp/settings` | Actualizar los ajustes; un secreto vacío conserva el valor guardado. | – |
| POST | `/whatsapp/send` | Poner en cola un mensaje de texto simple para un número. | `to`, `body` |
| POST | `/whatsapp/template/send` | Poner en cola un mensaje de plantilla, con `variables` y `lang`. | `to`, `template` |
| GET | `/whatsapp/templates` | Las plantillas guardadas localmente. | – |
| POST | `/whatsapp/templates/sync` | Traer las plantillas desde la cuenta comercial. | – |
| GET | `/whatsapp/webhook` | La verificación de suscripción de Meta. Responde con el desafío tal cual, no con la estructura. | – |
| POST | `/whatsapp/webhook` | Eventos entrantes, autenticados por firma. | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_order_status_changed` | Pone en cola la plantilla asignada al nuevo estado, solo para contactos activos. |
| `wp_footer` | Dibuja el botón flotante de chat que enlaza a `wa.me/{number}`. |

El controlador de pedidos no se registra en absoluto cuando `notify_order_status` está desactivado o el mapa de estados y plantillas está vacío, y el botón de chat no se registra cuando está desactivado o no hay un teléfono comercial configurado.

**Shortcode** `[aiowc_whatsapp_button]` coloca el mismo enlace de chat dentro del contenido.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_whatsapp_contacts` | Una fila por número de teléfono: ID de WhatsApp, nombre, usuario vinculado, hora del consentimiento, último mensaje, estado. Única por número. |
| `{prefix}aiowc_whatsapp_messages` | Cada mensaje en cola, enviado y entrante, con su plantilla, variables, ID de WhatsApp, error y las horas de envío, entrega y lectura. |
| `{prefix}aiowc_whatsapp_templates` | Plantillas sincronizadas: nombre (único), idioma, categoría, cuerpo, variables, estado y hora de la última sincronización. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_whatsapp_send_queue` | 5 minutos (`aiowc_every_5_minutes`, que agrega la propia tarea) | Envía hasta 50 mensajes en cola por pasada. |
| `aiowc_whatsapp_sync_templates` | cada día | Trae las plantillas aprobadas desde la cuenta comercial. |

## Límites de la autorización {#entitlement-limits}

`whatsapp-advanced` es un permiso de sí o no, sin cuota de mensajes. El techo real lo ponen los precios por conversación y los límites de envío de Meta, y su proceso de aprobación de plantillas: el módulo solo puede enviar plantillas que la cuenta comercial ya tenga aprobadas.

## Limitaciones conocidas {#known-gaps}

- No hay pantalla de gestión de contactos: los contactos se crean con los eventos entrantes y con las rutas de envío, y no hay interfaz para registrar el consentimiento de alguien o retirarlo.
- El registro de mensajes tampoco tiene pantalla; las horas de entrega y de lectura se registran, pero solo se pueden leer en la base de datos.
- No se admite la _creación_ de plantillas: las plantillas se traen de Meta, nunca se envían a Meta.
