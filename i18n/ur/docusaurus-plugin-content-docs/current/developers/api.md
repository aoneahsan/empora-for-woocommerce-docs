---
id: api
title: "Empora API: روٹس اور مثالیں"
sidebar_label: "Empora API"
description: "Empora API کا ہر روٹ، curl کی مثالوں اور اصل جوابات کے ساتھ: لائسنس، سائٹس، پلان اور اسٹور کنکشنز پڑھنا، سائٹ غیر فعال کرنا، کنکشن کا نام بدلنا۔"
sidebar_position: 3
keywords:
  - empora api
  - empora rest api
  - woocommerce licence api
  - empora openapi
  - deactivate licence site api
last_update:
  date: 2026-11-21
---

# Empora API

**Empora API آپ کے اپنے لائسنس، وہ سائٹس جن پر وہ فعال ہیں، آپ کا پلان اور آپ کے اسٹور کنکشنز پڑھتی ہے، اور دو
تبدیلیاں کرتی ہے: کسی سائٹ کو غیر فعال کرنا اور کنکشن کا نام بدلنا۔** اسٹور منقطع کرنے کی درخواست کی جا سکتی ہے، جو
پھر Empora پر آپ کی ہاں کا انتظار کرتی ہے۔ یہ اس پتے پر ہے:

```text
https://empora-api.aoneahsan.com/api/v1
```

نیچے کا ہر روٹ JSON میں جواب دیتا ہے اور صرف اسی اکاؤنٹ تک پہنچتا ہے جس کی کلید ہو۔ کسی اور کے اکاؤنٹ کی قطار پر جواب
`404` آتا ہے، کبھی `403` نہیں، تاکہ کلید کو یہ تک پتا نہ چلے کہ وہ قطار موجود ہے۔

مشین کے پڑھنے کے قابل تفصیل ⁦[`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json)⁩ ہے
(OpenAPI 3.1، اور [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md) میں بھی)۔ اس کے لیے کسی کلید کی ضرورت
نہیں، اور یہ اسی فہرست سے بنتی ہے جس سے روٹس بنتے ہیں، اس لیے اس صفحے کا جو روٹ وہاں نہ ہو، وہ اس صفحے کی غلطی ہے۔

## درخواستوں کے ساتھ کلید بھیجنا {#signing-requests}

[رسائی کلید](./access-keys.md) کو bearer ٹوکن کے طور پر بھیجیں:

```bash
export EMPORA_KEY='em_pat_…'

curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

کلید نہ ہو، ہٹا دی گئی ہو، اس کی میعاد ختم ہو چکی ہو یا غلط ٹائپ ہوئی ہو تو جواب `401` آتا ہے:

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Send an access key as a bearer token: Authorization: Bearer em_pat_…"
  }
}
```

API صرف کلیدیں قبول کرتی ہے۔ ڈیش بورڈ میں آپ کے براؤزر کا سائن اِن یہاں نہیں چلتا، اور لائسنس کلید بھی نہیں۔

## جواب میں کیا آتا ہے {#what-comes-back}

ایک چیز کا جواب `data` کے اندر آتا ہے:

```json
{ "success": true, "data": { "id": 4182, "plan": "professional" } }
```

فہرست کا جواب `data` کے اندر ایک ایرے کی صورت میں آتا ہے، اور اگلے صفحے کا کرسر `meta` میں:

```json
{ "success": true, "data": [ { "id": 4182 } ], "meta": { "next_cursor": null } }
```

تاریخیں آفسیٹ کے ساتھ ISO 8601 میں ہوتی ہیں، جیسے ⁦`2026-11-21T09:14:03+00:00`⁩۔ جس فیلڈ کی کوئی قدر نہ ہو، وہ
`null` ہوتی ہے، کبھی غائب نہیں ہوتی: کسی حصے کے ہر جواب میں وہی فیلڈز ہوتی ہیں۔

## خرابیاں {#errors}

ہر خرابی کی شکل ایک جیسی ہوتی ہے:

```json
{
  "success": false,
  "error": {
    "code": "SCOPE_REQUIRED",
    "message": "This key was not given that. Make a new key and tick it.",
    "details": { "scope": "stores:write" }
  }
}
```

| اسٹیٹس | `code` | کب |
|---|---|---|
| 401 | `UNAUTHENTICATED` | کلید نہیں، یا ایسی کلید جو ہٹا دی گئی ہو، جس کی میعاد ختم ہو چکی ہو یا جو اصلی کلید نہ ہو |
| 403 | `SCOPE_REQUIRED` | کلید کو وہ نشان نہیں دیا گیا جو اس روٹ کو چاہیے۔ `details.scope` اس کا نام بتاتا ہے |
| 404 | `NOT_FOUND` | آپ کے اکاؤنٹ پر اس آئی ڈی کی کوئی چیز نہیں |
| 422 | `VALIDATION_FAILED` | کوئی پیرامیٹر یا باڈی غلط ہے۔ `details` بتاتا ہے کون سا |
| 422 | `INVALID_CURSOR` | کرسر وہ نہیں جو Empora نے اس فہرست کے لیے دیا، یا 15 منٹ سے پرانا ہے |
| 429 | `DAILY_REQUEST_LIMIT` | آپ کے پلان کی آج کی درخواستیں پوری ہو چکی ہیں |
| 429 | `TOO_MANY_REQUESTS` | ایک ہی پتے سے ایک منٹ میں 120 سے زیادہ درخواستیں |

`message` نہیں، `code` پڑھیں۔ کوڈز وہی رہتے ہیں؛ پیغامات لوگوں کے لیے لکھے جاتے ہیں اور ان کے الفاظ بدل سکتے ہیں۔

## نتائج کے صفحات {#pages-of-results}

فہرستیں نئے سے پرانے کی ترتیب میں آتی ہیں، ایک صفحے پر 20۔ `limit` سے 50 تک مانگے جا سکتے ہیں۔ جب `meta.next_cursor`
ایک اسٹرنگ ہو تو اگلے صفحے کے لیے اسے `cursor` کے طور پر واپس بھیجیں؛ جب یہ `null` ہو تو آپ کے پاس آخری صفحہ ہے۔

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?limit=50&cursor=$NEXT" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

کرسر 15 منٹ چلتا ہے اور ایک ہی فہرست کا ہوتا ہے۔ اسے کسی دوسری فہرست کے لیے دوبارہ استعمال نہیں کیا جا سکتا، نہ اسے
کھول کر پڑھا جا سکتا ہے کہ اس میں کیا ہے۔

## درخواستوں کی حد {#rate-limits}

درست کلید سے کی گئی ہر کال آپ کے پلان کی **روزانہ درخواستوں** میں گنی جاتی ہے، وہ کال بھی جو کسی نشان کی کمی پر رد ہو
جائے۔ گنتی آدھی رات UTC پر نئے سرے سے شروع ہوتی ہے۔ ہر جواب میں یہ ہوتا ہے:

| ہیڈر | اس میں کیا ہوتا ہے |
|---|---|
| `RateLimit-Limit` | آپ کے پلان کی روزانہ درخواستیں |
| `RateLimit-Remaining` | آج کتنی باقی ہیں |
| `RateLimit-Reset` | آدھی رات UTC تک کتنے سیکنڈ باقی ہیں |

حد سے آگے جواب `429` آتا ہے، ساتھ سیکنڈوں میں `Retry-After` اور `details.resets_at`۔ کوئی رقم نہیں لی جاتی، اور کچھ
قطار میں نہیں رکھا جاتا: ری سیٹ کے بعد دوبارہ کال کریں۔ ہر پلان کے اعداد
[ہر پلان کی حدیں](./index.md#limits-on-each-plan) میں ہیں۔

## آپ کا اکاؤنٹ {#your-account}

### `GET /account` {#get-account}

آپ کا نام، آپ کا پلان، یہ کلید کیا کر سکتی ہے، اور آپ کے پلان کی حدوں میں سے آج کا استعمال۔ کوئی بھی کلید اسے کال کر
سکتی ہے۔ جواب [یہ جانچنا کہ کلید کیا کر سکتی ہے](./access-keys.md#checking-what-a-key-can-do) میں دکھایا گیا ہے۔

## لائسنس {#licences}

اس کے لیے **لائسنس، پڑھنا** (`licences:read`) چاہیے۔

### `GET /licences` {#get-licences}

آپ کے لائسنس، نئے سے پرانے کی ترتیب میں۔

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 4182,
      "plan": "professional",
      "status": "active",
      "expires_at": "2027-11-21T09:14:03+00:00",
      "max_sites": 1,
      "active_sites": 1,
      "created_at": "2025-11-21T09:12:40+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`status` ان میں سے ایک ہوتا ہے: `active`، `expired`، `suspended` یا `revoked`۔ جس لائسنس کی میعاد ختم نہیں ہوتی، اس
کے `expires_at` کی قدر `null` ہوتی ہے۔ `active_sites` گنتا ہے کہ اس وقت اس پر کتنی سائٹس فعال ہیں۔ لائسنس کلید خود کسی
جواب میں کبھی نہیں ہوتی۔

### `GET /licences/{id}` {#get-licence}

ایک لائسنس، اسی شکل میں۔

## سائٹس {#sites}

پڑھنے کے لیے **سائٹس، پڑھنا** (`sites:read`) چاہیے۔

### `GET /sites` {#get-sites}

آپ کے لائسنس کہاں فعال ہیں، نئے سے پرانے کی ترتیب میں۔ صرف ایک لائسنس کی سائٹس کے لیے `licence_id` شامل کریں۔

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?licence_id=4182" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 9031,
      "licence_id": 4182,
      "site_url": "https://shop.example.com",
      "site_name": "Harbour Tea Co.",
      "wp_version": "6.8.3",
      "wc_version": "10.3.0",
      "plugin_version": "1.0.0",
      "is_active": true,
      "activated_at": "2026-02-03T11:20:15+00:00",
      "last_validated_at": "2026-11-21T06:00:02+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

ورژنز وہ ہیں جو پلگ اِن نے پچھلی بار رابطہ کرتے وقت بتائے، اس لیے یہ آپ کے اسٹور سے ایک دن پیچھے ہو سکتے ہیں۔

### `POST /sites/{id}/deactivate` {#deactivate-site}

اس کے لیے **سائٹس، کسی سائٹ کو غیر فعال کرنا** (`sites:write`) چاہیے۔ یہ لائسنس پر سائٹ کی جگہ خالی کرتا ہے، بالکل آپ
کے ڈیش بورڈ میں **غیر فعال کریں** کی طرح۔ اس سائٹ کا پلگ اِن اس لائسنس کی جانچ تب تک روک دیتا ہے جب تک اسے دوبارہ فعال
نہ کیا جائے۔ اسٹور کے اپنے ڈیٹا کو ہاتھ نہیں لگایا جاتا۔

```bash
curl -s -X POST https://empora-api.aoneahsan.com/api/v1/sites/9031/deactivate \
  -H "Authorization: Bearer $EMPORA_KEY"
```

جواب میں وہ سائٹ ⁦`"is_active": false`⁩ کے ساتھ آتی ہے۔ پہلے سے غیر فعال سائٹ کو غیر فعال کرنے سے کچھ نہیں بدلتا، اور
جواب وہی آتا ہے۔

## پلان اور بلنگ {#plan}

### `GET /plan` {#get-plan}

اس کے لیے **پلان اور بلنگ، پڑھنا** (`plan:read`) چاہیے۔

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/plan \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "plan": "professional",
    "status": "active",
    "current_period_end": "2026-12-21T09:14:03+00:00",
    "cancel_at_period_end": false,
    "pending_plan": null
  }
}
```

جس اکاؤنٹ پر کوئی پیڈ پلان نہ ہو، اس کا جواب ⁦`"status": "none"`⁩ ہوتا ہے، ساتھ اس کا پلان، عموماً `free`۔
`pending_plan` پلان کی اس تبدیلی کا نام بتاتا ہے جو بعد میں لاگو ہونے کے لیے پہلے سے طے ہو چکی ہو، اور ایسی کوئی تبدیلی
نہ ہو تو یہ `null` ہوتا ہے۔ کارڈ کی تفصیلات یہاں کبھی نہیں ہوتیں؛ وہ Polar کے پاس ہیں۔

## اسٹور کنکشنز {#stores}

پڑھنے کے لیے **اسٹور کنکشنز، پڑھنا** (`stores:read`) چاہیے۔

### `GET /stores` {#get-stores}

آپ کے ڈیش بورڈ سے جڑے اسٹورز، نئے سے پرانے کی ترتیب میں۔

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/stores \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 311,
      "name": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "status": "connected",
      "last_sync_at": "2026-11-21T08:00:11+00:00",
      "last_sync_status": "ok",
      "totals": { "orders": 12, "revenue": 340.5 },
      "created_at": "2026-03-14T16:41:09+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`totals` میں وہ خلاصہ اعداد ہوتے ہیں جو جائزہ کے صفحے پر اس اسٹور کے لیے نظر آتے ہیں، صرف اعداد اور زیادہ سے زیادہ 20،
اور پہلی بار سنک ہونے سے پہلے یہ `null` ہوتا ہے۔ کون سے اعداد آئیں گے، یہ اس پر منحصر ہے کہ اسٹور نے کیا بتایا۔ کسی خریدار
کا نام، ای میل یا اس کے بارے میں کوئی اور چیز اس فیلڈ میں نہیں جا سکتی: جو چیز عدد نہ ہو، وہ نکال دی جاتی ہے۔ WooCommerce
کی وہ کلیدیں جو Empora کنکشن کے لیے رکھتی ہے، کسی جواب میں کبھی نہیں ہوتیں۔

### `GET /stores/{id}` {#get-store}

ایک اسٹور کنکشن، اسی شکل میں۔

### `PATCH /stores/{id}` {#rename-store}

اس کے لیے **اسٹور کنکشنز، کنکشن کا نام بدلنا** (`stores:write`) چاہیے۔ صرف Empora پر نام بدلتا ہے؛ اسٹور کو خود ہاتھ
نہیں لگایا جاتا۔

```bash
curl -s -X PATCH https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "Harbour Tea, wholesale"}'
```

نام 1 سے 120 حروف کا ہوتا ہے، اور اس میں سے ہر HTML نکال دیا جاتا ہے۔ جواب میں کنکشن اپنے نئے نام کے ساتھ آتا ہے۔

### `DELETE /stores/{id}` {#disconnect-store}

اس کے لیے **اسٹور کنکشنز، اسٹور منقطع کرنا** (`stores:delete`) چاہیے۔ یہ کچھ منقطع نہیں کرتا۔ یہ درخواست کرتا ہے، اور
جواب میں `202` کے ساتھ آپ کے لیے ایک لنک دیتا ہے:

```bash
curl -s -X DELETE https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "ref": "rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "status": "waiting",
    "kind": "store",
    "asked_by": "Monthly sales sheet",
    "preview": {
      "store": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "connected_at": "2026-03-14T16:41:09+00:00"
    },
    "confirm_url": "https://empora.aoneahsan.com/dashboard/confirm/rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "expires_at": "2026-11-21T09:24:03+00:00",
    "note": "Nothing happens unless you say yes here."
  }
}
```

## ہٹانے کی درخواستیں آپ کا انتظار کرتی ہیں {#removals-wait-for-you}

کسی کلید یا اسسٹنٹ کا مانگا ہوا ہٹانا صرف ایک درخواست ہے۔ Empora میں سائن اِن ہو کر `confirm_url` کھولیں، اور پڑھیں
کہ کیا جائے گا اور کیا رہے گا:

- **کیا جائے گا:** اس اسٹور اور آپ کے ڈیش بورڈ کے درمیان کنکشن، WooCommerce کی وہ کلیدیں جو Empora اس کے لیے رکھتی ہے
  (ہمیشہ کے لیے مٹا دی جاتی ہیں)، اور جائزہ کے صفحے پر اس کے مجموعے۔
- **کیا رہے گا:** آپ کا اسٹور، اپنے آرڈرز، گاہکوں اور پروڈکٹس کے ساتھ؛ اس پر Empora پلگ اِن؛ اور آپ کا لائسنس۔

پھر **منقطع کریں** یا **جڑا رہنے دیں** چنیں۔ نہ کلید آپ کی طرف سے جواب دے سکتی ہے، نہ کوئی اسسٹنٹ۔ درخواست 10 منٹ تک
رہتی ہے؛ اس کے بعد اس کی میعاد ختم ہو جاتی ہے اور کچھ نہیں بدلتا۔ جو درخواستیں ابھی انتظار میں ہوں، وہ دوسری ایپس کے سب
سے اوپر بھی نظر آتی ہیں۔

### `GET /removals/{ref}` {#get-removal}

اس اکاؤنٹ کی بھیجی ہوئی کسی درخواست کا جواب آیا یا نہیں۔ کوئی بھی کلید اسے کال کر سکتی ہے۔

| `status` | مطلب |
|---|---|
| `waiting` | ابھی کسی نے جواب نہیں دیا، اور 10 منٹ پورے نہیں ہوئے |
| `done` | آپ نے ہاں کہی، اور اسٹور منقطع ہو گیا |
| `kept` | آپ نے انکار کیا۔ کچھ نہیں بدلا |
| `gone` | آپ نے ہاں کہی، مگر کنکشن پہلے ہی ختم ہو چکا تھا |
| `expired` | 10 منٹ کے اندر کسی نے جواب نہیں دیا۔ کچھ نہیں بدلا |

## API کبھی کیا نہیں دیتی {#what-the-api-never-serves}

- لائسنس کلیدیں، اور اسٹور کنکشن کے پیچھے WooCommerce کی کلیدیں۔
- آپ کے خریداروں یا آرڈرز کے بارے میں کچھ بھی۔ وہ آپ کے اسٹور پر رہتے ہیں، اور API کا ان تک کوئی روٹ نہیں۔
- کارڈ کی تفصیلات یا آپ کا Google سائن اِن۔
- کسی اور شخص کے لائسنس، سائٹس یا اسٹورز۔
- اس صفحے کی تین تبدیلیوں کے علاوہ اکاؤنٹ کی کوئی تبدیلی: نہ نیا لائسنس، نہ پلان کی تبدیلی، نہ اکاؤنٹ مٹانا۔
