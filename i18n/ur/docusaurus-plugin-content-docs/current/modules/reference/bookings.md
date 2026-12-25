---
id: bookings
title: "بکنگ اور کرایہ"
description: "بکنگ والی پروڈکٹس، حساب سے نکلنے والی دستیابی، عملے، کمرے اور آلات کے وسائل، ہر بکنگ کا اپنا ٹائم زون، محفوظ حالتوں کا نظام اور اختیاری کیلنڈر سنک۔"
keywords:
  - woocommerce bookings
  - appointment booking
  - booking resources
  - availability rules
format: md
---
## جائزہ {#overview}

بکنگ اور کرایہ ایک **بکنگ والی پروڈکٹ کی قسم** شامل کرتا ہے: ایسی چیز جو اسٹاک کی اکائی کے بجائے وقت کے ایک حصے کی صورت میں بکتی ہے۔ ملاقات کا وقت، میز، کمرہ، یا ویک اینڈ کے لیے کوئی آلہ۔

دستیابی فہرست میں محفوظ نہیں ہوتی بلکہ حساب سے نکلتی ہے۔ قواعد طے کرتے ہیں کہ پروڈکٹ کب بک ہو سکتی ہے — سب کے لیے، ہر پروڈکٹ کے لیے یا ہر وسیلے کے لیے — اور ایک جنریٹر ان قواعد کو ان اوقات میں بدلتا ہے جو گاہک کو نظر آتے ہیں، پہلے سے لیے گئے اوقات نکال کر۔ پھر بکنگ کے لمحے ٹکراؤ دوبارہ جانچا جاتا ہے، تاکہ آخری وقت کے لیے دو گاہک ایک ساتھ آئیں تو دونوں کو نہ مل جائے۔

**وسائل** وہ چیزیں ہیں جو بکنگ میں استعمال ہوتی ہیں: عملہ، کمرے، آلات، گاڑیاں۔ وسیلے کی گنجائش ہوتی ہے اور وہ قیمت بدل سکتا ہے، اس لیے سینئر اسٹائلسٹ یا بڑا کمرہ بک کرنا مہنگا پڑتا ہے۔

بکنگ میں **ٹائم زون** ہوتا ہے، اور قیمت بنیادی، وسیلے اور فی فرد حصوں میں الگ الگ محفوظ ہوتی ہے، تاکہ بعد میں بھی سمجھایا جا سکے کہ کتنا لیا گیا اور کیوں۔

یہ ملاقات کے اوقات، ریزرویشن اور کرائے کے لیے ہے۔

ضمانتی رقم، واپسی اور تاخیر کی فیس والا کرایہ [پروڈکٹ کرایہ](/modules/reference/rentals) کا کام ہے؛ یہ ماڈیول وقت بیچتا ہے۔

## دستیابی {#availability}

| آئٹم | قدر |
| --- | --- |
| ماڈیول کلید | `bookings` |
| درجہ | پریمیم |
| حق کی کلید | `bookings` |
| ایڈمن ٹیب | `bookings` |
| آن ہونے کا آپشن | `aiowc_module_enabled_bookings` (آن کرنے تک آف) |
| REST نیم اسپیس | `aiowc/v1` |
| پروڈکٹ کی قسم | بکنگ والی پروڈکٹ |

ماڈیول آن کرنے پر نیچے دیے گئے ٹیبلز بنتے ہیں اور اس کے [پس منظر کے کام](#background-jobs) شیڈول ہوتے ہیں۔

⁦`registerHooks()`⁩ خود لائسنس کی جانچ نہیں کرتا؛ ماڈیول رجسٹری حق کی جانچ ایک ہی جگہ کرتی ہے۔ یہ پروڈکٹ کی قسم، فرنٹ اینڈ، کام، WooCommerce کی ای میل کلاسز، کیلنڈر پرووائیڈر اور ای میل آٹومیشن کے ٹرگرز رجسٹر کرتا ہے۔

## ترتیبات {#settings}

پورے ماڈیول کی چار ترتیبات `aiowc_bkg_settings` آپشن میں ایک مجموعہ ہیں۔ پہلی بار لوڈ ہونے پر یہ مجموعہ طے شدہ قدروں سے بنتا ہے، اور اسٹور نے پرانے `aiowc_booking_settings` آپشن میں ہاتھ سے جو قدریں لکھی ہوں وہ بھی لے آتا ہے۔

| کلید | طے شدہ | یہ کیا کرتا ہے |
| --- | --- | --- |
| `expire_pending_after_minutes` | `30` | بغیر ادائیگی والی زیر التوا بکنگ اپنا وقت کتنی دیر روکے رکھے، اس سے پہلے کہ میعاد کا کام اسے چھوڑ دے، 0 سے 1440۔ `0` میعاد کو بند کر دیتا ہے۔ |
| `send_expiry_notification` | `false` | زیر التوا بکنگ کی میعاد ختم ہونے پر گاہک کو ای میل جائے یا نہیں۔ |
| `reminder_hours_before` | `[24, 2]` | یاد دہانی کی ای میلز کب جائیں، بکنگ سے کتنے گھنٹے پہلے — زیادہ سے زیادہ تین قدریں، ہر ایک 1 سے 168۔ |
| `log_retention_days` | `365` | حالت بدلنے کے لاگ کی قطاریں کتنی دیر رکھی جائیں، 0 سے 3650۔ `0` لاگ کی صفائی بند کر دیتا ہے۔ |

انہیں ایڈمن اسکرین کے **ترتیبات** ٹیب پر، یا ⁦`/bookings/settings`⁩ کے ذریعے بدلا جاتا ہے۔ باقی سب کچھ ہر پروڈکٹ، ہر وسیلے اور دستیابی کے ہر قاعدے پر کنفیگر ہوتا ہے۔ Google Calendar کی کلیدیں اس مجموعے میں نہیں — *کیلنڈر سنک* دیکھیں۔

## بکنگ {#the-booking}

| خانہ | مطلب |
| --- | --- |
| `start_datetime`, `end_datetime`, `all_day` | بکنگ کب ہے۔ |
| `timezone` | وہ ٹائم زون جس میں بکنگ ہوئی — فرض نہیں کیا جاتا، ہر بکنگ کے ساتھ محفوظ ہوتا ہے۔ |
| `duration_value`, `duration_unit` | اس کی مدت، منٹوں، گھنٹوں، دنوں یا ہفتوں میں۔ |
| `persons` | کتنے لوگوں کے لیے ہے۔ |
| `status` | `pending`، `confirmed`، `complete`، `cancelled`، `expired` یا `no_show`۔ |
| `payment_status` | `unpaid`، `paid`، `refunded` یا `partial`۔ |
| `base_price`, `resource_price`, `person_price`, `total_price` | قیمت اپنے حصوں میں الگ الگ۔ |
| `customer_*` | ای میل، نام اور فون — مہمان کی بکنگ پر بھی محفوظ۔ |
| `notes`, `internal_notes` | گاہک نے کیا کہا، اور عملے نے کیا لکھا۔ **دونوں الگ رکھے جاتے ہیں۔** |
| `custom_fields` | اسٹور جو کچھ اور جمع کرے، JSON کی صورت میں۔ |
| `external_calendar_id`, `external_event_id`, `calendar_synced_at` | جڑا ہوا کیلنڈر ایونٹ۔ |
| `confirmed_at`, `cancelled_at`, `cancelled_by`, `cancellation_reason` | کیا ہوا اور کس نے کیا، اس کا ریکارڈ۔ |

ٹائم زون کو اسٹور کے ایک ہی زون میں بدلنے کے بجائے ہر بکنگ کے ساتھ محفوظ کرنے ہی سے ڈے لائٹ سیونگ کی تبدیلی کے بعد بھی بکنگ کا مطلب وہی رہتا ہے۔

## وسائل {#resources}

| خانہ | مطلب |
| --- | --- |
| `type` | `staff`، `room`، `equipment`، `vehicle` یا `custom`۔ |
| `capacity` | ایک وقت میں کتنی بکنگز کے کام آتا ہے۔ |
| `price_modifier_type`, `price_modifier` | `none`، `fixed`، `percent` یا `multiply`، اور مقدار۔ |
| `availability_override` | اس وسیلے کے اپنے قواعد، JSON کی صورت میں۔ |
| `display_order`, `is_active` | کیسے دکھایا جائے اور پیش کیا جائے یا نہیں۔ |

بکنگ اپنے وسائل سے ایک جوڑنے والے ٹیبل کے ذریعے جڑتی ہے، اس لیے ایک بکنگ ایک سے زیادہ وسائل استعمال کر سکتی ہے۔

## دستیابی کے قواعد {#availability-rules}

قاعدے کا ایک **دائرہ** ہوتا ہے — `global`، `product` یا `resource` — اس لیے اسٹور اپنے عام اوقات ایک بار طے کرتا ہے اور جہاں کسی خاص پروڈکٹ یا عملے کے فرد کا وقت مختلف ہو، وہاں انہیں بدل دیتا ہے۔

## حالتوں کا نظام {#status-machine}

حالت آزادانہ نہیں بدلی جاتی بلکہ حالتوں کے ایک نظام سے گزرتی ہے، اور ہر تبدیلی ایک لاگ میں لکھی جاتی ہے جو ⁦`/bookings/{id}/logs`⁩ پر پڑھا جا سکتا ہے۔ گاہک منسوخ کر سکتا ہے یا نہیں، یہ `aiowc_booking_cancellation_allowed` فلٹر طے کرتا ہے، اس لیے اسٹور منسوخی کی اپنی مدت مقرر کر سکتا ہے۔

## کیلنڈر سنک {#calendar-sync}

**ترتیبات** ٹیب میں **Google Calendar** کا کارڈ ہے۔ اپنے Google Cloud پروجیکٹ کے OAuth کلائنٹ کی ID اور سیکرٹ درج کریں، Google اکاؤنٹ منسلک کریں اور کیلنڈر چنیں۔ سیکرٹ اور ٹوکن `aiowc_booking_calendar` آپشن میں انکرپٹ ہو کر محفوظ ہوتے ہیں۔

ادا شدہ بکنگ تصدیق ہوتے ہی اس کیلنڈر میں نظر آتی ہے، وقت بدلنے پر وہاں بھی بدل جاتی ہے، اور منسوخ ہونے یا میعاد ختم ہونے پر ہٹ جاتی ہے۔ جو تبدیلی نہ پہنچ سکے، ہر گھنٹے چلنے والا کام اسے دہراتا ہے۔

**اس کیلنڈر کے مصروف اوقات بند رکھیں** آن ہو تو گاہک اس کیلنڈر کی دوسری تقریبات کے وقت پر بکنگ نہیں کر سکتے۔ مصروف اوقات ہر گھنٹے دوبارہ پڑھے جاتے ہیں۔ رابطہ ختم کرنے پر وہ اوقات پھر کھل جاتے ہیں اور کیلنڈر میں پہلے سے موجود تقریبات وہیں رہتی ہیں۔

## ایڈمن اسکرین {#admin-screen}

**بکنگز** ٹیب بکنگز کی فہرست دکھاتا ہے اور انہیں ایک ایک کر کے یا ایک ساتھ تصدیق، منسوخ، مکمل، نئے وقت پر منتقل یا «نہیں آیا» قرار دیتا ہے؛ وسائل اور دستیابی کے قواعد کا انتظام کرتا ہے؛ اعداد و شمار دکھاتا ہے؛ بکنگز ایکسپورٹ کرتا ہے؛ اور بکنگ کی حالتیں بدلنے کا لاگ پڑھتا ہے۔ اس کے **ترتیبات** ٹیب میں اوپر کی چار ترتیبات بدلی جاتی ہیں۔ اس کا **کرایہ** ٹیب اب کرائے کا انتظام نہیں کرتا: وہ بتاتا ہے کہ کرائے کا اسٹاک، ضمانتی رقم، واپسی اور تاخیر کی فیس [پروڈکٹ کرایہ](/modules/reference/rentals) کا کام ہے اور وہاں کا لنک دیتا ہے۔ **تشخیص** کی ایک سروس ماڈیول کی اپنی کنفیگریشن کی جانچ کرتی ہے۔

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

تمام روٹس ⁦`aiowc/v1`⁩ پر ہیں اور ⁦`{ success, data, message }`⁩ کی شکل میں جواب دیتے ہیں۔

### ایڈمن کے روٹس — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| میتھڈ | راستہ | مقصد |
| --- | --- | --- |
| GET / POST | `/bookings` | بکنگز کی فہرست اور نئی بکنگ بنانا۔ |
| GET / PATCH / DELETE | `/bookings/{id}` | ایک بکنگ کا انتظام۔ |
| POST | `/bookings/{id}/confirm` | اس کی تصدیق کریں۔ |
| POST | `/bookings/{id}/cancel` | اسے منسوخ کریں۔ |
| POST | `/bookings/{id}/complete` | اسے مکمل قرار دیں۔ |
| POST | `/bookings/{id}/no-show` | گاہک کے نہ آنے کا نشان لگائیں۔ |
| POST | `/bookings/{id}/reschedule` | اسے نئے وقت پر منتقل کریں۔ |
| GET | `/bookings/{id}/logs` | اس کی حالتیں بدلنے کی تاریخ۔ |
| GET | `/bookings/diagnostics` | ماڈیول کی اپنی حالت کی تفصیل۔ |
| POST | `/bookings/bulk/confirm` / `/bulk/cancel` | ایک ساتھ کئی پر کام کریں۔ |
| GET | `/bookings/export` | بکنگز ایکسپورٹ کریں۔ |
| GET / POST / PUT / PATCH | `/bookings/settings` | ترتیبات کا مجموعہ پڑھیں؛ صرف بھیجی گئی کلیدیں لکھیں۔ |
| GET | `/bookings/statistics` | گنتیاں اور مجموعے۔ |
| GET / PATCH | `/bookings/calendar` | کیلنڈر کا رابطہ دیکھنا یا بدلنا۔ |
| GET | `/bookings/calendar/calendars` | منسلک اکاؤنٹ کے دستیاب کیلنڈر۔ |
| POST | `/bookings/calendar/connect` / `/sync` / `/disconnect` | اکاؤنٹ منسلک کرنا، ابھی سنک کرنا یا رابطہ ختم کرنا۔ |
| GET / POST | `/bookings/resources` | وسائل کی فہرست اور نیا وسیلہ بنانا۔ |
| GET / PATCH / DELETE | `/bookings/resources/{id}` | ایک وسیلے کا انتظام۔ |
| POST | `/bookings/resources/reorder` | ان کی نمائش کی ترتیب بدلیں۔ |
| GET / POST | `/bookings/rules` | دستیابی کے قواعد کی فہرست اور نیا قاعدہ بنانا۔ |
| GET / PATCH / DELETE | `/bookings/rules/{id}` | ایک قاعدے کا انتظام۔ |

### گاہک کے روٹس {#customer-routes}

| میتھڈ | راستہ | مقصد | اجازت | لازمی آرگومنٹس |
| --- | --- | --- | --- | --- |
| GET | `/public/bookings/slots` | تاریخوں کی ایک حد میں پروڈکٹ کے دستیاب اوقات۔ | عوامی، ریٹ لمٹ کے ساتھ | `productId`, `startDate`, `endDate` |
| GET | `/public/bookings/resources` | وہ وسائل جو پروڈکٹ پیش کرتی ہے۔ | عوامی، ریٹ لمٹ کے ساتھ | `productId` |
| POST | `/public/bookings/price` | مجوزہ بکنگ کی قیمت نکالیں۔ | عوامی، ریٹ لمٹ کے ساتھ | – |
| GET | `/public/bookings/my-bookings` | بلانے والے کی بکنگز۔ | گاہک کی جانچ | – |
| GET | `/public/bookings/{id}` | بلانے والے کی ایک بکنگ۔ | گاہک کی جانچ | `id` |
| POST | `/public/bookings/{id}/cancel` | اپنی بکنگ منسوخ کریں۔ | گاہک کی جانچ | `id` |
| POST | `/public/bookings/{id}/reschedule` | اپنی بکنگ نئے وقت پر منتقل کریں۔ | گاہک کی جانچ | `id`, `startDatetime`, `endDatetime` |

گاہک کے جن تین روٹس میں بکنگ کی ID آتی ہے، ان پر **گاہک کی اجازت کی جانچ** ہوتی ہے، اس لیے کوئی گاہک ID کا اندازہ لگا کر کسی اور کی بکنگ نہ پڑھ سکتا ہے نہ بدل سکتا ہے۔

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

| حصہ | ہُکس |
| --- | --- |
| پروڈکٹ کی قسم | `product_type_selector`, `product_type_options`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_process_product_meta` |
| پروڈکٹ صفحہ | `woocommerce_before_add_to_cart_button`, `woocommerce_product_single_add_to_cart_text`, `woocommerce_quantity_input_args` / `_classes` |
| کارٹ | `woocommerce_add_to_cart_validation`, `_add_cart_item_data`, `_cart_id`, `_get_item_data`, `_before_calculate_totals`, `_check_cart_items` |
| چیک آؤٹ | `woocommerce_checkout_process`, `woocommerce_checkout_create_order_line_item` |
| آرڈر کی حالت | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_failed`, `_refunded` |
| اکاؤنٹ | `woocommerce_account_menu_items`, `woocommerce_account_bookings_endpoint` |
| ای میلز | `woocommerce_email_classes` — ماڈیول تصدیق، منسوخی اور یاد دہانی کی ای میلز WooCommerce کی اصل ای میل کلاسز کے طور پر دیتا ہے، اس لیے انہیں WooCommerce کی اپنی ای میل ترتیبات میں بدلا جا سکتا ہے |
| آرڈر کا ڈسپلے | `woocommerce_order_item_meta_end` |

**شارٹ کوڈز** `[aiowc_booking_calendar]`، `[aiowc_booking_search]` اور `[aiowc_my_bookings]`۔

`woocommerce_cart_id` قابلِ ذکر ہے: یہ ہر بکنگ کو کارٹ کی الگ سطر بناتا ہے، تاکہ ایک ہی پروڈکٹ کے دو مختلف اوقات مل کر تعداد 2 کی ایک سطر نہ بن جائیں۔

## ڈیٹا بیس اسکیما {#database-schema}

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_bookings` | بکنگز، جیسا اوپر بیان ہوا۔ |
| `{prefix}aiowc_booking_resources` | وسائل: قسم، گنجائش، قیمت میں تبدیلی، دستیابی کے اپنے قواعد۔ |
| `{prefix}aiowc_booking_resource_assignments` | بکنگ کون سے وسائل استعمال کرتی ہے۔ |
| `{prefix}aiowc_booking_availability_rules` | چیزیں کب بک ہو سکتی ہیں، سب کے لیے، ہر پروڈکٹ کے لیے یا ہر وسیلے کے لیے۔ |
| `{prefix}aiowc_booking_logs` | حالت کی ہر تبدیلی، کس نے کی اور کیوں۔ |
| `{prefix}aiowc_rental_inventory` | کرائے کا وہ اسٹاک جو یہ ماڈیول رکھتا ہے۔ |
| `{prefix}aiowc_rental_reservations` | کرائے کی وہ ریزرویشنز جو یہ ماڈیول رکھتا ہے۔ |

آخری دو پرانے ہیں۔ **کرائے کا مالک [پروڈکٹ کرایہ](/modules/reference/rentals) ہے**: یہ ماڈیول اب انہیں نہ پڑھتا ہے نہ لکھتا ہے، اور پروڈکٹ کرایہ ان کی ریزرویشنز ایک بار اپنے ٹیبلز میں کاپی کر لیتا ہے (وہ صفحہ دیکھیں)۔ ٹیبلز باقی رہتے ہیں، نہ بدلے جاتے ہیں نہ حذف ہوتے ہیں۔

## پس منظر کے کام {#background-jobs}

| ہُک | وقفہ | کام |
| --- | --- | --- |
| `aiowc_booking_expiry` | ہر 15 منٹ | ان زیر التوا بکنگز کی میعاد ختم کرتا ہے جن کی ادائیگی نہیں ہوئی۔ |
| `aiowc_booking_reminder` | ہر 15 منٹ | آنے والی بکنگز کی یاد دہانیاں بھیجتا ہے۔ |
| `aiowc_booking_calendar_sync` | ہر گھنٹے | کیلنڈر منسلک رہنے تک، جو تبدیلیاں نہ پہنچ سکیں انہیں دہراتا ہے اور مصروف اوقات دوبارہ پڑھتا ہے۔ |
| `aiowc_booking_cleanup` | روزانہ | لاگ کی پرانی قطاریں صاف کرتا ہے۔ |

ادھورے چیک آؤٹ نے جو وقت روک رکھا ہو، اسے ہر 15 منٹ والا میعاد کا کام چھوڑتا ہے؛ اسی لیے یہ باقی کاموں سے کہیں زیادہ بار چلتا ہے۔

## ڈویلپرز کے لیے ایکشن ہُکس {#action-hooks-for-integrators}

مراحل: `aiowc_booking_created`، `_confirmed`، `_cancelled`، `_completed`، `_rescheduled`، `_no_show`، `_expired`، `_reminder_sent`۔

فلٹرز: `aiowc_booking_cancellation_allowed`، `aiowc_booking_max_cart_age`، `aiowc_customer_booking_actions`، اور یاد دہانی کی ای میل کے ڈیٹا، مواد اور ہیڈرز کے تین فلٹرز۔

ان کے علاوہ `aiowc_booking_cleanup_complete`، `aiowc_booking_calendar_sync_complete`، اور `aiowc_email_automation_trigger`۔

## حق کی حدیں {#entitlement-limits}

`bookings` صرف آن یا آف کا حق ہے، بکنگز، وسائل یا قواعد پر کوئی حد نہیں۔

## حالت کی جانچ {#health-check}

ٹیبلز موجود نہ ہوں یا WooCommerce غیر فعال ہو تو ماڈیول انتباہ دیتا ہے، ورنہ بتاتا ہے کہ وہ معمول کے مطابق کام کر رہا ہے۔ تشخیص کی سروس زیادہ تفصیل دیتی ہے۔

## معلوم کمیاں {#known-gaps}

- منسوخی کی طے شدہ مدت کوئی ترتیب نہیں؛ یہ ہر قاعدے، ہر پروڈکٹ یا `aiowc_booking_cancellation_allowed` کے ذریعے طے ہوتی ہے۔
- بکنگ گاہک کا نام، ای میل اور فون سیدھا بکنگ کی قطار پر محفوظ کرتی ہے، مہمان کی بکنگ پر بھی۔ یہ WooCommerce کے اپنے آرڈر ٹیبلز سے باہر گاہک کا ذاتی ڈیٹا ہے، اور ڈیٹا رکھنے کی پالیسی میں اسے شامل ہونا چاہیے۔
