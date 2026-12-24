---
id: wholesale
title: "تھوک: تجارتی کردار اور ان کی اپنی قیمتیں"
sidebar_label: "تھوک"
description: "منظور شدہ تجارتی گاہکوں کو ان کی اپنی قیمتیں دیں: رعایت اور ٹیکس چھوٹ والے تھوک کے کردار، اور ہر کردار کی پروڈکٹ قیمتیں مقدار کے درجوں کے ساتھ۔"
keywords:
  - woocommerce wholesale
  - b2b pricing
  - trade prices
  - quantity tiers
format: md
---
## جائزہ {#overview}

تھوک ماڈیول منظور شدہ تجارتی گاہکوں کو ان کی اپنی قیمتیں دیتا ہے۔ یہ تھوک کے کردار بناتا ہے، ہر ایک کی رعایت اور اختیاری ٹیکس چھوٹ کے ساتھ؛ ہر پروڈکٹ اور کردار کی قیمتیں مقدار کے درجوں کے ساتھ رکھتا ہے؛ WooCommerce کی قیمت پر فلٹر لگاتا ہے تاکہ سائن اِن تھوک گاہک تھوک کی قیمت دیکھے اور ادا کرے؛ اور B2B درخواستیں لیتا ہے جنہیں ایڈمن منظور کرتا ہے۔

یہ ان اسٹورز کے لیے ہے جو ایک ہی کیٹلاگ سے عام لوگوں اور تاجروں دونوں کو بیچتے ہیں۔

## دستیابی {#availability}

| آئٹم | قدر |
| --- | --- |
| ماڈیول کلید | `wholesale` |
| درجہ | پریمیم |
| حق کی کلید | `wholesale` |
| ایڈمن ٹیب | `wholesale`، **وفاداری اور گاہک** کے تحت |
| آن ہونے کا آپشن | `aiowc_module_enabled_wholesale` (آن کرنے تک آف) |
| REST نیم اسپیس | `aiowc/v1` |

ماڈیول آن کرنے پر نیچے دیے گئے تین ٹیبلز بنتے ہیں، طے شدہ قدریں محفوظ ہوتی ہیں اور قیمتوں کے سنک کا کام `aiowc-wholesale` گروپ میں Action Scheduler سے شیڈول ہوتا ہے۔ آف کرنے پر وہ منسوخ ہو جاتا ہے۔

## ترتیبات {#settings}

ایک ہی آپشن کی قطار `aiowc_ws_settings` میں محفوظ۔

| محفوظ ہونے والی کلید | طے شدہ | مطلب |
| --- | --- | --- |
| `enable_registration` | `true` | B2B درخواستیں قبول کریں۔ |
| `registration_approval` | `true` | درخواست `pending` حالت میں آتی ہے؛ یہ آف ہو تو فوراً منظور ہو جاتی ہے۔ |
| `min_order_amount` | `0` | پورے اسٹور کی کم سے کم آرڈر رقم؛ کردار کی اپنی بھی ہو سکتی ہے۔ |
| `hide_prices_guests` | `false` | سائن اِن نہ ہونے والے وزیٹرز سے قیمتیں چھپائیں اور خریداری روکیں۔ |
| `tax_exempt_roles` | `[]` | وہ کردار جنہیں کارٹ میں VAT سے چھوٹ ہے۔ |

## کردار، قیمتیں اور قواعد {#roles-prices-and-rules}

تین تصورات، اسی ترتیب سے جس میں قیمت نکالتے وقت انہیں دیکھا جاتا ہے:

1. **مقدار کے درجے والی پروڈکٹ قیمت** — پروڈکٹ، ویری ایشن، کردار اور کم سے کم مقدار والی قطار۔ کارٹ کی مقدار کے لیے بہترین قطار جیتتی ہے۔
2. **زمرے کا قاعدہ** — کردار پر `category_discount` قسم کی قطار، جس کے JSON میں `category_ids`، `discount_type` اور `discount_value` ہوتے ہیں۔ ہر ملنے والا قاعدہ دیکھا جاتا ہے اور بہترین قیمت جیتتی ہے۔
3. **کردار کی اپنی رعایت** — `percentage` یا `fixed`، پروڈکٹ کی عام قیمت پر۔ صفر رعایت والا کردار کچھ نہیں بدلتا۔

تینوں میں سے جو پہلے قیمت دے وہی استعمال ہوتی ہے؛ کوئی نہ دے تو گاہک عام قیمت ادا کرتا ہے۔

تھوک کا گاہک وہ WordPress صارف ہے جس کی تھوک کی حالت `approved` ہو اور جسے کوئی کردار ملا ہو۔ درخواستیں، منظوریاں اور انکار سب ٹیبل کے بجائے user meta میں درج ہوتے ہیں۔

## ایڈمن اسکرین {#admin-screen}

**تھوک** ٹیب اپنی قیمتوں والے تجارتی کردار اور منظوری کے منتظر گاہک تین ذیلی ٹیبز میں دکھاتا ہے: **کردار**، **رجسٹریشنز** اور **ترتیبات**۔

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

تمام روٹس ⁦`aiowc/v1`⁩ پر ہیں اور ⁦`{ success, data, message }`⁩ کی شکل میں جواب دیتے ہیں۔ سب کے لیے `manage_woocommerce` ضروری ہے — کوکی سے تصدیق شدہ درخواستوں پر REST nonce بھی — سوائے رجسٹریشن کے ان دو روٹس کے جن پر الگ لکھا ہے۔

### کردار {#roles}

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/wholesale/roles` | کرداروں کی فہرست۔ | – |
| POST | `/wholesale/roles` | کردار بنائیں؛ `discount_type`، `discount_value`، `min_order_amount`، `tax_exempt` قبول ہیں۔ | `role_key`, `name` |
| PUT / PATCH / POST | `/wholesale/roles/{id}` | کردار بدلیں۔ | `id` |
| DELETE | `/wholesale/roles/{id}` | کردار حذف کریں۔ | `id` |

### قیمتیں اور قواعد {#prices-and-rules}

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/wholesale/prices` | قیمتیں، `product_id` اور `role_id` کے فلٹر کے ساتھ۔ | – |
| POST | `/wholesale/prices` | قیمت کی ایک قطار بنائیں یا بدلیں، `variation_id` اور `min_quantity` کے ساتھ۔ | `product_id`, `role_id`, `price` |
| DELETE | `/wholesale/prices/{id}` | قیمت کی قطار حذف کریں۔ | `id` |
| GET | `/wholesale/rules` | قواعد، `role_id` کے فلٹر کے ساتھ۔ | – |
| POST | `/wholesale/rules` | قاعدہ بنائیں۔ | `role_id`, `rule_type`, `rule_data` |
| PUT / PATCH / POST | `/wholesale/rules/{id}` | قاعدہ بدلیں۔ | `id` |
| DELETE | `/wholesale/rules/{id}` | قاعدہ حذف کریں۔ | `id` |

### رجسٹریشنز، جائزہ اور ترتیبات {#registrations-overview-and-settings}

| میتھڈ | راستہ | مقصد | اجازت | لازمی آرگومنٹس |
| --- | --- | --- | --- | --- |
| POST | `/wholesale/register` | درخواست بھیجیں، کمپنی کا نام، ٹیکس ID، فون، پتا اور پیغام کے ساتھ۔ | سائن اِن صارف | `role_id` |
| GET | `/wholesale/register/status` | بلانے والے کی اپنی درخواست کی حالت۔ | سائن اِن صارف | – |
| GET | `/wholesale/registrations` | نظرثانی کی منتظر درخواستیں۔ | `manage_woocommerce` | – |
| POST | `/wholesale/registrations/{user_id}/approve` | درخواست منظور کریں اور مانگا گیا کردار دیں۔ | `manage_woocommerce` | `user_id` |
| POST | `/wholesale/registrations/{user_id}/reject` | ایک کو مسترد کریں، اختیاری `reason` کے ساتھ۔ | `manage_woocommerce` | `user_id` |
| GET | `/wholesale/overview` | ایڈمن کے جائزے کی گنتیاں۔ | `manage_woocommerce` | – |
| GET | `/wholesale/settings` | اوپر والی ترتیبات پڑھیں۔ | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wholesale/settings` | اوپر والی ترتیبات بدلیں۔ | `manage_woocommerce` | – |

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

| ہُک | ترجیح | ماڈیول کیا کرتا ہے |
| --- | --- | --- |
| `woocommerce_product_get_price` | 99 | تھوک کی قیمت لگاتا ہے۔ |
| `woocommerce_product_get_regular_price` | 99 | تھوک گاہک کے لیے عام قیمت بدلتا ہے۔ |
| `woocommerce_product_variation_get_price` | 99 | ویری ایشنز کے لیے بھی یہی۔ |
| `woocommerce_product_variation_get_regular_price` | 99 | ویری ایشنز کے لیے بھی یہی۔ |
| `woocommerce_get_price_html` | 99 | دکھائی جانے والی قیمت بدلتا ہے۔ |
| `woocommerce_get_price_html` | 100 | `hide_prices_guests` آن ہو تو مہمانوں سے قیمت چھپاتا ہے۔ |
| `woocommerce_is_purchasable` | 100 | اسی ترتیب پر مہمانوں کی خریداری روکتا ہے۔ |
| `woocommerce_before_calculate_totals` | 99 | کارٹ پر تھوک کی قیمتیں لگاتا ہے۔ |
| `woocommerce_check_cart_items` | 10 | کم سے کم آرڈر رقم لازم کرتا ہے۔ |
| `woocommerce_cart_totals_before_order_total` اور `woocommerce_review_order_before_order_total` | 10 | دکھاتا ہے کہ گاہک کی کتنی بچت ہوئی۔ |
| `woocommerce_customer_is_vat_exempt` | 10 | کردار کی ٹیکس چھوٹ لگاتا ہے۔ |
| `woocommerce_cart_item_name` | 10 | کارٹ کی قطار پر تھوک کی قیمت کا نشان لگاتا ہے۔ |
| `woocommerce_account_menu_items` | 10 | «میرا اکاؤنٹ» میں تھوک کی رجسٹریشن کا صفحہ شامل کرتا ہے۔ |
| `woocommerce_account_wholesale-register_endpoint` | 10 | وہ صفحہ دکھاتا ہے۔ |
| `woocommerce_register_form` | 10 | رجسٹریشن فارم میں تھوک کے خانے شامل کرتا ہے۔ |
| `woocommerce_created_customer` | 10 | رجسٹریشن کے وقت بھیجی گئی تھوک کی درخواست پر عمل کرتا ہے۔ |
| `wp_loaded` | 10 | رجسٹریشن کے الگ فارم کا بھیجا ہوا ڈیٹا سنبھالتا ہے۔ |

رجسٹریشن کا ہینڈلر `wp-admin` کے اندر رجسٹر نہیں ہوتا؛ قیمت اور کارٹ کے ہینڈلرز ہمیشہ ہوتے ہیں۔

## ڈیٹا بیس اسکیما {#database-schema}

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_wholesale_roles` | کردار: کلید (منفرد)، نام، رعایت کی قسم اور قدر، کم سے کم آرڈر رقم، ٹیکس چھوٹ کا نشان، فعال ہونے کا نشان۔ |
| `{prefix}aiowc_wholesale_prices` | پروڈکٹ کی قیمتیں: پروڈکٹ، ویری ایشن، کردار، قیمت، کم سے کم مقدار۔ اس مجموعے پر منفرد۔ |
| `{prefix}aiowc_wholesale_rules` | کردار کے قواعد: قسم، JSON ڈیٹا، فعال ہونے کا نشان، ترجیح۔ |

درخواست کا ڈیٹا، مانگا گیا کردار، منظوری کی حالت اور مسترد ہونے کی وجہ **user meta** میں رہتے ہیں، ٹیبل میں نہیں۔

## پس منظر کے کام {#background-jobs}

| ہُک | وقفہ | گروپ | کام |
| --- | --- | --- | --- |
| `aiowc_wholesale_price_sync` | 6 گھنٹے | `aiowc-wholesale` | ویری ایبل پروڈکٹ کی کردار والی قیمت اس کی ان ویری ایشنز پر لکھتا ہے جن کی اپنی نہ ہو، اور وہ قیمتیں حذف کرتا ہے جن کی پروڈکٹ یا ویری ایشن ہٹ چکی ہو۔ |

## حق کی حدیں {#entitlement-limits}

`wholesale` صرف آن یا آف کا حق ہے، کرداروں، قیمتوں یا تھوک گاہکوں پر کوئی حد نہیں۔ عددی حدیں اسٹور کی ترتیبات ہیں: پورے اسٹور اور ہر کردار کی کم سے کم آرڈر رقم۔

## حالت کی جانچ {#health-check}

ٹیبلز موجود نہ ہوں یا WooCommerce غیر فعال ہو تو ماڈیول انتباہ دیتا ہے۔ ورنہ وہ بتاتا ہے کہ سب معمول کے مطابق کام کر رہا ہے۔

## معلوم کمیاں {#known-gaps}

- پروڈکٹ کی تھوک کی قیمت رکھنے کی اسکرین نہیں، اس لیے قیمتیں سیدھی ⁦`/wholesale/prices`⁩ پر بھیجنی پڑتی ہیں۔
- `rule_type` ٹیبل میں آزاد متن ہے اور بنانے والا روٹ ہر قدر قبول کرتا ہے، مگر قیمت نکالتے وقت صرف `category_discount` دیکھا جاتا ہے۔ کسی اور قسم کا قاعدہ محفوظ ہوتا ہے مگر کبھی استعمال نہیں ہوتا۔
