---
id: multi-currency
title: "کئی کرنسیاں: مزید کرنسیوں میں قیمتیں"
sidebar_label: "کئی کرنسیاں"
description: "کئی کرنسیوں میں بیچیں: شیڈول پر شرحِ تبادلہ، ہر کرنسی کی گولائی اور اضافہ، ہر پروڈکٹ کی مقررہ قیمت، وزیٹر کا مقام پہچاننا اور گیٹ وے کی پابندیاں۔"
keywords:
  - woocommerce multi currency
  - currency switcher
  - exchange rates
  - geolocation currency
format: md
---
## جائزہ {#overview}

کئی کرنسیاں ماڈیول سے اسٹور کئی کرنسیوں میں قیمت دکھا سکتا اور ادائیگی لے سکتا ہے۔ کرنسی ایک محفوظ قطار ہے جس میں اس کی علامت، فارمیٹ، شرحِ تبادلہ، گولائی اور اختیاری اضافہ ہوتا ہے، اور جہاں بھی WooCommerce قیمت دکھاتا ہے، ماڈیول اسے تبدیل کرتا ہے۔

بات صرف تبدیلی کی نہیں۔ کرنسی وزیٹر کے مقام سے **پہچانی** جا سکتی ہے اور گاہک اسے بدل سکتا ہے، کسی خاص کرنسی میں کسی خاص پروڈکٹ کی **مقررہ قیمت** تبدیلی کی جگہ لے سکتی ہے، پیمنٹ گیٹ ویز ہر کرنسی کے لیے محدود کیے جا سکتے ہیں، اور چنی ہوئی کرنسی منظم ڈیٹا اور کینونیکل URL میں بھی آتی ہے، تاکہ سرچ انجن کو ایک اور گاہک کو دوسری کرنسی نہ دکھے۔

شرحیں شیڈول پر ایک شرحِ تبادلہ فراہم کنندہ سے آتی ہیں، اور ہر بار کی شرح تاریخ کے ٹیبل میں رکھی جاتی ہے۔

یہ ان اسٹورز کے لیے ہے جو سرحد پار بیچتے ہیں۔

## دستیابی {#availability}

| آئٹم | قدر |
| --- | --- |
| ماڈیول کلید | `multi_currency` |
| درجہ | پریمیم |
| حق کی کلید | `multi_currency` |
| ایڈمن ٹیب | `multi-currency` |
| آن ہونے کا آپشن | `aiowc_module_enabled_multi_currency` (آن کرنے تک آف) |
| REST نیم اسپیس | `aiowc/v1` |

ماڈیول آن کرنے پر نیچے دیے گئے تین ٹیبلز بنتے ہیں اور شرح کی تازہ کاری اور تاریخ کی صفائی کے کام شیڈول ہوتے ہیں۔

⁦`registerHooks()`⁩ خود لائسنس کی جانچ نہیں کرتا؛ ماڈیول رجسٹری اسے بلانے سے پہلے حق کی جانچ ایک ہی جگہ کر لیتی ہے۔

## ترتیبات {#settings}

`aiowc_mc_` سابقے کے تحت محفوظ۔ سب سے اہم ترتیب `rate_provider` ہے، جس کی طے شدہ قدر **`open_exchange_rates`** ہے۔

## کرنسیاں {#currencies}

| خانہ | مطلب |
| --- | --- |
| `code`, `name`, `symbol` | کرنسی، اس کا نام اور علامت۔ |
| `symbol_position` | `left`، `right`، `left_space` یا `right_space`۔ |
| `decimal_separator`, `thousand_separator`, `decimals` | رقم کیسے لکھی جاتی ہے۔ |
| `exchange_rate`, `rate_updated_at` | بنیادی کرنسی کے مقابلے میں شرح، دس اعشاریہ مقامات تک، اور کب مقرر ہوئی۔ |
| `is_default`, `is_enabled`, `priority` | کون سی کرنسی بنیادی ہے، کون سی پیش کی جاتی ہیں، اور کس ترتیب سے۔ |
| `rounding_type`, `rounding_value` | `none`، `up`، `down` یا `nearest`، اور وہ اکائی جس تک گول کیا جائے۔ |
| `pricing_markup` | تبدیلی پر شامل ہونے والا فیصد، بیرونِ ملک بیچنے کا خرچ پورا کرنے کے لیے۔ |
| `flag_emoji` | کرنسی بدلنے کے مینو میں نظر آنے والا جھنڈا۔ |

گولائی اور اضافہ ہی کچی تبدیلی کو مناسب قیمت بناتے ہیں — تبدیل ہو کر آنے والا 18.47 حساب کے نتیجے کے بجائے 18.99 دکھایا جا سکتا ہے۔

## شرحِ تبادلہ {#exchange-rates}

دو فراہم کنندگان موجود ہیں: **Open Exchange Rates** (طے شدہ) اور **ExchangeRate-API**۔

🔴 **دونوں کو API کلید چاہیے، اور کسی کے ساتھ کلید نہیں آتی۔** کلید خالی ہو تو فراہم کنندہ خود کو غیر کنفیگر شدہ بتاتا ہے، اس لیے کلید کے بغیر شیڈول شدہ تازہ کاری کچھ نہیں لاتی۔ یہ خرابی نہیں — ماڈیول پھر بھی کام کرتا ہے، کیونکہ ہر کرنسی کی شرح `PUT /multi-currency/rates/{currency}` یا ایڈمن اسکرین سے ہاتھ سے مقرر ہو سکتی ہے۔ کلید کے بغیر اسٹور کو جو نہیں ملتا وہ شرح کی **خودکار** تازہ کاری ہے۔

لائی گئی ہر شرح اپنے فراہم کنندہ اور وقت کے ساتھ تاریخ کے ٹیبل میں لکھی جاتی ہے، تاکہ پرانی تبدیلی کی وضاحت ہو سکے۔ تاریخ کو اس کا اپنا کام صاف کرتا ہے۔

## مقررہ قیمتیں {#fixed-prices}

تبدیلی کی جگہ ہر پروڈکٹ اور کرنسی کی اپنی قیمت لے سکتی ہے: مقررہ قیمت کی قطار میں ایک کرنسی میں ایک پروڈکٹ یا ویری ایشن کی عام قیمت، سیل قیمت اور سیل کی مدت ہوتی ہے۔ جہاں مقررہ قیمت ہو، تبدیلی کے بجائے وہی استعمال ہوتی ہے؛ اسٹور اسی طرح تبدیل شدہ کے بجائے گول مقامی قیمت رکھتا ہے۔

## پیمنٹ گیٹ ویز {#payment-gateways}

گیٹ ویز ہر کرنسی کے لیے الگ کنفیگر ہو سکتے ہیں، اور `woocommerce_available_payment_gateways` پر اسی کے مطابق فلٹر لگتا ہے — یعنی جو گیٹ وے چنی ہوئی کرنسی میں وصولی نہ کر سکے وہ چیک آؤٹ کے آخر میں ناکام ہونے کے بجائے پیش ہی نہیں کیا جاتا۔

## پہچاننا اور بدلنا {#detection-and-switching}

گاہک کی کرنسی 30 دن تک رہنے والی کوکی میں رکھی جاتی ہے۔ اسے مقام سے پہچانا، گاہک کو تجویز کیا، یا واضح طور پر بدلا جا سکتا ہے — ہر ایک کا اپنا عوامی روٹ ہے۔ کرنسی بدلنے کا مینو ویجٹ اور `[aiowc_currency_switcher]` شارٹ کوڈ دونوں صورتوں میں ملتا ہے۔

## SEO کا انتظام {#seo-handling}

ماڈیول `get_canonical_url`، `woocommerce_structured_data_product`، اور Yoast کے `wpseo_canonical` اور `wpseo_sitemap_entry` سے جڑتا ہے۔ مقصد یہ ہے کہ کرالر ہر بار مختلف قیمت کے بجائے ایک ہی کینونیکل صفحہ اور یکساں منظم ڈیٹا دیکھے۔

## ایڈمن اسکرین {#admin-screen}

**کئی کرنسیاں** ٹیب کرنسیوں کا انتظام کرتا ہے — بنانا، ترمیم، اجتماعی عمل، طے شدہ کرنسی چننا — جائزہ دکھاتا ہے، شرح کے فراہم کنندگان اور ان کی کنفیگریشن کی حالت بتاتا ہے، ہاتھ سے شرح مقرر کرتا ہے، شرحیں تازہ کراتا ہے، ہر کرنسی کی شرح کی تاریخ دکھاتا ہے، ہر پروڈکٹ کی مقررہ قیمتیں سنبھالتا ہے، اور ہر کرنسی کے لیے گیٹ ویز کی دستیابی طے کرتا ہے۔

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

تمام روٹس ⁦`aiowc/v1`⁩ پر ہیں اور ⁦`{ success, data, message }`⁩ کی شکل میں جواب دیتے ہیں۔

### ایڈمن کے روٹس — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| میتھڈ | راستہ | مقصد |
| --- | --- | --- |
| GET / POST | `/multi-currency/currencies` | کرنسیوں کی فہرست اور نئی کرنسی بنانا۔ |
| GET / PATCH / PUT / POST / DELETE | `/multi-currency/currencies/{id}` | ایک کرنسی کا انتظام کریں۔ |
| POST | `/multi-currency/currencies/{id}/set-default` | کسی کرنسی کو بنیادی بنائیں۔ |
| POST | `/multi-currency/currencies/bulk` | ایک ساتھ کئی پر کام کریں۔ |
| GET | `/multi-currency/overview` | کنفیگریشن کا خلاصہ۔ |
| GET | `/multi-currency/providers` | شرح کے فراہم کنندگان اور ہر ایک کنفیگر ہے یا نہیں۔ |
| PATCH / PUT / POST | `/multi-currency/rates/{currency}` | ہاتھ سے شرح مقرر کریں۔ |
| GET | `/multi-currency/rates/history` | ایک کرنسی کی پچھلی شرحیں۔ |
| POST | `/multi-currency/rates/update` | شرحیں ابھی لائیں۔ |
| GET / POST | `/multi-currency/products/{product_id}/prices` | مقررہ قیمتیں پڑھیں اور لکھیں۔ |
| DELETE | `/multi-currency/products/{product_id}/prices/{currency}` | مقررہ قیمت ہٹائیں۔ |
| GET | `/multi-currency/gateways` | ہر کرنسی کے لیے گیٹ ویز کی دستیابی۔ |
| PATCH / PUT / POST | `/multi-currency/gateways/{gateway_id}` | گیٹ وے کا موڈ مقرر کریں۔ |
| GET / PATCH / PUT / POST | `/multi-currency/settings` | ترتیبات پڑھیں اور بدلیں۔ |

### اسٹور فرنٹ کے روٹس — عوامی، ریٹ لمٹ کے ساتھ {#storefront-routes--public-rate-limited}

| میتھڈ | راستہ | مقصد |
| --- | --- | --- |
| GET | `/public/currencies` | پیش کی جانے والی کرنسیاں۔ |
| GET | `/public/currency` | وزیٹر کی موجودہ کرنسی۔ |
| POST | `/public/currency/switch` | کرنسی بدلیں (`code`)۔ |
| POST | `/public/currency/detect` | مقام سے کرنسی پہچانیں۔ |
| GET | `/public/currency/suggest` | بدلے بغیر کرنسی تجویز کریں۔ |
| GET | `/public/currency/gateways` | موجودہ کرنسی میں کون سے گیٹ ویز چلتے ہیں۔ |
| GET | `/public/convert` | ایک قیمت تبدیل کریں (`price`)۔ |
| POST | `/public/convert/batch` | کئی قیمتیں ایک ساتھ تبدیل کریں (`prices`)۔ |

ایک ساتھ والا روٹ اس لیے ہے کہ کیٹلاگ کا صفحہ ہر پروڈکٹ کی الگ درخواست کے بجائے ایک ہی درخواست میں تبدیل ہو جائے۔

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

| حصہ | ہُکس |
| --- | --- |
| کرنسی | `woocommerce_currency`, `woocommerce_currency_symbol`, `wc_price_args` |
| پروڈکٹ کی قیمت | `woocommerce_product_get_price`، `_get_regular_price`، `_get_sale_price`، ان کے تین `product_variation_get_*` متبادل، `woocommerce_variation_prices`، `woocommerce_get_variation_prices_hash` |
| ڈسپلے | `woocommerce_get_price_html`, `woocommerce_cart_item_price`, `_cart_item_subtotal` |
| کارٹ | `woocommerce_before_calculate_totals`, `woocommerce_before_cart`, `woocommerce_add_to_cart_fragments`, `woocommerce_widget_shopping_cart_before_buttons` |
| چیک آؤٹ | `woocommerce_before_checkout_form`, `_checkout_process`, `_checkout_create_order`, `_checkout_order_created` |
| گیٹ ویز | `woocommerce_available_payment_gateways` |
| شپنگ | `woocommerce_package_rates` |
| کوپنز | `woocommerce_coupon_get_amount` |
| آرڈر | `woocommerce_admin_order_data_after_billing_address`, `woocommerce_email_order_meta_fields` |
| SEO | `get_canonical_url`, `woocommerce_structured_data_product`, `wpseo_canonical`, `wpseo_sitemap_entry` |
| دیگر | `widgets_init`، `wp_head`، `wp_enqueue_scripts`، `wp_ajax_aiowc_get_mini_cart` اور اس کا `nopriv` متبادل |

ویری ایشن کی قیمتوں کے **ہیش** کا فلٹر اہم ہے: اس کے بغیر WooCommerce ایک کرنسی کی ویری ایشن قیمتیں کیش کر کے سب کو وہی دکھاتا۔

## ڈیٹا بیس اسکیما {#database-schema}

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_currencies` | کرنسیاں: کوڈ، نام، علامت اور اس کی جگہ، ہندسوں کے جداکار اور اعشاریہ، شرح اور کب مقرر ہوئی، طے شدہ اور آن ہونے کے نشان، ترجیح، گولائی، اضافہ، جھنڈا۔ |
| `{prefix}aiowc_exchange_rate_history` | لائی گئی ہر شرح: کرنسی، بنیادی کرنسی، شرح، فراہم کنندہ اور وقت۔ |
| `{prefix}aiowc_currency_fixed_prices` | ہر پروڈکٹ اور ہر کرنسی کی اپنی قیمت: عام اور سیل قیمت اور سیل کی مدت۔ |

## پس منظر کے کام {#background-jobs}

| ہُک | کام |
| --- | --- |
| `aiowc_multi_currency_rate_update` | کنفیگر کیے گئے فراہم کنندہ سے شرحیں لاتا ہے۔ |
| `aiowc_multi_currency_history_cleanup` | شرحوں کی تاریخ صاف کرتا ہے۔ |

یہ Action Scheduler پر چلتے ہیں۔ ماڈیول اپنے وقفے رجسٹر کرتا ہے — ہر گھنٹے، دن میں دو بار، روزانہ اور ہفتہ وار — اس لیے تازہ کاری کی رفتار مقرر نہیں بلکہ اسٹور کی پسند ہے۔

## ڈویلپرز کے لیے ایکشن ہُکس {#action-hooks-for-integrators}

| ہُک | مقصد |
| --- | --- |
| `aiowc_currency_changed` | وزیٹر نے کرنسی بدلی۔ |
| `aiowc_multi_currency_order_created` | آرڈر بنا، اس کرنسی کے ساتھ جس میں دیا گیا۔ |
| `aiowc_mini_cart_fragments` | فلٹر — منی کارٹ کے وہ حصے بدلیں جنہیں ماڈیول تازہ کرتا ہے۔ |
| `aiowc_track_event`, `aiowc_capture_error` | ماڈیول کے مراحل اور پکڑے گئے ایررز۔ |

یہ ماڈیول `aiowc_get_enabled_currencies` اور `aiowc_get_exchange_rate` **فراہم بھی کرتا ہے**، جنہیں [گفٹ کارڈز اور اسٹور کریڈٹ](/modules/reference/gift-cards) کارڈ کی قیمت گاہک کی کرنسی میں بتانے کے لیے پڑھتا ہے۔

## حق کی حدیں {#entitlement-limits}

`multi_currency` صرف آن یا آف کا حق ہے، کرنسیوں، شرحوں یا مقررہ قیمتوں کی تعداد پر کوئی حد نہیں۔

## حالت کی جانچ {#health-check}

ٹیبلز موجود نہ ہوں یا WooCommerce غیر فعال ہو تو ماڈیول انتباہ دیتا ہے، ورنہ بتاتا ہے کہ وہ معمول کے مطابق کام کر رہا ہے۔

## معلوم کمیاں {#known-gaps}

- **شرح کی خودکار تازہ کاری کے لیے دو میں سے ایک فراہم کنندہ کی API کلید چاہیے، اور کوئی کلید ساتھ نہیں آتی۔** کلید کے بغیر شیڈول شدہ کام کچھ نہیں لاتا اور شرحیں خاموشی سے آخری مقرر کردہ قدر پر رہتی ہیں۔ شرحیں ہاتھ سے مقرر کریں یا کلید شامل کریں۔ فراہم کنندگان کی فہرست کا اینڈ پوائنٹ بتاتا ہے کہ کون سا کنفیگر ہے، اس لیے یہ جانچا جا سکتا ہے۔
- ماڈیول پروڈکٹ کی قیمتوں پر وہی WooCommerce ہُکس استعمال کرتا ہے جو قیمتوں کے دو ماڈیولز کرتے ہیں۔ کئی کرنسیاں کو [متحرک قیمتیں](/modules/reference/dynamic-pricing) یا [متحرک قیمتوں کے قواعد](/modules/reference/dynamic-pricing-rules) کے ساتھ چلانے کا مطلب ہے کہ کئی فلٹرز ایک ہی قیمت بدلتے ہیں، اور نتیجہ فلٹرز کی ترتیب پر منحصر ہوتا ہے۔
- اضافہ اور گولائی ہر کرنسی کے لیے ہیں، ہر پروڈکٹ یا زمرے کے لیے نہیں، اس لیے اسٹور صرف ان آئٹمز پر اضافہ نہیں لگا سکتا جنہیں باہر بھیجنا مہنگا ہے۔
