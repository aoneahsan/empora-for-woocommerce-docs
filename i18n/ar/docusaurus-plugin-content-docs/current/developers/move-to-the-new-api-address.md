---
id: move-to-the-new-api-address
title: "الانتقال إلى العنوان الجديد للواجهة البرمجية"
sidebar_label: "العنوان الجديد للواجهة البرمجية"
description: "أصبحت واجهة Empora البرمجية على api.emporacommerce.com، ولا يزال العنوان القديم يستجيب. ما الذي تغيّره في متاجرك وبرامجك النصية ومساعديك، ومتى."
sidebar_position: 8
keywords:
  - empora api address
  - empora-api.aoneahsan.com
  - api.emporacommerce.com
last_update:
  date: 2026-12-24
---

# الانتقال إلى العنوان الجديد للواجهة البرمجية

**في 24 ديسمبر 2026 انتقلت واجهة Empora البرمجية إلى `https://api.emporacommerce.com`.** لا يزال العنوان السابق `https://empora-api.aoneahsan.com` يستجيب لكل طلب، لذلك يحتفظ المتجر الذي أعددته الشهر الماضي بترخيصه وتحديثاته اليوم.

ننوي إيقاف العنوان القديم يومًا ما. لن يحدث ذلك إلا بعد شهر كامل لا يستخدمه فيه أحد. وحتى ذلك الحين تخبرك لوحة التحكم إن كان شيء لديك لا يزال يستخدمه.

## ما الذي يتغير {#what-changes}

| مكان الاستخدام | العنوان القديم | العنوان الجديد |
|---|---|---|
| الواجهة البرمجية | `https://empora-api.aoneahsan.com/api/v1` | `https://api.emporacommerce.com/api/v1` |
| المساعدون (MCP) | `https://empora-api.aoneahsan.com/mcp` | `https://api.emporacommerce.com/mcp` |
| فحوص الترخيص والتحديثات في الإضافة | `https://empora-api.aoneahsan.com/api` | `https://api.emporacommerce.com/api` |

تبقى مفاتيح الترخيص ومفاتيح الوصول وأسرار الويب هوك كما هي. ولا يتغير الويب هوك أيضًا: Empora هي التي تتصل بك، وتوقّع كل رسالة بالطريقة نفسها.

## متاجرك {#stores}

حدِّث إضافة Empora. الإصدار التالي للإصدار 1.0.0 يستخدم العنوان الجديد من تلقاء نفسه، ولا يوجد ما تكتبه. إذا كان ملف `wp-config.php` لديك يحدد `AIOWC_LICENSE_API_URL`، فغيِّره إلى `https://api.emporacommerce.com/api`.

إذا كان جدار الحماية يعمل بقائمة عناوين مسموح بها، فأضف إليها `api.emporacommerce.com`. أبقِ العنوان القديم في القائمة حتى تُحدَّث كل المتاجر.

## برامجك النصية {#scripts}

غيِّر العنوان وأبقِ المفتاح:

```bash
curl https://api.emporacommerce.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

## مساعدوك {#assistants}

افصل Empora في Claude أو ChatGPT أو Claude Code أو Cursor، ثم صِله من جديد باستخدام `https://api.emporacommerce.com/mcp`. تجد خطوات كل منها في [المساعدون](./assistants.md#connecting).

## كيف أعرف أن الأمر نجح؟ {#check}

تحمل كل استجابة من العنوان القديم ترويسة `Deprecation`، وترويسة `Link` فيها المسار نفسه على العنوان الجديد. لا يرسل العنوان الجديد أيًّا منهما. يختفي الإشعار من لوحة التحكم بعد 30 يومًا من آخر طلب إلى العنوان القديم.
