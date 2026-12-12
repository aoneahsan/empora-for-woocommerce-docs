---
id: email-automation
title: "البريد الإلكتروني والأتمتة"
description: "تخصيص قوالب رسائل المعاملات، وتشغيل مسارات عمل تستجيب لأحداث الطلبات والعملاء والسلات والمخزون، بقواعد وفترات تأخير وإجراءات."
keywords:
  - woocommerce email templates
  - marketing automation
  - order email workflow
  - email branding
format: md
---
## الهدف {#goal}

تزويد أصحاب المتاجر بقوالب بريد إلكتروني قابلة للتخصيص، ومسارات عمل مؤتمتة للتفاعل مع العملاء، على غرار AutomateWoo.

## مفتاح الاستحقاق {#entitlement-key}

`email_automation`

## الخطط المتاحة {#available-plans}

- Professional
- Business
- Enterprise

## الميزات {#features}

### نظام قوالب البريد الإلكتروني {#email-template-system}

- تخصيص ملف العلامة التجارية:
  - الشعار، والألوان (الأساسي، والثانوي، والنص، والخلفية)
  - الخطوط (عائلة الخط، ونص التذييل)
  - روابط التواصل الاجتماعي (Facebook، وTwitter، وInstagram، وLinkedIn، وYouTube، وPinterest)
  - CSS مخصص
- محرر القوالب:
  - سطر الموضوع، والعنوان، والمتن (HTML + نص عادي)
  - عناصر نائبة ديناميكية مع معاينة مباشرة
  - إرسال رسالة تجريبية
- تجاوز رسائل WooCommerce:
  - مفتاح لاستخدام قوالب مخصصة لرسائل المعاملات
  - دعم رسائل الطلبات والعملاء والنظام

### محرك مسارات العمل {#workflow-engine}

- منشئ مرئي لمسارات العمل
- المشغّلات:
  - أحداث الطلبات (الإنشاء، وقيد التنفيذ، والاكتمال، والإلغاء، والاسترداد، وقيد الانتظار)
  - أحداث العملاء (التسجيل، والطلب الأول)
  - ترك السلة
  - العودة إلى المخزون
- الشروط/القواعد:
  - دور العميل، وإجمالي الطلب، والمجموع الفرعي للسلة
  - منتج/فئة/وسم في الطلب
  - العملة، وبلد الشحن/الفوترة
  - عميل لأول مرة، وعدد الطلبات، وإجمالي الإنفاق
  - نوع المطابقة: ALL أو ANY
- الإجراءات:
  - إرسال بريد إلكتروني (إلى العميل، أو المسؤول، أو مستلم مخصص)
  - إضافة وسم للعميل أو إزالته
  - إضافة ملاحظة للعميل أو للطلب
  - إنشاء قسيمة (نسبة مئوية، أو مبلغ ثابت للسلة، أو مبلغ ثابت للمنتج)
  - تأخير (دقائق، أو ساعات، أو أيام)
  - تغيير حالة الطلب

### استرداد السلات المتروكة {#abandoned-cart-recovery}

- اكتشاف تلقائي للسلات (بعد 60 دقيقة فأكثر من عدم النشاط)
- تتبع السلات بالجلسة والمستخدم والبريد الإلكتروني
- مشغّلات لمسارات عمل الاسترداد
- تتبع حالة الاسترداد

### المهام في الخلفية {#background-jobs}

- `aiowc_ea_detect_abandoned_carts`: كل 15 دقيقة
- `aiowc_ea_run_workflow_action`: تنفيذ الإجراءات المؤجلة
- `aiowc_ea_cleanup_logs`: تنظيف يومي للسجلات (احتفاظ لمدة 30 يومًا)

## جداول قاعدة البيانات {#database-tables}

| الجدول | الغرض |
| --- | --- |
| `aiowc_email_brand_profile` | إعدادات تنسيق العلامة التجارية |
| `aiowc_email_templates` | محتوى قوالب البريد الإلكتروني |
| `aiowc_workflows` | تعريفات مسارات العمل |
| `aiowc_workflow_logs` | سجل التنفيذ |
| `aiowc_abandoned_carts` | تتبع السلات |
| `aiowc_workflow_executions` | تتبع منع التكرار (idempotency) |

## واجهة الإدارة {#admin-ui}

### علامات التبويب {#tabs}

1. **القوالب**: محرر ملف العلامة التجارية، وقائمة القوالب ومحررها، والمعاينة
2. **مسارات العمل**: قائمة مسارات العمل، والمنشئ المرئي (المشغّل، والقواعد، والإجراءات)
3. **السجلات**: سجل التنفيذ مع عوامل التصفية وعرض التفاصيل
4. **التشخيص**: فحوص سلامة النظام، وأدوات التنظيف

## نقاط نهاية REST API {#rest-api-endpoints}

| الطريقة | نقطة النهاية | الوصف |
| --- | --- | --- |
| GET | ⁦`/email-automation/overview`⁩ | إحصاءات لوحة المعلومات |
| GET/PUT | ⁦`/email-automation/brand-profile`⁩ | إعدادات العلامة التجارية |
| GET | ⁦`/email-automation/templates`⁩ | سرد القوالب |
| GET/PUT | ⁦`/email-automation/templates/:id`⁩ | قالب واحد |
| POST | ⁦`/email-automation/templates/:id/reset`⁩ | إعادة القالب إلى الافتراضي |
| GET/POST | ⁦`/email-automation/workflows`⁩ | سرد مسارات العمل وإنشاؤها |
| GET/PUT/DELETE | ⁦`/email-automation/workflows/:id`⁩ | مسار عمل واحد |
| POST | ⁦`/email-automation/workflows/:id/toggle`⁩ | تفعيل/تعطيل |
| POST | ⁦`/email-automation/workflows/:id/duplicate`⁩ | استنساخ مسار عمل |
| GET | ⁦`/email-automation/logs`⁩ | السجلات مقسّمة على صفحات |
| GET | ⁦`/email-automation/logs/:id`⁩ | تفاصيل سجل واحد |
| POST | ⁦`/email-automation/preview`⁩ | معاينة HTML الخاص بالرسالة |
| POST | ⁦`/email-automation/send-test`⁩ | إرسال رسالة تجريبية |
| GET | ⁦`/email-automation/diagnostics`⁩ | فحوص السلامة |
| POST | ⁦`/email-automation/cleanup`⁩ | تنظيف يدوي |

## بنية الملفات {#file-structure}

```
includes/Modules/EmailAutomation/
├── EmailAutomationModule.php
├── Schema/DatabaseSchema.php
├── DTO/
│   ├── BrandProfile.php
│   ├── EmailTemplate.php
│   ├── Workflow.php
│   ├── WorkflowAction.php
│   ├── WorkflowRule.php
│   └── WorkflowLog.php
├── Repository/
│   ├── BrandProfileRepository.php
│   ├── EmailTemplateRepository.php
│   ├── WorkflowRepository.php
│   ├── WorkflowLogRepository.php
│   └── AbandonedCartRepository.php
├── Service/
│   ├── EmailRenderer.php
│   ├── TemplateOverrideService.php
│   ├── PlaceholderResolver.php
│   ├── TriggerRegistry.php
│   ├── RuleEvaluator.php
│   ├── ActionExecutor.php
│   ├── WorkflowEngine.php
│   ├── IdempotencyService.php
│   ├── AbandonedCartDetector.php
│   └── DiagnosticsService.php
├── Rest/EmailAutomationRest.php
├── Frontend/EmailPreviewHandler.php
└── Jobs/
    ├── AbandonedCartDetectorJob.php
    ├── WorkflowRunnerJob.php
    └── LogCleanupJob.php
```

## أحداث المراقبة {#observability-events}

| الحدث | الخصائص |
| --- | --- |
| `email_template_updated` | templateKey |
| `email_test_sent` | templateKey, recipient |
| `workflow_created` | triggerType, actionsCount |
| `workflow_toggled` | workflowId, enabled |
| `workflow_trigger_fired` | triggerType, workflowId |
| `workflow_action_executed` | actionType, success |
| `abandoned_cart_detected` | cartTotal, hasEmail |
