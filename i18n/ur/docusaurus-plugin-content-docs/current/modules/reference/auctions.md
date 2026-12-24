---
id: auctions
title: "نیلامیاں: پراکسی، بند اور ریزرو بولیاں"
sidebar_label: "نیلامیاں"
description: "معیاری، پراکسی اور بند نیلامیاں، ریزرو اور فوری خریداری کی قیمت، درجہ وار بولی کے اضافے، آخری لمحوں کی بولی پر توسیع، فاتح کی ادائیگی کی مدت اور دوبارہ لسٹنگ۔"
keywords:
  - woocommerce auctions
  - proxy bidding
  - sealed bid auction
  - anti sniping
format: md
---
## جائزہ {#overview}

نیلامیاں ماڈیول بولی کے تین انداز والی نیلامی کی پروڈکٹ کی قسم شامل کرتا ہے۔ **معیاری** نیلامی میں سب سے اونچی بولی جیتتی ہے۔ **پراکسی** نیلامی گاہک کی زیادہ سے زیادہ حد لیتی ہے اور اس حد تک اس کی طرف سے بولی لگاتی ہے، اس لیے وہ اپنی حد پر نہیں بلکہ اگلے بولی دہندہ سے کم سے کم اضافے پر جیتتا ہے۔ **بند** نیلامی ختم ہونے تک ہر بولی چھپاتی ہے۔

اس کے گرد وہ سب ہے جو ایک اصل نیلامی کو چاہیے: ریزرو قیمت جس کا پورا ہونا ضروری ہے، اختیاری فوری خریداری کی قیمت، مقررہ یا قدر کے حساب سے درجہ وار بولی کے اضافے، اور **آخری لمحوں کی بولی سے بچاؤ** — آخری منٹوں میں لگی بولی ایک حد تک نیلامی کو آگے بڑھا دیتی ہے، تاکہ نیلامی سب سے اونچی بولی کے بجائے محض آخری ہونے پر نہ جیتی جا سکے۔

نیلامی ختم ہونے پر فاتح طے ہوتا ہے، اسے ادائیگی کی مدت ملتی ہے اور یاد دہانی بھیجی جاتی ہے؛ وہ ادائیگی نہ کرے تو دوسرے نمبر والے کو دوسرا موقع پیش کیا جا سکتا ہے اور نیلامی دوبارہ لسٹ کی جا سکتی ہے۔

یہ ان اسٹورز کے لیے ہے جو مقابلے کی بولی سے بیچتے ہیں۔

## نئی بولی کھلے ہوئے صفحے تک کیسے پہنچتی ہے {#how-a-new-bid-reaches-an-open-page}

پُش سروس جڑی ہو (**نیلامیاں ← ترتیبات ← براہِ راست اپ ڈیٹس**، [لائیو چیٹ اور کسٹمر سپورٹ](/modules/reference/livechat) کے ساتھ مشترک) تو بولی ہر کھلے ہوئے نیلامی کے صفحے پر تقریباً ایک سیکنڈ میں نظر آ جاتی ہے۔ سروس کو صرف یہ بتایا جاتا ہے کہ نیلامی بدلی ہے۔ اسے نہ بولی ملتی ہے نہ بولی دہندہ کا نام۔ سروس کے بغیر صفحہ تب نیلامی پڑھتا ہے جب خریدار اسے کھولے، اس پر واپس آئے یا بولی لگائے۔

## دستیابی {#availability}

| آئٹم | قدر |
| --- | --- |
| ماڈیول کلید | `auctions` |
| درجہ | پریمیم |
| حق کی کلید | `auctions` |
| ایڈمن ٹیب | `auctions` |
| آن ہونے کا آپشن | `aiowc_module_enabled_auctions` (آن کرنے تک آف) |
| REST نیم اسپیس | `aiowc/v1` |
| پروڈکٹ کی قسم | نیلامی |

ماڈیول آن کرنے پر نیچے دیے گئے چار ٹیبلز بنتے ہیں اور پانچ کام شیڈول ہوتے ہیں۔

⁦`registerHooks()`⁩ خود لائسنس کی جانچ نہیں کرتا؛ ماڈیول رجسٹری حق کی جانچ ایک ہی جگہ کرتی ہے۔ یہ پروڈکٹ کی قسم، فرنٹ اینڈ، کام اور WooCommerce کی ای میل کلاسز رجسٹر کرتا ہے۔

## ترتیبات {#settings}

اس ماڈیول میں `DEFAULTS` کانسٹنٹ نہیں۔ ترتیبات `GET`/`PUT /auctions/settings` سے پڑھی اور لکھی جاتی ہیں، اور نیلامی کو چلانے والی زیادہ تر چیزیں خود نیلامی کی قطار پر ہوتی ہیں۔

## نیلامی {#the-auction}

| خانہ | مطلب |
| --- | --- |
| `auction_type` | `standard`، `proxy` یا `sealed`۔ |
| `status` | `draft`، `scheduled`، `active`، `ended`، `closed` یا `cancelled`۔ |
| `start_datetime`, `end_datetime`, `original_end_datetime` | یہ کب چلتی ہے، اور توسیع سے پہلے **اصل میں** کب ختم ہونی تھی۔ |
| `timezone` | فرض کرنے کے بجائے ہر نیلامی کے ساتھ محفوظ۔ |
| `starting_price` | بولی کہاں سے شروع ہوتی ہے۔ |
| `reserve_price`, `reserve_met` | وہ حد جس سے کم پر آئٹم نہیں بکتا، اور یہ کہ وہ پوری ہوئی یا نہیں۔ |
| `buy_now_price`, `buy_now_enabled` | فوری خریداری کی قیمت۔ |
| `current_bid`, `bid_count` | موجودہ صورتِ حال۔ |
| `increment_type`, `increment_value`, `increment_tiers` | `fixed` یا `tiered`؛ درجوں سے اضافہ قیمت کے ساتھ بڑھ سکتا ہے۔ |
| `anti_sniping_enabled`, `_minutes`, `_extension`, `extension_count`, `max_extensions` | آخری لمحوں کی بولی سے بچاؤ، اور یہ کتنی بار لاگو ہوا۔ |
| `winner_user_id`, `winner_bid_id`, `winning_price` | نتیجہ۔ |
| `payment_due_hours` | فاتح کے پاس ادائیگی کا کتنا وقت ہے۔ طے شدہ 48۔ |
| `pay_now_token`, `pay_now_expires` | ایک بار استعمال ہونے والا لنک جس سے فاتح ادائیگی کرتا ہے، اپنی میعاد کے ساتھ۔ |
| `allow_auto_relist` | نہ بکنے والی نیلامی خود دوبارہ لسٹ ہو یا نہیں۔ |
| `featured` | فہرستوں میں نمایاں کی جائے یا نہیں۔ |

`end_datetime` کے ساتھ `original_end_datetime` رکھنے ہی سے بڑھائی گئی نیلامی کی پڑتال ممکن ہے — نظر آتا ہے کہ اسے بڑھایا گیا، اور کتنا۔

## بولیاں {#bids}

| خانہ | مطلب |
| --- | --- |
| `bid_amount`, `max_bid` | لگائی گئی بولی، اور پراکسی بولی کی زیادہ سے زیادہ حد۔ |
| `is_proxy`, `is_sealed`, `is_winning` | بولی کس قسم کی ہے اور کیا یہ اس وقت آگے ہے۔ |
| `user_id`, `user_email`, `user_name` | کس نے لگائی۔ |
| `ip_address`, `user_agent` | **ہر بولی کے ساتھ ریکارڈ ہوتا ہے۔** نیچے دی گئی حدود دیکھیں۔ |
| `triggered_extension` | کیا اس بولی سے نیلامی میں توسیع ہوئی۔ |

بولی پر ریٹ لمٹ ہے، `aiowc_auction_max_bids_per_minute` فلٹر کے ذریعے۔

## نیلامی کا اختتام {#ending-an-auction}

بند کرنے والا کام **ہر منٹ** چلتا ہے؛ اسی وجہ سے نیلامی اگلے گھنٹے کے بجائے اپنے مقررہ وقت پر ختم ہوتی ہے۔ یہ فاتح طے کرتا ہے، جیتنے والی قیمت لکھتا ہے، اور ادائیگی کا ٹوکن جاری کرتا ہے۔

کوئی بولی ریزرو تک نہ پہنچے تو نیلامی بغیر فاتح ختم ہوتی ہے اور — `allow_auto_relist` سیٹ ہو تو — خود دوبارہ لسٹ ہو جاتی ہے۔ فاتح `payment_due_hours` کے اندر ادائیگی نہ کرے تو کنفیگر کیے گئے وقفوں پر یاد دہانیاں جاتی ہیں اور اسٹور آئٹم اگلے بولی دہندہ کو پیش کر سکتا ہے۔

## ایڈمن اسکرین {#admin-screen}

**نیلامیاں** ٹیب نیلامیوں کی فہرست اور انتظام دکھاتا ہے — شروع، ختم، منسوخ اور دوبارہ لسٹ کرنا، ایک ساتھ یا ایک ایک کر کے — اعداد و شمار اور فاتحین کی فہرست دکھاتا ہے، دوسرا موقع پیش کرتا یا ادائیگی کی یاد دہانی بھیجتا ہے، نیلامی یا صارف کے حساب سے بولیاں دکھاتا ہے، نیلامیاں ایکسپورٹ کرتا ہے اور نیلامی کا لاگ پڑھتا ہے۔

اس میں **مرمت کے عمل کے ساتھ تشخیص** بھی ہے: `GET /auctions/diagnostics` بے ربطیاں بتاتا ہے اور `POST /auctions/diagnostics/repair` نام دی گئی بے ربطیاں ٹھیک کرتا ہے۔ اس پلگ اِن میں یہ کم ہی ملتا ہے، اور ایسے ماڈیول کے لیے مفید ہے جس کی حالت وقت پر چلنے والے کاموں سے بدلتی ہے۔

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

تمام روٹس ⁦`aiowc/v1`⁩ پر ہیں اور ⁦`{ success, data, message }`⁩ کی شکل میں جواب دیتے ہیں۔ ایڈمن کے تمام روٹس کے لیے `manage_woocommerce` ضروری ہے۔

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET / POST | `/auctions` | نیلامیوں کی فہرست اور نئی نیلامی بنانا۔ | بناتے وقت `product_id`، `end_datetime`، `starting_price` |
| GET / PATCH / PUT / POST / DELETE | `/auctions/{id}` | ایک نیلامی کا انتظام۔ | `id` |
| POST | `/auctions/{id}/start` / `/end` | اسے ابھی شروع یا ختم کریں۔ | `id` |
| POST | `/auctions/{id}/cancel` | وجہ کے ساتھ منسوخ کریں۔ | `id`, `reason` |
| POST | `/auctions/{id}/relist` | ختم ہونے کے نئے وقت کے ساتھ دوبارہ لسٹ کریں۔ | `id`, `end_datetime` |
| GET | `/auctions/{id}/logs` | اس کی تاریخ۔ | `id` |
| GET | `/auctions/bids` | تمام نیلامیوں کی بولیاں۔ | – |
| GET | `/auctions/export` | نیلامیاں ایکسپورٹ کریں۔ | – |
| POST | `/auctions/bulk/end` / `/bulk/cancel` | ایک ساتھ کئی پر کام کریں۔ | `ids` |
| GET | `/auctions/{auction_id}/bids` | ایک نیلامی کی بولیاں۔ | `auction_id` |
| DELETE | `/auctions/{auction_id}/bids/{bid_id}` | بولی واپس لیں — **وجہ ضروری ہے۔** | `auction_id`, `bid_id`, `reason` |
| GET | `/auctions/winners` | فاتح والی نیلامیاں۔ | – |
| POST | `/auctions/winners/{id}/remind` | فاتح کو ادائیگی یاد دلائیں۔ | `id` |
| POST | `/auctions/winners/{id}/offer-second` | آئٹم اگلے بولی دہندہ کو پیش کریں۔ | `id` |
| GET | `/auctions/statistics` / `/export` | رپورٹنگ اور ایکسپورٹ۔ | – |
| GET | `/auctions/diagnostics` | سامنے آنے والی بے ربطیاں۔ | – |
| POST | `/auctions/diagnostics/repair` | نام دی گئی بے ربطیاں ٹھیک کریں۔ | `repairs` |
| GET / PATCH / PUT / POST | `/auctions/settings` | ترتیبات پڑھیں اور بدلیں۔ | – |
| GET | `/bids`, `/bids/{id}`, `/bids/recent`, `/bids/statistics`, `/bids/user/{user_id}` | تمام نیلامیوں کی بولیاں دیکھیں۔ | – |
| GET | `/public/auctions` | نیلامیوں کی عوامی فہرست۔ | عوامی، ریٹ لمٹ کے ساتھ |

بولی واپس لینے یا نیلامی منسوخ کرنے کے لیے `reason` لازمی رکھنا سوچا سمجھا فیصلہ ہے: دونوں ایک مقابلے میں مداخلت ہیں، اور وجہ ریکارڈ ہوتی ہے۔

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

| حصہ | ہُکس |
| --- | --- |
| پروڈکٹ کی قسم | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_process_product_meta_auction` |
| پروڈکٹ صفحہ | `woocommerce_single_product_summary`, `woocommerce_product_tabs`, `woocommerce_get_price_html` |
| کارٹ | `woocommerce_add_to_cart_validation`, `woocommerce_cart_item_class`, `_cart_item_name`, `_cart_item_quantity`, `woocommerce_before_calculate_totals` |
| چیک آؤٹ | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_processed` |
| آرڈر کی حالت | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_refunded` |
| آرڈر کا ڈسپلے | `woocommerce_order_item_meta_start`, `woocommerce_admin_order_item_headers` / `_values` |
| اکاؤنٹ | `woocommerce_account_menu_items` |
| ای میلز | `woocommerce_email_classes` — نیلامی کی سات ای میلز WooCommerce کی اصل ای میل کلاسز کے طور پر آتی ہیں |
| ایڈمن کی فہرست | `manage_product_posts_custom_column` |
| دیگر | `query_vars`, `template_redirect`, `body_class` |

**شارٹ کوڈز** `[aiowc_active_auctions]`، `[aiowc_auction_search]`، `[aiowc_my_auction_bids]` اور `[aiowc_my_watchlist]`۔

کارٹ کے ہُکس اس لیے اہم ہیں کہ جیتی گئی نیلامی کارٹ میں عام اضافے جیسی نہیں: تعداد ایک پر مقرر ہے اور قیمت جیتنے والی قیمت، اس لیے گاہک دونوں میں سے کچھ نہیں بدل سکتا۔

## ڈیٹا بیس اسکیما {#database-schema}

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_auctions` | نیلامی، جیسا اوپر بیان ہوا۔ |
| `{prefix}aiowc_auction_bids` | ہر بولی: رقم، پراکسی کی حد، نشانات، بولی دہندہ کی شناخت، IP ایڈریس اور یوزر ایجنٹ، اور کیا اس سے توسیع ہوئی۔ |
| `{prefix}aiowc_auction_watchlist` | کون سے گاہک کون سی نیلامیاں دیکھ رہے ہیں۔ |
| `{prefix}aiowc_auction_logs` | نیلامی کی تاریخ، جو مدت کے فلٹر کے مطابق صاف ہوتی ہے۔ |

## پس منظر کے کام {#background-jobs}

| ہُک | وقفہ | کام |
| --- | --- | --- |
| `aiowc_auction_closing` | ہر منٹ | نیلامیاں مقررہ وقت پر ختم کرتا اور فاتح طے کرتا ہے۔ |
| `aiowc_auction_start` | ہر 15 منٹ | شیڈول کی گئی نیلامیاں شروع کرتا ہے۔ |
| `aiowc_auction_ending_soon` | ہر 15 منٹ | دیکھنے والوں اور بولی دہندگان کو بتاتا ہے کہ نیلامی ختم ہونے والی ہے۔ |
| `aiowc_auction_payment_reminder` | ہر گھنٹے | ان فاتحین کو یاد دلاتا ہے جنہوں نے ادائیگی نہیں کی۔ |
| `aiowc_auction_cleanup` | روزانہ | مقررہ مدت سے پرانے لاگ صاف کرتا ہے۔ |

نیلامیاں وقت پر ختم نہ ہوں تو سب سے پہلے ہر منٹ والے بند کرنے کے کام کو دیکھیں: یہ WP-Cron کے واقعی چلنے پر منحصر ہے، اور کم ٹریفک والی سائٹ پر اس کا مطلب صفحہ کھلنے سے چلنے والے cron کے بجائے سسٹم کا اصل cron ہے۔

## ڈویلپرز کے لیے ایکشن ہُکس {#action-hooks-for-integrators}

مراحل: `aiowc_auction_created`، `_updated`، `_deleted`، `_status_changed`، `_extended`، `_bid_placed`، `_user_outbid`، `_buy_now`، `_auto_relist`، `aiowc_sealed_bids_revealed`۔

اطلاعات: `aiowc_auction_started_notification`، `_ended_notification`، `_ended_seller_notification`، `_no_winner_notification`، `_winner_notification`، `_second_chance_notification`، `_cancelled_notify`، `_payment_reminder`، `_payment_overdue`، `_payment_confirmation`، اور بند نیلامی کی دو اطلاعات۔

فلٹرز: `aiowc_auction_max_bids_per_minute`، `aiowc_auction_log_retention_days`، `aiowc_ending_soon_notification_windows`، `aiowc_payment_reminder_thresholds`۔

## حق کی حدیں {#entitlement-limits}

`auctions` صرف آن یا آف کا حق ہے، نیلامیوں، بولیوں یا واچ لسٹ کے اندراجات پر کوئی حد نہیں۔ بولی کی ریٹ لمٹ ایک فلٹر ہے۔

## حالت کی جانچ {#health-check}

ٹیبلز موجود نہ ہوں یا WooCommerce غیر فعال ہو تو ماڈیول انتباہ دیتا ہے، ورنہ بتاتا ہے کہ وہ معمول کے مطابق کام کر رہا ہے۔ تشخیص کا روٹ کہیں زیادہ تفصیل دیتا ہے، بشمول ان بے ربطیوں کے جنہیں وہ ٹھیک کر سکتا ہے۔

## معلوم کمیاں {#known-gaps}

- **ہر بولی کے ساتھ بولی دہندہ کا IP ایڈریس اور یوزر ایجنٹ محفوظ ہوتا ہے۔** نیلامی کے لیے اس کا جواز ہے — جعلی بولیوں اور تنازعات کی تحقیق اسی ریکارڈ سے ممکن ہے — اور اسٹور کی رازداری کی اطلاع میں اس کا ذکر ضروری ہے۔ ⁦2026-09-13⁩ سے اس کی حد مقرر ہے: صفائی کا کام `aiowc_auction_bid_retention_days` سے پرانی بولیوں کے `ip_address` اور `user_agent` خالی کر دیتا ہے؛ اس کی طے شدہ قدر وہی ہے جو `aiowc_auction_log_retention_days` سے نکلے، اس لیے جب تک اسٹور خود دو نہ چاہے، مدت کی ایک ہی ترتیب ہے۔
- 🔴 **بولی کی قطار خود باقی رہتی ہے، صرف شناخت والے دو کالم خالی ہوتے ہیں۔** یہ قطار مکمل فروخت کا نیلامی کا ریکارڈ ہے؛ اسے حذف کرنا طے شدہ نتیجے کو بدلنا ہوتا۔
- 🔴 **بند کرنے والا کام ہر منٹ کے لیے ہے، مگر WP-Cron صرف صفحے کی درخواست پر چلتا ہے۔** کم مصروف اسٹور پر یہ کام اگلے وزیٹر کے آنے پر ہوتا ہے، اس لیے نیلامی اپنے وقت کے بعد بھی بولیاں قبول کر سکتی ہے۔ نیلامی سے بیچنے والے اسٹور کو سسٹم کا اصل cron اور `DISABLE_WP_CRON` چاہیے؛ یہ ڈیپلائمنٹ کی شرط ہے، کوئی ترتیب نہیں۔
- ماڈیول میں ترتیبات کا کوئی کانسٹنٹ نہیں، اس لیے نئی نیلامی کی طے شدہ قدریں کوڈ میں کسی ایک جگہ درج نہیں۔
- بند نیلامی کی بولیاں گاہکوں سے چھپی رہتی ہیں، مگر نیلامی جاری ہونے کے دوران بھی کوئی بھی ایڈمن بولیوں کے روٹس سے انہیں پڑھ سکتا ہے۔
- دوسرے موقع کی پیشکش اور دوبارہ لسٹ کرنا دستی کام ہیں، سوائے اس کے کہ نیلامی پر `allow_auto_relist` سیٹ ہو۔
