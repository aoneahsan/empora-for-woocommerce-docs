---
id: changelog
title: Registro de cambios para desarrolladores
description: Cambios en la API de Empora, la dirección para asistentes, los webhooks y el inicio de sesión en dos pasos, del más reciente al más antiguo, con la fecha en que cada uno llegó a su cuenta.
sidebar_position: 7
keywords:
  - empora api changelog
  - empora webhooks changes
last_update:
  date: 2026-12-24
---

# Registro de cambios para desarrolladores

**Cambios en la API, la dirección para asistentes, los webhooks y el inicio de sesión en dos pasos, del más reciente al
más antiguo.** Cada entrada lleva la fecha en que llegó a su cuenta. Las versiones del plugin tienen su propio
[registro de cambios](/changelog).

## 2026-12-24 {#2026-12-24}

La API pasó a `https://api.emporacommerce.com` y los asistentes se conectan en `https://api.emporacommerce.com/mcp`. La dirección anterior sigue respondiendo a todas las solicitudes. [Qué cambiar y cuándo](./move-to-the-new-api-address.md).

## 2026-11-21 {#2026-11-21}

Su cuenta de Empora se abre a las herramientas que usted conecte, en todos los planes.

- **[Claves de acceso](./access-keys.md).** Claves que empiezan con `em_pat_`, cada una con acceso solo a lo que usted
  marque, que vencen a los 30, 90 o 365 días, o nunca si la clave solo lee. Las claves creadas antes de este cambio
  aparecen en **Claves anteriores** y siguen funcionando hasta que usted las reemplace o las quite.
- **[La API](./api.md)** en `https://api.emporacommerce.com/api/v1`: lea sus licencias, sitios, plan y conexiones de
  tiendas, desactive un sitio, cambie el nombre de una conexión y pida desconectar una tienda, lo que espera su
  confirmación. Descrita en OpenAPI 3.1 en `/api/v1/openapi.json`.
- **[Asistentes](./assistants.md).** Claude, ChatGPT, Claude Code y Cursor se conectan en
  `https://api.emporacommerce.com/mcp`, con once herramientas y las mismas casillas que una clave.
- **[Webhooks](./webhooks.md).** Dieciséis eventos sobre licencias, sitios, su plan y las conexiones de tiendas,
  firmados según el formato Standard Webhooks, con reintentos durante cerca de un día y un registro de envíos de 30 días.
- **[Inicio de sesión en dos pasos](./two-factor.md).** Un código de su teléfono después de Google, diez códigos de
  recuperación y, si usted lo activa, 7 días sin código en un navegador de confianza.
- **Límites de cada plan** para claves, solicitudes al día, direcciones de webhook y conexiones de asistentes, que
  figuran en la [descripción general](./index.md#limits-on-each-plan).
