---
id: seo
title: "تحسين محركات البحث وترميز Schema"
description: "عناوين الميتا وأوصافها لكل كائن، وبيانات منظّمة للمنتجات، ووسوم Open Graph، وخريطة موقع بصيغة XML، وإعادة توجيه مع تسجيل أخطاء 404. ضمن النواة المجانية."
keywords:
  - woocommerce seo
  - product schema
  - open graph
  - xml sitemap
format: md
---
## الهدف {#goal}

منح متجر WooCommerce أساسيات تحسين محركات البحث دون إضافة منفصلة لذلك: عناوين الميتا وأوصافها لكل كائن،
وبيانات منظّمة للمنتجات، ووسوم Open Graph، وخريطة موقع بصيغة XML، وإعادة توجيه مع تسجيل أخطاء 404، ودرجة لكل
صفحة تبيّن ما ينقصها.

## المستوى والاستحقاق {#tier-and-entitlement}

| البند | القيمة |
| --- | --- |
| المستوى | **النواة المجانية** |
| مفتاح الاستحقاق | `seo` |
| علامة تبويب الإدارة | `seo` |
| مفتاح الوحدة | `seo` |
| بادئة الإعدادات | ⁦`aiowc_seo_`⁩ |

وهذه واحدة من الوحدات الخمس في هذه المجموعة التي تأتي ضمن المستوى المجاني. ومع ذلك لا تُسجَّل الخطافات إلا
حين تكون قيمة `aiowc_module_enabled_seo` هي true.

## ما تفعله الشيفرة {#what-the-code-does}

### وسوم الميتا والعناوين {#meta-tags-and-titles}

يكتب `Frontend/MetaTagHandler.php` وسوم الميتا عند `wp_head` بالأولوية 1، ويستبدل عنوان المستند عبر
`pre_get_document_title` و`document_title_parts` كليهما بالأولوية 20. وتُحفظ بيانات الميتا لكل كائن، ومفتاحها
نوع الكائن ومعرّفه، فيمكن أن يحمل كلٌّ من المنتج والمقالة والصفحة والمصطلح بياناته الخاصة.

### البيانات المنظّمة {#structured-data}

يكتب `Frontend/SchemaHandler.php` بيانات JSON-LD عند `wp_head` بالأولوية 5، فيُخرج `Product` (وبداخله `Offer`
و`Brand` و`AggregateRating`)، و`Organization`، و`WebSite`، و`BreadcrumbList`.

**ويعطّل ما يقابلها في WooCommerce نفسه**، كي لا تحمل الصفحة رسمين بيانيين متنافسين:

```php
add_filter('woocommerce_structured_data_product', '__return_empty_array');
add_filter('woocommerce_structured_data_breadcrumblist', '__return_empty_array');
```

ومن المفيد معرفة ذلك قبل تفعيل الوحدة إلى جانب إضافة أخرى لتحسين محركات البحث تُخرج هي أيضًا ترميز Schema
للمنتجات.

### خريطة الموقع {#sitemap}

قاعدتا إعادة كتابة، تُضافان عند `init`، وتُقدَّمان عند `template_redirect`:

| عنوان URL | ما يقدّمه |
| --- | --- |
| ⁦`/aiowc-sitemap.xml`⁩ | فهرس خريطة الموقع |
| ⁦`/aiowc-sitemap-{type}-{page}.xml`⁩ | خريطة موقع واحدة مقسّمة على صفحات لكل نوع كائن |

وتُحدَّد أنواع المقالات المشمولة من الإعداد `sitemap_post_types`. وتُبطَل خريطة الموقع المخزَّنة مؤقتًا عند
`save_post` و`delete_post` و`edited_term` و`delete_term`، وكلها بالأولوية 20.

وتجدر ملاحظة أسماء الملفات: فهذه خريطة الموقع الخاصة بالإضافة في `aiowc-sitemap.xml`، لا خريطة WordPress
الأساسية `wp-sitemap.xml`.

### إعادة التوجيه وأخطاء 404 {#redirects-and-404s}

يعالج `Frontend/RedirectHandler.php` عمليات إعادة التوجيه عند `template_redirect` بالأولوية 1، ويسجّل أخطاء 404
بالأولوية 99. ويراقب `post_updated` كي يُنتج تغيير الرابط الدائم إعادة توجيه، ويضيف الفلتر
`allowed_redirect_hosts` فيُسمح بوجهة خارج الموقع حيث تُضبط وجهة كهذه. ويحمل كل صف إعادة توجيه `redirect_type`
خاصًا به، فيكون رمز الحالة لكل إعادة توجيه لا عامًّا.

### الدرجة {#score}

يمنح `Service/ScoreService.php` الكائن درجة من 100، ويُعيد تقديرًا بحرف. والفحوص هي: طول عنوان الميتا (30–60
حرفًا)، وطول وصف الميتا (120–160)، ووجود كلمة مفتاحية رئيسية، وورود الكلمة المفتاحية في العنوان والوصف
والمحتوى، وطول المحتوى، ووجود صورة بارزة للمشاركة على الشبكات الاجتماعية، ووسوم Open Graph، ووجود روابط داخلية.

## الإعدادات {#settings}

تُقرأ عبر `ModuleSettings` بالبادئة ⁦`aiowc_seo_`⁩؛ وتأتي القيم الافتراضية من ⁦`SeoModule::defaults()`⁩.
ويُحفظ اثنان منها بصيغة JSON.

| الإعداد | القيمة الافتراضية | المعنى |
| --- | --- | --- |
| `enable_schema` | `true` | إخراج بيانات JSON-LD المنظّمة |
| `enable_og` | `true` | إخراج وسوم Open Graph |
| `enable_sitemap` | `true` | تقديم خريطة الموقع بصيغة XML |
| `enable_redirects` | `true` | معالجة عمليات إعادة التوجيه وتسجيل أخطاء 404 |
| `default_og_image` | فارغ | الصورة المستخدمة حين لا تكون للكائن صورة |
| `schema_organization` | JSON: اسم الموقع، وعنوان URL للصفحة الرئيسية، وشعار فارغ | عقدة `Organization` في الرسم البياني |
| `sitemap_post_types` | JSON: ⁦`["product","post","page"]`⁩ | الأنواع التي تغطيها خريطة الموقع |
| `auto_redirect_404` | `false` | هل يتحول خطأ 404 المسجّل إلى إعادة توجيه تلقائيًا |
| `replace_woo_schema` | `true` | إزالة البيانات المنظّمة للمنتجات ولمسار التنقل في WooCommerce نفسه، كي يكون ترميز Schema الخاص بهذه الوحدة هو الوحيد |

## شاشة الإدارة {#admin-screen}

علامة تبويب الإدارة `seo`. وتسرد بيانات الميتا لكل كائن مع درجتها، وتدير عمليات إعادة التوجيه، وتعاين ترميز
Schema لمنتج، وتطلق إعادة توليد خريطة الموقع، وتضم نموذج الإعدادات.

## مخطط قاعدة البيانات {#database-schema}

يُنشئ `Schema/DatabaseSchema.php` الجداول بإصدار المخطط `1.0.0`.

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_seo_meta`⁩ | عنوان الميتا لكل كائن، ووصفه، والكلمة المفتاحية الرئيسية، والدرجة |
| ⁦`{prefix}aiowc_seo_redirects`⁩ | عنوان URL المصدر، وعنوان URL الوجهة، ونوع إعادة التوجيه |

## نقاط نهاية REST {#rest-endpoints}

مساحة الأسماء `aiowc/v1`. وكل الردود تستخدم الغلاف المشترك، وكل مسار يتطلب صلاحية الإدارة.

### الميتا والدرجة {#meta-and-score}

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/seo/meta`⁩ | سرد صفوف الميتا، مع التصفية بـ `object_type`، والتقسيم على صفحات | — |
| GET | ⁦`/seo/meta/{object_type}/{object_id}`⁩ | قراءة بيانات الميتا لكائن واحد | — |
| POST | ⁦`/seo/meta/{object_type}/{object_id}`⁩ | حفظ بيانات الميتا لكائن واحد | — |
| DELETE | ⁦`/seo/meta/{object_type}/{object_id}`⁩ | حذف بيانات الميتا لكائن واحد | — |
| GET | ⁦`/seo/score/{object_type}/{object_id}`⁩ | الدرجة وتفاصيل كل فحص لكائن واحد | — |
| GET | ⁦`/seo/overview`⁩ | أرقام مجمّعة للنظرة العامة في الإدارة | — |

### إعادة التوجيه {#redirects}

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/seo/redirects`⁩ | سرد عمليات إعادة التوجيه، مقسّمة على صفحات | — |
| POST | ⁦`/seo/redirects`⁩ | إنشاء إعادة توجيه؛ و`redirect_type` اختياري | `source_url` و`target_url` |
| PUT / PATCH / POST | ⁦`/seo/redirects/{id}`⁩ | تحديث إعادة توجيه | — |
| DELETE | ⁦`/seo/redirects/{id}`⁩ | حذف إعادة توجيه | — |

### ترميز Schema وخريطة الموقع والإعدادات {#schema-sitemap-and-settings}

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/seo/schema/preview/{product_id}`⁩ | بيانات JSON-LD التي ستُخرج لمنتج | — |
| POST | ⁦`/seo/sitemap/regenerate`⁩ | إعادة بناء خريطة الموقع الآن | — |
| GET | ⁦`/seo/settings`⁩ | قراءة الإعدادات | — |
| PUT / PATCH / POST | ⁦`/seo/settings`⁩ | تحديث الإعدادات | — |

## التكامل مع WordPress وWooCommerce {#wordpress-and-woocommerce-integration}

| الخطاف | الأولوية | الأثر |
| --- | --- | --- |
| `wp_head` | 1 | وسوم الميتا وOpen Graph |
| `wp_head` | 5 | بيانات JSON-LD المنظّمة |
| `pre_get_document_title` | 20 | يستبدل عنوان المستند |
| `document_title_parts` | 20 | يعدّل أجزاء العنوان |
| `woocommerce_structured_data_product` | — | يُفرَّغ، كي لا يُخرج WooCommerce أيضًا ترميز Schema للمنتجات |
| `woocommerce_structured_data_breadcrumblist` | — | يُفرَّغ، وكذلك لمسار التنقل |
| `template_redirect` | 1 | يطبّق إعادة التوجيه المطابقة |
| `template_redirect` | 99 | يسجّل خطأ 404 |
| `post_updated` | 10 | يرصد تغيّر الرابط الدائم |
| `init` | — | يضيف قاعدتَي إعادة الكتابة لخريطة الموقع |
| `query_vars` | — | يسجّل `aiowc_sitemap` و`aiowc_sitemap_page` |
| `save_post` / `delete_post` / `edited_term` / `delete_term` | 20 | يُبطل خريطة الموقع المخزَّنة مؤقتًا |

ولا تسجّل الوحدة أي رمز قصير ولا أي مكوّن.

## المهام في الخلفية {#background-jobs}

تعمل المهمتان كلتاهما عبر Action Scheduler ضمن المجموعة `aiowc-seo`.

| الخطاف | الجدولة | الغرض |
| --- | --- | --- |
| `aiowc_seo_sitemap_regenerate` | يوميًا، بدءًا من منتصف الليل | تعيد بناء خريطة الموقع |
| `aiowc_seo_score_recalculate` | أسبوعيًا، بدءًا من منتصف ليل الأحد | تعيد حساب الدرجات لكل الكائنات |

## حدود الاستحقاق {#entitlement-limits}

الاستحقاق `seo` من المستوى المجاني، فالوحدة متاحة دون ترخيص مميز. ولا يوجد أي سقف مُنفَّذ لعدد صفوف الميتا أو
عمليات إعادة التوجيه أو مدخلات خريطة الموقع؛ ويُعالَج حجم خريطة الموقع بالتقسيم على صفحات.

## وثائق ذات صلة {#related-documentation}

- [بنية الوحدات](/reference/architecture)
