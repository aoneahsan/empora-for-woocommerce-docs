---
id: rest-api
title: "اندرونی REST روٹس: ڈیش بورڈ اور پلگ اِن"
sidebar_label: "REST API"
description: "Empora ڈیش بورڈ کے اپنے اکاؤنٹ روٹس اور پلگ اِن کی اندرونی aiowc/v1 REST نیم اسپیس کا حوالہ، اور یہ کہ آپ کی اسکرپٹس کے لیے پبلک API کہاں ہے۔"
keywords:
  - empora rest api
  - woocommerce plugin rest
  - laravel api
  - empora public api
sidebar_position: 3
---

# REST API

Empora کی دو REST سطحیں ہیں: **بیک اینڈ اکاؤنٹ/بلنگ API** (Laravel) اور **پلگ اِن کی اندرونی REST نیم اسپیس** (WordPress)۔

:::note یہ کس کے لیے ہے
یہ ڈویلپرز اور انٹیگریشن بنانے والوں کے لیے حوالہ جاتی نوٹس ہیں۔ اسٹور کے روزمرہ انتظام کے لیے انہیں براہِ راست کال کرنے کی ضرورت نہیں — یہ کام ایڈمن UI اور ڈیش بورڈ خود کرتے ہیں۔
:::

## بیک اینڈ اکاؤنٹ API (Laravel) {#backend-account-api-laravel}

بیس URL: `https://empora-api.aoneahsan.com/api`۔ تمام روٹس `v1` کے ورژن کے تحت ہیں۔

:::tip اپنی اسکرپٹس کے لیے پبلک API استعمال کریں
اس حصے کے روٹس Empora ڈیش بورڈ کے لیے ہیں اور ان کے لیے ڈیش بورڈ کا اپنا سائن اِن چاہیے۔ کسی اسکرپٹ، اسسٹنٹ یا اپنے سرور
سے اپنے لائسنس، سائٹس، پلان اور اسٹور کنکشنز پڑھنے کے لیے [رسائی کلید](../developers/access-keys.md) کے ساتھ
[پبلک API](../developers/api.md) استعمال کریں۔ اس کا ہر روٹ دستاویزات میں درج ہے، یہ OpenAPI میں بیان کی گئی ہے، اور صرف
انہی چیزوں تک پہنچتی ہے جن کی اجازت کلید کو دی گئی ہو۔
:::

### سائن اِن {#auth}

ڈیش بورڈ میں سائن اِن Google سے ہوتا ہے؛ ای میل اور پاس ورڈ سے سائن اِن نہیں ہوتا۔

| میتھڈ | پاتھ | مقصد |
|---|---|---|
| `POST` | ⁦`/v1/auth/google`⁩ | Google سے سائن اِن۔ |
| `POST` | ⁦`/v1/auth/logout`⁩ | یہ سائن اِن ختم کرنا۔ |
| `GET` | ⁦`/v1/auth/user`⁩ | موجودہ صارف کی پروفائل۔ |
| `PATCH` | ⁦`/v1/auth/user`⁩ | پروفائل اپڈیٹ کرنا۔ |

### لائسنس (اکاؤنٹ تک محدود، ٹوکن ضروری) {#licenses-account-scoped-token-required}

| میتھڈ | پاتھ | مقصد |
|---|---|---|
| `GET` | ⁦`/v1/user/licenses`⁩ | آپ کے لائسنس کی فہرست۔ |
| `GET` | ⁦`/v1/user/licenses/{id}`⁩ | ایک لائسنس + جڑی ہوئی سائٹس۔ |
| `POST` | ⁦`/v1/user/licenses/{id}/deactivate-site`⁩ | کسی جڑی ہوئی سائٹ کو آزاد کرنا۔ |

### سبسکرپشن (ٹوکن ضروری) {#subscription-token-required}

| میتھڈ | پاتھ | مقصد |
|---|---|---|
| `GET` | ⁦`/v1/user/subscription`⁩ | موجودہ سبسکرپشن کی صورتِ حال — پلان، حالت اور تجدید کی تاریخ۔ |

:::note چیک آؤٹ Empora اکاؤنٹ کی سائٹ پر ہوتا ہے
پلگ اِن کی یہ REST نیم اسپیس ادائیگیاں نہیں لیتی۔ پلان [Empora کے قیمتوں کے صفحے](/pricing) سے خریدیں، جو
Polar کا ہوسٹ کیا گیا چیک آؤٹ کھولتا ہے۔ اوپر والا سبسکرپشن اینڈ پوائنٹ آپ کے اکاؤنٹ کا نتیجے میں بننے والا پلان اور
حالت بتاتا ہے، تاکہ دیکھا جا سکے کہ کسی لائسنس کو کن چیزوں کا حق ہے۔
:::

### اپڈیٹس اور ہیلتھ {#updates--health}

| میتھڈ | پاتھ | مقصد |
|---|---|---|
| `GET` | ⁦`/v1/updates/check`⁩ | پریمیم پلگ اِن کی اپڈیٹ کی جانچ۔ |
| `GET` | ⁦`/health`⁩ | سروس چل رہی ہے یا نہیں۔ |
| `GET` | ⁦`/health/detailed`⁩ | تفصیلی ہیلتھ (درخواستوں کی حد کے ساتھ)۔ |

**پلگ اِن کے لیے بنے لائسنس اینڈ پوائنٹس** (⁦`/v1/licenses/activate`⁩، ⁦`/validate`⁩، ⁦`/deactivate`⁩) کی دستاویزات الگ سے [لائسنس API کے حوالے](/reference/license-api) میں ہیں۔

## پلگ اِن کی اندرونی REST (WordPress) {#plugin-internal-rest-wordpress}

WordPress کے اندر پلگ اِن **`aiowc/v1`** نیم اسپیس کے تحت روٹس رجسٹر کرتا ہے۔ ہر آن ماڈیول اپنے اینڈ پوائنٹس شامل کرتا ہے، جنہیں React ایڈمن استعمال کرتا ہے۔ مثال کے طور پر ای میل آٹومیشن ماڈیول ایسے روٹس فراہم کرتا ہے:

```
GET    /wp-json/aiowc/v1/email-automation/overview
GET    /wp-json/aiowc/v1/email-automation/templates
POST   /wp-json/aiowc/v1/email-automation/templates
GET    /wp-json/aiowc/v1/email-automation/workflows
POST   /wp-json/aiowc/v1/email-automation/workflows/{id}/toggle
POST   /wp-json/aiowc/v1/email-automation/send-test
GET    /wp-json/aiowc/v1/email-automation/diagnostics
```

یہ اندرونی روٹس WordPress کی نانس/کوکی تصدیق اور `manage_woocommerce` اختیار کی جانچ استعمال کرتے ہیں۔ یہ ایڈمن UI کے لیے ہیں؛ ان کا ٹھیک ٹھیک مجموعہ اس پر منحصر ہے کہ کون سے ماڈیولز آن ہیں۔

## متعلقہ {#related}

- [ڈویلپرز کے لیے Empora](../developers/index.md): پبلک API، اسسٹنٹس، ویب ہُکس اور دو مرحلہ تصدیق سے سائن اِن
- [لائسنس API](/reference/license-api)
- [آرکیٹیکچر](/reference/architecture)
