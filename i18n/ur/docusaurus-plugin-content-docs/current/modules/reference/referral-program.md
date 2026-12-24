---
id: referral-program
title: "ریفرل پروگرام"
description: "ہر گاہک کو ریفرل کوڈ دیں، اس سے آنے والے سائن اپس اور آرڈرز اسی کے نام کریں، ہر ایک سے ملنے والا انعام درج کریں، اور لیڈر بورڈ پر درجہ بندی کریں۔"
keywords:
  - woocommerce referral program
  - referral codes
  - customer rewards
  - referral leaderboard
format: md
---
## کیا کرنا ہے {#goal}

ہر گاہک کو ریفرل کوڈ دیں، سائن اپس اور آرڈرز کو بھیجنے والے کے نام کریں، اور ریفر کرنے والے کا انعام درج کریں۔ یہ ان دکانوں کے لیے ہے جو چاہتی ہیں کہ گاہک گاہک لائیں، لیڈر بورڈ اور اختیاری درجوں کے ساتھ۔

دوست لانے والے گاہکوں کو انعام دینے کے بجائے دکان کی تشہیر کرنے والے پارٹنرز کو ادائیگی کرنی ہو تو [ایفیلیئیٹس](/modules/reference/affiliates-advanced) استعمال کریں۔ یہ ہر پارٹنر کا کمیشن بیلنس اور ادائیگی کی درخواستیں رکھتا ہے۔

## درجہ اور حق {#tier-and-entitlement}

| خانہ | قدر |
| --- | --- |
| درجہ | پریمیم |
| حق کی کلید | `referral-program` |
| ایڈمن ٹیب | `referrals` |
| ماڈیول کلید | `referral-program` |
| ترتیبات کا سابقہ | `aiowc_ref_` |

ہُکس صرف تب رجسٹر ہوتے ہیں جب `aiowc_module_enabled_referral-program` درست ہو اور لائسنس `referral-program` کے حق کی اجازت دے۔

## ریفرل کیسے پہچانا جاتا ہے {#how-attribution-works}

1. وزیٹر `?ref=CODE` کے ساتھ آتا ہے۔ `init` پر ترجیح 5 سے کلک درج ہوتا ہے اور کوڈ `cookie_duration` دن کے لیے `aiowc_ref` کوکی میں لکھا جاتا ہے۔
2. `user_register` پر کوکی کے کوڈ کے نام سائن اپ درج ہوتا ہے۔ `allow_self_referral` آن نہ ہو تو اپنے آپ کو ریفر کرنا رد ہوتا ہے۔
3. `woocommerce_checkout_order_processed` پر کوڈ سے ریفر کرنے والا معلوم کیا جاتا ہے اور آرڈر کی ریفرل قطار بنتی ہے۔ اسی آرڈر اور اسی ریفر کرنے والے کا زیر التوا ریفرل دوبارہ نہیں بنتا۔
4. `woocommerce_order_status_completed` پر ریفرل انعام کا اہل ہو جاتا ہے۔
5. روزانہ کا انعامات کا کام `min_order_total` اور `require_approval` کے مطابق اہل ریفرلز کے انعامات جاری کرتا ہے۔

## انعامات — کیسے پہنچائے جاتے ہیں {#rewards--how-a-payout-is-delivered}

`Service/RewardService.php` انعام کی قطار لکھتا ہے، اسے پہنچانے کی کوشش کرتا ہے، اور انعام کو `issued` اور ریفرل کو `paid` **صرف تب کرتا ہے جب کوئی سننے والا تصدیق کرے کہ انعام واقعی پہنچ گیا**۔ انعام کی ہر قسم بیرونی سننے والوں کے لیے ایک ایکشن چلاتی ہے، پھر ایک فلٹر پڑھتی ہے جو بتاتا ہے کہ انعام پہنچا یا نہیں:

| `reward_type` | چلایا گیا ایکشن | پہنچنے کا فلٹر | جواب کون دیتا ہے |
| --- | --- | --- | --- |
| `store_credit` | `aiowc_award_store_credit` | `aiowc_referral_store_credit_delivered` | **والٹ** ماڈیول، آن ہونے پر |
| `coupon` | `aiowc_create_coupon_for_user` | `aiowc_referral_coupon_delivered` | خود ریفرل پروگرام ماڈیول |
| `cash` | کوئی ایکشن نہیں چلتا | — | کوئی نہیں — نیچے دیکھیں |

`store_credit` انعام گاہک کے والٹ میں جاتا ہے، اس لیے والٹ ماڈیول کا آن ہونا ضروری ہے۔ والٹ آف ہو تو فلٹر کا جواب کوئی نہیں دیتا، پہنچنے کی تصدیق نہیں ہوتی، اور انعام ادا شدہ قرار پانے کے بجائے `pending` رہتا ہے۔ سائٹ دونوں فلٹرز کے لیے اپنا سننے والا دے سکتی ہے۔

`cash` جان بوجھ کر شامل نہیں: خودکار ادائیگی نہیں ہے، اس لیے جب تک کوئی شخص ادائیگی درج نہ کرے، انعام `pending` رہتا ہے اور ریفرل وہیں رہتا ہے جہاں تھا۔

⁦`redeemReward()`⁩ صرف انعام کی قطار کو `issued` سے `redeemed` کرتا ہے۔

## ترتیبات {#settings}

`ModuleSettings` سے `aiowc_ref_` سابقے کے ساتھ پڑھی جاتی ہیں؛ طے شدہ قدریں `ReferralProgramModule::DEFAULTS` ہیں۔ دسوں استعمال ہوتی ہیں۔

| ترتیب | طے شدہ | مطلب |
| --- | --- | --- |
| `enable_referrals` | `true` | مرکزی سوئچ |
| `commission_type` | `percentage` | `commission_rate` کیسے پڑھا جاتا ہے |
| `commission_rate` | `10.0` | انعام کی مقدار، فیصد یا مقررہ رقم |
| `reward_type` | `store_credit` | `store_credit`، `coupon` یا `cash` میں سے ایک |
| `min_order_total` | `0.0` | انعام کے لیے ریفرل کے آرڈر کی کم سے کم رقم |
| `cookie_duration` | `30` | `aiowc_ref` کوکی کتنے دن رہے |
| `require_approval` | `false` | انعام جاری ہونے سے پہلے ریفرل کی منظوری ضروری ہو یا نہیں |
| `allow_self_referral` | `false` | صارف اپنا کوڈ خود استعمال کر سکے یا نہیں |
| `enable_tiers` | `true` | درجوں کا نظام لاگو ہو یا نہیں |
| `show_leaderboard` | `true` | عوامی لیڈر بورڈ پیش کیا جائے یا نہیں |

## ایڈمن اسکرین {#admin-screen}

ایڈمن ٹیب `referrals`۔ یہ حالت کے حساب سے ریفرلز کی فہرست، پروگرام کے اعداد و شمار اور ترتیبات کا فارم دکھاتا ہے۔

## ڈیٹا بیس اسکیما {#database-schema}

`Schema/ReferralsSchema.php` اسکیما ورژن `1.0.0` پر بناتی ہے۔

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_referral_codes` | ہر شریک صارف کا ایک کوڈ |
| `{prefix}aiowc_referrals` | پہچانے گئے سائن اپس اور آرڈرز، حالت کے ساتھ |
| `{prefix}aiowc_referral_rewards` | انعام کی قطاریں، `reward_type` کی طے شدہ قدر `store_credit` اور حالت `issued` یا `redeemed` کے ساتھ |
| `{prefix}aiowc_referral_tiers` | درجوں کی تعریفیں؛ صارف کا موجودہ درجہ `_aiowc_referral_tier_id` صارف میٹا میں رہتا ہے |

## REST اینڈ پوائنٹس {#rest-endpoints}

نیم اسپیس ⁦`aiowc/v1`⁩۔ تمام جوابات مشترکہ شکل میں آتے ہیں۔

### شریک صارف {#participant}

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس | اجازت |
| --- | --- | --- | --- | --- |
| GET | `/referrals/my-code` | سائن اِن صارف کا ریفرل کوڈ | — | سائن اِن |
| GET | `/referrals/stats` | سائن اِن صارف کے اپنے اعداد | — | سائن اِن |
| GET | `/referrals/rewards` | سائن اِن صارف کے انعامات | — | سائن اِن |
| POST | `/referrals/redeem` | ایک انعام استعمال کریں | `reward_id` | سائن اِن |

### عوامی {#public}

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس | اجازت |
| --- | --- | --- | --- | --- |
| GET | `/referrals/leaderboard` | سب سے زیادہ ریفر کرنے والے، `limit` تک | — | ریٹ لمٹ کے ساتھ عوامی پڑھائی |
| POST | `/referrals/track-click` | کوڈ پر کلک درج کریں | `code` | عوامی لکھائی کی جانچ |

### دکان {#shop}

اجازت: انتظام۔

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/referrals/admin/referrals` | ریفرلز کی فہرست، `status` کے فلٹر کے ساتھ، صفحہ وار | — |
| GET | `/referrals/admin/stats` | پروگرام کے اعداد و شمار | — |
| GET | `/referrals/settings` | ترتیبات پڑھیں | — |
| PUT / PATCH / POST | `/referrals/settings` | ترتیبات بدلیں | — |

## WooCommerce اور WordPress کے ساتھ انٹیگریشن {#woocommerce-and-wordpress-integration}

| ہُک | ترجیح | اثر |
| --- | --- | --- |
| `init` | 5 | درخواست سے `?ref=` پڑھتا ہے، کلک درج کرتا ہے اور `aiowc_ref` کوکی سیٹ کرتا ہے |
| `user_register` | 10 | سائن اپ کو کوکی کے کوڈ کے نام کرتا ہے |
| `woocommerce_checkout_order_processed` | 10 | آرڈر کی ریفرل قطار بناتا ہے |
| `woocommerce_order_status_completed` | 10 | ریفرل کو انعام کا اہل بناتا ہے |

### شارٹ کوڈ {#shortcode}

| شارٹ کوڈ | مقصد |
| --- | --- |
| `[aiowc_referral_dashboard]` | شریک صارف کا اپنا کوڈ، اعداد و شمار اور انعامات |

کوئی بلاک رجسٹر نہیں ہوتا۔

### جاری ہونے والے ایکشنز {#emitted-actions}

| کام | کب چلتا ہے |
| --- | --- |
| `aiowc_award_store_credit` | `store_credit` انعام جاری ہو — والٹ ماڈیول، آن ہونے پر |
| `aiowc_create_coupon_for_user` | `coupon` انعام جاری ہو — خود ریفرل پروگرام ماڈیول |
| `aiowc_track_event` جہاں `referral_reward_issued` | انعام کی قطار لکھی جائے |
| `aiowc_track_event` جہاں `referral_reward_redeemed` | انعام استعمال ہو |

## پس منظر کے کام {#background-jobs}

تینوں WordPress کے cron شیڈولر پر روزانہ چلتے ہیں۔

| ہُک | مقصد |
| --- | --- |
| `aiowc_referral_process_rewards` | اہل ریفرلز کے انعامات جاری کرتا ہے |
| `aiowc_referral_tier_updates` | ہر شریک صارف کا درجہ دوبارہ حساب کرتا ہے اور `_aiowc_referral_tier_id` لکھتا ہے |
| `aiowc_referral_cleanup` | رکھنے کی مدت سے پرانا ریفرل ڈیٹا صاف کرتا ہے |

## حق کی حدیں {#entitlement-limits}

`referral-program` کا حق پورے ماڈیول کو کھولتا ہے۔ `min_order_total` اور `commission_rate` پروگرام کی ترتیبات ہیں، لائسنس کی حدیں نہیں، اور کوڈز، ریفرلز یا انعامات پر کوئی حد نہیں۔

## متعلقہ دستاویزات {#related-documentation}

- [ماڈیولز کا آرکیٹیکچر](/reference/architecture)
