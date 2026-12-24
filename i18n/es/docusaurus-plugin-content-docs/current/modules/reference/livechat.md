---
id: livechat
title: "Chat en vivo y atención al cliente"
description: "Responda a los clientes dentro de WordPress: un widget de chat en la tienda, una lista de agentes, conversaciones que se asignan y transfieren, y ningún servicio de chat externo."
keywords:
  - woocommerce live chat
  - customer support
  - support conversations
  - chat agents
format: md
---
## Descripción general {#overview}

Chat en vivo atiende las conversaciones de soporte con los clientes dentro de WordPress, no a través de un servicio de chat de terceros. Los visitantes abren un chat desde un widget en la tienda; el personal responde desde la pantalla de administración del plugin. La conversación se queda en la base de datos de su propio sitio. La única excepción es el formulario fuera de línea: sus mensajes se envían por correo a `offline_email`, o al correo del administrador del sitio cuando ese ajuste está vacío.

Es un módulo premium. Actívelo en **Empora → Módulos** cuando su licencia incluya `livechat`; al activarlo se
crean sus tres tablas y se escriben los ajustes predeterminados.

Aquí los chats empiezan y se quedan en su sitio. Para escribir a los clientes por WhatsApp, con su propia cuenta de empresa, use [Mensajería de WhatsApp Cloud](/modules/reference/whatsapp-advanced).

## Cómo llega un mensaje nuevo {#how-a-new-message-arrives}

- **Con un servicio de notificaciones conectado** (Pusher Channels, Ably o su propio servidor Soketi, en **Chat en vivo → Ajustes → Actualizaciones en vivo**), el mensaje aparece del otro lado en un segundo, más o menos. Al servicio solo se le dice que un chat cambió. Nunca recibe el mensaje, un nombre ni una dirección.
- **Sin ninguno conectado**, cada lado ve los mensajes nuevos cuando envía uno, abre el chat o vuelve a la página. La respuesta también se envía por correo al visitante que dejó su dirección.

[Subastas](/modules/reference/auctions) usa la misma conexión.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `livechat` |
| Nivel | Premium |
| Clave de autorización | `livechat` |
| Pestaña de administración | `livechat`, en **Operaciones** |
| Opción de activación | `aiowc_module_enabled_livechat` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

## Qué hace {#what-it-does}

Según la clase del módulo y sus servicios:

- Sesiones de chat que inicia el visitante, con la opción de pedir un nombre y un correo antes del primer mensaje.
- Un equipo de agentes guardado en su propia tabla, con nombre visible, máximo de chats simultáneos y estado
  conectado/desconectado para cada agente.
- Asignación de sesiones: un agente toma una sesión pendiente y puede transferirla a otro agente.
- Un formulario fuera de línea que recoge un mensaje cuando no hay ningún agente disponible.
- Archivos adjuntos en una sesión, con un límite de tamaño configurable.
- Una valoración y un campo de comentarios al final del chat, que se recogen cuando el visitante cierra la sesión.
- Conservación de sesiones y mensajes con limpieza programada.
- Borrado de los datos de chat de un usuario cuando se elimina su cuenta de WordPress
  (`delete_user` → `ChatService::deleteUserData()`).

## Ajustes {#settings}

Los ajustes son opciones individuales, cada una con el prefijo `aiowc_lc_`, registradas en el grupo `aiowc_livechat`.
Los valores predeterminados salen de `LiveChatModule::getDefaultSettings()` y se escriben al activar el módulo, solo
cuando la opción todavía no existe.

| Opción (`aiowc_lc_` + clave) | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_widget` | `true` | Si el widget de chat se muestra en la tienda |
| `widget_position` | `bottom-right` | La esquina en la que se fija el widget |
| `widget_color` | `#7f54b3` | Color de acento del widget |
| `welcome_message` | “Hola. ¿En qué podemos ayudarle hoy?” | Primer mensaje que se muestra al abrir el widget |
| `enable_offline_form` | `true` | Si los visitantes pueden dejar un mensaje cuando no hay ningún agente conectado |
| `offline_message` | “En este momento estamos fuera de línea. Déjenos un mensaje.” | Texto que aparece encima del formulario fuera de línea |
| `offline_email` | vacío | Dirección que recibe los mensajes del formulario fuera de línea |
| `auto_popup_delay` | `0` | Segundos antes de que el widget se abra solo; `0` lo desactiva |
| `require_email` | `false` | Si el visitante debe dar un correo para empezar un chat |
| `enable_file_upload` | `true` | Si se aceptan archivos adjuntos en una sesión |
| `max_file_size` | `5` | Límite de tamaño de los adjuntos, en megabytes |
| `session_retention_days` | `90` | Antigüedad a partir de la cual las sesiones cerradas pueden limpiarse |
| `inactive_timeout_minutes` | `30` | Tiempo de inactividad tras el cual la tarea de tiempo de espera cierra una sesión |

La activación va aparte de estos ajustes: como todos los módulos, Chat en vivo lee
`aiowc_module_enabled_livechat`, que de forma predeterminada vale `false`.

## Pantalla de administración {#admin-screen}

Pestaña de administración `livechat`. La pantalla tiene cuatro pestañas (una consola en vivo para las sesiones
pendientes y aceptadas, Historial, Agentes y Ajustes) y llama a los endpoints de abajo.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/DatabaseSchema.php` en la versión de esquema `1.0.0`, que el módulo guarda en su propia opción de
versión. Son tres tablas, cada una con el prefijo de tablas de WordPress:

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_chat_sessions` | Una fila por conversación, identificada por una clave de sesión pública |
| `{prefix}aiowc_chat_messages` | Los mensajes, con el tipo de remitente, los campos del adjunto y el estado de lectura |
| `{prefix}aiowc_chat_agents` | El equipo de agentes, identificado por el ID de usuario de WordPress |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Tomados del archivo de contratos REST del plugin. Todos devuelven el cuerpo de la
respuesta sin el sobre compartido, así que un cliente que los lea debe esperar solo los datos.

### Endpoints para visitantes {#visitor-endpoints}

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/livechat/availability` | Indicar si hay algún agente conectado | — |
| POST | `/livechat/sessions` | Iniciar una sesión de chat | — |
| GET | `/livechat/sessions/{session_key}` | Leer una sesión | `session_key` |
| POST | `/livechat/sessions/{session_key}/messages` | Enviar un mensaje del visitante | `session_key`, `message` |
| GET | `/livechat/sessions/{session_key}/poll` | Traer los mensajes más nuevos que `last_message_id` | `session_key` |
| POST | `/livechat/sessions/{session_key}/upload` | Adjuntar un archivo a una sesión | `session_key` |
| POST | `/livechat/sessions/{session_key}/end` | Cerrar una sesión, con una valoración y comentarios opcionales | `session_key` |
| POST | `/livechat/offline` | Enviar el formulario fuera de línea | `name`, `email`, `message` |

Aquí, los endpoints de lectura usan una comprobación de permisos pública con límite de solicitudes; los de
escritura, una comprobación de escritura pública.

### Endpoints para agentes {#agent-endpoints}

Comprobación de permisos: agente.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/livechat/agent/pending` | Listar las sesiones que esperan a que alguien las tome | — |
| GET | `/livechat/agent/sessions` | Listar las sesiones del agente que llama | — |
| POST | `/livechat/agent/sessions/{id}/accept` | Tomar una sesión pendiente | `id` |
| POST | `/livechat/agent/sessions/{id}/messages` | Enviar un mensaje del agente | `id`, `message` |
| POST | `/livechat/agent/sessions/{id}/transfer` | Pasar una sesión a otro agente | `id`, `agent_id` |
| POST | `/livechat/agent/status` | Fijar la disponibilidad del agente que llama | `status` |
| GET | `/livechat/agents/online` | Listar los agentes conectados en este momento | — |

### Endpoints de administración {#administrative-endpoints}

Comprobación de permisos: administrador.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/livechat/agents` | Listar todos los agentes | — |
| POST | `/livechat/agents` | Agregar un agente | `user_id` |
| PUT | `/livechat/agents/{user_id}` | Actualizar un agente | `user_id` |
| DELETE | `/livechat/agents/{user_id}` | Quitar un agente | `user_id` |
| GET | `/livechat/history` | Historial de sesiones, paginado | — |
| GET | `/livechat/statistics` | Estadísticas de sesiones en un rango de fechas | — |
| GET | `/livechat/settings` | Leer los ajustes del módulo | — |
| POST | `/livechat/settings` | Actualizar los ajustes del módulo | — |

## Integración con WordPress y WooCommerce {#wordpress-and-woocommerce-integration}

- `wp_footer`: muestra el widget de chat en la tienda.
- `wp_enqueue_scripts`: carga los recursos del widget.
- `delete_user`: borra los datos de chat de ese usuario.
- `admin_init`: registra los ajustes `aiowc_lc_*`.

El módulo no se engancha a ninguna acción de pedidos, productos, carrito ni correo de WooCommerce. No registra
ningún shortcode ni ningún bloque.

## Tareas en segundo plano {#background-jobs}

Las dos tareas se ejecutan con Action Scheduler en el grupo `aiowc-livechat`.

| Hook | Programación | Propósito |
| --- | --- | --- |
| `aiowc_livechat_cleanup` | Diaria, la primera ejecución a las 03:00 | Borrar las sesiones que superan el período de conservación |
| `aiowc_livechat_timeout_check` | Cada 5 minutos | Cerrar las sesiones inactivas más allá del tiempo de espera configurado |

Las dos emiten eventos de observabilidad `aiowc_track_event` al terminar
(`livechat_cleanup_completed`, `livechat_sessions_timed_out`).

## Límites de la autorización {#entitlement-limits}

La autorización es una barrera, no un cupo. `ModuleRegistry::initializeModules()` llama a `registerHooks()`
solo para los módulos que están activados y que la licencia permite, así que sin la autorización `livechat` el
módulo no aporta nada en tiempo de ejecución. El código del módulo no implementa ningún límite por puesto, por
sesión ni por mensaje.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
