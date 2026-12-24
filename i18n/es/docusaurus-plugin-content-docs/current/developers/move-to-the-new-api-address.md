---
id: move-to-the-new-api-address
title: "Pasar a la nueva dirección de la API"
sidebar_label: "Nueva dirección de la API"
description: "La API de Empora está ahora en api.emporacommerce.com. La dirección anterior sigue respondiendo. Qué cambiar en sus tiendas, scripts y asistentes, y cuándo."
sidebar_position: 8
keywords:
  - empora api address
  - empora-api.aoneahsan.com
  - api.emporacommerce.com
last_update:
  date: 2026-12-24
---

# Pasar a la nueva dirección de la API

**El 24 de diciembre de 2026 la API de Empora pasó a `https://api.emporacommerce.com`.** La dirección anterior, `https://empora-api.aoneahsan.com`, sigue respondiendo a todas las solicitudes, así que una tienda que usted configuró el mes pasado conserva hoy su licencia y sus actualizaciones.

Tenemos la intención de apagar la dirección anterior algún día. Solo ocurrirá tras un mes completo en el que nadie la haya usado. Hasta entonces, su panel le avisa si algo suyo todavía la usa.

## Qué cambia {#what-changes}

| Dónde se usa | Dirección anterior | Dirección nueva |
|---|---|---|
| La API | `https://empora-api.aoneahsan.com/api/v1` | `https://api.emporacommerce.com/api/v1` |
| Asistentes (MCP) | `https://empora-api.aoneahsan.com/mcp` | `https://api.emporacommerce.com/mcp` |
| Las comprobaciones de licencia y actualizaciones del plugin | `https://empora-api.aoneahsan.com/api` | `https://api.emporacommerce.com/api` |

Las claves de licencia, las claves de acceso y los secretos de los webhooks siguen igual. Los webhooks tampoco cambian: Empora le llama a usted y firma cada mensaje de la misma manera.

## Sus tiendas {#stores}

Actualice el plugin de Empora. La versión posterior a la 1.0.0 usa la dirección nueva por sí sola y no hay nada que escribir. Si su `wp-config.php` define `AIOWC_LICENSE_API_URL`, cámbielo a `https://api.emporacommerce.com/api`.

Un cortafuegos con lista de direcciones permitidas necesita que se añada `api.emporacommerce.com`. Mantenga la anterior en la lista hasta que todas las tiendas estén actualizadas.

## Sus scripts {#scripts}

Cambie la dirección y conserve la clave:

```bash
curl https://api.emporacommerce.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

## Sus asistentes {#assistants}

Desconecte Empora en Claude, ChatGPT, Claude Code o Cursor y vuelva a conectarlo con `https://api.emporacommerce.com/mcp`. En [Asistentes](./assistants.md#connecting) están los pasos de cada uno.

## ¿Cómo sé que ha funcionado? {#check}

Cada respuesta de la dirección anterior lleva una cabecera `Deprecation` y una cabecera `Link` con la misma ruta en la nueva. La dirección nueva no envía ninguna de las dos. El aviso de su panel desaparece 30 días después de la última solicitud a la dirección anterior.
