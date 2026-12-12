---
id: reporting
title: "التقارير والتحليلات المتقدمة"
description: "تقارير عن المبيعات والعملاء والمخزون تتجاوز ما يعرضه WooCommerce افتراضيًا، مع لقطات دورية، وتصدير التقرير، وإرساله بالبريد الإلكتروني وفق جدول زمني."
keywords:
  - woocommerce reports
  - sales analytics
  - scheduled report email
  - inventory report
format: md
---
## الهدف {#goal}

إعداد تقارير عن المبيعات والعملاء والمخزون تتجاوز ما يعرضه WooCommerce افتراضيًا، وحفظ لقطات دورية كي تبقى
الاتجاهات قابلة للمتابعة مع الوقت، وتصدير التقرير، وإرساله بالبريد الإلكتروني وفق جدول زمني.

## المستوى والاستحقاق {#tier-and-entitlement}

| البند | القيمة |
| --- | --- |
| المستوى | مميز |
| مفتاح الاستحقاق | `reporting` |
| علامة تبويب الإدارة | `reporting` |
| مفتاح الوحدة | `reporting` |
| بادئة الإعدادات | ⁦`aiowc_rep_`⁩ |

لا تُسجَّل الخطافات إلا حين تكون قيمة `aiowc_module_enabled_reporting` هي true، ويسمح الترخيص بالاستحقاق
`reporting`.

## التقارير {#reports}

تُنتج الأرقامَ ثلاث خدمات: `SalesReportService` و`CustomerReportService` و`InventoryReportService`. وتتعرّف
طبقة التصدير على أحد عشر نوعًا من التقارير:

| المجموعة | أنواع التقارير |
| --- | --- |
| المبيعات | `sales_overview` و`revenue_by_period` و`top_products` و`top_categories` |
| العملاء | `new_customers` و`customer_ltv` و`customer_segments` |
| المخزون | `low_stock` و`out_of_stock` و`stock_value` و`stock_movement` |

وتأخذ نقطتا نهاية المبيعات والعملاء `start_date` و`end_date` و`group_by`؛ أما نقطة نهاية المخزون فتأخذ حدًّا
للمخزون هو `threshold`.

## صيغ التصدير: ما يحدث فعلًا {#export-formats--what-actually-happens}

يبني `Service/ExportService.php` جدول HTML للتقرير المختار، ثم:

- إن كان الصنف `TCPDF` متاحًا، يُخرج من ذلك الجدول ملف PDF بمقاس A4 وبالاتجاه الأفقي.
- وإن لم يكن متاحًا، يُعيد HTML نفسه، ليطبعه التطبيق الذي طلبه إلى ملف PDF.

**ليست TCPDF من اعتماديات هذه الإضافة.** فهي غائبة عن `composer.json` وعن مجلد vendor، ويسجّل بيان الوحدات هذا
النقص على أنه `missing classes: TCPDF`. لذا فإن تصدير PDF في تثبيت عادي يُعيد HTML قابلًا للطباعة، لا ملف PDF.
أما الموقع الذي يثبّت TCPDF بنفسه فيحصل على مسار PDF.

## الإعدادات {#settings}

تُقرأ عبر `ModuleSettings` بالبادئة ⁦`aiowc_rep_`⁩؛ والقيم الافتراضية هي `ReportingModule::DEFAULTS`.

| الإعداد | القيمة الافتراضية | المعنى |
| --- | --- | --- |
| `snapshot_frequency` | `daily` | كم مرة تُؤخذ اللقطة |
| `email_reports` | `false` | هل تُرسل رسائل التقارير المجدولة |
| `default_date_range` | `30` | عدد الأيام التي يغطيها التقرير حين لا يُحدَّد نطاق |
| `currency_display` | `symbol` | هل تُعرض المبالغ بعلامة العملة أو برمزها |
| `cleanup_days` | `90` | العمر الذي تُحذف عنده بيانات العمل الخاصة بالتقارير |
| `snapshot_retention` | `365` | عدد أيام الاحتفاظ باللقطات |

## شاشة الإدارة {#admin-screen}

علامة تبويب الإدارة `reporting`. وتعرض تقارير المبيعات والعملاء والمخزون خلال نطاق تواريخ مختار، وتدير جداول
الإرسال بالبريد الإلكتروني، وتضم نموذج الإعدادات.

وتضيف الوحدة أيضًا بطاقة **نظرة عامة على المتجر** إلى لوحة تحكم WordPress، وتُسجَّل عبر
`DashboardCardRegistry` المشترك في الإضافة. فالسجل هو صاحب الخطاف `wp_dashboard_setup` وشرط الصلاحية؛ ولا
تقدّم الوحدة إلا البطاقة.

## مخطط قاعدة البيانات {#database-schema}

يُنشئ `Schema/DatabaseSchema.php` الجداول بإصدار المخطط `1.0.0`.

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_report_snapshots`⁩ | لقطات دورية لأرقام التقارير |
| ⁦`{prefix}aiowc_report_schedules`⁩ | رسائل التقارير المجدولة: النوع، والتواتر، والمستلمون، والصيغة |

## نقاط نهاية REST {#rest-endpoints}

مساحة الأسماء `aiowc/v1`. وكل الردود تستخدم الغلاف المشترك.

### التقارير {#reports-1}

الصلاحية: العرض.

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/reporting/sales`⁩ | أرقام المبيعات من `start_date` إلى `end_date`، مجمّعة حسب `group_by` | — |
| GET | ⁦`/reporting/customers`⁩ | أرقام العملاء وفق المعاملات نفسها | — |
| GET | ⁦`/reporting/inventory`⁩ | أرقام المخزون عند حدٍّ للمخزون هو `threshold` | — |

### التصدير والجداول الزمنية {#export-and-schedules}

الصلاحية: الإدارة.

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/reporting/export`⁩ | تصدير تقرير واحد من النوع `report_type` بالصيغة `format`، خلال نطاق تواريخ اختياري | `report_type` |
| GET | ⁦`/reporting/schedules`⁩ | سرد جداول الإرسال بالبريد الإلكتروني | — |
| POST | ⁦`/reporting/schedules`⁩ | إنشاء جدول؛ ويقبل أيضًا `frequency` و`format` | `report_type` و`recipients` |
| DELETE | ⁦`/reporting/schedules/{id}`⁩ | حذف جدول | — |
| GET | ⁦`/reporting/settings`⁩ | قراءة الإعدادات | — |
| PUT / PATCH / POST | ⁦`/reporting/settings`⁩ | تحديث الإعدادات | — |

ولا توجد نقطة نهاية لتحديث جدول قائم؛ فتغييره يعني حذفه وإنشاءه من جديد.

## التكامل مع WooCommerce وWordPress {#woocommerce-and-wordpress-integration}

لا تسجّل الوحدة أي خطاف في واجهة المتجر، ولا رمزًا قصيرًا، ولا مكوّنًا. وهي تقرأ بيانات الطلبات والمنتجات في
WooCommerce عبر خدمات التقارير، وتضيف بطاقة لوحة التحكم الموصوفة أعلاه.

## المهام في الخلفية {#background-jobs}

تعمل المهام الثلاث كلها عبر Action Scheduler ضمن المجموعة `aiowc`، بفواصل زمنية ثابتة معرّفة ثوابتَ في المهام
لا إعداداتٍ.

| الخطاف | الفاصل الزمني | الغرض |
| --- | --- | --- |
| `aiowc_report_snapshot` | 6 ساعات (21,600 ثانية) | تكتب صف لقطة |
| `aiowc_report_email` | ساعة واحدة (3,600 ثانية) | ترسل التقارير المجدولة التي حان موعدها |
| `aiowc_report_cleanup` | 24 ساعة (86,400 ثانية) | تحذف اللقطات وبيانات العمل التي تجاوزت مدة الاحتفاظ بها |

ويصف الإعداد `snapshot_frequency` الوتيرة المقصودة؛ أما تكرار مهمة اللقطات نفسها فهو الفاصل الثابت البالغ
6 ساعات أعلاه.

## حدود الاستحقاق {#entitlement-limits}

يحكم الاستحقاق `reporting` الوحدة كلها. ولا تنفّذ شيفرة الوحدة أي سقف لعدد مرات تشغيل التقارير أو الجداول أو
صفوف اللقطات؛ أما الاحتفاظ فيحكمه `cleanup_days` و`snapshot_retention`.

## وثائق ذات صلة {#related-documentation}

- [بنية الوحدات](/reference/architecture)
