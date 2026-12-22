---
id: webhooks
title: "Вебхуки Empora: события и подписи"
sidebar_label: "Вебхуки"
description: "Empora отправляет на ваш сервер подписанное сообщение, когда меняется лицензия, сайт, тариф или подключение магазина. События, примеры, проверка в Node и PHP."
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

# Вебхуки

**Вебхук — это адрес на вашем сервере, на который Empora отправляет подписанное сообщение, когда в вашем аккаунте что-то
меняется.** Продлилась лицензия, деактивирован сайт, не прошёл платёж, магазин перестал синхронизироваться — ваши системы
узнают об этом, не спрашивая. Каждая доставка несёт лицензию, сайт, тариф или подключение в том виде, в каком их возвращает
[API](./api.md), и никогда — лицензионный ключ, учётные данные магазина или что-либо о ваших покупателях.

Адреса настраиваются в аккаунте, в разделе **Настройки → [Другие приложения](https://empora.aoneahsan.com/dashboard/settings?tab=apps) → Вебхуки**.

## Как добавить адрес {#adding-an-address}

1. Нажмите **Добавить адрес**.
2. Введите адрес `https` на вашем сервере, например `https://hooks.yourstore.com/empora`.
3. Если нужно, добавьте заметку, например *Оповещение в Slack об изменениях лицензий*.
4. Выберите события, о которых он будет узнавать. Хотя бы одно.
5. Нажмите **Добавить адрес**. При добавлении адреса создаётся секрет подписи, поэтому, если вы входили больше 10 минут
   назад, Empora попросит подтвердить, что это вы, а при включённом [двухфакторном входе](./two-factor.md) — ещё и код.

Empora показывает секрет подписи, который начинается с `whsec_`, и сразу отправляет тест. Скопируйте секрет на свой сервер:
по нему ваша сторона проверяет, что доставка пришла от Empora. В течение 10 минут после входа его можно снова посмотреть
кнопкой **Секрет подписи**, а позже Empora сначала попросит подтверждения.

## Какие адреса Empora не принимает {#addresses-empora-refuses}

Empora проверяет адрес при добавлении и снова перед каждой отправкой. Не принимаются адреса восьми видов:

| Что не принимается | Почему |
|---|---|
| Всё, кроме `https` | Каждая доставка подписана, а подпись имеет смысл только по https |
| Имя пользователя или пароль в адресе | Подпись и так доказывает, кто отправитель, поэтому в адресе они не нужны |
| Порт, отличный от 443 и 8443 | На другие порты Empora не отправляет |
| Сама машина (`localhost`, `127.0.0.1`, `::1`) | Такой адрес указывает на ту же машину, а не на сервер в интернете |
| Частный адрес, локальный адрес канала, адрес общей сети провайдера или многоадресный адрес | Например, `10.0.0.5`, `192.168.1.20`, `169.254.169.254` или `100.64.0.1`. Из интернета до них никто не доберётся |
| Имя, которое работает только внутри сети | Имена, оканчивающиеся на `.local`, `.internal`, `.lan`, `.home` или `.corp` |
| Один из адресов самого Empora | Всё на `aoneahsan.com`. Укажите адрес своего сервера |
| Имя, которое указывает на что-либо из перечисленного | Empora проверяет имя в DNS и отказывает, если хотя бы один из ответов — такой адрес |

Последняя проверка выполняется и в момент отправки, и Empora подключается ровно к тому адресу, который проверил, поэтому
между проверкой и отправкой имя нельзя перенаправить в частную сеть. Числовые формы вроде `2130706433` или `0x7f.1`
читаются как те адреса, которыми они на самом деле являются.

Каждый отказ называет нарушенное правило. Адрес на собственном домене вашего магазина WooCommerce подходит, если он
публичный и работает по https.

## События {#events}

| Событие | Когда отправляется | Что в `data` |
|---|---|---|
| `licence.created` | В ваш аккаунт добавлена лицензия | [Лицензия](#licence-events) |
| `licence.renewed` | Срок действия лицензии продлён | [Лицензия](#licence-events) |
| `licence.expired` | Срок действия лицензии истёк | [Лицензия](#licence-events) |
| `licence.suspended` | Лицензия приостановлена | [Лицензия](#licence-events) |
| `licence.revoked` | Лицензия отозвана | [Лицензия](#licence-events) |
| `activation.activated` | Сайт активирован в лицензии | [Сайт](#site-events) |
| `activation.deactivated` | Сайт деактивирован | [Сайт](#site-events) |
| `subscription.started` | Начался платный тариф | [Тариф](#plan-events) |
| `subscription.plan_changed` | Ваш тариф изменился | [Тариф](#plan-events) |
| `subscription.renewed` | Ваш тариф продлён | [Тариф](#plan-events) |
| `subscription.past_due` | Платёж не прошёл | [Тариф](#plan-events) |
| `subscription.canceled` | Ваш тариф отменён | [Тариф](#plan-events) |
| `connection.connected` | Магазин подключён | [Подключение](#connection-events) |
| `connection.renamed` | Подключение переименовано | [Подключение](#connection-events) |
| `connection.sync_failed` | Магазин не синхронизировался три раза подряд | [Подключение](#connection-events) |
| `connection.disconnected` | Магазин отключён | [Подключение](#connection-events) |
| `webhook.test` | Отправляется, только когда вы нажимаете **Отправить тест**, добавляете адрес или снова включаете его | [Тест](#test-event) |

Событие порождает само изменение, каким бы путём оно ни произошло: через вашу панель, плагин, платёж, ключ, ассистента
или команду Empora. Поэтому одно изменение отправляет одно событие, один раз, на каждый адрес, который его слушает. `subscription.canceled` и значение его `status`
пишутся `canceled`, с одной l, ровно так, как они приходят; используйте это же написание в своём коде.

## Как выглядит доставка {#what-a-delivery-looks-like}

Каждая доставка — это `POST` с телом в JSON и такими заголовками:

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

| Часть | Что содержит |
|---|---|
| `webhook-id` | Один id на событие. Он не меняется ни при повторных попытках, ни при **Отправить снова**, поэтому ваша сторона может пропустить повтор |
| `webhook-timestamp` | Когда была подписана эта попытка, в секундах с 1970 года (UTC) |
| `webhook-signature` | `v1,` и HMAC-SHA256 в base64. В течение 24 часов после замены секрета — две записи через пробел |
| `type` | Название события |
| `timestamp` | Когда произошло событие, в UTC |
| `data` | Лицензия, сайт, тариф или подключение с теми же полями, что возвращает API |

Формат соответствует [Standard Webhooks](https://www.standardwebhooks.com), поэтому любая библиотека, написанная для него,
проверит доставку Empora как есть.

## Примеры доставок {#sample-deliveries}

Каждый пример — только тело запроса. Значения условные.

### События лицензий {#licence-events}

`licence.created`, `licence.renewed`, `licence.expired`, `licence.suspended` и `licence.revoked` несут лицензию.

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

### События сайтов {#site-events}

`activation.activated` и `activation.deactivated` несут сайт. `licence_id` показывает, в какой он лицензии.

```json title="activation.activated"
{"type":"activation.activated","timestamp":"2026-11-21T11:20:15Z","data":{"id":9032,"licence_id":4183,"site_url":"https://wholesale.example.com","site_name":"Harbour Tea Wholesale","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":true,"activated_at":"2026-11-21T11:20:15+00:00","last_validated_at":"2026-11-21T11:20:15+00:00"}}
```

```json title="activation.deactivated"
{"type":"activation.deactivated","timestamp":"2026-11-21T11:45:02Z","data":{"id":9031,"licence_id":4182,"site_url":"https://shop.example.com","site_name":"Harbour Tea Co.","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":false,"activated_at":"2026-02-03T11:20:15+00:00","last_validated_at":"2026-11-21T06:00:02+00:00"}}
```

### События тарифа {#plan-events}

`subscription.started`, `subscription.plan_changed`, `subscription.renewed`, `subscription.past_due` и
`subscription.canceled` несут тариф. Данных карт в них не бывает никогда.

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

### События подключений {#connection-events}

`connection.connected`, `connection.renamed`, `connection.sync_failed` и `connection.disconnected` несут подключение
магазина. В `totals` — только числа. `connection.disconnected` несёт подключение в том виде, в каком оно было перед самым
отключением.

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

`connection.sync_failed` отправляется на третьей неудаче подряд, а не на каждой, и повторно — только после того, как
синхронизация хоть раз прошла, а затем ещё три подряд не прошли.

### Тестовое событие {#test-event}

`webhook.test` никогда не отправляется из-за изменения в аккаунте. `address` — идентификатор адреса, на который оно
отправлено.

```json title="webhook.test"
{"type":"webhook.test","timestamp":"2026-11-21T09:20:00Z","data":{"address":"wh_3fk8q2mzv7tx9pd4hc6n","message":"A test from Empora. If your server checked the signature and answered 2xx, this address works."}}
```

## Проверка подписи {#checking-the-signature}

Проверяйте каждую доставку, прежде чем что-то по ней делать. Подпись — это HMAC-SHA256 от трёх частей, соединённых
точками: `webhook-id`, `webhook-timestamp` и тела **ровно в том виде, в каком оно пришло**. Ключ — часть секрета после
`whsec_`, декодированная из base64.

Проверка корректна, если соблюдены три правила:

- **Используйте сырое тело.** Если разобрать JSON и закодировать его снова, байты изменятся, и подпись перестанет совпадать.
- **Сравнивайте за постоянное время** и принимайте совпадение с любой записью `v1`: после замены секрета их приходит две.
- **Отклоняйте старую метку времени.** Обычное окно — пять минут в обе стороны от ваших часов. Empora подписывает каждую
  попытку в момент отправки, поэтому повторная попытка несёт свежую метку.

### Node {#node}

Пакеты не нужны: всё делает встроенный в Node модуль `crypto`.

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

Небольшой сервер, который её использует, на встроенном в Node `http`, чтобы тело не разбиралось до проверки:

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

В Express читайте тело на этом маршруте через `express.raw({ type: 'application/json' })`, чтобы при проверке `req.body`
всё ещё оставался сырыми байтами.

### PHP {#php}

Обычный PHP 8.1, ничего устанавливать не нужно:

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

В отдельном PHP-эндпоинте читайте тело через `file_get_contents('php://input')`, а заголовки — из
`$_SERVER['HTTP_WEBHOOK_ID']`, `$_SERVER['HTTP_WEBHOOK_TIMESTAMP']` и `$_SERVER['HTTP_WEBHOOK_SIGNATURE']`.

### На вашем сайте WordPress {#on-wordpress}

Если получатель — ваш сайт WooCommerce, REST-маршрут для него может зарегистрировать небольшой плагин или `functions.php`
вашей темы. `WP_REST_Request::get_body()` возвращает сырое тело — как раз то, что нужно для проверки. Храните секрет в
`wp-config.php`, а не в базе данных.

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

Тогда в Empora нужно добавить адрес `https://yourstore.com/wp-json/empora-hooks/v1/receive`. При отклонённой подписи
WordPress отвечает `401`, а Empora считает это неудачей и пробует снова.

### Проверьте свой код на этой доставке {#test-vector}

Прежде чем направить на свой код настоящий адрес, прогоните его на этой доставке. Секрет ниже — пример, созданный для
этой страницы, и больше ничего не подписывает.

| Входные данные | Значение |
|---|---|
| Секрет | `whsec_ZW1wb3JhLWRvY3MtZXhhbXBsZS1ub3QtYS1zZWNyZXQ=` |
| `webhook-id` | `msg_2Kp7vQ9xLm4TzR8wNc3bYh` |
| `webhook-timestamp` | `1795252443` |
| Тело | тело `licence.renewed` из раздела [Как выглядит доставка](#what-a-delivery-looks-like), точь-в-точь, без перевода строки в конце |
| Ожидаемое значение `webhook-signature` | `v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=` |

Ваша проверка должна принять эту доставку, если расширить окно времени так, чтобы прошла метка 2026 года, и отклонить её,
если изменить в теле хотя бы один символ. Это значение получено собственным кодом подписи Empora, и обе проверки на этой
странице его принимают.

## Как отвечать на доставку {#answering-a-delivery}

Ответьте любым `2xx` в течение 10 секунд. Медленную работу делайте потом, из очереди: дольше Empora не ждёт.

- `3xx` считается неудачей. Перенаправления не выполняются, поэтому указывайте в Empora конечный адрес.
- Для журнала доставок Empora сохраняет только статус и первые 4 КБ вашего ответа, но никогда — его заголовки.
- `410 Gone` сразу выключает адрес. Отвечайте так, когда адрес выводится из работы навсегда.

## Повторные попытки и выключение {#retries}

Неудачная доставка повторяется через 5 секунд, 5 минут, 30 минут, 2 часа, 5 часов и дважды через 10 часов — всего восемь
попыток. Каждая повторная попытка несёт тот же `webhook-id`.

Если доставки на адрес не проходят 5 дней подряд, Empora выключает его и присылает вам письмо с его последним ответом.
После этого на него ничего не отправляется. Когда адрес снова начнёт отвечать, нажмите **Включить**: Empora сначала
отправит тест, и адрес останется выключенным, пока тест не получит `2xx`.

## Пауза, тест, повторная отправка {#pause-test-send-again}

- **Поставить на паузу** — останавливает доставки на адрес, не удаляя его. События, возникшие во время паузы, ждут в его
  доставках и уходят, начиная с самых старых, когда вы снова включаете адрес (сначала Empora отправляет тест). События
  старше 30-дневного журнала не хранятся. Адрес, который Empora **выключил** после неудач, события не копит: они
  помечаются как пропущенные, и **Отправить снова** отправит любое из них.
- **Отправить тест** — отправляет на адрес событие `webhook.test`, в каком бы состоянии он ни был. Ответ появится в
  разделе **Доставки**.
- **Доставки** — список того, что уходило на адрес за последние 30 дней: событие, время, ответ, число попыток и следующая
  попытка. **Отправить снова** повторно отправляет событие с тем же `webhook-id` и новым набором попыток.
- **Удалить** — адрес удаляется, и больше на него ничего не уходит.

Если изменить URL или события адреса, его секрет подписи сохраняется.

## Замена секрета подписи {#replacing-the-secret}

Кнопка **Заменить секрет** создаёт новый секрет. Следующие 24 часа каждая доставка несёт две подписи, по одной от каждого
секрета, чтобы вы могли сменить секрет на сервере, не пропустив ни одной доставки. Через 24 часа подписывает только новый.
Для замены нужно то же подтверждение, что и для показа.

## Сколько адресов можно добавить {#how-many-addresses}

На тарифе Free можно добавить 3 адреса вебхуков, на Starter, Professional и Business — 20, на Enterprise — 40. Адреса на
паузе и выключенные тоже учитываются; удаление адреса освобождает его место.
