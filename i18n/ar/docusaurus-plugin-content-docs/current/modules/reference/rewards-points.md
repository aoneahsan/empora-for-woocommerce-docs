---
id: rewards-points
title: "المكافآت والنقاط"
description: "سجل لنقاط الولاء: نقاط على المشتريات والتسجيل والمراجعات والإحالات، ومضاعفات للمستويات الأعلى، ونقاط تنتهي صلاحيتها، ونقاط تُنفق عند إتمام الطلب."
keywords:
  - woocommerce loyalty points
  - rewards program
  - points redemption
  - loyalty tiers
format: md
---
## نظرة عامة {#overview}

تمنح وحدة المكافآت والنقاط العملاءَ نقاطًا على ما يفعلونه: الشراء، والتسجيل، وكتابة مراجعة، وإحالة شخص آخر، وتتيح لهم إنفاق تلك النقاط خصمًا عند إتمام الطلب.

والنقاط سجلُّ حركات. فكل حركة تكتب صفًا يسجّل نوعها، وعدد النقاط، والرصيد قبلها وبعدها، ومصدرها، وموعد انتهاء صلاحيتها. ويُحفظ إلى جانبه صف رصيد لكل عميل بوصفه مجموعًا جاريًا، فلا تحتاج السلة إلى جمع السجل كله لتعرف ما لدى العميل.

وفوق ذلك تأتي **المستويات**: فالمستوى حدٌّ من النقاط له مضاعِف، فيكسب العميل الذي جمع أكثر بوتيرة أسرع. وللانتقال بين المستويات أحداث خاصة به.

وهي للمتاجر التي تدير برنامج ولاء.

## الإتاحة {#availability}

| البند | القيمة |
| --- | --- |
| مفتاح الوحدة | `rewards_points` |
| المستوى | مميز |
| مفتاح الاستحقاق | `rewards_points` |
| علامة تبويب الإدارة | `rewards-points` |
| خيار التفعيل | `aiowc_module_enabled_rewards_points` (متوقف حتى يُشغَّل) |
| مساحة أسماء REST | `aiowc/v1` |

يُنشئ تفعيل الوحدة الجداول الأربعة أدناه، ويجدول المهام الثلاث.

لا تُجري ⁦`registerHooks()`⁩ أي فحص للترخيص بنفسها؛ فسجل الوحدات يطبّق شرط الاستحقاق مركزيًا قبل استدعائها. وهي تسجّل أيضًا **مشغّلات أتمتة البريد الإلكتروني** الخاصة بالوحدة، فتستطيع أحداث النقاط أن تحرّك تسلسلات وحدة البريد الإلكتروني والأتمتة.

## الإعدادات {#settings}

القيم الافتراضية معرّفة في `Service/RewardsSettings.php`، ومنها نقطة واحدة لكل وحدة من العملة، ونقاط تنتهي بعد 365 يومًا. وتقرؤها شاشة الإدارة وتكتبها عبر ⁦`GET`⁩/⁦`PUT /rewards/settings`⁩.

## الكسب {#earning}

تحدد قاعدة الكسب ما يحصل عليه العميل:

| الحقل | المعنى |
| --- | --- |
| `rule_type` | ما تكافئ عليه القاعدة: شراء، أو تسجيل، أو مراجعة، أو إحالة. |
| `points_per_currency` | النقاط الممنوحة لكل وحدة من قيمة الطلب، حتى أربع خانات عشرية. |
| `bonus_points` | منحة ثابتة، للقواعد التي لا تتناسب مع حجم الإنفاق. |
| `multiplier` | يُطبَّق فوق المنحة الأساسية. |
| `target_type` و`target_ids` | تقصر القاعدة على منتجات أو فئات بعينها. |
| `min_order_value` | حد أدنى لا تُطلق القاعدة دونه. |
| `valid_from` و`valid_until` | الفترة التي تكون فيها القاعدة سارية. |
| `priority` و`is_active` | الترتيب، وهل تعمل القاعدة. |

وتحرّك المنحَ أحداثٌ حقيقية: `woocommerce_order_status_completed` للشراء، و`user_register` للتسجيل، و`comment_post` مع `wp_set_comment_status` للمراجعة؛ فتُمنح نقاط المراجعة عند **اعتمادها بعد الإشراف**، لا بمجرد إرسالها.

وتُسحب النقاط حين يفقد الطلب صلاحيته: إذ ترتبط الوحدة بالخطافات `woocommerce_order_status_cancelled` و⁦`_failed`⁩ و`woocommerce_order_refunded`، وتطلق `aiowc_rp_order_points_reversed` حين تفعل ذلك.

## المستويات {#tiers}

| الحقل | المعنى |
| --- | --- |
| `tier_id` و`name` | مفتاح المستوى واسمه المعروض. |
| `min_points` و`max_points` | نطاق إجمالي النقاط المكتسبة منذ البداية الذي يغطيه. |
| `multiplier` | كم يزيد هذا المستوى من سرعة الكسب. |
| `benefits` | ما يمنحه المستوى، نصًّا. |
| `color` و`icon` | طريقة عرض المستوى. |

وتجاوز أحد الحدود يطلق `aiowc_rp_tier_upgraded` أو `aiowc_rp_tier_downgraded`، والنزول مشمول أيضًا، فالمستوى ليس دائمًا ما لم تجعله حدود المتجر كذلك.

## استرداد النقاط {#redeeming}

يطبّق العميل المسجّل الدخول النقاط في السلة، فتحوّلها الوحدة إلى خصم عند `woocommerce_cart_calculate_fees`. ويحدد ⁦`/public/rewards/max-redeemable`⁩ عدد النقاط التي يجوز إنفاقها على السلة الحالية، فيضع عنصر التحكم سقفه بنفسه بدلًا من أن يفشل بعد فوات الأوان.

## انتهاء الصلاحية {#expiry}

تحمل النقاط `expires_at`. فتُنهي مهمة يومية صلاحية ما تجاوز تاريخه، وتعيد مهمة أسبوعية حساب الأرصدة، وهذا ما يُبقي مجموع كل عميل مطابقًا للسجل. ويُنبَّه العملاء أولًا: فصف الرصيد يحمل `expiring_soon` و`next_expiry_date`، وترسل إليهم مهمة تذكير رسالة بالبريد الإلكتروني.

## شاشة الإدارة {#admin-screen}

تعرض علامة التبويب **المكافآت والنقاط** نظرة عامة، وقائمة العملاء مع أرصدتهم، والأعلى كسبًا، وتوزيع العملاء على المستويات؛ وتدير قواعد الكسب والمستويات؛ وتعدّل نقاط عميل واحد مع سجل للتدقيق؛ وتعرض النشاط الأخير ومعاملات العميل نفسه؛ وتضم نقطة نهاية **التشخيص** لفحص إعداد الوحدة في متجر بعينه.

## نقاط نهاية REST API {#rest-api-endpoints}

كل المسارات على `aiowc/v1`، وتجيب بالغلاف ⁦`{ success, data, message }`⁩.

### مسارات المسؤول — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| الطريقة | المسار | الغرض |
| --- | --- | --- |
| GET | ⁦`/rewards/overview`⁩ | إجماليات البرنامج. |
| GET | ⁦`/rewards/customers`⁩ | العملاء وأرصدتهم. |
| GET | ⁦`/rewards/customers/{id}`⁩ | عميل واحد. |
| GET | ⁦`/rewards/customers/{id}/transactions`⁩ | سجل ذلك العميل. |
| POST | ⁦`/rewards/customers/{id}/recalculate`⁩ | إعادة حساب رصيد عميل واحد الآن. |
| POST | ⁦`/rewards/customers/{id}/adjust`⁩ | إضافة نقاط أو خصمها (`points`). |
| GET | ⁦`/rewards/top-earners`⁩ | أعلى الأرصدة. |
| GET | ⁦`/rewards/activity`⁩ | الحركات الأخيرة لدى كل العملاء. |
| GET / POST | ⁦`/rewards/earning-rules`⁩ | سرد قواعد الكسب وإنشاؤها. |
| GET / PATCH / PUT / POST / DELETE | ⁦`/rewards/earning-rules/{id}`⁩ | إدارة قاعدة واحدة. |
| GET / POST | ⁦`/rewards/tiers`⁩ | سرد المستويات وإنشاؤها. |
| GET / PATCH / PUT / POST / DELETE | ⁦`/rewards/tiers/{id}`⁩ | إدارة مستوى واحد. |
| GET | ⁦`/rewards/tiers/distribution`⁩ | توزّع العملاء على المستويات. |
| GET | ⁦`/rewards/diagnostics`⁩ | تفاصيل الحالة الخاصة بالوحدة. |
| POST | ⁦`/rewards/diagnostics/recalculate`⁩ | إعادة حساب كل الأرصدة الآن. |
| POST | ⁦`/rewards/diagnostics/expire`⁩ | إنهاء النقاط التي حلّ موعد انتهائها. |
| GET / PATCH / PUT / POST | ⁦`/rewards/settings`⁩ | قراءة الإعدادات وكتابتها. |

### مسارات العملاء {#customer-routes}

| الطريقة | المسار | الغرض | الصلاحية |
| --- | --- | --- | --- |
| GET | ⁦`/public/rewards/balance`⁩ | رصيد المستدعي. | عميل مسجّل الدخول |
| GET | ⁦`/public/rewards/transactions`⁩ | سجل المستدعي. | عميل مسجّل الدخول |
| GET | ⁦`/public/rewards/tier`⁩ | مستوى المستدعي. | عميل مسجّل الدخول |
| GET | ⁦`/public/rewards/expiring`⁩ | النقاط التي تقترب صلاحيتها من الانتهاء. | عميل مسجّل الدخول |
| GET | ⁦`/public/rewards/max-redeemable`⁩ | أقصى ما يجوز إنفاقه على هذه السلة. | عميل مسجّل الدخول |
| POST | ⁦`/public/rewards/apply`⁩ | إنفاق نقاط على السلة (`points`). | عميل مسجّل الدخول |
| DELETE | ⁦`/public/rewards/remove`⁩ | إزالة النقاط المطبّقة من السلة. | عميل مسجّل الدخول |
| GET | ⁦`/public/rewards/applied`⁩ | ما طُبِّق على هذه السلة. | عميل مسجّل الدخول |
| GET | ⁦`/public/rewards/calculate`⁩ | ما سيكسبه طلب ما، ويمكن استخدامه دون تسجيل الدخول. | عام، بحد لعدد الطلبات |

وكل مسار يمس رصيدًا يحدد العميل من الجلسة، فلا يمكن لمسارات عميل أن تصف عميلًا آخر. و⁦`/calculate`⁩ هو الاستثناء الوحيد، ولا يقرأ أي بيانات شخصية: فهو يجيب عن سؤال «كم سيكسب هذا؟»، وهذا ما يتيح لصفحة المنتج أن تعرض النقاط لزائر لم يسجّل الدخول.

## التكامل مع WooCommerce {#woocommerce-integration}

| المجال | الخطافات |
| --- | --- |
| الكسب | `woocommerce_order_status_completed`، و⁦`_processing`⁩، و`user_register`، و`comment_post`، و`wp_set_comment_status` |
| السحب | `woocommerce_order_status_cancelled`، و⁦`_failed`⁩، و`woocommerce_order_refunded` |
| السلة | `woocommerce_cart_calculate_fees`، و⁦`_before_cart_totals`⁩، و⁦`_cart_totals_before_order_total`⁩، و⁦`_cart_emptied`⁩ |
| إتمام الطلب | `woocommerce_checkout_order_processed` |
| العرض | `woocommerce_single_product_summary`، و⁦`_after_shop_loop_item_title`⁩، و`woocommerce_thankyou` |
| الحساب | `woocommerce_account_menu_items`، و`woocommerce_account_dashboard` |
| عرض الطلب | `woocommerce_order_details_after_order_table`، و`woocommerce_email_after_order_table` |
| AJAX | `wp_ajax_aiowc_rp_apply_points`، و`wp_ajax_aiowc_rp_remove_points` |

وليس لمعالجات AJAX **أي نظير `nopriv`**، وهذا يوافق تصميم الوحدة: فالنقاط تخص حسابًا، فلا يملك الزائر غير المسجّل الدخول نقاطًا يطبّقها.

## مخطط قاعدة البيانات {#database-schema}

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_points_ledger`⁩ | كل حركة: العميل، والنوع، والنقاط، والرصيد قبلها وبعدها، والمصدر ومعرّفه، والوصف، وانتهاء الصلاحية، ومن أجراها. |
| ⁦`{prefix}aiowc_points_earning_rules`⁩ | القواعد: النوع، والاسم، والنقاط لكل وحدة عملة، والاستهداف، والمضاعِف، والحد الأدنى لقيمة الطلب، ونقاط المكافأة، وفترة السريان. |
| ⁦`{prefix}aiowc_points_user_balance`⁩ | صف لكل عميل: إجمالي المكتسب والمستخدم والمنتهي، والرصيد الحالي، والنقاط التي تنتهي صلاحيتها قريبًا وموعدها، والمستوى، وآخر نشاط. |
| ⁦`{prefix}aiowc_points_tiers`⁩ | المستويات: المفتاح، والاسم، ونطاق النقاط، والمضاعِف، والمزايا، واللون والأيقونة. |

وصف الرصيد **مجموعٌ جارٍ يُحفظ إلى جانب السجل**، لا مصدرُ الحقيقة. ومهمة إعادة الحساب الأسبوعية موجودة لتعيده إلى التطابق مع السجل إن اختلفا يومًا.

## المهام في الخلفية {#background-jobs}

| الخطاف | الفاصل الزمني | العمل |
| --- | --- | --- |
| `aiowc_rp_expire_points` | يوميًا | تُنهي صلاحية النقاط التي تجاوزت تاريخها، وتكتب صفوف السجل لذلك. |
| `aiowc_rp_expiration_reminder` | يوميًا | ترسل رسائل بالبريد الإلكتروني إلى العملاء الذين تقترب نقاطهم من انتهاء الصلاحية. |
| `aiowc_rp_balance_recalc` | أسبوعيًا | تعيد بناء صف رصيد كل عميل من السجل. |

وتطلق كل مهمة حدث اكتمال خاصًا بها، وهي `aiowc_rp_expiration_job_completed` و⁦`_reminder_job_completed`⁩ و⁦`_recalc_job_completed`⁩، فيستطيع المتجر التحقق من أنها عملت فعلًا.

## خطافات الإجراءات لمطوري التكاملات {#action-hooks-for-integrators}

أحداث النقاط: `aiowc_rp_points_added`، و⁦`_subtracted`⁩، و⁦`_redeemed`⁩، و⁦`_refunded`⁩، و⁦`_expiring`⁩، و⁦`_expired`⁩، و⁦`_balance_adjusted`⁩، و⁦`_applied_to_cart`⁩، و⁦`_removed_from_cart`⁩.

أحداث المنح: `aiowc_rp_order_points_awarded`، و⁦`_order_points_reversed`⁩، و⁦`_signup_bonus_awarded`⁩، و⁦`_review_bonus_awarded`⁩، و⁦`_referral_bonus_awarded`⁩.

أحداث المستويات: `aiowc_rp_tier_upgraded` و`aiowc_rp_tier_downgraded`.

وأيضًا `aiowc_rp_earning_rule_created`، و`aiowc_rp_settings_updated`، وأحداث اكتمال المهام الثلاثة أعلاه، و`aiowc_ea_fire_trigger` لأتمتة البريد الإلكتروني.

## حدود الاستحقاق {#entitlement-limits}

الاستحقاق `rewards_points` منحة تشغيل أو إيقاف، بلا سقف لعدد القواعد أو المستويات أو العملاء أو صفوف السجل. أما قيم النقاط وحدودها فهي إعدادات للمتجر.

## فحص الحالة {#health-check}

تُبلغ الوحدة بتحذير إذا كانت جداولها مفقودة أو كان WooCommerce غير نشط، وتُبلغ في غير ذلك بأنها تعمل بشكل طبيعي. ويقدّم المسار ⁦`/rewards/diagnostics`⁩ تفاصيل أكثر مما يقدّمه فحص الحالة وحده.

## ثغرات معروفة {#known-gaps}

- **رصيد كل عميل مجموعٌ مخزَّن مؤقتًا تجري مطابقته أسبوعيًا.** وبين مطابقة وأخرى، هو ما تراه السلة ويراه العميل. ويمكن للمسؤول إعادة حساب رصيد عميل واحد، أو أرصدة الجميع، في أي وقت.
- **يُطلق حدث لمكافأة الإحالة، لكن الوحدة ليس لها آلية إحالة خاصة بها**: فالحدث `aiowc_rp_referral_bonus_awarded` موجود ليستدعيه طرف آخر، فتعتمد نقاط الإحالة على وحدة أخرى أو على شيفرة مخصصة توفّر الإحالة.
- يُحفظ تعيين المستوى في صف الرصيد، فيُحدَّث بوتيرة الرصيد نفسها لا لحظة تجاوز الحد.
- النقاط خصم في السلة؛ ولا توجد طريقة لإنفاقها على منتج بعينه أو لتحويلها إلى رصيد في المتجر.
