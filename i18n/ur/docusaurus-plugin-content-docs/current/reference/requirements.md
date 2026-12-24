---
id: requirements
title: ضروریات اور ہم آہنگی
description: "Empora کو درکار ورژنز: WordPress 6.6، WooCommerce 8.0 اور PHP 8.1 یا نیا، ساتھ HPOS سے ہم آہنگی، ملٹی سائٹ، براؤزر سپورٹ اور ہوسٹنگ کے نوٹس۔"
keywords:
  - empora requirements
  - woocommerce hpos compatible
  - php 8.1 woocommerce
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# ضروریات اور ہم آہنگی

## کم از کم ورژن {#minimum-versions}

| جزو | کم از کم | نوٹس |
|---|---|---|
| WordPress | {compatibility.wordpressMinimum} | کم از کم ورژن کے لیے پلگ اِن کا ہیڈر دیکھیں۔ |
| WooCommerce | {compatibility.woocommerceMinimum} | انسٹال اور فعال ہونا ضروری ہے۔ {compatibility.woocommerceTestedUpTo} تک ٹیسٹ کیا گیا۔ |
| PHP | {compatibility.phpMinimum} | 8.2 یا 8.3 تجویز کردہ۔ |

ان میں سے کسی بھی حد سے نیچے پلگ اِن اپنے ماڈیولز فعال نہیں کرتا۔ پلگ اِن کو فعال ہونے دینے سے پہلے WordPress خود
WordPress اور PHP کی ضروریات جانچتا ہے؛ WooCommerce کی جانچ Empora لوڈ ہوتے وقت کرتی ہے، اور WooCommerce کے موجود نہ
ہونے یا بہت پرانا ہونے پر Empora سائٹ توڑنے کے بجائے ایک ایڈمن نوٹس کے ساتھ غیر متحرک رہتی ہے۔

## HPOS (ہائی پرفارمنس آرڈر اسٹوریج) {#hpos-high-performance-order-storage}

Empora **HPOS کے ساتھ مکمل ہم آہنگی** کا اعلان کرتی ہے۔ WooCommerce کی ہائی پرفارمنس آرڈر اسٹوریج اور Empora ایک ساتھ چلائی جا سکتی ہیں؛ جہاں آرڈرز کا ڈیٹا شامل ہو، وہاں پلگ اِن براہِ راست پوسٹ میٹا تک جانے کے بجائے WooCommerce کی CRUD/ڈیٹا APIs استعمال کرتا ہے۔ اس کی تصدیق **⁦WooCommerce⁩ ← حالت** میں کی جا سکتی ہے — وہاں Empora خود کو HPOS کے ساتھ ہم آہنگ درج کرتی ہے۔

## ہوسٹنگ کے نوٹس {#hosting-notes}

- **باہر جانے والے HTTPS** کی اجازت ہونا ضروری ہے، تاکہ پلگ اِن فعال کرنے اور جانچ کے لیے لائسنس/اپڈیٹ سرور تک پہنچ سکے۔
- عام WooCommerce ہوسٹنگ (PHP {compatibility.phpMinimum} یا نیا، MySQL یا MariaDB) کافی ہے۔ بنیادی حصے کو PHP کی کوئی خاص ایکسٹینشن نہیں چاہیے؛ تصاویر یا بارکوڈز بنانے والے کچھ ماڈیولز وہاں بہتر کام کرتے ہیں جہاں تصاویر کی عام ایکسٹینشنز موجود ہوں۔
- بڑے کیٹلاگ کے لیے PHP کو اجتماعی کاموں (اجتماعی ترمیم، امپورٹ/ایکسپورٹ) کے لیے کافی میموری دیں۔

## ملٹی سائٹ {#multisite}

Empora عام سنگل سائٹ پر چلتی ہے۔ WordPress ملٹی سائٹ پر اسے کسی بھی دوسرے WooCommerce پلگ اِن کی طرح ہر سائٹ پر الگ سے فعال کریں؛ لائسنس میں سائٹس کی گنتی سائٹ URL کے حساب سے ہوتی ہے۔

## براؤزر سپورٹ (ایڈمن) {#browser-support-admin}

ایڈمن پینل ایک جدید React ایپلیکیشن ہے اور موجودہ، خود اپڈیٹ ہونے والے براؤزرز کے لیے بنایا گیا ہے (تازہ ترین Chrome، Firefox، Safari، Edge)۔

## متعلقہ {#related}

- [انسٹالیشن](/getting-started/installation)
- [آرکیٹیکچر](/reference/architecture)
