---
id: webhooks
title: "Empora の Webhook：イベントと署名"
sidebar_label: Webhook
description: "ライセンス、サイト、プラン、ストア接続が変わると、Empora は署名付きのメッセージをお使いのサーバーに送ります。全イベント、送信例、Node と PHP での検証方法を紹介します。"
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

**Webhook は、アカウントで何かが変わったときに Empora が署名付きのメッセージを送る、ご自身のサーバー上のアドレスです。** ライセンスが更新された、サイトが無効化された、支払いが完了しなかった、ストアの同期が止まった、といった変化を、ご自身のシステムは問い合わせなくても知ることができます。各配信には、[API](./api.md) が返すのと同じ形でライセンス、サイト、プラン、接続が含まれます。ライセンスキー、ストアの認証情報、買い物客に関する情報が含まれることはありません。

アドレスは、アカウントの **設定 → [ほかのアプリ](https://empora.aoneahsan.com/dashboard/settings?tab=apps) → Webhook** で設定します。

## アドレスを追加する {#adding-an-address}

1. **アドレスを追加** を選びます。
2. ご自身のサーバーの `https` アドレスを入力します（例：`https://hooks.yourstore.com/empora`）。
3. 必要に応じてメモを追加します（例：「ライセンス変更の Slack 通知」）。
4. 受け取るイベントを選びます。少なくとも1つ必要です。
5. **アドレスを追加** を選びます。アドレスを追加すると署名シークレットが作られるため、最後のログインから10分以上たっている場合、Empora は本人確認を求めます。[2段階認証](./two-factor.md) がオンの場合は、コードも求めます。

Empora は `whsec_` で始まる署名シークレットを表示し、すぐにテストを送信します。シークレットをご自身のサーバーにコピーしてください。受信側は、これを使って配信が Empora からのものであることを確かめます。ログインから10分以内であれば **署名シークレット** で再表示でき、それを過ぎると Empora はまず本人確認を求めます。

## Empora が受け付けないアドレス {#addresses-empora-refuses}

Empora は、アドレスを追加したときと、送信のたびにアドレスを確認します。受け付けないのは、次の8種類です。

| 受け付けないもの | 理由 |
|---|---|
| `https` 以外 | すべての配信には署名が付いており、署名に意味があるのは https の場合だけです |
| ユーザー名やパスワードを含むアドレス | 署名がすでに送信元を証明しているので、アドレスに含める必要はありません |
| 443 と 8443 以外のポート | Empora はほかのポートには送信しません |
| そのマシン自身（`localhost`、`127.0.0.1`、`::1`） | インターネット上のサーバーではなく、そのアドレスが動いているマシン自身を指します |
| プライベート、リンクローカル、共有、マルチキャストのアドレス | `10.0.0.5`、`192.168.1.20`、`169.254.169.254`、`100.64.0.1` など。インターネット上の誰からも到達できません |
| ネットワークの内部でしか使えない名前 | `.local`、`.internal`、`.lan`、`.home`、`.corp` で終わる名前 |
| Empora 自身のアドレス | `aoneahsan.com` 上のものすべて。ご自身のサーバーを指定してください |
| 上のいずれかを指す名前 | Empora は名前を解決し、結果のいずれかがこれらのアドレスであれば受け付けません |

最後のチェックは送信時にも行われ、Empora は確認したアドレスにそのまま接続します。そのため、確認から送信までの間に、名前の向き先をプライベートな場所に変えることはできません。`2130706433` や `0x7f.1` のような数値の形式は、それが表すアドレスとして解釈されます。

受け付けない場合は、どのルールに反したかが表示されます。WooCommerce ストア自身のドメインのアドレスは、公開されていて https であれば問題ありません。

## イベント {#events}

| イベント | 送信されるタイミング | `data` の内容 |
|---|---|---|
| `licence.created` | アカウントにライセンスが追加されたとき | [ライセンス](#licence-events) |
| `licence.renewed` | ライセンスの有効期限が延長されたとき | [ライセンス](#licence-events) |
| `licence.expired` | ライセンスが有効期限に達したとき | [ライセンス](#licence-events) |
| `licence.suspended` | ライセンスが一時停止されたとき | [ライセンス](#licence-events) |
| `licence.revoked` | ライセンスが取り消されたとき | [ライセンス](#licence-events) |
| `activation.activated` | ライセンスでサイトが有効化されたとき | [サイト](#site-events) |
| `activation.deactivated` | サイトが無効化されたとき | [サイト](#site-events) |
| `subscription.started` | 有料プランが始まったとき | [プラン](#plan-events) |
| `subscription.plan_changed` | プランが変更されたとき | [プラン](#plan-events) |
| `subscription.renewed` | プランが更新されたとき | [プラン](#plan-events) |
| `subscription.past_due` | 支払いが完了しなかったとき | [プラン](#plan-events) |
| `subscription.canceled` | プランがキャンセルされたとき | [プラン](#plan-events) |
| `connection.connected` | ストアが接続されたとき | [接続](#connection-events) |
| `connection.renamed` | 接続の名前が変更されたとき | [接続](#connection-events) |
| `connection.sync_failed` | ストアの同期が3回続けて失敗したとき | [接続](#connection-events) |
| `connection.disconnected` | ストアの接続が解除されたとき | [接続](#connection-events) |
| `webhook.test` | **テストを送信** を押したとき、アドレスを追加したとき、アドレスをオンに戻したときだけ | [テスト](#test-event) |

イベントは、変更がどの経路で行われたかにかかわらず、変更そのものによって発生します。ダッシュボード、プラグイン、支払い、キー、アシスタント、Empora のチームのいずれでも同じです。そのため、1つの変更につき1つのイベントが、そのイベントを受け取るすべてのアドレスに1回だけ送られます。`subscription.canceled` とその `status` の値は、実際に届くとおり、l が1つの `canceled` と綴られます。コードでもこの綴りに合わせてください。

## 配信の形式 {#what-a-delivery-looks-like}

各配信は、JSON の本文と次のヘッダーを持つ `POST` です。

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
| `webhook-id` | イベントごとに1つの ID。再試行のたびにも **再送信** でも同じままなので、受信側で重複を無視できます |
| `webhook-timestamp` | この試行に署名した時刻。1970年（UTC）からの秒数 |
| `webhook-signature` | `v1,` と base64 の HMAC-SHA256。シークレットを置き換えてから24時間は、スペースで区切られた2つのエントリー |
| `type` | イベント名 |
| `timestamp` | イベントが発生した時刻（UTC） |
| `data` | ライセンス、サイト、プラン、接続。API が返すのと同じフィールドを含みます |

これは [Standard Webhooks](https://www.standardwebhooks.com) に準拠しているため、Standard Webhooks 用に書かれたライブラリであれば、Empora の配信をそのまま検証できます。

## 配信のサンプル {#sample-deliveries}

各サンプルは本文だけです。値は例です。

### ライセンスのイベント {#licence-events}

`licence.created`、`licence.renewed`、`licence.expired`、`licence.suspended`、`licence.revoked` には、ライセンスが含まれます。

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

### サイトのイベント {#site-events}

`activation.activated` と `activation.deactivated` には、サイトが含まれます。`licence_id` は、そのサイトがどのライセンスで有効化されているかを示します。

```json title="activation.activated"
{"type":"activation.activated","timestamp":"2026-11-21T11:20:15Z","data":{"id":9032,"licence_id":4183,"site_url":"https://wholesale.example.com","site_name":"Harbour Tea Wholesale","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":true,"activated_at":"2026-11-21T11:20:15+00:00","last_validated_at":"2026-11-21T11:20:15+00:00"}}
```

```json title="activation.deactivated"
{"type":"activation.deactivated","timestamp":"2026-11-21T11:45:02Z","data":{"id":9031,"licence_id":4182,"site_url":"https://shop.example.com","site_name":"Harbour Tea Co.","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":false,"activated_at":"2026-02-03T11:20:15+00:00","last_validated_at":"2026-11-21T06:00:02+00:00"}}
```

### プランのイベント {#plan-events}

`subscription.started`、`subscription.plan_changed`、`subscription.renewed`、`subscription.past_due`、`subscription.canceled` には、プランが含まれます。カード情報が含まれることは決してありません。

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

### 接続のイベント {#connection-events}

`connection.connected`、`connection.renamed`、`connection.sync_failed`、`connection.disconnected` には、ストアの接続が含まれます。`totals` には数値だけが入ります。`connection.disconnected` には、解除される直前の状態の接続が含まれます。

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

`connection.sync_failed` は、失敗のたびではなく、3回続けて失敗したときに送信されます。その後は、同期が一度成功し、さらに3回続けて失敗するまで、再び送信されることはありません。

### テストのイベント {#test-event}

`webhook.test` が、アカウントの変更によって送信されることはありません。`address` は、送信先のアドレスを示す参照 ID です。

```json title="webhook.test"
{"type":"webhook.test","timestamp":"2026-11-21T09:20:00Z","data":{"address":"wh_3fk8q2mzv7tx9pd4hc6n","message":"A test from Empora. If your server checked the signature and answered 2xx, this address works."}}
```

## 署名を検証する {#checking-the-signature}

配信に応じて処理を行う前に、必ず検証してください。署名は、`webhook-id`、`webhook-timestamp`、そして **届いたままの** 本文の3つをピリオドでつないだものの HMAC-SHA256 です。鍵は、シークレットの `whsec_` より後の部分を base64 デコードしたものです。

正しく検証するためのルールは3つです。

- **生の本文を使います。** JSON を解析してからエンコードし直すとバイト列が変わり、署名が一致しなくなります。
- **定数時間で比較し、** いずれかの `v1` エントリーと一致すれば受け入れます。シークレットを置き換えた後は、2つ届くためです。
- **古いタイムスタンプは拒否します。** 一般的な許容範囲は、ご自身の時計の前後5分です。Empora は試行ごとに送信時に署名するため、再試行には新しいタイムスタンプが付きます。

### Node {#node}

パッケージは不要です。Node 標準の `crypto` で処理できます。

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

これを使う小さなサーバーの例です。Node 標準の `http` を使うので、検証の前に本文が解析されることはありません。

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

Express を使う場合は、このルートで `express.raw({ type: 'application/json' })` を使って本文を読み込みます。こうすると、検証するときに `req.body` が生のバイト列のままになります。

### PHP {#php}

PHP 8.1 だけで動き、インストールするものはありません。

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

単独の PHP エンドポイントでは、本文を `file_get_contents('php://input')` で読み込み、ヘッダーを `$_SERVER['HTTP_WEBHOOK_ID']`、`$_SERVER['HTTP_WEBHOOK_TIMESTAMP']`、`$_SERVER['HTTP_WEBHOOK_SIGNATURE']` から読み取ります。

### WordPress サイトで受け取る {#on-wordpress}

受信側が WooCommerce のサイトである場合は、小さなプラグインかテーマの `functions.php` で、受信用の REST ルートを登録できます。`WP_REST_Request::get_body()` は、検証に必要な生の本文を返します。シークレットはデータベースではなく、`wp-config.php` に保管してください。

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

この場合、Empora に追加するアドレスは `https://yourstore.com/wp-json/empora-hooks/v1/receive` です。署名が拒否されると WordPress は `401` を返し、Empora はそれを失敗として数えて再試行します。

### この配信で検証をテストする {#test-vector}

実際のアドレスをご自身のコードに向ける前に、この配信で試してください。下のシークレットはこのページのために作った例で、ほかの何にも署名しません。

| 入力 | 値 |
|---|---|
| シークレット | `whsec_ZW1wb3JhLWRvY3MtZXhhbXBsZS1ub3QtYS1zZWNyZXQ=` |
| `webhook-id` | `msg_2Kp7vQ9xLm4TzR8wNc3bYh` |
| `webhook-timestamp` | `1795252443` |
| 本文 | [配信の形式](#what-a-delivery-looks-like) にある `licence.renewed` の本文を、末尾の改行なしでそのまま |
| 期待される `webhook-signature` | `v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=` |

2026年のタイムスタンプが通るように時間の許容範囲を広げれば、ご自身の検証はこれを受け入れ、本文が1文字でも変わると拒否するはずです。この値は Empora 自身の署名コードで作成したもので、このページの2つの検証はどちらもこれを通します。

## 配信への応答 {#answering-a-delivery}

10秒以内に、いずれかの `2xx` で応答してください。Empora はそれ以上待たないため、時間のかかる処理は後からキューで行ってください。

- `3xx` は失敗として扱われます。リダイレクトはたどらないので、Empora には最終的なアドレスを指定してください。
- Empora が配信ログのために保管するのは、応答のステータスと最初の 4 KB だけで、ヘッダーは保管しません。
- `410 Gone` を返すと、アドレスはすぐにオフになります。アドレスを完全に使わなくなったときに使ってください。

## 再試行と、アドレスがオフになる場合 {#retries}

配信に失敗すると、5秒後、5分後、30分後、2時間後、5時間後、さらに10時間後に2回再試行します。試行は合計8回です。再試行のたびに同じ `webhook-id` が付きます。

アドレスへの配信が5日間続けて失敗すると、Empora はそのアドレスをオフにし、最後の応答を記載したメールをお送りします。それ以降、そのアドレスには何も送信されません。アドレスが再び応答するようになったら **オンにする** を選んでください。Empora はまずテストを送信し、テストが `2xx` を受け取らない限り、アドレスはオフのままです。

## 一時停止、テスト、再送信 {#pause-test-send-again}

- **一時停止** は、アドレスを削除せずに、そのアドレスへの配信を止めます。一時停止中に発生したイベントはそのアドレスの配信の中で待機し、オンに戻すと古い順に送信されます（Empora はまずテストを送信します）。30日間のログより古いイベントは保持されません。失敗が続いて Empora が **オフ** にしたアドレスには、イベントはたまりません。それらのイベントはスキップとして一覧に表示され、**再送信** でどれでも送信できます。
- **テストを送信** は、アドレスの状態にかかわらず、そのアドレスに `webhook.test` イベントを送信します。応答は **配信** に表示されます。
- **配信** には、過去30日間にアドレスに送信したものが一覧で表示されます。イベント、日時、応答、試行回数、次回の試行です。**再送信** は、同じ `webhook-id` でイベントをもう一度送信し、試行を最初からやり直します。
- **削除** はアドレスを削除します。それ以降、そのアドレスには何も送信されません。

アドレスの URL やイベントを変更しても、署名シークレットはそのままです。

## 署名シークレットを置き換える {#replacing-the-secret}

**シークレットを置き換え** を使うと、新しいシークレットが作られます。その後24時間は、各配信にそれぞれのシークレットによる2つの署名が付くため、配信を取りこぼすことなく、サーバーのシークレットを切り替えられます。24時間を過ぎると、新しいシークレットだけが署名します。置き換えには、表示するときと同じ本人確認が必要です。

## 登録できるアドレスの数 {#how-many-addresses}

Webhook のアドレスは、Free で3個、Starter、Professional、Business で20個、Enterprise で40個まで登録できます。一時停止中やオフのアドレスも数に含まれます。1つ削除すると、その枠が空きます。
