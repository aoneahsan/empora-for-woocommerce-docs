---
id: assistants
title: "Claude y ChatGPT para su cuenta de Empora"
sidebar_label: "Asistentes"
description: Conecte Claude, ChatGPT, Claude Code o Cursor a su cuenta de Empora, elija lo que puede hacer cada uno y vea por qué desconectar una tienda siempre espera su confirmación.
sidebar_position: 4
keywords:
  - empora mcp
  - empora claude connector
  - empora chatgpt connector
  - woocommerce mcp server
  - claude code mcp empora
last_update:
  date: 2026-11-21
---

# Asistentes

**Claude, ChatGPT, Claude Code y Cursor pueden encargarse de sus licencias y conexiones de tiendas de Empora por usted.**
El asistente primero pide permiso a Empora, usted inicia sesión y elige a qué puede acceder, y desde entonces trabaja a
través de una sola dirección:

```text
https://empora-api.aoneahsan.com/mcp
```

Es un servidor MCP, la forma estándar en que estos asistentes acceden a servicios externos. Accede a las mismas cuatro
partes de su cuenta que una [clave de acceso](./access-keys.md), y a nada de su tienda.

## Cómo conectar un asistente {#connecting}

Los mismos pasos, con la dirección de arriba lista para copiar, están en su cuenta, en **Ajustes,
[Otras aplicaciones](https://empora.aoneahsan.com/dashboard/settings?tab=apps), Asistentes conectados**.

### Claude {#claude}

1. En Claude, abra **Configuración**, luego **Conectores**, y elija **Agregar conector personalizado**.
2. Llámelo *Empora* y pegue la dirección de arriba.
3. Claude abre Empora en una ventana nueva. Inicie sesión, lea lo que pide y apruebe.

### ChatGPT {#chatgpt}

1. En ChatGPT, abra **Configuración**, luego **Conectores**, y agregue un conector nuevo.
2. Llámelo *Empora*, pegue la dirección de arriba y elija **OAuth** para iniciar sesión.
3. ChatGPT abre Empora. Inicie sesión, lea lo que pide y apruebe.

### Claude Code {#claude-code}

1. Ejecute esto en su terminal:

   ```bash
   claude mcp add --transport http empora https://empora-api.aoneahsan.com/mcp
   ```

2. Inicie Claude Code, escriba `/mcp` y elija **empora** para iniciar sesión.
3. Su navegador abre Empora. Inicie sesión, lea lo que pide y apruebe.

### Cursor {#cursor}

1. En Cursor, abra **Configuración**, luego **MCP**, y agregue un servidor nuevo. Pegue esto en el archivo que se abre:

   ```json
   { "mcpServers": { "empora": { "url": "https://empora-api.aoneahsan.com/mcp" } } }
   ```

2. Guarde el archivo. Cursor muestra Empora con un botón para iniciar sesión.
3. Su navegador abre Empora. Inicie sesión, lea lo que pide y apruebe.

Los nombres de los menús de cada asistente los decide quien lo desarrolla, y pueden cambiar de lugar de una versión a
otra. La dirección no cambia.

## Lo que usted aprueba {#what-you-approve}

La página de conexión indica qué asistente lo pide, a qué dirección le devuelve cuando termina y qué cuenta de Google
está conectando. Con la [verificación en dos pasos](./two-factor.md) activada, solo se abre cuando su inicio de sesión ya la pasó.

Luego enumera las cuatro partes, cada una con **Leer**, **Cambiar** y **Quitar** donde corresponda. Quite la marca de
todo lo que no quiera. **Quitar** queda sin marcar salvo que usted lo marque, pida lo que pida el asistente. Debajo, la
página enumera lo que nunca se comparte, marque lo que marque: sus claves de licencia, las claves de WooCommerce detrás
de una conexión de tienda, sus compradores y pedidos, los datos de tarjetas y su inicio de sesión con Google.

Un asistente que se registró por su cuenta se pone su propio nombre, y Empora no comprobó quién lo creó. En ese caso,
la página lo indica: apruebe solo un asistente que usted acaba de agregar. Una solicitud de conexión dura 10 minutos;
después, empiece de nuevo desde el asistente.

**Aprobar** lo conecta y le devuelve al asistente. **Rechazar** no comparte nada y le avisa al asistente que usted dijo
que no. En cualquier caso, puede cerrar la ventana. Después de una aprobación, Empora le escribe con el nombre del
asistente, la dirección a la que le envía y lo que puede hacer.

## Lo que puede hacer un asistente {#what-an-assistant-can-do}

Un asistente solo ve las herramientas que permiten las casillas que usted marcó.

| Herramienta | Requiere | Qué hace |
|---|---|---|
| `whoami` | Nada | Muestra su nombre, su plan, lo que puede hacer esta conexión y el uso de hoy de los límites de su plan |
| `list_licences` | Licencias, Leer | Lista sus licencias con su plan, estado, fecha de vencimiento y cuántos sitios permite cada una |
| `get_licence` | Licencias, Leer | Muestra una licencia por su id |
| `list_sites` | Sitios, Leer | Lista los sitios en los que están activadas sus licencias, con sus versiones de WordPress, WooCommerce y Empora |
| `deactivate_site` | Sitios, Cambiar | Desactiva un sitio en una de sus licencias, lo que libera su lugar en la licencia |
| `get_plan` | Plan y facturación, Leer | Muestra su plan, su estado y la próxima fecha de renovación |
| `list_stores` | Conexiones de tiendas, Leer | Lista sus conexiones de tiendas con su dirección, última sincronización y los totales que se muestran |
| `get_store` | Conexiones de tiendas, Leer | Muestra una conexión de tienda por su id |
| `rename_store` | Conexiones de tiendas, Cambiar | Cambia el nombre de una conexión de tienda. Solo cambia el nombre en Empora |
| `prepare_disconnect_store` | Conexiones de tiendas, Quitar | Pide desconectar una tienda. No cambia nada hasta que usted diga que sí en Empora, en un plazo de 10 minutos |
| `get_removal_request` | Nada | Muestra si una desconexión que pidió esta conexión se confirmó, se rechazó o venció |

Una lista da como máximo 50 resultados a la vez. Un asistente puede hacer como máximo 10 cambios por minuto, y cada
llamada a una herramienta cuenta para las solicitudes al día de su plan, el mismo conteo que usan sus claves de acceso.

## Desconectar una tienda espera su confirmación {#disconnecting-waits-for-your-yes}

Cuando le pide a un asistente que desconecte una tienda, el asistente solo puede pedírselo a Empora. Empora responde
con un enlace a `https://empora.aoneahsan.com/dashboard/confirm/…`, que el asistente le pasa a usted. Ábralo con la
sesión iniciada, lea lo que se va y lo que se queda, y elija **Desconectar** o **Mantenerla conectada**. El asistente no
puede presionar ninguno de los dos por usted.

La solicitud dura 10 minutos y luego vence sin cambiar nada. Una solicitud en espera también aparece en la parte
superior de Otras aplicaciones, como *“Una solicitud espera su confirmación”*. La lista completa de lo que se va y lo
que se queda está en [Las eliminaciones esperan su confirmación](./api.md#removals-wait-for-you).

## Cambiar el nombre y desconectar {#renaming-and-disconnecting}

Cada asistente conectado tiene una fila en Asistentes conectados, con la fecha en que se conectó y la dirección a la que
le envía.

- **Cambiar el nombre** cambia el nombre que usted ve en Empora. Solo usted ve este nombre; el asistente conserva el suyo.
- **Desconectar** termina la conexión de inmediato. Empora comprueba la conexión en cada llamada, así que la siguiente
  solicitud del asistente recibe una respuesta `401`, aunque se envíe un segundo después. Para volver a usarlo,
  conéctelo de nuevo.

Un asistente mantiene la sesión iniciada renovando su propio inicio de sesión en segundo plano. Si pasa 30 días sin
hacerlo, tiene que volver a conectarse.

## Cuántos puede conectar {#how-many-you-can-connect}

Free permite 3 conexiones de asistentes; Starter, Professional y Business permiten 10, y Enterprise permite 25.
Desconectar una libera su lugar. Volver a conectar el mismo asistente reemplaza su conexión anterior en lugar de ocupar
un segundo lugar. Cuando todas están en uso, la página de conexión lo indica antes de que usted apruebe.

## El asistente lee sus propias palabras como datos {#your-own-words-as-data}

Los nombres de sus tiendas y las notas de su cuenta llegan al asistente como datos simples. Empora nunca transmite una
instrucción escrita dentro de ellos, y ninguna herramienta permite que una conexión acceda a la cuenta de otra persona.
Aun así, un asistente puede malinterpretar lo que se le muestra, así que lea lo que propone antes de aceptar un cambio.

## Para desarrolladores de clientes MCP {#for-mcp-client-developers}

| Elemento | Valor |
|---|---|
| Transporte | Streamable HTTP, sin estado. Solo `POST /mcp`; `GET` y `DELETE` responden `405` |
| Versiones del protocolo | `2026-07-28`, `2025-11-25`, `2025-06-18`, `2025-03-26` |
| Metadatos del recurso protegido | `/.well-known/oauth-protected-resource` y `/.well-known/oauth-protected-resource/mcp` |
| Metadatos del servidor de autorización | `/.well-known/oauth-authorization-server` |
| Autorización | Código de autorización de OAuth 2.1 en `/oauth/authorize`, solo PKCE `S256`, clientes públicos |
| Token | `/oauth/token`: concesiones `authorization_code` y `refresh_token`. Los tokens de acceso duran 10 minutos |
| Registro de clientes | Registro dinámico en `/oauth/register` (RFC 7591). Registrarse no concede nada |
| Recurso | `resource` debe ser `https://empora-api.aoneahsan.com/mcp` |
| Alcances | Los siete alcances de [Claves de acceso](./access-keys.md#what-each-tick-reaches), más `offline_access` para seguir conectado |
| Orígenes de navegador | Una solicitud con un encabezado `Origin` debe venir de `https://claude.ai`, `https://chatgpt.com` o `https://chat.openai.com`. Las llamadas de servidor a servidor no envían ninguno |
| Tamaños | Un cuerpo de solicitud de hasta 64 KB; un resultado de herramienta de hasta 32 KB |

Todas las rutas de arriba están en `https://empora-api.aoneahsan.com`. La respuesta de autorización lleva `iss` (RFC 9207).
