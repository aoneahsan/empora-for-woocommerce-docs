---
id: gift-cards
title: "گفٹ کارڈز اور اسٹور کریڈٹ"
description: "گفٹ کارڈ کی پروڈکٹ کی قسم: بیلنس کا کھاتا، حصوں میں استعمال، کئی کرنسیاں، مقررہ تاریخ پر ترسیل، PDF واؤچرز اور ایڈمن کا جاری کردہ اسٹور کریڈٹ۔"
keywords:
  - woocommerce gift cards
  - gift card balance
  - store credit
  - gift voucher pdf
format: md
---
## جائزہ {#overview}

گفٹ کارڈز اور اسٹور کریڈٹ WooCommerce میں **گفٹ کارڈ کی پروڈکٹ کی قسم** شامل کرتا ہے۔ اسے خریدنے پر کوڈ، بیلنس، وصول کنندہ اور اختیاری ذاتی پیغام والا کارڈ جاری ہوتا ہے، جو ای میل سے پہنچتا ہے — فوراً یا خریدار کی چنی ہوئی تاریخ پر۔

کارڈ کوپن نہیں، ایک اصل کھاتا ہے: ہر استعمال لین دین کی قطار لکھتا ہے جس میں رقم، پہلے اور بعد کا بیلنس، اور متعلقہ آرڈر ہوتا ہے۔ کچھ حصہ استعمال کرنے پر باقی رقم کارڈ پر رہتی ہے، اور کارڈ کی اپنی کرنسی ہوتی ہے جس کی شرحِ تبادلہ جاری ہوتے وقت مقرر ہو جاتی ہے، اس لیے ایک کرنسی میں خریدا گیا کارڈ دوسری میں خرچ ہونے پر بھی اپنی قدر رکھتا ہے۔

اسی ٹیبل میں **اسٹور کریڈٹ** بھی ہو سکتا ہے — `store_credit` قسم کا کارڈ، جو خریدا نہیں جاتا بلکہ ایڈمن جاری کرتا ہے۔ اسٹور کریڈٹ کا مالک [اسٹور کریڈٹ](/modules/reference/store-credit) ماڈیول ہے، اس لیے یہ صرف اس وقت لاگو ہے جب اس کا کھاتا تیار نہ ہو؛ نیچے *اسٹور کریڈٹ اور کھاتا* دیکھیں۔

یہ ان اسٹورز کے لیے ہے جو گفٹ کارڈز بیچتے ہیں اور گاہک کے اکاؤنٹ پر کریڈٹ جاری کرتے ہیں۔

یہ گفٹ کارڈ کے دو ماڈیولز میں سے بڑا ہے؛ چھوٹا [گفٹ کارڈز اور واؤچرز](/modules/reference/gift-cards-advanced) ہے، جو برانڈ والے کارڈ ڈیزائنوں پر بنا ہے۔

## اسٹور کریڈٹ اور کھاتا {#store-credit-and-the-ledger}

اسٹور کریڈٹ کا کھاتا تیار ہو جائے (اسٹور کریڈٹ موجودہ ورژن پر آن ہو) تو اس ماڈیول کا اسٹور کریڈٹ `StoreCreditLedger` سے گزرتا ہے، ایسی کلیدوں کے تحت جن کا سابقہ `gift_cards:` ہے اور جو دہرائے جانے سے بچاتی ہیں:

- **نیا اسٹور کریڈٹ** — ⁦`/store-credit/issue`⁩ روٹ، یا اسٹور کریڈٹ کی صورت میں لی گئی رقم کی واپسی — نیا کارڈ نہیں بلکہ کھاتے میں جمع ہے۔
- **پہلے سے موجود `store_credit` کارڈ** کھاتے میں تب منتقل ہوتا ہے جب پہلی بار اس کے مالک کا بیلنس پڑھا جائے، پہلی بار چیک آؤٹ پر اس کا کوڈ آزمایا جائے، یا ایڈمن صفحے کھلنے پر محدود گروپس میں (آپشن `aiowc_gc_ledger_migration_version`)۔ کھاتے میں کلید کے ساتھ رقم جمع ہوتی ہے؛ کارڈ پر `adjustment` کٹوتی درج ہوتی ہے، اس لیے اس کی اپنی تاریخ بتاتی ہے کہ رقم کہاں گئی۔ کارڈ، اس کا کوڈ اور لین دین باقی رہتے ہیں۔
- جو کارڈ اسٹور کی کرنسی کے علاوہ کسی کرنسی میں ہو، وہ منتقل **نہیں** ہوتا؛ وہ خرچ کے قابل کارڈ ہی رہتا ہے۔

اسٹور کریڈٹ کبھی آن نہ کیا گیا ہو تو یہ ماڈیول پہلے کی طرح اسٹور کریڈٹ کارڈز جاری اور استعمال کرتا رہتا ہے، بیلنس کسی اور ماڈیول کے بیلنس سے نہیں ملتے، اور Empora اسکرین اور ڈیش بورڈ پر ایڈمن کی اطلاع یہی بتاتی ہے۔

## دستیابی {#availability}

| آئٹم | قدر |
| --- | --- |
| ماڈیول کلید | `gift_cards` |
| درجہ | پریمیم |
| حق کی کلید | 🔴 **`vouchers`** — `gift_cards` نہیں |
| ایڈمن ٹیب | `gift-cards` |
| آن ہونے کا آپشن | `aiowc_module_enabled_gift_cards` (آن کرنے تک آف) |
| REST نیم اسپیس | `aiowc/v1` |
| پروڈکٹ کی قسم | `gift_card` |

**حق کی کلید `vouchers` ہے، ماڈیول کی کلید نہیں۔** `vouchers` والا لائسنس یہ ماڈیول کھولتا ہے؛ `gift_cards` کا نام لینے والا لائسنس نہیں۔ لائسنس کا ڈیٹا پڑھتے وقت یا ماڈیول آن نہ ہونے کی وجہ ڈھونڈتے وقت یہ جاننا مفید ہے۔

⁦`registerHooks()`⁩ خود لائسنس کی جانچ نہیں کرتا؛ ماڈیول رجسٹری اسے بلانے سے پہلے حق کی جانچ ایک ہی جگہ کر لیتی ہے۔

## ترتیبات {#settings}

طے شدہ قدریں ماڈیول کی `SettingsShape` کلاس میں درج ہیں: کوڈ `GC` سے شروع ہوتے ہیں اور 16 حروف کے ہوتے ہیں، اور کارڈ 365 دن بعد ختم ہوتا ہے، وغیرہ۔ ایڈمن اسکرین انہیں `GET`/`PUT /gift-cards/settings` سے پڑھتی اور لکھتی ہے، اور جو کلید ماڈیول نہ جانتا ہو وہ رد ہو جاتی ہے۔

## کارڈ {#the-card}

| خانہ | مطلب |
| --- | --- |
| `code` | استعمال کا کوڈ، جو ماڈیول بناتا ہے۔ |
| `type` | طے شدہ `purchased`، یا ایڈمن کے جاری کردہ کارڈ کے لیے `store_credit`۔ |
| `status` | `active` اور دوسرے مراحل کی حالتیں۔ |
| `initial_balance`, `current_balance` | اصل قدر اور باقی رقم، چار اعشاریہ مقامات تک۔ |
| `currency_code`, `locked_exchange_rate` | کارڈ کی اپنی کرنسی اور جاری ہوتے وقت مقرر شرح۔ |
| `purchaser_*`, `recipient_*` | کس نے خریدا اور کس کے لیے، صارف کی ID اور ای میل سے۔ |
| `personal_message`, `sender_name` | خریدار نے کیا لکھا۔ |
| `delivery_date`, `delivered_at` | کب بھیجا جانا چاہیے، اور کب بھیجا گیا۔ |
| `expires_at`, `reminder_sent_at` | کب ختم ہوتا ہے، اور گاہک کو خبردار کیا گیا یا نہیں۔ |
| `is_transferable` | وصول کنندہ اسے آگے دے سکے یا نہیں۔ طے شدہ طور پر آن — **سوائے** اسٹور کریڈٹ کے، جو کبھی منتقل نہیں ہوتا۔ |
| `is_physical` | کارڈ ای میل کے بجائے اصل میں چھپی ہوئی چیز ہے یا نہیں۔ |
| `template_id` | اس کی PDF کے لیے استعمال ہونے والا واؤچر کا ڈیزائن۔ |

## استعمال کرنا {#redeeming}

گاہک کارٹ یا چیک آؤٹ پر کوڈ لگاتا ہے۔ حصوں میں استعمال ممکن ہے: بیلنس سے کم خرچ کرنے پر باقی رقم رہتی ہے، اور ہر حرکت پہلے اور بعد کے بیلنس کے ساتھ لین دین کی قطار لکھتی ہے، اس لیے کھاتا خود اپنی پوری تاریخ بتاتا ہے۔

رقم کی واپسی بھی سنبھالی جاتی ہے — ماڈیول `woocommerce_order_refunded` اور `woocommerce_create_refund` سے جڑتا ہے، اس لیے واپس کیے گئے آرڈر کی رقم کہیں اٹکنے کے بجائے کارڈ پر لوٹ سکتی ہے۔

## واؤچرز، PDF اور QR کوڈز {#vouchers-pdfs-and-qr-codes}

کارڈ محفوظ ڈیزائن سے PDF واؤچر بن سکتا ہے۔ PDF **Dompdf** سے بنتی ہے جو پلگ اِن کے ساتھ آتا ہے؛ سائٹ پر TCPDF موجود ہو تو اس کی جگہ وہ استعمال ہوتا ہے۔

واؤچر کا QR کوڈ آپ کے اپنے سرور پر `chillerlan/php-qrcode` سے بنتا ہے، جو پلگ اِن کے ساتھ آتا ہے۔ کوئی بیرونی سروس نہیں بلائی جاتی، اس لیے گفٹ کارڈ کا کوڈ کبھی آپ کی سائٹ سے باہر نہیں جاتا۔

## کئی کرنسیاں {#multi-currency}

ماڈیول کی اپنی کرنسی سروس ہے، اور یہ اسٹور کی کرنسی کی کنفیگریشن `aiowc_get_enabled_currencies` اور `aiowc_get_exchange_rate` فلٹرز سے پڑھتا ہے — وہی فلٹرز جو [کئی کرنسیاں](/modules/reference/multi-currency) دیتا ہے۔ کارڈ اپنی کرنسی اور جاری ہوتے وقت مقرر شرح ریکارڈ کرتا ہے، اور لین دین بدلی ہوئی رقم کے ساتھ اصل رقم اور کرنسی بھی۔

## ایڈمن اسکرین {#admin-screen}

**گفٹ کارڈز** ٹیب کارڈز کی فہرست دکھاتا ہے اور انہیں جاری کرتا، بدلتا اور حذف کرتا ہے، بیلنس بدلتا ہے، کارڈ دوبارہ بھیجتا ہے اور کارڈ کا لین دین دکھاتا ہے۔ یہ پیش منظر کے ساتھ واؤچر کے **ٹیمپلیٹس** کا انتظام بھی کرتا ہے، تمام کارڈز کے اعداد و شمار دکھاتا ہے، اور کسی اسٹور پر ماڈیول کی اپنی کنفیگریشن جانچنے کے لیے **تشخیص** کا اینڈ پوائنٹ رکھتا ہے۔

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

تمام روٹس ⁦`aiowc/v1`⁩ پر ہیں اور ⁦`{ success, data, message }`⁩ کی شکل میں جواب دیتے ہیں۔

### ایڈمن کے روٹس — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| میتھڈ | راستہ | مقصد |
| --- | --- | --- |
| GET / POST | `/gift-cards` | کارڈز کی فہرست؛ ایک جاری کریں (`amount`، `recipient_email`)۔ |
| GET | `/gift-cards/{id}` | ایک کارڈ۔ |
| PATCH / PUT / POST | `/gift-cards/{id}` | کارڈ بدلیں۔ |
| DELETE | `/gift-cards/{id}` | کارڈ حذف کریں۔ |
| POST | `/gift-cards/{id}/adjust` | بیلنس بدلیں (`amount`)۔ |
| POST | `/gift-cards/{id}/resend` | کارڈ دوبارہ بھیجیں۔ |
| GET | `/gift-cards/{id}/transactions` | اس کارڈ کا کھاتا۔ |
| GET | `/gift-cards/statistics` | تمام کارڈز کے مجموعے۔ |
| GET | `/gift-cards/diagnostics` | ماڈیول کی اپنی حالت کی تفصیل۔ |
| POST | `/gift-cards/cleanup` | صفائی ابھی چلائیں۔ |
| GET / PATCH / PUT / POST | `/gift-cards/settings` | ترتیبات پڑھیں اور بدلیں۔ |
| GET / POST | `/gift-cards/templates` | واؤچر کے ڈیزائنوں کی فہرست اور نیا ڈیزائن۔ |
| GET / PATCH / PUT / POST / DELETE | `/gift-cards/templates/{id}` | ایک ڈیزائن کا انتظام۔ |
| GET | `/gift-cards/templates/{id}/preview` | دیکھنے کے لیے ڈیزائن بنا کر دکھائیں۔ |
| POST | `/gift-cards/templates/{id}/set-default` | ڈیزائن کو طے شدہ بنائیں۔ |
| GET | `/store-credit/customer/{user_id}` | ایک گاہک کا اسٹور کریڈٹ۔ |
| GET | `/gift-cards/store-credit` | وہ گاہک جن کے پاس اسٹور کریڈٹ ہے۔ |
| POST | `/store-credit/issue` | اسٹور کریڈٹ جاری کریں (`user_id`، `amount`)۔ |

### گاہک کے روٹس {#customer-routes}

| میتھڈ | راستہ | مقصد | اجازت |
| --- | --- | --- | --- |
| GET | `/public/gift-cards/check` | کوڈ کا بیلنس دیکھیں (`code`)۔ | عوامی، ریٹ لمٹ کے ساتھ |
| POST | `/public/gift-cards/apply` | کوڈ کارٹ پر لاگو کریں (`code`)۔ | nonce، ریٹ لمٹ کے ساتھ |
| DELETE | `/public/gift-cards/remove` | لگایا گیا کوڈ ہٹائیں (`code`)۔ | nonce، ریٹ لمٹ کے ساتھ |
| GET | `/public/gift-cards/applied` | اس کارٹ پر کیا لاگو ہے۔ | عوامی، ریٹ لمٹ کے ساتھ |
| GET | `/public/gift-cards/my-cards` | سائن اِن گاہک کے کارڈز۔ | سائن اِن صارف |
| POST | `/public/gift-cards/transfer` | کارڈ کسی اور کو دیں۔ | سائن اِن صارف |

منتقلی کے لیے گاہک کا سائن اِن ہونا ضروری ہے؛ اسی سے ہر منتقلی ایک جواب دہ شناخت سے جڑتی ہے۔

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

| حصہ | ہُکس |
| --- | --- |
| پروڈکٹ کی قسم | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_product_options_general_product_data`, `woocommerce_process_product_meta_gift_card` |
| کارٹ | `woocommerce_add_cart_item_data`, `_get_cart_item_from_session`, `_get_item_data`, `_add_to_cart_validation`, `_after_cart_item_quantity_update`, `_cart_item_removed`, `_cart_emptied` |
| ٹوٹل | `woocommerce_before_calculate_totals`, `_cart_calculate_fees`, `_cart_totals_before_order_total`, `_review_order_before_order_total` |
| کوپنز | `woocommerce_applied_coupon`, `_removed_coupon`, `_cart_coupon` |
| آرڈر | `woocommerce_checkout_create_order_line_item`، `_order_status_processing`، `_order_status_completed` — آرڈر کی ادائیگی ہونے پر کارڈ جاری کرنا |
| رقم کی واپسی | `woocommerce_create_refund`, `woocommerce_order_refunded` |
| اکاؤنٹ | `woocommerce_account_menu_items`، `woocommerce_account_dashboard`، اور ماڈیول کا اپنا اکاؤنٹ اینڈ پوائنٹ |
| آرڈر کا ڈسپلے | `woocommerce_order_details_after_order_table`, `woocommerce_admin_order_totals_after_total` |
| AJAX | `wp_ajax_aiowc_apply_gift_card` / `_remove_gift_card`، اور سائن آؤٹ گاہکوں کے لیے `nopriv` جوڑی |

ماڈیول `aiowc_ea_register_triggers` سے **ای میل آٹومیشن کے ٹرگرز** بھی رجسٹر کرتا ہے، اس لیے گفٹ کارڈ کے واقعات ای میل آٹومیشن ماڈیول کے سلسلے چلا سکتے ہیں۔

## ڈیٹا بیس اسکیما {#database-schema}

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_gift_cards` | کارڈز، اسٹور کریڈٹ سمیت، بیلنس، کرنسی، وصول کنندہ، ترسیل اور میعاد کے ساتھ۔ |
| `{prefix}aiowc_gift_card_transactions` | ہر حرکت: قسم، رقم، پہلے اور بعد کا بیلنس، کرنسی اور اصل رقم، آرڈر، منتقلی کی صورت میں متعلقہ کارڈ، اور ایک نوٹ۔ |
| `{prefix}aiowc_gift_card_templates` | واؤچر کے ڈیزائن: نام، سلگ، طے شدہ ہے یا نہیں، ڈیزائن کی کنفیگریشن JSON میں، پیش منظر کا URL۔ |

یہ نام اسی ماڈیول کے ہیں۔ الگ [گفٹ کارڈز اور واؤچرز](/modules/reference/gift-cards-advanced) ماڈیول اپنے ٹیبلز `gc_` سابقے کے ساتھ رکھتا ہے، اس لیے دونوں کی کوئی قطار مشترک نہیں ہوتی۔

## پس منظر کے کام {#background-jobs}

| ہُک | وقفہ | کام |
| --- | --- | --- |
| `aiowc_gc_scheduled_delivery` | ہر 15 منٹ | وہ کارڈز بھیجتا ہے جن کی ترسیل کی تاریخ آ گئی ہو۔ |
| `aiowc_gc_expiration_check` | روزانہ، آدھی رات | تاریخ گزر جانے والے کارڈز کی میعاد ختم کرتا ہے۔ |
| `aiowc_gc_expiration_reminder` | روزانہ، صبح 9 بجے | ان گاہکوں کو خبردار کرتا ہے جن کے کارڈ کی میعاد ختم ہونے والی ہے۔ |
| `aiowc_gc_log_cleanup` | ہفتہ وار | لاگ کی پرانی قطاریں صاف کرتا ہے۔ |

چاروں WP-Cron پر سوچ سمجھ کر چنے گئے اوقات پر چلتے ہیں، نہ کہ اس وقت جب ماڈیول اتفاقاً آن کیا گیا ہو۔

## ڈویلپرز کے لیے ایکشن ہُکس {#action-hooks-for-integrators}

پورے پلگ اِن میں ڈیولپرز کے لیے سب سے زیادہ ہُکس اسی ماڈیول میں ہیں۔ مراحل کے ایونٹس یہ ہیں: `aiowc_gift_card_created`، `_delivered`، `_redeemed`، `_expiring`، `_expired`، `_transferred`، `_applied_to_cart`، `_removed_from_cart`، `_balance_adjusted`، `_code_generated`، اور `aiowc_store_credit_issued`۔

فلٹرز یہ ہیں: `aiowc_gift_card_validation`، `_pdf_template`، `_email`، `_delivery_email`، `_reminder_email`، `_redemption_base_url`، ساتھ کرنسی کے لیے `aiowc_get_enabled_currencies` اور `aiowc_get_exchange_rate`، اور ای میل آٹومیشن کے لیے `aiowc_ea_fire_trigger`۔

## حق کی حدیں {#entitlement-limits}

`vouchers` صرف آن یا آف کا حق ہے، کارڈز، لین دین یا ٹیمپلیٹس کی تعداد پر کوئی حد نہیں۔ رقم کی حدیں اسٹور کی ترتیبات ہیں۔

## حالت کی جانچ {#health-check}

ٹیبلز موجود نہ ہوں یا WooCommerce غیر فعال ہو تو ماڈیول انتباہ دیتا ہے، ورنہ بتاتا ہے کہ وہ معمول کے مطابق کام کر رہا ہے۔ ⁦`/gift-cards/diagnostics`⁩ روٹ حالت کی جانچ سے زیادہ تفصیل دیتا ہے۔

## معلوم کمیاں {#known-gaps}

- **حق کی کلید `vouchers` ہے جبکہ ماڈیول کی کلید `gift_cards`**، اور لائسنس پڑھتے یا انٹیگریشن جوڑتے وقت اس سے واقعی دھوکا ہو سکتا ہے۔
- اسٹور کریڈٹ آن ہونے تک یہاں کے اسٹور کریڈٹ کارڈز [اسمارٹ کوپنز (جدید)](/modules/reference/smart-coupons-advanced) کے بیلنس سے الگ رہتے ہیں؛ اس کا پتا صرف ایڈمن کی اطلاع سے چلتا ہے۔
