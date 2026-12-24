---
id: wholesale
title: "البيع بالجملة: أدوار العملاء وأسعارهم"
sidebar_label: "البيع بالجملة"
description: "منح عملاء الجملة المعتمدين أسعارهم الخاصة: أدوار للبيع بالجملة مع خصومات وإعفاء ضريبي، وأسعار للمنتجات لكل دور مع شرائح للكمية."
keywords:
  - woocommerce wholesale
  - b2b pricing
  - trade prices
  - quantity tiers
format: md
---
## نظرة عامة {#overview}

تمنح وحدة البيع بالجملة عملاءَ الجملة المعتمدين أسعارهم الخاصة. فهي تعرّف أدوارًا للبيع بالجملة، لكلٍّ منها خصم وإعفاء ضريبي اختياري؛ وتحفظ أسعارًا لكل منتج ولكل دور مع شرائح للكمية؛ وتمرّر سعر WooCommerce عبر فلتر، فيرى عميل الجملة المسجّل الدخول سعر الجملة ويدفعه؛ وتستقبل طلبات الحسابات التجارية (B2B) التي يعتمدها المسؤول.

وهي للمتاجر التي تبيع للجمهور ولتجار الجملة معًا من كتالوج واحد.

## الإتاحة {#availability}

| البند | القيمة |
| --- | --- |
| مفتاح الوحدة | `wholesale` |
| المستوى | مميز |
| مفتاح الاستحقاق | `wholesale` |
| علامة تبويب الإدارة | `wholesale`، ضمن **الولاء والعملاء** |
| خيار التفعيل | `aiowc_module_enabled_wholesale` (متوقف حتى يُشغَّل) |
| مساحة أسماء REST | `aiowc/v1` |

يُنشئ تفعيل الوحدة الجداول الثلاثة أدناه، ويملأ القيم الافتراضية، ويجدول مهمة مزامنة الأسعار عبر Action Scheduler ضمن المجموعة `aiowc-wholesale`. ويلغي تعطيلها المهمة.

## الإعدادات {#settings}

تُحفظ في صف الخيار المجمّع `aiowc_ws_settings`.

| المفتاح المخزَّن | القيمة الافتراضية | المعنى |
| --- | --- | --- |
| `enable_registration` | `true` | قبول طلبات الحسابات التجارية (B2B). |
| `registration_approval` | `true` | يصل الطلب بالحالة `pending`؛ ومع إيقاف هذا الإعداد يُعتمد فورًا. |
| `min_order_amount` | `0` | الحد الأدنى الذي يجب أن يبلغه الطلب على مستوى المتجر كله؛ ويمكن للدور ضبط حد خاص به. |
| `hide_prices_guests` | `false` | إخفاء الأسعار ومنع الشراء للزوار غير المسجّلين الدخول. |
| `tax_exempt_roles` | ⁦`[]`⁩ | الأدوار التي تُعامل في السلة على أنها معفاة من ضريبة القيمة المضافة. |

## الأدوار والأسعار والقواعد {#roles-prices-and-rules}

ثلاثة مفاهيم، بالترتيب الذي ترجع إليه أداة تحديد السعر:

1. **سعر لكل منتج مع شريحة للكمية**: صف مفتاحه المنتج، والمتغير، والدور، والحد الأدنى للكمية. ويُعتمد أفضل صف للكمية الموجودة في السلة.
2. **قاعدة للتصنيف**: صف قاعدة على الدور من النوع `category_discount`، تحدد بيانات JSON فيه `category_ids`، و`discount_type`، و`discount_value`. وتُقيَّم كل قاعدة مطابقة، ويُعتمد أفضل سعر.
3. **خصم الدور نفسه**: `percentage` أو `fixed`، ويُطبَّق على السعر العادي للمنتج. والدور الذي خصمه صفر لا يضيف شيئًا.

ويُستخدم أول ما يُنتج سعرًا من الثلاثة؛ وإن لم يُنتج أيٌّ منها سعرًا، يدفع العميل السعر العادي.

وعميل الجملة مستخدم في WordPress قيمة حالة الجملة في بياناته الوصفية `approved`، وأُسند إليه دور. وتُسجَّل الطلبات والاعتمادات والرفض كلها في البيانات الوصفية للمستخدم (user meta)، لا في جدول.

## شاشة الإدارة {#admin-screen}

تعرض علامة التبويب **البيع بالجملة** أدوار الجملة بأسعارها الخاصة، والعملاء الذين ينتظرون الاعتماد، في ثلاث علامات تبويب فرعية: **الأدوار**، و**طلبات التسجيل**، و**الإعدادات**.

## نقاط نهاية REST API {#rest-api-endpoints}

كل المسارات على `aiowc/v1`، وتجيب بالغلاف ⁦`{ success, data, message }`⁩. وكلها تتطلب `manage_woocommerce`، ومعها nonce لـ REST في الطلبات المصادَق عليها بملف تعريف الارتباط، باستثناء مساري التسجيل المشار إلى غير ذلك فيهما.

### الأدوار {#roles}

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/wholesale/roles`⁩ | سرد الأدوار. | – |
| POST | ⁦`/wholesale/roles`⁩ | إنشاء دور؛ ويقبل `discount_type` و`discount_value` و`min_order_amount` و`tax_exempt`. | `role_key` و`name` |
| PUT / PATCH / POST | ⁦`/wholesale/roles/{id}`⁩ | تحديث دور. | `id` |
| DELETE | ⁦`/wholesale/roles/{id}`⁩ | حذف دور. | `id` |

### الأسعار والقواعد {#prices-and-rules}

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/wholesale/prices`⁩ | الأسعار، مع التصفية حسب `product_id` و`role_id`. | – |
| POST | ⁦`/wholesale/prices`⁩ | إنشاء صف سعر واحد أو تحديثه، مع `variation_id` و`min_quantity`. | `product_id` و`role_id` و`price` |
| DELETE | ⁦`/wholesale/prices/{id}`⁩ | حذف صف سعر. | `id` |
| GET | ⁦`/wholesale/rules`⁩ | القواعد، مع التصفية حسب `role_id`. | – |
| POST | ⁦`/wholesale/rules`⁩ | إنشاء قاعدة. | `role_id` و`rule_type` و`rule_data` |
| PUT / PATCH / POST | ⁦`/wholesale/rules/{id}`⁩ | تحديث قاعدة. | `id` |
| DELETE | ⁦`/wholesale/rules/{id}`⁩ | حذف قاعدة. | `id` |

### طلبات التسجيل والنظرة العامة والإعدادات {#registrations-overview-and-settings}

| الطريقة | المسار | الغرض | الصلاحية | الوسائط المطلوبة |
| --- | --- | --- | --- | --- |
| POST | ⁦`/wholesale/register`⁩ | تقديم طلب، مع اسم الشركة، والرقم الضريبي، والهاتف، والعنوان، والرسالة. | مستخدم مسجّل الدخول | `role_id` |
| GET | ⁦`/wholesale/register/status`⁩ | حالة طلب المستدعي نفسه. | مستخدم مسجّل الدخول | – |
| GET | ⁦`/wholesale/registrations`⁩ | الطلبات التي تنتظر المراجعة. | `manage_woocommerce` | – |
| POST | ⁦`/wholesale/registrations/{user_id}/approve`⁩ | اعتماد طلب وإسناد الدور المطلوب. | `manage_woocommerce` | `user_id` |
| POST | ⁦`/wholesale/registrations/{user_id}/reject`⁩ | رفض طلب، مع `reason` اختياري. | `manage_woocommerce` | `user_id` |
| GET | ⁦`/wholesale/overview`⁩ | أعداد لنظرة عامة يطّلع عليها المسؤول. | `manage_woocommerce` | – |
| GET | ⁦`/wholesale/settings`⁩ | قراءة الإعدادات أعلاه. | `manage_woocommerce` | – |
| PUT / PATCH / POST | ⁦`/wholesale/settings`⁩ | تحديث الإعدادات أعلاه. | `manage_woocommerce` | – |

## التكامل مع WooCommerce {#woocommerce-integration}

| الخطاف | الأولوية | ما تفعله الوحدة |
| --- | --- | --- |
| `woocommerce_product_get_price` | 99 | تضع سعر الجملة مكان السعر. |
| `woocommerce_product_get_regular_price` | 99 | تستبدل السعر العادي لعميل الجملة. |
| `woocommerce_product_variation_get_price` | 99 | الأمر نفسه للمتغيرات. |
| `woocommerce_product_variation_get_regular_price` | 99 | الأمر نفسه للمتغيرات. |
| `woocommerce_get_price_html` | 99 | تعيد كتابة السعر المعروض. |
| `woocommerce_get_price_html` | 100 | تخفي السعر عن الزوار حين يكون `hide_prices_guests` مشغّلًا. |
| `woocommerce_is_purchasable` | 100 | تمنع الزوار من الشراء بموجب الإعداد نفسه. |
| `woocommerce_before_calculate_totals` | 99 | تطبّق أسعار الجملة على السلة. |
| `woocommerce_check_cart_items` | 10 | تفرض الحد الأدنى لمبلغ الطلب. |
| `woocommerce_cart_totals_before_order_total` و`woocommerce_review_order_before_order_total` | 10 | تعرض ما وفّره العميل. |
| `woocommerce_customer_is_vat_exempt` | 10 | تطبّق الإعفاء الضريبي للدور. |
| `woocommerce_cart_item_name` | 10 | تعلّم بند السلة بأنه مسعّر بسعر الجملة. |
| `woocommerce_account_menu_items` | 10 | تضيف صفحة التسجيل في الجملة إلى «حسابي». |
| `woocommerce_account_wholesale-register_endpoint` | 10 | تعرض تلك الصفحة. |
| `woocommerce_register_form` | 10 | تضيف حقول الجملة إلى نموذج التسجيل. |
| `woocommerce_created_customer` | 10 | تعالج طلب الجملة المقدَّم عند إنشاء الحساب. |
| `wp_loaded` | 10 | تعالج طلب POST الخاص بنموذج التسجيل المستقل. |

ولا يُسجَّل معالج التسجيل داخل `wp-admin`؛ أما معالجا الأسعار والسلة فيُسجَّلان دائمًا.

## مخطط قاعدة البيانات {#database-schema}

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_wholesale_roles`⁩ | الأدوار: المفتاح (فريد)، والاسم، ونوع الخصم وقيمته، والحد الأدنى لمبلغ الطلب، وعلامة الإعفاء الضريبي، وعلامة النشاط. |
| ⁦`{prefix}aiowc_wholesale_prices`⁩ | أسعار لكل منتج: المنتج، والمتغير، والدور، والسعر، والحد الأدنى للكمية. وهو فريد بهذه التركيبة. |
| ⁦`{prefix}aiowc_wholesale_rules`⁩ | قواعد الأدوار: النوع، وبيانات JSON، وعلامة النشاط، والأولوية. |

وتُحفظ بيانات الطلب، والدور المطلوب، وحالة الاعتماد، وأي سبب للرفض، في **البيانات الوصفية للمستخدم** (user meta)، لا في جدول.

## المهام في الخلفية {#background-jobs}

| الخطاف | الفاصل الزمني | المجموعة | العمل |
| --- | --- | --- | --- |
| `aiowc_wholesale_price_sync` | كل 6 ساعات | `aiowc-wholesale` | تنقل سعر الدور في المنتج المتغير إلى متغيراته التي لا سعر لها، وتحذف صفوف الأسعار التي حُذف منتجها أو متغيرها. |

## حدود الاستحقاق {#entitlement-limits}

الاستحقاق `wholesale` منحة تشغيل أو إيقاف، بلا سقف لعدد الأدوار أو الأسعار أو عملاء الجملة. والحدود الرقمية إعدادات للمتجر: الحد الأدنى لمبلغ الطلب على مستوى المتجر كله ولكل دور.

## فحص الحالة {#health-check}

تُبلغ الوحدة بتحذير إذا كانت جداولها مفقودة أو كان WooCommerce غير نشط. وفي غير ذلك تُبلغ بأنها تعمل بشكل طبيعي.

## ثغرات معروفة {#known-gaps}

- لا توجد شاشة لضبط سعر الجملة لمنتج، فيجب إرسال الأسعار إلى ⁦`/wholesale/prices`⁩ مباشرةً.
- الحقل `rule_type` نص حر في الجدول، ويقبل مسار الإنشاء أي قيمة، لكن أداة تحديد السعر لا تبحث إلا عن `category_discount`. والقاعدة من أي نوع آخر تُحفظ ولا يُرجع إليها أبدًا.
