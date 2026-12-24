---
id: webhooks
title: "Empora Webhook：事件与签名"
sidebar_label: "Webhook"
description: "许可证、网站、套餐或商店连接发生变化时，Empora 会向您的服务器发送一条签名消息。这里有全部事件、投递示例，以及 Node 和 PHP 的验证代码。"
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

# Webhook

**Webhook 是您服务器上的一个地址，您的账户发生变化时，Empora 会向它发送一条带签名的消息**。许可证续订、网站停用、付款未成功、商店停止同步：您自己的系统无需询问就能得知。每次投递都附带与 [API](./api.md) 返回内容相同的许可证、网站、套餐或连接，绝不会包含许可证密钥、商店凭据或任何关于您顾客的信息。

您可以在账户的**设置** → [**其他应用**](https://empora.aoneahsan.com/dashboard/settings?tab=apps) → **Webhook** 中配置地址。

## 添加地址 {#adding-an-address}

1. 选择**添加地址**。
2. 输入您服务器上的 `https` 地址，例如 `https://hooks.yourstore.com/empora`。
3. 如有需要，可以添加备注，例如“许可证变更的 Slack 提醒”。
4. 选择它要接收的事件，至少选一个。
5. 选择**添加地址**。添加地址会生成签名密钥，所以如果您上次登录已超过 10 分钟，Empora 会请您确认是本人；如果开启了[双重验证](./two-factor.md)，还会要求输入验证码。

Empora 会显示以 `whsec_` 开头的签名密钥，并立即发送一次测试。请把密钥复制到您的服务器上：您这边要靠它证明投递来自 Empora。登录后 10 分钟内，您可以通过**签名密钥**再次查看；超过这个时间，Empora 会先请您确认。

## Empora 拒绝的地址 {#addresses-empora-refuses}

Empora 会在您添加地址时检查它，并在每次发送前再次检查。以下八类地址会被拒绝：

| 拒绝的地址 | 原因 |
|---|---|
| 任何非 `https` 地址 | 每次投递都有签名，而签名只有在 https 下才有意义 |
| 地址中带有用户名或密码 | 签名已经能证明发送方，所以地址中不需要这些 |
| 443 或 8443 以外的端口 | Empora 不会向其他端口发送 |
| 本机地址（`localhost`、`127.0.0.1`、`::1`） | 它指向地址所在的机器本身，而不是互联网上的服务器 |
| 私有、链路本地、共享或组播地址 | 例如 `10.0.0.5`、`192.168.1.20`、`169.254.169.254` 或 `100.64.0.1`。互联网上的任何人都无法访问它们 |
| 只在内部网络中有效的名称 | 以 `.local`、`.internal`、`.lan`、`.home` 或 `.corp` 结尾的名称 |
| Empora 自己的地址 | `aoneahsan.com` 上的任何地址。请改为指向您自己的服务器 |
| 指向以上任何一类地址的名称 | Empora 会解析这个名称，只要解析结果中有任何一个属于以上地址，就会拒绝 |

最后一项检查在发送时也会运行，而且 Empora 连接的正是它检查过的那个地址，所以无法在检查和发送之间把名称改为指向私有地址。`2130706433` 或 `0x7f.1` 这类数字形式会按它们实际代表的地址处理。

每次拒绝都会说明违反了哪条规则。使用您 WooCommerce 商店自己域名上的地址没有问题，只要它是公开的并使用 https。

## 事件 {#events}

| 事件 | 发送时机 | `data` 内容 |
|---|---|---|
| `licence.created` | 您的账户新增了一个许可证 | [许可证](#licence-events) |
| `licence.renewed` | 某个许可证的到期日期已延后 | [许可证](#licence-events) |
| `licence.expired` | 某个许可证已到期 | [许可证](#licence-events) |
| `licence.suspended` | 某个许可证已暂停 | [许可证](#licence-events) |
| `licence.revoked` | 某个许可证已撤销 | [许可证](#licence-events) |
| `activation.activated` | 某个许可证上激活了一个网站 | [网站](#site-events) |
| `activation.deactivated` | 一个网站已停用 | [网站](#site-events) |
| `subscription.started` | 付费套餐已开始 | [套餐](#plan-events) |
| `subscription.plan_changed` | 您的套餐已变更 | [套餐](#plan-events) |
| `subscription.renewed` | 您的套餐已续订 | [套餐](#plan-events) |
| `subscription.past_due` | 一笔付款未成功 | [套餐](#plan-events) |
| `subscription.canceled` | 您的套餐已取消 | [套餐](#plan-events) |
| `connection.connected` | 一家商店已连接 | [连接](#connection-events) |
| `connection.renamed` | 一个连接已重命名 | [连接](#connection-events) |
| `connection.sync_failed` | 某家商店连续三次同步失败 | [连接](#connection-events) |
| `connection.disconnected` | 一家商店已断开连接 | [连接](#connection-events) |
| `webhook.test` | 仅在您点击**发送测试**、添加地址或重新开启地址时发送 | [测试](#test-event) |

事件由变更本身触发，无论变更是通过哪种方式发生的：您的控制面板、插件、一笔付款、一个密钥、一个助手，还是 Empora 团队。因此一次变更只会产生一个事件，并向每个接收它的地址各发送一次。`subscription.canceled` 及其 `status` 值都拼写为 `canceled`，只有一个 l，与实际收到的完全一致；请在代码中使用同样的拼写。

## 投递的格式 {#what-a-delivery-looks-like}

每次投递都是一个 `POST` 请求，带有 JSON 正文和以下请求头：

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

| 部分 | 内容 |
|---|---|
| `webhook-id` | 每个事件一个 id。每次重试和**重新发送**时都保持不变，方便您这边忽略重复的投递 |
| `webhook-timestamp` | 本次尝试的签名时间，即自 1970 年（UTC）起的秒数 |
| `webhook-signature` | `v1,` 加上 base64 编码的 HMAC-SHA256。替换密钥后的 24 小时内，会有两个条目，以空格分隔 |
| `type` | 事件名称 |
| `timestamp` | 事件发生的时间（UTC） |
| `data` | 许可证、网站、套餐或连接，字段与 API 返回的相同 |

这遵循 [Standard Webhooks](https://www.standardwebhooks.com) 规范，因此任何为它编写的库都可以直接验证 Empora 的投递。

## 投递示例 {#sample-deliveries}

每个示例都只有正文，其中的值仅为示例。

### 许可证事件 {#licence-events}

`licence.created`、`licence.renewed`、`licence.expired`、`licence.suspended` 和 `licence.revoked` 都附带许可证。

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

### 网站事件 {#site-events}

`activation.activated` 和 `activation.deactivated` 附带网站。`licence_id` 表示它位于哪个许可证上。

```json title="activation.activated"
{"type":"activation.activated","timestamp":"2026-11-21T11:20:15Z","data":{"id":9032,"licence_id":4183,"site_url":"https://wholesale.example.com","site_name":"Harbour Tea Wholesale","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":true,"activated_at":"2026-11-21T11:20:15+00:00","last_validated_at":"2026-11-21T11:20:15+00:00"}}
```

```json title="activation.deactivated"
{"type":"activation.deactivated","timestamp":"2026-11-21T11:45:02Z","data":{"id":9031,"licence_id":4182,"site_url":"https://shop.example.com","site_name":"Harbour Tea Co.","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":false,"activated_at":"2026-02-03T11:20:15+00:00","last_validated_at":"2026-11-21T06:00:02+00:00"}}
```

### 套餐事件 {#plan-events}

`subscription.started`、`subscription.plan_changed`、`subscription.renewed`、`subscription.past_due` 和 `subscription.canceled` 附带套餐。绝不包含银行卡信息。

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

### 连接事件 {#connection-events}

`connection.connected`、`connection.renamed`、`connection.sync_failed` 和 `connection.disconnected` 附带商店连接。`totals` 只包含数字。`connection.disconnected` 附带的是连接断开前一刻的状态。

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

`connection.sync_failed` 在连续第三次失败时发送，而不是每次失败都发；在某次同步成功、之后又连续失败三次之前，不会再次发送。

### 测试事件 {#test-event}

`webhook.test` 绝不会因账户上的变更而发送。`address` 是它所发往地址的引用标识。

```json title="webhook.test"
{"type":"webhook.test","timestamp":"2026-11-21T09:20:00Z","data":{"address":"wh_3fk8q2mzv7tx9pd4hc6n","message":"A test from Empora. If your server checked the signature and answered 2xx, this address works."}}
```

## 核验签名 {#checking-the-signature}

在处理每次投递之前，都要先核验它。签名是对三部分内容计算的 HMAC-SHA256，三部分用英文句点连接：`webhook-id`、`webhook-timestamp`，以及**与收到时完全一致的**正文。密钥是您签名密钥中 `whsec_` 之后的部分，经 base64 解码后使用。

正确的核验要遵守三条规则：

- **使用原始正文**。先解析 JSON 再重新编码会改变字节，签名就对不上了。
- **用恒定时间比较**，并且只要与任意一个 `v1` 条目匹配就接受：替换密钥后，会收到两个条目。
- **拒绝过旧的时间戳**。通常允许与您的时钟前后相差五分钟。Empora 在每次发送时才为该次尝试签名，因此重试会带有新的时间戳。

### Node {#node}

不需要任何依赖包，Node 自带的 `crypto` 就能完成。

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

下面是一个使用它的小型服务器，用的是 Node 自带的 `http`，因此在核验之前正文绝不会被解析：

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

如果使用 Express，请在这个路由上用 `express.raw({ type: 'application/json' })` 读取正文，这样核验时 `req.body` 仍是原始字节。

### PHP {#php}

纯 PHP 8.1，无需安装任何东西：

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

在独立的 PHP 端点上，用 `file_get_contents('php://input')` 读取正文，并从 `$_SERVER['HTTP_WEBHOOK_ID']`、`$_SERVER['HTTP_WEBHOOK_TIMESTAMP']` 和 `$_SERVER['HTTP_WEBHOOK_SIGNATURE']` 读取请求头。

### 在您的 WordPress 网站上 {#on-wordpress}

如果接收方是您的 WooCommerce 网站，可以用一个小插件或主题的 `functions.php` 为它注册一个 REST 路由。`WP_REST_Request::get_body()` 返回原始正文，正是核验所需要的。请把密钥保存在 `wp-config.php` 中，而不是数据库里。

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

这样，要在 Empora 中添加的地址就是 `https://yourstore.com/wp-json/empora-hooks/v1/receive`。签名被拒绝时，WordPress 会返回 `401`，Empora 会将其计为失败并重试。

### 用这次投递测试您的核验代码 {#test-vector}

在把真实地址指向您的代码之前，先用这次投递测试它。下面的密钥是为本页制作的示例，不为其他任何内容签名。

| 输入 | 值 |
|---|---|
| 密钥 | `whsec_ZW1wb3JhLWRvY3MtZXhhbXBsZS1ub3QtYS1zZWNyZXQ=` |
| `webhook-id` | `msg_2Kp7vQ9xLm4TzR8wNc3bYh` |
| `webhook-timestamp` | `1795252443` |
| 正文 | [投递的格式](#what-a-delivery-looks-like)中的 `licence.renewed` 正文，必须完全一致，末尾不带换行符 |
| 预期的 `webhook-signature` | `v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=` |

把时间窗口放宽到允许 2026 年的时间戳通过后，您的核验代码应该接受它；正文只要改动一个字符，就应该拒绝。这个值由 Empora 自己的签名代码生成，本页的两段核验代码都能通过。

## 响应投递 {#answering-a-delivery}

请在 10 秒内返回任意 `2xx` 响应。耗时的工作放到之后通过队列处理，因为 Empora 不会等待更久。

- `3xx` 会计为失败。Empora 从不跟随重定向，所以请提供最终地址。
- Empora 只为投递记录保存状态码和响应的前 4 KB，绝不保存响应头。
- `410 Gone` 会立即关闭该地址。当地址永久停用时请返回它。

## 重试与关闭 {#retries}

投递失败后，会在 5 秒、5 分钟、30 分钟、2 小时和 5 小时后重试，之后再在 10 小时后重试两次：总共尝试八次。每次重试都带有相同的 `webhook-id`。

某个地址连续失败 5 天后，Empora 会关闭它，并发邮件告知您它最后一次的响应。此后不会再向它发送任何内容。地址恢复响应后，请选择**开启**：Empora 会先发送一次测试，只有测试收到 `2xx` 响应，地址才会重新开启。

## 暂停、测试、重新发送 {#pause-test-send-again}

- **暂停**会停止向某个地址投递，但不会移除它。暂停期间触发的事件会在它的投递记录中等候，等您重新开启后按从旧到新的顺序发出（Empora 会先发送一次测试）。超出 30 天记录期的事件不会保留。因多次失败而被 Empora **关闭**的地址不会积攒事件：这些事件会被列为已跳过，用**重新发送**可以发送其中任意一个。
- **发送测试**会向该地址发送一个 `webhook.test` 事件，无论地址处于什么状态。响应会显示在**投递记录**中。
- **投递记录**列出最近 30 天发往某个地址的内容：事件、时间、响应、尝试次数和下次尝试时间。**重新发送**会用相同的 `webhook-id` 再次发送某个事件，并重新开始一轮尝试。
- **移除**会删除该地址。之后不会再向它发送任何内容。

更改地址的 URL 或事件不会改变它的签名密钥。

## 替换签名密钥 {#replacing-the-secret}

**替换密钥**会生成一个新的密钥。接下来 24 小时内，每次投递都会带有两个签名，每个密钥各一个，让您可以在服务器上更换密钥而不错过任何投递。24 小时后，只有新密钥签名。替换密钥需要的确认与显示密钥相同。

## 最多可以有多少个地址 {#how-many-addresses}

Free 套餐允许 3 个 Webhook 地址，Starter、Professional 和 Business 套餐允许 20 个，Enterprise 套餐允许 40 个。已暂停和已关闭的地址也计入数量；移除一个就会空出一个名额。
