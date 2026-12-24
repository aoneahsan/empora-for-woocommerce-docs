---
id: auctions
title: "المزادات: مزايدة تلقائية ومغلقة وحد أدنى"
sidebar_label: "المزادات"
description: "مزادات قياسية وبالوكالة ومختومة، بسعر احتياطي وسعر شراء فوري، وخطوات مزايدة متدرجة، وتمديد يمنع حسم المزاد في اللحظة الأخيرة، ومهلة دفع للفائز، وإعادة العرض."
keywords:
  - woocommerce auctions
  - proxy bidding
  - sealed bid auction
  - anti sniping
format: md
---
## نظرة عامة {#overview}

تضيف وحدة المزادات نوع منتج للمزاد بثلاثة نماذج للمزايدة. المزاد **القياسي** يعتمد أعلى عرض. والمزاد **بالوكالة** يأخذ الحد الأقصى الذي يحدده العميل ويزايد نيابةً عنه حتى يبلغه، فيفوز بأصغر زيادة فوق المزايد التالي، لا بسقفه. والمزاد **المختوم** يخفي كل العروض حتى يُغلق المزاد.

وحول ذلك تقوم الآليات التي يحتاج إليها أي مزاد حقيقي: سعر احتياطي يجب بلوغه، وسعر شراء فوري اختياري، وخطوات مزايدة ثابتة أو متدرجة حسب القيمة، و**الحماية من المزايدة في اللحظة الأخيرة (anti-sniping)**: فالعرض الذي يُقدَّم في الدقائق الأخيرة يمدّد المزاد، حتى حد أقصى، فلا يفوز بالمزاد صاحب العرض الأخير، بل صاحب العرض الأعلى.

وعند انتهاء المزاد، يُحدَّد الفائز، ويُمنح مهلة للدفع، ويُذكَّر بها؛ وإن لم يدفع، يمكن عرض فرصة ثانية على صاحب ثاني أعلى عرض، ويمكن إعادة عرض المزاد.

وهي للمتاجر التي تبيع بالمزايدة التنافسية.

## كيف تصل المزايدة الجديدة إلى صفحة مفتوحة {#how-a-new-bid-reaches-an-open-page}

عند توصيل خدمة إشعارات فورية (**المزادات ← الإعدادات ← التحديثات المباشرة**، وهي مشتركة مع [الدردشة المباشرة](/modules/reference/livechat))، تظهر المزايدة في كل صفحة مفتوحة للمزاد خلال ثانية تقريبًا. ولا تُبلَّغ الخدمة إلا بأن المزاد تغيّر، ولا تتلقى أبدًا المزايدة ولا صاحبها. ومن دون خدمة، تقرأ الصفحة المزاد عندما يفتحها المتسوق أو يعود إليها أو يزايد.

## الإتاحة {#availability}

| البند | القيمة |
| --- | --- |
| مفتاح الوحدة | `auctions` |
| المستوى | مميز |
| مفتاح الاستحقاق | `auctions` |
| علامة تبويب الإدارة | `auctions` |
| خيار التفعيل | `aiowc_module_enabled_auctions` (متوقف حتى يُشغَّل) |
| مساحة أسماء REST | `aiowc/v1` |
| نوع المنتج | مزاد |

يُنشئ تفعيل الوحدة الجداول الأربعة أدناه، ويجدول خمس مهام.

لا تُجري ⁦`registerHooks()`⁩ أي فحص للترخيص بنفسها، فسجل الوحدات يطبّق شرط الاستحقاق مركزيًا. وهي تسجّل نوع المنتج، والواجهة الأمامية، والمهام، وأصناف البريد الإلكتروني في WooCommerce.

## الإعدادات {#settings}

لا تعرّف هذه الوحدة ثابت `DEFAULTS`. وتُقرأ الإعدادات وتُكتب عبر `GET`/`PUT /auctions/settings`، ومعظم ما يحكم المزاد موجود في صف المزاد نفسه.

## المزاد {#the-auction}

| الحقل | المعنى |
| --- | --- |
| `auction_type` | `standard` أو `proxy` أو `sealed`. |
| `status` | `draft` أو `scheduled` أو `active` أو `ended` أو `closed` أو `cancelled`. |
| `start_datetime` و`end_datetime` و`original_end_datetime` | متى يجري، ومتى كان موعد انتهائه **الأصلي** قبل التمديدات. |
| `timezone` | يُحفظ لكل مزاد بدلًا من افتراضه. |
| `starting_price` | السعر الذي تبدأ منه المزايدة. |
| `reserve_price` و`reserve_met` | حد أدنى لا يُباع المنتج دونه، وهل بُلغ أم لا. |
| `buy_now_price` و`buy_now_enabled` | سعر للشراء الفوري. |
| `current_bid` و`bid_count` | الحالة الجارية. |
| `increment_type` و`increment_value` و`increment_tiers` | `fixed` أو `tiered`؛ والشرائح تجعل الخطوة تكبر مع السعر. |
| `anti_sniping_enabled` و⁦`_minutes`⁩ و⁦`_extension`⁩ و`extension_count` و`max_extensions` | الحماية من المزايدة في اللحظة الأخيرة، وعدد مرات تفعّلها. |
| `winner_user_id` و`winner_bid_id` و`winning_price` | النتيجة. |
| `payment_due_hours` | المهلة المتاحة للفائز ليدفع. وقيمتها الافتراضية 48. |
| `pay_now_token` و`pay_now_expires` | رابط لمرة واحدة يتيح للفائز الدفع، بتاريخ انتهاء خاص به. |
| `allow_auto_relist` | هل يُعاد عرض المزاد الذي لم يُبع تلقائيًا. |
| `featured` | هل يُبرَز في قوائم العرض. |

الاحتفاظ بـ `original_end_datetime` إلى جانب `end_datetime` هو ما يجعل المزاد الممدَّد قابلًا للتدقيق: فيظهر أنه مُدِّد، وبكم.

## العروض {#bids}

| الحقل | المعنى |
| --- | --- |
| `bid_amount` و`max_bid` | العرض المقدَّم، والسقف في عرض الوكالة. |
| `is_proxy` و`is_sealed` و`is_winning` | نوع العرض، وهل هو المتصدر حاليًا. |
| `user_id` و`user_email` و`user_name` | من قدّمه. |
| `ip_address` و`user_agent` | **يُسجَّلان لكل عرض.** يُرجى الرجوع إلى الحدود أدناه. |
| `triggered_extension` | هل تسبب هذا العرض في تمديد للحماية من المزايدة في اللحظة الأخيرة. |

للمزايدة حد لعدد العروض في الدقيقة، يُضبط عبر الفلتر `aiowc_auction_max_bids_per_minute`.

## إنهاء المزاد {#ending-an-auction}

تعمل مهمة الإغلاق **كل دقيقة**، وهذا ما يجعل المزاد ينتهي في موعده المعلن، لا عند الدورة الساعية التالية. وهي تحدد الفائز، وتضبط السعر الفائز، وتصدر رمز «الدفع الآن».

وإذا لم يبلغ أي عرض السعر الاحتياطي، ينتهي المزاد دون فائز، ويُعاد عرضه تلقائيًا إذا كان `allow_auto_relist` مضبوطًا. وإذا لم يدفع الفائز خلال `payment_due_hours`، تُرسل تذكيرات وفق عتبات قابلة للضبط، ويمكن للمتجر عرض المنتج على المزايد التالي.

## شاشة الإدارة {#admin-screen}

تسرد علامة التبويب **المزادات** المزادات وتديرها (البدء، والإنهاء، والإلغاء، وإعادة العرض، جماعيًا أو واحدًا تلو الآخر)، وتعرض الإحصاءات وقائمة الفائزين، وتعرض فرصة ثانية أو ترسل تذكيرًا بالدفع، وتتصفح العروض حسب المزاد أو حسب المستخدم، وتصدّر المزادات، وتقرأ سجل المزاد.

وتضم أيضًا **أداة تشخيص مع إجراء للإصلاح**: يبلّغ `GET /auctions/diagnostics` عن حالات عدم الاتساق، ويصلح `POST /auctions/diagnostics/repair` ما يُسمّى منها. وهذا غير معتاد في هذه الإضافة، ومفيد لوحدة تقود حالتَها مهامٌّ موقوتة.

## نقاط نهاية REST API {#rest-api-endpoints}

كل المسارات على `aiowc/v1`، وتجيب بالغلاف ⁦`{ success, data, message }`⁩. وكل مسارات المسؤول تتطلب `manage_woocommerce`.

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET / POST | ⁦`/auctions`⁩ | سرد المزادات وإنشاؤها. | `product_id` و`end_datetime` و`starting_price` عند الإنشاء |
| GET / PATCH / PUT / POST / DELETE | ⁦`/auctions/{id}`⁩ | إدارة مزاد واحد. | `id` |
| POST | ⁦`/auctions/{id}/start` / `/end`⁩ | بدؤه أو إنهاؤه الآن. | `id` |
| POST | ⁦`/auctions/{id}/cancel`⁩ | إلغاؤه، مع ذكر السبب. | `id` و`reason` |
| POST | ⁦`/auctions/{id}/relist`⁩ | إعادة عرضه بموعد انتهاء جديد. | `id` و`end_datetime` |
| GET | ⁦`/auctions/{id}/logs`⁩ | سجله. | `id` |
| GET | ⁦`/auctions/bids`⁩ | المزايدات في كل المزادات. | – |
| GET | ⁦`/auctions/export`⁩ | تصدير المزادات. | – |
| POST | ⁦`/auctions/bulk/end` / `/bulk/cancel`⁩ | تنفيذ إجراء على عدة مزادات دفعة واحدة. | `ids` |
| GET | ⁦`/auctions/{auction_id}/bids`⁩ | العروض على مزاد واحد. | `auction_id` |
| DELETE | ⁦`/auctions/{auction_id}/bids/{bid_id}`⁩ | سحب عرض، **ويلزم ذكر السبب.** | `auction_id` و`bid_id` و`reason` |
| GET | ⁦`/auctions/winners`⁩ | المزادات التي لها فائز. | – |
| POST | ⁦`/auctions/winners/{id}/remind`⁩ | تذكير الفائز بالدفع. | `id` |
| POST | ⁦`/auctions/winners/{id}/offer-second`⁩ | عرض المنتج على المزايد التالي. | `id` |
| GET | ⁦`/auctions/statistics` / `/export`⁩ | التقارير والتصدير. | – |
| GET | ⁦`/auctions/diagnostics`⁩ | حالات عدم الاتساق المكتشفة. | – |
| POST | ⁦`/auctions/diagnostics/repair`⁩ | إصلاح حالات عدم اتساق مسمّاة. | `repairs` |
| GET / PATCH / PUT / POST | ⁦`/auctions/settings`⁩ | قراءة الإعدادات وكتابتها. | – |
| GET | ⁦`/bids`, `/bids/{id}`, `/bids/recent`, `/bids/statistics`, `/bids/user/{user_id}`⁩ | تصفح العروض في كل المزادات. | – |
| GET | ⁦`/public/auctions`⁩ | قائمة المزادات العامة. | عام، بحد لعدد الطلبات |

اشتراط `reason` لسحب عرض أو إلغاء مزاد خيار مقصود: فكلاهما تدخّل في عملية تنافسية، ويُسجَّل السبب.

## التكامل مع WooCommerce {#woocommerce-integration}

| المجال | الخطافات |
| --- | --- |
| نوع المنتج | `product_type_selector`، و`woocommerce_product_class`، و`woocommerce_product_data_tabs` / ⁦`_panels`⁩، و`woocommerce_process_product_meta_auction` |
| صفحة المنتج | `woocommerce_single_product_summary`، و`woocommerce_product_tabs`، و`woocommerce_get_price_html` |
| السلة | `woocommerce_add_to_cart_validation`، و`woocommerce_cart_item_class`، و⁦`_cart_item_name`⁩، و⁦`_cart_item_quantity`⁩، و`woocommerce_before_calculate_totals` |
| إتمام الطلب | `woocommerce_checkout_process`، و⁦`_checkout_create_order_line_item`⁩، و⁦`_checkout_order_processed`⁩ |
| حالة الطلب | `woocommerce_order_status_processing`، و⁦`_completed`⁩، و⁦`_cancelled`⁩، و⁦`_refunded`⁩ |
| عرض الطلب | `woocommerce_order_item_meta_start`، و`woocommerce_admin_order_item_headers` / ⁦`_values`⁩ |
| الحساب | `woocommerce_account_menu_items` |
| رسائل البريد الإلكتروني | `woocommerce_email_classes`: سبع رسائل للمزادات تأتي بوصفها أصناف بريد إلكتروني حقيقية في WooCommerce |
| قائمة الإدارة | `manage_product_posts_custom_column` |
| أخرى | `query_vars`، و`template_redirect`، و`body_class` |

**الرموز القصيرة**: ⁦`[aiowc_active_auctions]`⁩، و⁦`[aiowc_auction_search]`⁩، و⁦`[aiowc_my_auction_bids]`⁩، و⁦`[aiowc_my_watchlist]`⁩.

وتكتسب خطافات السلة أهميتها لأن الفوز بمزاد ليس إضافة عادية إلى السلة: فالكمية ثابتة عند واحد، والسعر هو السعر الفائز، فلا يستطيع العميل تغيير أيٍّ منهما.

## مخطط قاعدة البيانات {#database-schema}

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_auctions`⁩ | المزاد، كما وُصف أعلاه. |
| ⁦`{prefix}aiowc_auction_bids`⁩ | كل عرض: المبلغ، وسقف الوكالة، والعلامات، وهوية المزايد، وعنوان IP ووكيل المستخدم، وهل تسبب في تمديد. |
| ⁦`{prefix}aiowc_auction_watchlist`⁩ | أيّ العملاء يتابعون أيّ المزادات. |
| ⁦`{prefix}aiowc_auction_logs`⁩ | سجل المزاد، ويُقلَّم وفق فلتر للاحتفاظ. |

## المهام في الخلفية {#background-jobs}

| الخطاف | الفاصل الزمني | العمل |
| --- | --- | --- |
| `aiowc_auction_closing` | كل دقيقة | تُنهي المزادات في موعدها المعلن وتحدد الفائز. |
| `aiowc_auction_start` | كل 15 دقيقة | تبدأ المزادات المجدولة. |
| `aiowc_auction_ending_soon` | كل 15 دقيقة | تُشعر المتابعين والمزايدين بأن المزاد يوشك على الإغلاق. |
| `aiowc_auction_payment_reminder` | كل ساعة | تلاحق الفائزين الذين لم يدفعوا. |
| `aiowc_auction_cleanup` | يوميًا | تقلّم السجلات التي تجاوزت نافذة الاحتفاظ. |

ومهمة الإغلاق التي تعمل كل دقيقة هي أول ما يُفحص حين لا تنتهي المزادات في موعدها: فهي تعتمد على انطلاق WP-Cron فعلًا، وهذا يعني في موقع قليل الزيارات مهمة cron حقيقية على مستوى النظام، لا cron تطلقه زيارات الصفحات.

## خطافات الإجراءات لمطوري التكاملات {#action-hooks-for-integrators}

دورة الحياة: `aiowc_auction_created`، و⁦`_updated`⁩، و⁦`_deleted`⁩، و⁦`_status_changed`⁩، و⁦`_extended`⁩، و⁦`_bid_placed`⁩، و⁦`_user_outbid`⁩، و⁦`_buy_now`⁩، و⁦`_auto_relist`⁩، و`aiowc_sealed_bids_revealed`.

الإشعارات: `aiowc_auction_started_notification`، و⁦`_ended_notification`⁩، و⁦`_ended_seller_notification`⁩، و⁦`_no_winner_notification`⁩، و⁦`_winner_notification`⁩، و⁦`_second_chance_notification`⁩، و⁦`_cancelled_notify`⁩، و⁦`_payment_reminder`⁩، و⁦`_payment_overdue`⁩، و⁦`_payment_confirmation`⁩، وإشعارا المزاد المختوم.

الفلاتر: `aiowc_auction_max_bids_per_minute`، و`aiowc_auction_log_retention_days`، و`aiowc_ending_soon_notification_windows`، و`aiowc_payment_reminder_thresholds`.

## حدود الاستحقاق {#entitlement-limits}

الاستحقاق `auctions` منحة تشغيل أو إيقاف، بلا سقف لعدد المزادات أو العروض أو إدخالات قائمة المتابعة. وحد معدل العروض فلتر.

## فحص الحالة {#health-check}

تُبلغ الوحدة بتحذير إذا كانت جداولها مفقودة أو كان WooCommerce غير نشط، وتُبلغ في غير ذلك بأنها تعمل بشكل طبيعي. ويقدّم مسار التشخيص تفاصيل أكثر بكثير، منها حالات عدم الاتساق التي يستطيع إصلاحها.

## ثغرات معروفة {#known-gaps}

- **كل عرض يحفظ عنوان IP للمزايد ووكيل المستخدم الخاص به.** وهذا له ما يبرره في المزاد، فهو السجل الذي يتيح التحقيق في المزايدة الوهمية والنزاعات، ويجب أن يُذكر في إشعار الخصوصية الخاص بالمتجر. ومنذ 2026-09-13 صار محدودًا: فمهمة التنظيف تجعل `ip_address` و`user_agent` فارغين (null) في العروض الأقدم من `aiowc_auction_bid_retention_days`، وقيمته الافتراضية هي ما ينتهي إليه `aiowc_auction_log_retention_days`، فيكون للمتجر إعداد واحد لمدة الاحتفاظ، ما لم يُرِد عمدًا إعدادين.
- 🔴 **صف العرض نفسه يبقى، ولا يُمسح إلا العمودان اللذان يحددان الهوية.** فالصف هو سجل المزاد لعملية بيع مكتملة، وحذفه يعيد كتابة نتيجة محسومة.
- 🔴 **مهمة الإغلاق تعمل كل دقيقة، وWP-Cron لا ينطلق إلا مع طلب صفحة.** ففي متجر هادئ، لا يجري المسح إلا حين يصل الزائر التالي، وقد يقبل المزاد عروضًا بعد موعد انتهائه. والمتجر الذي يبيع بالمزاد يحتاج إلى cron حقيقي على مستوى النظام مع `DISABLE_WP_CRON`؛ وهذا متطلب للنشر، لا إعداد.
- لا يوجد في الوحدة ثابت للإعدادات، فالقيم الافتراضية للمزاد الجديد غير مذكورة في مكان واحد من الشيفرة.
- عروض المزاد المختوم مخفية عن العملاء، لكن أي مسؤول يستطيع قراءتها عبر مسارات العروض والمزادُ ما زال جاريًا.
- عروض الفرصة الثانية وإعادة العرض إجراءات يدوية، إلا حيث يكون `allow_auto_relist` مضبوطًا على المزاد.
