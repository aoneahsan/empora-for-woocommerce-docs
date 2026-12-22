---
id: reporting
title: "उन्नत रिपोर्ट और एनालिटिक्स"
description: "WooCommerce की अपनी रिपोर्ट से आगे बिक्री, ग्राहकों और इन्वेंटरी की रिपोर्ट देखें, समय-समय के स्नैपशॉट रखें, रिपोर्ट एक्सपोर्ट करें और तय समय पर ईमेल करें।"
keywords:
  - woocommerce reports
  - sales analytics
  - scheduled report email
  - inventory report
format: md
---
## मकसद {#goal}

WooCommerce डिफ़ॉल्ट रूप से जो दिखाता है उससे आगे बिक्री, ग्राहकों और इन्वेंटरी की रिपोर्ट देखें, समय-समय के स्नैपशॉट रखें ताकि रुझान बने रहें, रिपोर्ट एक्सपोर्ट करें, और तय समय पर ईमेल करें।

## टियर और एंटाइटलमेंट {#tier-and-entitlement}

| फ़ील्ड | मान |
| --- | --- |
| टियर | प्रीमियम |
| एंटाइटलमेंट कुंजी | `reporting` |
| एडमिन टैब | `reporting` |
| मॉड्यूल कुंजी | `reporting` |
| सेटिंग्स का उपसर्ग | `aiowc_rep_` |

हुक तभी रजिस्टर होते हैं जब `aiowc_module_enabled_reporting` सही हो और लाइसेंस `reporting` एंटाइटलमेंट की अनुमति दे।

## रिपोर्ट {#reports}

आंकड़े तीन सर्विस से आते हैं: `SalesReportService`, `CustomerReportService` और `InventoryReportService`। एक्सपोर्ट वाला हिस्सा रिपोर्ट के ग्यारह प्रकार पहचानता है:

| समूह | रिपोर्ट के प्रकार |
| --- | --- |
| बिक्री | `sales_overview`, `revenue_by_period`, `top_products`, `top_categories` |
| ग्राहक | `new_customers`, `customer_ltv`, `customer_segments` |
| इन्वेंटरी | `low_stock`, `out_of_stock`, `stock_value`, `stock_movement` |

बिक्री और ग्राहक वाले एंडपॉइंट `start_date`, `end_date` और `group_by` लेते हैं; इन्वेंटरी वाला स्टॉक की `threshold` लेता है।

## एक्सपोर्ट के फ़ॉर्मेट — असल में क्या होता है {#export-formats--what-actually-happens}

`Service/ExportService.php` चुनी हुई रिपोर्ट की HTML टेबल बनाता है, फिर:

- `TCPDF` क्लास उपलब्ध हो, तो उस HTML से आड़ा A4 PDF बनाता है।
- न हो, तो वही HTML लौटाता है, जिसे ब्राउज़र से PDF में प्रिंट किया जा सके।

**TCPDF इस प्लगइन की डिपेंडेंसी नहीं है।** वह न `composer.json` में है, न vendor फ़ोल्डर में, और मॉड्यूल के मैनिफ़ेस्ट में यह कमी `missing classes: TCPDF` के रूप में दर्ज है। इसलिए सामान्य इंस्टॉलेशन पर PDF एक्सपोर्ट PDF फ़ाइल नहीं, प्रिंट करने लायक HTML लौटाता है। जो साइट TCPDF अलग से इंस्टॉल करे, उसे PDF मिलता है।

## सेटिंग्स {#settings}

`ModuleSettings` से `aiowc_rep_` उपसर्ग के साथ पढ़ी जाती हैं; डिफ़ॉल्ट `ReportingModule::DEFAULTS` में हैं।

| सेटिंग | डिफ़ॉल्ट | मतलब |
| --- | --- | --- |
| `snapshot_frequency` | `daily` | स्नैपशॉट कितनी बार लिया जाए |
| `email_reports` | `false` | तय समय वाली रिपोर्ट ईमेल की जाएं या नहीं |
| `default_date_range` | `30` | अवधि न दी गई हो, तो रिपोर्ट कितने दिन की हो |
| `currency_display` | `symbol` | रकम के साथ मुद्रा का चिह्न दिखे या कोड |
| `cleanup_days` | `90` | रिपोर्ट का कामकाजी डेटा कितना पुराना होने पर हटे |
| `snapshot_retention` | `365` | स्नैपशॉट कितने दिन रखे जाएं |

## एडमिन स्क्रीन {#admin-screen}

एडमिन टैब `reporting`। वह चुनी हुई अवधि की बिक्री, ग्राहक और इन्वेंटरी रिपोर्ट दिखाता है, ईमेल के शेड्यूल संभालता है, और उसमें सेटिंग्स का फ़ॉर्म है।

मॉड्यूल WordPress के डैशबोर्ड पर **स्टोर का ओवरव्यू** कार्ड भी जोड़ता है, जो प्लगइन के साझा `DashboardCardRegistry` से रजिस्टर होता है। `wp_dashboard_setup` हुक और अनुमति की जांच रजिस्ट्री की है; मॉड्यूल सिर्फ़ कार्ड देता है।

## डेटाबेस स्कीमा {#database-schema}

इन्हें `Schema/DatabaseSchema.php` स्कीमा संस्करण `1.0.0` पर बनाता है।

| टेबल | इसमें क्या रहता है |
| --- | --- |
| `{prefix}aiowc_report_snapshots` | रिपोर्ट के आंकड़ों के समय-समय के स्नैपशॉट |
| `{prefix}aiowc_report_schedules` | तय समय वाले रिपोर्ट ईमेल: प्रकार, अंतराल, पाने वाले और फ़ॉर्मेट |

## REST एंडपॉइंट {#rest-endpoints}

नेमस्पेस `aiowc/v1`। सभी जवाब साझा ढांचे में आते हैं।

### रिपोर्ट {#reports-1}

अनुमति: देखना।

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट |
| --- | --- | --- | --- |
| GET | `/reporting/sales` | `start_date`–`end_date` की बिक्री के आंकड़े, `group_by` के हिसाब से समूह में | — |
| GET | `/reporting/customers` | उन्हीं पैरामीटर पर ग्राहकों के आंकड़े | — |
| GET | `/reporting/inventory` | स्टॉक की `threshold` पर इन्वेंटरी के आंकड़े | — |

### एक्सपोर्ट और शेड्यूल {#export-and-schedules}

अनुमति: मैनेज।

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट |
| --- | --- | --- | --- |
| GET | `/reporting/export` | एक `report_type` को किसी `format` में एक्सपोर्ट करना, चाहें तो किसी अवधि के लिए | `report_type` |
| GET | `/reporting/schedules` | ईमेल के शेड्यूल की सूची | — |
| POST | `/reporting/schedules` | शेड्यूल बनाना; `frequency` और `format` भी स्वीकार करता है | `report_type`, `recipients` |
| DELETE | `/reporting/schedules/{id}` | शेड्यूल मिटाना | — |
| GET | `/reporting/settings` | सेटिंग्स पढ़ना | — |
| PUT / PATCH / POST | `/reporting/settings` | सेटिंग्स अपडेट करना | — |

मौजूदा शेड्यूल अपडेट करने का एंडपॉइंट नहीं है; बदलने के लिए उसे मिटाकर दोबारा बनाना पड़ता है।

## WooCommerce और WordPress से जुड़ाव {#woocommerce-and-wordpress-integration}

मॉड्यूल स्टोरफ़्रंट का कोई हुक, शॉर्टकोड या ब्लॉक रजिस्टर नहीं करता। वह रिपोर्ट सर्विस से WooCommerce के ऑर्डर और प्रोडक्ट का डेटा पढ़ता है और ऊपर बताया गया डैशबोर्ड कार्ड जोड़ता है।

## बैकग्राउंड जॉब {#background-jobs}

तीनों Action Scheduler से `aiowc` समूह में चलते हैं, ऐसे अंतराल पर जो सेटिंग्स में नहीं, जॉब में कॉन्स्टेंट के रूप में तय हैं।

| हुक | अंतराल | काम |
| --- | --- | --- |
| `aiowc_report_snapshot` | 6 घंटे (21,600 सेकंड) | स्नैपशॉट की एक पंक्ति लिखता है |
| `aiowc_report_email` | 1 घंटा (3,600 सेकंड) | भेजने लायक हो चुकी तय समय वाली रिपोर्ट भेजता है |
| `aiowc_report_cleanup` | 24 घंटे (86,400 सेकंड) | तय अवधि से पुराने स्नैपशॉट और कामकाजी डेटा हटाता है |

`snapshot_frequency` सेटिंग बताती है कि इरादा कितनी बार का है; स्नैपशॉट जॉब खुद ऊपर के तय 6 घंटे के अंतराल पर ही चलता है।

## प्लान की सीमाएं {#entitlement-limits}

`reporting` एंटाइटलमेंट पूरे मॉड्यूल को खोलता या बंद रखता है। मॉड्यूल के कोड में रिपोर्ट चलाने, शेड्यूल या स्नैपशॉट की पंक्तियों पर कोई सीमा नहीं है; रखने की अवधि `cleanup_days` और `snapshot_retention` से तय होती है।

## संबंधित दस्तावेज़ {#related-documentation}

- [मॉड्यूल आर्किटेक्चर](/reference/architecture)
