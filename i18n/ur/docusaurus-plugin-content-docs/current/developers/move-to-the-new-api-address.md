---
id: move-to-the-new-api-address
title: "نئے API پتے پر منتقل ہوں"
sidebar_label: "نیا API پتہ"
description: "Empora API اب api.emporacommerce.com پر ہے۔ پرانا پتہ اب بھی جواب دیتا ہے۔ اپنے اسٹورز، اسکرپٹس اور اسسٹنٹس میں کیا اور کب بدلنا ہے، یہاں پڑھیں۔"
sidebar_position: 8
keywords:
  - empora api address
  - empora-api.aoneahsan.com
  - api.emporacommerce.com
last_update:
  date: 2026-12-24
---

# نئے API پتے پر منتقل ہوں

**24 دسمبر 2026 کو Empora API `https://api.emporacommerce.com` پر منتقل ہو گیا۔** اس سے پہلے کا پتہ، `https://empora-api.aoneahsan.com`، اب بھی ہر درخواست کا جواب دیتا ہے، اس لیے پچھلے مہینے ترتیب دیے گئے اسٹور کا لائسنس اور اپ ڈیٹس آج بھی چلتے ہیں۔

ہم پرانا پتہ ایک دن بند کرنے کا ارادہ رکھتے ہیں۔ یہ تبھی ہوگا جب پورا ایک مہینہ کسی نے اسے استعمال نہ کیا ہو۔ تب تک، اگر آپ کی کوئی چیز اسے استعمال کر رہی ہو تو آپ کا ڈیش بورڈ آپ کو بتاتا ہے۔

## کیا بدلتا ہے {#what-changes}

| کہاں استعمال ہوتا ہے | پرانا پتہ | نیا پتہ |
|---|---|---|
| API | `https://empora-api.aoneahsan.com/api/v1` | `https://api.emporacommerce.com/api/v1` |
| اسسٹنٹس (MCP) | `https://empora-api.aoneahsan.com/mcp` | `https://api.emporacommerce.com/mcp` |
| پلگ اِن کی لائسنس اور اپ ڈیٹ کی جانچ | `https://empora-api.aoneahsan.com/api` | `https://api.emporacommerce.com/api` |

لائسنس کلیدیں، رسائی کلیدیں اور ویب ہُک کے راز ویسے ہی رہتے ہیں۔ ویب ہُک بھی نہیں بدلتے: Empora آپ کو کال کرتا ہے اور ہر پیغام پر اسی طرح دستخط کرتا ہے۔

## آپ کے اسٹورز {#stores}

Empora پلگ اِن اپ ڈیٹ کریں۔ 1.0.0 کے بعد کا ورژن خود ہی نیا پتہ استعمال کرتا ہے، آپ کو کچھ لکھنا نہیں پڑتا۔ اگر آپ کی `wp-config.php` میں `AIOWC_LICENSE_API_URL` درج ہے تو اسے `https://api.emporacommerce.com/api` کر دیں۔

اگر آپ کا فائر وال صرف فہرست میں دیے گئے پتوں کی اجازت دیتا ہے تو اس میں `api.emporacommerce.com` شامل کریں۔ ہر اسٹور اپ ڈیٹ ہونے تک پرانا پتہ بھی فہرست میں رکھیں۔

## آپ کی اسکرپٹس {#scripts}

پتہ بدلیں، کلید وہی رکھیں:

```bash
curl https://api.emporacommerce.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

## آپ کے اسسٹنٹس {#assistants}

Claude، ChatGPT، Claude Code یا Cursor میں Empora کو منقطع کریں، پھر `https://api.emporacommerce.com/mcp` سے دوبارہ جوڑیں۔ ہر ایک کے مراحل [اسسٹنٹس](./assistants.md#connecting) میں ہیں۔

## کیسے معلوم ہو کہ کام ہو گیا؟ {#check}

پرانے پتے کے ہر جواب میں ایک `Deprecation` ہیڈر ہوتا ہے، اور ایک `Link` ہیڈر جس میں نئے پتے پر وہی راستہ ہوتا ہے۔ نیا پتہ ان میں سے کوئی نہیں بھیجتا۔ پرانے پتے پر آخری درخواست کے 30 دن بعد ڈیش بورڈ کا نوٹس ہٹ جاتا ہے۔
