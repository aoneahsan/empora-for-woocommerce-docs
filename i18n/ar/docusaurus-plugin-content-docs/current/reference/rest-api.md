---
id: rest-api
title: "مسارات REST الداخلية: اللوحة والإضافة"
sidebar_label: "واجهة REST API"
description: "مسارات الحساب في لوحة تحكم Empora، ونطاق الأسماء الداخلي aiowc/v1 في الإضافة، للرجوع إليها، ومكان الواجهة البرمجية العامة لبرامجك النصية."
keywords:
  - empora rest api
  - woocommerce plugin rest
  - laravel api
  - empora public api
sidebar_position: 3
---

# واجهة REST API

تتيح Empora واجهتَي REST: **واجهة API الخلفية للحسابات والفوترة** (Laravel)، و**مساحة أسماء REST الداخلية في الإضافة** (WordPress).

:::note لمن هذه الصفحة
هذه ملاحظات مرجعية للمطورين ومنفّذي التكامل. ولا تتطلب إدارة المتجر اليومية استدعاء هذه المسارات مباشرة، فواجهة الإدارة ولوحة التحكم تتوليان ذلك نيابةً عنك.
:::

## واجهة API الخلفية للحسابات (Laravel) {#backend-account-api-laravel}

العنوان الأساسي: `https://empora-api.aoneahsan.com/api`. وكل المسارات مُرقّمة بالإصدار `v1`.

:::tip لنصوصك البرمجية، واجهة API العامة هي الخيار
المسارات في هذا القسم تخدم لوحة تحكم Empora، وتحتاج إلى تسجيل الدخول الخاص بها. ولقراءة تراخيصك ومواقعك وخطتك
واتصالات متاجرك من نص برمجي أو مساعد أو خادمك الخاص، يُرجى استخدام [واجهة API العامة](../developers/api.md) مع
[مفتاح وصول](../developers/access-keys.md). وهي موثقة مسارًا مسارًا، وموصوفة بمواصفة OpenAPI، ولا تصل إلا إلى ما
مُنح للمفتاح.
:::

### المصادقة {#auth}

يكون تسجيل الدخول إلى لوحة التحكم عبر Google، ولا يوجد تسجيل دخول بالبريد الإلكتروني وكلمة المرور.

| الطريقة | المسار | الغرض |
|---|---|---|
| `POST` | ⁦`/v1/auth/google`⁩ | تسجيل الدخول عبر Google. |
| `POST` | ⁦`/v1/auth/logout`⁩ | إنهاء جلسة تسجيل الدخول هذه. |
| `GET` | ⁦`/v1/auth/user`⁩ | الملف الشخصي للمستخدم الحالي. |
| `PATCH` | ⁦`/v1/auth/user`⁩ | تحديث الملف الشخصي. |

### التراخيص (ضمن نطاق الحساب، تتطلب رمزًا) {#licenses-account-scoped-token-required}

| الطريقة | المسار | الغرض |
|---|---|---|
| `GET` | ⁦`/v1/user/licenses`⁩ | سرد تراخيصك. |
| `GET` | ⁦`/v1/user/licenses/{id}`⁩ | ترخيص واحد ومواقعه المرتبطة. |
| `POST` | ⁦`/v1/user/licenses/{id}/deactivate-site`⁩ | تحرير موقع مرتبط. |

### الاشتراك (يتطلب رمزًا) {#subscription-token-required}

| الطريقة | المسار | الغرض |
|---|---|---|
| `GET` | ⁦`/v1/user/subscription`⁩ | حالة الاشتراك الحالية: الخطة، والحالة، وتاريخ التجديد. |

:::note الدفع يتم عبر موقع حساب Empora
مساحة أسماء REST هذه في الإضافة لا تستقبل مدفوعات. تُشترى الخطة عبر [صفحة أسعار Empora](/pricing)،
التي تفتح صفحة الدفع المستضافة لدى Polar. ونقطة الاشتراك أعلاه تعرض الخطة الناتجة لحسابك وحالتها،
فيمكن التحقق مما يستحقه الترخيص.
:::

### التحديثات وفحص الحالة {#updates--health}

| الطريقة | المسار | الغرض |
|---|---|---|
| `GET` | ⁦`/v1/updates/check`⁩ | التحقق من تحديثات النسخة المميزة من الإضافة. |
| `GET` | ⁦`/health`⁩ | التأكد من أن الخدمة تعمل. |
| `GET` | ⁦`/health/detailed`⁩ | حالة تفصيلية (بحدّ في عدد الطلبات). |

أما **نقاط الترخيص المخصصة للإضافة** (⁦`/v1/licenses/activate`⁩، و⁦`/validate`⁩، و⁦`/deactivate`⁩) فموثقة منفصلة في [مرجع واجهة API للتراخيص](/reference/license-api).

## واجهة REST الداخلية في الإضافة (WordPress) {#plugin-internal-rest-wordpress}

داخل WordPress، تسجّل الإضافة مسارات تحت مساحة الأسماء **`aiowc/v1`**. وتضيف كل وحدة مفعّلة نقاط نهاية خاصة بها، تستهلكها لوحة الإدارة المبنية بـ React. فمثلًا، تتيح وحدة البريد الإلكتروني والأتمتة مسارات مثل:

```
GET    /wp-json/aiowc/v1/email-automation/overview
GET    /wp-json/aiowc/v1/email-automation/templates
POST   /wp-json/aiowc/v1/email-automation/templates
GET    /wp-json/aiowc/v1/email-automation/workflows
POST   /wp-json/aiowc/v1/email-automation/workflows/{id}/toggle
POST   /wp-json/aiowc/v1/email-automation/send-test
GET    /wp-json/aiowc/v1/email-automation/diagnostics
```

تستخدم هذه المسارات الداخلية مصادقة WordPress عبر nonce وملفات تعريف الارتباط، وتتحقق من صلاحية `manage_woocommerce`. وهي موجودة لخدمة واجهة الإدارة، والمجموعة الفعلية منها تتوقف على الوحدات المفعّلة.

## ذات صلة {#related}

- [Empora للمطورين](../developers/index.md): واجهة API العامة، والمساعدون، وWebhooks، والتحقق بخطوتين
- [واجهة API للتراخيص](/reference/license-api)
- [البنية](/reference/architecture)
