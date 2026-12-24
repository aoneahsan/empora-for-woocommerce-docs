---
id: rewards-points
title: "انعامات اور پوائنٹس"
description: "وفاداری پوائنٹس کا کھاتہ: خریداری، سائن اپ، جائزوں اور ریفرلز پر پوائنٹس، اونچے درجوں کے لیے زیادہ شرح، ختم ہونے والے پوائنٹس، اور چیک آؤٹ پر خرچ۔"
keywords:
  - woocommerce loyalty points
  - rewards program
  - points redemption
  - loyalty tiers
format: md
---
## جائزہ {#overview}

انعامات اور پوائنٹس گاہکوں کو ان کے کاموں پر پوائنٹس دیتا ہے — خریداری، سائن اپ، جائزہ لکھنا، کسی کو ریفر کرنا — اور انہیں یہ پوائنٹس چیک آؤٹ پر رعایت کے طور پر خرچ کرنے دیتا ہے۔

پوائنٹس ایک کھاتہ ہیں۔ ہر حرکت ایک قطار لکھتی ہے: قسم، پوائنٹس کی تعداد، پہلے اور بعد کا بیلنس، کہاں سے آئے اور کب ختم ہوں گے۔ ساتھ ہر گاہک کی بیلنس کی ایک قطار چلتے ٹوٹل کے طور پر رکھی جاتی ہے، تاکہ کارٹ کو گاہک کے پوائنٹس جاننے کے لیے پورا کھاتہ جمع نہ کرنا پڑے۔

**درجے** اس کے اوپر ہیں: درجہ پوائنٹس کی ایک حد اور ایک ضرب ہے، اس لیے زیادہ کمانے والا گاہک تیزی سے کماتا ہے۔ درجہ بدلنے پر اپنے ایونٹس چلتے ہیں۔

یہ وفاداری پروگرام چلانے والے اسٹورز کے لیے ہے۔

## دستیابی {#availability}

| آئٹم | قدر |
| --- | --- |
| ماڈیول کلید | `rewards_points` |
| درجہ | پریمیم |
| حق کی کلید | `rewards_points` |
| ایڈمن ٹیب | `rewards-points` |
| آن ہونے کا آپشن | `aiowc_module_enabled_rewards_points` (آن کرنے تک آف) |
| REST نیم اسپیس | `aiowc/v1` |

ماڈیول آن کرنے پر نیچے دیے گئے چار ٹیبلز بنتے ہیں اور تین کام شیڈول ہوتے ہیں۔

⁦`registerHooks()`⁩ اپنی کوئی لائسنس کی جانچ نہیں کرتا؛ ماڈیول رجسٹری اسے بلانے سے پہلے ایک ہی جگہ حق جانچتی ہے۔ یہ ماڈیول کے **ای میل آٹومیشن کے ٹرگرز** بھی رجسٹر کرتا ہے، اس لیے پوائنٹس کے ایونٹس ای میل آٹومیشن ماڈیول کے سلسلے چلا سکتے ہیں۔

## ترتیبات {#settings}

طے شدہ قدریں `Service/RewardsSettings.php` میں ہیں: کرنسی کی ہر اکائی پر ایک پوائنٹ، 365 دن بعد ختم ہونے والے پوائنٹس، وغیرہ۔ ایڈمن اسکرین انہیں `GET`/`PUT /rewards/settings` سے پڑھتی اور لکھتی ہے۔

## کمانا {#earning}

کمانے کا قاعدہ طے کرتا ہے کہ گاہک کو کیا ملے:

| خانہ | مطلب |
| --- | --- |
| `rule_type` | قاعدہ کس پر انعام دیتا ہے — خریداری، سائن اپ، جائزہ یا ریفرل۔ |
| `points_per_currency` | آرڈر کی رقم کی ہر اکائی پر پوائنٹس، چار اعشاریہ مقامات تک۔ |
| `bonus_points` | مقررہ انعام، ان قواعد کے لیے جو خرچ کے تناسب سے نہیں۔ |
| `multiplier` | بنیادی انعام پر لگایا جاتا ہے۔ |
| `target_type`, `target_ids` | قاعدے کو خاص پروڈکٹس یا زمروں تک محدود کرتا ہے۔ |
| `min_order_value` | کم سے کم رقم جس سے نیچے قاعدہ نہیں چلتا۔ |
| `valid_from`, `valid_until` | وہ مدت جس میں قاعدہ لاگو رہتا ہے۔ |
| `priority`, `is_active` | ترتیب، اور یہ کہ قاعدہ چلے یا نہیں۔ |

انعام اصل واقعات سے ملتے ہیں: خریداری کے لیے `woocommerce_order_status_completed`، سائن اپ کے لیے `user_register`، اور جائزے کے لیے `comment_post` اور `wp_set_comment_status` — اس لیے جائزے کے پوائنٹس صرف بھیجنے پر نہیں بلکہ **منظوری کی حالت** پر ملتے ہیں۔

آرڈر کارآمد نہ رہے تو پوائنٹس واپس لیے جاتے ہیں: ماڈیول `woocommerce_order_status_cancelled`، `_failed` اور `woocommerce_order_refunded` سے جڑتا ہے، اور ایسا ہونے پر `aiowc_rp_order_points_reversed` چلاتا ہے۔

## درجے {#tiers}

| خانہ | مطلب |
| --- | --- |
| `tier_id`, `name` | درجے کی کلید اور نظر آنے والا نام۔ |
| `min_points`, `max_points` | اب تک کے کل پوائنٹس کی وہ حد جو اس درجے میں آتی ہے۔ |
| `multiplier` | یہ درجہ کتنی تیزی سے کماتا ہے۔ |
| `benefits` | درجہ کیا دیتا ہے، متن میں۔ |
| `color`, `icon` | درجہ کیسے دکھایا جاتا ہے۔ |

حد پار ہونے پر `aiowc_rp_tier_upgraded` یا `aiowc_rp_tier_downgraded` چلتا ہے — نیچے جانا بھی شامل ہے، اس لیے درجہ مستقل نہیں جب تک اسٹور کی حدیں اسے ایسا نہ بنائیں۔

## استعمال کرنا {#redeeming}

سائن اِن گاہک کارٹ پر پوائنٹس لگاتا ہے اور ماڈیول انہیں `woocommerce_cart_calculate_fees` پر رعایت میں بدلتا ہے۔ ⁦`/public/rewards/max-redeemable`⁩ بتاتا ہے کہ موجودہ کارٹ پر زیادہ سے زیادہ کتنے پوائنٹس خرچ ہو سکتے ہیں، تاکہ خانہ بعد میں ناکام ہونے کے بجائے خود حد لگا دے۔

## میعاد {#expiry}

پوائنٹس کے ساتھ `expires_at` ہوتا ہے۔ روزانہ کا کام تاریخ گزرے پوائنٹس ختم کرتا ہے اور ہفتہ وار کام بیلنس دوبارہ حساب کرتا ہے؛ اسی سے ہر گاہک کا ٹوٹل کھاتے کے مطابق رہتا ہے۔ گاہکوں کو پہلے خبردار کیا جاتا ہے — بیلنس کی قطار میں `expiring_soon` اور `next_expiry_date` ہوتے ہیں، اور یاد دہانی کا کام انہیں ای میل کرتا ہے۔

## ایڈمن اسکرین {#admin-screen}

**انعامات اور پوائنٹس** ٹیب جائزہ، بیلنس کے ساتھ گاہکوں کی فہرست، سب سے زیادہ کمانے والے اور درجوں کی تقسیم دکھاتا ہے؛ کمانے کے قواعد اور درجے سنبھالتا ہے؛ ایک گاہک کے پوائنٹس ریکارڈ کے ساتھ بدلتا ہے؛ حالیہ سرگرمی اور گاہک کا اپنا لین دین دکھاتا ہے؛ اور اس میں ماڈیول کی کنفیگریشن جانچنے کا **تشخیص** کا اینڈ پوائنٹ ہے۔

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

تمام روٹس ⁦`aiowc/v1`⁩ پر ہیں اور ⁦`{ success, data, message }`⁩ کی شکل میں جواب دیتے ہیں۔

### ایڈمن کے روٹس — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| میتھڈ | راستہ | مقصد |
| --- | --- | --- |
| GET | `/rewards/overview` | پروگرام کے ٹوٹل۔ |
| GET | `/rewards/customers` | گاہک اور ان کے بیلنس۔ |
| GET | `/rewards/customers/{id}` | ایک گاہک۔ |
| GET | `/rewards/customers/{id}/transactions` | اس گاہک کا کھاتہ۔ |
| POST | `/rewards/customers/{id}/recalculate` | ایک گاہک کا بیلنس ابھی دوبارہ حساب کریں۔ |
| POST | `/rewards/customers/{id}/adjust` | پوائنٹس شامل کریں یا ہٹائیں (`points`)۔ |
| GET | `/rewards/top-earners` | سب سے زیادہ بیلنس۔ |
| GET | `/rewards/activity` | تمام گاہکوں کی حالیہ حرکات۔ |
| GET / POST | `/rewards/earning-rules` | کمانے کے قواعد کی فہرست اور نیا بنانا۔ |
| GET / PATCH / PUT / POST / DELETE | `/rewards/earning-rules/{id}` | ایک قاعدے کا انتظام۔ |
| GET / POST | `/rewards/tiers` | درجوں کی فہرست اور نیا بنانا۔ |
| GET / PATCH / PUT / POST / DELETE | `/rewards/tiers/{id}` | ایک درجے کا انتظام کریں۔ |
| GET | `/rewards/tiers/distribution` | گاہک درجوں میں کیسے بٹے ہیں۔ |
| GET | `/rewards/diagnostics` | ماڈیول کی اپنی حالت کی تفصیل۔ |
| POST | `/rewards/diagnostics/recalculate` | تمام بیلنس ابھی دوبارہ حساب کریں۔ |
| POST | `/rewards/diagnostics/expire` | جن پوائنٹس کی میعاد پوری ہو گئی انہیں ابھی ختم کریں۔ |
| GET / PATCH / PUT / POST | `/rewards/settings` | ترتیبات پڑھیں اور بدلیں۔ |

### گاہک کے روٹس {#customer-routes}

| میتھڈ | راستہ | مقصد | اجازت |
| --- | --- | --- | --- |
| GET | `/public/rewards/balance` | بلانے والے کا بیلنس۔ | سائن اِن گاہک |
| GET | `/public/rewards/transactions` | بلانے والے کا کھاتہ۔ | سائن اِن گاہک |
| GET | `/public/rewards/tier` | بلانے والے کا درجہ۔ | سائن اِن گاہک |
| GET | `/public/rewards/expiring` | جلد ختم ہونے والے پوائنٹس۔ | سائن اِن گاہک |
| GET | `/public/rewards/max-redeemable` | اس کارٹ پر زیادہ سے زیادہ کتنے خرچ ہو سکتے ہیں۔ | سائن اِن گاہک |
| POST | `/public/rewards/apply` | کارٹ پر پوائنٹس خرچ کریں (`points`)۔ | سائن اِن گاہک |
| DELETE | `/public/rewards/remove` | لگائے گئے پوائنٹس کارٹ سے ہٹائیں۔ | سائن اِن گاہک |
| GET | `/public/rewards/applied` | اس کارٹ پر کیا لاگو ہے۔ | سائن اِن گاہک |
| GET | `/public/rewards/calculate` | آرڈر پر کتنے پوائنٹس ملیں گے — سائن اِن کے بغیر بھی چلتا ہے۔ | عوامی، ریٹ لمٹ کے ساتھ |

بیلنس سے متعلق ہر روٹ گاہک کو سیشن سے پہچانتا ہے، اس لیے ایک گاہک کے روٹس کبھی دوسرے کا ڈیٹا نہیں دے سکتے۔ واحد استثنا ⁦`/calculate`⁩ ہے، اور وہ کوئی ذاتی چیز نہیں پڑھتا — صرف بتاتا ہے کہ «اس پر کتنے ملیں گے»، اور اسی سے پروڈکٹ صفحہ سائن اِن نہ ہونے والے وزیٹر کو بھی پوائنٹس بتا سکتا ہے۔

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

| حصہ | ہُکس |
| --- | --- |
| کمانا | `woocommerce_order_status_completed`, `_processing`, `user_register`, `comment_post`, `wp_set_comment_status` |
| واپسی | `woocommerce_order_status_cancelled`, `_failed`, `woocommerce_order_refunded` |
| کارٹ | `woocommerce_cart_calculate_fees`, `_before_cart_totals`, `_cart_totals_before_order_total`, `_cart_emptied` |
| چیک آؤٹ | `woocommerce_checkout_order_processed` |
| ڈسپلے | `woocommerce_single_product_summary`, `_after_shop_loop_item_title`, `woocommerce_thankyou` |
| اکاؤنٹ | `woocommerce_account_menu_items`, `woocommerce_account_dashboard` |
| آرڈر کا ڈسپلے | `woocommerce_order_details_after_order_table`, `woocommerce_email_after_order_table` |
| AJAX | `wp_ajax_aiowc_rp_apply_points`, `wp_ajax_aiowc_rp_remove_points` |

AJAX ہینڈلرز کا **کوئی `nopriv` متبادل نہیں**، اور یہ ماڈیول کے ڈیزائن کے مطابق ہے: پوائنٹس اکاؤنٹ کے ہوتے ہیں، اس لیے سائن اِن نہ ہونے والے وزیٹر کے پاس لگانے کو کچھ نہیں۔

## ڈیٹا بیس اسکیما {#database-schema}

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_points_ledger` | ہر حرکت: گاہک، قسم، پوائنٹس، پہلے اور بعد کا بیلنس، ماخذ اور اس کی ID، تفصیل، میعاد، کس نے کی۔ |
| `{prefix}aiowc_points_earning_rules` | قواعد: قسم، نام، کرنسی پر پوائنٹس، ہدف، ضرب، آرڈر کی کم سے کم رقم، بونس پوائنٹس، کارآمد مدت۔ |
| `{prefix}aiowc_points_user_balance` | ہر گاہک کی ایک قطار: کمائے، خرچ کیے اور ختم ہوئے ٹوٹل، موجودہ بیلنس، جلد ختم ہونے والے پوائنٹس اور کب، درجہ، آخری سرگرمی۔ |
| `{prefix}aiowc_points_tiers` | درجے: کلید، نام، پوائنٹس کی حد، ضرب، فائدے، رنگ اور آئیکن۔ |

بیلنس کی قطار **کھاتے کے ساتھ رکھا جانے والا چلتا ٹوٹل** ہے، اصل ماخذ نہیں۔ دونوں کبھی الگ ہو جائیں تو ہفتہ وار دوبارہ حساب کا کام اسے کھاتے کے مطابق لے آتا ہے۔

## پس منظر کے کام {#background-jobs}

| ہُک | وقفہ | کام |
| --- | --- | --- |
| `aiowc_rp_expire_points` | روزانہ | تاریخ گزرے پوائنٹس ختم کرتا ہے اور اس کی کھاتے کی قطاریں لکھتا ہے۔ |
| `aiowc_rp_expiration_reminder` | روزانہ | ان گاہکوں کو ای میل کرتا ہے جن کے پوائنٹس ختم ہونے والے ہیں۔ |
| `aiowc_rp_balance_recalc` | ہفتہ وار | ہر بیلنس کی قطار کھاتے سے دوبارہ بناتا ہے۔ |

ہر کام مکمل ہونے پر اپنا ایونٹ چلاتا ہے — `aiowc_rp_expiration_job_completed`، `_reminder_job_completed`، `_recalc_job_completed` — تاکہ اسٹور دیکھ سکے کہ کام واقعی چلے۔

## ڈویلپرز کے لیے ایکشن ہُکس {#action-hooks-for-integrators}

پوائنٹس کے ایونٹس: `aiowc_rp_points_added`، `_subtracted`، `_redeemed`، `_refunded`، `_expiring`، `_expired`، `_balance_adjusted`، `_applied_to_cart`، `_removed_from_cart`۔

انعام کے ایونٹس: `aiowc_rp_order_points_awarded`، `_order_points_reversed`، `_signup_bonus_awarded`، `_review_bonus_awarded`، `_referral_bonus_awarded`۔

درجوں کے ایونٹس: `aiowc_rp_tier_upgraded`، `aiowc_rp_tier_downgraded`۔

ساتھ `aiowc_rp_earning_rule_created`، `aiowc_rp_settings_updated`، اوپر دیے گئے کام مکمل ہونے کے تین ایونٹس، اور ای میل آٹومیشن کے لیے `aiowc_ea_fire_trigger`۔

## حق کی حدیں {#entitlement-limits}

`rewards_points` صرف آن یا آف کا حق ہے، قواعد، درجوں، گاہکوں یا کھاتے کی قطاروں کی تعداد پر کوئی حد نہیں۔ پوائنٹس کی قدریں اور حدیں اسٹور کی ترتیبات ہیں۔

## حالت کی جانچ {#health-check}

ٹیبلز موجود نہ ہوں یا WooCommerce غیر فعال ہو تو ماڈیول انتباہ دیتا ہے، ورنہ بتاتا ہے کہ وہ معمول کے مطابق کام کر رہا ہے۔ ⁦`/rewards/diagnostics`⁩ روٹ حالت کی جانچ سے زیادہ تفصیل دیتا ہے۔

## معلوم کمیاں {#known-gaps}

- **ہر گاہک کا بیلنس کیش کیا ہوا ٹوٹل ہے جو ہفتہ وار ملایا جاتا ہے۔** اس دوران کارٹ اور گاہک کو یہی نظر آتا ہے۔ ایڈمن کسی بھی وقت ایک گاہک کا یا سب کا بیلنس دوبارہ حساب کرا سکتا ہے۔
- **ریفرل بونس کا ایونٹ چلتا ہے مگر ماڈیول کا اپنا کوئی ریفرل نظام نہیں** — `aiowc_rp_referral_bonus_awarded` اس لیے ہے کہ کوئی اور اسے بلائے، اس لیے ریفرل کے پوائنٹس کا انحصار کسی دوسرے ماڈیول یا اپنے کوڈ پر ہے۔
- درجہ بیلنس کی قطار پر محفوظ ہوتا ہے، اس لیے حد پار ہوتے ہی نہیں بلکہ بیلنس کے ساتھ ہی تازہ ہوتا ہے۔
- پوائنٹس کارٹ پر رعایت ہیں؛ انہیں کسی خاص پروڈکٹ پر خرچ کرنے یا اسٹور کریڈٹ میں بدلنے کا کوئی طریقہ نہیں۔
