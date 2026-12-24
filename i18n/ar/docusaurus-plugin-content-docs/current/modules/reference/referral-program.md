---
id: referral-program
title: "برنامج الإحالة"
description: "منح كل عميل رمز إحالة، ونسب التسجيلات والطلبات التي يجلبها إليه، وتسجيل المكافأة التي يكسبها عن كل منها، وترتيب العملاء في لوحة صدارة."
keywords:
  - woocommerce referral program
  - referral codes
  - customer rewards
  - referral leaderboard
format: md
---
## الهدف {#goal}

منح كل عميل رمز إحالة، ونسب التسجيلات والطلبات إلى العميل الذي أحال أصحابها، وتسجيل مكافأة لصاحب الإحالة. وهي للمتاجر
التي تريد أن يجلب العملاءُ عملاءَ جددًا، مع لوحة للمتصدرين ومستويات اختيارية.

للدفع لشركاء يروّجون للمتجر، بدلًا من مكافأة عملاء يجلبون أصدقاءهم، تُستخدم وحدة [التسويق بالعمولة](/modules/reference/affiliates-advanced). فهي تحتفظ برصيد عمولات وطلبات سحب لكل شريك.

## المستوى والاستحقاق {#tier-and-entitlement}

| البند | القيمة |
| --- | --- |
| المستوى | مميز |
| مفتاح الاستحقاق | `referral-program` |
| علامة تبويب الإدارة | `referrals` |
| مفتاح الوحدة | `referral-program` |
| بادئة الإعدادات | ⁦`aiowc_ref_`⁩ |

لا تُسجَّل الخطافات إلا حين تكون قيمة `aiowc_module_enabled_referral-program` هي true، ويسمح الترخيص
بالاستحقاق `referral-program`.

## كيف تُنسب الإحالة {#how-attribution-works}

1. يصل الزائر ومعه ⁦`?ref=CODE`⁩. وعند `init` بالأولوية 5 تُسجَّل النقرة، ويُكتب الرمز في ملف تعريف الارتباط
   `aiowc_ref` لمدة `cookie_duration` يومًا.
2. وعند `user_register` يُسجَّل التسجيل على الرمز المحفوظ في ملف تعريف الارتباط. وتُرفض إحالة النفس ما لم يكن
   `allow_self_referral` مشغّلًا.
3. وعند `woocommerce_checkout_order_processed` يُطابَق الرمز مع صاحب الإحالة، ويُنشأ صف إحالة للطلب. ولا تتكرر
   إحالة معلّقة موجودة للطلب نفسه ولصاحب الإحالة نفسه.
4. وعند `woocommerce_order_status_completed` تصبح الإحالة مستحقة لمكافأة.
5. ثم تُصدر مهمة المكافآت اليومية مكافآت الإحالات المستحقة، وفق `min_order_total` و`require_approval`.

## المكافآت: كيف تصل إلى صاحبها {#rewards--how-a-payout-is-delivered}

يكتب `Service/RewardService.php` صف مكافأة، ويحاول تسليمها، ولا ينقل المكافأة إلى `issued` والإحالة إلى `paid`
**إلا حين يؤكد مستمعٌ أن المكافأة وصلت فعلًا**. فكل نوع مكافأة يطلق إجراءً للمستمعين من أطراف خارجية، ثم
يقرأ فلترًا يُبلغ هل نجح التسليم:

| `reward_type` | الإجراء الذي يُطلق | فلتر التسليم | من يجيب عنه |
| --- | --- | --- | --- |
| `store_credit` | `aiowc_award_store_credit` | `aiowc_referral_store_credit_delivered` | وحدة **المحفظة**، حين تكون مفعّلة |
| `coupon` | `aiowc_create_coupon_for_user` | `aiowc_referral_coupon_delivered` | وحدة برنامج الإحالة نفسها |
| `cash` | لا يُطلق أي إجراء | — | لا شيء، والتفصيل أدناه |

تُضاف مكافأة `store_credit` إلى محفظة العميل، فهي تحتاج إلى تفعيل وحدة المحفظة. وإن كانت المحفظة متوقفة فلا
شيء يجيب عن الفلتر، ولا يُؤكَّد التسليم، وتبقى المكافأة `pending` بدلًا من أن تُوسَم بأنها مدفوعة. ويمكن للموقع
أن يوفّر مستمعًا خاصًا به لأيٍّ من الفلترين.

وغياب `cash` مقصود: فلا يوجد صرف آلي للمبالغ، لذا تبقى المكافأة `pending` وتبقى الإحالة حيث كانت إلى أن يسجّل
شخصٌ الدفعة بنفسه.

ولا تفعل ⁦`redeemReward()`⁩ سوى نقل صف المكافأة من `issued` إلى `redeemed`.

## الإعدادات {#settings}

تُقرأ عبر `ModuleSettings` بالبادئة ⁦`aiowc_ref_`⁩؛ والقيم الافتراضية هي
`ReferralProgramModule::DEFAULTS`. وتُستخدم الإعدادات العشرة كلها.

| الإعداد | القيمة الافتراضية | المعنى |
| --- | --- | --- |
| `enable_referrals` | `true` | المفتاح الرئيسي |
| `commission_type` | `percentage` | طريقة قراءة `commission_rate` |
| `commission_rate` | `10.0` | حجم المكافأة، نسبةً مئوية أو مبلغًا ثابتًا |
| `reward_type` | `store_credit` | واحدة من `store_credit` أو `coupon` أو `cash` |
| `min_order_total` | `0.0` | قيمة الطلب التي يجب أن تبلغها الإحالة لتستحق مكافأة |
| `cookie_duration` | `30` | عدد الأيام التي يبقى فيها ملف تعريف الارتباط `aiowc_ref` |
| `require_approval` | `false` | هل يجب اعتماد الإحالة قبل إصدار المكافأة |
| `allow_self_referral` | `false` | هل يجوز للمستخدم استخدام رمزه الخاص |
| `enable_tiers` | `true` | هل يُطبَّق نظام المستويات |
| `show_leaderboard` | `true` | هل تُعرض لوحة المتصدرين العامة |

## شاشة الإدارة {#admin-screen}

علامة تبويب الإدارة `referrals`. وتسرد الإحالات حسب الحالة، وتعرض إحصاءات البرنامج، وتضم نموذج الإعدادات.

## مخطط قاعدة البيانات {#database-schema}

يُنشئ `Schema/ReferralsSchema.php` الجداول بإصدار المخطط `1.0.0`.

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_referral_codes`⁩ | رمز واحد لكل مستخدم مشارك |
| ⁦`{prefix}aiowc_referrals`⁩ | التسجيلات والطلبات المنسوبة، مع حالتها |
| ⁦`{prefix}aiowc_referral_rewards`⁩ | صفوف المكافآت، وقيمة `reward_type` الافتراضية فيها `store_credit`، وحالتها `issued` أو `redeemed` |
| ⁦`{prefix}aiowc_referral_tiers`⁩ | تعريفات المستويات؛ ويُحفظ المستوى الحالي للمستخدم في بيانات المستخدم الوصفية ⁦`_aiowc_referral_tier_id`⁩ |

## نقاط نهاية REST {#rest-endpoints}

مساحة الأسماء `aiowc/v1`. وكل الردود تستخدم الغلاف المشترك.

### المشارك {#participant}

| الطريقة | المسار | الغرض | الوسائط المطلوبة | الصلاحية |
| --- | --- | --- | --- | --- |
| GET | ⁦`/referrals/my-code`⁩ | رمز الإحالة الخاص بالمستخدم المسجّل الدخول | — | مسجّل الدخول |
| GET | ⁦`/referrals/stats`⁩ | أرقام المستخدم المسجّل الدخول نفسه | — | مسجّل الدخول |
| GET | ⁦`/referrals/rewards`⁩ | مكافآت المستخدم المسجّل الدخول | — | مسجّل الدخول |
| POST | ⁦`/referrals/redeem`⁩ | استرداد مكافأة واحدة | `reward_id` | مسجّل الدخول |

### العموم {#public}

| الطريقة | المسار | الغرض | الوسائط المطلوبة | الصلاحية |
| --- | --- | --- | --- | --- |
| GET | ⁦`/referrals/leaderboard`⁩ | أصحاب الإحالات الأعلى ترتيبًا، حتى `limit` | — | قراءة مفتوحة، بحد لعدد الطلبات |
| POST | ⁦`/referrals/track-click`⁩ | تسجيل نقرة على رمز | `code` | فحص الكتابة العامة |

### المتجر {#shop}

الصلاحية: الإدارة.

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/referrals/admin/referrals`⁩ | سرد الإحالات، مع التصفية بـ `status`، والتقسيم على صفحات | — |
| GET | ⁦`/referrals/admin/stats`⁩ | إحصاءات البرنامج | — |
| GET | ⁦`/referrals/settings`⁩ | قراءة الإعدادات | — |
| PUT / PATCH / POST | ⁦`/referrals/settings`⁩ | تحديث الإعدادات | — |

## التكامل مع WooCommerce وWordPress {#woocommerce-and-wordpress-integration}

| الخطاف | الأولوية | الأثر |
| --- | --- | --- |
| `init` | 5 | يقرأ ⁦`?ref=`⁩ من عنوان URL، ويسجّل النقرة، ويضبط ملف تعريف الارتباط `aiowc_ref` |
| `user_register` | 10 | ينسب التسجيل إلى الرمز المحفوظ في ملف تعريف الارتباط |
| `woocommerce_checkout_order_processed` | 10 | يُنشئ صف الإحالة للطلب |
| `woocommerce_order_status_completed` | 10 | يجعل الإحالة مستحقة لمكافأة |

### الرمز القصير {#shortcode}

| الرمز القصير | الغرض |
| --- | --- |
| ⁦`[aiowc_referral_dashboard]`⁩ | رمز المشارك نفسه وإحصاءاته ومكافآته |

ولا تسجّل الوحدة أي مكوّن.

### الإجراءات التي تطلقها الوحدة {#emitted-actions}

| الإجراء | متى يُطلق |
| --- | --- |
| `aiowc_award_store_credit` | حين تصدر مكافأة `store_credit`؛ وتتولاه وحدة المحفظة حين تكون مفعّلة |
| `aiowc_create_coupon_for_user` | حين تصدر مكافأة `coupon`؛ وتتولاه وحدة برنامج الإحالة نفسها |
| `aiowc_track_event` مع `referral_reward_issued` | حين يُكتب صف مكافأة |
| `aiowc_track_event` مع `referral_reward_redeemed` | حين تُسترد مكافأة |

## المهام في الخلفية {#background-jobs}

تعمل المهام الثلاث كلها يوميًا على مجدول cron في WordPress.

| الخطاف | الغرض |
| --- | --- |
| `aiowc_referral_process_rewards` | تُصدر مكافآت الإحالات المستحقة |
| `aiowc_referral_tier_updates` | تعيد حساب مستوى كل مشارك، وتكتب ⁦`_aiowc_referral_tier_id`⁩ |
| `aiowc_referral_cleanup` | تحذف بيانات الإحالة التي تجاوزت مدة الاحتفاظ |

## حدود الاستحقاق {#entitlement-limits}

يحكم الاستحقاق `referral-program` الوحدة كلها. أما `min_order_total` و`commission_rate` فهما من إعدادات
البرنامج، لا من حدود الترخيص، ولا يوجد أي سقف مُنفَّذ لعدد الرموز أو الإحالات أو المكافآت.

## وثائق ذات صلة {#related-documentation}

- [بنية الوحدات](/reference/architecture)
