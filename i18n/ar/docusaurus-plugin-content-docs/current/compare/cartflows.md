---
id: cartflows
title: "الانتقال من CartFlows إلى Empora"
description: "أوجه الاختلاف بين CartFlows وEmpora، بأسعار قرأناها في صفحاتهم بتاريخ 2026-12-08، وخطوات نقل متجر WooCommerce إليها."
sidebar_position: 5
keywords:
  - cartflows alternative
  - move from cartflows
---

منشئ مسارات مبيعات لـ WooCommerce، تضم خطته العليا إلى جانبه إضافة للسلات المتروكة والسلة والقسائم.

**آخر تحقق في 2026-12-08.** <a href="https://cartflows.com/" rel="noopener noreferrer nofollow" target="_blank">يمكنك التحقق من موقعهم بنفسك</a>. وجدول المقارنة جنبًا إلى جنب على [موقع Empora](https://empora.aoneahsan.com/compare/cartflows).

## التكلفة لديهم {#what-it-costs-there}

- **CartFlows Starter: ⁦$99⁩ سنويًا.** موقع واحد. يتجدد بـ ⁦$149⁩ سنويًا. <a href="https://cartflows.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">أين قرأنا هذا</a>.
- **CartFlows Pro: ⁦$199⁩ سنويًا.** 3 مواقع. يتجدد بـ ⁦$299⁩ سنويًا؛ ويُباع أيضًا بـ ⁦$699⁩ لمرة واحدة. <a href="https://cartflows.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">أين قرأنا هذا</a>.
- **CartFlows Suite: ⁦$299⁩ سنويًا.** 30 موقعًا، 6 إضافات. يتجدد بـ ⁦$449⁩ سنويًا؛ ويُباع أيضًا بـ ⁦$999⁩ لمرة واحدة. <a href="https://cartflows.com/pricing/" rel="noopener noreferrer nofollow" target="_blank">أين قرأنا هذا</a>.

أما خطط Empora نفسها ففي [صفحة الأسعار](/pricing).

## مكان كل مهمة في Empora {#where-each-job-goes-in-empora}

| ما تذكره صفحاتهم | وحدة Empora |
|---|---|
| التسعير الديناميكي وخصومات الكميات | [التسعير الديناميكي وخصومات الكميات](/modules/reference/dynamic-pricing) |
| رسائل التذكير بالسلات المتروكة | [رسائل التذكير بالسلات المتروكة](/modules/reference/abandoned-cart) |
| بطاقات الهدايا | [بطاقات الهدايا](/modules/reference/gift-cards) |
| العروض الإضافية عند إتمام الطلب وعروض الترقية | [العروض الإضافية عند إتمام الطلب وعروض الترقية](/modules/reference/upsells) |
| نقاط المكافآت | [نقاط المكافآت](/modules/reference/rewards-points) |
| إتمام الطلب على خطوات (صفحة إتمام الطلب الكلاسيكية) | [إتمام الطلب على خطوات (صفحة إتمام الطلب الكلاسيكية)](/modules/reference/multi-step-checkout) |

## طريقة الانتقال {#moving-across}

لا توجد في Empora أداة لاستيراد إعدادات CartFlows، فتُدخَل الإعدادات من جديد، وحدةً بعد أخرى، ولهذا يكون الانتقال أسلم ما يكون على نسخة اختبار (Staging) من متجرك.

1. حصر ما يستخدمه متجرك من CartFlows: الجدول أعلاه نقطة بداية، والقائمة الكاملة في شاشات الإعدادات لديك.
2. [تثبيت Empora](/getting-started/installation) على نسخة الاختبار.
3. [تفعيل ترخيصك](/getting-started/activating-your-license)، إن احتاجت إحدى المهام إلى وحدة مدفوعة.
4. [تشغيل الوحدات الخاصة بتلك المهام وإعدادها](/modules/configuring-modules)، مع إدخال إعداداتك أولًا بأول.
5. إجراء طلب تجريبي، ثم مراجعة الإجماليات ورسائل البريد الإلكتروني وسجل الطلب.
6. تعطيل CartFlows على نسخة الاختبار، وإجراء طلب تجريبي آخر. وإذا جاءت النتيجة سليمة، تُكرَّر الخطوات نفسها على المتجر الفعلي.

## متى يكون CartFlows الخيار الأنسب {#when-cartflows-is-the-better-choice}

- متجر يعتمد على صفحات الهبوط ومسارات المبيعات: تخطيطات صفحة إتمام الطلب، والعروض الإضافية عند إتمام الطلب، وعروض الترقية بنقرة واحدة، واختبارات A/B المقسّمة موجودة في كل خطط CartFlows في صفحة الأسعار.
- متجر يفضّل الدفع لمرة واحدة: تذكر كلٌّ من Pro وSuite سعرًا لمرة واحدة إلى جانب السعر السنوي.
