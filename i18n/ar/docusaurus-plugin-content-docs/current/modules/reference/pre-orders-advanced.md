---
id: pre-orders-advanced
title: "الطلبات المسبقة (متقدم)"
description: "بيع منتج WooCommerce قبل وصول المخزون: أخذ دفعة مقدمة عند إتمام الطلب، وتتبع كل طلب مسبق بحالاته الخاصة، وتحصيل الباقي عند الإصدار."
keywords:
  - woocommerce pre-orders
  - deposit payment
  - balance capture
  - release date
format: md
---
## الهدف {#goal}

بيع المنتج قبل توفره في المخزون، وتحصيل عربون عند إتمام الطلب، وتحصيل المبلغ المتبقي حين يُطلق المنتج. يُنشأ
سجل الطلب المسبق من طلب العميل، وتُتابَع حالته الخاصة، وتُسوّى قيمته بمهمة مجدولة تستخدم بوابة الدفع الموجودة
أصلًا في WooCommerce لدى المتجر.

## المستوى والاستحقاق {#tier-and-entitlement}

| البند | القيمة |
| --- | --- |
| المستوى | مميز |
| مفتاح الاستحقاق | `pre-orders-advanced` |
| علامة تبويب الإدارة | `pre-orders` |
| مفتاح الوحدة | `pre-orders-advanced` |
| بادئة الإعدادات | ⁦`aiowc_po_`⁩ |

لا تُسجَّل الخطافات إلا حين تكون قيمة `aiowc_module_enabled_pre-orders-advanced` هي true، ويسمح الترخيص
بالاستحقاق `pre-orders-advanced`.

## ما تفعله الشيفرة {#what-the-code-does}

- حقلان من البيانات الوصفية للمنتج يجعلانه منتجًا للطلب المسبق، ويمنحانه تاريخ توفر متوقعًا.
- المنتج المعلَّم للطلب المسبق يُبلَّغ عنه بأنه متوفر في المخزون عبر `woocommerce_product_is_in_stock`، فيبقى
  قابلًا للشراء وهو غير متوفر، وتظهر له شارة في ملخص المنتج.
- حين يُعالَج الطلب، يصبح كل بند فيه من بنود الطلب المسبق سجلَّ طلب مسبق، يحمل المنتج، والمتغيّر، والعميل،
  والطلب، ونوع العربون ومبلغه، وسعر المنتج، وتاريخ التوفر.
- يُحصَّل المبلغ المتبقي بأخذ رمز الدفع الافتراضي المحفوظ للعميل في WooCommerce، الخاص بالبوابة التي استُخدمت
  في الطلب، واستدعاء `process_payment` الخاص بتلك البوابة نفسها. ولا تأتي الإضافة بأي مزوّد دفع خاص بها؛ بل
  تشغّل أي بوابة موجودة لدى المتجر أصلًا.
- التحصيل الذي لا يمكن أن يمضي يعلّم الطلب المسبق بالحالة `failed` مع سبب:
  `wc_unavailable` أو `order_missing` أو `no_customer_or_gateway` أو `no_token` أو `gateway_unavailable` أو
  `gateway_failed` أو `exception`.
- إشعارات للعميل تُسجَّل لكل طلب مسبق، وتُرسل عبر `wp_mail`. وأنواعها: `confirmation` و`reminder`
  و`charge_due` و`charged` و`shipping_soon` و`shipped` و`failed`.
- رمز قصير يمكن للعميل استخدامه لرؤية حالة طلباته المسبقة.

## الإعدادات {#settings}

تُقرأ عبر `ModuleSettings` بالبادئة ⁦`aiowc_po_`⁩؛ والقيم الافتراضية هي
`PreOrdersAdvancedModule::DEFAULTS`. ونقطة نهاية الإعدادات تقبل هذه المفاتيح الستة بالضبط.

| الإعداد | القيمة الافتراضية | المعنى |
| --- | --- | --- |
| `enable_pre_orders` | `true` | المفتاح الرئيسي لسلوك الطلبات المسبقة |
| `require_deposit` | `false` | هل يُحصَّل عربون بدل السعر كاملًا |
| `deposit_type` | `percentage` | طريقة قراءة `deposit_amount` |
| `deposit_amount` | `50.0` | قيمة العربون، نسبةً مئوية أو مبلغًا ثابتًا بحسب النوع |
| `auto_charge_on_release` | `true` | هل تسوّي مهمة التحصيل اليومية المبالغ المتبقية تلقائيًا |
| `notify_before_days` | `7` | عدد الأيام قبل تاريخ التوفر التي يُرسل فيها التذكير |

## حقول المنتج {#product-fields}

تُعرض في محرر المنتج في WooCommerce على `woocommerce_product_options_advanced`، وتُحفظ على
`woocommerce_process_product_meta`. ويتحقق معالج الحفظ من `edit_product`، ويتحقق بنفسه من nonce البيانات
الوصفية للمنتج، بدل الاعتماد على أن WooCommerce قد فعل ذلك.

| مفتاح البيانات الوصفية | الحقل | المعنى |
| --- | --- | --- |
| ⁦`_aiowc_po_enabled`⁩ | تفعيل الطلب المسبق (خانة اختيار) | يُحفظ بالقيمة `yes` أو `no` |
| ⁦`_aiowc_po_availability`⁩ | تاريخ التوفر (`YYYY-MM-DD`) | تاريخ الإطلاق المتوقع |

## شاشة الإدارة {#admin-screen}

علامة تبويب الإدارة `pre-orders`. تسرد الطلبات المسبقة بحسب الحالة، وتقدّم الإجراءات التي تتيحها طبقة REST لكل
سجل (التحصيل، والإلغاء، والتنفيذ، وإرسال إشعار)، إضافة إلى نموذج الإعدادات.

## مخطط قاعدة البيانات {#database-schema}

يُنشئ `Schema/PreOrdersSchema.php` الجداول بإصدار المخطط `1.0.0`.

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_pre_orders`⁩ | صف لكل بند مطلوب مسبقًا، مع العربون، والمبلغ المتبقي المستحق، والحالة، وتاريخ التوفر |
| ⁦`{prefix}aiowc_pre_order_notifications`⁩ | سجل بالإشعارات المرسلة لطلب مسبق |

## نقاط نهاية REST {#rest-endpoints}

مساحة الأسماء `aiowc/v1`. وكل الردود تستخدم الغلاف المشترك.

| الطريقة | المسار | الغرض | الوسائط المطلوبة | الصلاحية |
| --- | --- | --- | --- | --- |
| GET | ⁦`/pre-orders`⁩ | سرد الطلبات المسبقة، مع التصفية بـ `status`، والتقسيم على صفحات | — | الإدارة |
| POST | ⁦`/pre-orders`⁩ | إنشاء سجل طلب مسبق | `product_id` و`order_id` | الإدارة |
| GET | ⁦`/pre-orders/{id}`⁩ | قراءة طلب مسبق واحد | `id` | صاحب السجل أو الإدارة |
| POST | ⁦`/pre-orders/{id}/charge`⁩ | تحصيل المبلغ المتبقي الآن | `id` | الإدارة |
| POST | ⁦`/pre-orders/{id}/cancel`⁩ | إلغاء الطلب المسبق | `id` | الإدارة |
| POST | ⁦`/pre-orders/{id}/fulfill`⁩ | تعليم الطلب المسبق بأنه منفَّذ | `id` | الإدارة |
| POST | ⁦`/pre-orders/{id}/notify`⁩ | إرسال إشعار واحد من النوع المحدد في `type` | `id` و`type` | الإدارة |
| GET | ⁦`/pre-orders/my`⁩ | الطلبات المسبقة للعميل المسجّل الدخول | — | مسجّل الدخول |
| GET | ⁦`/pre-orders/settings`⁩ | قراءة الإعدادات | — | الإدارة |
| PUT / PATCH / POST | ⁦`/pre-orders/settings`⁩ | تحديث الإعدادات | — | الإدارة |

ويقبل `POST /pre-orders` أيضًا `variation_id` و`user_id` و`deposit_type` و`deposit_amount`
و`product_price` و`availability_date`.

## التكامل مع WooCommerce {#woocommerce-integration}

| الخطاف | الأولوية | الأثر |
| --- | --- | --- |
| `woocommerce_product_options_advanced` | الافتراضية | يعرض حقلَي المنتج |
| `woocommerce_process_product_meta` | 10 | يحفظ حقلَي المنتج |
| `woocommerce_product_is_in_stock` | 10 | يُبلغ عن منتج الطلب المسبق بأنه متوفر في المخزون |
| `woocommerce_single_product_summary` | 24 | يطبع شارة الطلب المسبق |
| `woocommerce_checkout_order_processed` | 30 | يُنشئ سجلات الطلبات المسبقة من بنود الطلب |

### الرمز القصير {#shortcode}

| الرمز القصير | الغرض |
| --- | --- |
| ⁦`[aiowc_pre_order_status]`⁩ | يعرض حالة الطلبات المسبقة للعميل الحالي |

ولا يُسجَّل أي مكوّن (block).

### الإجراءات التي تطلقها الوحدة {#emitted-actions}

| الإجراء | متى يُطلق |
| --- | --- |
| `aiowc_pre_order_charged` | حين ينجح تحصيل المبلغ المتبقي، أو حين لا يبقى ما يُحصَّل |
| `aiowc_track_event` مع `pre_order_charged` | حين ينجح التحصيل عبر البوابة |

## المهام في الخلفية {#background-jobs}

تعمل المهمتان كلتاهما يوميًا على مجدول cron في WordPress.

| الخطاف | الغرض |
| --- | --- |
| `aiowc_pre_orders_charge` | تحصّل المبالغ المتبقية للطلبات المسبقة التي أُطلقت منتجاتها، حين يكون `auto_charge_on_release` مشغّلًا |
| `aiowc_pre_orders_notify` | ترسل تذكيرات التوفر قبل تاريخ الإطلاق بعدد الأيام المحدد في `notify_before_days` |

## حدود الاستحقاق {#entitlement-limits}

يحكم الاستحقاق `pre-orders-advanced` الوحدة كلها. ولا يوجد في شيفرة الوحدة أي سقف لعدد منتجات الطلب المسبق أو
سجلاته.

## وثائق ذات صلة {#related-documentation}

- [بنية الوحدات](/reference/architecture)
