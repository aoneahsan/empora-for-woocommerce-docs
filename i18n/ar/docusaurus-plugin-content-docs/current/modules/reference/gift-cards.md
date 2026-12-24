---
id: gift-cards
title: "بطاقات الهدايا ورصيد المتجر"
description: "نوع منتج لبطاقات الهدايا مع دفتر للأرصدة، وصرف جزئي، وتعدد العملات، وتسليم مجدول، وقسائم PDF، ورصيد متجر يُصدره المسؤول."
keywords:
  - woocommerce gift cards
  - gift card balance
  - store credit
  - gift voucher pdf
format: md
---
## نظرة عامة {#overview}

تضيف وحدة بطاقات الهدايا ورصيد المتجر **نوع منتج لبطاقة الهدية** إلى WooCommerce. وشراء بطاقة يُصدر بطاقة برمز ورصيد ومستلم ورسالة شخصية اختيارية، وتُسلَّم بالبريد الإلكتروني، فورًا أو في تاريخ يختاره المشتري.

والبطاقة دفتر حسابات حقيقي، لا قسيمة: فكل عملية صرف تكتب معاملة تسجّل المبلغ، والرصيد قبلها وبعدها، والطلب الذي تخصه. والصرف الجزئي يُبقي الباقي على البطاقة، وتحمل البطاقة عملتها الخاصة مع سعر صرف مثبَّت عند الإصدار، فتحتفظ البطاقة المشتراة بعملة ما بقيمتها حين تُصرف بعملة أخرى.

ويمكن للجدول نفسه أن يحفظ أيضًا **رصيد المتجر**: بطاقة من النوع `store_credit` يُصدرها المسؤول بدلًا من أن تُشترى. ووحدة [رصيد المتجر](/modules/reference/store-credit) هي المالكة لرصيد المتجر، فلا يسري هذا إلا ما دام دفترها غير جاهز؛ والتفاصيل في قسم «رصيد المتجر والدفتر» أدناه.

وهي للمتاجر التي تبيع بطاقات الهدايا، وتُصدر رصيدًا على حساب العميل.

هذه هي الوحدة الأكبر بين وحدتي بطاقات الهدايا؛ و[بطاقات الهدايا والقسائم](/modules/reference/gift-cards-advanced) هي الأصغر، ومبنية حول تصاميم العلامة التجارية.

## رصيد المتجر والدفتر {#store-credit-and-the-ledger}

متى أصبح دفتر وحدة رصيد المتجر جاهزًا (أي حين تكون تلك الوحدة مشغّلة بإصدارها الحالي)، يمرّ رصيد المتجر في هذه الوحدة عبر `StoreCreditLedger`، بمفاتيح منع التكرار التي تبدأ بالبادئة ⁦`gift_cards:`⁩:

- **رصيد المتجر الجديد**، سواء جاء عبر المسار ⁦`/store-credit/issue`⁩ أو من استرداد مالي يُؤخذ رصيدًا للمتجر، يُسجَّل قيدًا دائنًا في الدفتر، لا بطاقة جديدة.
- **بطاقة `store_credit` الموجودة** تنتقل إلى الدفتر عند أول قراءة لرصيد صاحبها، أو عند أول تجربة لرمزها في صفحة إتمام الطلب، أو ضمن دفعة محدودة عند تحميل صفحات الإدارة (الخيار `aiowc_gc_ledger_migration_version`). فيحصل الدفتر على قيد دائن بمفتاح، وتسجّل البطاقة قيدًا مدينًا من النوع `adjustment`، فيُظهر تاريخها هي أين ذهب المال. وتبقى البطاقة ورمزها ومعاملاتها.
- البطاقة التي بعملة غير عملة المتجر **لا** تُنقل؛ بل تبقى بطاقة قابلة للصرف.

وإن لم تُشغَّل وحدة رصيد المتجر قط، تواصل هذه الوحدة إصدار بطاقات رصيد المتجر وصرفها كما من قبل، ولا تُدمج أرصدتها مع أرصدة أي وحدة أخرى، ويذكر ذلك إشعار إداري في شاشة Empora وفي لوحة التحكم.

## الإتاحة {#availability}

| البند | القيمة |
| --- | --- |
| مفتاح الوحدة | `gift_cards` |
| المستوى | مميز |
| مفتاح الاستحقاق | 🔴 **`vouchers`**، لا `gift_cards` |
| علامة تبويب الإدارة | `gift-cards` |
| خيار التفعيل | `aiowc_module_enabled_gift_cards` (متوقف حتى يُشغَّل) |
| مساحة أسماء REST | `aiowc/v1` |
| نوع المنتج | `gift_card` |

**مفتاح الاستحقاق هو `vouchers`، لا مفتاح الوحدة.** فالترخيص الذي يمنح `vouchers` يفتح هذه الوحدة؛ أما الترخيص الذي يذكر `gift_cards` فلا. ومن المفيد معرفة ذلك عند قراءة حمولة ترخيص، أو عند تتبّع سبب تعذّر تفعيل الوحدة.

لا تُجري ⁦`registerHooks()`⁩ أي فحص للترخيص بنفسها؛ فسجل الوحدات يطبّق شرط الاستحقاق مركزيًا قبل استدعائها.

## الإعدادات {#settings}

القيم الافتراضية معرّفة في الصنف `SettingsShape` في الوحدة، ومنها أن الرموز تبدأ بـ`GC` وطولها 16 حرفًا، وأن البطاقة تنتهي بعد 365 يومًا. وتقرؤها شاشة الإدارة وتكتبها عبر ⁦`GET`⁩/⁦`PUT /gift-cards/settings`⁩، ويُرفض أي مفتاح لا تعرفه الوحدة.

## البطاقة {#the-card}

| الحقل | المعنى |
| --- | --- |
| `code` | رمز الصرف، وتولّده الوحدة. |
| `type` | `purchased` افتراضيًا، أو `store_credit` للبطاقة التي أصدرها المسؤول. |
| `status` | `active` وبقية حالات دورة الحياة. |
| `initial_balance` و`current_balance` | قيمتها الأصلية وما تبقّى منها، بأربع منازل عشرية. |
| `currency_code` و`locked_exchange_rate` | عملة البطاقة نفسها، والسعر المثبَّت عند الإصدار. |
| ⁦`purchaser_*`⁩ و⁦`recipient_*`⁩ | من اشتراها ولمن هي، بمعرّف المستخدم والبريد الإلكتروني. |
| `personal_message` و`sender_name` | ما كتبه المشتري. |
| `delivery_date` و`delivered_at` | متى يجب إرسالها، ومتى أُرسلت. |
| `expires_at` و`reminder_sent_at` | متى تنتهي صلاحيتها، وهل نُبّه العميل. |
| `is_transferable` | هل يجوز للمستلم نقلها إلى غيره. مشغّل افتراضيًا، **عدا** رصيد المتجر، فهو غير قابل للنقل أبدًا. |
| `is_physical` | هل البطاقة سلعة مادية، لا رسالة بريد إلكتروني. |
| `template_id` | تصميم القسيمة المستخدم في ملف PDF الخاص بها. |

## الصرف {#redeeming}

يطبّق العميل الرمز في السلة أو في صفحة إتمام الطلب. والصرف الجزئي مدعوم: فصرف مبلغ أقل من الرصيد يُبقي الباقي، وكل حركة تكتب صف معاملة يحمل الرصيد قبلها وبعدها، فيعيد الدفتر بناء نفسه.

وتُعالَج عمليات الاسترداد المالي أيضًا: فالوحدة تتصل بـ `woocommerce_order_refunded` و`woocommerce_create_refund`، فيمكن للطلب المسترد أن يعيد القيمة إلى البطاقة بدلًا من أن تضيع.

## القسائم وملفات PDF ورموز QR {#vouchers-pdfs-and-qr-codes}

يمكن رسم البطاقة قسيمةً بصيغة PDF من تصميم محفوظ. ويستخدم إنشاء ملفات PDF مكتبة **Dompdf** التي تأتي مع الإضافة؛ وتُستخدم TCPDF بدلًا منها حين تكون موجودة في الموقع.

يُرسم رمز QR في القسيمة على خادم المتجر نفسه بمكتبة `chillerlan/php-qrcode` التي تأتي مع الإضافة. ولا تُستدعى أي خدمة خارجية، فلا يغادر رمز بطاقة الهدية الموقع أبدًا.

## تعدد العملات {#multi-currency}

تحمل الوحدة خدمة العملات الخاصة بها، وتقرأ إعداد العملات في المتجر عبر الفلترين `aiowc_get_enabled_currencies` و`aiowc_get_exchange_rate`، وهما الفلتران نفسهما اللذان توفّرهما وحدة [تعدد العملات](/modules/reference/multi-currency). وتسجّل البطاقة عملتها والسعر المثبَّت عند الإصدار، وتسجّل المعاملة المبلغ الأصلي وعملته إلى جانب المبلغ المحوَّل.

## شاشة الإدارة {#admin-screen}

تسرد علامة التبويب **بطاقات الهدايا** البطاقاتِ، وتُصدرها وتعدّلها وتحذفها، وتعدّل الرصيد، وتعيد إرسال البطاقة، وتفحص معاملات البطاقة. وتدير أيضًا **قوالب** القسائم مع معاينة، وتعرض إحصاءات لكل البطاقات، وتتيح نقطة نهاية **التشخيص** لفحص إعداد الوحدة نفسها في متجر بعينه.

## نقاط نهاية REST API {#rest-api-endpoints}

كل المسارات على `aiowc/v1`، وتجيب بالغلاف ⁦`{ success, data, message }`⁩.

### مسارات المسؤول — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| الطريقة | المسار | الغرض |
| --- | --- | --- |
| GET / POST | ⁦`/gift-cards`⁩ | سرد البطاقات؛ وإصدار بطاقة (`amount` و`recipient_email`). |
| GET | ⁦`/gift-cards/{id}`⁩ | بطاقة واحدة. |
| PATCH / PUT / POST | ⁦`/gift-cards/{id}`⁩ | تحديث بطاقة. |
| DELETE | ⁦`/gift-cards/{id}`⁩ | حذف بطاقة. |
| POST | ⁦`/gift-cards/{id}/adjust`⁩ | تغيير الرصيد (`amount`). |
| POST | ⁦`/gift-cards/{id}/resend`⁩ | إرسال البطاقة مرة أخرى. |
| GET | ⁦`/gift-cards/{id}/transactions`⁩ | دفتر تلك البطاقة. |
| GET | ⁦`/gift-cards/statistics`⁩ | الإجماليات لكل البطاقات. |
| GET | ⁦`/gift-cards/diagnostics`⁩ | تفاصيل حالة الوحدة نفسها. |
| POST | ⁦`/gift-cards/cleanup`⁩ | تشغيل التنظيف الآن. |
| GET / PATCH / PUT / POST | ⁦`/gift-cards/settings`⁩ | قراءة الإعدادات وكتابتها. |
| GET / POST | ⁦`/gift-cards/templates`⁩ | سرد تصاميم القسائم وإنشاؤها. |
| GET / PATCH / PUT / POST / DELETE | ⁦`/gift-cards/templates/{id}`⁩ | إدارة تصميم واحد. |
| GET | ⁦`/gift-cards/templates/{id}/preview`⁩ | رسم تصميم لمراجعته. |
| POST | ⁦`/gift-cards/templates/{id}/set-default`⁩ | جعل تصميم هو الافتراضي. |
| GET | ⁦`/store-credit/customer/{user_id}`⁩ | رصيد المتجر لعميل. |
| GET | ⁦`/gift-cards/store-credit`⁩ | العملاء الذين لديهم رصيد متجر. |
| POST | ⁦`/store-credit/issue`⁩ | إصدار رصيد للمتجر (`user_id` و`amount`). |

### مسارات العملاء {#customer-routes}

| الطريقة | المسار | الغرض | الصلاحية |
| --- | --- | --- | --- |
| GET | ⁦`/public/gift-cards/check`⁩ | التحقق من رصيد رمز (`code`). | عام، بحد لعدد الطلبات |
| POST | ⁦`/public/gift-cards/apply`⁩ | تطبيق رمز على السلة (`code`). | nonce، بحد لعدد الطلبات |
| DELETE | ⁦`/public/gift-cards/remove`⁩ | إزالة رمز مطبَّق (`code`). | nonce، بحد لعدد الطلبات |
| GET | ⁦`/public/gift-cards/applied`⁩ | ما هو مطبَّق على هذه السلة. | عام، بحد لعدد الطلبات |
| GET | ⁦`/public/gift-cards/my-cards`⁩ | بطاقات العميل المسجّل الدخول. | مستخدم مسجّل الدخول |
| POST | ⁦`/public/gift-cards/transfer`⁩ | نقل بطاقة إلى شخص آخر. | مستخدم مسجّل الدخول |

ويتطلب النقل عميلًا مسجّل الدخول، وهذا ما يربط النقل بهوية يمكن مساءلتها.

## التكامل مع WooCommerce {#woocommerce-integration}

| المجال | الخطافات |
| --- | --- |
| نوع المنتج | `product_type_selector`، و`woocommerce_product_class`، و`woocommerce_product_data_tabs` / ⁦`_panels`⁩، و`woocommerce_product_options_general_product_data`، و`woocommerce_process_product_meta_gift_card` |
| السلة | `woocommerce_add_cart_item_data`، و⁦`_get_cart_item_from_session`⁩، و⁦`_get_item_data`⁩، و⁦`_add_to_cart_validation`⁩، و⁦`_after_cart_item_quantity_update`⁩، و⁦`_cart_item_removed`⁩، و⁦`_cart_emptied`⁩ |
| الإجماليات | `woocommerce_before_calculate_totals`، و⁦`_cart_calculate_fees`⁩، و⁦`_cart_totals_before_order_total`⁩، و⁦`_review_order_before_order_total`⁩ |
| القسائم | `woocommerce_applied_coupon`، و⁦`_removed_coupon`⁩، و⁦`_cart_coupon`⁩ |
| الطلب | `woocommerce_checkout_create_order_line_item`، و⁦`_order_status_processing`⁩، و⁦`_order_status_completed`⁩، لإصدار البطاقة متى دُفع ثمن الطلب |
| الاسترداد المالي | `woocommerce_create_refund`، و`woocommerce_order_refunded` |
| الحساب | `woocommerce_account_menu_items`، و`woocommerce_account_dashboard`، ونقطة النهاية الخاصة بالوحدة في الحساب |
| عرض الطلب | `woocommerce_order_details_after_order_table`، و`woocommerce_admin_order_totals_after_total` |
| AJAX | `wp_ajax_aiowc_apply_gift_card` / ⁦`_remove_gift_card`⁩، والزوج `nopriv` للعملاء غير المسجّلي الدخول |

وتسجّل الوحدة أيضًا **مشغّلات لأتمتة البريد الإلكتروني** عبر `aiowc_ea_register_triggers`، فيمكن لأحداث بطاقات الهدايا أن تحرّك سلاسل الرسائل في وحدة البريد الإلكتروني والأتمتة.

## مخطط قاعدة البيانات {#database-schema}

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_gift_cards`⁩ | البطاقات، بما فيها رصيد المتجر، مع الأرصدة، والعملة، والمستلم، والتسليم، وتاريخ الانتهاء. |
| ⁦`{prefix}aiowc_gift_card_transactions`⁩ | كل حركة: النوع، والمبلغ، والرصيد قبلها وبعدها، والعملة والمبلغ الأصلي، والطلب، والبطاقة المرتبطة في حالة النقل، وملاحظة. |
| ⁦`{prefix}aiowc_gift_card_templates`⁩ | تصاميم القسائم: الاسم، والمعرّف النصي، وهل هو التصميم الافتراضي، وإعداد التصميم بصيغة JSON، ورابط المعاينة. |

وهذه الأسماء خاصة بهذه الوحدة. أما وحدة [بطاقات الهدايا والقسائم](/modules/reference/gift-cards-advanced) المستقلة فتحفظ جداولها بالبادئة ⁦`gc_`⁩، فلا تشترك الاثنتان في صف أبدًا.

## المهام في الخلفية {#background-jobs}

| الخطاف | الفاصل الزمني | العمل |
| --- | --- | --- |
| `aiowc_gc_scheduled_delivery` | كل 15 دقيقة | ترسل البطاقات التي حلّ تاريخ تسليمها. |
| `aiowc_gc_expiration_check` | يوميًا، عند منتصف الليل | تُنهي صلاحية البطاقات التي تجاوزت تاريخها. |
| `aiowc_gc_expiration_reminder` | يوميًا، الساعة 9 صباحًا | تنبّه العملاء الذين أوشكت صلاحية بطاقاتهم على الانتهاء. |
| `aiowc_gc_log_cleanup` | أسبوعيًا | تشذّب صفوف السجل القديمة. |

وتعمل المهام الأربع على WP-Cron في أوقات مختارة عن قصد، لا في الوقت الذي صادف أن فُعّلت فيه الوحدة.

## خطافات الإجراءات لمطوري التكاملات {#action-hooks-for-integrators}

لهذه الوحدة أوسع واجهة لمطوري التكاملات في الإضافة. وأحداث دورة الحياة هي `aiowc_gift_card_created`، و⁦`_delivered`⁩، و⁦`_redeemed`⁩، و⁦`_expiring`⁩، و⁦`_expired`⁩، و⁦`_transferred`⁩، و⁦`_applied_to_cart`⁩، و⁦`_removed_from_cart`⁩، و⁦`_balance_adjusted`⁩، و⁦`_code_generated`⁩، و`aiowc_store_credit_issued`.

والفلاتر هي `aiowc_gift_card_validation`، و⁦`_pdf_template`⁩، و⁦`_email`⁩، و⁦`_delivery_email`⁩، و⁦`_reminder_email`⁩، و⁦`_redemption_base_url`⁩، إضافة إلى `aiowc_get_enabled_currencies` و`aiowc_get_exchange_rate` للعملات، و`aiowc_ea_fire_trigger` لأتمتة البريد الإلكتروني.

## حدود الاستحقاق {#entitlement-limits}

الاستحقاق `vouchers` منحة تشغيل أو إيقاف، بلا سقف لعدد البطاقات أو المعاملات أو القوالب. وحدود المبالغ إعدادات للمتجر.

## فحص الحالة {#health-check}

تُبلغ الوحدة بتحذير إذا كانت جداولها مفقودة أو كان WooCommerce غير نشط، وتُبلغ في غير ذلك بأنها تعمل بشكل طبيعي. ويقدّم المسار ⁦`/gift-cards/diagnostics`⁩ تفاصيل أكثر مما يقدّمه فحص الحالة وحده.

## ثغرات معروفة {#known-gaps}

- **مفتاح الاستحقاق `vouchers` بينما مفتاح الوحدة `gift_cards`**، وهذا فخ حقيقي عند قراءة ترخيص أو توصيل تكامل.
- إلى أن تُشغَّل وحدة رصيد المتجر، تبقى بطاقات رصيد المتجر هنا منفصلة عن أرصدة [القسائم الذكية المتقدمة](/modules/reference/smart-coupons-advanced)؛ والإشعار الإداري هو الإشارة الوحيدة إلى ذلك.
