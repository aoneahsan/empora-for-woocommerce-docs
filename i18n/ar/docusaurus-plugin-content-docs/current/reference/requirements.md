---
id: requirements
title: المتطلبات والتوافق
description: "الإصدارات التي يحتاج إليها Empora: WordPress 6.6 وWooCommerce 8.0 وPHP 8.1 أو أحدث، ودعم HPOS والمواقع المتعددة والمتصفحات، وملاحظات الاستضافة."
keywords:
  - empora requirements
  - woocommerce hpos compatible
  - php 8.1 woocommerce
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# المتطلبات والتوافق

## الإصدارات الدنيا {#minimum-versions}

| المكوّن | الحد الأدنى | ملاحظات |
|---|---|---|
| WordPress | {compatibility.wordpressMinimum} | يُرجى مراجعة ترويسة الإضافة لمعرفة الإصدار الأدنى. |
| WooCommerce | {compatibility.woocommerceMinimum} | يجب أن يكون مثبّتًا ومفعّلًا. واختُبرت الإضافة حتى الإصدار {compatibility.woocommerceTestedUpTo}. |
| PHP | {compatibility.phpMinimum} | يُوصى بالإصدار 8.2 أو 8.3. |

دون أي من هذه الحدود الدنيا، لا تفعّل الإضافة وحداتها. يتحقق WordPress بنفسه من متطلبات WordPress وPHP قبل أن
يسمح بتفعيل الإضافة؛ أما WooCommerce فتتحقق منه Empora عند التحميل، وغياب WooCommerce أو قِدم إصداره يُبقي Empora
خاملة مع إشعار في لوحة الإدارة، بدلًا من تعطيل الموقع.

## HPOS (تخزين الطلبات عالي الأداء) {#hpos-high-performance-order-storage}

تعلن Empora **توافقها الكامل مع HPOS**. ويمكن تشغيل تخزين الطلبات عالي الأداء في WooCommerce مع Empora معًا؛ فالإضافة تستخدم واجهات WooCommerce البرمجية للبيانات (CRUD)، لا الوصول المباشر إلى بيانات post-meta، حيثما تعلق الأمر ببيانات الطلبات. ويمكنك التأكد من ذلك في **WooCommerce، ثم الحالة**، حيث تُدرج Empora نفسها متوافقة مع HPOS.

## ملاحظات الاستضافة {#hosting-notes}

- يجب السماح باتصالات **HTTPS الصادرة**، لتصل الإضافة إلى خادم التراخيص والتحديثات من أجل التفعيل والتحقق.
- تكفي استضافة WooCommerce القياسية (PHP {compatibility.phpMinimum} أو أحدث، مع MySQL أو MariaDB). ولا تحتاج النواة إلى امتدادات PHP خاصة، لكن بعض الوحدات التي تنشئ صورًا أو رموزًا شريطية تعمل أفضل حين تتوفر امتدادات الصور الشائعة.
- في الكتالوجات الكبيرة، يُرجى منح PHP ذاكرة كافية للعمليات المجمّعة (تعديل المنتجات بالجملة، واستيراد المنتجات وتصديرها).

## المواقع المتعددة (Multisite) {#multisite}

تعمل Empora على موقع مفرد قياسي. وعلى شبكة WordPress متعددة المواقع (Multisite)، تُفعَّل لكل موقع على حدة كأي إضافة لـ WooCommerce، ويعتمد احتساب المواقع في الترخيص على عنوان URL للموقع.

## دعم المتصفحات (لوحة الإدارة) {#browser-support-admin}

لوحة الإدارة تطبيق React حديث، وتستهدف المتصفحات الحديثة دائمة التحديث (أحدث إصدارات Chrome وFirefox وSafari وEdge).

## ذات صلة {#related}

- [التثبيت](/getting-started/installation)
- [البنية](/reference/architecture)
