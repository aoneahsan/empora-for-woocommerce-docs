---
id: google-listings-ads
title: "قوائم Google وإعلاناتها"
description: "مزامنة مع Google Merchant Center عبر اتصال OAuth، مع دفع تدريجي للمنتجات، وقراءة حالة القوائم ومشكلات التحقق، وتخزين مشفّر للرموز."
keywords:
  - google merchant center
  - woocommerce google shopping
  - product sync
  - google content api
format: md
---
## نظرة عامة {#overview}

تربط وحدة قوائم Google وإعلاناتها المتجر بحساب Google Merchant Center عبر **OAuth**، وتدفع المنتجات إليه من خلال Content API. ويحصل كل منتج على صف ربط يسجّل معرّف عرضه لدى Google، وحالة قائمته كما تُبلغ عنها Google (قيد المراجعة، أو مقبولة، أو مرفوضة، أو قاربت الانتهاء)، وأي مشكلات تحقق أثارتها Google.

والمزامنة تدريجية عن قصد: فكل صف ربط يحمل **بصمة مزامنة** (sync hash)، فلا يرسل التشغيل إلا ما تغيّر فعلًا، لا الكتالوج كله.

وكل مزامنة تكتب سجلًا بما عولج، وما أخفق وسببه، وتحمل الوحدة أدوات تشخيص مع إجراء إصلاح لتقويم حالتها الخاصة.

وهي للمتاجر التي تعلن عن كتالوجها عبر Google.

## الإتاحة {#availability}

| البند | القيمة |
| --- | --- |
| مفتاح الوحدة | `google_listings_ads` |
| المستوى | مميز |
| مفتاح الاستحقاق | `google_listings_ads` |
| علامة تبويب الإدارة | `google-listings-ads` |
| خيار التفعيل | `aiowc_module_enabled_google_listings_ads` (متوقف حتى يُشغَّل) |
| مساحة أسماء REST | `aiowc/v1` |

لا تسجّل ⁦`registerHooks()`⁩ إلا مسارات REST والمهام. **ولا تتصل هذه الوحدة بأي خطاف في WooCommerce**: فهي لا تعدّل الأسعار عبر الفلاتر، ولا تغيّر السلة، ولا تعرض شيئًا في واجهة المتجر. إنها تقرأ المنتجات وتتواصل مع Google.

## الإعدادات {#settings}

إعدادات الموجز وإعدادات المزامنة منفصلة، ولكلٍّ منها مساراتها الخاصة.

| إعداد الموجز | القيمة الافتراضية | المعنى |
| --- | --- | --- |
| `target_country` | `US` | البلد الذي يستهدفه الموجز. |
| `content_language` | `en` | لغة الموجز. |
| `channel` | `online` | `online` أو `local`. |
| `include_variations` | `true` | هل تُرسل المتغيرات عروضًا منفصلة. |
| `include_out_of_stock` | `false` | هل تُرسل المنتجات النافدة من المخزون. **متوقف افتراضيًا.** |
| `shipping_settings` و`tax_settings` و`category_mappings` | – | إعداد الموجز، ويُحفظ قيمًا منظَّمة. |

## الاتصال {#connecting}

تنفّذ الوحدة مسار OAuth كاملًا مع Google:

- `POST /google-listings-ads/connect` يبدؤه.
- `GET /google-listings-ads/oauth/callback` يستقبل إعادة التوجيه من Google. وهو مسار **عام ومحدود بعدد الطلبات**، لأن Google تستدعيه في متصفح العميل، لا طلبًا موثَّقًا.
- `POST /google-listings-ads/disconnect` يُبطل الرموز.

وتطلب الوحدة النطاقين `content` و`userinfo.email`، وعند قطع الاتصال تُبطل الرموز عبر نقطة الإبطال لدى Google، بدلًا من الاكتفاء بنسيان الرمز محليًا.

🔴 **تُحفظ الرموز مشفّرة.** فالوحدة تحفظها في مستودع مخصص يشفّرها قبل الكتابة ويفك تشفيرها عند القراءة، بدلًا من حفظها إعدادًا عاديًا. وهذا وضع أفضل بفارق واضح من وحدة [موجز Google Shopping](/modules/reference/google-shopping-feed) الشقيقة؛ والقيود مذكورة في صفحتها.

## المزامنة {#syncing}

المزامنة إما `full` أو `incremental` أو `single`، وكل تشغيل يكتب صفًا في السجل بأعداد العناصر المعالَجة والمخفقة، ووقتي البدء والاكتمال، ورسالة الخطأ، والتفاصيل.

وتعيد صفوف الربط رؤية Google نفسها: فـ `listing_status` يعكس ما يقوله Merchant Center عن العرض، و`validation_issues` يحفظ ما اعترض عليه، فيظهر المنتج الذي رفضته Google في WordPress دون تسجيل الدخول إلى Merchant Center.

## شاشة الإدارة {#admin-screen}

تدير علامة التبويب **قوائم Google وإعلاناتها** الاتصال، وتعرض حساب التاجر ونظرة عامة، وتعدّل إعدادات الموجز والمزامنة، وتعاين الموجز المولَّد وتنزّله، وتشغّل مزامنة فورية، وتعرض حالة المزامنة وسجلاتها، وتسرد صفوف ربط المنتجات، وتشغّل التشخيص مع إجراء الإصلاح.

## نقاط نهاية REST API {#rest-api-endpoints}

كل المسارات على `aiowc/v1`، وتجيب بالغلاف ⁦`{ success, data, message }`⁩. وتتطلب كلها `manage_woocommerce` عدا مسار الاستدعاء الراجع (callback) في OAuth.

| الطريقة | المسار | الغرض |
| --- | --- | --- |
| POST | ⁦`/google-listings-ads/connect`⁩ | بدء مسار OAuth. |
| GET | ⁦`/google-listings-ads/oauth/callback`⁩ | استقبال إعادة التوجيه من Google. عام، بحد لعدد الطلبات. |
| POST | ⁦`/google-listings-ads/disconnect`⁩ | إبطال الرموز ونسيانها. |
| GET | ⁦`/google-listings-ads/connection`⁩ | هل المتجر متصل. |
| GET | ⁦`/google-listings-ads/merchant`⁩ | حساب Merchant Center المتصل. |
| GET | ⁦`/google-listings-ads/overview`⁩ | خلاصة القوائم وحالة المزامنة. |
| GET / POST | ⁦`/google-listings-ads/feed/settings`⁩ | قراءة إعدادات الموجز وكتابتها. |
| GET | ⁦`/google-listings-ads/feed/preview`⁩ | معاينة الموجز المولَّد. |
| GET | ⁦`/google-listings-ads/feed/download`⁩ | تنزيله. |
| GET / POST | ⁦`/google-listings-ads/sync/settings`⁩ | قراءة إعدادات المزامنة وكتابتها. |
| POST | ⁦`/google-listings-ads/sync/now`⁩ | تشغيل مزامنة فورًا. |
| GET | ⁦`/google-listings-ads/sync/status`⁩ | هل تجري مزامنة الآن. |
| GET | ⁦`/google-listings-ads/sync/logs`⁩ | تشغيلات المزامنة السابقة. |
| GET | ⁦`/google-listings-ads/sync/logs/{id}`⁩ | تشغيل واحد بالتفصيل. |
| POST | ⁦`/google-listings-ads/sync/logs/clear`⁩ | مسح سجل المزامنة. |
| GET | ⁦`/google-listings-ads/mappings`⁩ | روابط المنتجات بـ Google وحالاتها. |
| GET | ⁦`/google-listings-ads/diagnostics`⁩ | المشكلات المكتشفة. |
| POST | ⁦`/google-listings-ads/diagnostics/repair`⁩ | إصلاحها. |

## التكامل مع WooCommerce {#woocommerce-integration}

لا شيء. فالوحدة لا تسجّل أي خطاف في WooCommerce على الإطلاق: إنها تقرأ المنتجات عبر الواجهات البرمجية الخاصة بـ WooCommerce حين تجري المزامنة، وتبقى خارج الطلب في ما عدا ذلك.

## مخطط قاعدة البيانات {#database-schema}

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_google_feed_settings`⁩ | إعداد الموجز: البلد المستهدف، واللغة، والقناة، وعلامات التضمين، والشحن، والضرائب، وربط الفئات. |
| ⁦`{prefix}aiowc_google_product_mappings`⁩ | صف لكل منتج: معرّفا المنتج والعرض لدى Google، وحالة القائمة، ووقت آخر مزامنة، وبصمة المزامنة، وأي مشكلات تحقق. |
| ⁦`{prefix}aiowc_google_sync_logs`⁩ | كل تشغيل: النوع، والحالة، والعناصر المعالَجة والمخفقة، والتوقيتات، ورسالة الخطأ، والتفاصيل. |

ورموز OAuth **ليست** في هذه الجداول، بل في خيار مشفّر خاص بها.

## المهام في الخلفية {#background-jobs}

| الخطاف | الفاصل الزمني | العمل |
| --- | --- | --- |
| `aiowc_google_product_sync` | قابل للضبط، ساعة فأكثر | تدفع المنتجات المتغيرة إلى Merchant Center. |
| `aiowc_google_sync_cleanup` | يوميًا | تشذّب سجلات المزامنة القديمة. |

والفاصل الزمني للمزامنة إعداد لا ثابت، فيمكن للكتالوج الكبير أن يُزامَن بتواتر أقل.

## خطافات الإجراءات لمطوري التكاملات {#action-hooks-for-integrators}

| الخطاف | يُطلَق حين |
| --- | --- |
| `aiowc_google_feed_settings_created` / ⁦`_updated`⁩ | تتغير إعدادات الموجز. |
| `aiowc_google_mapping_created` / ⁦`_updated`⁩ / ⁦`_deleted`⁩ | يتغير ربط منتج. |
| `aiowc_google_sync_log_created` / ⁦`_updated`⁩ | يبدأ تشغيل مزامنة أو ينتهي. |
| `aiowc_track_event` | تُفعَّل الوحدة أو تُعطَّل. |

## حدود الاستحقاق {#entitlement-limits}

الاستحقاق `google_listings_ads` منحة تشغيل أو إيقاف، بلا سقف لعدد المنتجات أو صفوف الربط أو تشغيلات المزامنة. أما حصص Merchant Center الخاصة بـ Google فتسري من جهتها.

## فحص الحالة {#health-check}

يُبلغ مسار التشخيص عن حالة الوحدة نفسها (الاتصال، والرموز، وصفوف الربط)، ويُصلح إجراء الإصلاح ما يستطيع إصلاحه.

## ثغرات معروفة {#known-gaps}

- **يتطلب الاتصال حساب Google له وصول إلى Merchant Center، وعميل OAuth.** ولا يأتي أي منهما مع الإضافة، فلا تفعل الوحدة شيئًا إلى أن يُكمل المتجر هذا الإعداد من جهة Google.
- **وحدة ثانية متداخلة تدفع المنتجات أيضًا إلى Google**: [موجز Google Shopping](/modules/reference/google-shopping-feed). وتحتفظ الوحدتان بجداول منفصلة، وإعدادات منفصلة، ومهام مزامنة منفصلة، ولا شيء يكتشف أن الاثنتين نشطتان. وينبغي أن يختار المتجر إحداهما؛ وهذه هي التنفيذ الأفضل تأمينًا.
- لا شيء متصل بخطافات WooCommerce، فالمنتج الذي يُعدَّل في لوحة الإدارة لا يُدفع إلا في المزامنة المجدولة التالية. وبصمة المزامنة تعني أن التغيير يُكتشف، لكن ليس فورًا.
- حالة القائمة لدى Google ليست أحدث من آخر مزامنة، فالرفض الذي تصدره Google بين تشغيلين لا يظهر إلا في التشغيل التالي.
