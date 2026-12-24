---
id: webhooks
title: "Empora کے ویب ہُکس: ایونٹس اور دستخط"
sidebar_label: "ویب ہُکس"
description: "لائسنس، سائٹ، پلان یا اسٹور کنکشن بدلنے پر Empora آپ کے سرور کو دستخط شدہ پیغام بھیجتی ہے۔ ہر ایونٹ، ڈیلیوری کے نمونے، اور Node اور PHP میں جانچ۔"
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

# ویب ہُکس

**ویب ہُک آپ کے کسی سرور پر ایک پتا ہے، جس پر Empora آپ کے اکاؤنٹ میں کچھ بدلنے پر دستخط شدہ پیغام بھیجتی ہے۔** کسی
لائسنس کی تجدید ہو، کوئی سائٹ غیر فعال ہو، کوئی ادائیگی نہ ہو سکے، کوئی اسٹور سنک ہونا بند کر دے: آپ کے اپنے سسٹمز کو
پوچھے بغیر اس کی خبر ہو جاتی ہے۔ ہر ڈیلیوری میں لائسنس، سائٹ، پلان یا کنکشن ویسے ہی ہوتا ہے جیسے [API](./api.md) اسے
لوٹاتی ہے، اور اس میں کبھی کوئی لائسنس کلید، اسٹور کی اسناد یا آپ کے خریداروں کے بارے میں کچھ نہیں ہوتا۔

پتے آپ کے اکاؤنٹ میں **ترتیبات، [دوسری ایپس](https://empora.aoneahsan.com/dashboard/settings?tab=apps)، ویب ہُکس** کے تحت سیٹ کیے جاتے ہیں۔

## پتا شامل کرنا {#adding-an-address}

1. **پتا شامل کریں** چنیں۔
2. اپنے کسی سرور کا `https` پتا درج کریں، جیسے `https://hooks.yourstore.com/empora`۔
3. اگر مدد ملے تو ایک نوٹ شامل کریں، جیسے «لائسنس کی تبدیلیوں پر Slack الرٹ»۔
4. وہ ایونٹس چنیں جو اسے سننے چاہئیں۔ کم از کم ایک۔
5. **یہ پتا شامل کریں** چنیں۔ پتا شامل کرنے سے ایک سائننگ سیکرٹ بنتا ہے، اس لیے اگر آپ کا آخری سائن اِن 10 منٹ سے پرانا
   ہو تو Empora تصدیق کرواتی ہے کہ یہ آپ ہی ہیں، اور [دو مرحلہ تصدیق](./two-factor.md) آن ہو تو کوڈ بھی مانگتی ہے۔

Empora سائننگ سیکرٹ دکھاتی ہے، جو ⁦`whsec_`⁩ سے شروع ہوتا ہے، اور فوراً ایک ٹیسٹ بھیجتی ہے۔ سیکرٹ اپنے سرور میں کاپی
کریں: اسی سے آپ کی طرف ثابت ہوتا ہے کہ ڈیلیوری Empora سے آئی ہے۔ سائن اِن کے 10 منٹ کے اندر اسے **سائننگ سیکرٹ** سے
دوبارہ دیکھا جا سکتا ہے، اور اس کے بعد Empora پہلے تصدیق کرواتی ہے۔

## وہ پتے جو Empora قبول نہیں کرتی {#addresses-empora-refuses}

Empora پتا شامل کرتے وقت اور پھر ہر بار بھیجنے سے پہلے اسے جانچتی ہے۔ یہ آٹھ قسم کے پتے قبول نہیں کرتی:

| قبول نہیں | کیوں |
|---|---|
| `https` کے سوا کچھ بھی | ہر ڈیلیوری پر دستخط ہوتے ہیں، اور دستخط کی قدر صرف https پر ہے |
| پتے میں یوزر نیم یا پاس ورڈ | دستخط پہلے ہی بھیجنے والے کو ثابت کرتا ہے، اس لیے پتے کو ان کی ضرورت نہیں |
| 443 یا 8443 کے علاوہ کوئی پورٹ | Empora دوسرے پورٹس پر نہیں بھیجتی |
| خود یہی مشین (`localhost`، `127.0.0.1`، ⁦`::1`⁩) | یہ وہی سرور ہے جس پر پتا چل رہا ہے، انٹرنیٹ پر کوئی سرور نہیں |
| نجی، link-local، مشترکہ یا ملٹی کاسٹ پتا | جیسے `10.0.0.5`، `192.168.1.20`، `169.254.169.254` یا `100.64.0.1`۔ انٹرنیٹ پر کوئی ان تک نہیں پہنچ سکتا |
| ایسا نام جو صرف کسی نیٹ ورک کے اندر چلتا ہو | ⁦`.local`⁩، ⁦`.internal`⁩، ⁦`.lan`⁩، ⁦`.home`⁩ یا ⁦`.corp`⁩ پر ختم ہونے والے نام |
| Empora کے اپنے پتوں میں سے کوئی | `aoneahsan.com` پر کچھ بھی۔ اسے اپنے کسی سرور کی طرف موڑیں |
| ایسا نام جو اوپر والوں میں سے کسی کی طرف اشارہ کرے | Empora نام کو لُک اپ کرتی ہے، اور اگر کوئی بھی جواب ان پتوں میں سے ہو تو اسے قبول نہیں کرتی |

آخری جانچ بھیجتے وقت بھی چلتی ہے، اور Empora ٹھیک اسی پتے سے جڑتی ہے جسے اس نے جانچا، اس لیے جانچ اور بھیجنے کے درمیان
کسی نام کو کسی نجی جگہ کی طرف نہیں موڑا جا سکتا۔ `2130706433` یا `0x7f.1` جیسی عددی شکلیں اسی پتے کے طور پر پڑھی جاتی
ہیں جو وہ اصل میں ہیں۔

ہر انکار بتاتا ہے کہ کون سا اصول ٹوٹا۔ آپ کے WooCommerce اسٹور کے اپنے ڈومین پر پتا ٹھیک ہے، بشرطیکہ وہ پبلک ہو اور
https پر ہو۔

## ایونٹس {#events}

| ایونٹ | کب بھیجا جاتا ہے | `data` میں کیا ہوتا ہے |
|---|---|---|
| `licence.created` | آپ کے اکاؤنٹ میں ایک لائسنس شامل ہوا | [لائسنس](#licence-events) |
| `licence.renewed` | کسی لائسنس کی میعاد آگے بڑھی | [لائسنس](#licence-events) |
| `licence.expired` | کسی لائسنس کی میعاد ختم ہو گئی | [لائسنس](#licence-events) |
| `licence.suspended` | کوئی لائسنس معطل ہوا | [لائسنس](#licence-events) |
| `licence.revoked` | کوئی لائسنس منسوخ ہوا | [لائسنس](#licence-events) |
| `activation.activated` | کسی لائسنس پر ایک سائٹ فعال ہوئی | [سائٹ](#site-events) |
| `activation.deactivated` | کوئی سائٹ غیر فعال ہوئی | [سائٹ](#site-events) |
| `subscription.started` | ایک پیڈ پلان شروع ہوا | [پلان](#plan-events) |
| `subscription.plan_changed` | آپ کا پلان بدل گیا | [پلان](#plan-events) |
| `subscription.renewed` | آپ کے پلان کی تجدید ہو گئی | [پلان](#plan-events) |
| `subscription.past_due` | ایک ادائیگی نہیں ہو سکی | [پلان](#plan-events) |
| `subscription.canceled` | آپ کا پلان منسوخ ہو گیا | [پلان](#plan-events) |
| `connection.connected` | ایک اسٹور جڑ گیا | [کنکشن](#connection-events) |
| `connection.renamed` | کسی کنکشن کا نام بدلا گیا | [کنکشن](#connection-events) |
| `connection.sync_failed` | کوئی اسٹور لگاتار تین بار سنک نہیں ہو سکا | [کنکشن](#connection-events) |
| `connection.disconnected` | کوئی اسٹور منقطع ہو گیا | [کنکشن](#connection-events) |
| `webhook.test` | صرف تب بھیجا جاتا ہے جب **ٹیسٹ بھیجیں** دبایا جائے، کوئی پتا شامل کیا جائے یا کسی پتے کو دوبارہ آن کیا جائے | [ٹیسٹ](#test-event) |

ایونٹ خود تبدیلی سے پیدا ہوتا ہے، چاہے وہ کسی بھی طرح ہوئی ہو: آپ کا ڈیش بورڈ، پلگ اِن، کوئی ادائیگی، کوئی کلید، کوئی
اسسٹنٹ یا Empora ٹیم۔ اس لیے ایک تبدیلی ایک ایونٹ بھیجتی ہے، ایک بار، ہر اس پتے پر جو اسے سنتا ہو۔ `subscription.canceled` اور اس کی `status` کی قدر کے ہجے
`canceled` ہیں، ایک l کے ساتھ، بالکل ویسے جیسے یہ پہنچتے ہیں؛ اپنے کوڈ میں یہی ہجے استعمال کریں۔

## ڈیلیوری کیسی ہوتی ہے {#what-a-delivery-looks-like}

ہر ڈیلیوری ایک `POST` ہوتی ہے، JSON باڈی اور ان ہیڈرز کے ساتھ:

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

| حصہ | اس میں کیا ہوتا ہے |
|---|---|
| `webhook-id` | ہر ایونٹ کی ایک آئی ڈی۔ یہ ہر نئی کوشش اور **دوبارہ بھیجیں** پر وہی رہتی ہے، اس لیے آپ کی طرف دہرائی گئی ڈیلیوری نظر انداز کی جا سکتی ہے |
| `webhook-timestamp` | اس کوشش پر کب دستخط ہوئے، 1970 (UTC) سے اب تک کے سیکنڈوں میں |
| `webhook-signature` | ⁦`v1,`⁩ اور base64 میں HMAC-SHA256۔ سیکرٹ بدلنے کے بعد 24 گھنٹے تک دو اندراج، جن کے درمیان ایک اسپیس ہوتی ہے |
| `type` | ایونٹ کا نام |
| `timestamp` | ایونٹ کب ہوا، UTC میں |
| `data` | لائسنس، سائٹ، پلان یا کنکشن، انہی فیلڈز کے ساتھ جو API لوٹاتی ہے |

یہ [Standard Webhooks](https://www.standardwebhooks.com) کے مطابق ہے، اس لیے اس کے لیے لکھی گئی کوئی بھی لائبریری Empora
کی ڈیلیوری کو جوں کا توں جانچ لیتی ہے۔

## ڈیلیوری کے نمونے {#sample-deliveries}

ہر نمونہ صرف باڈی ہے۔ قدریں مثال کے طور پر ہیں۔

### لائسنس کے ایونٹس {#licence-events}

`licence.created`، `licence.renewed`، `licence.expired`، `licence.suspended` اور `licence.revoked` میں لائسنس ہوتا ہے۔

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

### سائٹ کے ایونٹس {#site-events}

`activation.activated` اور `activation.deactivated` میں سائٹ ہوتی ہے۔ `licence_id` بتاتا ہے کہ وہ کس لائسنس پر ہے۔

```json title="activation.activated"
{"type":"activation.activated","timestamp":"2026-11-21T11:20:15Z","data":{"id":9032,"licence_id":4183,"site_url":"https://wholesale.example.com","site_name":"Harbour Tea Wholesale","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":true,"activated_at":"2026-11-21T11:20:15+00:00","last_validated_at":"2026-11-21T11:20:15+00:00"}}
```

```json title="activation.deactivated"
{"type":"activation.deactivated","timestamp":"2026-11-21T11:45:02Z","data":{"id":9031,"licence_id":4182,"site_url":"https://shop.example.com","site_name":"Harbour Tea Co.","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":false,"activated_at":"2026-02-03T11:20:15+00:00","last_validated_at":"2026-11-21T06:00:02+00:00"}}
```

### پلان کے ایونٹس {#plan-events}

`subscription.started`، `subscription.plan_changed`، `subscription.renewed`، `subscription.past_due` اور
`subscription.canceled` میں پلان ہوتا ہے۔ کارڈ کی تفصیلات کبھی نہیں۔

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

### کنکشن کے ایونٹس {#connection-events}

`connection.connected`، `connection.renamed`، `connection.sync_failed` اور `connection.disconnected` میں اسٹور کنکشن
ہوتا ہے۔ `totals` میں صرف اعداد ہوتے ہیں۔ `connection.disconnected` میں کنکشن ویسا ہوتا ہے جیسا وہ ختم ہونے سے ذرا پہلے
تھا۔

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

`connection.sync_failed` لگاتار تیسری ناکامی پر بھیجا جاتا ہے، ہر ناکامی پر نہیں، اور دوبارہ تب تک نہیں جب تک ایک سنک
کامیاب نہ ہو جائے اور اس کے بعد مزید تین ناکام نہ ہو جائیں۔

### ٹیسٹ ایونٹ {#test-event}

`webhook.test` آپ کے اکاؤنٹ پر کسی تبدیلی سے کبھی نہیں بھیجا جاتا۔ `address` اس پتے کا حوالہ ہے جس پر یہ بھیجا گیا۔

```json title="webhook.test"
{"type":"webhook.test","timestamp":"2026-11-21T09:20:00Z","data":{"address":"wh_3fk8q2mzv7tx9pd4hc6n","message":"A test from Empora. If your server checked the signature and answered 2xx, this address works."}}
```

## دستخط جانچنا {#checking-the-signature}

ہر ڈیلیوری پر عمل کرنے سے پہلے اسے جانچیں۔ دستخط تین چیزوں کا HMAC-SHA256 ہے، جنہیں نقطوں (.) سے جوڑا جاتا ہے:
`webhook-id`، `webhook-timestamp`، اور باڈی، **بالکل ویسی جیسی پہنچی**۔ کلید آپ کے سیکرٹ کا ⁦`whsec_`⁩ کے بعد والا حصہ
ہے، base64 سے ڈی کوڈ کیا ہوا۔

تین اصول جانچ کو درست بناتے ہیں:

- **خام باڈی استعمال کریں۔** JSON کو پارس کر کے دوبارہ انکوڈ کرنے سے بائٹس بدل جاتے ہیں، اور دستخط نہیں ملتا۔
- **کانسٹنٹ ٹائم میں موازنہ کریں،** اور کسی بھی `v1` اندراج سے میل ہو جائے تو قبول کریں: سیکرٹ بدلنے کے بعد دو اندراج آتے ہیں۔
- **پرانا ٹائم اسٹیمپ رد کریں۔** آپ کی گھڑی سے پانچ منٹ آگے یا پیچھے عام حد ہے۔ Empora ہر کوشش پر بھیجتے وقت دستخط کرتی
  ہے، اس لیے دوبارہ کوشش میں تازہ ٹائم اسٹیمپ ہوتا ہے۔

### Node {#node}

کسی پیکیج کی ضرورت نہیں۔ Node کا اپنا `crypto` یہ کام کرتا ہے۔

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

اسے استعمال کرنے والا ایک چھوٹا سرور، Node کے اپنے `http` کے ساتھ، تاکہ جانچ سے پہلے باڈی کبھی پارس نہ ہو:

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

Express کے ساتھ اس روٹ پر باڈی `express.raw({ type: 'application/json' })` سے پڑھیں، تاکہ جانچتے وقت `req.body` ابھی
بھی خام بائٹس ہی ہو۔

### PHP {#php}

سادہ PHP 8.1، کچھ انسٹال کرنے کی ضرورت نہیں:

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

الگ PHP اینڈ پوائنٹ پر باڈی `file_get_contents('php://input')` سے پڑھیں، اور ہیڈرز
⁦`$_SERVER['HTTP_WEBHOOK_ID']`⁩، ⁦`$_SERVER['HTTP_WEBHOOK_TIMESTAMP']`⁩ اور ⁦`$_SERVER['HTTP_WEBHOOK_SIGNATURE']`⁩ سے۔

### آپ کی WordPress سائٹ پر {#on-wordpress}

اگر وصول کرنے والی آپ کی WooCommerce سائٹ ہو تو کوئی چھوٹا پلگ اِن یا آپ کی تھیم کی `functions.php` فائل اس کے لیے REST
روٹ رجسٹر کر سکتی ہے۔ ⁦`WP_REST_Request::get_body()`⁩ خام باڈی لوٹاتا ہے، اور جانچ کو یہی چاہیے۔ سیکرٹ `wp-config.php` میں
رکھیں، ڈیٹا بیس میں نہیں۔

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

پھر Empora میں شامل کرنے کا پتا `https://yourstore.com/wp-json/empora-hooks/v1/receive` ہوگا۔ رد کیے گئے دستخط پر
WordPress سے `401` جواب جاتا ہے، جسے Empora ناکامی شمار کرتی ہے اور دوبارہ کوشش کرتی ہے۔

### اپنی جانچ کو اس ڈیلیوری پر آزمائیں {#test-vector}

اپنے کوڈ کی طرف اصلی پتا موڑنے سے پہلے اسے اس ڈیلیوری پر چلائیں۔ نیچے والا سیکرٹ اسی صفحے کے لیے بنی ایک مثال ہے اور کسی
اور چیز پر دستخط نہیں کرتا۔

| ان پٹ | قدر |
|---|---|
| سیکرٹ | ⁦`whsec_ZW1wb3JhLWRvY3MtZXhhbXBsZS1ub3QtYS1zZWNyZXQ=`⁩ |
| `webhook-id` | `msg_2Kp7vQ9xLm4TzR8wNc3bYh` |
| `webhook-timestamp` | `1795252443` |
| باڈی | [ڈیلیوری کیسی ہوتی ہے](#what-a-delivery-looks-like) والی `licence.renewed` باڈی، بالکل ویسی ہی، آخر میں نئی لائن کے بغیر |
| متوقع `webhook-signature` | ⁦`v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=`⁩ |

وقت کی حد اتنی بڑھانے پر کہ 2026 کا ٹائم اسٹیمپ گزر سکے، آپ کی جانچ کو اسے قبول کرنا چاہیے، اور باڈی کا ایک حرف بدلنے
پر رد کرنا چاہیے۔ یہ قدر Empora کے اپنے دستخطی کوڈ نے بنائی ہے، اور اس صفحے کی دونوں جانچیں اسے پاس کرتی ہیں۔

## ڈیلیوری کا جواب دینا {#answering-a-delivery}

10 سیکنڈ کے اندر کوئی بھی `2xx` جواب دیں۔ وقت لینے والا کام بعد میں، کسی قطار کے ذریعے کریں، کیونکہ Empora اس سے زیادہ
انتظار نہیں کرتی۔

- `3xx` ناکامی شمار ہوتا ہے۔ ری ڈائریکٹ کبھی فالو نہیں کیے جاتے، اس لیے Empora کو آخری پتا دیں۔
- ڈیلیوری لاگ کے لیے Empora آپ کے جواب کا صرف اسٹیٹس اور پہلے ⁦4 KB⁩ رکھتی ہے، اس کے ہیڈرز کبھی نہیں۔
- ⁦`410 Gone`⁩ پتے کو فوراً آف کر دیتا ہے۔ اسے تب استعمال کریں جب پتا ہمیشہ کے لیے ختم کر دیا گیا ہو۔

## دوبارہ کوششیں اور آف ہونا {#retries}

ناکام ڈیلیوری 5 سیکنڈ، 5 منٹ، 30 منٹ، 2 گھنٹے اور 5 گھنٹے بعد، اور پھر دو بار 10 گھنٹے بعد دوبارہ بھیجی جاتی ہے: کل
آٹھ کوششیں۔ ہر دوبارہ کوشش میں وہی `webhook-id` ہوتی ہے۔

جب کوئی پتا لگاتار 5 دن ناکام رہے تو Empora اسے آف کر دیتی ہے اور آپ کو اس کے آخری جواب کے ساتھ ای میل کرتی ہے۔ اس کے
بعد اس پر کچھ نہیں بھیجا جاتا۔ جب وہ دوبارہ جواب دینے لگے تو **آن کریں** چنیں: Empora پہلے ایک ٹیسٹ بھیجتی ہے، اور جب
تک ٹیسٹ کو `2xx` نہ ملے، پتا آف ہی رہتا ہے۔

## روکنا، ٹیسٹ، دوبارہ بھیجنا {#pause-test-send-again}

- **روکیں** کسی پتے کو ہٹائے بغیر اس پر ڈیلیوریاں روک دیتا ہے۔ رکے رہنے کے دوران پیدا ہونے والے ایونٹس اس کی ڈیلیوریوں
  میں انتظار کرتے ہیں، اور دوبارہ آن کرنے پر پرانے سے نئے کی ترتیب میں روانہ ہوتے ہیں (Empora پہلے ایک ٹیسٹ بھیجتی ہے)۔
  30 دن کے لاگ سے پرانے ایونٹس نہیں رکھے جاتے۔ جس پتے کو Empora نے ناکامیوں کے بعد **آف کر دیا** ہو، وہ ایونٹس جمع
  نہیں کرتا: وہ چھوڑے گئے کے طور پر درج ہوتے ہیں، اور **دوبارہ بھیجیں** ان میں سے کوئی بھی ایک بھیج دیتا ہے۔
- **ٹیسٹ بھیجیں** پتے پر ایک `webhook.test` ایونٹ بھیجتا ہے، اس کی حالت چاہے کچھ بھی ہو۔ اس کا جواب **ڈیلیوریاں** میں
  نظر آتا ہے۔
- **ڈیلیوریاں** دکھاتا ہے کہ پچھلے 30 دن میں کسی پتے پر کیا گیا: ایونٹ، کب، جواب، کتنی کوششیں، اور اگلی کوشش۔
  **دوبارہ بھیجیں** کسی ایونٹ کو اسی `webhook-id` اور کوششوں کے نئے سلسلے کے ساتھ دوبارہ بھیجتا ہے۔
- **ہٹائیں** پتا مٹا دیتا ہے۔ اس کے بعد اس پر کچھ نہیں جاتا۔

کسی پتے کا URL یا ایونٹس بدلنے سے اس کا سائننگ سیکرٹ وہی رہتا ہے۔

## سائننگ سیکرٹ بدلنا {#replacing-the-secret}

**سیکرٹ بدلیں** نیا سیکرٹ بناتا ہے۔ اگلے 24 گھنٹے ہر ڈیلیوری پر دو دستخط ہوتے ہیں، ہر سیکرٹ کا ایک، تاکہ کوئی ڈیلیوری
چھوٹے بغیر آپ کے سرور پر سیکرٹ بدلا جا سکے۔ 24 گھنٹے بعد صرف نیا سیکرٹ دستخط کرتا ہے۔ بدلنے کے لیے بھی وہی تصدیق چاہیے
جو اسے دکھانے کے لیے۔

## کتنے پتے رکھے جا سکتے ہیں {#how-many-addresses}

Free پر 3 ویب ہُک پتے، Starter، Professional اور Business پر 20، اور Enterprise پر 40 کی اجازت ہے۔ رکے ہوئے اور آف
کیے گئے پتے بھی گنے جاتے ہیں؛ ایک ہٹانے سے اس کی جگہ خالی ہو جاتی ہے۔
