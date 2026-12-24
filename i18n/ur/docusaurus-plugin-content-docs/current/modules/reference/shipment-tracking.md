---
id: shipment-tracking
title: "شپمنٹ ٹریکنگ"
description: "WooCommerce آرڈر میں کوریئر کا ٹریکنگ نمبر شامل کریں اور گاہک کو آرڈر کی ای میلز، شکریے کے صفحے اور «میرا اکاؤنٹ» میں ٹریکنگ کا لنک دکھائیں۔"
keywords:
  - woocommerce shipment tracking
  - tracking number
  - carrier tracking
  - order tracking
format: md
---
## جائزہ {#overview}

شپمنٹ ٹریکنگ ماڈیول سے اسٹور کے مالک WooCommerce آرڈرز میں ٹریکنگ کی معلومات شامل کرتے ہیں، اور گاہکوں کو ای میلز اور «میرا اکاؤنٹ» کے صفحات میں ٹریکنگ کے لنکس خود بخود نظر آتے ہیں۔

## خصوصیات {#features}

### بنیادی خصوصیات {#core-features}

- **ٹریکنگ کے کئی اندراج**: ہر آرڈر پر شپمنٹ ٹریکنگ کے کئی اندراج شامل کریں
- **پہلے سے موجود کوریئرز**: بڑے کوریئرز (FedEx، UPS، USPS، DHL وغیرہ) کے تیار ٹریکنگ URLs
- **اپنے کوریئرز**: اپنے ٹریکنگ URL ٹیمپلیٹ کے ساتھ اپنے شپنگ فراہم کنندگان شامل کریں
- **ای میل سے جڑاؤ**: WooCommerce کی آرڈر کی ای میلز میں ٹریکنگ کی معلومات خود بخود شامل ہوتی ہیں
- **«میرا اکاؤنٹ» میں نمائش**: گاہک کے آرڈر دیکھنے کے صفحے پر ٹریکنگ دکھائیں
- **آرڈر موصول ہونے کا صفحہ**: شکریے کے صفحے پر ٹریکنگ دکھائیں

### ایڈمن کی خصوصیات {#admin-features}

- **آرڈر پینل**: آرڈر کی ترمیم کی اسکرین پر، شپنگ پتے کے نیچے، شپمنٹ ٹریکنگ کا پینل (HPOS کے ساتھ چلتا ہے)
- **ایڈمن ڈیش بورڈ کا صفحہ**: 4 ٹیبز کے ساتھ ایک جگہ انتظام:
  - **جائزہ**: اعداد و شمار اور حالیہ ٹریکنگ کی سرگرمی
  - **شپنگ کمپنیاں**: پہلے سے موجود اور اپنے کوریئرز کا انتظام
  - **ترتیبات**: ای میل اور نمائش کی ترتیبات
  - **تشخیص**: حالت کی جانچ اور دیکھ بھال کے عمل

## فائلوں کی ترتیب {#file-structure}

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

## ڈیٹا بیس کا اسکیما {#database-schema}

### ٹیبل: `{prefix}aiowc_shipment_tracking_entries` {#table-prefixaiowc_shipment_tracking_entries}

| کالم | قسم | تفصیل |
| --- | --- | --- |
| `id` | BIGINT PK | خود بڑھنے والا عدد |
| `order_id` | BIGINT | WooCommerce آرڈر کی ID (انڈیکس شدہ) |
| `provider_key` | VARCHAR(50) | کوریئر کا سلگ (مثلاً 'fedex') |
| `provider_name` | VARCHAR(100) | نظر آنے والا نام |
| `tracking_number` | VARCHAR(100) | ٹریکنگ نمبر |
| `tracking_url` | VARCHAR(500) NULL | اپنا URL (کوریئر کے طے شدہ URL کی جگہ) |
| `shipped_at` | DATETIME NULL | بھیجنے کی تاریخ |
| `created_at` | DATETIME | اندراج بننے کا وقت |
| `updated_at` | DATETIME | آخری تبدیلی |

## پہلے سے موجود شپنگ کوریئرز {#default-shipping-providers}

| پرووائیڈر | کلید | ٹریکنگ URL |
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

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

تمام اینڈ پوائنٹس کے لیے `manage_woocommerce` کی اجازت ضروری ہے۔

### ترتیبات {#settings}

| میتھڈ | اینڈ پوائنٹ | تفصیل |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/settings` | ماڈیول کی ترتیبات لیں |
| PUT | `/aiowc/v1/shipment-tracking/settings` | ترتیبات بدلیں |

### پرووائیڈرز {#providers}

| میتھڈ | اینڈ پوائنٹ | تفصیل |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/providers` | تمام کوریئرز کی فہرست |
| POST | `/aiowc/v1/shipment-tracking/providers` | اپنا کوریئر شامل کریں |
| PUT | `/aiowc/v1/shipment-tracking/providers/{key}` | کوریئر بدلیں |
| DELETE | `/aiowc/v1/shipment-tracking/providers/{key}` | اپنا کوریئر حذف کریں |
| POST | `/aiowc/v1/shipment-tracking/providers/{key}/toggle` | کوریئر آن یا آف کریں |

### اعداد و شمار اور تشخیص {#statistics--diagnostics}

| میتھڈ | اینڈ پوائنٹ | تفصیل |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/statistics` | جائزے کے اعداد |
| GET | `/aiowc/v1/shipment-tracking/diagnostics` | حالت کی جانچ |
| POST | `/aiowc/v1/shipment-tracking/cleanup` | صفائی کا کام چلائیں |

### ٹریکنگ کے اندراج {#tracking-entries}

| میتھڈ | اینڈ پوائنٹ | تفصیل |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | آرڈر کے اندراج لیں |
| POST | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | ٹریکنگ کا اندراج شامل کریں |
| GET | `/aiowc/v1/shipment-tracking/entries/{id}` | ایک اندراج لیں |
| PUT | `/aiowc/v1/shipment-tracking/entries/{id}` | اندراج بدلیں |
| DELETE | `/aiowc/v1/shipment-tracking/entries/{id}` | اندراج حذف کریں |
| GET | `/aiowc/v1/shipment-tracking/entries/recent` | حالیہ اندراج لیں |

## ترتیبات {#settings-1}

### ای میل کی ترتیبات {#email-settings}

- **مکمل آرڈر کی ای میل**: آرڈر مکمل ہونے کی ای میل میں ٹریکنگ شامل کریں
- **بھیجے گئے آرڈر کی ای میل**: آرڈر بھیجے جانے کی ای میل میں ٹریکنگ شامل کریں (اگر یہ حالت استعمال ہو)
- **زیرِ عمل آرڈر کی ای میل**: آرڈر زیر عمل ہونے کی ای میل میں ٹریکنگ شامل کریں

### نمائش کی ترتیبات {#display-settings}

- **آرڈر کے صفحے پر دکھائیں**: «میرا اکاؤنٹ» میں آرڈر دیکھتے وقت ٹریکنگ دکھائیں
- **آرڈر کی ای میلز میں دکھائیں**: ای میلز میں ٹریکنگ کی معلومات دکھائیں
- **شپنگ کمپنی کا لوگو دکھائیں**: دستیاب ہو تو شپنگ کوریئر کا لوگو دکھائیں
- **تاریخ کا فارمیٹ**: بھیجنے کی تاریخ دکھانے کا فارمیٹ

## استعمال {#usage}

### ایڈمن سے ٹریکنگ شامل کرنا {#adding-tracking-from-admin}

1. ⁦WooCommerce⁩ ← آرڈرز پر جائیں
2. آرڈر میں ترمیم کریں
3. شپنگ پتے کے نیچے «شپمنٹ ٹریکنگ» کا پینل ڈھونڈیں
4. کوریئر چنیں، ٹریکنگ نمبر لکھیں، اور چاہیں تو بھیجنے کی تاریخ دیں
5. «ٹریکنگ شامل کریں» پر کلک کریں

### گاہک کے طور پر ٹریکنگ دیکھنا {#viewing-tracking-as-customer}

گاہک ٹریکنگ کی معلومات یہاں دیکھ سکتے ہیں:

- آرڈر کی تصدیق اور تکمیل کی ای میلز میں
- چیک آؤٹ کے بعد شکریے کے صفحے پر
- میرا اکاؤنٹ ← آرڈرز ← آرڈر دیکھیں میں

## WooCommerce ہُکس {#woocommerce-hooks}

### ای میل سے جڑاؤ {#email-integration}

```php
// Add tracking to order emails
add_action('woocommerce_email_after_order_table', [$this, 'displayTrackingInEmail']);
```

### اکاؤنٹ کے صفحے سے جڑاؤ {#account-page-integration}

```php
// Display on order view page
add_action('woocommerce_order_details_after_order_table', [$this, 'displayTrackingOnOrderView']);

// Display on thank you page
add_action('woocommerce_thankyou', [$this, 'displayTrackingOnThankYou']);
```

## HPOS کے ساتھ مطابقت {#hpos-compatibility}

ماڈیول WooCommerce High-Performance Order Storage (HPOS) کے ساتھ پوری طرح چلتا ہے:

- پوسٹ میٹا کے فنکشنز کے بجائے ⁦`$order->get_meta()`⁩ اور ⁦`$order->update_meta_data()`⁩ استعمال کرتا ہے
- آرڈر کی ترمیم کی اسکرین کے لیے ⁦`add_meta_box()`⁩ کے بجائے ایکشن ہُکس استعمال کرتا ہے

## پس منظر کے کام {#background-jobs}

### ٹریکنگ کی صفائی کا کام {#tracking-cleanup-job}

- **ہُک**: `aiowc_shipment_tracking_cleanup`
- **شیڈول**: روزانہ
- **مقصد**: بے وارث ٹریکنگ کے اندراج ہٹاتا ہے (حذف کیے گئے آرڈرز کے)

## نگرانی کے ایونٹس {#observability-events}

| ایونٹ | تفصیل |
| --- | --- |
| `shipment_tracking_page_viewed` | ایڈمن نے ٹریکنگ کا صفحہ دیکھا |
| `shipment_tracking_settings_saved` | ترتیبات بدلی گئیں |
| `shipment_tracking_entry_added` | ٹریکنگ کا اندراج شامل ہوا |
| `shipment_tracking_entry_updated` | ٹریکنگ کا اندراج بدلا |
| `shipment_tracking_entry_deleted` | ٹریکنگ کا اندراج حذف ہوا |
| `shipment_tracking_provider_added` | اپنا کوریئر شامل ہوا |
| `shipment_tracking_provider_deleted` | اپنا کوریئر حذف ہوا |
| `shipment_tracking_provider_toggled` | کوریئر آن یا آف ہوا |
| `shipment_tracking_cleanup_run` | صفائی کا کام چلا |
| `shipment_tracking_diagnostics_run` | تشخیص کی جانچ چلی |

## متعلقہ دستاویزات {#related-documentation}

- [ماڈیولز کا آرکیٹیکچر](/reference/architecture)
