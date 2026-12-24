---
id: subscriptions
title: "الاشتراكات: فوترة متكررة في WooCommerce"
sidebar_label: "الاشتراكات"
description: "فوترة متكررة مع فترات تجريبية، ورسوم تسجيل، وتجديدات مجدولة، وجدول لإعادة المحاولة تُسجَّل نتائجه، وآلة حالات محروسة، وإدارة ذاتية للعميل."
keywords:
  - woocommerce subscriptions
  - recurring payments
  - subscription renewals
  - payment retries
format: md
---
## نظرة عامة {#overview}

تضيف وحدة الاشتراكات نوع منتج للاشتراك، والآلية التي تُبقي الدفعة المتكررة مستمرة: فترة فوترة وفاصلًا لها، وفترة تجريبية مجانية اختيارية، ورسوم تسجيل اختيارية، وتاريخًا للدفعة التالية تعمل مهمة التجديد بناءً عليه.

ويُنشئ التجديد طلب WooCommerce جديدًا، ويأخذ الدفعة مقابل الرمز المميز المخزَّن لبوابة الدفع. وإذا أخفق، فلا يتوقف الاشتراك ببساطة؛ بل يُجري **جدول إعادة المحاولة** محاولات أخرى، تُسجَّل كلٌّ منها مع نتيجتها وردّ بوابة الدفع، فيكون للإخفاق تاريخ، لا نتيجة واحدة.

ويُكتب كل تغيير في الحالة في سجل خاص به، مع السبب ومن أجراه، وتمر انتقالات الحالة عبر حارس بدلًا من أن تُضبط بحرية.

ويدير العملاء اشتراكاتهم بأنفسهم من حساباتهم: الإلغاء، والإيقاف المؤقت، والاستئناف، وتحديث عنوان الفوترة أو الشحن في اشتراك سارٍ.

وهي للمتاجر التي تبيع أي شيء على أساس متكرر.

## الإتاحة {#availability}

| البند | القيمة |
| --- | --- |
| مفتاح الوحدة | `subscriptions` |
| المستوى | مميز |
| مفتاح الاستحقاق | `subscriptions` |
| علامة تبويب الإدارة | `subscriptions` |
| خيار التفعيل | `aiowc_module_enabled_subscriptions` (متوقف حتى يُشغَّل) |
| مساحة أسماء REST | `aiowc/v1` |
| نوع المنتج | اشتراك |

يُنشئ تفعيل الوحدة الجداول الأربعة أدناه، ويجدول مهامها.

لا تُجري ⁦`registerHooks()`⁩ أي فحص للترخيص بنفسها؛ إذ يطبّق سجل الوحدات بوابة الاستحقاق مركزيًا. وهي تسجّل نوع المنتج، والواجهة الأمامية، والمهام، ومشغّلات أتمتة البريد الإلكتروني.

## الإعدادات {#settings}

لا تعرّف هذه الوحدة الثابت `DEFAULTS`. وتُقرأ إعداداتها وتُكتب عبر `GET`/`PUT /subscriptions/settings`.

## الاشتراك {#the-subscription}

| الحقل | المعنى |
| --- | --- |
| `status` | موضعه في دورة حياته. وقيمته `pending` عند الإنشاء. |
| `parent_order_id` و`last_order_id` | الطلب الذي أنشأه، وأحدث تجديد. |
| `start_date` و`trial_end_date` و`next_payment_date` و`end_date` | الجدول الزمني. |
| `billing_period` و`billing_interval` | افتراضيًا `month` بفاصل `1`، فتُكتب «كل 3 أشهر» بالفترة والفاصل معًا. |
| `recurring_total` و`recurring_tax` و`recurring_shipping` | ما يتكرر، محفوظًا بمعزل عن رسوم التسجيل. |
| `signup_fee` | تُحصَّل مرة واحدة، في البداية. |
| `payment_method` و`payment_token` | بوابة الدفع و**رمزها المميز**، لا بيانات البطاقة. |
| `billing_address` و`shipping_address` | محفوظان في الاشتراك، فيسري التغيير على التجديدات المقبلة دون المساس بالطلبات السابقة. |
| `requires_manual_renewal` | يُضبط حين لا تستطيع بوابة الدفع التحصيل تلقائيًا. |
| `retry_count` | عدد محاولات استرداد الدفعة التي جرت. |

وحفظ `payment_token` بدلًا من بيانات البطاقة هو الشكل الصحيح: فالرمز المميز هو ما أصدرته بوابة الدفع، ولا تحتفظ الإضافة بوسيلة الدفع نفسها أبدًا.

## التجديدات وإعادة المحاولة {#renewals-and-retries}

تُنشئ مهمة التجديد طلب تجديد وتحصّل قيمته. وعند الإخفاق يتولى جدول إعادة المحاولة الأمر: فتسجّل كل محاولة رقمها، ووقت جدولتها ووقت تنفيذها، والنتيجة، وردّ بوابة الدفع.

و`requires_manual_renewal` هو المخرج الصريح: فبوابة الدفع التي لا تدعم التحصيل بالرمز المميز لا يمكن الفوترة عبرها تلقائيًا، والاشتراك يصرّح بذلك بدلًا من أن يخفق بصمت في كل فترة.

ويمكن أيضًا فرض التجديد من لوحة الإدارة بالمسار `POST /subscriptions/{id}/force-renewal`، وهو ما يستخدمه المسؤول لاستعادة اشتراك يدويًا.

## التعامل مع الحالة {#status-handling}

يحرس الفلتر `aiowc_subscription_can_transition` الانتقالات، فيستطيع المتجر رفض انتقال لا تسمح به قواعده. ويكتب كل تغيير صفًا في سجل الحالة، فيه الحالة القديمة والجديدة، والسبب، ومن أجراه.

ويمكن تصفية بوابات الدفع لكل اشتراك عبر `aiowc_subscription_filter_payment_gateways`، وتطبّق الوحدة أيضًا فلترًا على `woocommerce_available_payment_gateways`، فلا تُعرض بوابة لا تدعم الدفعات المتكررة عند شراء اشتراك.

## التقارير {#reporting}

يحسب `GET /subscriptions/overview` **الإيراد الشهري المتكرر** (MRR) و**معدل التسرب** من مجمل الاشتراكات، أي الإلغاءات مقيسةً إلى مجموع الإلغاءات والاشتراكات النشطة، إلى جانب الأعداد حسب الحالة. وهذا تقرير حقيقي مستمد من البيانات، لا مجرد عدّ للصفوف.

## شاشة الإدارة {#admin-screen}

تسرد علامة التبويب **الاشتراكات** الاشتراكاتِ، وتعرض النظرة العامة مع MRR ومعدل التسرب؛ وتلغي الاشتراك الواحد، أو توقفه مؤقتًا، أو تستأنفه، أو تعيد جدولته، أو تفرض تجديده؛ وتقرأ طلباته، وسجل حالاته، وسجل إعادة المحاولة؛ وتعدّل الإعدادات. ويُبلغ مسار **التشخيص** عن حالة إعداد الوحدة نفسها.

## نقاط نهاية REST API {#rest-api-endpoints}

كل المسارات على `aiowc/v1`، وتجيب بالغلاف ⁦`{ success, data, message }`⁩.

### مسارات المسؤول — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/subscriptions`⁩ | كل الاشتراكات. | – |
| GET | ⁦`/subscriptions/{id}`⁩ | اشتراك واحد. | `id` |
| POST | ⁦`/subscriptions/{id}/cancel`⁩ | إلغاؤه. | `id` |
| POST | ⁦`/subscriptions/{id}/pause`⁩ | إيقافه مؤقتًا. | `id` |
| POST | ⁦`/subscriptions/{id}/resume`⁩ | استئنافه. | `id` |
| POST | ⁦`/subscriptions/{id}/reschedule`⁩ | نقل موعد الدفعة التالية. | `id` و`next_payment_date` |
| POST | ⁦`/subscriptions/{id}/force-renewal`⁩ | تجديده الآن. | `id` |
| GET | ⁦`/subscriptions/{id}/orders`⁩ | طلباته. | `id` |
| GET | ⁦`/subscriptions/{id}/status-history`⁩ | سجل حالاته. | `id` |
| GET | ⁦`/subscriptions/{id}/retry-history`⁩ | محاولات الدفع الخاصة به. | `id` |
| POST | ⁦`/subscriptions/cleanup`⁩ | تشغيل التنظيف الآن. | – |
| GET | ⁦`/subscriptions/overview`⁩ | MRR ومعدل التسرب وأعداد الحالات. | – |
| GET | ⁦`/subscriptions/diagnostics`⁩ | تفاصيل حالة الوحدة نفسها. | – |
| GET / PATCH / PUT / POST | ⁦`/subscriptions/settings`⁩ | قراءة الإعدادات وكتابتها. | – |

### مسارات العميل — فحص صلاحية العميل {#customer-routes--customer-permission-check}

| الطريقة | المسار | الغرض |
| --- | --- | --- |
| GET | ⁦`/subscriptions/me`⁩ | اشتراكات المستدعي. |
| GET | ⁦`/subscriptions/me/{id}`⁩ | أحد اشتراكاته. |
| POST | ⁦`/subscriptions/me/{id}/cancel`⁩ | إلغاء اشتراكه. |
| POST | ⁦`/subscriptions/me/{id}/pause`⁩ | إيقاف اشتراكه مؤقتًا. |
| POST | ⁦`/subscriptions/me/{id}/resume`⁩ | استئناف اشتراكه. |
| PATCH / PUT / POST | ⁦`/subscriptions/me/{id}/billing-address`⁩ | تحديث عنوان الفوترة. |
| PATCH / PUT / POST | ⁦`/subscriptions/me/{id}/shipping-address`⁩ | تحديث عنوان الشحن. |

ومسارات العميل فرع منفصل، ⁦`/me/`⁩، خلف فحص لصلاحية العميل، وليست مسارات المسؤول نفسها بصلاحية أخف. وهذا الفصل هو ما يمنع عميلًا من قراءة اشتراك عميل آخر بتخمين معرّفه.

## التكامل مع WooCommerce {#woocommerce-integration}

| المجال | الخطافات |
| --- | --- |
| نوع المنتج | `product_type_selector`، و`woocommerce_product_class`، و`woocommerce_product_data_tabs` / ⁦`_panels`⁩، و`woocommerce_product_options_general_product_data`، و`woocommerce_process_product_meta_subscription` |
| صفحة المنتج | `woocommerce_subscription_add_to_cart` |
| السلة | `woocommerce_add_cart_item_data`، و⁦`_get_cart_item_from_session`⁩، و⁦`_add_to_cart_validation`⁩، و⁦`_get_item_data`⁩، و⁦`_cart_item_price`⁩، و⁦`_cart_item_subtotal`⁩، و⁦`_cart_calculate_fees`⁩، و⁦`_cart_totals_after_order_total`⁩ |
| إتمام الطلب | `woocommerce_checkout_process`، و⁦`_checkout_create_order_line_item`⁩، و⁦`_checkout_order_created`⁩، و`woocommerce_checkout_registration_required`، و`woocommerce_review_order_before_submit`، و⁦`_review_order_after_order_total`⁩ |
| البوابات | `woocommerce_available_payment_gateways`، و`woocommerce_before_pay_action` |
| الدفع | `woocommerce_payment_complete`، و`woocommerce_order_status_pending_to_processing` |
| حالة الطلب | `woocommerce_order_status_processing`، و⁦`_completed`⁩، و⁦`_cancelled`⁩، و⁦`_failed`⁩ |
| الحساب | `woocommerce_account_menu_items`، ونقطة النهاية الخاصة بالوحدة في الحساب |

ويستحق `woocommerce_checkout_registration_required` الانتباه: فالاشتراك يحتاج إلى حساب لإدارته لاحقًا، لذلك تفرض الوحدة التسجيل على أي سلة تحتوي على اشتراك.

ولا تسجّل الوحدة **أي رمز قصير**.

## مخطط قاعدة البيانات {#database-schema}

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_subscriptions`⁩ | الاشتراك، كما وُصف أعلاه. |
| ⁦`{prefix}aiowc_subscription_items`⁩ | ما يُشترك فيه: المنتج، والمتغير، والاسم، والكمية، والمبالغ المتكررة. |
| ⁦`{prefix}aiowc_subscription_status_log`⁩ | كل تغيير في الحالة: الحالة القديمة والجديدة، والسبب، ومن أجراه. |
| ⁦`{prefix}aiowc_subscription_retry_log`⁩ | كل محاولة استرداد: رقم المحاولة، ووقت جدولتها ووقت تنفيذها، والنتيجة، وردّ بوابة الدفع. |

ويحمل كل عنصر `name` الخاص به ومبالغه المتكررة، فيظل الاشتراك يصف ما اشتُري بالسعر المتفق عليه، حتى بعد تغيير اسم المنتج أو سعره.

## المهام في الخلفية {#background-jobs}

| الخطاف | العمل |
| --- | --- |
| `aiowc_subscription_renewal` | تُنشئ طلبات التجديد المستحقة وتحصّل قيمتها. |
| `aiowc_subscription_retry` | تعيد محاولة التجديد الذي أخفق وفق جدول إعادة المحاولة. |
| `aiowc_subscription_renewal_reminder` | تنبّه العميل إلى تجديد قادم. |
| `aiowc_subscription_cleanup` | تحذف الصفوف القديمة. |

## خطافات الإجراءات لمطوري التكاملات {#action-hooks-for-integrators}

دورة الحياة: `aiowc_subscription_created`، و⁦`_activated`⁩، و⁦`_cancelled`⁩، و⁦`_pending_cancel`⁩، و⁦`_paused`⁩، و⁦`_resumed`⁩، و⁦`_reactivated`⁩، و⁦`_on_hold`⁩، و⁦`_expired`⁩، و⁦`_rescheduled`⁩، و⁦`_status_changed`⁩.

المدفوعات: `aiowc_subscription_payment_failed`، و⁦`_renewal_order_created`⁩، و⁦`_renewal_payment_complete`⁩، و⁦`_payment_method_updated`⁩، و⁦`_manual_renewal_required`⁩، و`aiowc_process_subscription_payment`.

الفلاتر: `aiowc_subscription_can_transition`، و⁦`_filter_payment_gateways`⁩، و⁦`_allow_cart_mixing`⁩، و⁦`_price_html`⁩، و⁦`_add_to_cart_text`⁩، و⁦`_single_add_to_cart_text`⁩، و⁦`_add_to_cart_url`⁩، و⁦`_customer_action`⁩.

ويقرر `aiowc_subscription_allow_cart_mixing` هل يجوز أن يجتمع اشتراك ومنتج يُشترى مرة واحدة في سلة واحدة، وهذه سياسة يحددها المتجر لا قيد تقني؛ ولذلك جُعل فلترًا.

## حدود الاستحقاق {#entitlement-limits}

الاستحقاق `subscriptions` منحة تشغيل أو إيقاف، بلا سقف لعدد الاشتراكات أو العناصر أو التجديدات.

## فحص الحالة {#health-check}

تُبلغ الوحدة بتحذير إذا كانت جداولها مفقودة أو كان WooCommerce غير نشط، وتُبلغ في غير ذلك بأنها تعمل بشكل طبيعي. ويقدّم مسار التشخيص تفاصيل أكثر.

## ثغرات معروفة {#known-gaps}

- **لا يوجد نوع منتج لاشتراك متغير.** فالاشتراك نوع منتج واحد؛ والباقة التي لها عدة خيارات للفوترة تُمثَّل بمنتجات منفصلة، لا بمتغيرات لمنتج واحد.
- **لا يستطيع العميل تغيير طريقة الدفع عبر مسارات الوحدة نفسها.** فبإمكانه الإلغاء، والإيقاف المؤقت، والاستئناف، وتحديث العناوين؛ أما تحديث الرمز المميز المخزَّن للدفع فيعتمد على مسارات بوابة الدفع نفسها، و`aiowc_subscription_payment_method_updated` موجود ليُطلقه طرف آخر.
- يعتمد التجديد التلقائي على دعم بوابة الدفع للتحصيل بالرمز المميز. وحيث لا تدعمه، يُضبط `requires_manual_renewal`، ويتعين على العميل دفع كل تجديد يدويًا. وهذا بديل صريح، لكن ينبغي فهمه قبل اختيار بوابة الدفع.
- ليس للوحدة ثابت للإعدادات، فلا تُذكر القيم الافتراضية في مكان واحد من الشيفرة.
- يُحسب MRR ومعدل التسرب على مجمل الاشتراكات، لا لفترة مختارة، فيجيبان عن سؤال «أين تقف الاشتراكات الآن؟» لا عن سؤال «كيف جاء الشهر الماضي مقارنةً بما قبله؟»
