---
id: returns-advanced
title: "المرتجعات والمبالغ المستردة (متقدم)"
description: "نموذج لطلب الإرجاع في «حسابي» للعملاء، وقائمة انتظار للمتجر: قبول الطلب أو رفضه، وتسجيل الشحنة، ومراسلة العميل، وردّ المبلغ."
keywords:
  - woocommerce returns
  - rma
  - refund workflow
  - return requests
format: md
---
## الهدف {#goal}

منح العملاء نموذجًا لطلب الإرجاع في «حسابي»، ومنح المتجر قائمة انتظار يعالجها: قبول الطلب أو رفضه، وتسجيل شحنة
الإرجاع، وتبادل الرسائل مع العميل، وإصدار الاسترداد عبر WooCommerce. ولكل طلب رقم، ويُتابَع عبر حالة خاصة به.

## المستوى والاستحقاق {#tier-and-entitlement}

| البند | القيمة |
| --- | --- |
| المستوى | مميز |
| مفتاح الاستحقاق | `returns-advanced` |
| علامة تبويب الإدارة | `rma` |
| مفتاح الوحدة | `returns-advanced` |
| بادئة الإعدادات | ⁦`aiowc_rma_`⁩ |

لا تُسجَّل الخطافات إلا حين تكون قيمة `aiowc_module_enabled_returns-advanced` هي true، ويسمح الترخيص
بالاستحقاق `returns-advanced`.

## دورة حياة الطلب {#the-request-lifecycle}

يقدّم العميل طلب إرجاع على أحد طلباته، ويختار السبب والعناصر المعنية. والحالات التي يستخدمها
`Service/RMAService.php` هي `pending` و`approved` و`rejected` و`shipped` و`received`، إضافةً إلى الحالة الختامية
بعد الاسترداد.

- يُرفض طلب الإرجاع إذا مضى على الطلب أكثر من `return_window_days`.
- حين يكون `require_approval` مشغّلًا، يبدأ الطلب بالحالة `pending`، ثم يقبله المتجر أو يرفضه. ويفتح القبول
  مهلة مدتها `ship_back_window_days` يعيد فيها العميل البضاعة.
- وتسجيل بيانات التتبع على الطلب ينقله إلى `shipped`، ثم إلى `received`.
- ويُنشأ الاسترداد بدالة WooCommerce نفسه ⁦`wc_create_refund()`⁩. فإن كان `auto_refund` مشغّلًا صدر تلقائيًا؛
  وإلا أطلقه المتجر بنفسه.
- ويُطبَّق `restocking_fee_default` عند إنشاء الطلب.

ويحصل كل طلب على رقم بالصيغة ⁦`RMA-<date>-<random>`⁩. ويغيّر الإعداد `rma_number_prefix` الجزء الأول منه.

## الملصقات والاستبدال {#what-is-not-wired}

يمكن للمتجر إجراء أمرين آخرين على الطلب:

| الخدمة | ما تفعله | المسار |
| --- | --- | --- |
| `Service/LabelService.php` | تكتب ملصق إرجاع بصيغة HTML قابلًا للطباعة في مجلد الملفات المرفوعة | ⁦`POST /rma/{id}/label`⁩ |
| `Service/ExchangeService.php` | تُنهي الإرجاع بالاستبدال بدلًا من استرداد المبلغ | ⁦`POST /rma/{id}/exchange`⁩ |

يحدد `allow_exchange` و`allow_store_credit` الحلول التي يمكن للعميل اختيارها. أما استرداد المبلغ فمتاح دائمًا.

## الإعدادات {#settings}

تُقرأ عبر `ModuleSettings` بالبادئة ⁦`aiowc_rma_`⁩؛ والقيم الافتراضية هي
`ReturnsAdvancedModule::DEFAULTS`.

| الإعداد | القيمة الافتراضية | المعنى | تقرؤه الشيفرة |
| --- | --- | --- | --- |
| `return_window_days` | `30` | عدد الأيام بعد الطلب التي يجوز فيها طلب الإرجاع | نعم |
| `ship_back_window_days` | `14` | عدد الأيام بعد القبول لإعادة البضاعة | نعم |
| `require_approval` | `true` | هل ينتظر الطلب قرار المتجر قبل المتابعة | نعم |
| `auto_refund` | `false` | هل يصدر الاسترداد دون خطوة يدوية | نعم |
| `refund_via_gateway` | `true` | إعادة المبلغ عبر بوابة الدفع أيضًا | نعم |
| `restocking_fee_default` | `0.0` | رسم يُطبَّق عند إنشاء الطلب | نعم |
| `allow_exchange` | `true` | يعرض الاستبدال حلًّا | نعم |
| `allow_store_credit` | `true` | يعرض رصيد المتجر حلًّا | نعم |
| `notify_admin_email` | فارغ | من يتلقى التذكير اليومي بالطلبات المنتظرة | نعم |
| `rma_number_prefix` | `RMA` | الجزء الأول من رقم الطلب | نعم |

## شاشات الإدارة {#admin-screens}

للوحدة شاشتان.

- **علامة تبويب الإدارة `rma` في الإضافة**. وتسرد الطلبات حسب الحالة، وتفتح الطلب لقراءة سلسلة رسائله والرد
  عليها، وتقبله أو ترفضه، وتسجّل التتبع، وتُصدر الاسترداد، وتدير أسباب الإرجاع، وتضم نموذج الإعدادات.
- **صفحة مستقلة في قائمة إدارة WordPress**، يسجّلها `Frontend/AdminHandler.php` على `admin_menu`، ولها نموذج خاص
  يُرسل إلى `admin_post_aiowc_rma_action`.

## مخطط قاعدة البيانات {#database-schema}

يُنشئ `Schema/ReturnsSchema.php` الجداول بإصدار المخطط `1.0.0`.

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_returns_adv_requests`⁩ | طلب الإرجاع: الطلب، والعميل، ورقم RMA، والسبب، والحل، والحالة |
| ⁦`{prefix}aiowc_returns_adv_items`⁩ | أسطر الطلب المُرجعة |
| ⁦`{prefix}aiowc_returns_adv_messages`⁩ | سلسلة الرسائل بين العميل والمتجر |
| ⁦`{prefix}aiowc_returns_adv_reasons`⁩ | أسباب الإرجاع القابلة للضبط |

## نقاط نهاية REST {#rest-endpoints}

مساحة الأسماء `aiowc/v1`. وكل الردود تستخدم الغلاف المشترك.

### العميل {#customer}

| الطريقة | المسار | الغرض | الوسائط المطلوبة | الصلاحية |
| --- | --- | --- | --- | --- |
| POST | ⁦`/rma/create`⁩ | تقديم طلب؛ ويقبل أيضًا `reason_id` و`resolution` و`customer_note` | `order_id` و`items` | مسجّل الدخول |
| GET | ⁦`/rma/my`⁩ | طلبات العميل نفسه | — | مسجّل الدخول |
| GET | ⁦`/rma/{id}`⁩ | قراءة طلب واحد | `id` | صاحب الطلب أو المدير |
| POST | ⁦`/rma/{id}/message`⁩ | نشر رسالة في السلسلة | `id` و`message` | صاحب الطلب أو المدير |
| GET | ⁦`/rma/reasons`⁩ | سرد أسباب الإرجاع النشطة | — | قراءة مفتوحة، بحد لعدد الطلبات |

### المتجر {#shop}

الصلاحية: الإدارة.

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/rma/admin/requests`⁩ | سرد الطلبات، مع التصفية بـ `status`، والتقسيم على صفحات | — |
| POST | ⁦`/rma/{id}/approve`⁩ | قبول طلب، مع `note` اختيارية | `id` |
| POST | ⁦`/rma/{id}/reject`⁩ | رفض طلب، مع `note` اختيارية | `id` |
| POST | ⁦`/rma/{id}/tracking`⁩ | تسجيل شحنة الإرجاع | `id` و`carrier` و`number` |
| POST | ⁦`/rma/{id}/refund`⁩ | إصدار الاسترداد في WooCommerce | `id` |
| POST | ⁦`/rma/{id}/label`⁩ | إنشاء ملصق الإرجاع القابل للطباعة | `id` |
| POST | ⁦`/rma/{id}/exchange`⁩ | إنهاء الإرجاع بالاستبدال | `id` |
| POST | ⁦`/rma/reasons`⁩ | إنشاء سبب؛ ويقبل أيضًا `slug` و`requires_evidence` و`sort_order` و`is_active` | `label` |
| PATCH | ⁦`/rma/reasons/{id}`⁩ | تحديث سبب | `id` |
| DELETE | ⁦`/rma/reasons/{id}`⁩ | حذف سبب | `id` |
| GET | ⁦`/rma/settings`⁩ | قراءة الإعدادات | — |
| PUT / PATCH / POST | ⁦`/rma/settings`⁩ | تحديث الإعدادات | — |

## التكامل مع WooCommerce وWordPress {#woocommerce-and-wordpress-integration}

### «حسابي» {#my-account}

| الخطاف | الأثر |
| --- | --- |
| `init` | يسجّل نقطة النهاية `aiowc-returns` في «حسابي» |
| `query_vars` | يسجّل متغير الاستعلام الخاص بنقطة النهاية |
| `woocommerce_account_menu_items` | يضيف عنصر القائمة «المرتجعات» |
| `woocommerce_account_aiowc-returns_endpoint` | يعرض تبويب المرتجعات، الذي يراعي `return_window_days` عند سرد الطلبات المؤهلة |

### الإدارة {#admin}

| الخطاف | الأثر |
| --- | --- |
| `admin_menu` | يسجّل صفحة إدارة WordPress المستقلة |
| `admin_post_aiowc_rma_action` | يعالج إرسال نموذج تلك الصفحة |

### الرمز القصير {#shortcode}

| الرمز القصير | الغرض |
| --- | --- |
| ⁦`[aiowc_returns]`⁩ | يعرض واجهة المرتجعات خارج «حسابي» |

ولا تسجّل الوحدة أي مكوّن. وتمر المبالغ المستردة عبر دالة WooCommerce نفسه ⁦`wc_create_refund()`⁩، فتتولاها
بوابة الدفع التي استخدمها الطلب أيًّا كانت؛ ولا تأتي الإضافة بأي مزوّد دفع خاص بها.

## المهام في الخلفية {#background-jobs}

تعمل المهمتان كلتاهما يوميًا على مجدول cron في WordPress.

| الخطاف | الغرض |
| --- | --- |
| `aiowc_rma_expire` | تُغلق الطلبات التي انقضت فيها مهلة إعادة الشحن |
| `aiowc_rma_reminders` | تذكّر بالطلبات التي بقيت معلّقة، وبالطلبات المقبولة التي لم تُشحن بعد، وفق حدود أيام خاصة بها |

## حدود الاستحقاق {#entitlement-limits}

يحكم الاستحقاق `returns-advanced` الوحدة كلها. ومهلتا الإرجاع وإعادة الشحن من إعدادات المتجر، لا من حدود
الترخيص، ولا يوجد أي سقف مُنفَّذ لعدد الطلبات.

## وثائق ذات صلة {#related-documentation}

- [بنية الوحدات](/reference/architecture)
