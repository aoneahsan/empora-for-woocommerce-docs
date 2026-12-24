---
id: recommendations
title: "پروڈکٹ کی تجاویز"
description: "خریدار اسٹور پر واقعی جو کرتے ہیں اسی سے پروڈکٹس تجویز کریں: سرگرمی درج ہوتی ہے اور اسکور شیڈول پر دوبارہ حساب ہوتے ہیں، ہاتھ سے بنی فہرستیں نہیں۔"
keywords:
  - woocommerce recommendations
  - related products
  - behavioural scoring
  - cross-sell
format: md
---
## کیا کرنا ہے {#goal}

خریدار کو وہ پروڈکٹس تجویز کریں جو اسے پسند آنے کا امکان ہو، ہاتھ سے چنی ہوئی فہرستوں کے بجائے اسٹور پر خریداروں کی اصل سرگرمی سے۔ سرگرمی درج ہوتی ہے، اسکور شیڈول پر دوبارہ حساب ہوتے ہیں، اور تین طریقے مل کر ایک درجہ بندی بناتے ہیں۔

## درجہ اور حق {#tier-and-entitlement}

| خانہ | قدر |
| --- | --- |
| درجہ | پریمیم |
| حق کی کلید | `recommendations` |
| ایڈمن ٹیب | `recommendations` |
| ماڈیول کلید | `recommendations` |
| ترتیبات کا سابقہ | `aiowc_rec_` |

⁦`registerHooks()`⁩ خود کو دو بار جانچتا ہے: لائسنس اجازت نہ دے تو فوراً واپس آ جاتا ہے، اور `enable_recommendations` آف ہو تو بھی۔ رجسٹری کی اپنی آن اور مجاز ہونے کی جانچ ان دونوں سے پہلے لاگو ہوتی ہے۔

## درجہ بندی کیسے بنتی ہے {#how-the-ranking-works}

تین سروسز اسکور دیتی ہیں، جنہیں `Service/RecommendationEngine.php` وزن کے حساب سے ملاتا اور کم سے کم اسکور سے چھانتا ہے:

| حکمتِ عملی | سروس | بنیاد |
| --- | --- | --- |
| مشترکہ دلچسپی | `CollaborativeFilteringService` | وہ پروڈکٹس جن میں اس پروڈکٹ میں دلچسپی لینے والے خریداروں نے دلچسپی لی |
| مواد کی بنیاد پر | `ContentBasedService` | پروڈکٹ کے ایٹریبیوٹس اور زمروں کی مماثلت |
| مقبول | `TrendingAnalysisService` | پچھلے 24 گھنٹوں کی سرگرمی |

ہر طریقے سے مطلوبہ تعداد سے تین گنا امیدوار مانگے جاتے ہیں، نتائج وزن کے حساب سے ملائے جاتے ہیں، `min_score_threshold` سے کم والے نکال دیے جاتے ہیں، اور ملا ہوا نتیجہ `cache_duration` سیکنڈ تک کیش رہتا ہے۔

## ترتیبات {#settings}

`ModuleSettings` سے `aiowc_rec_` سابقے کے ساتھ پڑھی جاتی ہیں؛ طے شدہ قدریں `RecommendationsModule::DEFAULTS` ہیں۔ انہیں ⁦`/recommendations/settings`⁩ سے پڑھا اور لکھا جاتا ہے (صرف ایڈمن)۔

| ترتیب | طے شدہ | مطلب | استعمال ہونے والے |
| --- | --- | --- | --- |
| `enable_recommendations` | `true` | مرکزی سوئچ؛ آف ہو تو کوئی ہُک رجسٹر ہی نہیں ہوتا | ہاں |
| `collaborative_weight` | `40` | مشترکہ دلچسپی کے اسکور کا وزن | ہاں |
| `content_based_weight` | `30` | مواد کی بنیاد والے اسکور کا وزن | ہاں |
| `trending_weight` | `30` | مقبولیت کے اسکور کا وزن | ہاں |
| `min_score_threshold` | `0.3` | ملا ہوا اسکور اس سے کم ہو تو امیدوار نکال دیا جاتا ہے | ہاں |
| `cache_duration` | `3600` | ملا ہوا نتیجہ کتنے سیکنڈ کیش رہے | ہاں |
| `interaction_days` | `90` | سرگرمی کی قطاریں کتنی پرانی ہونے پر صاف ہوں | ہاں — صفائی کے کام کو دی جاتی ہے |
| `show_on_product_page` | `true` | پروڈکٹ صفحے کی قطاریں دکھائی جائیں یا نہیں | ہاں — اسی سے طے ہوتا ہے کہ ہُک شامل ہو یا نہیں |
| `show_on_cart` | `true` | کارٹ کی تجاویز دکھائی جائیں یا نہیں | ہاں — اسی سے طے ہوتا ہے کہ ہُک شامل ہو یا نہیں |
| `max_recommendations` | `8` | فہرست میں کتنی پروڈکٹس دکھائی جائیں | ہاں — پروڈکٹ صفحے پر، اور اس شارٹ کوڈ میں جس میں `limit` نہ دیا گیا ہو |

## ایڈمن اسکرین {#admin-screen}

ایڈمن ٹیب `recommendations`۔ یہ مقبول پروڈکٹس اور ہر پروڈکٹ کی تجاویز کے اینڈ پوائنٹس پڑھتا ہے اور ہاتھ سے تازہ کرنے کا عمل دیتا ہے۔

## ڈیٹا بیس اسکیما {#database-schema}

`Schema/RecommendationsSchema.php` اسکیما ورژن `1.0.0` پر بناتی ہے۔

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_recommendation_views` | پروڈکٹ دیکھے جانے کا ڈیٹا جس سے طریقے چلتے ہیں |
| `{prefix}aiowc_recommendation_interactions` | خریداری سمیت دوسری اقسام کی سرگرمی |
| `{prefix}aiowc_recommendation_scores` | دوبارہ حساب کے کام کے لکھے ہوئے اسکور |
| `{prefix}aiowc_recommendation_cache` | کیش کیے گئے ملے ہوئے نتائج، طریقے کے حساب سے |

## REST اینڈ پوائنٹس {#rest-endpoints}

نیم اسپیس ⁦`aiowc/v1`⁩۔ تمام جوابات مشترکہ شکل میں آتے ہیں۔

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس | اجازت |
| --- | --- | --- | --- | --- |
| GET | `/recommendations/{product_id}` | ایک پروڈکٹ کی تجاویز، `limit` تک | `product_id` | ریٹ لمٹ کے ساتھ عوامی پڑھائی |
| GET | `/recommendations/personalized` | بلانے والے کے لیے تجاویز، `limit` تک | — | ریٹ لمٹ کے ساتھ عوامی پڑھائی |
| GET | `/recommendations/trending` | مقبول پروڈکٹس، `limit` تک | — | ریٹ لمٹ کے ساتھ عوامی پڑھائی |
| POST | `/recommendations/track` | دی گئی `type` کی سرگرمی درج کریں | `product_id`, `type` | عوامی لکھائی کی جانچ |
| POST | `/recommendations/refresh` | اسکور ابھی دوبارہ حساب کریں | — | انتظام |
| GET / POST / PUT / PATCH | `/recommendations/settings` | اوپر کی ترتیبات پڑھیں اور لکھیں | — | انتظام |

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

| ہُک | ترجیح | اثر |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 15 | دو قطاریں دکھاتا ہے — «اکثر ساتھ خریدی جاتی ہیں» اور «یہ بھی آپ کے کام آ سکتی ہیں» — اور پروڈکٹ کو دیکھا ہوا درج کرتا ہے۔ صرف `show_on_product_page` آن ہونے پر شامل ہوتا ہے |
| `woocommerce_cart_collaterals` | 20 | کارٹ کی تجاویز دکھاتا ہے۔ صرف `show_on_cart` آن ہونے پر شامل ہوتا ہے |
| `woocommerce_order_status_completed` | 10 | آرڈر کی پروڈکٹس کے لیے `purchase` سرگرمی درج کرتا ہے |

### شارٹ کوڈز {#shortcodes}

| شارٹ کوڈ | مقصد |
| --- | --- |
| `[aiowc_recommendations]` | تجاویز کی قطار دکھاتا ہے |
| `[aiowc_trending]` | مقبول پروڈکٹس کی قطار دکھاتا ہے |

### بلاک {#block}

`empora/recommendations` (**Product Recommendations**، WooCommerce کے بلاک زمرے میں) سرور پر شارٹ کوڈز ہی کے کوڈ سے بنتا ہے۔ خصوصیات:

| خصوصیت | طے شدہ | مطلب |
| --- | --- | --- |
| `source` | `trending` | `trending` مقبول پروڈکٹس کی قطار دکھاتا ہے؛ `product` ایک پروڈکٹ سے متعلق تجاویز۔ |
| `productId` | `0` | `source: product` کے لیے پروڈکٹ۔ `0` اکیلی پروڈکٹ کے صفحے پر دیکھی جا رہی پروڈکٹ لیتا ہے۔ |
| `count` | `4` | کتنی پروڈکٹس، 1 سے 12 کے درمیان۔ |

دونوں شارٹ کوڈز برقرار ہیں۔

## پس منظر کے کام {#background-jobs}

تینوں WordPress کے cron شیڈولر پر چلتے ہیں۔

| ہُک | شیڈول | مقصد |
| --- | --- | --- |
| `aiowc_recommendations_calculate` | ہر 6 گھنٹے، کام کے رجسٹر کیے ہوئے `aiowc_every_6_hours` وقفے سے | پچھلے 90 دن کی تاریخ پر اسکور دوبارہ حساب کرتا ہے |
| `aiowc_trending_update` | ہر گھنٹے | 24 گھنٹے کی مدت پر مقبول پروڈکٹس کی فہرست دوبارہ بناتا ہے، اسکور ایک پیمانے پر لاتا ہے اور ایک گھنٹے کے لیے کیش کرتا ہے |
| `aiowc_recommendations_cleanup` | روزانہ | `interaction_days` سے پرانی سرگرمی کی قطاریں صاف کرتا ہے |

دوبارہ حساب کے کام کی 90 دن کی مدت کام میں مقرر ہے، اور صفائی کے کام کی `interaction_days` ترتیب سے الگ ہے۔

## حق کی حدیں {#entitlement-limits}

`recommendations` کا حق ماڈیول کو کھولتا ہے، اور ⁦`registerHooks()`⁩ کچھ کرنے سے پہلے اسے دوبارہ جانچتا ہے۔ درج کی گئی سرگرمی یا بنائی گئی تجاویز پر کوئی حد نہیں۔

## متعلقہ دستاویزات {#related-documentation}

- [ماڈیولز کا آرکیٹیکچر](/reference/architecture)
