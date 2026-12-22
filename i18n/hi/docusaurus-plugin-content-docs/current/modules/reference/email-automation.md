---
id: email-automation
title: "ईमेल और ऑटोमेशन"
description: "लेनदेन वाले ईमेल के टेम्पलेट अपने हिसाब से बनाएं और ऐसे वर्कफ़्लो चलाएं जो ऑर्डर, ग्राहक, कार्ट और स्टॉक की घटनाओं पर नियमों, देरी और एक्शन के साथ काम करें।"
keywords:
  - woocommerce email templates
  - marketing automation
  - order email workflow
  - email branding
format: md
---
## मकसद {#goal}

स्टोर मालिकों को बदले जा सकने वाले ईमेल टेम्पलेट और ग्राहकों से जुड़े रहने के लिए ऑटोमेशन वर्कफ़्लो देना, AutomateWoo की तरह।

## एंटाइटलमेंट कुंजी {#entitlement-key}

`email_automation`

## किन प्लान में मिलता है {#available-plans}

- Business
- Enterprise

## फ़ीचर {#features}

### ईमेल टेम्पलेट सिस्टम {#email-template-system}

- ब्रांड प्रोफ़ाइल:
  - लोगो, रंग (मुख्य, सहायक, टेक्स्ट, बैकग्राउंड)
  - टाइपोग्राफ़ी (फ़ॉन्ट परिवार, फ़ुटर का टेक्स्ट)
  - सोशल लिंक (Facebook, Twitter, Instagram, LinkedIn, YouTube, Pinterest)
  - कस्टम CSS
- टेम्पलेट एडिटर:
  - विषय, शीर्षक, बॉडी (HTML + सादा टेक्स्ट)
  - डायनैमिक प्लेसहोल्डर, लाइव झलक के साथ
  - टेस्ट ईमेल भेजना
- WooCommerce के ईमेल की जगह लेना:
  - लेनदेन वाले ईमेल में कस्टम टेम्पलेट इस्तेमाल करने का स्विच
  - ऑर्डर, ग्राहक और सिस्टम के ईमेल का समर्थन

### वर्कफ़्लो इंजन {#workflow-engine}

- विज़ुअल वर्कफ़्लो बिल्डर
- ट्रिगर:
  - ऑर्डर की घटनाएं (बना, प्रोसेस हो रहा, पूरा, रद्द, रिफ़ंड, होल्ड पर)
  - ग्राहक की घटनाएं (रजिस्टर हुआ, पहला ऑर्डर)
  - कार्ट छोड़ा गया
  - स्टॉक में वापस
- शर्तें/नियम:
  - ग्राहक की भूमिका, ऑर्डर का कुल, कार्ट का उप-योग
  - ऑर्डर में प्रोडक्ट/श्रेणी/टैग
  - मुद्रा, शिपिंग/बिलिंग का देश
  - पहली बार का ग्राहक, ऑर्डर की संख्या, कुल खर्च
  - मिलान का प्रकार: सभी (ALL) या कोई एक (ANY)
- एक्शन:
  - ईमेल भेजना (ग्राहक, एडमिन या अपनी पसंद का पता)
  - ग्राहक का टैग जोड़ना/हटाना
  - ग्राहक/ऑर्डर में नोट जोड़ना
  - कूपन बनाना (प्रतिशत, कार्ट पर तय, प्रोडक्ट पर तय)
  - देरी (मिनट, घंटे, दिन)
  - ऑर्डर की स्थिति बदलना

### छोड़े गए कार्ट की रिकवरी {#abandoned-cart-recovery}

- कार्ट अपने-आप पहचानना (60+ मिनट कोई हलचल नहीं)
- सेशन, उपयोगकर्ता और ईमेल के साथ कार्ट ट्रैकिंग
- रिकवरी वर्कफ़्लो के ट्रिगर
- रिकवरी की स्थिति पर नज़र

### बैकग्राउंड जॉब {#background-jobs}

- `aiowc_ea_detect_abandoned_carts` - हर 15 मिनट
- `aiowc_ea_run_workflow_action` - देरी वाले एक्शन चलाना
- `aiowc_ea_cleanup_logs` - लॉग की रोज़ाना सफ़ाई (30 दिन रखे जाते हैं)

## डेटाबेस टेबल {#database-tables}

| टेबल | काम |
| --- | --- |
| `aiowc_email_brand_profile` | ब्रांड की शैली का कॉन्फ़िगरेशन |
| `aiowc_email_templates` | ईमेल टेम्पलेट का कंटेंट |
| `aiowc_workflows` | वर्कफ़्लो की परिभाषाएं |
| `aiowc_workflow_logs` | चलने का इतिहास |
| `aiowc_abandoned_carts` | कार्ट ट्रैकिंग |
| `aiowc_workflow_executions` | एक ही काम दो बार न हो, इसका हिसाब |

## एडमिन UI {#admin-ui}

### टैब {#tabs}

1. **टेम्पलेट** - ब्रांड प्रोफ़ाइल एडिटर, टेम्पलेट की सूची/एडिटर, झलक
2. **वर्कफ़्लो** - वर्कफ़्लो की सूची, विज़ुअल बिल्डर (ट्रिगर, नियम, एक्शन)
3. **लॉग** - चलने का इतिहास, फ़िल्टर और विवरण के साथ
4. **डायग्नॉस्टिक्स** - सिस्टम की हेल्थ जांच, सफ़ाई के औज़ार

## REST API एंडपॉइंट {#rest-api-endpoints}

| मेथड | एंडपॉइंट | विवरण |
| --- | --- | --- |
| GET | `/email-automation/overview` | डैशबोर्ड के आंकड़े |
| GET/PUT | `/email-automation/brand-profile` | ब्रांड की सेटिंग्स |
| GET | `/email-automation/templates` | टेम्पलेट की सूची |
| GET/PUT | `/email-automation/templates/:id` | एक टेम्पलेट |
| POST | `/email-automation/templates/:id/reset` | डिफ़ॉल्ट पर लौटाना |
| GET/POST | `/email-automation/workflows` | वर्कफ़्लो की सूची/बनाना |
| GET/PUT/DELETE | `/email-automation/workflows/:id` | एक वर्कफ़्लो |
| POST | `/email-automation/workflows/:id/toggle` | चालू/बंद करना |
| POST | `/email-automation/workflows/:id/duplicate` | वर्कफ़्लो की कॉपी बनाना |
| GET | `/email-automation/logs` | पेजों में बंटे लॉग |
| GET | `/email-automation/logs/:id` | एक लॉग का विवरण |
| POST | `/email-automation/preview` | ईमेल के HTML की झलक |
| POST | `/email-automation/send-test` | टेस्ट ईमेल भेजना |
| GET | `/email-automation/diagnostics` | हेल्थ जांच |
| POST | `/email-automation/cleanup` | हाथ से सफ़ाई |

## फ़ाइलों का ढांचा {#file-structure}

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

## ऑब्ज़र्वेबिलिटी इवेंट {#observability-events}

| इवेंट | प्रॉपर्टी |
| --- | --- |
| `email_template_updated` | templateKey |
| `email_test_sent` | templateKey, recipient |
| `workflow_created` | triggerType, actionsCount |
| `workflow_toggled` | workflowId, enabled |
| `workflow_trigger_fired` | triggerType, workflowId |
| `workflow_action_executed` | actionType, success |
| `abandoned_cart_detected` | cartTotal, hasEmail |
