---
id: api
title: "واجهة Empora البرمجية: المسارات والأمثلة"
sidebar_label: "واجهة Empora البرمجية (API)"
description: "كل مسار في واجهة Empora البرمجية مع أمثلة curl واستجابات حقيقية: قراءة التراخيص والمواقع والخطة واتصالات المتاجر، وإلغاء تفعيل موقع، وإعادة تسمية اتصال."
sidebar_position: 3
keywords:
  - empora api
  - empora rest api
  - woocommerce licence api
  - empora openapi
  - deactivate licence site api
last_update:
  date: 2026-11-21
---

# واجهة Empora البرمجية (API)

**تقرأ واجهة Empora البرمجية تراخيصك أنت، والمواقع المفعّلة عليها، وخطتك، واتصالات متاجرك، وتُجري تغييرين: إلغاء تفعيل موقع، وإعادة تسمية اتصال.** ويمكن طلب فصل متجر، فينتظر الطلب حينها موافقتك في Empora. وعنوانها:

```text
https://empora-api.aoneahsan.com/api/v1
```

كل مسار أدناه يرد بصيغة JSON، ولا يصل إلا إلى الحساب الذي يتبعه المفتاح. وأي سجل في حساب شخص آخر يُرد عليه بـ `404`، لا بـ `403` أبدًا، فلا يستطيع المفتاح حتى أن يعرف بوجوده.

والوصف المقروء آليًا هو [⁦`/api/v1/openapi.json`⁩](https://empora-api.aoneahsan.com/api/v1/openapi.json) (بمواصفة OpenAPI 3.1، وأيضًا بصيغة [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md)). ولا يحتاج إلى مفتاح، ويُبنى من القائمة نفسها التي تُبنى منها المسارات، فإن ورد في هذه الصفحة مسار غير موجود هناك، فالخطأ في هذه الصفحة.

## مصادقة الطلبات {#signing-requests}

يُرسل [مفتاح الوصول](./access-keys.md) كرمز Bearer:

```bash
export EMPORA_KEY='em_pat_…'

curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

ويكون الرد `401` إن كان المفتاح غائبًا أو مُزالًا أو منتهي الصلاحية أو مكتوبًا خطأً:

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Send an access key as a bearer token: Authorization: Bearer em_pat_…"
  }
}
```

لا تقبل واجهة API إلا المفاتيح. فتسجيل دخول متصفحك إلى لوحة التحكم لا يعمل هنا، ولا مفتاح الترخيص كذلك.

## ما يعود في الرد {#what-comes-back}

العنصر الواحد يعود داخل `data`:

```json
{ "success": true, "data": { "id": 4182, "plan": "professional" } }
```

والقائمة تعود مصفوفةً داخل `data`، مع مؤشر الصفحة التالية في `meta`:

```json
{ "success": true, "data": [ { "id": 4182 } ], "meta": { "next_cursor": null } }
```

والتواريخ بصيغة ISO 8601 مع فارق التوقيت، مثل `2026-11-21T09:14:03+00:00`. والحقل الذي لا قيمة له يكون `null`، ولا يغيب أبدًا: فكل رد يخص جزءًا ما يحمل الحقول نفسها.

## الأخطاء {#errors}

لكل الأخطاء الشكل نفسه:

```json
{
  "success": false,
  "error": {
    "code": "SCOPE_REQUIRED",
    "message": "This key was not given that. Make a new key and tick it.",
    "details": { "scope": "stores:write" }
  }
}
```

| رمز الحالة | `code` | متى |
|---|---|---|
| 401 | `UNAUTHENTICATED` | لا يوجد مفتاح، أو المفتاح مُزال أو منتهي الصلاحية أو ليس مفتاحًا حقيقيًا |
| 403 | `SCOPE_REQUIRED` | لم يُمنح المفتاح التحديد الذي يحتاج إليه هذا المسار، ويسمّيه `details.scope` |
| 404 | `NOT_FOUND` | لا يوجد في حسابك شيء بهذا المعرّف |
| 422 | `VALIDATION_FAILED` | أحد المعاملات أو محتوى الطلب غير صحيح، ويوضح `details` أيّها |
| 422 | `INVALID_CURSOR` | المؤشر ليس مما أعطته Empora لهذه القائمة، أو مضى عليه أكثر من 15 دقيقة |
| 429 | `DAILY_REQUEST_LIMIT` | استُنفدت طلبات اليوم في خطتك |
| 429 | `TOO_MANY_REQUESTS` | أكثر من 120 طلبًا في دقيقة واحدة من عنوان واحد |

يُعتمد على `code` لا على `message`. فالرموز تبقى ثابتة، أما الرسائل فمكتوبة للناس وقد تُعاد صياغتها.

## صفحات النتائج {#pages-of-results}

تأتي القوائم الأحدث أولًا، 20 عنصرًا في الصفحة. ويمكن طلب ما يصل إلى 50 عبر `limit`. وعندما يكون `meta.next_cursor` نصًا، يُعاد إرساله في `cursor` للحصول على الصفحة التالية؛ وعندما يكون `null`، فهذه هي الصفحة الأخيرة.

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?limit=50&cursor=$NEXT" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

يدوم المؤشر 15 دقيقة ويخص قائمة واحدة. ولا يمكن استخدامه لقائمة أخرى، ولا قراءة ما يحمله.

## حدود معدل الطلبات {#rate-limits}

كل استدعاء يُجرى بمفتاح صالح يُحتسب ضمن **الطلبات في اليوم** في خطتك، بما في ذلك الاستدعاء المرفوض لغياب تحديد. ويبدأ العد من جديد عند منتصف الليل بتوقيت UTC. ويحمل كل رد:

| الترويسة | ما تحمله |
|---|---|
| `RateLimit-Limit` | عدد الطلبات في اليوم في خطتك |
| `RateLimit-Remaining` | ما تبقى منها اليوم |
| `RateLimit-Reset` | الثواني المتبقية حتى منتصف الليل بتوقيت UTC |

وبعد تجاوز الحد، يكون الرد `429` مع `Retry-After` بالثواني و`details.resets_at`. لا تُفرض أي رسوم، ولا يوضع شيء في قائمة انتظار: يُعاد الاستدعاء بعد إعادة الضبط. والأرقام الخاصة بكل خطة في [الحدود في كل خطة](./index.md#limits-on-each-plan).

## حسابك {#your-account}

### `GET /account` {#get-account}

اسمك، وخطتك، وما يُسمح لهذا المفتاح بفعله، واستخدام اليوم من حدود خطتك. ويمكن لأي مفتاح استدعاؤه. والرد معروض في [التحقق مما يستطيعه المفتاح](./access-keys.md#checking-what-a-key-can-do).

## التراخيص {#licences}

يتطلب **التراخيص، القراءة** (`licences:read`).

### `GET /licences` {#get-licences}

تراخيصك، الأحدث أولًا.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 4182,
      "plan": "professional",
      "status": "active",
      "expires_at": "2027-11-21T09:14:03+00:00",
      "max_sites": 1,
      "active_sites": 1,
      "created_at": "2025-11-21T09:12:40+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

يأخذ الحقل `status` إحدى القيم: `active` أو `expired` أو `suspended` أو `revoked`. ويكون `expires_at` بقيمة `null` للترخيص الذي لا تنتهي صلاحيته. ويعدّ `active_sites` المواقع المفعّلة عليه الآن. ولا يرد مفتاح الترخيص نفسه في أي رد أبدًا.

### `GET /licences/{id}` {#get-licence}

ترخيص واحد، بالشكل نفسه.

## المواقع {#sites}

تتطلب القراءة **المواقع، القراءة** (`sites:read`).

### `GET /sites` {#get-sites}

أين فُعّلت تراخيصك، الأحدث أولًا. وتُضاف `licence_id` لعرض مواقع ترخيص واحد فقط.

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?licence_id=4182" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 9031,
      "licence_id": 4182,
      "site_url": "https://shop.example.com",
      "site_name": "Harbour Tea Co.",
      "wp_version": "6.8.3",
      "wc_version": "10.3.0",
      "plugin_version": "1.0.0",
      "is_active": true,
      "activated_at": "2026-02-03T11:20:15+00:00",
      "last_validated_at": "2026-11-21T06:00:02+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

الإصدارات هي التي أبلغت عنها الإضافة في آخر مرة تواصلت فيها مع الخادم، لذا قد تتأخر يومًا عن متجرك.

### `POST /sites/{id}/deactivate` {#deactivate-site}

يتطلب **المواقع، إلغاء تفعيل موقع** (`sites:write`). يحرّر مكان الموقع في ترخيصه، تمامًا مثل **إلغاء التفعيل** في لوحة التحكم. وتتوقف الإضافة على ذلك الموقع عن التحقق مقابل هذا الترخيص حتى يُفعَّل مرة أخرى. ولا تُمسّ بيانات المتجر نفسه.

```bash
curl -s -X POST https://empora-api.aoneahsan.com/api/v1/sites/9031/deactivate \
  -H "Authorization: Bearer $EMPORA_KEY"
```

والرد هو الموقع مع ⁦`"is_active": false`⁩. وإلغاء تفعيل موقع غير مفعّل أصلًا لا يغيّر شيئًا، ويعيد الرد نفسه.

## الخطة والفوترة {#plan}

### `GET /plan` {#get-plan}

يتطلب **الخطة والفوترة، القراءة** (`plan:read`).

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/plan \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "plan": "professional",
    "status": "active",
    "current_period_end": "2026-12-21T09:14:03+00:00",
    "cancel_at_period_end": false,
    "pending_plan": null
  }
}
```

والحساب الذي ليست له خطة مدفوعة يرد بـ ⁦`"status": "none"`⁩ مع خطته، وهي عادةً `free`. ويسمّي `pending_plan` تغييرًا في الخطة مجدولًا ليسري لاحقًا، ويكون `null` إن لم يوجد. ولا تكون بيانات البطاقة هنا أبدًا؛ فهي لدى Polar.

## اتصالات المتاجر {#stores}

تتطلب القراءة **اتصالات المتاجر، القراءة** (`stores:read`).

### `GET /stores` {#get-stores}

المتاجر المرتبطة بلوحة التحكم، الأحدث أولًا.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/stores \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 311,
      "name": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "status": "connected",
      "last_sync_at": "2026-11-21T08:00:11+00:00",
      "last_sync_status": "ok",
      "totals": { "orders": 12, "revenue": 340.5 },
      "created_at": "2026-03-14T16:41:09+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

يحمل `totals` الأرقام الملخّصة التي تعرضها صفحة «نظرة عامة» لذلك المتجر، أرقامًا فقط و20 منها على الأكثر، ويكون `null` قبل أول مزامنة. وتتوقف الأرقام الظاهرة على ما أبلغ عنه المتجر. ولا يمكن لاسم أو بريد إلكتروني أو أي شيء آخر عن متسوق أن ينتقل في هذا الحقل: فكل ما ليس رقمًا يُحذف. ولا ترد مفاتيح WooCommerce التي تحتفظ بها Empora للاتصال في أي رد أبدًا.

### `GET /stores/{id}` {#get-store}

اتصال متجر واحد، بالشكل نفسه.

### `PATCH /stores/{id}` {#rename-store}

يتطلب **اتصالات المتاجر، إعادة تسمية اتصال** (`stores:write`). لا يتغيّر إلا الاسم في Empora؛ ولا يُمسّ المتجر نفسه.

```bash
curl -s -X PATCH https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "Harbour Tea, wholesale"}'
```

يتكوّن الاسم من 1 إلى 120 حرفًا، وتُزال منه أي شيفرة HTML. والرد هو الاتصال باسمه الجديد.

### `DELETE /stores/{id}` {#disconnect-store}

يتطلب **اتصالات المتاجر، فصل متجر** (`stores:delete`). وهذا لا يفصل شيئًا، بل يطلب الفصل، ويرد بـ `202` مع رابط موجّه إليك:

```bash
curl -s -X DELETE https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "ref": "rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "status": "waiting",
    "kind": "store",
    "asked_by": "Monthly sales sheet",
    "preview": {
      "store": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "connected_at": "2026-03-14T16:41:09+00:00"
    },
    "confirm_url": "https://empora.aoneahsan.com/dashboard/confirm/rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "expires_at": "2026-11-21T09:24:03+00:00",
    "note": "Nothing happens unless you say yes here."
  }
}
```

## الإزالة تنتظر موافقتك {#removals-wait-for-you}

الإزالة التي يطلبها مفتاح أو مساعد ليست إلا طلبًا. يُفتح `confirm_url` مع تسجيل الدخول إلى Empora، وتُقرأ تفاصيل ما يُحذف وما يبقى:

- **ما يُحذف:** الاتصال بين ذلك المتجر ولوحة التحكم، ومفاتيح WooCommerce التي تحتفظ بها Empora له (تُحذف نهائيًا)، وإجمالياته في «نظرة عامة».
- **ما يبقى:** متجرك، بطلباته وعملائه ومنتجاته؛ وإضافة Empora عليه؛ وترخيصك.

ثم يكون الاختيار بين **فصل** و**الإبقاء عليه متصلًا**. ولا يستطيع المفتاح ولا المساعد أن يجيب نيابةً عنك. ويدوم الطلب 10 دقائق، تنتهي بعدها صلاحيته ولا يتغيّر شيء. وتظهر الطلبات التي ما زالت تنتظر أيضًا أعلى صفحة التطبيقات الأخرى.

### `GET /removals/{ref}` {#get-removal}

يبيّن ما إذا كان طلبٌ قدّمه هذا الحساب قد لقي ردًا. ويمكن لأي مفتاح استدعاؤه.

| `status` | المعنى |
|---|---|
| `waiting` | لم يرد أحد بعد، ولم تنقضِ الدقائق الـ10 |
| `done` | جاءت موافقتك، وفُصل المتجر |
| `kept` | جاء رفضك، ولم يتغيّر شيء |
| `gone` | جاءت موافقتك، لكن الاتصال كان قد زال بالفعل |
| `expired` | لم يرد أحد خلال 10 دقائق، ولم يتغيّر شيء |

## ما لا تقدّمه واجهة API أبدًا {#what-the-api-never-serves}

- مفاتيح الترخيص، ومفاتيح WooCommerce التي وراء اتصال المتجر.
- أي شيء عن متسوقيك أو طلباتك. فهي موجودة في متجرك، ولا مسار في واجهة API يصل إليها.
- بيانات البطاقات أو تسجيل دخولك عبر Google.
- تراخيص أي شخص آخر أو مواقعه أو متاجره.
- أي تغيير في الحساب يتجاوز التغييرات الثلاثة في هذه الصفحة: لا ترخيص جديد، ولا تغيير للخطة، ولا حذف للحساب.
