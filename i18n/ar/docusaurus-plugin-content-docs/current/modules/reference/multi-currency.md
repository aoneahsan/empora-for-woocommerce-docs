---
id: multi-currency
title: "تعدد العملات: الأسعار بعملات أخرى"
sidebar_label: "تعدد العملات"
description: "البيع بعدة عملات مع أسعار صرف مجدولة، وتقريب وهامش لكل عملة، وأسعار ثابتة للمنتجات، وتحديد موقع الزائر، وحدود لكل بوابة دفع."
keywords:
  - woocommerce multi currency
  - currency switcher
  - exchange rates
  - geolocation currency
format: md
---
## نظرة عامة {#overview}

تتيح وحدة تعدد العملات للمتجر عرض الأسعار وتحصيل المدفوعات بعدة عملات. والعملة صف مخزَّن يحمل علامتها، وتنسيقها، وسعر صرفها، وتقريبها، وهامش زيادة اختياريًا، وتحوّل الوحدة الأسعار في كل موضع يعرض فيه WooCommerce سعرًا.

والتحويل ليس كل ما في الأمر. فيمكن **اكتشاف** العملة من موقع الزائر، ويمكن للعميل تبديلها، ويمكن أن يحلّ **سعر ثابت** محل التحويل لمنتج معيّن بعملة معيّنة، ويمكن تقييد بوابات الدفع لكل عملة، وتنعكس العملة المختارة في البيانات المنظَّمة وفي عنوان URL المعتمد (canonical)، فلا ترى محركات البحث عملةً ويرى العملاء أخرى.

وتأتي الأسعار من مزوّد لأسعار الصرف وفق جدول زمني، ويُحفظ كل جلب في جدول للسجل.

وهي للمتاجر التي تبيع عبر الحدود.

## الإتاحة {#availability}

| البند | القيمة |
| --- | --- |
| مفتاح الوحدة | `multi_currency` |
| المستوى | مميز |
| مفتاح الاستحقاق | `multi_currency` |
| علامة تبويب الإدارة | `multi-currency` |
| خيار التفعيل | `aiowc_module_enabled_multi_currency` (متوقف حتى يُشغَّل) |
| مساحة أسماء REST | `aiowc/v1` |

يُنشئ تفعيل الوحدة الجداول الثلاثة أدناه، ويجدول مهمتَي تحديث الأسعار وتنظيف السجل.

لا تُجري ⁦`registerHooks()`⁩ أي فحص للترخيص بنفسها؛ فسجل الوحدات يطبّق بوابة الاستحقاق مركزيًا قبل استدعائها.

## الإعدادات {#settings}

تُحفظ تحت البادئة ⁦`aiowc_mc_`⁩. وأهم إعداد هو `rate_provider`، وقيمته الافتراضية **`open_exchange_rates`**.

## العملات {#currencies}

| الحقل | المعنى |
| --- | --- |
| `code` و`name` و`symbol` | العملة، وكيف تُسمّى وبأي علامة تُكتب. |
| `symbol_position` | `left` أو `right` أو `left_space` أو `right_space`. |
| `decimal_separator` و`thousand_separator` و`decimals` | طريقة تنسيق المبالغ. |
| `exchange_rate` و`rate_updated_at` | السعر مقابل العملة الأساسية، حتى عشر خانات عشرية، ووقت ضبطه. |
| `is_default` و`is_enabled` و`priority` | أي العملات هي الأساسية، وأيها معروضة، وبأي ترتيب. |
| `rounding_type` و`rounding_value` | `none` أو `up` أو `down` أو `nearest`، والمقدار الذي يُقرَّب إليه. |
| `pricing_markup` | نسبة مئوية تُضاف عند التحويل، لتغطية تكلفة البيع في الخارج. |
| `flag_emoji` | العلَم الظاهر في أداة تبديل العملة. |

والتقريب وهامش الزيادة هما ما يحوّل ناتج التحويل الخام إلى سعر معقول على الرف: فالمبلغ المحوَّل 18.47 يمكن أن يُعرض 18.99، بدل أن يظهر ناتج الحساب كما هو.

## أسعار الصرف {#exchange-rates}

مزوّدان مُنفَّذان: **Open Exchange Rates** (الافتراضي) و**ExchangeRate-API**.

🔴 **كلاهما يتطلب مفتاح API، ولا يأتي أيٌّ منهما بمفتاح.** ويُبلغ المزوّد بأنه غير مهيّأ ما دام مفتاحه فارغًا، فلا يجلب التحديث المجدول شيئًا بلا مفتاح. وهذه ليست حالة إخفاق: فالوحدة تعمل مع ذلك، لأن السعر يمكن ضبطه يدويًا لكل عملة عبر ⁦`PUT /multi-currency/rates/{currency}`⁩ أو من شاشة الإدارة. وما لا يحصل عليه المتجر بلا مفتاح هو التحديث **التلقائي** للأسعار.

ويُكتب كل سعر مجلوب في جدول للسجل مع مزوّده ووقته، فيمكن تفسير أي تحويل سابق. وتقلّص مهمةٌ خاصة به هذا السجل.

## الأسعار الثابتة {#fixed-prices}

يمكن تجاوز التحويل لكل منتج وعملة: فصف السعر الثابت يحمل سعرًا عاديًا، وسعر تخفيض، وفترة التخفيض، لمنتج أو متغيّر واحد بعملة واحدة. وحيث يوجد سعر ثابت يُستخدم بدل التحويل، وبهذا يضع المتجر سعرًا محليًا مقرَّبًا بدل سعر محوَّل.

## بوابات الدفع {#payment-gateways}

يمكن ضبط البوابات لكل عملة، ويُفلتَر `woocommerce_available_payment_gateways` تبعًا لذلك، فلا تُعرض البوابة التي لا تستطيع التسوية بالعملة المختارة، بدل أن تُخفق في نهاية إتمام الطلب.

## الاكتشاف والتبديل {#detection-and-switching}

تُحفظ عملة العميل في ملف تعريف ارتباط يبقى 30 يومًا. ويمكن اكتشافها من موقعه، أو اقتراحها عليه، أو تبديلها صراحةً، ولكلٍّ من ذلك مسار عام خاص به. وتتوفر أداة لتبديل العملة في صورة ودجة (widget)، وفي صورة الرمز القصير ⁦`[aiowc_currency_switcher]`⁩.

## تحسين محركات البحث (SEO) {#seo-handling}

تربط الوحدة خطافات على `get_canonical_url` و`woocommerce_structured_data_product`، وعلى `wpseo_canonical` و`wpseo_sitemap_entry` الخاصين بـ Yoast. والغاية أن يرى الزاحف صفحة معتمدة واحدة ببيانات منظَّمة متسقة، لا سعرًا مختلفًا في كل زيارة.

## شاشة الإدارة {#admin-screen}

تدير علامة التبويب **تعدد العملات** العملات (الإنشاء، والتعديل، والإجراءات الجماعية، وتعيين العملة الافتراضية)، وتعرض نظرة عامة، وتسرد مزوّدي الأسعار وحالة تهيئة كلٍّ منهم، وتضبط سعرًا يدويًا، وتطلق تحديثًا للأسعار، وتعرض سجل الأسعار لكل عملة، وتدير الأسعار الثابتة لكل منتج، وتضبط إتاحة البوابات لكل عملة.

## نقاط نهاية REST API {#rest-api-endpoints}

كل المسارات على `aiowc/v1`، وتجيب بالغلاف ⁦`{ success, data, message }`⁩.

### مسارات المسؤول (`manage_woocommerce`) {#administrator-routes--manage_woocommerce}

| الطريقة | المسار | الغرض |
| --- | --- | --- |
| GET / POST | ⁦`/multi-currency/currencies`⁩ | سرد العملات وإنشاؤها. |
| GET / PATCH / PUT / POST / DELETE | ⁦`/multi-currency/currencies/{id}`⁩ | إدارة عملة واحدة. |
| POST | ⁦`/multi-currency/currencies/{id}/set-default`⁩ | جعل عملة هي الأساسية. |
| POST | ⁦`/multi-currency/currencies/bulk`⁩ | تنفيذ إجراء على عدة عملات معًا. |
| GET | ⁦`/multi-currency/overview`⁩ | ملخص التهيئة. |
| GET | ⁦`/multi-currency/providers`⁩ | مزوّدو الأسعار، وهل كلٌّ منهم مهيّأ. |
| PATCH / PUT / POST | ⁦`/multi-currency/rates/{currency}`⁩ | ضبط سعر يدويًا. |
| GET | ⁦`/multi-currency/rates/history`⁩ | الأسعار السابقة لعملة. |
| POST | ⁦`/multi-currency/rates/update`⁩ | جلب الأسعار الآن. |
| GET / POST | ⁦`/multi-currency/products/{product_id}/prices`⁩ | قراءة الأسعار الثابتة وضبطها. |
| DELETE | ⁦`/multi-currency/products/{product_id}/prices/{currency}`⁩ | إزالة سعر ثابت. |
| GET | ⁦`/multi-currency/gateways`⁩ | إتاحة البوابات لكل عملة. |
| PATCH / PUT / POST | ⁦`/multi-currency/gateways/{gateway_id}`⁩ | ضبط وضع بوابة. |
| GET / PATCH / PUT / POST | ⁦`/multi-currency/settings`⁩ | قراءة الإعدادات وكتابتها. |

### مسارات واجهة المتجر (عامة، بحد لعدد الطلبات) {#storefront-routes--public-rate-limited}

| الطريقة | المسار | الغرض |
| --- | --- | --- |
| GET | ⁦`/public/currencies`⁩ | العملات المعروضة. |
| GET | ⁦`/public/currency`⁩ | العملة الحالية للزائر. |
| POST | ⁦`/public/currency/switch`⁩ | تبديل العملة (`code`). |
| POST | ⁦`/public/currency/detect`⁩ | اكتشاف عملة من الموقع الجغرافي. |
| GET | ⁦`/public/currency/suggest`⁩ | اقتراح عملة دون تبديلها. |
| GET | ⁦`/public/currency/gateways`⁩ | البوابات التي تعمل بالعملة الحالية. |
| GET | ⁦`/public/convert`⁩ | تحويل سعر واحد (`price`). |
| POST | ⁦`/public/convert/batch`⁩ | تحويل عدة أسعار معًا (`prices`). |

ويوجد مسار الدفعة كي تُحوَّل أسعار صفحة الكتالوج في طلب واحد، لا في طلب لكل منتج.

## التكامل مع WooCommerce {#woocommerce-integration}

| المجال | الخطافات |
| --- | --- |
| العملة | `woocommerce_currency` و`woocommerce_currency_symbol` و`wc_price_args` |
| سعر المنتج | `woocommerce_product_get_price` و⁦`_get_regular_price`⁩ و⁦`_get_sale_price`⁩، ونظائرها الثلاثة ⁦`product_variation_get_*`⁩، و`woocommerce_variation_prices`، و`woocommerce_get_variation_prices_hash` |
| العرض | `woocommerce_get_price_html` و`woocommerce_cart_item_price` و⁦`_cart_item_subtotal`⁩ |
| السلة | `woocommerce_before_calculate_totals` و`woocommerce_before_cart` و`woocommerce_add_to_cart_fragments` و`woocommerce_widget_shopping_cart_before_buttons` |
| إتمام الطلب | `woocommerce_before_checkout_form` و⁦`_checkout_process`⁩ و⁦`_checkout_create_order`⁩ و⁦`_checkout_order_created`⁩ |
| البوابات | `woocommerce_available_payment_gateways` |
| الشحن | `woocommerce_package_rates` |
| القسائم | `woocommerce_coupon_get_amount` |
| الطلب | `woocommerce_admin_order_data_after_billing_address` و`woocommerce_email_order_meta_fields` |
| تحسين محركات البحث | `get_canonical_url` و`woocommerce_structured_data_product` و`wpseo_canonical` و`wpseo_sitemap_entry` |
| أخرى | `widgets_init` و`wp_head` و`wp_enqueue_scripts` و`wp_ajax_aiowc_get_mini_cart` ونظيره `nopriv` |

ولفلتر **hash** أسعار المتغيّرات أهميته: فبدونه يخزّن WooCommerce أسعار المتغيّرات بعملة واحدة مؤقتًا، ويقدّمها للجميع.

## مخطط قاعدة البيانات {#database-schema}

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_currencies`⁩ | العملات: رمز العملة، والاسم، والعلامة وموضعها، والفواصل والخانات العشرية، والسعر ووقت ضبطه، ومؤشّرا الافتراضية والتفعيل، والأولوية، والتقريب، وهامش الزيادة، والعلَم. |
| ⁦`{prefix}aiowc_exchange_rate_history`⁩ | كل سعر مجلوب: العملة، والعملة الأساسية، والسعر، والمزوّد، ووقت الجلب. |
| ⁦`{prefix}aiowc_currency_fixed_prices`⁩ | التجاوزات لكل منتج ولكل عملة: السعر العادي، وسعر التخفيض، وفترة التخفيض. |

## المهام في الخلفية {#background-jobs}

| الخطاف | العمل |
| --- | --- |
| `aiowc_multi_currency_rate_update` | تجلب الأسعار من المزوّد المهيّأ. |
| `aiowc_multi_currency_history_cleanup` | تقلّص سجل الأسعار. |

وتعملان على Action Scheduler. وتسجّل الوحدة مجموعة فواصل زمنية خاصة بها: كل ساعة، ومرتين يوميًا، ويوميًا، وأسبوعيًا، فيكون تواتر التحديث خيارًا للمتجر لا قيمة ثابتة.

## خطافات الإجراءات لمطوري التكاملات {#action-hooks-for-integrators}

| الخطاف | الغرض |
| --- | --- |
| `aiowc_currency_changed` | بدّل الزائر العملة. |
| `aiowc_multi_currency_order_created` | أُنشئ طلب، ومعه العملة التي قُدِّم بها. |
| `aiowc_mini_cart_fragments` | فلتر (filter) لتعديل أجزاء السلة المصغّرة التي تحدّثها الوحدة. |
| `aiowc_track_event` و`aiowc_capture_error` | دورة حياة الوحدة والأخطاء الملتقطة. |

وهذه الوحدة **توفّر** أيضًا `aiowc_get_enabled_currencies` و`aiowc_get_exchange_rate`، اللتين تقرؤهما وحدة [بطاقات الهدايا ورصيد المتجر](/modules/reference/gift-cards) لتسعير البطاقة بعملة العميل.

## حدود الاستحقاق {#entitlement-limits}

الاستحقاق `multi_currency` منحة تشغيل أو إيقاف، بلا سقف لعدد العملات أو الأسعار أو الأسعار الثابتة.

## فحص الحالة {#health-check}

تُبلغ الوحدة بتحذير إذا كانت جداولها مفقودة أو كان WooCommerce غير نشط، وتُبلغ في غير ذلك بأنها تعمل بشكل طبيعي.

## ثغرات معروفة {#known-gaps}

- **يحتاج التحديث التلقائي للأسعار إلى مفتاح API لأحد المزوّدَين، ولا يُرفق أي مفتاح.** وبلا مفتاح لا تجلب المهمة المجدولة شيئًا، وتبقى الأسعار عند آخر قيمة ضُبطت عليها، دون أي تنبيه. فإما أن تُضبط الأسعار يدويًا، وإما أن يُضاف مفتاح. ونقطة نهاية قائمة المزوّدين تُبلغ بأيّها مهيّأ، فيمكن التحقق من ذلك.
- تفلتر الوحدة أسعار المنتجات بخطافات WooCommerce نفسها التي تستخدمها وحدتا التسعير. فتشغيل تعدد العملات مع [التسعير الديناميكي](/modules/reference/dynamic-pricing) أو [قواعد التسعير الديناميكي](/modules/reference/dynamic-pricing-rules) يعني أن عدة فلاتر تعدّل سعرًا واحدًا، وأن النتيجة تتوقف على ترتيب الفلاتر.
- هامش الزيادة وقاعدة التقريب يُضبطان لكل عملة، لا لكل منتج أو فئة، فلا يستطيع المتجر أن يرفع سعر المنتجات التي يكلّف شحنها إلى الخارج كثيرًا وحدها.
- يُقلَّص سجل الأسعار وفق جدول زمني، دون أي إعداد لمدة الاحتفاظ بجانب خيارات العملات الأخرى.
