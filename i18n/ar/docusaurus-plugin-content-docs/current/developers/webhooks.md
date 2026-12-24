---
id: webhooks
title: "Webhooks في Empora: الأحداث والتوقيعات"
sidebar_label: "Webhooks"
description: "يرسل Empora رسالة موقّعة إلى خادمك عند تغيّر ترخيص أو موقع أو خطة أو اتصال متجر. كل الأحداث، ونماذج من الرسائل، وطرق التحقق في Node وPHP."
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

**الـ Webhook عنوانٌ على خادم خاص بك، ترسل إليه Empora رسالة موقّعة عندما يتغيّر شيء في حسابك.** يتجدد ترخيص، أو يُلغى تفعيل موقع، أو لا تكتمل عملية دفع، أو يتوقف متجر عن المزامنة: فتعلم أنظمتك بذلك دون أن تسأل. ويحمل كل إرسال الترخيص أو الموقع أو الخطة أو الاتصال كما تعيده [واجهة API](./api.md)، ولا يحمل أبدًا مفتاح ترخيص، ولا بيانات اعتماد متجر، ولا أي شيء عن متسوقيك.

ويجري إعداد العناوين في حسابك، تحت **الإعدادات، ثم [التطبيقات الأخرى](https://empora.aoneahsan.com/dashboard/settings?tab=apps)، ثم Webhooks**.

## إضافة عنوان {#adding-an-address}

1. اختيار **إضافة عنوان**.
2. إدخال عنوان `https` على خادم خاص بك، مثل `https://hooks.yourstore.com/empora`.
3. إضافة ملاحظة إن كانت مفيدة، مثل «تنبيه Slack لتغييرات الترخيص».
4. اختيار الأحداث التي يتلقاها. حدث واحد على الأقل.
5. اختيار **إضافة العنوان**. إضافة العنوان تُنشئ سر توقيع، لذا تطلب Empora تأكيد هويتك إذا مضى على آخر تسجيل دخول لك أكثر من 10 دقائق، ومع تفعيل [التحقق بخطوتين](./two-factor.md) تطلب رمزًا أيضًا.

تعرض Empora سر التوقيع، الذي يبدأ بـ ⁦`whsec_`⁩، وترسل اختبارًا على الفور. يُرجى نسخ السر إلى خادمك: فبه يثبت جانبك أن الإرسال جاء من Empora. وخلال 10 دقائق من تسجيل الدخول، يمكن عرضه مرة أخرى عبر **سر التوقيع**، وبعد ذلك تطلب Empora التأكيد أولًا.

## العناوين التي ترفضها Empora {#addresses-empora-refuses}

تفحص Empora العنوان عند إضافته، ثم مرة أخرى قبل كل إرسال. وترفض ثمانية أنواع:

| المرفوض | السبب |
|---|---|
| أي شيء غير `https` | كل إرسال موقّع، ولا قيمة للتوقيع إلا عبر https |
| اسم مستخدم أو كلمة مرور في العنوان | التوقيع يثبت المرسل أصلًا، فلا حاجة إليهما في العنوان |
| منفذ غير 443 أو 8443 | لا ترسل Empora إلى أي منافذ أخرى |
| الجهاز نفسه (`localhost`، `127.0.0.1`، ⁦`::1`⁩) | هذا هو الخادم الذي يعمل عليه العنوان، لا خادم على الإنترنت |
| عنوان خاص، أو محلي للرابط (link-local)، أو مشترك، أو بث متعدد (multicast) | مثل `10.0.0.5` أو `192.168.1.20` أو `169.254.169.254` أو `100.64.0.1`. لا يستطيع أحد على الإنترنت الوصول إليها |
| اسم لا يعمل إلا داخل شبكة | الأسماء المنتهية بـ ⁦`.local`⁩ أو ⁦`.internal`⁩ أو ⁦`.lan`⁩ أو ⁦`.home`⁩ أو ⁦`.corp`⁩ |
| أحد عناوين Empora نفسها | أي شيء على `aoneahsan.com`. يلزم توجيهه إلى خادم خاص بك |
| اسم يشير إلى أيٍّ مما سبق | تستعلم Empora عن الاسم، وترفضه إذا كانت أي نتيجة للاستعلام أحد تلك العناوين |

ويجري الفحص الأخير أيضًا وقت الإرسال، وتتصل Empora بالعنوان الذي فحصته بالضبط، فلا يمكن توجيه الاسم إلى مكان خاص بين الفحص والإرسال. والصيغ الرقمية مثل `2130706433` أو `0x7f.1` تُقرأ على أنها العنوان الذي تمثله.

وكل رفض يذكر القاعدة التي خالفها العنوان. أما العنوان على نطاق متجر WooCommerce الخاص بك فمقبول، ما دام عامًّا ويعمل عبر https.

## الأحداث {#events}

| الحدث | يُرسل عندما | يحمل `data` |
|---|---|---|
| `licence.created` | أُضيف ترخيص إلى حسابك | [الترخيص](#licence-events) |
| `licence.renewed` | تأخّر تاريخ انتهاء ترخيص | [الترخيص](#licence-events) |
| `licence.expired` | بلغ ترخيص تاريخ انتهائه | [الترخيص](#licence-events) |
| `licence.suspended` | عُلّق ترخيص | [الترخيص](#licence-events) |
| `licence.revoked` | أُلغي ترخيص | [الترخيص](#licence-events) |
| `activation.activated` | فُعّل موقع على ترخيص | [الموقع](#site-events) |
| `activation.deactivated` | أُلغي تفعيل موقع | [الموقع](#site-events) |
| `subscription.started` | بدأت خطة مدفوعة | [الخطة](#plan-events) |
| `subscription.plan_changed` | تغيّرت خطتك | [الخطة](#plan-events) |
| `subscription.renewed` | جُدّدت خطتك | [الخطة](#plan-events) |
| `subscription.past_due` | لم تكتمل عملية دفع | [الخطة](#plan-events) |
| `subscription.canceled` | أُلغيت خطتك | [الخطة](#plan-events) |
| `connection.connected` | اتصل متجر | [الاتصال](#connection-events) |
| `connection.renamed` | أُعيدت تسمية اتصال | [الاتصال](#connection-events) |
| `connection.sync_failed` | فشلت مزامنة متجر ثلاث مرات متتالية | [الاتصال](#connection-events) |
| `connection.disconnected` | فُصل متجر | [الاتصال](#connection-events) |
| `webhook.test` | يُرسل فقط عند الضغط على **إرسال اختبار**، أو إضافة عنوان، أو إعادة تشغيل عنوان | [اختبار](#test-event) |

يصدر الحدث عن التغيير نفسه، أيًّا كانت طريقة حدوثه: لوحة التحكم، أو الإضافة، أو عملية دفع، أو مفتاح، أو مساعد، أو فريق Empora. لذا يُرسل التغيير الواحد حدثًا واحدًا، مرة واحدة، إلى كل عنوان يتلقاه. ويُكتب `subscription.canceled` وقيمة `status` الخاصة به بالتهجئة `canceled`، بحرف l واحد، تمامًا كما يصلان؛ لذا يلزم اعتماد هذه التهجئة في شيفرتك.

## شكل الإرسال {#what-a-delivery-looks-like}

كل إرسال طلب `POST` بمحتوى JSON وهذه الترويسات:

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

| الجزء | ما يحمله |
|---|---|
| `webhook-id` | معرّف واحد لكل حدث. يبقى هو نفسه في كل إعادة محاولة وعند **الإرسال مرة أخرى**، ليتمكن جانبك من تجاهل التكرار |
| `webhook-timestamp` | وقت توقيع هذه المحاولة، بالثواني منذ عام 1970 (UTC) |
| `webhook-signature` | ⁦`v1,`⁩ متبوعة بقيمة HMAC-SHA256 بترميز base64. ولمدة 24 ساعة بعد استبدال السر، يحمل إدخالين تفصل بينهما مسافة |
| `type` | اسم الحدث |
| `timestamp` | وقت وقوع الحدث، بتوقيت UTC |
| `data` | الترخيص أو الموقع أو الخطة أو الاتصال، بالحقول نفسها التي تعيدها واجهة API |

وهذا يتبع مواصفة [Standard Webhooks](https://www.standardwebhooks.com)، لذا تتحقق أي مكتبة مكتوبة لها من إرسال Empora كما هو.

## نماذج للإرسال {#sample-deliveries}

كل نموذج يعرض المحتوى فقط. والقيم أمثلة.

### أحداث التراخيص {#licence-events}

تحمل الأحداث `licence.created` و`licence.renewed` و`licence.expired` و`licence.suspended` و`licence.revoked` الترخيص.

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

### أحداث المواقع {#site-events}

يحمل الحدثان `activation.activated` و`activation.deactivated` الموقع. ويبيّن `licence_id` الترخيص الذي يتبعه الموقع.

```json title="activation.activated"
{"type":"activation.activated","timestamp":"2026-11-21T11:20:15Z","data":{"id":9032,"licence_id":4183,"site_url":"https://wholesale.example.com","site_name":"Harbour Tea Wholesale","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":true,"activated_at":"2026-11-21T11:20:15+00:00","last_validated_at":"2026-11-21T11:20:15+00:00"}}
```

```json title="activation.deactivated"
{"type":"activation.deactivated","timestamp":"2026-11-21T11:45:02Z","data":{"id":9031,"licence_id":4182,"site_url":"https://shop.example.com","site_name":"Harbour Tea Co.","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":false,"activated_at":"2026-02-03T11:20:15+00:00","last_validated_at":"2026-11-21T06:00:02+00:00"}}
```

### أحداث الخطة {#plan-events}

تحمل الأحداث `subscription.started` و`subscription.plan_changed` و`subscription.renewed` و`subscription.past_due` و`subscription.canceled` الخطة. ولا بيانات بطاقات فيها أبدًا.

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

### أحداث الاتصالات {#connection-events}

تحمل الأحداث `connection.connected` و`connection.renamed` و`connection.sync_failed` و`connection.disconnected` اتصال المتجر. ولا يحمل `totals` إلا أرقامًا. ويحمل `connection.disconnected` الاتصال كما كان قبيل زواله.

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

يُرسل `connection.sync_failed` عند الإخفاق الثالث على التوالي، لا عند كل إخفاق، ولا يُرسل مرة أخرى حتى تنجح مزامنة ثم تخفق ثلاث أخرى.

### حدث الاختبار {#test-event}

لا يُرسل `webhook.test` أبدًا بسبب تغيير في حسابك. و`address` هو مرجع العنوان الذي أُرسل إليه.

```json title="webhook.test"
{"type":"webhook.test","timestamp":"2026-11-21T09:20:00Z","data":{"address":"wh_3fk8q2mzv7tx9pd4hc6n","message":"A test from Empora. If your server checked the signature and answered 2xx, this address works."}}
```

## التحقق من التوقيع {#checking-the-signature}

يُرجى التحقق من كل إرسال قبل التصرف بناءً عليه. التوقيع قيمة HMAC-SHA256 لثلاثة أشياء تفصل بينها نقاط: `webhook-id`، و`webhook-timestamp`، والمحتوى **تمامًا كما وصل**. والمفتاح هو جزء السر الذي يلي ⁦`whsec_`⁩، بعد فك ترميز base64.

ثلاث قواعد تجعل التحقق صحيحًا:

- **استخدام المحتوى الخام.** فتحليل JSON ثم ترميزه من جديد يغيّر البايتات، فلا يعود التوقيع مطابقًا.
- **المقارنة في زمن ثابت،** وقبول المطابقة مع أي إدخال `v1`: فبعد استبدال السر يصل إدخالان.
- **رفض الطابع الزمني القديم.** خمس دقائق قبل ساعتك أو بعدها هي النافذة المعتادة. وتوقّع Empora كل محاولة عند إرسالها، لذا تحمل إعادة المحاولة طابعًا زمنيًا جديدًا.

### Node {#node}

لا حاجة إلى أي حزمة. فوحدة `crypto` المدمجة في Node تؤدي المهمة.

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

وهذا خادم صغير يستخدمها، بوحدة `http` المدمجة في Node، فلا يُحلَّل المحتوى أبدًا قبل التحقق:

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

ومع Express، يُقرأ المحتوى بـ ⁦`express.raw({ type: 'application/json' })`⁩ على هذا المسار، ليبقى `req.body` بالبايتات الخام وقت التحقق منه.

### PHP {#php}

بلغة PHP 8.1 وحدها، دون تثبيت أي شيء:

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

وفي نقطة نهاية PHP مستقلة، يُقرأ المحتوى بـ ⁦`file_get_contents('php://input')`⁩، والترويسات من ⁦`$_SERVER['HTTP_WEBHOOK_ID']`⁩ و⁦`$_SERVER['HTTP_WEBHOOK_TIMESTAMP']`⁩ و⁦`$_SERVER['HTTP_WEBHOOK_SIGNATURE']`⁩.

### على موقع WordPress الخاص بك {#on-wordpress}

إذا كان المستقبِل موقع WooCommerce الخاص بك، فيمكن لإضافة صغيرة أو لملف `functions.php` في قالبك تسجيل مسار REST له. وتعيد ⁦`WP_REST_Request::get_body()`⁩ المحتوى الخام، وهو ما يحتاج إليه التحقق. ويُرجى حفظ السر في `wp-config.php`، لا في قاعدة البيانات.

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

والعنوان الذي يُضاف في Empora عندها هو `https://yourstore.com/wp-json/empora-hooks/v1/receive`. والتوقيع المرفوض يُرد عليه من WordPress بـ `401`، وتعدّه Empora إخفاقًا وتعيد المحاولة.

### اختبار التحقق على هذا الإرسال {#test-vector}

قبل توجيه عنوان حقيقي إلى شيفرتك، يُرجى تشغيلها على هذا الإرسال. والسر أدناه مثال أُعدّ لهذه الصفحة، ولا يوقّع أي شيء آخر.

| المُدخل | القيمة |
|---|---|
| السر | ⁦`whsec_ZW1wb3JhLWRvY3MtZXhhbXBsZS1ub3QtYS1zZWNyZXQ=`⁩ |
| `webhook-id` | `msg_2Kp7vQ9xLm4TzR8wNc3bYh` |
| `webhook-timestamp` | `1795252443` |
| المحتوى | محتوى `licence.renewed` في [شكل الإرسال](#what-a-delivery-looks-like)، تمامًا، دون سطر جديد في نهايته |
| قيمة `webhook-signature` المتوقعة | ⁦`v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=`⁩ |

ينبغي أن يقبله تحققك بعد توسيع النافذة الزمنية لتسمح بمرور طابع زمني من عام 2026، وأن يرفضه عند تغيّر حرف واحد في المحتوى. وقد أنتجت هذه القيمةَ شيفرةُ التوقيع في Empora نفسها، ويجتازها كلا التحققين في هذه الصفحة.

## الرد على الإرسال {#answering-a-delivery}

يلزم الرد بأي رمز `2xx` خلال 10 ثوانٍ. ويُؤجَّل العمل البطيء إلى ما بعد ذلك، عبر قائمة انتظار، لأن Empora لا تنتظر أكثر من ذلك.

- يُحتسب الرد `3xx` إخفاقًا. ولا تُتبع عمليات إعادة التوجيه أبدًا، لذا يلزم إعطاء Empora العنوان النهائي.
- لا تحتفظ Empora من ردك إلا برمز الحالة وأول 4 KB منه لسجل الإرسال، ولا تحتفظ بترويساته أبدًا.
- الرد ⁦`410 Gone`⁩ يوقف العنوان فورًا. ويُستخدم حين يُستغنى عن العنوان نهائيًا.

## إعادة المحاولة والإيقاف {#retries}

الإرسال الذي يفشل يُعاد بعد 5 ثوانٍ، ثم 5 دقائق، ثم 30 دقيقة، ثم ساعتين، ثم 5 ساعات، ثم مرتين بعد 10 ساعات: ثماني محاولات إجمالًا. وتحمل كل إعادة المعرّف `webhook-id` نفسه.

وعندما يفشل الإرسال إلى عنوان لمدة 5 أيام متتالية، توقفه Empora وترسل إليك رسالة بآخر رد منه. ولا يُرسل إليه شيء بعد ذلك. ويُختار **تشغيل** حين يستجيب مجددًا: فترسل Empora اختبارًا أولًا، ويبقى العنوان متوقفًا ما لم يتلقَّ الاختبار ردًا `2xx`.

## الإيقاف المؤقت والاختبار وإعادة الإرسال {#pause-test-send-again}

- **إيقاف مؤقت** يوقف الإرسال إلى عنوان دون إزالته. والأحداث التي تقع أثناء الإيقاف المؤقت تنتظر في عمليات الإرسال الخاصة به، وتُرسل، الأقدم أولًا، عند إعادة تشغيله (وترسل Empora اختبارًا أولًا). ولا يُحتفظ بالأحداث الأقدم من سجل الأيام الـ30. أما العنوان الذي **أوقفته** Empora بعد الإخفاقات فلا يجمع الأحداث: بل تُدرج على أنها متخطّاة، ويمكن إرسال أيٍّ منها عبر **الإرسال مرة أخرى**.
- **إرسال اختبار** يرسل حدث `webhook.test` إلى العنوان، أيًّا كانت حالته. ويظهر رده تحت **عمليات الإرسال**.
- **عمليات الإرسال** تعرض ما أُرسل إلى العنوان خلال آخر 30 يومًا: الحدث، والوقت، والرد، وعدد المحاولات، والمحاولة التالية. و**الإرسال مرة أخرى** يعيد إرسال حدث بالمعرّف `webhook-id` نفسه ومجموعة محاولات جديدة.
- **إزالة** تحذف العنوان، فلا يُرسل إليه شيء بعد ذلك.

وتغيير عنوان URL أو الأحداث في أي عنوان يُبقي على سر التوقيع الخاص به.

## استبدال سر التوقيع {#replacing-the-secret}

**استبدال السر** ينشئ سرًا جديدًا. وخلال الساعات الـ24 التالية يحمل كل إرسال توقيعين، واحدًا من كل سر، ليمكنك تبديل السر على خادمك دون أن يفوتك أي إرسال. وبعد 24 ساعة، لا يوقّع إلا السر الجديد. ويتطلب الاستبدال التأكيد نفسه المطلوب لعرض السر.

## عدد العناوين المسموح به {#how-many-addresses}

تسمح خطة Free بـ 3 عناوين Webhook، وتسمح Starter وProfessional وBusiness بـ 20، وEnterprise بـ 40. وتُحتسب العناوين المتوقفة مؤقتًا والمتوقفة؛ وإزالة أحدها تحرّر مكانه.
