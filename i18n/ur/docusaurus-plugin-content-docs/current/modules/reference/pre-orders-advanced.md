---
id: pre-orders-advanced
title: "پری آرڈرز (جدید)"
description: "اسٹاک آنے سے پہلے WooCommerce پروڈکٹ بیچیں: چیک آؤٹ پر پیشگی رقم لیں، ہر پری آرڈر کو اس کی اپنی حالتوں میں دیکھیں، اور اجرا پر باقی رقم وصول کریں۔"
keywords:
  - woocommerce pre-orders
  - deposit payment
  - balance capture
  - release date
format: md
---
## کیا کرنا ہے {#goal}

پروڈکٹ کو اسٹاک میں آنے سے پہلے بیچیں، چیک آؤٹ پر پیشگی رقم لیں، اور پروڈکٹ جاری ہونے پر باقی رقم وصول کریں۔ پری آرڈر کا ریکارڈ گاہک کے آرڈر سے بنتا ہے، اپنی حالت سے ٹریک ہوتا ہے، اور ایک شیڈول شدہ کام اسٹور کے موجودہ WooCommerce پیمنٹ گیٹ وے سے حساب پورا کرتا ہے۔

## درجہ اور حق {#tier-and-entitlement}

| خانہ | قدر |
| --- | --- |
| درجہ | پریمیم |
| حق کی کلید | `pre-orders-advanced` |
| ایڈمن ٹیب | `pre-orders` |
| ماڈیول کلید | `pre-orders-advanced` |
| ترتیبات کا سابقہ | `aiowc_po_` |

ہُکس صرف تب رجسٹر ہوتے ہیں جب `aiowc_module_enabled_pre-orders-advanced` درست ہو اور لائسنس `pre-orders-advanced` کے حق کی اجازت دے۔

## کوڈ کیا کرتا ہے {#what-the-code-does}

- پروڈکٹ کے دو میٹا خانے اسے پری آرڈر قرار دیتے ہیں اور دستیابی کی متوقع تاریخ دیتے ہیں۔
- پری آرڈر والی پروڈکٹ `woocommerce_product_is_in_stock` سے خود کو اسٹاک میں بتاتی ہے، اس لیے اسٹاک نہ ہونے پر بھی خریدی جا سکتی ہے، اور پروڈکٹ کے خلاصے میں بیج دکھاتی ہے۔
- آرڈر پر عمل ہونے پر اس کا ہر پری آرڈر آئٹم ایک ریکارڈ بن جاتا ہے جس میں پروڈکٹ، ویری ایشن، گاہک، آرڈر، پیشگی رقم کی قسم اور مقدار، پروڈکٹ کی قیمت اور دستیابی کی تاریخ ہوتی ہے۔
- باقی رقم کے لیے آرڈر والے گیٹ وے کا گاہک کا طے شدہ محفوظ WooCommerce پیمنٹ ٹوکن لیا جاتا ہے اور اسی گیٹ وے کا اپنا `process_payment` بلایا جاتا ہے۔ پلگ اِن کے ساتھ ادائیگی کا کوئی اپنا فراہم کنندہ نہیں آتا؛ یہ وہی گیٹ وے چلاتا ہے جو اسٹور کے پاس پہلے سے ہے۔
- جو وصولی نہ ہو سکے وہ پری آرڈر کو وجہ کے ساتھ `failed` قرار دیتی ہے — `wc_unavailable`، `order_missing`، `no_customer_or_gateway`، `no_token`، `gateway_unavailable`، `gateway_failed` یا `exception`۔
- ہر پری آرڈر کی گاہک کو بھیجی گئی اطلاعات کا لاگ، `wp_mail` سے بھیجی گئی۔ اقسام: `confirmation`، `reminder`، `charge_due`، `charged`، `shipping_soon`، `shipped` اور `failed`۔
- ایک شارٹ کوڈ جس سے گاہک اپنے پری آرڈرز کی حالت دیکھ سکتا ہے۔

## ترتیبات {#settings}

`ModuleSettings` سے `aiowc_po_` سابقے کے ساتھ پڑھی جاتی ہیں؛ طے شدہ قدریں `PreOrdersAdvancedModule::DEFAULTS` ہیں۔ ترتیبات کا اینڈ پوائنٹ صرف یہی چھ کلیدیں قبول کرتا ہے۔

| ترتیب | طے شدہ | مطلب |
| --- | --- | --- |
| `enable_pre_orders` | `true` | پری آرڈر کے رویے کا مرکزی سوئچ |
| `require_deposit` | `false` | پوری قیمت کے بجائے پیشگی رقم لی جائے یا نہیں |
| `deposit_type` | `percentage` | `deposit_amount` کیسے پڑھا جاتا ہے |
| `deposit_amount` | `50.0` | پیشگی رقم، قسم کے مطابق فیصد یا مقررہ رقم |
| `auto_charge_on_release` | `true` | روزانہ کا وصولی کا کام باقی رقم خودکار وصول کرے یا نہیں |
| `notify_before_days` | `7` | دستیابی کی تاریخ سے کتنے دن پہلے یاد دہانی بھیجی جائے |

## پروڈکٹ کے خانے {#product-fields}

`woocommerce_product_options_advanced` پر WooCommerce کے پروڈکٹ ایڈیٹر میں دکھائے جاتے اور `woocommerce_process_product_meta` پر محفوظ ہوتے ہیں۔ محفوظ کرنے والا کوڈ `edit_product` جانچتا ہے اور WooCommerce پر چھوڑنے کے بجائے پروڈکٹ میٹا کے nonce کی خود تصدیق کرتا ہے۔

| میٹا کلید | خانہ | مطلب |
| --- | --- | --- |
| `_aiowc_po_enabled` | پری آرڈر آن کریں (چیک باکس) | `yes` یا `no` کی صورت محفوظ |
| `_aiowc_po_availability` | دستیابی کی تاریخ (`YYYY-MM-DD`) | اجرا کی متوقع تاریخ |

## ایڈمن اسکرین {#admin-screen}

ایڈمن ٹیب `pre-orders`۔ یہ پری آرڈرز حالت کے حساب سے دکھاتا ہے اور ہر ریکارڈ کے وہ عمل پیش کرتا ہے جو REST میں ہیں — وصولی، منسوخی، تکمیل اور اطلاع بھیجنا — ساتھ ترتیبات کا فارم۔

## ڈیٹا بیس اسکیما {#database-schema}

`Schema/PreOrdersSchema.php` اسکیما ورژن `1.0.0` پر بناتی ہے۔

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_pre_orders` | پری آرڈر کیے گئے ہر آئٹم کی ایک قطار: پیشگی رقم، باقی واجب رقم، حالت اور دستیابی کی تاریخ |
| `{prefix}aiowc_pre_order_notifications` | پری آرڈر کی بھیجی گئی اطلاعات کا لاگ |

## REST اینڈ پوائنٹس {#rest-endpoints}

نیم اسپیس ⁦`aiowc/v1`⁩۔ تمام جوابات مشترکہ شکل میں آتے ہیں۔

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس | اجازت |
| --- | --- | --- | --- | --- |
| GET | `/pre-orders` | پری آرڈرز کی فہرست، `status` کے فلٹر کے ساتھ، صفحہ وار | — | انتظام |
| POST | `/pre-orders` | پری آرڈر کا ریکارڈ بنائیں | `product_id`, `order_id` | انتظام |
| GET | `/pre-orders/{id}` | ایک پری آرڈر پڑھیں | `id` | اپنا ریکارڈ یا انتظام |
| POST | `/pre-orders/{id}/charge` | باقی رقم ابھی وصول کریں | `id` | انتظام |
| POST | `/pre-orders/{id}/cancel` | پری آرڈر منسوخ کریں | `id` | انتظام |
| POST | `/pre-orders/{id}/fulfill` | پری آرڈر کو مکمل قرار دیں | `id` | انتظام |
| POST | `/pre-orders/{id}/notify` | دی گئی `type` کی ایک اطلاع بھیجیں | `id`, `type` | انتظام |
| GET | `/pre-orders/my` | سائن اِن گاہک کے پری آرڈرز | — | سائن اِن |
| GET | `/pre-orders/settings` | ترتیبات پڑھیں | — | انتظام |
| PUT / PATCH / POST | `/pre-orders/settings` | ترتیبات بدلیں | — | انتظام |

`POST /pre-orders` یہ بھی قبول کرتا ہے: `variation_id`، `user_id`، `deposit_type`، `deposit_amount`، `product_price` اور `availability_date`۔

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

| ہُک | ترجیح | اثر |
| --- | --- | --- |
| `woocommerce_product_options_advanced` | طے شدہ | پروڈکٹ کے دونوں خانے دکھاتا ہے |
| `woocommerce_process_product_meta` | 10 | پروڈکٹ کے دونوں خانے محفوظ کرتا ہے |
| `woocommerce_product_is_in_stock` | 10 | پری آرڈر پروڈکٹ کو اسٹاک میں بتاتا ہے |
| `woocommerce_single_product_summary` | 24 | پری آرڈر کا بیج دکھاتا ہے |
| `woocommerce_checkout_order_processed` | 30 | آرڈر کے آئٹمز سے پری آرڈر کے ریکارڈ بناتا ہے |

### شارٹ کوڈ {#shortcode}

| شارٹ کوڈ | مقصد |
| --- | --- |
| `[aiowc_pre_order_status]` | موجودہ گاہک کے پری آرڈر کی حالت دکھاتا ہے |

کوئی بلاک رجسٹر نہیں ہوتا۔

### جاری ہونے والے ایکشنز {#emitted-actions}

| کام | کب چلتا ہے |
| --- | --- |
| `aiowc_pre_order_charged` | باقی رقم وصول ہو گئی، یا وصول کرنے کو کچھ باقی نہ تھا |
| `aiowc_track_event` جہاں `pre_order_charged` | گیٹ وے سے وصولی کامیاب ہو |

## پس منظر کے کام {#background-jobs}

دونوں WordPress کے cron شیڈولر پر روزانہ چلتے ہیں۔

| ہُک | مقصد |
| --- | --- |
| `aiowc_pre_orders_charge` | `auto_charge_on_release` آن ہو تو جاری ہو چکے پری آرڈرز کی باقی رقم وصول کرتا ہے |
| `aiowc_pre_orders_notify` | اجرا کی تاریخ سے `notify_before_days` دن پہلے دستیابی کی یاد دہانیاں بھیجتا ہے |

## حق کی حدیں {#entitlement-limits}

`pre-orders-advanced` کا حق پورے ماڈیول کو کھولتا ہے۔ ماڈیول کے کوڈ میں پری آرڈر پروڈکٹس یا ریکارڈز کی تعداد پر کوئی حد نہیں۔

## متعلقہ دستاویزات {#related-documentation}

- [ماڈیولز کا آرکیٹیکچر](/reference/architecture)
