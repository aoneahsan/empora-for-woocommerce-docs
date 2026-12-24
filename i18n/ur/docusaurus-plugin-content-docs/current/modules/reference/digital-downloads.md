---
id: digital-downloads
title: "ڈیجیٹل ڈاؤن لوڈز (بہتر)"
description: "WooCommerce کے ڈاؤن لوڈ URLs کی جگہ ٹوکن والے لنکس، ہر ایک کی اپنی حد اور میعاد، ہر کوشش کے لاگ اور ایڈمن API سے منسوخی کے ساتھ۔"
keywords:
  - woocommerce digital downloads
  - download limits
  - secure download links
  - download expiry
format: md
---
## جائزہ {#overview}

ڈیجیٹل ڈاؤن لوڈز ماڈیول WooCommerce کے اپنے ڈاؤن لوڈ URLs کی جگہ اپنے ٹوکن والے لنکس دیتا ہے۔ ادا شدہ آرڈر کی ڈاؤن لوڈ والی ہر سطر کو اپنی حد اور میعاد کے ساتھ ایک لنک ملتا ہے؛ ہر کوشش جانچی اور لاگ ہوتی ہے؛ اور لنک ایڈمن API سے نئے سرے سے شروع یا منسوخ کیا جا سکتا ہے۔

یہ ان اسٹورز کے لیے ہے جو فائلیں بیچتے ہیں اور ہر لنک کی حد، میعاد، یہ ریکارڈ کہ کس نے کیا لیا، اور چاہیں تو IP کی پابندی چاہتے ہیں۔

## دستیابی {#availability}

| آئٹم | قدر |
| --- | --- |
| ماڈیول کلید | `digital_downloads` |
| درجہ | پریمیم |
| حق کی کلید | `digital_downloads` |
| ایڈمن ٹیب | `downloads`، **آپریشنز** کے تحت |
| آن ہونے کا آپشن | `aiowc_module_enabled_digital_downloads` (آن کرنے تک آف) |
| REST نیم اسپیس | `aiowc/v1` |

ماڈیول آن کرنے پر نیچے دیے گئے تین ٹیبلز بنتے ہیں، طے شدہ قدریں محفوظ ہوتی ہیں اور دو کام شیڈول ہوتے ہیں۔

## ترتیبات {#settings}

ایک ہی آپشن کی قطار `aiowc_dd_settings` میں محفوظ؛ پرانے طرز کے ہر کلید کے الگ آپشنز `aiowc_dd_<key>` پہلی بار پڑھنے پر منتقل ہو جاتے ہیں۔

| API میں نام | محفوظ ہونے والی کلید | طے شدہ | مطلب |
| --- | --- | --- | --- |
| `defaultDownloadLimit` | `default_download_limit` | `3` | ہر جاری کردہ لنک پر کتنے ڈاؤن لوڈز کی اجازت ہے۔ |
| `defaultExpiryDays` | `default_expiry_days` | `7` | نیا جاری کردہ لنک کتنے دن درست رہتا ہے۔ |
| `enableIpRestriction` | `enable_ip_restriction` | `false` | لنک کے IP قواعد اور الگ الگ IPs کی حد لاگو کریں۔ |
| `maxIpsPerDownload` | `max_ips_per_download` | `2` | ایک لنک کتنے الگ IPs سے استعمال ہو سکتا ہے۔ `0` کا مطلب ہے لامحدود۔ |
| `enableDownloadLogging` | `enable_download_logging` | `true` | ہر منظور اور رد کی گئی کوشش کی لاگ قطار لکھیں۔ |
| `cleanupDays` | `cleanup_days` | `90` | لاگ کی قطاریں کتنی پرانی ہونے پر حذف ہوں۔ |
| `linkTokenLength` | `link_token_length` | `32` | بنائے گئے ٹوکن کی لمبائی۔ |
| `forceDownload` | `force_download` | `true` | فائل مقامی ہو تو اسے WooCommerce کے جبری ڈاؤن لوڈ کے راستے سے بھیجیں؛ ورنہ اس پر بھیج دیں۔ |
| `enableSecureLinks` | `enable_secure_links` | `true` | «میرا اکاؤنٹ» اور آرڈر کی ای میلز میں ٹوکن والا URL دیں۔ آف ہونے پر WooCommerce کے اپنے URLs واپس آ جاتے ہیں؛ جاری ہو چکے لنکس چلتے رہتے ہیں۔ |
| `redirectAfterDownload` | `redirect_after_download` | `false` | ایک درمیانی صفحہ دکھائیں جو ڈاؤن لوڈ شروع کرے، پھر گاہک کو `redirect_url` پر بھیجے۔ |
| `redirectUrl` | `redirect_url` | `''` | درمیانی صفحہ گاہک کو کہاں بھیجے۔ محفوظ کرتے وقت اور ہر استعمال پر ⁦`wp_validate_redirect()`⁩ سے جانچا جاتا ہے۔ |
| `enablePdfWatermark` | `enable_pdf_watermark` | `false` | PDF ڈاؤن لوڈ کے ہر صفحے پر `watermark_text` لگائیں۔ **صرف پریمیم ایڈیشن** — نیچے دیکھیں۔ |
| `watermarkText` | `watermark_text` | `Licensed to {customer_email} - order {order_number} - {date}` | لگایا جانے والا متن؛ پلیس ہولڈرز `{customer_email}`، `{order_number}`، `{date}`، زیادہ سے زیادہ 200 حروف۔ |

ترتیبات پڑھنے پر ایڈمن اسکرین کے لیے دو صرف پڑھنے والی باتیں بھی ملتی ہیں: `watermarkAvailable` (اس بلڈ میں PDF کے ٹولز ہیں یا نہیں) اور `watermarkFallbacks` (واٹر مارک کے بغیر دیے گئے ڈاؤن لوڈز، آپشن `aiowc_dd_watermark_fallbacks`)۔

### ڈاؤن لوڈ کے بعد دوسرے صفحے پر بھیجنا {#redirect-after-download}

ایک ہی جواب فائل بھی نہیں بھیج سکتا اور صفحہ بھی نہیں بدل سکتا، اس لیے `redirect_after_download` آن ہو تو ٹوکن والا URL پہلے ایک چھوٹا صفحہ دیتا ہے۔ وہ چھپے ہوئے فریم میں اصل ڈاؤن لوڈ شروع کرتا ہے، پھر تقریباً چار سیکنڈ بعد `redirect_url` پر چلا جاتا ہے؛ دونوں قدم سادہ لنکس بھی ہیں، اس لیے کچھ بھی اسکرپٹ پر منحصر نہیں۔ اصل ڈاؤن لوڈ URL میں لنک کے ٹوکن سے بندھا nonce ہوتا ہے، اور فیچر آن ہونے پر اس کے بغیر ٹوکن رد ہو جاتا ہے، یعنی صفحے کو چھوڑا نہیں جا سکتا۔ صفحہ ڈاؤن لوڈ شمار نہیں ہوتا؛ وہ جو ڈاؤن لوڈ شروع کرتا ہے، وہ ایک بار شمار ہوتا ہے۔ جو پتا ⁦`wp_validate_redirect()`⁩ میں ناکام ہو (نہ یہ سائٹ، نہ `allowed_redirect_hosts` کا کوئی ہوسٹ)، استعمال نہیں ہوتا۔

### PDF پر واٹر مارک (پریمیم ایڈیشن) {#pdf-watermarking-premium-edition}

واٹر مارک FPDI + FPDF (`setasign/fpdi`) سے لگتا ہے، جو صرف پریمیم بلڈ میں آتے ہیں۔ مفت بنیادی بلڈ میں یہ نہیں ہوتے، اور اس کی ایڈمن اسکرین یہ ترتیب چھپا کر بتاتی ہے کہ واٹر مارک پریمیم ایڈیشن کا حصہ ہے۔ آن ہو تو **مقامی** `.pdf` کا ڈاؤن لوڈ میموری میں بنی، نشان لگی **کاپی** کی صورت میں ملتا ہے؛ اصل فائل صرف پڑھی جاتی ہے، اور دور رکھی گئی فائلیں نشان کے بغیر ملتی ہیں۔

🔴 **حد:** اوپن سورس FPDI پارسر ایسی PDF نہیں پڑھ سکتا جس کا کراس ریفرنس ٹیبل کمپریسڈ اسٹریم ہو (PDF 1.5 سے عام)، نہ انکرپٹڈ یا خراب فائل۔ ایسی فائل **واٹر مارک کے بغیر** دی جاتی ہے — ڈاؤن لوڈ کبھی ناکام نہیں ہوتا — ناکامی لاگ ہوتی ہے، اور ایڈمن اسکرین بتاتی ہے کہ کتنے ڈاؤن لوڈز اس طرح دیے گئے، ساتھ یہ مشورہ کہ فائل PDF 1.4 کے طور پر محفوظ کریں۔ یہ حد ہٹانے کے لیے setasign کا تجارتی PDF-Parser ایڈ آن چاہیے۔

## ڈاؤن لوڈ کیسے چلتا ہے {#how-a-download-works}

1. `woocommerce_order_status_completed` یا `woocommerce_payment_complete` پر ڈاؤن لوڈ والی ہر سطر کے لیے ایک لنک کی قطار جاری ہوتی ہے، جس کی حد `default_download_limit` سے اور میعاد `default_expiry_days` سے آتی ہے۔
2. `woocommerce_customer_available_downloads` پر فلٹر لگتا ہے تاکہ «میرا اکاؤنٹ» اور آرڈر کی ای میلز WooCommerce کے اپنے URL کے بجائے ٹوکن والے URL، یعنی `?aiowc_download=<token>`، پر جائیں۔
3. `template_redirect` (ترجیح 5) پر اس کوئری ویری ایبل والی درخواست کا جواب دیا جاتا ہے۔ ٹوکن کا `[a-f0-9]{16,128}` سے ملنا ضروری ہے؛ نامعلوم ٹوکن پر 404 آتا ہے۔
4. لنک کی جانچ اس ترتیب سے ہوتی ہے: فعال ہے، میعاد باقی ہے، ڈاؤن لوڈ کی حد کے اندر ہے، اور — IP کی پابندی آن ہو تو — لنک کے IP قواعد اجازت دیتے ہیں اور الگ IPs کی حد کے اندر ہے۔
5. انکار لاگ ہوتا ہے (لاگ آن ہو تو) اور جواب میں 403 کے ساتھ ایک واضح پیغام آتا ہے: میعاد ختم، حد پوری، یا اس مقام سے اجازت نہیں۔
6. منظور شدہ درخواست `started` لاگ قطار لکھتی ہے، ڈاؤن لوڈز کی گنتی بڑھاتی ہے، قطار کو `completed` کرتی ہے، `aiowc_secure_download_served` چلاتی ہے، اور `WC_Download_Handler` کے ذریعے فائل دیتی ہے۔
7. `woocommerce_order_status_refunded` یا `woocommerce_order_status_cancelled` پر آرڈر کے لنکس منسوخ ہو جاتے ہیں۔

`force_download` آن ہو اور فائل مقامی ہو تو فائل ⁦`WC_Download_Handler::download_file_force()`⁩ سے، ورنہ ⁦`download_file_redirect()`⁩ سے دی جاتی ہے۔ WooCommerce غیر فعال ہو تو درخواست پوری کرنے کے بجائے 500 کے ساتھ رد ہو جاتی ہے۔

## ایڈمن اسکرین {#admin-screen}

**ڈاؤن لوڈز** ٹیب ڈاؤن لوڈ کی فعال اجازتیں دکھاتا ہے — گاہک، پروڈکٹ، باقی ڈاؤن لوڈز اور رسائی کی میعاد — تازہ کرنے کے کنٹرول کے ساتھ۔ یہ `GET /downloads/permissions` پڑھتا ہے اور اجازت بدلنے کے لیے آرڈر میں ترمیم کی اسکرین پر بھیجتا ہے۔ اس کے نیچے ترتیبات کا کارڈ اوپر کی ہر ترتیب بدلتا ہے، بشمول ڈاؤن لوڈ کے بعد کا صفحہ اور پریمیم ایڈیشن میں واٹر مارک۔

## REST API کے اینڈ پوائنٹس {#rest-api-endpoints}

تمام روٹس ⁦`aiowc/v1`⁩ پر ہیں اور ان کے لیے `manage_woocommerce` ضروری ہے، کوکی سے تصدیق شدہ درخواستوں پر REST nonce بھی۔ گاہک کا راستہ REST روٹ نہیں بلکہ اوپر والا ٹوکن URL ہے۔

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/downloads/permissions` | جاری کردہ لنکس کی فہرست؛ `page`، `per_page`، `order_id`، `user_id` قبول کرتا ہے۔ | – |
| GET | `/downloads/links/{id}/logs` | ایک لنک پر کوششوں کا لاگ؛ `page`، `per_page` قبول کرتا ہے۔ | `id` |
| POST | `/downloads/links/{id}/reset` | لنک کے استعمال شدہ ڈاؤن لوڈز کی گنتی صفر کریں۔ | `id` |
| POST | `/downloads/links/{id}/revoke` | لنک منسوخ کریں۔ | `id` |
| GET | `/downloads/stats/{product_id}` | ایک پروڈکٹ کے ڈاؤن لوڈز کے اعداد و شمار۔ | `product_id` |
| GET | `/downloads/settings` | اوپر والی ترتیبات پڑھیں۔ | – |
| PUT / PATCH / POST | `/downloads/settings` | اوپر والی ترتیبات بدلیں۔ | – |

## WooCommerce کے ساتھ انٹیگریشن {#woocommerce-integration}

| ہُک | ترجیح | ماڈیول کیا کرتا ہے |
| --- | --- | --- |
| `woocommerce_order_status_completed` | 10 | ڈاؤن لوڈ والی ہر سطر کے لیے ٹوکن والا ایک لنک جاری کرتا ہے۔ |
| `woocommerce_payment_complete` | 10 | وہی کام، ان گیٹ ویز کے لیے جو حالت بدلے بغیر ادائیگی مکمل کرتے ہیں۔ |
| `woocommerce_order_status_refunded` | 10 | آرڈر کے لنکس منسوخ کرتا ہے۔ |
| `woocommerce_order_status_cancelled` | 10 | آرڈر کے لنکس منسوخ کرتا ہے۔ |
| `woocommerce_customer_available_downloads` | 20 | «میرا اکاؤنٹ» اور ای میل کے ڈاؤن لوڈ URLs کو ٹوکن والے URL سے بدلتا ہے۔ |
| `template_redirect` | 5 | `?aiowc_download=<token>` پیش کرتا ہے۔ |

کامیاب ڈاؤن لوڈ کے بعد ماڈیول لنک کی قطار اور درخواست کے IP کے ساتھ `aiowc_secure_download_served` چلاتا ہے، جس سے دوسرا کوڈ جڑ سکتا ہے۔

## ڈیٹا بیس اسکیما {#database-schema}

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_download_links` | ہر جاری کردہ لنک کی ایک قطار: آرڈر، پروڈکٹ، ڈاؤن لوڈ کی ID، ٹوکن، حد، استعمال کی گنتی، میعاد، فعال ہونے کا نشان۔ |
| `{prefix}aiowc_download_logs` | ہر کوشش: لنک، صارف، آرڈر، پروڈکٹ، IP، یوزر ایجنٹ، حالت، فائل کا راستہ اور ناکامی کی وجہ۔ |
| `{prefix}aiowc_download_restrictions` | ہر لنک کے IP قواعد، جو صرف `enableIpRestriction` آن ہونے پر دیکھے جاتے ہیں۔ |

پابندی کی قطاریں بدلنے کا ایڈمن روٹ نہیں؛ رسائی کی جانچ یہ ٹیبل پڑھتی ہے، مگر اس میں تحریر صرف اس ماڈیول کے REST سے باہر ہوتی ہے۔

## پس منظر کے کام {#background-jobs}

| ہُک | شیڈول | کام |
| --- | --- | --- |
| `aiowc_digital_downloads_expire_links` | ہر گھنٹے | میعاد گزر چکے لنکس کو نشان زد کرتا ہے۔ |
| `aiowc_digital_downloads_cleanup` | روزانہ | `cleanupDays` سے پرانی لاگ قطاریں حذف کرتا ہے (کم از کم 1 دن)۔ |

## حق کی حدیں {#entitlement-limits}

`digital_downloads` صرف آن یا آف کا حق ہے، لائسنس کی کوئی حد نہیں۔ گاہک کے سامنے آنے والی حدیں — ہر لنک کے ڈاؤن لوڈز، درستی کے دن، الگ IPs — سب اسٹور کی ترتیبات ہیں۔

## حالت کی جانچ {#health-check}

ٹیبلز موجود نہ ہوں یا WooCommerce غیر فعال ہو تو ماڈیول انتباہ دیتا ہے، ورنہ بتاتا ہے کہ وہ معمول کے مطابق کام کر رہا ہے۔
