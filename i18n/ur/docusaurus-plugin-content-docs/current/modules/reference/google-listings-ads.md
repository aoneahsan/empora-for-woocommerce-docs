---
id: google-listings-ads
title: "Google Listings & Ads"
description: "OAuth سے جڑا Google Merchant Center سنک: صرف بدلی ہوئی پروڈکٹس بھیجنا، لسٹنگ کی حالت اور جانچ کے مسائل واپس پڑھنا، اور ٹوکنز کا انکرپٹڈ ذخیرہ۔"
keywords:
  - google merchant center
  - woocommerce google shopping
  - product sync
  - google content api
format: md
---
## جائزہ {#overview}

Google Listings & Ads اسٹور کو **OAuth** کے ذریعے Google Merchant Center اکاؤنٹ سے جوڑتا ہے اور Content API سے پروڈکٹس بھیجتا ہے۔ ہر پروڈکٹ کی ایک قطار ہوتی ہے جس میں Google کی آفر ID، Google کے مطابق لسٹنگ کی حالت — زیر التوا، منظور، نامنظور یا ختم ہونے کے قریب — اور Google کے بتائے ہوئے مسائل درج ہوتے ہیں۔

سنک شروع سے ہی صرف تبدیلیوں پر چلتا ہے: ہر قطار میں ایک **سنک ہیش** ہوتا ہے، اس لیے ہر بار پورا کیٹلاگ نہیں بلکہ صرف وہ جاتا ہے جو واقعی بدلا ہو۔

ہر سنک لاگ لکھتا ہے کہ کتنا ہوا، کیا ناکام ہوا اور کیوں، اور ماڈیول میں اپنی حالت درست کرنے کے لیے مرمت کے عمل کے ساتھ تشخیص بھی ہے۔

یہ ان اسٹورز کے لیے ہے جو اپنے کیٹلاگ کا اشتہار Google پر دیتے ہیں۔

## دستیابی {#availability}

| آئٹم | قدر |
| --- | --- |
| ماڈیول کلید | `google_listings_ads` |
| درجہ | پریمیم |
| حق کی کلید | `google_listings_ads` |
| ایڈمن ٹیب | `google-listings-ads` |
| آن ہونے کا آپشن | `aiowc_module_enabled_google_listings_ads` (آن کرنے تک آف) |
| REST نیم اسپیس | `aiowc/v1` |

⁦`registerHooks()`⁩ صرف REST روٹس اور کام رجسٹر کرتا ہے۔ **یہ ماڈیول WooCommerce میں کسی ہُک سے نہیں جڑتا** — نہ قیمتوں پر فلٹر لگاتا ہے، نہ کارٹ بدلتا ہے، نہ اسٹور فرنٹ پر کچھ دکھاتا ہے۔ یہ پروڈکٹس پڑھتا ہے اور Google سے بات کرتا ہے۔

## ترتیبات {#settings}

فیڈ کی ترتیبات اور سنک کی ترتیبات الگ ہیں، ہر ایک کے اپنے روٹس کے ساتھ۔

| فیڈ کی ترتیب | طے شدہ | مطلب |
| --- | --- | --- |
| `target_country` | `US` | وہ ملک جس کے لیے فیڈ ہے۔ |
| `content_language` | `en` | فیڈ کی زبان۔ |
| `channel` | `online` | `online` یا `local`۔ |
| `include_variations` | `true` | ویری ایشنز الگ آفرز کے طور پر بھیجی جائیں یا نہیں۔ |
| `include_out_of_stock` | `false` | اسٹاک ختم پروڈکٹس بھیجی جائیں یا نہیں۔ **طے شدہ طور پر آف۔** |
| `shipping_settings`, `tax_settings`, `category_mappings` | – | فیڈ کی کنفیگریشن، منظم قدروں کی صورت میں محفوظ۔ |

## جوڑنا {#connecting}

ماڈیول Google کے ساتھ OAuth کا پورا عمل کرتا ہے:

- `POST /google-listings-ads/connect` اسے شروع کرتا ہے۔
- `GET /google-listings-ads/oauth/callback` Google کی واپسی وصول کرتا ہے۔ یہ ایک **عوامی، ریٹ لمٹ والا** روٹ ہے، کیونکہ Google اسے تصدیق شدہ درخواست کے بجائے گاہک کے براؤزر میں بلاتا ہے۔
- `POST /google-listings-ads/disconnect` ٹوکنز منسوخ کرتا ہے۔

یہ `content` اور `userinfo.email` کی اجازتیں مانگتا ہے، اور منقطع کرنے پر ٹوکن کو صرف یہاں بھولنے کے بجائے Google کے منسوخی کے اینڈ پوائنٹ سے منسوخ کرتا ہے۔

🔴 **ٹوکنز انکرپٹ ہو کر محفوظ ہوتے ہیں۔** ماڈیول انہیں سادہ ترتیب کے بجائے ایک الگ ذخیرے میں رکھتا ہے جو لکھنے سے پہلے انکرپٹ اور پڑھتے وقت ڈی کرپٹ کرتا ہے۔ یہ دوسرے ماڈیول [Google Shopping فیڈ](/modules/reference/google-shopping-feed) سے واضح طور پر بہتر صورت ہے — اس صفحے کی حدود دیکھیں۔

## سنک کرنا {#syncing}

سنک `full`، `incremental` یا `single` ہوتا ہے، اور ہر بار ایک لاگ قطار لکھتا ہے: کتنے آئٹمز ہوئے اور کتنے ناکام، شروع اور مکمل ہونے کا وقت، ایرر کا پیغام اور تفصیل۔

قطاروں میں Google کا اپنا نقطۂ نظر واپس آتا ہے: `listing_status` وہ ہے جو Merchant Center آفر کے بارے میں کہتا ہے، اور `validation_issues` وہ جس پر اسے اعتراض ہے — اس لیے Google کی نامنظور کردہ پروڈکٹ Merchant Center میں لاگ اِن کیے بغیر WordPress ہی میں نظر آتی ہے۔

## ایڈمن اسکرین {#admin-screen}

**Google Listings & Ads** ٹیب کنکشن کا انتظام کرتا ہے، مرچنٹ اکاؤنٹ اور جائزہ دکھاتا ہے، فیڈ اور سنک کی ترتیبات بدلتا ہے، بنی ہوئی فیڈ کا پیش منظر دکھاتا اور ڈاؤن لوڈ کراتا ہے، ابھی سنک چلاتا ہے، سنک کی حالت اور لاگز دکھاتا ہے، پروڈکٹس کے جوڑ درج کرتا ہے، اور مرمت کے عمل کے ساتھ تشخیص چلاتا ہے۔

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

تمام روٹس ⁦`aiowc/v1`⁩ پر ہیں اور ⁦`{ success, data, message }`⁩ کی شکل میں جواب دیتے ہیں۔ OAuth کال بیک کے سوا سب کے لیے `manage_woocommerce` ضروری ہے۔

| میتھڈ | راستہ | مقصد |
| --- | --- | --- |
| POST | `/google-listings-ads/connect` | OAuth کا عمل شروع کریں۔ |
| GET | `/google-listings-ads/oauth/callback` | Google کی واپسی وصول کریں۔ عوامی، ریٹ لمٹ کے ساتھ۔ |
| POST | `/google-listings-ads/disconnect` | ٹوکنز منسوخ کریں اور بھلا دیں۔ |
| GET | `/google-listings-ads/connection` | اسٹور جڑا ہوا ہے یا نہیں۔ |
| GET | `/google-listings-ads/merchant` | جڑا ہوا Merchant Center اکاؤنٹ۔ |
| GET | `/google-listings-ads/overview` | لسٹنگز اور سنک کی حالت کا خلاصہ۔ |
| GET / POST | `/google-listings-ads/feed/settings` | فیڈ کی ترتیبات پڑھیں اور لکھیں۔ |
| GET | `/google-listings-ads/feed/preview` | بنی ہوئی فیڈ کا پیش منظر۔ |
| GET | `/google-listings-ads/feed/download` | اسے ڈاؤن لوڈ کریں۔ |
| GET / POST | `/google-listings-ads/sync/settings` | سنک کی ترتیبات پڑھیں اور بدلیں۔ |
| POST | `/google-listings-ads/sync/now` | سنک فوراً چلائیں۔ |
| GET | `/google-listings-ads/sync/status` | سنک چل رہی ہے یا نہیں۔ |
| GET | `/google-listings-ads/sync/logs` | پچھلے سنک۔ |
| GET | `/google-listings-ads/sync/logs/{id}` | ایک بار کے عمل کی تفصیل۔ |
| POST | `/google-listings-ads/sync/logs/clear` | سنک کا لاگ صاف کریں۔ |
| GET | `/google-listings-ads/mappings` | پروڈکٹس کے Google سے جوڑ اور ان کی حالت۔ |
| GET | `/google-listings-ads/diagnostics` | سامنے آنے والے مسائل۔ |
| POST | `/google-listings-ads/diagnostics/repair` | انہیں ٹھیک کریں۔ |

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

کوئی نہیں۔ ماڈیول WooCommerce کا کوئی ہُک رجسٹر نہیں کرتا — سنک چلنے پر WooCommerce کی اپنی APIs سے پروڈکٹس پڑھتا ہے، اور باقی وقت درخواست سے باہر رہتا ہے۔

## ڈیٹا بیس اسکیما {#database-schema}

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_google_feed_settings` | فیڈ کی کنفیگریشن: ہدف ملک، زبان، چینل، شامل کرنے کے نشان، شپنگ، ٹیکس اور زمروں کے جوڑ۔ |
| `{prefix}aiowc_google_product_mappings` | ہر پروڈکٹ کی ایک قطار: Google کی پروڈکٹ اور آفر IDs، لسٹنگ کی حالت، آخری سنک کا وقت، سنک ہیش اور جانچ کے مسائل۔ |
| `{prefix}aiowc_google_sync_logs` | ہر سنک: قسم، حالت، ہو چکے اور ناکام آئٹمز، اوقات، ایرر کا پیغام اور تفصیل۔ |

OAuth ٹوکنز ان ٹیبلز میں **نہیں** ہیں — وہ اپنے انکرپٹڈ آپشن میں ہیں۔

## پس منظر کے کام {#background-jobs}

| ہُک | وقفہ | کام |
| --- | --- | --- |
| `aiowc_google_product_sync` | قابلِ ترتیب، ایک گھنٹہ یا زیادہ | بدلی ہوئی پروڈکٹس Merchant Center کو بھیجتا ہے۔ |
| `aiowc_google_sync_cleanup` | روزانہ | سنک کے پرانے لاگ صاف کرتا ہے۔ |

سنک کا وقفہ کوڈ میں مقرر نہیں بلکہ ترتیب ہے، اس لیے بڑا کیٹلاگ کم بار سنک ہو سکتا ہے۔

## ڈویلپرز کے لیے ایکشن ہُکس {#action-hooks-for-integrators}

| ہُک | کب چلتا ہے |
| --- | --- |
| `aiowc_google_feed_settings_created` / `_updated` | فیڈ کی ترتیبات بدلیں۔ |
| `aiowc_google_mapping_created` / `_updated` / `_deleted` | کسی پروڈکٹ کی میپنگ بدلے۔ |
| `aiowc_google_sync_log_created` / `_updated` | سنک شروع یا ختم ہو۔ |
| `aiowc_track_event` | ماڈیول آن یا آف کیا جائے۔ |

## حق کی حدیں {#entitlement-limits}

`google_listings_ads` صرف آن یا آف کا حق ہے، پروڈکٹس، جوڑوں یا سنک کی تعداد پر کوئی حد نہیں۔ Google Merchant Center کی اپنی حدیں ان کی طرف لاگو رہتی ہیں۔

## حالت کی جانچ {#health-check}

تشخیص کا روٹ ماڈیول کی اپنی حالت بتاتا ہے — کنکشن، ٹوکنز، میپنگز — اور مرمت کا عمل جو ٹھیک ہو سکے اسے ٹھیک کر دیتا ہے۔

## معلوم کمیاں {#known-gaps}

- **جوڑنے کے لیے Merchant Center تک رسائی والا Google اکاؤنٹ اور ایک OAuth کلائنٹ ضروری ہے۔** پلگ اِن کے ساتھ کوئی نہیں آتا، اس لیے جب تک اسٹور Google کی طرف یہ سیٹ اپ مکمل نہ کرے، ماڈیول کچھ نہیں کرتا۔
- **ایک دوسرا، ملتا جلتا ماڈیول بھی Google کو پروڈکٹس بھیجتا ہے** — [Google Shopping فیڈ](/modules/reference/google-shopping-feed)۔ دونوں کے الگ ٹیبلز، الگ ترتیبات اور الگ سنک کے کام ہیں، اور دونوں کے فعال ہونے کا پتا کوئی چیز نہیں لگاتی۔ اسٹور کو ایک چننا چاہیے؛ یہ زیادہ محفوظ طریقے سے بنا ہے۔
- WooCommerce میں کسی ہُک سے نہیں جڑتا، اس لیے ایڈمن میں بدلی گئی پروڈکٹ اگلے شیڈول شدہ سنک تک نہیں جاتی۔ سنک ہیش کی وجہ سے تبدیلی پکڑی جاتی ہے، مگر فوراً نہیں۔
- Google کی لسٹنگ کی حالت صرف آخری سنک تک تازہ ہوتی ہے، اس لیے دو سنک کے درمیان Google کی نامنظوری اگلے سنک تک نظر نہیں آتی۔
