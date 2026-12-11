---
id: qa
title: "Preguntas y respuestas de producto"
description: "Deje que los compradores hagan preguntas en la página de un producto y que la tienda u otros clientes las respondan, guardadas en tablas propias y no como comentarios."
keywords:
  - woocommerce product questions
  - product q and a
  - customer answers
  - question moderation
format: md
---
## Objetivo {#goal}

Dejar que los compradores hagan una pregunta en la página de un producto y que la tienda, u otros clientes, la
respondan. Las preguntas y las respuestas se guardan en tablas propias del plugin y no como comentarios de WordPress,
pasan por una cola de moderación y se pueden votar.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `qa` |
| Pestaña de administración | `product-qa` |
| Clave del módulo | `qa` |
| Prefijo de los ajustes | `aiowc_qa_` |

Los hooks se registran solo cuando `aiowc_module_enabled_qa` es verdadero y la licencia permite la autorización `qa`.

## Qué hace el código {#what-the-code-does}

- En la página individual del producto se muestran, debajo del resumen del producto, un formulario para preguntar y
  la lista de preguntas, y la misma lista está disponible en cualquier lugar mediante un shortcode.
- Los invitados pueden preguntar cuando `allow_guest_questions` está activado, indicando un nombre y un correo. A los
  usuarios con sesión iniciada se los identifica por su cuenta.
- Las preguntas y respuestas nuevas entran como `pending` cuando `require_approval` está activado, y solo se muestran
  una vez aprobadas.
- La moderación pasa un elemento a `approved`, `rejected` o `spam`. Las mismas tres transiciones existen para
  preguntas y respuestas, y se elige entre ellas con el argumento `type`.
- Los votos se registran en su propia tabla, sobre una pregunta o sobre una respuesta.
- Una tarea diaria avisa a la tienda de las preguntas que siguen sin respuesta.
- Las respuestas que se envían por la API REST requieren un usuario con sesión iniciada; las preguntas, no.

## Ajustes {#settings}

Se leen con `ModuleSettings` y el prefijo `aiowc_qa_`; los valores predeterminados están en `QaModule::DEFAULTS`.

| Ajuste | Valor predeterminado | Significado | Se usa |
| --- | --- | --- | --- |
| `allow_guest_questions` | `true` | Si un visitante sin sesión iniciada puede preguntar | Sí: el formulario del producto y el servicio de preguntas |
| `require_approval` | `true` | Si las preguntas y respuestas nuevas empiezan como pendientes | Sí: los servicios de preguntas y de respuestas |
| `notify_admin` | `true` | Si a la tienda se le envía un correo sobre la actividad nueva | Sí: el servicio de avisos |
| `enable_shortcode` | `true` | Si `[aiowc_qa]` se registra o no | Sí: se comprueba antes de `add_shortcode` |
| `enable_voting` | `true` | Pensado para desactivar la votación | **No**: la clave está declarada, pero nunca se lee, así que la votación siempre está disponible |

Los ajustes se pueden editar desde la pestaña **Ajustes** de la pantalla Preguntas y respuestas, con `GET` y
`PATCH`/`POST`/`PUT` en `/qa/settings` (solo administradores). ⚠️ Una versión anterior de esta página decía que no
había ningún endpoint y que los valores solo se podían cambiar en la fila de opciones; esa ruta se agregó el 14 de
septiembre de 2026.

🔴 **Una ruta no es lo mismo que un efecto.** `enable_voting`, de arriba, sigue declarado y nada lo lee, así que
apagarlo en el formulario nuevo cambia el valor guardado, pero no el comportamiento. Eso se sigue por separado.

## Pantalla de administración {#admin-screen}

Pestaña de administración `product-qa`. Tiene dos pestañas, **Preguntas** y **Respuestas**, y las dos muestran la
cola de moderación pendiente con las acciones de aprobar, rechazar y marcar como spam, que se apoyan en los endpoints
de moderación de abajo. La pantalla no tiene ningún formulario de ajustes, en línea con la ausencia de un endpoint de
ajustes.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/QaSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_qa_questions` | Las preguntas, con el producto, el autor, el estado y las fechas |
| `{prefix}aiowc_qa_answers` | Las respuestas de cada pregunta |
| `{prefix}aiowc_qa_votes` | Los votos sobre una pregunta o una respuesta |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido.

### Público y clientes {#public-and-customer}

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/qa/product/{id}` | Preguntas y respuestas de un producto, con filtro por `status`, paginadas | `id` | Lectura pública con límite de solicitudes |
| POST | `/qa/ask` | Hacer una pregunta; también acepta `author_name` y `author_email` | `product_id`, `question` | Comprobación de escritura pública |
| POST | `/qa/{id}/answer` | Responder una pregunta | `id`, `answer` | Con sesión iniciada |
| POST | `/qa/{id}/vote` | Votar una pregunta o una respuesta; `target` elige cuál | `id`, `value` | Comprobación de escritura pública |

### Moderación {#moderation}

Permiso: administrar. Cada uno recibe un argumento `type` que elige entre pregunta y respuesta.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/qa/moderation/queue` | Elementos pendientes, con filtro por `type`, paginados | — |
| POST | `/qa/moderation/{id}/approve` | Aprobar un elemento | `id` |
| POST | `/qa/moderation/{id}/reject` | Rechazar un elemento | `id` |
| POST | `/qa/moderation/{id}/spam` | Marcar un elemento como spam | `id` |

## Integración con WooCommerce y WordPress {#woocommerce-and-wordpress-integration}

| Hook | Prioridad | Efecto |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 60 | Muestra el bloque de preguntas y respuestas debajo del resumen del producto |
| `init` | predeterminada | Procesa el envío del formulario sin JavaScript |

### Shortcode {#shortcode}

| Shortcode | Propósito |
| --- | --- |
| `[aiowc_qa]` | Muestra la lista de preguntas y respuestas. Solo se registra cuando `enable_shortcode` está activado |

No se registra ningún bloque, y el módulo no se engancha a ninguna acción de pedidos ni de correos de WooCommerce.

## Tareas en segundo plano {#background-jobs}

| Hook | Programación | Propósito |
| --- | --- | --- |
| `aiowc_qa_notify_unanswered` | Diaria, con el programador cron de WordPress | Avisa a la tienda de las preguntas sin responder |

## Límites de la autorización {#entitlement-limits}

La autorización `qa` controla el módulo completo. El código del módulo no pone ningún tope a las preguntas, las
respuestas ni los votos.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
