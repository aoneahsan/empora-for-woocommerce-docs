---
id: index
title: Empora para desarrolladores
sidebar_label: Descripción general
description: Acceda a sus propias licencias, activaciones de sitios, plan y conexiones de tiendas de Empora desde un script, Claude o ChatGPT, o un servidor suyo, con el inicio de sesión en dos pasos para proteger la cuenta.
slug: /developers
sidebar_position: 1
keywords:
  - empora api
  - empora mcp server
  - empora webhooks
  - woocommerce licence api
  - empora access key
last_update:
  date: 2026-11-21
---

# Empora para desarrolladores

**Las herramientas que usted conecte pueden acceder a su cuenta de Empora:** un script o una hoja de cálculo con una clave
de acceso, un asistente como Claude o ChatGPT, o un servidor suyo que se entera de cada cambio mediante un webhook. Las
tres se configuran desde su cuenta, en **Ajustes, [Otras aplicaciones](https://empora.aoneahsan.com/dashboard/settings?tab=apps)**,
y están en todos los planes, Free incluido.

Cada una accede solo a las partes que usted marque, y solo a su propia cuenta. Ninguna accede a su tienda en sí: sus
compradores, pedidos y productos permanecen en su propia base de datos de WordPress, y nada de esto lo cambia.

## Tres formas de acceder {#three-ways-in}

| Lo que quiere | Qué usar | Página |
|---|---|---|
| Un script, una hoja de cálculo o un informe que lea sus licencias y conexiones de tiendas | Una clave de acceso y la API | [Claves de acceso](./access-keys.md), [La API](./api.md) |
| Que Claude, ChatGPT, Claude Code o Cursor se encarguen de sus licencias y conexiones por usted | La dirección de Empora para asistentes | [Asistentes](./assistants.md) |
| Que sus propios sistemas se enteren cuando cambia una licencia, un sitio, el plan o una conexión | Una dirección de webhook | [Webhooks](./webhooks.md) |

Las tres actúan en su nombre. Una clave o un asistente nunca puede hacer más de lo que usted podría hacer en la cuenta,
y por lo general hace menos, porque solo obtiene lo que usted marque.

## A qué puede acceder una aplicación externa {#what-an-outside-app-can-reach}

A cuatro partes de su cuenta, y cada una se lee completa. Se permiten dos cambios pequeños, y una eliminación que
siempre espera su confirmación.

| Parte | Leer | Cambiar |
|---|---|---|
| **Licencias** | Plan, estado, fecha de vencimiento y cuántos sitios permite cada licencia | Nada |
| **Sitios** | Dónde está activada cada licencia, con las versiones de WordPress, WooCommerce y Empora | Desactivar un sitio, lo que libera su lugar en la licencia |
| **Plan y facturación** | Su plan, su estado y la próxima fecha de renovación | Nada |
| **Conexiones de tiendas** | Las tiendas conectadas a su panel: nombre, dirección, última sincronización y los totales que se muestran | Cambiar el nombre de una conexión. Pedir desconectar una |

Desconectar una tienda siempre espera su confirmación en Empora, en un plazo de 10 minutos, sea cual sea la aplicación
que lo pida. La aplicación solo recibe un enlace para enviarle. [Cómo funciona esa espera](./api.md#removals-wait-for-you).

### A qué nunca accede {#what-it-never-reaches}

Marque lo que marque, esto nunca sale del servidor de Empora a través de una clave, un asistente o un webhook:

- sus claves de licencia, las que pega en el plugin;
- las claves de WooCommerce que Empora guarda para una conexión de tienda;
- sus compradores, pedidos y direcciones, que permanecen en su propia tienda;
- los datos de tarjetas, que guarda Polar, y su inicio de sesión con Google;
- la cuenta de cualquier otra persona.

El servidor envía un campo solo cuando figura en una lista fija para esa parte. Una columna nueva que se agregue después
a una tabla no le llega a nadie hasta que alguien la incluya a propósito en esa lista.

## Las direcciones {#the-addresses}

| Qué | Dirección |
|---|---|
| La API | `https://empora-api.aoneahsan.com/api/v1` |
| Su descripción OpenAPI | [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json), también en [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md) |
| La dirección para asistentes (MCP) | `https://empora-api.aoneahsan.com/mcp` |
| Dónde se configura todo | [Ajustes, Otras aplicaciones](https://empora.aoneahsan.com/dashboard/settings?tab=apps) y [Ajustes, Seguridad](https://empora.aoneahsan.com/dashboard/settings?tab=security) |

El archivo OpenAPI se genera a partir de la misma lista con la que el servidor registra sus rutas, así que los dos no
pueden contradecirse. No necesita clave.

## Límites de cada plan {#limits-on-each-plan}

| Plan | Claves de acceso | Solicitudes al día | Direcciones de webhook | Conexiones de asistentes |
|---|---|---|---|---|
| Free | 5 | 5,000 | 3 | 3 |
| Starter | 25 | 50,000 | 20 | 10 |
| Professional | 25 | 50,000 | 20 | 10 |
| Business | 25 | 50,000 | 20 | 10 |
| Enterprise | 50 | 100,000 | 40 | 25 |

Las solicitudes cuentan cada llamada de una clave o de un asistente, y se reinician a la medianoche UTC. Una llamada que
supera el límite recibe una respuesta `429` con la hora en que se vuelve a abrir; no se cobra nada. **Uso frente a su
plan**, en la parte superior de Otras aplicaciones, muestra las cifras de su propia cuenta, y esas son las que Empora
aplica.

## Las claves y los secretos permanecen ocultos hasta que confirme que es usted {#keys-and-secrets-stay-hidden}

Empora crea o muestra una clave de acceso o un secreto de firma de webhook solo cuando su inicio de sesión con Google
tiene 10 minutos o menos. Con el [inicio de sesión en dos pasos](./two-factor.md) activado, también necesita un código
de su teléfono escrito durante ese mismo inicio de sesión; un navegador recordado no cuenta como código. Si falta
cualquiera de los dos, Empora le pide que confirme antes de continuar.

## Esta no es la API REST del plugin {#not-the-plugin-api}

Todo lo de esta sección se comunica con su **cuenta de Empora** en `empora-api.aoneahsan.com`. El plugin de WordPress de
su tienda tiene sus propias rutas internas en `/wp-json/aiowc/v1`, que sirven a sus pantallas de administración y no
están pensadas para uso externo. Se describen en [API REST](../reference/rest-api.md).

## En esta sección {#in-this-section}

- [Claves de acceso](./access-keys.md): crear, volver a mostrar, reemplazar y quitar una clave, y dejar atrás las claves anteriores.
- [La API](./api.md): cada ruta, con ejemplos de `curl` y las respuestas que devuelven.
- [Asistentes](./assistants.md): conectar Claude, ChatGPT, Claude Code o Cursor, y lo que puede hacer cada uno.
- [Webhooks](./webhooks.md): cada evento, ejemplos de envíos y cómo comprobar una firma en Node o PHP.
- [Inicio de sesión en dos pasos](./two-factor.md): cómo configurarlo, los códigos de recuperación, un navegador recordado y un teléfono perdido.
- [Registro de cambios para desarrolladores](./changelog.md): qué cambió aquí y cuándo.
