---
id: inventory
title: "إدارة المخزون المتقدمة"
description: "حساب مخزون WooCommerce لكل موقع تخزين بدلًا من كل منتج، ونقله بين المواقع بعمليات نقل مسجلة، والاحتفاظ بسجل تدقيق لكل تغيير."
keywords:
  - woocommerce multi location stock
  - inventory transfers
  - stock audit log
  - low stock alerts
format: md
---
## نظرة عامة {#overview}

تحسب وحدة إدارة المخزون المتقدمة المخزون لكل موقع، لا لكل منتج فقط. فالمتجر الذي يحتفظ بمخزونه في أكثر من مكان، كمحل ومستودع أو عدة فروع، يحصل على رقم مخزون لكل موقع، وعلى تحويلات تنقل المخزون بين المواقع ولها دورة حياة خاصة بها، وعلى سجل تدقيق يدوّن كل تغيير مع سببه، وعلى رسالة بريد يومية تنبّه إلى انخفاض المخزون.

وهي وحدة مميزة، تُفعَّل من **Empora، ثم الوحدات** متى تضمّن ترخيصك `inventory`؛ ويُنشئ تفعيلها جداولها الثلاثة ويضع إعداداتها الافتراضية.

وللعثور على منتج بمسح علبته، تُضاف وحدة [الباركود وإدارة SKU](/modules/reference/barcode). فهي تحفظ رمزًا لكل منتج أو متغير، وتبحث عن المنتج من الرمز الممسوح.

## الإتاحة {#availability}

| البند | القيمة |
| --- | --- |
| مفتاح الوحدة | `inventory` |
| المستوى | مميز |
| مفتاح الاستحقاق | `inventory` |
| علامة تبويب الإدارة | `inventory`، ضمن **العمليات** |
| خيار التفعيل | `aiowc_module_enabled_inventory` (متوقف حتى التفعيل) |
| مساحة أسماء REST | `aiowc/v1` |

## الإعدادات {#settings}

تُحفظ في صف الخيار المجمّع `aiowc_iv_settings`. وقد غُيّرت هذه البادئة عن بادئة أقدم كانت تتعارض مع تخزين وحدة الفواتير؛ وفي التثبيتات القائمة تُنسخ الخيارات المنفصلة لكل مفتاح إلى الصف الجديد عند أول طلب بعد الترقية.

| المفتاح المخزَّن | القيمة الافتراضية | المعنى |
| --- | --- | --- |
| `enable_multi_location` | `true` | حساب المخزون لكل موقع. |
| `enable_transfers` | `true` | السماح بتحويلات المخزون بين المواقع. |
| `enable_audit_log` | `true` | تسجيل كل تغيير في المخزون. |
| `enable_low_stock_alerts` | `true` | إرسال رسالة انخفاض المخزون. |
| `low_stock_threshold` | `5` | الكمية التي يُعدّ المنتج عندها أو دونها منخفض المخزون. |
| `alert_email` | بريد مسؤول الموقع | العنوان الذي تُرسل إليه رسالة انخفاض المخزون. |
| `show_location_stock` | `false` | عرض مخزون كل موقع في صفحة المنتج. |
| `show_stock_status_label` | `true` | عرض شارة المخزون في قائمة المتجر. |
| `enable_auto_sync` | `true` | السماح لمهمة المزامنة بالعمل. |
| `sync_interval` | `hourly` | `hourly` أو `twicedaily` أو `daily`؛ وأي قيمة أخرى تُعامل على أنها كل ساعة. |

## شاشة الإدارة {#admin-screen}

تضم علامة التبويب **المخزون** خمس علامات تبويب فرعية، ويُحفظ النشط منها في URL: **نظرة عامة**، و**المواقع**، و**سجلات التدقيق**، و**التحويلات**، و**الإعدادات**. وتستدعي الخمس كلها المسارات أدناه.

## نقاط نهاية REST API {#rest-api-endpoints}

يسجّل `InventoryRest` هذه المسارات على `rest_api_init`، وهي مدرجة في ملف عقود REST. ويحرس كلًّا منها فحص الصلاحية المشترك `manage_woocommerce`، الذي يتحقق أيضًا من nonce لـ REST في الطلبات المصادَق عليها بملف تعريف الارتباط. وخلافًا لمعظم الإضافة، تعيد هذه المسارات بياناتها مباشرة، لا داخل غلاف الرد المشترك؛ انظر [ثغرات معروفة](#known-gaps).

| الطريقة | المسار | الغرض | الوسائط المطلوبة |
| --- | --- | --- | --- |
| GET | ⁦`/inventory/summary`⁩ | أرقام النظرة العامة. | – |
| GET | ⁦`/inventory/locations`⁩ | سرد المواقع؛ ويقبل `active_only`. | – |
| POST | ⁦`/inventory/locations`⁩ | إنشاء موقع؛ ويقبل العنوان، وبيانات التواصل، و`is_default`، و`is_active`، و`priority`. | `name` |
| GET | ⁦`/inventory/locations/{id}`⁩ | قراءة موقع. | `id` |
| PUT | ⁦`/inventory/locations/{id}`⁩ | تحديث موقع. | `id` |
| DELETE | ⁦`/inventory/locations/{id}`⁩ | حذف موقع. | `id` |
| GET | ⁦`/inventory/logs`⁩ | سجل التدقيق؛ ويقبل `product_id` و`location_id` و`change_type` و`start_date` و`end_date` و`limit` و`offset`. | – |
| POST | ⁦`/inventory/sync`⁩ | تشغيل مزامنة المخزون الآن. | – |
| GET | ⁦`/inventory/low-stock`⁩ | المنتجات التي بلغت حدًّا معيّنًا أو نزلت دونه؛ ويقبل `threshold` و`limit`. | – |
| POST | ⁦`/inventory/products/{product_id}/adjust`⁩ | تعديل المخزون؛ ويقبل `reason` و`location_id`. | `product_id` و`quantity` |
| GET | ⁦`/inventory/products/{product_id}/history`⁩ | سجل مخزون منتج واحد؛ ويقبل `limit`. | `product_id` |
| GET | ⁦`/inventory/transfers`⁩ | سرد التحويلات؛ ويقبل `status` و`limit` و`offset`. | – |
| POST | ⁦`/inventory/transfers`⁩ | إنشاء تحويل؛ ويقبل `notes`. | `from_location_id` و`to_location_id` و`product_id` و`quantity` |
| GET | ⁦`/inventory/transfers/{id}`⁩ | قراءة تحويل. | `id` |
| POST | ⁦`/inventory/transfers/{id}/ship`⁩ | نقل التحويل إلى حالة «قيد النقل». | `id` |
| POST | ⁦`/inventory/transfers/{id}/complete`⁩ | إتمام تحويل. | `id` |
| POST | ⁦`/inventory/transfers/{id}/cancel`⁩ | إلغاء تحويل؛ ويقبل `reason`. | `id` |
| GET | ⁦`/inventory/settings`⁩ | قراءة الإعدادات أعلاه. | – |
| POST | ⁦`/inventory/settings`⁩ | تحديث الإعدادات أعلاه. | – |

يمر التحويل بالحالات `pending` و`in_transit` و`completed` و`cancelled`؛ ولا يُلغى إلا تحويل معلّق أو قيد النقل.

## التكامل مع WooCommerce {#woocommerce-integration}

تربط ⁦`registerHooks()`⁩ هذه الخطافات حين تكون الوحدة مفعّلة ويمنحها الترخيص.

| الخطاف | الغرض |
| --- | --- |
| `woocommerce_product_set_stock` | تسجيل تغيير في المخزون. |
| `woocommerce_variation_set_stock` | تسجيل تغيير في مخزون متغيّر. |
| `woocommerce_order_status_changed` | تسجيل حركة المخزون الناتجة عن انتقال الطلب من حالة إلى أخرى. |
| `admin_init` | تسجيل الإعدادات. |
| `woocommerce_get_stock_html` | استبدال رسالة المخزون. |
| `woocommerce_after_add_to_cart_form` | عرض مخزون كل موقع. |
| `woocommerce_before_shop_loop_item_title` | عرض شارة المخزون في القائمة. |
| `manage_product_posts_columns` و`manage_product_posts_custom_column` | إضافة عمود للمخزون إلى قائمة المنتجات. |
| `wp_enqueue_scripts` | تحميل ملفات عرض المخزون. |

## مخطط قاعدة البيانات {#database-schema}

يُنشئ `Schema/DatabaseSchema.php` هذه الجداول عند تفعيل الوحدة.

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_inventory_locations`⁩ | المواقع: الاسم، والرمز، والعنوان، وبيانات التواصل، ومؤشّر الموقع الافتراضي، ومؤشّر النشاط، والأولوية. |
| ⁦`{prefix}aiowc_inventory_logs`⁩ | تغييرات المخزون مع المنتج، والموقع، ونوع التغيير، والسبب. |
| ⁦`{prefix}aiowc_inventory_transfers`⁩ | التحويلات بين المواقع مع حالتها. |

## المهام في الخلفية {#background-jobs}

تُسجَّل هذه المهام عند تفعيل الوحدة، وتُلغى جدولتها عند تعطيلها.

| الخطاف | الجدولة | الغرض |
| --- | --- | --- |
| `aiowc_inventory_low_stock_alerts` | يوميًا | ترسل إلى `alert_email` رسالة بما يصل إلى 100 منتج منخفض المخزون. وتنتهي فورًا حين يكون `enable_low_stock_alerts` متوقفًا. |
| `aiowc_inventory_stock_sync` | حسب `sync_interval` | تتحقق من مستويات المخزون، وتعالج التحويلات العالقة. وتنتهي فورًا حين يكون `enable_auto_sync` متوقفًا. |
| `aiowc_inventory_cleanup` | يوميًا | تحذف صفوف السجل الأقدم من 90 يومًا، والتحويلات المكتملة أو الملغاة الأقدم من 180 يومًا. والمدتان ثابتتان في المهمة. |

## حدود الاستحقاق {#entitlement-limits}

الاستحقاق منحة تشغيل أو إيقاف واحدة: فبدون `inventory` تبقى الوحدة مقفلة، ولا يُحمَّل شيء مما سبق ما دام غائبًا. ولا شيء في الشيفرة يفرض حصة من جهة الترخيص على المواقع أو التحويلات أو صفوف السجل.

## ثغرات معروفة {#known-gaps}

تجيب مسارات REST في هذه الوحدة بالبيانات وحدها، في حين تلفّ بقية الإضافة ردودها في غلاف مشترك. فأي برنامج يقرأ نقاط النهاية هذه ينبغي أن يتوقع جسم الرد وحده، دون غلاف.

ويُلغي تعطيل الوحدة جدولة مهامها، لكنه يترك جداولها الثلاثة وصفوفها في مكانها، فيبقى سجل المخزون محفوظًا إذا أُوقفت الوحدة ثم شُغّلت من جديد.
