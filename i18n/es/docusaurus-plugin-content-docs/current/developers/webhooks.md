---
id: webhooks
title: "Webhooks de Empora: eventos y firmas"
sidebar_label: "Webhooks"
description: "Empora envía un mensaje firmado a su servidor cuando cambia una licencia, un sitio, un plan o una conexión de tienda. Todos los eventos, entregas de ejemplo y comprobaciones en Node y PHP."
sidebar_position: 5
keywords:
  - empora webhooks
  - woocommerce licence webhook
  - standard webhooks php
  - verify webhook signature node
  - whsec signing secret
last_update:
  date: 2026-11-21
---

# Webhooks

**Un webhook es una dirección en un servidor suyo a la que Empora envía un mensaje firmado cuando algo cambia en su
cuenta.** Una licencia se renueva, un sitio se desactiva, un pago no se completa, una tienda deja de sincronizarse: sus
propios sistemas se enteran sin tener que preguntar. Cada envío lleva la licencia, el sitio, el plan o la conexión tal
como los devuelve la [API](./api.md), y nunca una clave de licencia, una credencial de tienda ni nada sobre sus compradores.

Las direcciones se configuran en su cuenta, en **Ajustes, [Otras aplicaciones](https://empora.aoneahsan.com/dashboard/settings?tab=apps), Webhooks**.

## Agregar una dirección {#adding-an-address}

1. Elija **Agregar una dirección**.
2. Escriba una dirección `https` en un servidor suyo, como `https://hooks.yourstore.com/empora`.
3. Agregue una nota si le sirve, como *Alerta de Slack por cambios de licencia*.
4. Elija los eventos que debe recibir. Al menos uno.
5. Elija **Agregar la dirección**. Agregar una dirección crea un secreto de firma, así que Empora le pide que confirme
   que es usted si su último inicio de sesión tiene más de 10 minutos y, con la [verificación en dos pasos](./two-factor.md)
   activada, también le pide un código.

Empora muestra el secreto de firma, que empieza con `whsec_`, y envía una prueba de inmediato. Copie el secreto en su
servidor: es la forma en que su lado comprueba que un envío vino de Empora. Dentro de los 10 minutos posteriores a
iniciar sesión puede volver a verlo con **Secreto de firma**; después de ese plazo, Empora le pide primero que confirme.

## Direcciones que Empora rechaza {#addresses-empora-refuses}

Empora comprueba la dirección cuando usted la agrega y otra vez antes de cada envío. Rechaza ocho tipos:

| Se rechaza | Por qué |
|---|---|
| Cualquier cosa que no sea `https` | Cada envío va firmado, y una firma solo vale algo sobre https |
| Un nombre de usuario o una contraseña en la dirección | La firma ya demuestra quién envía, así que la dirección no necesita ninguno de los dos |
| Un puerto distinto de 443 u 8443 | Empora no envía a otros puertos |
| La propia máquina (`localhost`, `127.0.0.1`, `::1`) | Es la máquina en la que se ejecuta la dirección, no un servidor de internet |
| Una dirección privada, de enlace local, compartida o de multidifusión | Como `10.0.0.5`, `192.168.1.20`, `169.254.169.254` o `100.64.0.1`. Nadie en internet puede alcanzarlas |
| Un nombre que solo funciona dentro de una red | Nombres que terminan en `.local`, `.internal`, `.lan`, `.home` o `.corp` |
| Una de las direcciones propias de Empora | Cualquier cosa en `aoneahsan.com`. Apúntela a un servidor suyo |
| Un nombre que apunta a cualquiera de las anteriores | Empora resuelve el nombre y lo rechaza cuando alguna respuesta es una de esas direcciones |

La última comprobación también se hace en el momento del envío, y Empora se conecta exactamente a la dirección que
comprobó, así que un nombre no puede redirigirse a un lugar privado entre la comprobación y el envío. Las formas
numéricas como `2130706433` o `0x7f.1` se leen como la dirección que son.

Cada rechazo indica qué regla se incumplió. Una dirección en el propio dominio de su tienda WooCommerce sirve, siempre
que sea pública y use https.

## Eventos {#events}

| Evento | Se envía cuando | `data` contiene |
|---|---|---|
| `licence.created` | Se agregó una licencia a su cuenta | [La licencia](#licence-events) |
| `licence.renewed` | La fecha de vencimiento de una licencia se pasó para más adelante | [La licencia](#licence-events) |
| `licence.expired` | Una licencia llegó a su fecha de vencimiento | [La licencia](#licence-events) |
| `licence.suspended` | Se suspendió una licencia | [La licencia](#licence-events) |
| `licence.revoked` | Se revocó una licencia | [La licencia](#licence-events) |
| `activation.activated` | Se activó un sitio en una licencia | [El sitio](#site-events) |
| `activation.deactivated` | Se desactivó un sitio | [El sitio](#site-events) |
| `subscription.started` | Comenzó un plan de pago | [El plan](#plan-events) |
| `subscription.plan_changed` | Su plan cambió | [El plan](#plan-events) |
| `subscription.renewed` | Su plan se renovó | [El plan](#plan-events) |
| `subscription.past_due` | Un pago no se completó | [El plan](#plan-events) |
| `subscription.canceled` | Su plan se canceló | [El plan](#plan-events) |
| `connection.connected` | Se conectó una tienda | [La conexión](#connection-events) |
| `connection.renamed` | Se cambió el nombre de una conexión | [La conexión](#connection-events) |
| `connection.sync_failed` | Una tienda no se sincronizó tres veces seguidas | [La conexión](#connection-events) |
| `connection.disconnected` | Se desconectó una tienda | [La conexión](#connection-events) |
| `webhook.test` | Se envía solo cuando usted presiona **Enviar una prueba**, agrega una dirección o vuelve a activar una | [Una prueba](#test-event) |

Un evento lo genera el propio cambio, sea cual sea la vía por la que ocurrió: su panel, el plugin, un pago, una clave,
un asistente o el equipo de Empora. Así, un cambio envía un evento, una sola vez, a cada dirección suscrita a ese evento. `subscription.canceled` y su valor de `status` se escriben
`canceled`, con una sola l, exactamente como llegan; use esa misma grafía en su código.

## Cómo es un envío {#what-a-delivery-looks-like}

Cada envío es un `POST` con un cuerpo JSON y estos encabezados:

```text
POST /empora HTTP/1.1
Host: hooks.yourstore.com
Content-Type: application/json
User-Agent: Empora-Webhooks/1.0
webhook-id: msg_2Kp7vQ9xLm4TzR8wNc3bYh
webhook-timestamp: 1795252443
webhook-signature: v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=

{"type":"licence.renewed","timestamp":"2026-11-21T09:14:03Z","data":{"id":4182,"plan":"professional","status":"active","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-21T09:12:40+00:00"}}
```

| Parte | Contiene |
|---|---|
| `webhook-id` | Un id por evento. Es el mismo en cada reintento y con **Volver a enviar**, así que su lado puede ignorar una repetición |
| `webhook-timestamp` | Cuándo se firmó este intento, en segundos desde 1970 (UTC) |
| `webhook-signature` | `v1,` y un HMAC-SHA256 en base64. Durante las 24 horas posteriores a reemplazar el secreto, dos entradas separadas por un espacio |
| `type` | El nombre del evento |
| `timestamp` | Cuándo ocurrió el evento, en UTC |
| `data` | La licencia, el sitio, el plan o la conexión, con los mismos campos que devuelve la API |

Sigue [Standard Webhooks](https://www.standardwebhooks.com), así que cualquier biblioteca escrita para ese estándar
verifica un envío de Empora tal como llega.

## Ejemplos de envíos {#sample-deliveries}

Cada ejemplo muestra solo el cuerpo. Los valores son de ejemplo.

### Eventos de licencia {#licence-events}

`licence.created`, `licence.renewed`, `licence.expired`, `licence.suspended` y `licence.revoked` llevan la licencia.

```json title="licence.created"
{"type":"licence.created","timestamp":"2026-11-21T09:12:40Z","data":{"id":4183,"plan":"business","status":"active","expires_at":"2027-11-21T09:12:40+00:00","max_sites":3,"active_sites":0,"created_at":"2026-11-21T09:12:40+00:00"}}
```

```json title="licence.renewed"
{"type":"licence.renewed","timestamp":"2026-11-21T09:14:03Z","data":{"id":4182,"plan":"professional","status":"active","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-21T09:12:40+00:00"}}
```

```json title="licence.expired"
{"type":"licence.expired","timestamp":"2026-11-21T00:00:05Z","data":{"id":3977,"plan":"starter","status":"expired","expires_at":"2026-11-21T00:00:00+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-20T14:02:51+00:00"}}
```

```json title="licence.suspended"
{"type":"licence.suspended","timestamp":"2026-11-21T10:30:00Z","data":{"id":4182,"plan":"professional","status":"suspended","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-21T09:12:40+00:00"}}
```

```json title="licence.revoked"
{"type":"licence.revoked","timestamp":"2026-11-21T10:31:12Z","data":{"id":4182,"plan":"professional","status":"revoked","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":0,"created_at":"2025-11-21T09:12:40+00:00"}}
```

### Eventos de sitio {#site-events}

`activation.activated` y `activation.deactivated` llevan el sitio. `licence_id` indica en qué licencia está.

```json title="activation.activated"
{"type":"activation.activated","timestamp":"2026-11-21T11:20:15Z","data":{"id":9032,"licence_id":4183,"site_url":"https://wholesale.example.com","site_name":"Harbour Tea Wholesale","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":true,"activated_at":"2026-11-21T11:20:15+00:00","last_validated_at":"2026-11-21T11:20:15+00:00"}}
```

```json title="activation.deactivated"
{"type":"activation.deactivated","timestamp":"2026-11-21T11:45:02Z","data":{"id":9031,"licence_id":4182,"site_url":"https://shop.example.com","site_name":"Harbour Tea Co.","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":false,"activated_at":"2026-02-03T11:20:15+00:00","last_validated_at":"2026-11-21T06:00:02+00:00"}}
```

### Eventos del plan {#plan-events}

`subscription.started`, `subscription.plan_changed`, `subscription.renewed`, `subscription.past_due` y
`subscription.canceled` llevan el plan. Nunca datos de tarjetas.

```json title="subscription.started"
{"type":"subscription.started","timestamp":"2026-11-21T09:10:00Z","data":{"plan":"starter","status":"active","current_period_end":"2026-12-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.plan_changed"
{"type":"subscription.plan_changed","timestamp":"2026-11-21T12:00:41Z","data":{"plan":"professional","status":"active","current_period_end":"2026-12-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.renewed"
{"type":"subscription.renewed","timestamp":"2026-12-21T09:10:07Z","data":{"plan":"professional","status":"active","current_period_end":"2027-01-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.past_due"
{"type":"subscription.past_due","timestamp":"2027-01-21T09:11:30Z","data":{"plan":"professional","status":"past_due","current_period_end":"2027-01-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.canceled"
{"type":"subscription.canceled","timestamp":"2027-01-24T09:11:30Z","data":{"plan":"professional","status":"canceled","current_period_end":"2027-01-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

### Eventos de conexión {#connection-events}

`connection.connected`, `connection.renamed`, `connection.sync_failed` y `connection.disconnected` llevan la conexión
de tienda. `totals` solo contiene números. `connection.disconnected` lleva la conexión tal como estaba justo antes de
desaparecer.

```json title="connection.connected"
{"type":"connection.connected","timestamp":"2026-11-21T13:02:19Z","data":{"id":312,"name":"Harbour Tea Wholesale","url":"https://wholesale.example.com","status":"connected","last_sync_at":null,"last_sync_status":null,"totals":null,"created_at":"2026-11-21T13:02:19+00:00"}}
```

```json title="connection.renamed"
{"type":"connection.renamed","timestamp":"2026-11-21T13:10:44Z","data":{"id":311,"name":"Harbour Tea, retail","url":"https://shop.example.com","status":"connected","last_sync_at":"2026-11-21T08:00:11+00:00","last_sync_status":"ok","totals":{"orders":12,"revenue":340.5},"created_at":"2026-03-14T16:41:09+00:00"}}
```

```json title="connection.sync_failed"
{"type":"connection.sync_failed","timestamp":"2026-11-21T14:00:09Z","data":{"id":311,"name":"Harbour Tea, retail","url":"https://shop.example.com","status":"error","last_sync_at":"2026-11-21T14:00:09+00:00","last_sync_status":"error","totals":{"orders":12,"revenue":340.5},"created_at":"2026-03-14T16:41:09+00:00"}}
```

```json title="connection.disconnected"
{"type":"connection.disconnected","timestamp":"2026-11-21T14:20:55Z","data":{"id":311,"name":"Harbour Tea, retail","url":"https://shop.example.com","status":"error","last_sync_at":"2026-11-21T14:00:09+00:00","last_sync_status":"error","totals":{"orders":12,"revenue":340.5},"created_at":"2026-03-14T16:41:09+00:00"}}
```

`connection.sync_failed` se envía con el tercer fallo seguido, no con cada uno, y no vuelve a enviarse hasta que una
sincronización funcione y fallen otras tres.

### El evento de prueba {#test-event}

`webhook.test` nunca se envía por un cambio en su cuenta. `address` es la referencia de la dirección a la que se envió.

```json title="webhook.test"
{"type":"webhook.test","timestamp":"2026-11-21T09:20:00Z","data":{"address":"wh_3fk8q2mzv7tx9pd4hc6n","message":"A test from Empora. If your server checked the signature and answered 2xx, this address works."}}
```

## Cómo comprobar la firma {#checking-the-signature}

Compruebe cada envío antes de hacer algo con él. La firma es un HMAC-SHA256 de tres elementos unidos por puntos: el
`webhook-id`, el `webhook-timestamp` y el cuerpo **exactamente como llegó**. La clave es la parte de su secreto que va
después de `whsec_`, decodificada desde base64.

Tres reglas hacen que una comprobación sea correcta:

- **Use el cuerpo sin procesar.** Analizar el JSON y volver a codificarlo cambia los bytes, y la firma deja de coincidir.
- **Compare en tiempo constante,** y acepte una coincidencia con cualquier entrada `v1`: después de reemplazar el secreto, llegan dos.
- **Rechace una marca de tiempo antigua.** Cinco minutos antes o después de la hora de su reloj es el margen habitual.
  Empora firma cada intento al enviarlo, así que un reintento lleva una marca de tiempo nueva.

### Node {#node}

No hace falta ningún paquete. El propio `crypto` de Node hace el trabajo.

```js title="verify-empora.mjs"
import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Checks one Empora delivery. `rawBody` is the request body exactly as it arrived,
 * before any JSON parsing. Returns true only for a genuine, recent delivery.
 */
export function verifyEmporaDelivery({ rawBody, headers, secret, toleranceSeconds = 300 }) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > toleranceSeconds) return false;

  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key)
    .update(`${id}.${timestamp}.${rawBody}`)
    .digest();

  // Two signatures arrive for 24 hours after you replace the secret: accept either.
  return signatures.split(' ').some((entry) => {
    const [version, value] = entry.split(',');
    if (version !== 'v1' || !value) return false;
    const given = Buffer.from(value, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
```

Un servidor pequeño que usa esa función, con el propio `http` de Node, para que el cuerpo nunca se analice antes de la comprobación:

```js title="server.mjs"
import { createServer } from 'node:http';
import { verifyEmporaDelivery } from './verify-empora.mjs';

createServer((req, res) => {
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    const rawBody = Buffer.concat(chunks).toString('utf8');
    const ok = verifyEmporaDelivery({ rawBody, headers: req.headers, secret: process.env.EMPORA_WEBHOOK_SECRET });
    if (!ok) {
      res.writeHead(401).end();
      return;
    }
    const event = JSON.parse(rawBody);
    // Hand the event to a queue here, and answer straight away.
    res.writeHead(204).end();
  });
}).listen(8080);
```

Con Express, lea el cuerpo con `express.raw({ type: 'application/json' })` en esta ruta, para que `req.body` siga siendo
los bytes sin procesar cuando lo compruebe.

### PHP {#php}

PHP 8.1 puro, sin nada que instalar:

```php title="verify-empora.php"
<?php
/**
 * Checks one Empora delivery. $raw_body is the request body exactly as it arrived,
 * before json_decode(). Returns true only for a genuine, recent delivery.
 */
function empora_verify_delivery(string $raw_body, string $id, string $timestamp, string $signatures, string $secret, int $tolerance = 300): bool
{
    if ($id === '' || $signatures === '' || ! ctype_digit($timestamp)) {
        return false;
    }
    if (abs(time() - (int) $timestamp) > $tolerance) {
        return false;
    }

    $key = base64_decode(preg_replace('/^whsec_/', '', $secret), true);
    if ($key === false) {
        return false;
    }
    $expected = base64_encode(hash_hmac('sha256', $id . '.' . $timestamp . '.' . $raw_body, $key, true));

    // Two signatures arrive for 24 hours after you replace the secret: accept either.
    foreach (explode(' ', $signatures) as $entry) {
        [$version, $value] = array_pad(explode(',', $entry, 2), 2, '');
        if ($version === 'v1' && hash_equals($expected, $value)) {
            return true;
        }
    }

    return false;
}
```

En un endpoint PHP independiente, lea el cuerpo con `file_get_contents('php://input')` y los encabezados desde
`$_SERVER['HTTP_WEBHOOK_ID']`, `$_SERVER['HTTP_WEBHOOK_TIMESTAMP']` y `$_SERVER['HTTP_WEBHOOK_SIGNATURE']`.

### En su sitio de WordPress {#on-wordpress}

Si el receptor es su sitio WooCommerce, un plugin pequeño o el `functions.php` de su tema pueden registrar una ruta REST
para él. `WP_REST_Request::get_body()` devuelve el cuerpo sin procesar, que es lo que necesita la comprobación. Guarde el
secreto en `wp-config.php`, no en la base de datos.

```php title="empora-webhook-receiver.php"
<?php
/**
 * Plugin Name: Empora webhook receiver
 * Description: Receives signed deliveries from Empora at /wp-json/empora-hooks/v1/receive.
 */

// In wp-config.php: define( 'EMPORA_WEBHOOK_SECRET', 'whsec_…' );

require_once __DIR__ . '/verify-empora.php';

add_action( 'rest_api_init', function () {
    register_rest_route( 'empora-hooks/v1', '/receive', array(
        'methods'             => 'POST',
        'permission_callback' => function ( WP_REST_Request $request ) {
            return empora_verify_delivery(
                $request->get_body(),
                (string) $request->get_header( 'webhook-id' ),
                (string) $request->get_header( 'webhook-timestamp' ),
                (string) $request->get_header( 'webhook-signature' ),
                (string) EMPORA_WEBHOOK_SECRET
            );
        },
        'callback'            => function ( WP_REST_Request $request ) {
            $event = json_decode( $request->get_body(), true );
            // Remember $request->get_header( 'webhook-id' ) and skip one you have seen.
            // Schedule the slow work, for example with as_enqueue_async_action(), and answer at once.
            return new WP_REST_Response( null, 204 );
        },
    ) );
} );
```

La dirección que debe agregar en Empora es entonces `https://yourstore.com/wp-json/empora-hooks/v1/receive`. Ante una
firma rechazada, WordPress responde `401`, lo que Empora cuenta como un fallo y vuelve a intentar.

### Pruebe su comprobación con este envío {#test-vector}

Antes de apuntar una dirección real a su código, pruébelo con este envío. El secreto de abajo es un ejemplo creado para
esta página y no firma nada más.

| Dato | Valor |
|---|---|
| Secreto | `whsec_ZW1wb3JhLWRvY3MtZXhhbXBsZS1ub3QtYS1zZWNyZXQ=` |
| `webhook-id` | `msg_2Kp7vQ9xLm4TzR8wNc3bYh` |
| `webhook-timestamp` | `1795252443` |
| Cuerpo | el cuerpo de `licence.renewed` de [Cómo es un envío](#what-a-delivery-looks-like), exacto, sin salto de línea al final |
| `webhook-signature` esperado | `v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=` |

Su comprobación debe aceptarlo una vez que amplíe el margen de tiempo para dejar pasar una marca de tiempo de 2026, y
rechazarlo cuando cambie un carácter del cuerpo. El valor lo generó el propio código de firma de Empora, y las dos
comprobaciones de esta página lo aceptan.

## Cómo responder a un envío {#answering-a-delivery}

Responda con cualquier `2xx` en un máximo de 10 segundos. Haga el trabajo lento después, desde una cola, porque Empora
no espera más.

- Un `3xx` cuenta como fallo. Las redirecciones nunca se siguen, así que dé a Empora la dirección final.
- Empora guarda solo el estado y los primeros 4 KB de su respuesta para el registro de envíos, nunca sus encabezados.
- `410 Gone` desactiva la dirección de inmediato. Úselo cuando la dirección se retire definitivamente.

## Reintentos y desactivación {#retries}

Un envío que falla se vuelve a intentar a los 5 segundos, 5 minutos, 30 minutos, 2 horas, 5 horas y dos veces más a las
10 horas: ocho intentos en total. Cada reintento lleva el mismo `webhook-id`.

Cuando una dirección lleva 5 días seguidos fallando, Empora la desactiva y le escribe con su última respuesta. Después de
eso no se le envía nada. Elija **Activar** cuando vuelva a responder: Empora envía primero una prueba, y la dirección
sigue desactivada salvo que la prueba reciba un `2xx`.

## Pausar, probar, volver a enviar {#pause-test-send-again}

- **Pausar** detiene los envíos a una dirección sin quitarla. Los eventos que se generan mientras está en pausa esperan
  en sus envíos y salen, del más antiguo al más reciente, cuando la vuelve a activar (Empora envía primero una prueba).
  Los eventos más antiguos que el registro de 30 días no se conservan. Una dirección que Empora **desactivó** tras los
  fallos no acumula eventos: esos aparecen como omitidos, y **Volver a enviar** envía cualquiera de ellos.
- **Enviar una prueba** envía un evento `webhook.test` a la dirección, sea cual sea su estado. Su respuesta aparece en
  **Envíos**.
- **Envíos** muestra lo que se envió a una dirección en los últimos 30 días: el evento, cuándo, la respuesta, cuántos
  intentos y el siguiente intento. **Volver a enviar** envía de nuevo un evento con el mismo `webhook-id` y una nueva
  serie de intentos.
- **Quitar** elimina la dirección. No se le envía nada más.

Cambiar la URL o los eventos de una dirección conserva su secreto de firma.

## Reemplazar el secreto de firma {#replacing-the-secret}

**Reemplazar el secreto** crea uno nuevo. Durante las próximas 24 horas cada envío lleva dos firmas, una de cada secreto,
para que pueda cambiar el secreto en su servidor sin perder ningún envío. Pasadas las 24 horas, solo firma el nuevo.
Reemplazarlo requiere la misma confirmación que mostrarlo.

## Cuántas direcciones puede tener {#how-many-addresses}

Free permite 3 direcciones de webhook; Starter, Professional y Business permiten 20, y Enterprise permite 40. Las
direcciones en pausa y las desactivadas cuentan; quitar una libera su lugar.
