---
id: reviews
title: "بہتر جائزے"
description: "WooCommerce کے جائزوں کو بدلنے کے بجائے بڑھائیں: خوبیاں اور خامیاں، ذیلی ریٹنگز، سفارش کا نشان اور تصاویر، سب WordPress کے تبصرے کے ساتھ۔"
keywords:
  - woocommerce reviews
  - verified purchase
  - review photos
  - sub-ratings
format: md
---
## کیا کرنا ہے {#goal}

WooCommerce کے اپنے پروڈکٹ جائزوں کو بدلنے کے بجائے بڑھائیں۔ جائزہ WordPress کا تبصرہ ہی رہتا ہے؛ یہ ماڈیول اس کے ساتھ منظم اضافے جوڑتا ہے — خوبیاں اور خامیاں، ذیلی ریٹنگز، سفارش کا نشان، تصاویر اور ویڈیوز، مفید ہونے کے ووٹ اور دکان کا جواب — اور جائزوں کی فہرست کے اوپر ریٹنگ کا خلاصہ دکھاتا ہے۔

## درجہ اور حق {#tier-and-entitlement}

| خانہ | قدر |
| --- | --- |
| درجہ | **مفت بنیادی حصہ** |
| حق کی کلید | `reviews` |
| ایڈمن ٹیب | `reviews` |
| ماڈیول کلید | `reviews` |
| ترتیبات کا سابقہ | `aiowc_rev_` |

یہ اس گروپ کے ان پانچ ماڈیولز میں سے ہے جو مفت درجے میں آتے ہیں؛ باقی پریمیم ہیں۔ ہُکس پھر بھی صرف `aiowc_module_enabled_reviews` درست ہونے پر رجسٹر ہوتے ہیں۔

## کوڈ کیا کرتا ہے {#what-the-code-does}

- WooCommerce کے جائزے کے فارم میں اضافی خانے، جو `comment_post` پر تبصرے کے ساتھ محفوظ ہوتے ہیں۔
- پروڈکٹ کے جائزوں کی فہرست کے اوپر ریٹنگ کا خلاصہ۔
- تصدیق شدہ خریداری کا بیج، `comment_text` فلٹر سے جائزے کے متن میں شامل۔
- ہر جائزے کے متن کے بعد اس کی تصاویر اور ویڈیوز اور مفید ہونے کے ووٹ کے بٹن۔
- ہر جائزے پر مفید ہونے کے ووٹ درج، اور پروڈکٹ کے سب سے مفید جائزے دینے والا اینڈ پوائنٹ۔
- دکان کا جواب، جائزے کے ساتھ اپنے وقت سمیت محفوظ۔
- میڈیا کی منظوری: `auto_approve_media` آن نہ ہو تو اپ لوڈز منظوری کے لیے روکے جاتے ہیں، اور دکان انہیں دیکھ، منظور یا حذف کر سکتی ہے۔
- جائزے کا تبصرہ حذف ہونے پر اس کی ماڈیول کی اپنی قطاریں بھی ہٹ جاتی ہیں (`delete_comment`)۔

### ہر جائزے کے ساتھ محفوظ منظم خانے {#structured-fields-stored-per-review}

`pros`، `cons`، `quality_rating`، `value_rating`، `features_rating` اور `recommended`۔

### میڈیا اپ لوڈز کیسے سنبھالے جاتے ہیں {#media-upload-handling}

اپ لوڈز ⁦`wp_handle_upload()`⁩ کے ذریعے WordPress کے میڈیا میں جاتے ہیں۔ قسم کی جانچ کلائنٹ کے بتائے ہوئے `Content-Type` پر نہیں بلکہ ڈسک پر موجود فائل پر ⁦`wp_check_filetype_and_ext()`⁩ سے ہوتی ہے، اور صرف `image/jpeg`، `image/png`، `image/gif`، `image/webp` اور `video/mp4` قبول ہوتے ہیں۔ WordPress کو تصدیق شدہ قسم ہی دی جاتی ہے۔

## ترتیبات {#settings}

الگ الگ آپشنز، ہر ایک `aiowc_rev_` سابقے کے ساتھ، `admin_init` پر `aiowc_reviews` گروپ میں رجسٹر۔ طے شدہ قدریں ⁦`ReviewsModule::getDefaultSettings()`⁩ سے آتی ہیں۔

| آپشن (`aiowc_rev_` + کلید) | طے شدہ | مطلب |
| --- | --- | --- |
| `enable_pros_cons` | `true` | خوبیوں اور خامیوں کے خانے پیش کریں |
| `enable_sub_ratings` | `true` | معیار، قدر اور خصوصیات کی ریٹنگز پیش کریں |
| `enable_recommendations` | `true` | «سفارش کریں گے» کا نشان پیش کریں |
| `enable_voting` | `true` | مفید ہونے کے ووٹ پیش کریں |
| `enable_photos` | `true` | تصاویر کے اپ لوڈ قبول کریں |
| `enable_videos` | `false` | ویڈیوز کے اپ لوڈ قبول کریں |
| `auto_approve_media` | `false` | اپ لوڈ کیا گیا میڈیا منظوری کے بغیر شائع کریں |
| `max_photos` | `5` | ہر جائزے میں کتنی تصاویر کی اجازت ہے |
| `enable_reminders` | `true` | جائزے کی یاد دہانی کی ای میلز بھیجیں |
| `reminder_days` | `7` | آرڈر کے کتنے دن بعد یاد دہانی جائے |
| `auto_hide_reports` | `5` | کتنی شکایات پر جائزہ خود بخود چھپ جائے |
| `verified_badge_only` | `false` | صرف تصدیق شدہ خریداروں کے جائزے دکھائیں |

## ایڈمن اسکرین {#admin-screen}

ایڈمن ٹیب `reviews`۔ تین ٹیبز، اور کھلا ہوا ٹیب URL کے ہیش میں `reviewsTab` کے تحت رہتا ہے:

- **جائزہ** — جائزوں کی سرگرمی۔
- **ریویوز کے ساتھ آیا میڈیا** — میڈیا کی منظوری کی قطار، منظور اور حذف کے عمل کے ساتھ۔
- **ترتیبات** — اوپر والے آپشنز۔

## ڈیٹا بیس اسکیما {#database-schema}

`Schema/DatabaseSchema.php` انہیں اسکیما ورژن `1.0.0` پر بناتا ہے۔ خود جائزہ WordPress کا تبصرہ ہی رہتا ہے؛ ان ٹیبلز میں صرف اضافے ہیں۔

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_reviews_meta` | خوبیاں، خامیاں، ذیلی ریٹنگز اور سفارش کا نشان، تبصرے کی ID کے ساتھ |
| `{prefix}aiowc_reviews_votes` | مفید ہونے کے ووٹ اور شکایات |
| `{prefix}aiowc_reviews_media` | اپ لوڈ کی گئی تصاویر اور ویڈیوز، منظوری کی حالت کے ساتھ |

## REST اینڈ پوائنٹس {#rest-endpoints}

نیم اسپیس ⁦`aiowc/v1`⁩۔ یہ مشترکہ شکل کے بجائے سیدھا ڈیٹا دیتے ہیں۔

### عوامی اور گاہک {#public-and-customer}

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس | اجازت |
| --- | --- | --- | --- | --- |
| GET | `/products/{product_id}/reviews/summary` | پروڈکٹ کی ریٹنگ کا خلاصہ | `product_id` | ریٹ لمٹ کے ساتھ عوامی پڑھائی |
| GET | `/products/{product_id}/reviews/helpful` | سب سے مفید جائزے، `limit` تک | `product_id` | ریٹ لمٹ کے ساتھ عوامی پڑھائی |
| GET | `/reviews/{id}` | ایک جائزے کے اضافے پڑھیں | `id` | ریٹ لمٹ کے ساتھ عوامی پڑھائی |
| POST | `/reviews/{id}/vote` | مفید ہونے کا ووٹ یا شکایت دیں؛ `reason` اختیاری ہے | `id`, `vote_type` | عوامی لکھائی کی جانچ |
| POST | `/reviews/{id}/meta` | خوبیاں، خامیاں، ذیلی ریٹنگز اور سفارش کا نشان محفوظ کریں | `id` | ریویو کا مالک |
| POST | `/reviews/{id}/media` | تصویر یا ویڈیو اپ لوڈ کریں | `id` | ریویو کا مالک |

### دکان {#shop}

اجازت: ایڈمن۔

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| POST | `/reviews/{id}/reply` | جائزے پر دکان کا جواب لکھیں | `id`, `reply` |
| GET | `/reviews/media` | میڈیا کی قطار، `status` کے فلٹر کے ساتھ، `limit` تک | — |
| POST | `/reviews/media/{id}/approve` | میڈیا کا ایک آئٹم منظور کریں | `id` |
| GET | `/reviews/summary` | پوری دکان کی ریٹنگ کے ٹوٹل | — |
| DELETE | `/reviews/media/{id}` | میڈیا کا ایک آئٹم حذف کریں | `id` |
| GET | `/reviews/settings` | ترتیبات پڑھیں | — |
| POST | `/reviews/settings` | ترتیبات بدلیں | — |

## WooCommerce اور WordPress کے ساتھ انٹیگریشن {#woocommerce-and-wordpress-integration}

| ہُک | اثر |
| --- | --- |
| `woocommerce_before_single_product_reviews` | ریٹنگ کا خلاصہ دکھاتا ہے |
| `woocommerce_product_review_comment_form_args` | جائزے کے فارم کے آرگومنٹس بدلتا ہے |
| `comment_form_before_fields` | فارم میں اضافی خانے شامل کرتا ہے |
| `comment_post` | نئے تبصرے کے ساتھ اضافی خانے محفوظ کرتا ہے |
| `comment_text` | تصدیق شدہ خریداری کا بیج شامل کرتا ہے |
| `woocommerce_review_after_comment_text` | جائزے کا میڈیا اور ووٹ کے بٹن دکھاتا ہے |
| `wp_enqueue_scripts` | ماڈیول کے ایسیٹس لوڈ کرتا ہے |
| `delete_comment` | حذف کیے گئے جائزے کی ماڈیول کی قطاریں ہٹاتا ہے |

کوئی شارٹ کوڈ یا بلاک رجسٹر نہیں ہوتا۔

## پس منظر کے کام {#background-jobs}

دونوں Action Scheduler کے ذریعے `aiowc-reviews` گروپ میں چلتے ہیں۔

| ہُک | شیڈول | مقصد |
| --- | --- | --- |
| `aiowc_reviews_moderation` | ہر گھنٹے | وہ جائزے چھپاتا ہے جن کی شکایات `auto_hide_reports` تک پہنچ گئیں؛ دکان کو اطلاع ہر جائزے پر دن میں ایک بار تک محدود ہے |
| `aiowc_reviews_send_reminders` | روزانہ، پہلی بار 10:00 پر | آرڈر کے `reminder_days` دن بعد گاہکوں کو جائزہ لکھنے کی ای میل کرتا ہے |

## حق کی حدیں {#entitlement-limits}

`reviews` مفت درجے کا حق ہے، اس لیے ماڈیول پریمیم لائسنس کے بغیر دستیاب ہے۔ `max_photos` ہر جائزے کی ترتیب ہے، لائسنس کی حد نہیں، اور جائزوں، ووٹوں یا کل میڈیا پر کوئی حد نہیں۔

## متعلقہ دستاویزات {#related-documentation}

- [ماڈیولز کا آرکیٹیکچر](/reference/architecture)
