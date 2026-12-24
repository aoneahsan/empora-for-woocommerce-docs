---
id: shipment-tracking
title: "تتبع الشحنات"
description: "إضافة رقم تتبع شركة الشحن إلى طلب WooCommerce، وعرض رابط التتبع للعميل في رسائل الطلب وصفحة الشكر وصفحة حسابي."
keywords:
  - woocommerce shipment tracking
  - tracking number
  - carrier tracking
  - order tracking
format: md
---
## نظرة عامة {#overview}

تتيح وحدة تتبع الشحنات لأصحاب المتاجر إضافة معلومات التتبع إلى طلبات WooCommerce، وعرض روابط التتبع للعملاء تلقائيًا في رسائل البريد الإلكتروني وصفحات «حسابي».

## الميزات {#features}

### الميزات الأساسية {#core-features}

- **عدة إدخالات للتتبع**: إضافة أكثر من إدخال لتتبع الشحنات في الطلب الواحد
- **شركات شحن مدمجة**: عناوين URL للتتبع مضبوطة مسبقًا لكبرى شركات الشحن (FedEx وUPS وUSPS وDHL وغيرها)
- **شركات شحن مخصصة**: إضافة شركات شحن مخصصة بقوالب مخصصة لعناوين URL للتتبع
- **التكامل مع البريد الإلكتروني**: تضمين معلومات التتبع تلقائيًا في رسائل الطلبات من WooCommerce
- **العرض في «حسابي»**: عرض معلومات التتبع في صفحة عرض الطلب الخاصة بالعميل
- **صفحة استلام الطلب**: عرض التتبع في صفحة الشكر

### ميزات الإدارة {#admin-features}

- **لوحة الطلب**: لوحة «تتبع الشحنات» في شاشة تحرير الطلب، أسفل عنوان الشحن (متوافقة مع HPOS)
- **صفحة لوحة الإدارة**: واجهة إدارة مركزية فيها 4 علامات تبويب:
  - **نظرة عامة**: الإحصاءات ونشاط التتبع الأخير
  - **شركات الشحن**: إدارة شركات الشحن الافتراضية والمخصصة
  - **الإعدادات**: ضبط إعدادات البريد الإلكتروني والعرض
  - **التشخيص**: فحوص الحالة وإجراءات الصيانة

## بنية الملفات {#file-structure}

```
includes/Modules/ShipmentTracking/
├── ShipmentTrackingModule.php          # Main module entry point
├── Schema/
│   └── DatabaseSchema.php              # Database table schema
├── DTO/
│   └── TrackingEntry.php               # Tracking entry data structure
├── Repository/
│   └── TrackingRepository.php          # CRUD operations for tracking entries
├── Service/
│   ├── ProviderRegistry.php            # Provider management and URL building
│   ├── TrackingService.php             # Business logic
│   └── DiagnosticsService.php          # Health checks
├── Frontend/
│   ├── EmailHandler.php                # Email injection
│   └── AccountHandler.php              # My Account display
├── Admin/
│   └── OrderMetaBox.php                # Order edit screen panel
├── Jobs/
│   └── TrackingCleanupJob.php          # Cleanup orphaned entries
└── Rest/
    └── ShipmentTrackingRest.php        # REST API endpoints
```

## مخطط قاعدة البيانات {#database-schema}

### الجدول: ⁦`{prefix}aiowc_shipment_tracking_entries`⁩ {#table-prefixaiowc_shipment_tracking_entries}

| العمود | النوع | الوصف |
| --- | --- | --- |
| `id` | BIGINT PK | زيادة تلقائية |
| `order_id` | BIGINT | معرّف طلب WC (مفهرس) |
| `provider_key` | ⁦VARCHAR(50)⁩ | المعرّف النصي لشركة الشحن (مثل ⁦'fedex'⁩) |
| `provider_name` | ⁦VARCHAR(100)⁩ | الاسم المعروض |
| `tracking_number` | ⁦VARCHAR(100)⁩ | رقم التتبع |
| `tracking_url` | VARCHAR(500) NULL | عنوان URL مخصص (يتقدّم على القيمة الافتراضية لشركة الشحن) |
| `shipped_at` | DATETIME NULL | تاريخ الشحن |
| `created_at` | DATETIME | تاريخ إنشاء الإدخال |
| `updated_at` | DATETIME | آخر تعديل |

## شركات الشحن الافتراضية {#default-shipping-providers}

| شركة الشحن | المفتاح | عنوان URL للتتبع |
| --- | --- | --- |
| FedEx | `fedex` | ⁦`https://www.fedex.com/fedextrack/?trknbr={tracking_number}`⁩ |
| UPS | `ups` | ⁦`https://www.ups.com/track?tracknum={tracking_number}`⁩ |
| USPS | `usps` | ⁦`https://tools.usps.com/go/TrackConfirmAction?tLabels={tracking_number}`⁩ |
| DHL | `dhl` | ⁦`https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}`⁩ |
| DHL eCommerce | `dhl_ecommerce` | ⁦`https://webtrack.dhlecs.com/orders?trackingNumber={tracking_number}`⁩ |
| Royal Mail | `royal_mail` | ⁦`https://www.royalmail.com/track-your-item#/tracking-results/{tracking_number}`⁩ |
| Australia Post | `australia_post` | ⁦`https://auspost.com.au/mypost/track/#/details/{tracking_number}`⁩ |
| Canada Post | `canada_post` | ⁦`https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor={tracking_number}`⁩ |
| Deutsche Post | `deutsche_post` | ⁦`https://www.deutschepost.de/sendung/simpleQuery.html?locale=en_GB&form.sendungsnummer={tracking_number}`⁩ |
| Aramex | `aramex` | ⁦`https://www.aramex.com/track/shipments?ShipmentNumber={tracking_number}`⁩ |

## نقاط نهاية REST API {#rest-api-endpoints}

تتطلب كل نقاط النهاية الصلاحية `manage_woocommerce`.

### الإعدادات {#settings}

| الطريقة | نقطة النهاية | الوصف |
| --- | --- | --- |
| GET | ⁦`/aiowc/v1/shipment-tracking/settings`⁩ | قراءة إعدادات الوحدة |
| PUT | ⁦`/aiowc/v1/shipment-tracking/settings`⁩ | تحديث الإعدادات |

### شركات الشحن {#providers}

| الطريقة | نقطة النهاية | الوصف |
| --- | --- | --- |
| GET | ⁦`/aiowc/v1/shipment-tracking/providers`⁩ | سرد كل شركات الشحن |
| POST | ⁦`/aiowc/v1/shipment-tracking/providers`⁩ | إضافة شركة شحن مخصصة |
| PUT | ⁦`/aiowc/v1/shipment-tracking/providers/{key}`⁩ | تحديث شركة شحن |
| DELETE | ⁦`/aiowc/v1/shipment-tracking/providers/{key}`⁩ | حذف شركة شحن مخصصة |
| POST | ⁦`/aiowc/v1/shipment-tracking/providers/{key}/toggle`⁩ | تبديل تفعيل شركة الشحن |

### الإحصاءات والتشخيص {#statistics--diagnostics}

| الطريقة | نقطة النهاية | الوصف |
| --- | --- | --- |
| GET | ⁦`/aiowc/v1/shipment-tracking/statistics`⁩ | إحصاءات النظرة العامة |
| GET | ⁦`/aiowc/v1/shipment-tracking/diagnostics`⁩ | فحص الحالة |
| POST | ⁦`/aiowc/v1/shipment-tracking/cleanup`⁩ | تشغيل مهمة التنظيف |

### إدخالات التتبع {#tracking-entries}

| الطريقة | نقطة النهاية | الوصف |
| --- | --- | --- |
| GET | ⁦`/aiowc/v1/shipment-tracking/orders/{orderId}/entries`⁩ | قراءة إدخالات طلب |
| POST | ⁦`/aiowc/v1/shipment-tracking/orders/{orderId}/entries`⁩ | إضافة إدخال تتبع |
| GET | ⁦`/aiowc/v1/shipment-tracking/entries/{id}`⁩ | قراءة إدخال واحد |
| PUT | ⁦`/aiowc/v1/shipment-tracking/entries/{id}`⁩ | تحديث إدخال |
| DELETE | ⁦`/aiowc/v1/shipment-tracking/entries/{id}`⁩ | حذف إدخال |
| GET | ⁦`/aiowc/v1/shipment-tracking/entries/recent`⁩ | قراءة الإدخالات الأخيرة |

## الإعدادات {#settings-1}

### إعدادات البريد الإلكتروني {#email-settings}

- **رسالة الطلب المكتمل**: تضمين التتبع في رسالة اكتمال الطلب
- **رسالة الطلب المشحون**: تضمين التتبع في رسالة شحن الطلب (إن كانت حالة «مشحون» مستخدمة)
- **رسالة الطلب قيد المعالجة**: تضمين التتبع في رسالة الطلب قيد المعالجة

### إعدادات العرض {#display-settings}

- **العرض في صفحة الطلب**: عرض التتبع في صفحة عرض الطلب ضمن «حسابي»
- **العرض في رسائل الطلب**: عرض معلومات التتبع في رسائل البريد الإلكتروني
- **عرض شعار شركة الشحن**: عرض شعارات شركات الشحن حين تتوفر
- **تنسيق التاريخ**: تنسيق عرض تواريخ الشحن

## الاستخدام {#usage}

### إضافة التتبع من الإدارة {#adding-tracking-from-admin}

1. الانتقال إلى WooCommerce، ثم الطلبات
2. تحرير طلب
3. العثور على لوحة «تتبع الشحنات» أسفل عنوان الشحن
4. اختيار شركة الشحن، وإدخال رقم التتبع، وتحديد تاريخ الشحن اختياريًا
5. النقر على «إضافة التتبع»

### عرض التتبع بصفته عميلًا {#viewing-tracking-as-customer}

يمكن للعملاء رؤية معلومات التتبع:

- في رسائل تأكيد الطلب واكتماله
- في صفحة «شكرًا لك» بعد إتمام الطلب
- في «حسابي»، ثم «الطلبات»، ثم «عرض الطلب»

## خطافات WooCommerce {#woocommerce-hooks}

### التكامل مع البريد الإلكتروني {#email-integration}

```php
// Add tracking to order emails
add_action('woocommerce_email_after_order_table', [$this, 'displayTrackingInEmail']);
```

### التكامل مع صفحة الحساب {#account-page-integration}

```php
// Display on order view page
add_action('woocommerce_order_details_after_order_table', [$this, 'displayTrackingOnOrderView']);

// Display on thank you page
add_action('woocommerce_thankyou', [$this, 'displayTrackingOnThankYou']);
```

## التوافق مع HPOS {#hpos-compatibility}

الوحدة متوافقة تمامًا مع ميزة تخزين الطلبات عالي الأداء في WooCommerce (HPOS):

- تستخدم ⁦`$order->get_meta()`⁩ و⁦`$order->update_meta_data()`⁩ بدلًا من دوال البيانات الوصفية للمقالات
- تستخدم خطافات الإجراءات بدلًا من ⁦`add_meta_box()`⁩ في شاشة تحرير الطلب

## المهام في الخلفية {#background-jobs}

### مهمة تنظيف التتبع {#tracking-cleanup-job}

- **الخطاف**: `aiowc_shipment_tracking_cleanup`
- **الجدولة**: يوميًا
- **الغرض**: حذف إدخالات التتبع اليتيمة (إدخالات الطلبات المحذوفة)

## أحداث المراقبة {#observability-events}

| الحدث | الوصف |
| --- | --- |
| `shipment_tracking_page_viewed` | فتح المسؤول صفحة التتبع |
| `shipment_tracking_settings_saved` | حُدِّثت الإعدادات |
| `shipment_tracking_entry_added` | أُضيف إدخال تتبع |
| `shipment_tracking_entry_updated` | حُدِّث إدخال تتبع |
| `shipment_tracking_entry_deleted` | حُذف إدخال تتبع |
| `shipment_tracking_provider_added` | أُضيفت شركة شحن مخصصة |
| `shipment_tracking_provider_deleted` | حُذفت شركة شحن مخصصة |
| `shipment_tracking_provider_toggled` | فُعِّلت شركة شحن أو أُلغي تفعيلها |
| `shipment_tracking_cleanup_run` | نُفِّذت مهمة التنظيف |
| `shipment_tracking_diagnostics_run` | أُجري فحص التشخيص |

## وثائق ذات صلة {#related-documentation}

- [بنية الوحدات](/reference/architecture)
