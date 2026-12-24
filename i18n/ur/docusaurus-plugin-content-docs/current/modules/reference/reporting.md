---
id: reporting
title: "جدید رپورٹس اور تجزیات"
description: "WooCommerce کی عام رپورٹس سے آگے فروخت، گاہکوں اور انوینٹری کی رپورٹس دیکھیں، وقفے وقفے سے اعداد محفوظ رکھیں، رپورٹ ایکسپورٹ کریں اور شیڈول پر ای میل کریں۔"
keywords:
  - woocommerce reports
  - sales analytics
  - scheduled report email
  - inventory report
format: md
---
## کیا کرنا ہے {#goal}

WooCommerce جو شروع سے دکھاتا ہے اس سے آگے فروخت، گاہکوں اور انوینٹری کی رپورٹس دیکھیں، وقفے وقفے سے اعداد محفوظ رکھیں تاکہ رجحان باقی رہے، رپورٹ ایکسپورٹ کریں، اور شیڈول پر ای میل کریں۔

## درجہ اور حق {#tier-and-entitlement}

| خانہ | قدر |
| --- | --- |
| درجہ | پریمیم |
| حق کی کلید | `reporting` |
| ایڈمن ٹیب | `reporting` |
| ماڈیول کلید | `reporting` |
| ترتیبات کا سابقہ | `aiowc_rep_` |

ہُکس صرف تب رجسٹر ہوتے ہیں جب `aiowc_module_enabled_reporting` درست ہو اور لائسنس `reporting` کے حق کی اجازت دے۔

## رپورٹس {#reports}

اعداد تین سروسز بناتی ہیں: `SalesReportService`، `CustomerReportService` اور `InventoryReportService`۔ ایکسپورٹ گیارہ اقسام کی رپورٹس پہچانتا ہے:

| گروپ | رپورٹ کی اقسام |
| --- | --- |
| فروخت | `sales_overview`, `revenue_by_period`, `top_products`, `top_categories` |
| گاہک | `new_customers`, `customer_ltv`, `customer_segments` |
| انوینٹری | `low_stock`, `out_of_stock`, `stock_value`, `stock_movement` |

فروخت اور گاہکوں کے اینڈ پوائنٹس `start_date`، `end_date` اور `group_by` لیتے ہیں؛ انوینٹری کا اینڈ پوائنٹ اسٹاک کی حد `threshold` لیتا ہے۔

## ایکسپورٹ کے فارمیٹس — اصل میں کیا ہوتا ہے {#export-formats--what-actually-happens}

`Service/ExportService.php` چنی ہوئی رپورٹ کا HTML ٹیبل بناتا ہے، پھر:

- Dompdf سے، جو پلگ اِن کے ساتھ آتا ہے، اسی HTML سے افقی A4 PDF بناتا ہے۔ سائٹ پر TCPDF ہو تو اس کی جگہ وہ استعمال ہوتا ہے۔
- دونوں میں سے کوئی نہ ہو تو خود HTML واپس دیتا ہے، تاکہ براؤزر اسے چھاپے یا PDF کے طور پر محفوظ کرے۔

## ترتیبات {#settings}

`ModuleSettings` کے ذریعے `aiowc_rep_` سابقے کے ساتھ پڑھی جاتی ہیں؛ طے شدہ قدریں `ReportingModule::DEFAULTS` ہیں۔

| ترتیب | طے شدہ | مطلب |
| --- | --- | --- |
| `snapshot_frequency` | `daily` | اعداد کتنی بار محفوظ کیے جائیں |
| `email_reports` | `false` | شیڈول شدہ رپورٹ کی ای میلز بھیجی جائیں یا نہیں |
| `default_date_range` | `30` | مدت نہ دی جائے تو رپورٹ کتنے دن کی ہو |
| `currency_display` | `symbol` | رقم کے ساتھ کرنسی کی علامت آئے یا کوڈ |
| `snapshot_retention` | `365` | محفوظ اعداد کتنے دن رکھے جائیں |

## ایڈمن اسکرین {#admin-screen}

ایڈمن ٹیب `reporting`۔ یہ چنی ہوئی تاریخوں کی فروخت، گاہکوں اور انوینٹری کی رپورٹس دکھاتا ہے، ای میل کے شیڈول سنبھالتا ہے، اور اس میں ترتیبات کا فارم ہے۔

ماڈیول WordPress ڈیش بورڈ پر **Store Overview** کارڈ بھی شامل کرتا ہے، جو پلگ اِن کی مشترکہ `DashboardCardRegistry` سے رجسٹر ہوتا ہے۔ `wp_dashboard_setup` ہُک اور اجازت کی جانچ رجسٹری کے پاس ہے؛ ماڈیول صرف کارڈ دیتا ہے۔

## ڈیٹا بیس اسکیما {#database-schema}

`Schema/DatabaseSchema.php` اسکیما ورژن `1.0.0` پر بناتی ہے۔

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_report_snapshots` | رپورٹ کے اعداد کی وقفے وقفے سے محفوظ نقلیں |
| `{prefix}aiowc_report_schedules` | شیڈول شدہ رپورٹ کی ای میلز: قسم، وقفہ، وصول کنندگان اور فارمیٹ |

## REST اینڈ پوائنٹس {#rest-endpoints}

نیم اسپیس ⁦`aiowc/v1`⁩۔ تمام جوابات مشترکہ شکل میں آتے ہیں۔

### رپورٹس {#reports-1}

اجازت: دیکھنا۔

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/reporting/sales` | `start_date` سے `end_date` تک فروخت کے اعداد، `group_by` کے حساب سے | — |
| GET | `/reporting/customers` | انہی پیرامیٹرز پر گاہکوں کے اعداد | — |
| GET | `/reporting/inventory` | اسٹاک کی حد `threshold` پر انوینٹری کے اعداد | — |

### ایکسپورٹ اور شیڈول {#export-and-schedules}

اجازت: انتظام۔

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/reporting/export` | ایک `report_type` کو کسی `format` میں ایکسپورٹ کریں، چاہیں تو تاریخوں کی مدت کے ساتھ | `report_type` |
| GET | `/reporting/schedules` | ای میل کے شیڈولز کی فہرست | — |
| POST | `/reporting/schedules` | شیڈول بنائیں؛ `frequency` اور `format` بھی قبول کرتا ہے | `report_type`, `recipients` |
| DELETE | `/reporting/schedules/{id}` | شیڈول حذف کریں | — |
| GET | `/reporting/settings` | ترتیبات پڑھیں | — |
| PUT / PATCH / POST | `/reporting/settings` | ترتیبات بدلیں | — |

موجودہ شیڈول بدلنے کا کوئی اینڈ پوائنٹ نہیں؛ تبدیلی کے لیے اسے حذف کر کے دوبارہ بنانا پڑتا ہے۔

## WooCommerce اور WordPress کے ساتھ انٹیگریشن {#woocommerce-and-wordpress-integration}

ماڈیول اسٹور فرنٹ کا کوئی ہُک، شارٹ کوڈ یا بلاک رجسٹر نہیں کرتا۔ یہ رپورٹ کی سروسز سے WooCommerce کے آرڈر اور پروڈکٹ کا ڈیٹا پڑھتا ہے اور اوپر بتایا گیا ڈیش بورڈ کارڈ دیتا ہے۔

## پس منظر کے کام {#background-jobs}

تینوں `aiowc` گروپ میں Action Scheduler سے مقررہ وقفوں پر چلتے ہیں، جو ترتیبات کے بجائے خود کاموں میں لکھے ہیں۔

| ہُک | وقفہ | مقصد |
| --- | --- | --- |
| `aiowc_report_snapshot` | 6 گھنٹے (21,600 سیکنڈ) | محفوظ اعداد کی قطار لکھتا ہے |
| `aiowc_report_email` | 1 گھنٹہ (3,600 سیکنڈ) | جن شیڈول شدہ رپورٹس کا وقت آ گیا ہو انہیں بھیجتا ہے |
| `aiowc_report_cleanup` | 24 گھنٹے (86,400 سیکنڈ) | رکھنے کی مدت سے پرانے محفوظ اعداد اور عارضی ڈیٹا صاف کرتا ہے |

`snapshot_frequency` ترتیب مطلوبہ رفتار بتاتی ہے؛ اعداد محفوظ کرنے کا کام خود اوپر دیے گئے مقررہ 6 گھنٹے کے وقفے پر چلتا ہے۔

## حق کی حدیں {#entitlement-limits}

`reporting` کا حق پورے ماڈیول کو کھولتا ہے۔ ماڈیول کے کوڈ میں رپورٹس، شیڈولز یا محفوظ اعداد کی قطاروں پر کوئی حد نہیں؛ رکھنے کی مدت `snapshot_retention` سے طے ہوتی ہے۔

## متعلقہ دستاویزات {#related-documentation}

- [ماڈیولز کا آرکیٹیکچر](/reference/architecture)
