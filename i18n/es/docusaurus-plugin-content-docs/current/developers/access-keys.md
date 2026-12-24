---
id: access-keys
title: "Claves de acceso de Empora y sus permisos"
sidebar_label: "Claves de acceso"
description: "Cree una clave de acceso de Empora que lea solo las partes de su cuenta que usted marque, vuelva a verla, cámbiela o elimínela, y deje atrás las claves antiguas que llegan a todo."
sidebar_position: 2
keywords:
  - empora access key
  - em_pat key
  - empora api key
  - replace older key
last_update:
  date: 2026-11-21
---

# Claves de acceso

**Una clave de acceso permite que un script suyo llame a la [API de Empora](./api.md) en su nombre, solo para las partes que usted marque.**
Empieza con `em_pat_`, funciona solo con la API en `https://empora-api.aoneahsan.com/api/v1` y no es su clave de
licencia: la clave de licencia va en el plugin de su tienda, y una clave de acceso nunca va ahí.

Las claves se administran en su cuenta, en **Ajustes, [Otras aplicaciones](https://empora.aoneahsan.com/dashboard/settings?tab=apps), Claves de acceso**.

## Crear una clave {#making-a-key}

1. Elija **Crear una clave**.
2. Póngale un nombre que diga quién la usa, como *Hoja de ventas mensual*. Verá ese nombre en la lista, en el correo
   que envía Empora y como el nombre de quien pidió una eliminación.
3. Marque a qué puede acceder. Marque solo lo que la aplicación necesita: no puede ampliar una clave después, así que
   una clave que necesita más es una clave nueva.
4. Elija cuándo vence: **30 días**, **90 días**, **365 días** o **Nunca**.
5. Elija **Crear la clave**. Si su último inicio de sesión con Google tiene más de 10 minutos, Empora primero le pide que
   confirme que es usted y, con la [verificación en dos pasos](./two-factor.md) activada, también le pide un código de su teléfono.

La clave aparece completa. Esta es la única vez que Empora la muestra sin preguntar; cópiela en la aplicación que la necesita.
Empora le escribe para avisarle que se creó una clave, con su nombre, a qué accede y cuándo vence.

Una clave es `em_pat_`, luego 40 letras y dígitos, luego `_` y una comprobación de seis caracteres. La comprobación
permite que un escáner de secretos distinga una clave real de Empora de algo que solo se le parece. Empora guarda una
huella para identificar la clave y una copia sellada para **Volver a mostrar**; la clave sin cifrar nunca se guarda en el servidor.

## A qué accede cada casilla {#what-each-tick-reaches}

| Casilla | Alcance | Qué permite |
|---|---|---|
| Licencias, Leer | `licences:read` | Leer sus licencias: plan, estado, vencimiento y cuántos sitios permite cada una |
| Sitios, Leer | `sites:read` | Leer los sitios en los que está activada cada licencia |
| Sitios, Desactivar un sitio | `sites:write` | Desactivar un sitio en una de sus licencias |
| Plan y facturación, Leer | `plan:read` | Leer su plan y su fecha de renovación |
| Conexiones de tiendas, Leer | `stores:read` | Leer sus conexiones de tiendas: nombre, dirección, última sincronización y totales |
| Conexiones de tiendas, Cambiar el nombre de una conexión | `stores:write` | Cambiar el nombre de una conexión de tienda |
| Conexiones de tiendas, Desconectar una tienda | `stores:delete` | Pedir desconectar una tienda. No pasa nada hasta que usted diga que sí en Empora |

Una parte que una clave puede cambiar también es una parte que lee, así que marcar **Desactivar un sitio** le da
también `sites:read` a la clave. **Desconectar una tienda** queda sin marcar salvo que usted la marque, e incluso
entonces la clave solo lo pide: Empora responde con un enlace para usted, y la tienda sigue conectada hasta que usted
diga que sí ahí, en un plazo de 10 minutos.

## Cuándo vence una clave {#when-a-key-expires}

**Nunca** solo está permitido para una clave que lee. Una clave que puede cambiar algo siempre vence, y Empora rechaza
**Nunca** para ella con el mensaje *“Una clave que puede cambiar cosas no puede configurarse para que nunca venza. Se fijó en 365 días.”*

Siete días antes de que una clave venza, Empora le escribe una vez, con su nombre, a qué accede y la fecha en que deja
de funcionar. En sus últimos 7 días, la lista también muestra cuántos días le quedan a la clave. Una vez vencida, cada
llamada hecha con ella recibe una respuesta `401`, y sigue en la lista marcada como **Vencida** hasta que usted la
quite. Una clave vencida no se puede recuperar, y **Reemplazar** conserva la misma fecha de vencimiento, así que, en su
lugar, cree una clave nueva.

## Volver a mostrar una clave {#showing-a-key-again}

**Volver a mostrar** pone otra vez la clave completa en la pantalla. Empora lo permite solo dentro de los 10 minutos
posteriores a un inicio de sesión con Google y, con la verificación en dos pasos activada, solo después de un código de
su teléfono en ese mismo inicio de sesión. Empora registra cada vez que se muestra una clave.

## Reemplazar una clave {#replacing-a-key}

**Reemplazar** crea una clave nueva con el mismo nombre, alcance y fecha de vencimiento. La clave anterior deja de
funcionar en cuanto se crea la nueva, así que tenga lista la aplicación para recibir la clave nueva antes de elegir
**Crear la clave nueva**.

## Quitar una clave {#removing-a-key}

**Quitar** elimina la clave de inmediato. Todo lo que todavía la use recibe una respuesta `401` desde su siguiente
llamada. Quitar una clave no cambia nada más en su cuenta.

## Comprobar qué puede hacer una clave {#checking-what-a-key-can-do}

`GET /account` responde con su nombre, su plan, los alcances que tiene la clave y el uso de hoy de los límites de su
plan. Cualquier clave puede llamar a esta ruta, sin importar lo que se le haya dado.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/account \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "name": "Amira Haddad",
    "plan": "professional",
    "scopes": ["licences:read", "sites:read", "sites:write"],
    "usage": {
      "maxAccessKeys": { "used": 2, "limit": 25 },
      "maxApiRequestsPerDay": { "used": 318, "limit": 50000 },
      "maxWebhookEndpoints": { "used": 1, "limit": 20 },
      "maxAssistantConnections": { "used": 1, "limit": 10 }
    }
  }
}
```

Un `limit` de `-1` significa que su plan no fija ningún límite para ese elemento.

## Dejar atrás las claves anteriores {#moving-from-older-keys}

Las claves creadas antes de que las claves tuvieran un alcance propio aparecen en **Claves anteriores**. Cada una tiene
el mismo acceso que su cuenta, y ninguna se puede volver a mostrar, porque Empora nunca guardó una copia que pudiera mostrar.

Con cada una puede hacer dos cosas:

- **Reemplazar** pregunta a qué debe acceder la clave nueva y cuándo vence, y luego crea una clave `em_pat_` con el
  nombre de la clave anterior. La clave anterior deja de funcionar en cuanto se crea la nueva. Reemplazar una clave
  anterior no necesita un lugar libre dentro del límite de claves de acceso de su plan, porque una clave se va cuando
  llega la otra.
- **Quitar** la elimina. Todo lo que todavía la use recibe una respuesta `401`.

Hasta que haga una de las dos cosas, una clave anterior sigue funcionando con la API y sigue accediendo a todas las
partes. Con la verificación en dos pasos activada, una clave anterior solo funciona si el inicio de sesión que la creó
también pasó el código, la misma regla que se aplica al panel. Una clave creada por un inicio de sesión en el que nunca
se escribió un código recibe una respuesta `401`.

La clave anterior que pertenece al navegador que usa ahora es el propio inicio de sesión, así que no se puede
reemplazar ni quitar desde esta lista. **Cerrar sesión en todos los demás**, en [Seguridad](./two-factor.md#recent-sign-ins),
termina todas las demás a la vez.

## Cuántas puede tener {#how-many-you-can-have}

Free permite 5 claves de acceso; Starter, Professional y Business permiten 25, y Enterprise permite 50. Las claves anteriores también cuentan; una clave vencida no. Cuando todas están en uso, Empora lo indica y no crea ninguna clave
nueva hasta que usted quite una.
La tabla completa está en [Límites de cada plan](./index.md#limits-on-each-plan).
