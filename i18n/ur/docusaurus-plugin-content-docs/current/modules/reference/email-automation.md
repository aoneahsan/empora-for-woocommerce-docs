---
id: email-automation
title: "ای میل اور آٹومیشنز"
description: "آرڈر کی ای میلز کے ٹیمپلیٹس اپنی مرضی سے ڈھالیں، اور ایسے ورک فلو چلائیں جو آرڈر، گاہک، کارٹ اور اسٹاک کے واقعات پر قواعد، وقفوں اور اعمال کے ساتھ جواب دیں۔"
keywords:
  - woocommerce email templates
  - marketing automation
  - order email workflow
  - email branding
format: md
---
## کیا کرنا ہے {#goal}

اسٹور کے مالکان کو اپنی مرضی کے ای میل ٹیمپلیٹس اور گاہکوں سے رابطے کے لیے خودکار ورک فلو دینا، AutomateWoo کی طرز پر۔

## حق کی کلید {#entitlement-key}

`email_automation`

## دستیاب پلانز {#available-plans}

- Business
- Enterprise

## خصوصیات {#features}

### ای میل ٹیمپلیٹ کا نظام {#email-template-system}

- برانڈ پروفائل کی ترتیب:
  - لوگو، رنگ (بنیادی، ثانوی، متن، پس منظر)
  - ٹائپوگرافی (فونٹ، فوٹر کا متن)
  - سوشل لنکس (Facebook، Twitter، Instagram، LinkedIn، YouTube، Pinterest)
  - حسب ضرورت CSS
- ٹیمپلیٹ ایڈیٹر:
  - موضوع، سرخی، متن (HTML اور سادہ متن)
  - براہِ راست پیش منظر کے ساتھ بدلتے پلیس ہولڈرز
  - ٹیسٹ ای میل بھیجنا
- WooCommerce کی ای میلز کی جگہ لینا:
  - آرڈر کی ای میلز کے لیے اپنے ٹیمپلیٹس استعمال کرنے کا سوئچ
  - آرڈر، گاہک اور سسٹم کی ای میلز کی سہولت

### ورک فلو انجن {#workflow-engine}

- دیکھ کر ورک فلو بنانے کا ایڈیٹر
- ٹرگرز:
  - آرڈر کے واقعات (بنا، زیر عمل، مکمل، منسوخ، رقم واپس، روکا گیا)
  - گاہک کے واقعات (رجسٹر ہوا، پہلا آرڈر)
  - کارٹ چھوڑا گیا
  - دوبارہ اسٹاک میں آیا
- شرائط / قواعد:
  - گاہک کا کردار، آرڈر کا ٹوٹل، کارٹ کا ذیلی ٹوٹل
  - آرڈر میں پروڈکٹ/زمرہ/ٹیگ
  - کرنسی، شپنگ/بلنگ کا ملک
  - پہلی بار کا گاہک، آرڈرز کی تعداد، کل خرچ
  - ملانے کی قسم: سب یا کوئی ایک
- اعمال:
  - ای میل بھیجیں (گاہک، ایڈمن یا اپنی مرضی کا وصول کنندہ)
  - گاہک کا ٹیگ شامل کریں/ہٹائیں
  - گاہک/آرڈر کا نوٹ شامل کریں
  - کوپن بنائیں (فیصد، کارٹ پر مقررہ، پروڈکٹ پر مقررہ)
  - وقفہ (منٹ، گھنٹے، دن)
  - آرڈر کی حالت بدلیں

### چھوڑے ہوئے کارٹس کی بحالی {#abandoned-cart-recovery}

- کارٹس [چھوڑا ہوا کارٹ](/modules/reference/abandoned-cart) ماڈیول سے آتے ہیں، جو انہیں صرف خریدار کی رضامندی سے رکھتا ہے
- بحالی کے ورک فلو کے ٹرگرز
- بحالی کی حالت کی ٹریکنگ

### پس منظر کے کام {#background-jobs}

- `aiowc_ea_run_workflow_action` - وقفے کے بعد عمل چلانا
- `aiowc_ea_cleanup_logs` - روزانہ لاگ کی صفائی (30 دن تک رکھے جاتے ہیں)

## ڈیٹا بیس کے ٹیبلز {#database-tables}

| ٹیبل | مقصد |
| --- | --- |
| `aiowc_email_brand_profile` | برانڈ کے انداز کی کنفیگریشن |
| `aiowc_email_templates` | ای میل ٹیمپلیٹس کا مواد |
| `aiowc_workflows` | ورک فلو کی تعریفیں |
| `aiowc_workflow_logs` | چلنے کی تاریخ |
| `aiowc_ea_abandoned_carts` | کارٹ کی ٹریکنگ |
| `aiowc_workflow_executions` | دہرائے جانے سے بچاؤ کا ریکارڈ |
| `aiowc_ea_suppressions` | وہ پتے جنہوں نے ای میلز بند کروائیں |

## ایڈمن UI {#admin-ui}

### ٹیبز {#tabs}

1. **ٹیمپلیٹس** - برانڈ پروفائل کا ایڈیٹر، ٹیمپلیٹس کی فہرست/ایڈیٹر، پیش منظر
2. **ورک فلوز** - ورک فلوز کی فہرست، ایڈیٹر (ٹرگر، قواعد، اعمال)
3. **لاگز** - فلٹرز اور تفصیل کے ساتھ چلنے کی تاریخ
4. **تشخیص** - سسٹم کی حالت کی جانچ، صفائی کے ٹولز

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

| میتھڈ | اینڈ پوائنٹ | تفصیل |
| --- | --- | --- |
| GET | `/email-automation/overview` | ڈیش بورڈ کے اعداد و شمار |
| GET/PUT | `/email-automation/brand-profile` | برانڈ کی ترتیبات |
| GET | `/email-automation/templates` | ٹیمپلیٹس کی فہرست |
| GET/PUT | `/email-automation/templates/:id` | ایک ٹیمپلیٹ |
| POST | `/email-automation/templates/:id/reset` | طے شدہ پر واپس لائیں |
| GET/POST | `/email-automation/workflows` | ورک فلوز کی فہرست/نیا ورک فلو |
| GET/PUT/DELETE | `/email-automation/workflows/:id` | ایک ورک فلو |
| POST | `/email-automation/workflows/:id/toggle` | آن/آف کریں |
| POST | `/email-automation/workflows/:id/duplicate` | ورک فلو کی نقل |
| GET | `/email-automation/logs` | صفحہ وار لاگز |
| GET | `/email-automation/logs/:id` | ایک لاگ کی تفصیل |
| POST | `/email-automation/preview` | ای میل کے HTML کا پیش منظر |
| POST | `/email-automation/send-test` | ٹیسٹ ای میل بھیجیں |
| GET | `/email-automation/diagnostics` | حالت کی جانچ |
| POST | `/email-automation/cleanup` | دستی صفائی |
| GET/PUT | `/email-automation/settings` | ماڈیول کی ترتیبات پڑھیں اور بدلیں |
| GET | `/email-automation/triggers`, `/rules`, `/actions`, `/placeholders` | ورک فلو ایڈیٹر کیا کچھ پیش کر سکتا ہے |

## فائلوں کی ترتیب {#file-structure}

```
includes/Modules/EmailAutomation/
├── EmailAutomationModule.php
├── Schema/          tables and the default templates
├── DTO/             BrandProfile, EmailTemplate, Workflow, WorkflowLog
├── Repository/      brand profile, templates, workflows, logs
├── Service/         rendering, placeholders, triggers, rules, actions, engine
├── Rest/            routes and their endpoints
└── Jobs/            WorkflowRunnerJob, LogCleanupJob
```

## نگرانی کے ایونٹس {#observability-events}

| ایونٹ | خصوصیات |
| --- | --- |
| `email_template_updated` | templateKey |
| `email_test_sent` | templateKey, recipient |
| `workflow_created` | triggerType, actionsCount |
| `workflow_toggled` | workflowId, enabled |
| `workflow_trigger_fired` | triggerType, workflowId |
| `workflow_action_executed` | actionType, success |
| `abandoned_cart_detected` | cartTotal, hasEmail |
