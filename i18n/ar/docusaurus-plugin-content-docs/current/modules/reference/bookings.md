---
id: bookings
title: "الحجوزات والإيجارات"
description: "منتجات قابلة للحجز بتوافر يُحسب حسابًا، وموارد من الموظفين والغرف والمعدات، ومنطقة زمنية لكل حجز، وآلة حالات منضبطة، ومزامنة اختيارية مع التقويم."
keywords:
  - woocommerce bookings
  - appointment booking
  - booking resources
  - availability rules
format: md
---
## نظرة عامة {#overview}

تضيف وحدة الحجوزات والإيجارات **نوع منتج قابلًا للحجز**: شيء يُباع على أنه فترة زمنية، لا وحدة من المخزون. موعد، أو طاولة، أو غرفة، أو قطعة معدات لعطلة نهاية الأسبوع.

ولا يُحفظ التوافر قائمةً جاهزة، بل يُحسب عند الطلب. فالقواعد تحدد متى يمكن حجز المنتج، على مستوى المتجر كله أو لكل منتج أو لكل مورد، ومولّد الفترات يحوّل تلك القواعد إلى الفترات التي يراها العميل فعلًا، بعد استبعاد ما حُجز من قبل. ثم يعيد كاشف التعارض الفحص لحظة الحجز، فإذا تسابق عميلان على آخر فترة، لم يحصل عليها كلاهما.

و**الموارد** هي ما يستهلكه الحجز: الموظفون، والغرف، والمعدات، والمركبات. ولكل مورد سعة، ويمكنه تعديل السعر، فيكلّف حجز مصفف الشعر الأكثر خبرة أو الغرفة الكبيرة أكثر.

ويحمل كل حجز **منطقة زمنية**، ويحفظ السعر مقسّمًا إلى أجزائه: الأساس، والمورد، والسعر لكل شخص، فيبقى المبلغ المحصَّل قابلًا للتفسير لاحقًا.

وهي للمواعيد والحجوزات والتأجير.

أما التأجير بتأمين وإرجاع ورسوم تأخير فمكانه [تأجير المنتجات](/modules/reference/rentals)؛ وهذه الوحدة تبيع الموعد الزمني.

## الإتاحة {#availability}

| البند | القيمة |
| --- | --- |
| مفتاح الوحدة | `bookings` |
| المستوى | مميز |
| مفتاح الاستحقاق | `bookings` |
| علامة تبويب الإدارة | `bookings` |
| خيار التفعيل | `aiowc_module_enabled_bookings` (متوقف حتى يُشغَّل) |
| مساحة أسماء REST | `aiowc/v1` |
| نوع المنتج | منتج قابل للحجز |

يُنشئ تفعيل الوحدة الجداول أدناه، ويجدول أربع مهام.

لا تُجري ⁦`registerHooks()`⁩ أي فحص للترخيص بنفسها، فسجل الوحدات يطبّق شرط الاستحقاق مركزيًا. وهي تسجّل نوع المنتج، والواجهة الأمامية، والمهام، وأصناف البريد الإلكتروني في WooCommerce، ومزوّد التقويم، ومشغّلات أتمتة البريد الإلكتروني.

## الإعدادات {#settings}

أربعة إعدادات عامة للوحدة تُحفظ مجموعةً واحدة في الخيار `aiowc_bkg_settings`. وعند أول تحميل، تُملأ المجموعة من القيم الافتراضية، مع استيراد أي قيم كتبها المتجر يدويًا في الخيار القديم `aiowc_booking_settings`.

| المفتاح | القيمة الافتراضية | ما يفعله |
| --- | --- | --- |
| `expire_pending_after_minutes` | `30` | مدة احتفاظ الحجز المعلّق غير المدفوع بفترته قبل أن تحررها مهمة انتهاء الصلاحية، من 0 إلى 1440. والقيمة `0` توقف انتهاء الصلاحية. |
| `send_expiry_notification` | `false` | هل يُرسل بريد إلكتروني إلى العميل حين ينتهي حجزه المعلّق. |
| `reminder_hours_before` | ⁦`[24, 2]`⁩ | متى تُرسل رسائل التذكير، بالساعات قبل الحجز: حتى ثلاث قيم، كلٌّ منها من 1 إلى 168. |
| `log_retention_days` | `365` | مدة الاحتفاظ بصفوف سجل الانتقالات، من 0 إلى 3650. والقيمة `0` توقف تنظيف السجل. |

وتُعدَّل من علامة التبويب **الإعدادات** في شاشة الإدارة، أو عبر ⁦`/bookings/settings`⁩. وكل ما عدا ذلك يُعَدّ لكل منتج، ولكل مورد، ولكل قاعدة توافر. ومفاتيح Google Calendar ليست ضمن هذه المجموعة؛ يُرجى الرجوع إلى «المزامنة مع التقويم».

## الحجز {#the-booking}

| الحقل | المعنى |
| --- | --- |
| `start_datetime` و`end_datetime` و`all_day` | موعد الحجز. |
| `timezone` | المنطقة الزمنية التي أُجري فيها، وتُحفظ لكل حجز ولا تُفترض. |
| `duration_value` و`duration_unit` | مدته، بالدقائق أو الساعات أو الأيام أو الأسابيع. |
| `persons` | عدد الأشخاص الذين يشملهم. |
| `status` | `pending` أو `confirmed` أو `complete` أو `cancelled` أو `expired` أو `no_show`. |
| `payment_status` | `unpaid` أو `paid` أو `refunded` أو `partial`. |
| `base_price` و`resource_price` و`person_price` و`total_price` | السعر مقسّمًا إلى أجزائه. |
| ⁦`customer_*`⁩ | البريد الإلكتروني والاسم والهاتف، وتُلتقط حتى في حجز الزائر. |
| `notes` و`internal_notes` | ما قاله العميل، وما سجّله الموظفون. **ويُحفظان منفصلين.** |
| `custom_fields` | أي بيانات أخرى يجمعها المتجر، بصيغة JSON. |
| `external_calendar_id` و`external_event_id` و`calendar_synced_at` | حدث التقويم المرتبط. |
| `confirmed_at` و`cancelled_at` و`cancelled_by` و`cancellation_reason` | سجل التدقيق لما حدث ومن فعله. |

وحفظ المنطقة الزمنية لكل حجز، بدلًا من التحويل إلى منطقة واحدة للمتجر، هو ما يجعل الحجز يحتفظ بمعناه كاملًا بعد تغيير التوقيت الصيفي.

## الموارد {#resources}

| الحقل | المعنى |
| --- | --- |
| `type` | `staff` أو `room` أو `equipment` أو `vehicle` أو `custom`. |
| `capacity` | عدد الحجوزات التي يخدمها في وقت واحد. |
| `price_modifier_type` و`price_modifier` | `none` أو `fixed` أو `percent` أو `multiply`، والمقدار. |
| `availability_override` | قواعد خاصة بهذا المورد، بصيغة JSON. |
| `display_order` و`is_active` | طريقة عرضه، وهل هو معروض للحجز. |

ويرتبط الحجز بموارده عبر جدول ربط، فيمكن لحجز واحد أن يستهلك أكثر من مورد.

## قواعد التوافر {#availability-rules}

لكل قاعدة **نطاق**: `global` أو `product` أو `resource`، فيحدد المتجر ساعات عمله العامة مرة واحدة، ويتجاوزها حيث يختلف منتج بعينه أو أحد الموظفين.

## آلة الحالات {#status-machine}

تمر تغييرات الحالة عبر آلة حالات بدلًا من ضبطها بحرية، ويُكتب كل انتقال في سجل يمكن قراءته من ⁦`/bookings/{id}/logs`⁩. ويقرر الفلتر `aiowc_booking_cancellation_allowed` ما إذا كان يجوز للعميل الإلغاء، فيستطيع المتجر التعبير عن مهلة الإلغاء الخاصة به.

## المزامنة مع التقويم {#calendar-sync}

تعرّف الوحدة واجهة لمزوّد التقويم بتطبيقين: مزوّد **Google Calendar**، و**مزوّد فارغ** (null provider) لا يفعل شيئًا.

🔴 **المزوّد الفارغ هو ما يعمل ما لم يُعَدّ Google Calendar.** وهذا تصميم مقصود: فالوحدة تعمل دون تقويم خارجي، ومهمة المزامنة لا تجد ببساطة ما تفعله. ويبقى `external_event_id` في الحجز فارغًا، ولا يُضبط `calendar_synced_at` أبدًا.

ويُقرأ اختيار المزوّد وبيانات اعتماد Google من الخيار القديم `aiowc_booking_settings`، لا من مجموعة الإعدادات، ولا تعرضها أي شاشة: فلمزوّد Google عنوان URL للمصادقة ومعالج لرد الاستدعاء، لكن لا شيء في الإضافة يستدعي أيًّا منهما بعد، فلا يستطيع المتجر ربط تقويم من لوحة الإدارة.

## شاشة الإدارة {#admin-screen}

تسرد علامة التبويب **الحجوزات** الحجوزات، وتؤكدها أو تلغيها أو تُكملها أو تعيد جدولتها أو تسِمها بعدم الحضور، فرديًا أو جماعيًا؛ وتدير الموارد وقواعد التوافر؛ وتعرض الإحصاءات؛ وتصدّر الحجوزات؛ وتقرأ سجل انتقالات الحجز. وتعدّل علامة التبويب **الإعدادات** فيها الإعدادات الأربعة أعلاه. أما علامة التبويب **الإيجارات** فلم تعد تدير الإيجارات: بل تذكر أن مخزون التأجير ومبالغ التأمين والإرجاع ورسوم التأخير تتبع وحدة [تأجير المنتجات](/modules/reference/rentals)، وتربط بها. وتدعم خدمة **تشخيص** فحصًا لإعدادات الوحدة نفسها.

## نقاط نهاية REST API {#rest-api-endpoints}

كل المسارات على `aiowc/v1`، وتجيب بالغلاف ⁦`{ success, data, message }`⁩.

### مسارات المسؤول — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| الطريقة | المسار | الغرض |
| --- | --- | --- |
| GET / POST | ⁦`/bookings`⁩ | سرد الحجوزات وإنشاؤها. |
| GET / PATCH / DELETE | ⁦`/bookings/{id}`⁩ | إدارة حجز واحد. |
| POST | ⁦`/bookings/{id}/confirm`⁩ | تأكيده. |
| POST | ⁦`/bookings/{id}/cancel`⁩ | إلغاؤه. |
| POST | ⁦`/bookings/{id}/complete`⁩ | وسمه بأنه مكتمل. |
| POST | ⁦`/bookings/{id}/no-show`⁩ | وسم العميل بأنه لم يحضر. |
| POST | ⁦`/bookings/{id}/reschedule`⁩ | نقله إلى موعد آخر. |
| GET | ⁦`/bookings/{id}/logs`⁩ | سجل انتقالاته. |
| GET | ⁦`/bookings/diagnostics`⁩ | تفاصيل سلامة الوحدة نفسها. |
| POST | ⁦`/bookings/bulk/confirm` / `/bulk/cancel`⁩ | تنفيذ إجراء على عدة حجوزات دفعة واحدة. |
| GET | ⁦`/bookings/export`⁩ | تصدير الحجوزات. |
| GET / POST / PUT / PATCH | ⁦`/bookings/settings`⁩ | قراءة مجموعة الإعدادات، وكتابة المفاتيح المرسلة فقط. |
| GET | ⁦`/bookings/statistics`⁩ | الأعداد والإجماليات. |
| GET / POST | ⁦`/bookings/resources`⁩ | سرد الموارد وإنشاؤها. |
| GET / PATCH / DELETE | ⁦`/bookings/resources/{id}`⁩ | إدارة مورد واحد. |
| POST | ⁦`/bookings/resources/reorder`⁩ | تغيير ترتيب عرضها. |
| GET / POST | ⁦`/bookings/rules`⁩ | سرد قواعد التوافر وإنشاؤها. |
| GET / PATCH / DELETE | ⁦`/bookings/rules/{id}`⁩ | إدارة قاعدة واحدة. |

### مسارات العملاء {#customer-routes}

| الطريقة | المسار | الغرض | الصلاحية | الوسائط المطلوبة |
| --- | --- | --- | --- | --- |
| GET | ⁦`/public/bookings/slots`⁩ | الفترات المتاحة لمنتج خلال نطاق تواريخ. | عام، بحد لعدد الطلبات | `productId` و`startDate` و`endDate` |
| GET | ⁦`/public/bookings/resources`⁩ | الموارد التي يعرضها المنتج. | عام، بحد لعدد الطلبات | `productId` |
| POST | ⁦`/public/bookings/price`⁩ | تسعير حجز مقترح. | عام، بحد لعدد الطلبات | – |
| GET | ⁦`/public/bookings/my-bookings`⁩ | حجوزات المستدعي. | فحص العميل | – |
| GET | ⁦`/public/bookings/{id}`⁩ | أحد حجوزات المستدعي. | فحص العميل | `id` |
| POST | ⁦`/public/bookings/{id}/cancel`⁩ | إلغاء حجزه الخاص. | فحص العميل | `id` |
| POST | ⁦`/public/bookings/{id}/reschedule`⁩ | نقل حجزه الخاص إلى موعد آخر. | فحص العميل | `id` و`startDatetime` و`endDatetime` |

وتُجري مسارات العملاء الثلاثة التي تذكر معرّف حجز **فحصًا لصلاحية العميل**، فلا يستطيع العميل قراءة حجز ليس له أو تغييره بتخمين معرّف.

## التكامل مع WooCommerce {#woocommerce-integration}

| المجال | الخطافات |
| --- | --- |
| نوع المنتج | `product_type_selector`، و`product_type_options`، و`woocommerce_product_class`، و`woocommerce_product_data_tabs` / ⁦`_panels`⁩، و`woocommerce_process_product_meta` |
| صفحة المنتج | `woocommerce_before_add_to_cart_button`، و`woocommerce_product_single_add_to_cart_text`، و`woocommerce_quantity_input_args` / ⁦`_classes`⁩ |
| السلة | `woocommerce_add_to_cart_validation`، و⁦`_add_cart_item_data`⁩، و⁦`_cart_id`⁩، و⁦`_get_item_data`⁩، و⁦`_before_calculate_totals`⁩، و⁦`_check_cart_items`⁩ |
| إتمام الطلب | `woocommerce_checkout_process`، و`woocommerce_checkout_create_order_line_item` |
| حالة الطلب | `woocommerce_order_status_processing`، و⁦`_completed`⁩، و⁦`_cancelled`⁩، و⁦`_failed`⁩، و⁦`_refunded`⁩ |
| الحساب | `woocommerce_account_menu_items`، و`woocommerce_account_bookings_endpoint` |
| رسائل البريد الإلكتروني | `woocommerce_email_classes`: تأتي الوحدة برسائل التأكيد والإلغاء والتذكير بوصفها أصناف بريد إلكتروني حقيقية في WooCommerce، فيمكن تعديلها من إعدادات البريد الإلكتروني في WooCommerce نفسه |
| عرض الطلب | `woocommerce_order_item_meta_end` |

**الرموز القصيرة**: ⁦`[aiowc_booking_calendar]`⁩، و⁦`[aiowc_booking_search]`⁩، و⁦`[aiowc_my_bookings]`⁩.

ويستحق `woocommerce_cart_id` الانتباه: فهو يجعل كل حجز سطرًا مستقلًا في السلة، فلا تندمج فترتان مختلفتان للمنتج نفسه في سطر واحد بكمية 2.

## مخطط قاعدة البيانات {#database-schema}

| الجدول | محتواه |
| --- | --- |
| ⁦`{prefix}aiowc_bookings`⁩ | الحجوزات، كما وُصفت أعلاه. |
| ⁦`{prefix}aiowc_booking_resources`⁩ | الموارد: النوع، والسعة، ومعدّل السعر، وتجاوز التوافر. |
| ⁦`{prefix}aiowc_booking_resource_assignments`⁩ | الموارد التي يستهلكها كل حجز. |
| ⁦`{prefix}aiowc_booking_availability_rules`⁩ | متى يمكن الحجز، على مستوى المتجر كله أو لكل منتج أو لكل مورد. |
| ⁦`{prefix}aiowc_booking_logs`⁩ | كل انتقال في الحالة، مع من أجراه ولماذا. |
| ⁦`{prefix}aiowc_rental_inventory`⁩ | مخزون التأجير الذي تحفظه هذه الوحدة. |
| ⁦`{prefix}aiowc_rental_reservations`⁩ | حجوزات التأجير التي تحفظها هذه الوحدة. |

والجدولان الأخيران قديمان. **فوحدة [تأجير المنتجات](/modules/reference/rentals) هي صاحبة الإيجارات**: لم تعد هذه الوحدة تقرؤهما أو تكتب فيهما، وتنسخ وحدة تأجير المنتجات حجوزاتهما إلى جداولها الخاصة مرة واحدة (يُرجى الرجوع إلى تلك الصفحة). ويُحتفظ بالجدولين، فلا يُعدَّلان ولا يُحذفان أبدًا.

## المهام في الخلفية {#background-jobs}

| الخطاف | الفاصل الزمني | العمل |
| --- | --- | --- |
| `aiowc_booking_expiry` | كل 15 دقيقة | تنهي صلاحية الحجوزات المعلّقة التي لم تُدفع قط. |
| `aiowc_booking_reminder` | كل ساعة | ترسل تذكيرات بالحجوزات القادمة. |
| `aiowc_booking_calendar_sync` | كل ساعة | ترسل الحجوزات إلى التقويم الخارجي، حيث يكون مُعَدًّا. |
| `aiowc_booking_cleanup` | يوميًا | تقلّم صفوف السجل القديمة. |

ومهمة انتهاء الصلاحية التي تعمل كل 15 دقيقة هي ما يحرر فترةً يحجزها شراء تُرك قبل إتمامه، ولهذا تعمل أكثر بكثير من غيرها.

## خطافات الإجراءات لمطوري التكاملات {#action-hooks-for-integrators}

دورة الحياة: `aiowc_booking_created`، و⁦`_confirmed`⁩، و⁦`_cancelled`⁩، و⁦`_completed`⁩، و⁦`_rescheduled`⁩، و⁦`_no_show`⁩، و⁦`_expired`⁩، و⁦`_reminder_sent`⁩.

الفلاتر: `aiowc_booking_cancellation_allowed`، و`aiowc_booking_max_cart_age`، و`aiowc_customer_booking_actions`، وثلاثة لبيانات رسالة التذكير ومحتواها وترويساتها.

وأيضًا `aiowc_booking_cleanup_complete`، و`aiowc_booking_calendar_sync_complete`، و`aiowc_email_automation_trigger`.

## حدود الاستحقاق {#entitlement-limits}

الاستحقاق `bookings` منحة تشغيل أو إيقاف، بلا سقف لعدد الحجوزات أو الموارد أو القواعد.

## فحص الحالة {#health-check}

تُبلغ الوحدة بتحذير إذا كانت جداولها مفقودة أو كان WooCommerce غير نشط، وتُبلغ في غير ذلك بأنها تعمل بشكل طبيعي. وتقدّم خدمة التشخيص تفاصيل أكثر.

## ثغرات معروفة {#known-gaps}

- **المزامنة مع التقويم لا تفعل شيئًا إلى أن يُعَدّ Google Calendar**: فالمزوّد الفارغ هو الافتراضي، ومهمة المزامنة تعمل كل ساعة مع ذلك دون أن تجد ما تفعله.
- مهلة الإلغاء الافتراضية ليست إعدادًا؛ بل يُعبَّر عنها لكل قاعدة، أو لكل منتج، أو عبر `aiowc_booking_cancellation_allowed`.
- تحفظ الحجوزات اسم العميل وبريده الإلكتروني وهاتفه مباشرة في صف الحجز، حتى في حجوزات الزوار، وهذه بيانات شخصية للعملاء خارج جداول الطلبات في WooCommerce نفسه، ويجب أن تشملها سياسة الاحتفاظ بالبيانات.
