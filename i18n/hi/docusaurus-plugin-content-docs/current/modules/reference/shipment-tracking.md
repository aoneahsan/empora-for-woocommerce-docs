---
id: shipment-tracking
title: "शिपमेंट ट्रैकिंग"
description: "WooCommerce ऑर्डर में कूरियर का ट्रैकिंग नंबर जोड़ें और ग्राहक को ट्रैकिंग लिंक ऑर्डर के ईमेल, धन्यवाद पेज और मेरा खाता में दिखाएं।"
keywords:
  - woocommerce shipment tracking
  - tracking number
  - carrier tracking
  - order tracking
format: md
---
## परिचय {#overview}

शिपमेंट ट्रैकिंग मॉड्यूल से स्टोर मालिक WooCommerce ऑर्डर में ट्रैकिंग की जानकारी जोड़ सकते हैं, और ग्राहकों को ट्रैकिंग लिंक ईमेल और मेरा खाता के पेज पर अपने-आप दिखते हैं।

## फ़ीचर {#features}

### मुख्य फ़ीचर {#core-features}

- **ट्रैकिंग की कई एंट्री**: एक ऑर्डर में ट्रैकिंग की कई एंट्री जोड़ें
- **पहले से मौजूद कूरियर**: बड़े कूरियर (FedEx, UPS, USPS, DHL आदि) के ट्रैकिंग URL पहले से तैयार
- **अपने कूरियर**: अपने ट्रैकिंग URL टेम्पलेट के साथ अपने कूरियर जोड़ें
- **ईमेल में**: WooCommerce के ऑर्डर ईमेल में ट्रैकिंग की जानकारी अपने-आप शामिल
- **मेरा खाता में**: ग्राहक के ऑर्डर पेज पर ट्रैकिंग की जानकारी
- **ऑर्डर मिलने का पेज**: धन्यवाद पेज पर ट्रैकिंग

### एडमिन के फ़ीचर {#admin-features}

- **ऑर्डर पैनल**: ऑर्डर संपादन स्क्रीन पर शिपिंग पते के नीचे शिपमेंट ट्रैकिंग का पैनल (HPOS के साथ चलता है)
- **एडमिन का डैशबोर्ड पेज**: एक जगह से प्रबंधन, 4 टैब के साथ:
  - **ओवरव्यू**: आंकड़े और हाल की ट्रैकिंग
  - **कूरियर**: डिफ़ॉल्ट और अपने कूरियर संभालें
  - **सेटिंग्स**: ईमेल और दिखावट की सेटिंग्स तय करें
  - **डायग्नॉस्टिक्स**: हेल्थ जांच और रखरखाव के एक्शन

## फ़ाइलों का ढांचा {#file-structure}

```
includes/Modules/ShipmentTracking/
├── ShipmentTrackingModule.php          # Main module entry point
├── Schema/
│   └── DatabaseSchema.php              # Database table schema
├── DTO/
│   └── TrackingEntry.php               # Tracking entry data structure
├── Repository/
│   └── TrackingRepository.php          # CRUD operations for tracking entries
├── Service/
│   ├── ProviderRegistry.php            # Provider management and URL building
│   ├── TrackingService.php             # Business logic
│   └── DiagnosticsService.php          # Health checks
├── Frontend/
│   ├── EmailHandler.php                # Email injection
│   └── AccountHandler.php              # My Account display
├── Admin/
│   └── OrderMetaBox.php                # Order edit screen panel
├── Jobs/
│   └── TrackingCleanupJob.php          # Cleanup orphaned entries
└── Rest/
    └── ShipmentTrackingRest.php        # REST API endpoints
```

## डेटाबेस का ढांचा {#database-schema}

### टेबल: `{prefix}aiowc_shipment_tracking_entries` {#table-prefixaiowc_shipment_tracking_entries}

| कॉलम | प्रकार | विवरण |
| --- | --- | --- |
| `id` | BIGINT PK | अपने-आप बढ़ने वाली |
| `order_id` | BIGINT | WC ऑर्डर ID (इंडेक्स की हुई) |
| `provider_key` | VARCHAR(50) | कूरियर का स्लग (जैसे 'fedex') |
| `provider_name` | VARCHAR(100) | दिखने वाला नाम |
| `tracking_number` | VARCHAR(100) | ट्रैकिंग नंबर |
| `tracking_url` | VARCHAR(500) NULL | अपना URL (कूरियर के डिफ़ॉल्ट की जगह लेता है) |
| `shipped_at` | DATETIME NULL | भेजने की तारीख |
| `created_at` | DATETIME | एंट्री कब बनी |
| `updated_at` | DATETIME | पिछला बदलाव |

## डिफ़ॉल्ट कूरियर {#default-shipping-providers}

| कूरियर | कुंजी | ट्रैकिंग URL |
| --- | --- | --- |
| FedEx | `fedex` | `https://www.fedex.com/fedextrack/?trknbr={tracking_number}` |
| UPS | `ups` | `https://www.ups.com/track?tracknum={tracking_number}` |
| USPS | `usps` | `https://tools.usps.com/go/TrackConfirmAction?tLabels={tracking_number}` |
| DHL | `dhl` | `https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}` |
| DHL eCommerce | `dhl_ecommerce` | `https://webtrack.dhlecs.com/orders?trackingNumber={tracking_number}` |
| Royal Mail | `royal_mail` | `https://www.royalmail.com/track-your-item#/tracking-results/{tracking_number}` |
| Australia Post | `australia_post` | `https://auspost.com.au/mypost/track/#/details/{tracking_number}` |
| Canada Post | `canada_post` | `https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor={tracking_number}` |
| Deutsche Post | `deutsche_post` | `https://www.deutschepost.de/sendung/simpleQuery.html?locale=en_GB&form.sendungsnummer={tracking_number}` |
| Aramex | `aramex` | `https://www.aramex.com/track/shipments?ShipmentNumber={tracking_number}` |

## REST API एंडपॉइंट {#rest-api-endpoints}

सभी एंडपॉइंट के लिए `manage_woocommerce` अनुमति चाहिए।

### सेटिंग्स {#settings}

| मेथड | एंडपॉइंट | विवरण |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/settings` | मॉड्यूल की सेटिंग्स लेना |
| PUT | `/aiowc/v1/shipment-tracking/settings` | सेटिंग्स अपडेट करना |

### कूरियर {#providers}

| मेथड | एंडपॉइंट | विवरण |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/providers` | सभी कूरियर की सूची |
| POST | `/aiowc/v1/shipment-tracking/providers` | अपना कूरियर जोड़ना |
| PUT | `/aiowc/v1/shipment-tracking/providers/{key}` | कूरियर अपडेट करना |
| DELETE | `/aiowc/v1/shipment-tracking/providers/{key}` | अपना कूरियर मिटाना |
| POST | `/aiowc/v1/shipment-tracking/providers/{key}/toggle` | कूरियर चालू या बंद करना |

### आंकड़े और डायग्नॉस्टिक्स {#statistics--diagnostics}

| मेथड | एंडपॉइंट | विवरण |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/statistics` | ओवरव्यू के आंकड़े |
| GET | `/aiowc/v1/shipment-tracking/diagnostics` | हेल्थ जांच |
| POST | `/aiowc/v1/shipment-tracking/cleanup` | सफ़ाई वाला जॉब चलाना |

### ट्रैकिंग की एंट्री {#tracking-entries}

| मेथड | एंडपॉइंट | विवरण |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | किसी ऑर्डर की एंट्री लेना |
| POST | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | ट्रैकिंग की एंट्री जोड़ना |
| GET | `/aiowc/v1/shipment-tracking/entries/{id}` | एक एंट्री लेना |
| PUT | `/aiowc/v1/shipment-tracking/entries/{id}` | एंट्री अपडेट करना |
| DELETE | `/aiowc/v1/shipment-tracking/entries/{id}` | एंट्री मिटाना |
| GET | `/aiowc/v1/shipment-tracking/entries/recent` | हाल की एंट्री लेना |

## सेटिंग्स {#settings-1}

### ईमेल की सेटिंग्स {#email-settings}

- **ऑर्डर पूरा होने का ईमेल**: ऑर्डर पूरा होने के ईमेल में ट्रैकिंग शामिल करना
- **ऑर्डर भेजे जाने का ईमेल**: ऑर्डर भेजे जाने के ईमेल में ट्रैकिंग शामिल करना (भेजे जाने की स्थिति इस्तेमाल हो तो)
- **ऑर्डर प्रोसेस होने का ईमेल**: ऑर्डर प्रोसेस होने के ईमेल में ट्रैकिंग शामिल करना

### दिखावट की सेटिंग्स {#display-settings}

- **ऑर्डर पेज पर दिखाएं**: मेरा खाता के ऑर्डर पेज पर ट्रैकिंग दिखाना
- **ऑर्डर के ईमेल में दिखाएं**: ईमेल में ट्रैकिंग की जानकारी दिखाना
- **कूरियर का लोगो दिखाएं**: उपलब्ध हो, तो कूरियर का लोगो दिखाना
- **तारीख का फ़ॉर्मेट**: भेजने की तारीख किस रूप में दिखे

## इस्तेमाल {#usage}

### एडमिन से ट्रैकिंग जोड़ना {#adding-tracking-from-admin}

1. WooCommerce > ऑर्डर पर जाएं
2. कोई ऑर्डर खोलें
3. शिपिंग पते के नीचे "शिपमेंट ट्रैकिंग" पैनल ढूंढें
4. कूरियर चुनें, ट्रैकिंग नंबर भरें, और चाहें तो भेजने की तारीख डालें
5. "ट्रैकिंग जोड़ें" पर क्लिक करें

### ग्राहक के रूप में ट्रैकिंग देखना {#viewing-tracking-as-customer}

ग्राहक ट्रैकिंग की जानकारी यहां देख सकते हैं:

- ऑर्डर की पुष्टि और ऑर्डर पूरा होने के ईमेल में
- चेकआउट के बाद "धन्यवाद" पेज पर
- मेरा खाता > ऑर्डर > ऑर्डर देखें में

## WooCommerce हुक {#woocommerce-hooks}

### ईमेल से जुड़ाव {#email-integration}

```php
// Add tracking to order emails
add_action('woocommerce_email_after_order_table', [$this, 'displayTrackingInEmail']);
```

### खाते के पेज से जुड़ाव {#account-page-integration}

```php
// Display on order view page
add_action('woocommerce_order_details_after_order_table', [$this, 'displayTrackingOnOrderView']);

// Display on thank you page
add_action('woocommerce_thankyou', [$this, 'displayTrackingOnThankYou']);
```

## HPOS के साथ चलना {#hpos-compatibility}

मॉड्यूल WooCommerce के High-Performance Order Storage (HPOS) के साथ पूरी तरह चलता है:

- पोस्ट मेटा वाले फ़ंक्शन के बजाय `$order->get_meta()` और `$order->update_meta_data()` इस्तेमाल करता है
- ऑर्डर संपादन स्क्रीन पर `add_meta_box()` के बजाय एक्शन हुक इस्तेमाल करता है

## बैकग्राउंड जॉब {#background-jobs}

### ट्रैकिंग की सफ़ाई वाला जॉब {#tracking-cleanup-job}

- **हुक**: `aiowc_shipment_tracking_cleanup`
- **शेड्यूल**: रोज़ाना
- **मकसद**: उन एंट्री को हटाना जिनका ऑर्डर मिट चुका है

## ऑब्ज़र्वेबिलिटी इवेंट {#observability-events}

| इवेंट | विवरण |
| --- | --- |
| `shipment_tracking_page_viewed` | एडमिन ने ट्रैकिंग का पेज देखा |
| `shipment_tracking_settings_saved` | सेटिंग्स अपडेट हुईं |
| `shipment_tracking_entry_added` | ट्रैकिंग की एंट्री जुड़ी |
| `shipment_tracking_entry_updated` | ट्रैकिंग की एंट्री अपडेट हुई |
| `shipment_tracking_entry_deleted` | ट्रैकिंग की एंट्री मिटी |
| `shipment_tracking_provider_added` | अपना कूरियर जुड़ा |
| `shipment_tracking_provider_deleted` | अपना कूरियर मिटा |
| `shipment_tracking_provider_toggled` | कूरियर चालू/बंद हुआ |
| `shipment_tracking_cleanup_run` | सफ़ाई वाला जॉब चला |
| `shipment_tracking_diagnostics_run` | डायग्नॉस्टिक्स जांच चली |

## संबंधित दस्तावेज़ {#related-documentation}

- [मॉड्यूल आर्किटेक्चर](/reference/architecture)
