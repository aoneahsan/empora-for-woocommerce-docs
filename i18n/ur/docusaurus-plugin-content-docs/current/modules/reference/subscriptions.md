---
id: subscriptions
title: "سبسکرپشنز: WooCommerce میں بار بار بلنگ"
sidebar_label: "سبسکرپشنز"
description: "آزمائشی مدت، سائن اپ فیس، شیڈول شدہ تجدید، درج شدہ دوبارہ کوششوں، حالتوں کے محفوظ نظام اور گاہک کے اپنے انتظام کے ساتھ بار بار بلنگ۔"
keywords:
  - woocommerce subscriptions
  - recurring payments
  - subscription renewals
  - payment retries
format: md
---
## جائزہ {#overview}

سبسکرپشنز ماڈیول سبسکرپشن پروڈکٹ کی قسم اور وہ پورا نظام شامل کرتا ہے جو بار بار کی ادائیگی چلاتا رہتا ہے: بلنگ کی مدت اور وقفہ، اختیاری مفت آزمائش، اختیاری سائن اپ فیس، اور اگلی ادائیگی کی تاریخ جس پر تجدید کا کام چلتا ہے۔

تجدید نیا WooCommerce آرڈر بناتی ہے اور محفوظ گیٹ وے ٹوکن سے ادائیگی لیتی ہے۔ ناکام ہونے پر سبسکرپشن بس رک نہیں جاتی — **دوبارہ کوششوں کا شیڈول** مزید کوششیں کرتا ہے، ہر ایک اپنے نتیجے اور گیٹ وے کے جواب کے ساتھ درج ہوتی ہے، اس لیے ناکامی کا صرف ایک نتیجہ نہیں، پوری تاریخ ہوتی ہے۔

حالت کی ہر تبدیلی وجہ اور کرنے والے کے ساتھ اپنے لاگ میں لکھی جاتی ہے، اور حالتیں آزادانہ نہیں بلکہ ایک جانچ سے گزر کر بدلتی ہیں۔

گاہک اپنے اکاؤنٹ سے اپنی سبسکرپشنز خود سنبھالتے ہیں: منسوخ کرنا، روکنا، دوبارہ شروع کرنا، اور چلتی سبسکرپشن کا بلنگ یا شپنگ پتا بدلنا۔

یہ ان اسٹورز کے لیے ہے جو کچھ بھی بار بار کی بنیاد پر بیچتے ہیں۔

## دستیابی {#availability}

| آئٹم | قدر |
| --- | --- |
| ماڈیول کلید | `subscriptions` |
| درجہ | پریمیم |
| حق کی کلید | `subscriptions` |
| ایڈمن ٹیب | `subscriptions` |
| آن ہونے کا آپشن | `aiowc_module_enabled_subscriptions` (آن کرنے تک آف) |
| REST نیم اسپیس | `aiowc/v1` |
| پروڈکٹ کی قسم | سبسکرپشن |

ماڈیول آن کرنے پر نیچے دیے گئے چار ٹیبلز بنتے ہیں اور اس کے کام شیڈول ہوتے ہیں۔

⁦`registerHooks()`⁩ اپنی کوئی لائسنس کی جانچ نہیں کرتا؛ ماڈیول رجسٹری ایک ہی جگہ حق جانچتی ہے۔ یہ پروڈکٹ کی قسم، فرنٹ اینڈ، کام اور ای میل آٹومیشن کے ٹرگرز رجسٹر کرتا ہے۔

## ترتیبات {#settings}

اس ماڈیول میں `DEFAULTS` کا کوئی کانسٹنٹ نہیں۔ ترتیبات `GET`/`PUT /subscriptions/settings` سے پڑھی اور لکھی جاتی ہیں۔

## سبسکرپشن خود {#the-subscription}

| خانہ | مطلب |
| --- | --- |
| `status` | کس مرحلے میں ہے۔ بنتے وقت `pending`۔ |
| `parent_order_id`, `last_order_id` | وہ آرڈر جس سے یہ بنی، اور تازہ ترین تجدید۔ |
| `start_date`, `trial_end_date`, `next_payment_date`, `end_date` | شیڈول۔ |
| `billing_period`, `billing_interval` | شروع میں ہر `1` `month` — اس لیے «ہر 3 مہینے» مدت اور وقفے سے مل کر بنتا ہے۔ |
| `recurring_total`, `recurring_tax`, `recurring_shipping` | بار بار لی جانے والی رقم، سائن اپ فیس سے الگ۔ |
| `signup_fee` | ایک بار، شروع میں لی جاتی ہے۔ |
| `payment_method`, `payment_token` | گیٹ وے اور **اس کا ٹوکن** — کارڈ کی تفصیل نہیں۔ |
| `billing_address`, `shipping_address` | سبسکرپشن پر رکھے جاتے ہیں، اس لیے تبدیلی پرانے آرڈرز کو چھوئے بغیر آئندہ کی تجدید پر لاگو ہوتی ہے۔ |
| `requires_manual_renewal` | تب سیٹ ہوتا ہے جب گیٹ وے خودکار وصولی نہ کر سکے۔ |
| `retry_count` | بحالی کی کتنی کوششیں ہو چکیں۔ |

کارڈ کے ڈیٹا کے بجائے `payment_token` محفوظ کرنا ہی درست ہے: ٹوکن گیٹ وے کا جاری کیا ہوا ہے، اور پلگ اِن کارڈ خود کبھی نہیں رکھتا۔

## تجدید اور دوبارہ کوششیں {#renewals-and-retries}

تجدید کا کام تجدید کا آرڈر بناتا اور وصول کرتا ہے۔ ناکامی پر دوبارہ کوششوں کا ٹیبل سنبھالتا ہے: ہر کوشش کا نمبر، کب شیڈول ہوئی اور کب کی گئی، نتیجہ اور گیٹ وے کا جواب درج ہوتا ہے۔

`requires_manual_renewal` صاف راستہ ہے — جو گیٹ وے ٹوکن سے وصولی نہ کر سکے اس سے خودکار بلنگ نہیں ہو سکتی، اور سبسکرپشن ہر مدت پر خاموشی سے ناکام ہونے کے بجائے یہ بتا دیتی ہے۔

ایڈمن سے `POST /subscriptions/{id}/force-renewal` کے ذریعے تجدید فوراً بھی کرائی جا سکتی ہے؛ ایڈمن سبسکرپشن کو ہاتھ سے بحال کرنے کے لیے یہی استعمال کرتا ہے۔

## حالتوں کا انتظام {#status-handling}

حالت کی تبدیلیوں پر `aiowc_subscription_can_transition` فلٹر نگران ہے، اس لیے اسٹور وہ تبدیلی روک سکتا ہے جس کی اس کے قواعد اجازت نہ دیں۔ ہر تبدیلی حالت کے لاگ میں پرانی اور نئی حالت، وجہ اور کرنے والے کے ساتھ قطار لکھتی ہے۔

`aiowc_subscription_filter_payment_gateways` سے ہر سبسکرپشن کے پیمنٹ گیٹ ویز چھانے جا سکتے ہیں، اور ماڈیول `woocommerce_available_payment_gateways` پر بھی فلٹر لگاتا ہے — اس لیے جو گیٹ وے بار بار کی ادائیگی نہ لے سکے وہ سبسکرپشن خریدتے وقت پیش نہیں ہوتا۔

## رپورٹنگ {#reporting}

`GET /subscriptions/overview` سبسکرپشنز سے **ماہانہ بار بار آنے والی آمدنی (MRR)** اور **چھوڑنے کی شرح** نکالتا ہے — منسوخیوں کا منسوخ اور فعال سبسکرپشنز کے مجموعے سے موازنہ — ساتھ ہر حالت کی گنتی۔ یہ قطاروں کی گنتی نہیں، ڈیٹا سے نکلی اصل رپورٹ ہے۔

## ایڈمن اسکرین {#admin-screen}

**سبسکرپشنز** ٹیب سبسکرپشنز کی فہرست اور MRR اور چھوڑنے کی شرح کے ساتھ جائزہ دکھاتا ہے؛ ایک سبسکرپشن منسوخ کرتا، روکتا، دوبارہ شروع کرتا، تاریخ بدلتا اور فوراً تجدید کرتا ہے؛ اس کے آرڈرز، حالت کی تاریخ اور دوبارہ کوششوں کی تاریخ پڑھتا ہے؛ اور ترتیبات بدلتا ہے۔ **تشخیص** کا روٹ ماڈیول کی اپنی کنفیگریشن کی حالت بتاتا ہے۔

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

تمام روٹس ⁦`aiowc/v1`⁩ پر ہیں اور ⁦`{ success, data, message }`⁩ کی شکل میں جواب دیتے ہیں۔

### ایڈمن کے روٹس — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/subscriptions` | تمام سبسکرپشنز۔ | – |
| GET | `/subscriptions/{id}` | ایک سبسکرپشن۔ | `id` |
| POST | `/subscriptions/{id}/cancel` | اسے منسوخ کریں۔ | `id` |
| POST | `/subscriptions/{id}/pause` | اسے روکیں۔ | `id` |
| POST | `/subscriptions/{id}/resume` | اسے دوبارہ شروع کریں۔ | `id` |
| POST | `/subscriptions/{id}/reschedule` | اگلی ادائیگی کی تاریخ بدلیں۔ | `id`, `next_payment_date` |
| POST | `/subscriptions/{id}/force-renewal` | ابھی تجدید کریں۔ | `id` |
| GET | `/subscriptions/{id}/orders` | اس کے آرڈرز۔ | `id` |
| GET | `/subscriptions/{id}/status-history` | اس کی حالت کا لاگ۔ | `id` |
| GET | `/subscriptions/{id}/retry-history` | اس کی ادائیگی کی کوششیں۔ | `id` |
| POST | `/subscriptions/cleanup` | صفائی ابھی چلائیں۔ | – |
| GET | `/subscriptions/overview` | MRR، چھوڑنے کی شرح اور حالتوں کی گنتی۔ | – |
| GET | `/subscriptions/diagnostics` | ماڈیول کی اپنی حالت کی تفصیل۔ | – |
| GET / PATCH / PUT / POST | `/subscriptions/settings` | ترتیبات پڑھیں اور بدلیں۔ | – |

### گاہک کے روٹس — گاہک کی اجازت کی جانچ {#customer-routes--customer-permission-check}

| میتھڈ | راستہ | مقصد |
| --- | --- | --- |
| GET | `/subscriptions/me` | بلانے والے کی سبسکرپشنز۔ |
| GET | `/subscriptions/me/{id}` | ان کی ایک سبسکرپشن۔ |
| POST | `/subscriptions/me/{id}/cancel` | اپنی سبسکرپشن منسوخ کریں۔ |
| POST | `/subscriptions/me/{id}/pause` | اپنی سبسکرپشن روکیں۔ |
| POST | `/subscriptions/me/{id}/resume` | اپنی سبسکرپشن دوبارہ شروع کریں۔ |
| PATCH / PUT / POST | `/subscriptions/me/{id}/billing-address` | بلنگ کا پتا بدلیں۔ |
| PATCH / PUT / POST | `/subscriptions/me/{id}/shipping-address` | شپنگ کا پتا بدلیں۔ |

گاہک کے روٹس نرم اجازت والے ایڈمن روٹس نہیں، بلکہ گاہک کی اجازت کی جانچ کے پیچھے الگ ⁦`/me/`⁩ شاخ ہیں۔ یہی علیحدگی ایک گاہک کو ID کا اندازہ لگا کر دوسرے کی سبسکرپشن پڑھنے سے روکتی ہے۔

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

| حصہ | ہُکس |
| --- | --- |
| پروڈکٹ کی قسم | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_product_options_general_product_data`, `woocommerce_process_product_meta_subscription` |
| پروڈکٹ صفحہ | `woocommerce_subscription_add_to_cart` |
| کارٹ | `woocommerce_add_cart_item_data`, `_get_cart_item_from_session`, `_add_to_cart_validation`, `_get_item_data`, `_cart_item_price`, `_cart_item_subtotal`, `_cart_calculate_fees`, `_cart_totals_after_order_total` |
| چیک آؤٹ | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_created`, `woocommerce_checkout_registration_required`, `woocommerce_review_order_before_submit`, `_review_order_after_order_total` |
| گیٹ ویز | `woocommerce_available_payment_gateways`, `woocommerce_before_pay_action` |
| ادائیگی | `woocommerce_payment_complete`, `woocommerce_order_status_pending_to_processing` |
| آرڈر کی حالت | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_failed` |
| اکاؤنٹ | `woocommerce_account_menu_items` اور ماڈیول کا اپنا اکاؤنٹ کا صفحہ |

`woocommerce_checkout_registration_required` قابلِ ذکر ہے: سبسکرپشن کو بعد میں سنبھالنے کے لیے اکاؤنٹ چاہیے، اس لیے جس کارٹ میں سبسکرپشن ہو ماڈیول اس کے لیے رجسٹریشن لازم کرتا ہے۔

ماڈیول **کوئی شارٹ کوڈ رجسٹر نہیں کرتا**۔

## ڈیٹا بیس اسکیما {#database-schema}

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_subscriptions` | سبسکرپشن، جیسا اوپر بتایا گیا۔ |
| `{prefix}aiowc_subscription_items` | کس چیز کی سبسکرپشن ہے: پروڈکٹ، ویری ایشن، نام، مقدار اور بار بار کی رقمیں۔ |
| `{prefix}aiowc_subscription_status_log` | حالت کی ہر تبدیلی: پرانی اور نئی حالت، وجہ، کس نے کی۔ |
| `{prefix}aiowc_subscription_retry_log` | بحالی کی ہر کوشش: کوشش کا نمبر، کب شیڈول ہوئی اور کب کی گئی، نتیجہ اور گیٹ وے کا جواب۔ |

آئٹمز میں اپنا `name` اور بار بار کی رقمیں ہوتی ہیں، اس لیے پروڈکٹ کا نام یا قیمت بدلنے کے بعد بھی سبسکرپشن بتاتی ہے کہ کیا، کس طے شدہ قیمت پر خریدا گیا۔

## پس منظر کے کام {#background-jobs}

| ہُک | کام |
| --- | --- |
| `aiowc_subscription_renewal` | جن تجدیدوں کا وقت آ گیا ان کے آرڈر بناتا اور وصول کرتا ہے۔ |
| `aiowc_subscription_retry` | ناکام تجدید پر شیڈول کے مطابق دوبارہ کوشش کرتا ہے۔ |
| `aiowc_subscription_renewal_reminder` | گاہک کو آنے والی تجدید سے خبردار کرتا ہے۔ |
| `aiowc_subscription_cleanup` | پرانی قطاریں صاف کرتا ہے۔ |

## ڈویلپرز کے لیے ایکشن ہُکس {#action-hooks-for-integrators}

مراحل: `aiowc_subscription_created`، `_activated`، `_cancelled`، `_pending_cancel`، `_paused`، `_resumed`، `_reactivated`، `_on_hold`، `_expired`، `_rescheduled`، `_status_changed`۔

ادائیگیاں: `aiowc_subscription_payment_failed`، `_renewal_order_created`، `_renewal_payment_complete`، `_payment_method_updated`، `_manual_renewal_required`، اور `aiowc_process_subscription_payment`۔

فلٹرز: `aiowc_subscription_can_transition`، `_filter_payment_gateways`، `_allow_cart_mixing`، `_price_html`، `_add_to_cart_text`، `_single_add_to_cart_text`، `_add_to_cart_url`، `_customer_action`۔

`aiowc_subscription_allow_cart_mixing` طے کرتا ہے کہ سبسکرپشن اور ایک بار کی پروڈکٹ ایک ہی کارٹ میں ہو سکتی ہیں یا نہیں؛ یہ تکنیکی پابندی نہیں، اسٹور کی پالیسی ہے — اسی لیے یہ فلٹر ہے۔

## حق کی حدیں {#entitlement-limits}

`subscriptions` صرف آن یا آف کا حق ہے، سبسکرپشنز، آئٹمز یا تجدید کی تعداد پر کوئی حد نہیں۔

## حالت کی جانچ {#health-check}

ٹیبلز موجود نہ ہوں یا WooCommerce غیر فعال ہو تو ماڈیول انتباہ دیتا ہے، ورنہ بتاتا ہے کہ وہ معمول کے مطابق کام کر رہا ہے۔ تشخیص کا روٹ زیادہ تفصیل دیتا ہے۔

## معلوم کمیاں {#known-gaps}

- **ویری ایبل سبسکرپشن پروڈکٹ کی کوئی قسم نہیں۔** سبسکرپشن ایک ہی قسم کی پروڈکٹ ہے؛ کئی بلنگ آپشنز والا پلان ایک پروڈکٹ کی ویری ایشنز کے بجائے الگ پروڈکٹس سے بنتا ہے۔
- **گاہک ماڈیول کے اپنے روٹس سے ادائیگی کا طریقہ نہیں بدل سکتا۔** منسوخ کرنا، روکنا، دوبارہ شروع کرنا اور پتے بدلنا ممکن ہے؛ محفوظ پیمنٹ ٹوکن بدلنا گیٹ وے کے اپنے طریقے پر منحصر ہے، اور `aiowc_subscription_payment_method_updated` اس لیے ہے کہ کوئی اور اسے چلائے۔
- خودکار تجدید کے لیے گیٹ وے میں ٹوکن سے وصولی کی سہولت ضروری ہے۔ جہاں نہ ہو وہاں `requires_manual_renewal` سیٹ ہوتا ہے اور گاہک کو ہر تجدید ہاتھ سے ادا کرنی پڑتی ہے — صاف متبادل، مگر گیٹ وے چننے سے پہلے سمجھ لینا چاہیے۔
- ماڈیول میں ترتیبات کا کوئی کانسٹنٹ نہیں، اس لیے طے شدہ قدریں کوڈ میں ایک جگہ نہیں لکھی ہیں۔
- MRR اور چھوڑنے کی شرح چنی ہوئی مدت کے بجائے تمام سبسکرپشنز پر نکلتی ہیں، اس لیے یہ بتاتی ہیں کہ «اس وقت صورتِ حال کیا ہے»، یہ نہیں کہ «پچھلا مہینہ کیسا رہا»۔
