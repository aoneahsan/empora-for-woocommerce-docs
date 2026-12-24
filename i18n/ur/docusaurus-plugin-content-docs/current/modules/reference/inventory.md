---
id: inventory
title: "انوینٹری کا جدید انتظام"
description: "WooCommerce کا اسٹاک ہر پروڈکٹ کے بجائے ہر مقام پر گنیں، ٹریک کی گئی منتقلی سے مقامات کے درمیان لے جائیں، اور اسٹاک کی ہر تبدیلی کا آڈٹ لاگ رکھیں۔"
keywords:
  - woocommerce multi location stock
  - inventory transfers
  - stock audit log
  - low stock alerts
format: md
---
## جائزہ {#overview}

انوینٹری کا جدید انتظام اسٹاک کو صرف پروڈکٹ کے بجائے ہر مقام کے حساب سے گنتا ہے۔ جس اسٹور کا اسٹاک ایک سے زیادہ جگہ ہو — دکان اور گودام، کئی شاخیں — اسے ہر مقام کا الگ عدد، مقامات کے درمیان اپنے مراحل والی منتقلی، ہر تبدیلی کا وجہ سمیت آڈٹ لاگ، اور کم اسٹاک کی روزانہ ای میل ملتی ہے۔

یہ ایک پریمیم ماڈیول ہے۔ لائسنس میں `inventory` شامل ہونے کے بعد اسے **⁦Empora⁩ ← ماڈیولز** میں آن کریں؛ آن کرنے پر اس کے تین ٹیبلز بنتے ہیں اور ترتیبات محفوظ ہوتی ہیں۔

ڈبا اسکین کر کے پروڈکٹ ڈھونڈنے کے لیے [بارکوڈ اور SKU کا انتظام](/modules/reference/barcode) شامل کریں۔ یہ ہر پروڈکٹ یا ویری ایشن کا ایک کوڈ محفوظ کرتا ہے اور اسکین سے پروڈکٹ ڈھونڈتا ہے۔

## دستیابی {#availability}

| آئٹم | قدر |
| --- | --- |
| ماڈیول کلید | `inventory` |
| درجہ | پریمیم |
| حق کی کلید | `inventory` |
| ایڈمن ٹیب | `inventory`، **آپریشنز** کے تحت |
| آن ہونے کا آپشن | `aiowc_module_enabled_inventory` (آن کرنے تک آف) |
| REST نیم اسپیس | `aiowc/v1` |

## ترتیبات {#settings}

آپشن کی ایک ہی قطار `aiowc_iv_settings` میں محفوظ۔ سابقہ ایک پرانے سابقے سے بدلا گیا جو انوائسنگ ماڈیول کے ذخیرے سے ٹکراتا تھا؛ موجودہ انسٹالیشنز کے ہر کلید کے آپشنز اپ گریڈ کے بعد پہلی درخواست پر کاپی ہو جاتے ہیں۔

| محفوظ ہونے والی کلید | طے شدہ | مطلب |
| --- | --- | --- |
| `enable_multi_location` | `true` | ہر مقام پر اسٹاک گنیں۔ |
| `enable_transfers` | `true` | مقامات کے درمیان اسٹاک کی منتقلی کی اجازت دیں۔ |
| `enable_audit_log` | `true` | اسٹاک کی ہر تبدیلی ریکارڈ کریں۔ |
| `enable_low_stock_alerts` | `true` | کم اسٹاک کی ای میل بھیجیں۔ |
| `low_stock_threshold` | `5` | وہ تعداد جس پر یا جس سے کم پر پروڈکٹ کم اسٹاک شمار ہو۔ |
| `alert_email` | سائٹ ایڈمن کا ای میل | کم اسٹاک کی ای میل کہاں جائے۔ |
| `show_location_stock` | `false` | پروڈکٹ صفحے پر ہر مقام کا اسٹاک دکھائیں۔ |
| `show_stock_status_label` | `true` | دکان کی فہرست میں اسٹاک کا بیج دکھائیں۔ |
| `enable_auto_sync` | `true` | سنک کا کام چلنے دیں۔ |
| `sync_interval` | `hourly` | `hourly`، `twicedaily` یا `daily`؛ کوئی اور قدر ہو تو ہر گھنٹے۔ |

## ایڈمن اسکرین {#admin-screen}

**انوینٹری** ٹیب میں پانچ ذیلی ٹیبز ہیں، اور کھلا ہوا ٹیب URL میں رہتا ہے: **جائزہ**، **مقامات**، **آڈٹ لاگز**، **منتقلیاں** اور **ترتیبات**۔ پانچوں نیچے دیے گئے روٹس بلاتے ہیں۔

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

`rest_api_init` پر `InventoryRest` انہیں رجسٹر کرتا ہے، اور یہ REST معاہدے کی فائل میں درج ہیں۔ ہر ایک پر `manage_woocommerce` کی مشترکہ اجازت کی جانچ ہے، جو کوکی سے تصدیق شدہ درخواستوں پر REST nonce بھی دیکھتی ہے۔ پلگ اِن کے زیادہ تر حصے کے برعکس یہ روٹس اپنا ڈیٹا مشترکہ جواب کی شکل میں لپیٹے بغیر سیدھا دیتے ہیں — [معلوم کمیاں](#known-gaps) دیکھیں۔

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/inventory/summary` | جائزے کے اعداد۔ | – |
| GET | `/inventory/locations` | مقامات کی فہرست؛ `active_only` قبول کرتا ہے۔ | – |
| POST | `/inventory/locations` | مقام بنائیں؛ پتا، رابطہ، `is_default`، `is_active`، `priority` قبول کرتا ہے۔ | `name` |
| GET | `/inventory/locations/{id}` | مقام پڑھیں۔ | `id` |
| PUT | `/inventory/locations/{id}` | مقام بدلیں۔ | `id` |
| DELETE | `/inventory/locations/{id}` | مقام حذف کریں۔ | `id` |
| GET | `/inventory/logs` | آڈٹ لاگ؛ `product_id`، `location_id`، `change_type`، `start_date`، `end_date`، `limit`، `offset` قبول کرتا ہے۔ | – |
| POST | `/inventory/sync` | اسٹاک کی سنک ابھی چلائیں۔ | – |
| GET | `/inventory/low-stock` | کسی حد پر یا اس سے کم اسٹاک والی پروڈکٹس؛ `threshold`، `limit` قبول کرتا ہے۔ | – |
| POST | `/inventory/products/{product_id}/adjust` | اسٹاک بدلیں؛ `reason` اور `location_id` قبول کرتا ہے۔ | `product_id`, `quantity` |
| GET | `/inventory/products/{product_id}/history` | ایک پروڈکٹ کے اسٹاک کی تاریخ؛ `limit` قبول کرتا ہے۔ | `product_id` |
| GET | `/inventory/transfers` | منتقلیوں کی فہرست؛ `status`، `limit`، `offset` قبول کرتا ہے۔ | – |
| POST | `/inventory/transfers` | منتقلی بنائیں؛ `notes` قبول کرتا ہے۔ | `from_location_id`, `to_location_id`, `product_id`, `quantity` |
| GET | `/inventory/transfers/{id}` | منتقلی پڑھیں۔ | `id` |
| POST | `/inventory/transfers/{id}/ship` | منتقلی کو راستے میں قرار دیں۔ | `id` |
| POST | `/inventory/transfers/{id}/complete` | منتقلی مکمل کریں۔ | `id` |
| POST | `/inventory/transfers/{id}/cancel` | منتقلی منسوخ کریں؛ `reason` قبول کرتا ہے۔ | `id` |
| GET | `/inventory/settings` | اوپر والی ترتیبات پڑھیں۔ | – |
| POST | `/inventory/settings` | اوپر والی ترتیبات بدلیں۔ | – |

منتقلی `pending`، `in_transit`، `completed` اور `cancelled` سے گزرتی ہے؛ صرف زیر التوا یا راستے میں موجود منتقلی منسوخ ہو سکتی ہے۔

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

ماڈیول آن ہونے اور لائسنس میں حق ہونے پر ⁦`registerHooks()`⁩ انہیں جوڑتا ہے۔

| ہُک | ارادہ |
| --- | --- |
| `woocommerce_product_set_stock` | اسٹاک کی تبدیلی ریکارڈ کرتا ہے۔ |
| `woocommerce_variation_set_stock` | ویری ایشن کے اسٹاک کی تبدیلی ریکارڈ کرتا ہے۔ |
| `woocommerce_order_status_changed` | آرڈر کی حالت بدلنے سے اسٹاک میں آنے والی کمی بیشی ریکارڈ کرتا ہے۔ |
| `admin_init` | ترتیبات رجسٹر کرتا ہے۔ |
| `woocommerce_get_stock_html` | اسٹاک کا پیغام بدلتا ہے۔ |
| `woocommerce_after_add_to_cart_form` | ہر مقام کا اسٹاک دکھاتا ہے۔ |
| `woocommerce_before_shop_loop_item_title` | فہرست میں اسٹاک کا بیج دکھاتا ہے۔ |
| `manage_product_posts_columns` اور `manage_product_posts_custom_column` | پروڈکٹس کی فہرست میں اسٹاک کا کالم شامل کرتا ہے۔ |
| `wp_enqueue_scripts` | اسٹاک دکھانے کی فائلیں لوڈ کرتا ہے۔ |

## ڈیٹا بیس اسکیما {#database-schema}

ماڈیول آن ہونے پر `Schema/DatabaseSchema.php` بناتی ہے۔

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_inventory_locations` | مقامات: نام، کوڈ، پتا، رابطہ، طے شدہ ہونے کا نشان، فعال ہونے کا نشان، ترجیح۔ |
| `{prefix}aiowc_inventory_logs` | اسٹاک کی تبدیلیاں: پروڈکٹ، مقام، تبدیلی کی قسم اور وجہ۔ |
| `{prefix}aiowc_inventory_transfers` | مقامات کے درمیان منتقلیاں، اپنی حالت کے ساتھ۔ |

## پس منظر کے کام {#background-jobs}

ماڈیول آن ہونے پر رجسٹر ہوتے ہیں اور آف ہونے پر شیڈول سے ہٹ جاتے ہیں۔

| ہُک | شیڈول | ارادہ |
| --- | --- | --- |
| `aiowc_inventory_low_stock_alerts` | روزانہ | کم اسٹاک والی 100 تک پروڈکٹس `alert_email` پر ای میل کرتا ہے۔ `enable_low_stock_alerts` آف ہو تو فوراً واپس آ جاتا ہے۔ |
| `aiowc_inventory_stock_sync` | `sync_interval` کے مطابق | اسٹاک کی مقدار کی تصدیق کرتا ہے اور پرانی منتقلیاں نمٹاتا ہے۔ `enable_auto_sync` آف ہو تو فوراً واپس آ جاتا ہے۔ |
| `aiowc_inventory_cleanup` | روزانہ | 90 دن سے پرانی لاگ قطاریں اور 180 دن سے پرانی مکمل یا منسوخ منتقلیاں حذف کرتا ہے۔ دونوں مدتیں کام میں مقرر ہیں۔ |

## حق کی حدیں {#entitlement-limits}

یہ صرف آن یا آف کا ایک حق ہے: `inventory` کے بغیر ماڈیول مقفل رہتا ہے اور اوپر دی گئی کوئی چیز لوڈ نہیں ہوتی۔ کوڈ میں مقامات، منتقلیوں یا لاگ کی قطاروں پر لائسنس کی کوئی حد نہیں۔

## معلوم کمیاں {#known-gaps}

ماڈیول کے REST روٹس صرف ڈیٹا دیتے ہیں، جبکہ باقی پلگ اِن جواب کو ایک مشترکہ شکل میں لپیٹتا ہے۔ ان اینڈ پوائنٹس کو پڑھنے والے کلائنٹ کو سیدھے ڈیٹا کی توقع رکھنی چاہیے۔

ماڈیول آف کرنے پر اس کے کام شیڈول سے ہٹ جاتے ہیں مگر تینوں ٹیبلز اور ان کی قطاریں باقی رہتی ہیں، اس لیے آف کر کے دوبارہ آن کرنے پر اسٹاک کی تاریخ محفوظ ملتی ہے۔
