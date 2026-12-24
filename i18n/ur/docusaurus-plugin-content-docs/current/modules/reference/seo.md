---
id: seo
title: "SEO اور اسکیما مارک اپ"
description: "ہر آبجیکٹ کے میٹا عنوان اور تفصیل، پروڈکٹ کا منظم ڈیٹا، Open Graph ٹیگز، XML سائٹ میپ، اور 404 کے لاگ کے ساتھ ری ڈائریکٹس۔ مفت حصے میں شامل۔"
keywords:
  - woocommerce seo
  - product schema
  - open graph
  - xml sitemap
format: md
---
## کیا کرنا ہے {#goal}

الگ SEO پلگ اِن کے بغیر WooCommerce اسٹور کو SEO کی بنیادی چیزیں دیں: ہر آبجیکٹ کے میٹا عنوان اور تفصیل، پروڈکٹ کا منظم ڈیٹا، Open Graph ٹیگز، XML سائٹ میپ، 404 کے لاگ کے ساتھ ری ڈائریکٹس، اور ہر صفحے کا اسکور جو بتاتا ہے کہ کیا کمی ہے۔

## درجہ اور حق {#tier-and-entitlement}

| خانہ | قدر |
| --- | --- |
| درجہ | **مفت بنیادی حصہ** |
| حق کی کلید | `seo` |
| ایڈمن ٹیب | `seo` |
| ماڈیول کلید | `seo` |
| ترتیبات کا سابقہ | `aiowc_seo_` |

یہ اس گروپ کے ان پانچ ماڈیولز میں سے ہے جو مفت درجے میں آتے ہیں۔ ہُکس پھر بھی صرف `aiowc_module_enabled_seo` درست ہونے پر رجسٹر ہوتے ہیں۔

## کوڈ کیا کرتا ہے {#what-the-code-does}

### میٹا ٹیگز اور عنوانات {#meta-tags-and-titles}

`Frontend/MetaTagHandler.php` ترجیح 1 کے ساتھ `wp_head` پر میٹا ٹیگز لکھتا ہے، اور ترجیح 20 کے ساتھ `pre_get_document_title` اور `document_title_parts` دونوں سے صفحے کا عنوان بدلتا ہے۔ میٹا ہر آبجیکٹ پر اس کی قسم اور ID کے ساتھ محفوظ ہوتا ہے، اس لیے پروڈکٹ، پوسٹ، صفحے یا زمرے ہر ایک کا اپنا ہو سکتا ہے۔

### منظم ڈیٹا {#structured-data}

`Frontend/SchemaHandler.php` ترجیح 5 کے ساتھ `wp_head` پر JSON-LD لکھتا ہے: `Product` (اس کے اندر `Offer`، `Brand` اور `AggregateRating`)، `Organization`، `WebSite` اور `BreadcrumbList`۔

**یہ WooCommerce کا اپنا متبادل ڈیٹا بند کر دیتا ہے** تاکہ صفحے پر دو مقابل گراف نہ ہوں:

```php
add_filter('woocommerce_structured_data_product', '__return_empty_array');
add_filter('woocommerce_structured_data_breadcrumblist', '__return_empty_array');
```

پروڈکٹ کا اسکیما دینے والے کسی دوسرے SEO پلگ اِن کے ساتھ ماڈیول آن کرنے سے پہلے یہ جاننا ضروری ہے۔

### سائٹ میپ {#sitemap}

دو rewrite قاعدے، `init` پر شامل اور `template_redirect` پر دیے جاتے ہیں:

| URL | کیا دیتا ہے |
| --- | --- |
| `/aiowc-sitemap.xml` | سائٹ میپ کی فہرست |
| `/aiowc-sitemap-{type}-{page}.xml` | ہر آبجیکٹ کی قسم کا ایک صفحہ وار سائٹ میپ |

کون سی پوسٹ اقسام شامل ہوں، یہ `sitemap_post_types` ترتیب سے آتا ہے۔ کیش کیا ہوا سائٹ میپ `save_post`، `delete_post`، `edited_term` اور `delete_term` پر، سب ترجیح 20 کے ساتھ، صاف ہوتا ہے۔

فائل کے نام پر دھیان دیں: یہ پلگ اِن کا اپنا سائٹ میپ `aiowc-sitemap.xml` ہے، WordPress کا `wp-sitemap.xml` نہیں۔

### ری ڈائریکٹس اور 404 {#redirects-and-404s}

`Frontend/RedirectHandler.php` ترجیح 1 کے ساتھ `template_redirect` پر ری ڈائریکٹس چلاتا ہے، اور ترجیح 99 پر 404 کا لاگ لکھتا ہے۔ یہ `post_updated` پر نظر رکھتا ہے تاکہ بدلا ہوا مستقل لنک ری ڈائریکٹ بنا سکے، اور `allowed_redirect_hosts` فلٹر شامل کرتا ہے تاکہ کنفیگر کیے گئے بیرونی ہدف کی اجازت ہو۔ ہر ری ڈائریکٹ کی قطار کا اپنا `redirect_type` ہے، اس لیے اسٹیٹس کوڈ سب کا ایک نہیں بلکہ ہر ری ڈائریکٹ کا اپنا ہے۔

### اسکور {#score}

`Service/ScoreService.php` آبجیکٹ کو 100 میں سے نمبر دیتا ہے اور حرف والا درجہ واپس دیتا ہے۔ جانچ یہ ہیں: میٹا عنوان کی لمبائی (30 سے 60 حروف)، میٹا تفصیل کی لمبائی (120 سے 160)، مرکزی لفظ کی موجودگی، اس لفظ کا عنوان، تفصیل اور مواد میں آنا، مواد کی لمبائی، سوشل شیئر کے لیے نمایاں تصویر، Open Graph ٹیگز، اور اندرونی لنکس کی موجودگی۔

## ترتیبات {#settings}

`ModuleSettings` سے `aiowc_seo_` سابقے کے ساتھ پڑھی جاتی ہیں؛ طے شدہ قدریں ⁦`SeoModule::defaults()`⁩ سے آتی ہیں۔ ان میں سے دو JSON میں محفوظ ہیں۔

| ترتیب | طے شدہ | مطلب |
| --- | --- | --- |
| `enable_schema` | `true` | JSON-LD منظم ڈیٹا دیں |
| `enable_og` | `true` | Open Graph ٹیگز دیں |
| `enable_sitemap` | `true` | XML سائٹ میپ دیں |
| `enable_redirects` | `true` | ری ڈائریکٹس چلائیں اور 404 کا لاگ رکھیں |
| `default_og_image` | خالی | آبجیکٹ کی اپنی تصویر نہ ہو تو استعمال ہونے والی تصویر |
| `schema_organization` | JSON: سائٹ کا نام، ہوم URL اور خالی لوگو | گراف کا `Organization` حصہ |
| `sitemap_post_types` | JSON: `["product","post","page"]` | سائٹ میپ میں کون سی اقسام آئیں |
| `auto_redirect_404` | `false` | لاگ ہوا 404 خود بخود ری ڈائریکٹ بنے یا نہیں |
| `replace_woo_schema` | `true` | WooCommerce کا اپنا پروڈکٹ اور بریڈ کرمب کا منظم ڈیٹا ہٹائیں، تاکہ صرف اس ماڈیول کا اسکیما رہے |

## ایڈمن اسکرین {#admin-screen}

ایڈمن ٹیب `seo`۔ یہ ہر آبجیکٹ کا میٹا اسکور کے ساتھ دکھاتا ہے، ری ڈائریکٹس سنبھالتا ہے، پروڈکٹ کے اسکیما کا پیش منظر دکھاتا ہے، سائٹ میپ دوبارہ بنواتا ہے، اور اس میں ترتیبات کا فارم ہے۔

## ڈیٹا بیس اسکیما {#database-schema}

`Schema/DatabaseSchema.php` اسکیما ورژن `1.0.0` پر بناتی ہے۔

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_seo_meta` | ہر آبجیکٹ کا میٹا عنوان، تفصیل، مرکزی لفظ اور اسکور |
| `{prefix}aiowc_seo_redirects` | ماخذ URL، ہدف URL اور ری ڈائریکٹ کی قسم |

## REST اینڈ پوائنٹس {#rest-endpoints}

نیم اسپیس ⁦`aiowc/v1`⁩۔ تمام جواب مشترکہ شکل میں ہیں، اور ہر روٹ کے لیے انتظام کی اجازت ضروری ہے۔

### میٹا اور اسکور {#meta-and-score}

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/seo/meta` | میٹا کی قطاروں کی فہرست، `object_type` کے فلٹر کے ساتھ، صفحہ وار | — |
| GET | `/seo/meta/{object_type}/{object_id}` | ایک آبجیکٹ کا میٹا پڑھیں | — |
| POST | `/seo/meta/{object_type}/{object_id}` | ایک آبجیکٹ کا میٹا محفوظ کریں | — |
| DELETE | `/seo/meta/{object_type}/{object_id}` | ایک آبجیکٹ کا میٹا حذف کریں | — |
| GET | `/seo/score/{object_type}/{object_id}` | ایک آبجیکٹ کا اسکور اور ہر جانچ کی تفصیل | — |
| GET | `/seo/overview` | ایڈمن جائزے کے لیے مجموعی اعداد | — |

### ری ڈائریکٹس {#redirects}

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/seo/redirects` | ری ڈائریکٹس کی فہرست، صفحہ وار | — |
| POST | `/seo/redirects` | ری ڈائریکٹ بنائیں؛ `redirect_type` اختیاری ہے | `source_url`, `target_url` |
| PUT / PATCH / POST | `/seo/redirects/{id}` | ری ڈائریکٹ بدلیں | — |
| DELETE | `/seo/redirects/{id}` | ری ڈائریکٹ حذف کریں | — |

### اسکیما، سائٹ میپ اور ترتیبات {#schema-sitemap-and-settings}

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/seo/schema/preview/{product_id}` | وہ JSON-LD جو پروڈکٹ کے لیے دیا جائے گا | — |
| POST | `/seo/sitemap/regenerate` | سائٹ میپ ابھی دوبارہ بنائیں | — |
| GET | `/seo/settings` | ترتیبات پڑھیں | — |
| PUT / PATCH / POST | `/seo/settings` | ترتیبات بدلیں | — |

## WordPress اور WooCommerce کے ساتھ انٹیگریشن {#wordpress-and-woocommerce-integration}

| ہُک | ترجیح | اثر |
| --- | --- | --- |
| `wp_head` | 1 | میٹا ٹیگز اور Open Graph |
| `wp_head` | 5 | JSON-LD منظم ڈیٹا |
| `pre_get_document_title` | 20 | صفحے کا عنوان بدلتا ہے |
| `document_title_parts` | 20 | عنوان کے حصے بدلتا ہے |
| `woocommerce_structured_data_product` | — | خالی کیا جاتا ہے، تاکہ WooCommerce بھی پروڈکٹ کا اسکیما نہ دے |
| `woocommerce_structured_data_breadcrumblist` | — | خالی کیا جاتا ہے، اسی طرح بریڈ کرمب کے لیے |
| `template_redirect` | 1 | ملتا ہوا ری ڈائریکٹ لاگو کرتا ہے |
| `template_redirect` | 99 | 404 کا لاگ لکھتا ہے |
| `post_updated` | 10 | مستقل لنک کی تبدیلی پکڑتا ہے |
| `init` | — | سائٹ میپ کے دو rewrite قاعدے شامل کرتا ہے |
| `query_vars` | — | `aiowc_sitemap` اور `aiowc_sitemap_page` رجسٹر کرتا ہے |
| `save_post` / `delete_post` / `edited_term` / `delete_term` | 20 | کیش کیا ہوا سائٹ میپ صاف کرتا ہے |

کوئی شارٹ کوڈ یا بلاک رجسٹر نہیں ہوتا۔

## پس منظر کے کام {#background-jobs}

دونوں Action Scheduler کے ذریعے `aiowc-seo` گروپ میں چلتے ہیں۔

| ہُک | شیڈول | مقصد |
| --- | --- | --- |
| `aiowc_seo_sitemap_regenerate` | روزانہ، آدھی رات سے | سائٹ میپ دوبارہ بناتا ہے |
| `aiowc_seo_score_recalculate` | ہفتہ وار، اتوار کی آدھی رات سے | تمام آبجیکٹس کے اسکور دوبارہ حساب کرتا ہے |

## حق کی حدیں {#entitlement-limits}

`seo` مفت درجے کا حق ہے، اس لیے ماڈیول پریمیم لائسنس کے بغیر دستیاب ہے۔ میٹا کی قطاروں، ری ڈائریکٹس یا سائٹ میپ کے اندراجات پر کوئی حد نہیں؛ سائٹ میپ کا حجم صفحہ وار تقسیم سے سنبھلتا ہے۔

## متعلقہ دستاویزات {#related-documentation}

- [ماڈیولز کا آرکیٹیکچر](/reference/architecture)
