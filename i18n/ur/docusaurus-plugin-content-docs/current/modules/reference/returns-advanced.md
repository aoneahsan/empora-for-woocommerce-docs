---
id: returns-advanced
title: "واپسیاں اور رقم کی واپسی (جدید)"
description: "گاہکوں کو «میرا اکاؤنٹ» میں واپسی کی درخواست کا فارم دیں اور دکان کو کام کی قطار: منظور یا مسترد کریں، شپمنٹ درج کریں، گاہک کو پیغام دیں، رقم واپس کریں۔"
keywords:
  - woocommerce returns
  - rma
  - refund workflow
  - return requests
format: md
---
## کیا کرنا ہے {#goal}

گاہکوں کو «میرا اکاؤنٹ» میں واپسی کی درخواست کا فارم دیں اور دکان کو کام کی قطار: درخواست منظور یا مسترد کریں، واپسی کی شپمنٹ درج کریں، گاہک سے پیغامات کا تبادلہ کریں، اور WooCommerce سے رقم واپس کریں۔ درخواستوں کو نمبر ملتے ہیں اور وہ اپنی حالت سے ٹریک ہوتی ہیں۔

## درجہ اور حق {#tier-and-entitlement}

| خانہ | قدر |
| --- | --- |
| درجہ | پریمیم |
| حق کی کلید | `returns-advanced` |
| ایڈمن ٹیب | `rma` |
| ماڈیول کلید | `returns-advanced` |
| ترتیبات کا سابقہ | `aiowc_rma_` |

ہُکس صرف تب رجسٹر ہوتے ہیں جب `aiowc_module_enabled_returns-advanced` درست ہو اور لائسنس `returns-advanced` کے حق کی اجازت دے۔

## درخواست کے مراحل {#the-request-lifecycle}

گاہک اپنے کسی آرڈر کے لیے درخواست دیتا ہے اور وجہ اور متعلقہ آئٹمز چنتا ہے۔ `Service/RMAService.php` کی حالتیں `pending`، `approved`، `rejected`، `shipped` اور `received` ہیں، اور آخر میں رقم واپس ہو جانے کی حالت۔

- آرڈر `return_window_days` سے پرانا ہو تو درخواست رد ہو جاتی ہے۔
- `require_approval` آن ہو تو درخواست `pending` سے شروع ہوتی ہے؛ دکان اسے منظور یا مسترد کرتی ہے۔ منظوری سے گاہک کو سامان واپس بھیجنے کے لیے `ship_back_window_days` دن ملتے ہیں۔
- درخواست پر درج ٹریکنگ کی تفصیل اسے `shipped` اور پھر `received` تک لے جاتی ہے۔
- رقم کی واپسی WooCommerce کے اپنے ⁦`wc_create_refund()`⁩ سے بنتی ہے۔ `auto_refund` آن ہو تو خود بخود؛ ورنہ دکان اسے شروع کرتی ہے۔
- درخواست بنتے وقت `restocking_fee_default` لاگو ہوتی ہے۔

ہر درخواست کو `RMA-<date>-<random>` کی شکل کا نمبر ملتا ہے۔ `rma_number_prefix` ترتیب اس کا پہلا حصہ بدلتی ہے۔

## لیبل اور تبادلے {#what-is-not-wired}

دکان درخواست کے ساتھ دو کام اور کر سکتی ہے:

| سروس | یہ کیا کرتا ہے | روٹ |
| --- | --- | --- |
| `Service/LabelService.php` | اپ لوڈز کے فولڈر میں چھاپنے کے قابل HTML واپسی کا لیبل لکھتا ہے | `POST /rma/{id}/label` |
| `Service/ExchangeService.php` | واپسی کو رقم کے بجائے تبادلے سے مکمل کرتا ہے | `POST /rma/{id}/exchange` |

`allow_exchange` اور `allow_store_credit` طے کرتے ہیں کہ گاہک کون سے حل چن سکتا ہے۔ رقم کی واپسی ہمیشہ ممکن ہے۔

## ترتیبات {#settings}

`ModuleSettings` کے ذریعے `aiowc_rma_` سابقے کے ساتھ پڑھی جاتی ہیں؛ طے شدہ قدریں `ReturnsAdvancedModule::DEFAULTS` ہیں۔

| ترتیب | طے شدہ | مطلب | استعمال ہونے والے |
| --- | --- | --- | --- |
| `return_window_days` | `30` | آرڈر کے کتنے دن بعد تک واپسی مانگی جا سکے | ہاں |
| `ship_back_window_days` | `14` | منظوری کے بعد سامان واپس بھیجنے کے دن | ہاں |
| `require_approval` | `true` | درخواست آگے بڑھنے سے پہلے دکان کا انتظار کرے یا نہیں | ہاں |
| `auto_refund` | `false` | رقم کسی ہاتھ کے مرحلے کے بغیر واپس ہو یا نہیں | ہاں |
| `refund_via_gateway` | `true` | رقم پیمنٹ گیٹ وے سے بھی واپس جائے یا نہیں | ہاں |
| `restocking_fee_default` | `0.0` | درخواست بنتے وقت لاگو ہونے والی فیس | ہاں |
| `allow_exchange` | `true` | حل کے طور پر تبادلہ پیش کرتا ہے | ہاں |
| `allow_store_credit` | `true` | حل کے طور پر اسٹور کریڈٹ پیش کرتا ہے | ہاں |
| `notify_admin_email` | خالی | منتظر درخواستوں کی روزانہ یاد دہانی کسے جائے | ہاں |
| `rma_number_prefix` | `RMA` | درخواست کے نمبر کا پہلا حصہ | ہاں |

## ایڈمن اسکرینیں {#admin-screens}

دو ہیں۔

- **پلگ اِن کا ایڈمن ٹیب `rma`**۔ یہ حالت کے حساب سے درخواستیں دکھاتا ہے، ایک کھول کر اس کے پیغامات پڑھنے اور جواب دینے دیتا ہے، منظور اور مسترد کرتا ہے، ٹریکنگ درج کرتا اور رقم واپس کرتا ہے، واپسی کی وجوہات سنبھالتا ہے، اور اس میں ترتیبات کا فارم ہے۔
- **WordPress ایڈمن مینو کا ایک الگ صفحہ**، جسے `Frontend/AdminHandler.php` `admin_menu` پر رجسٹر کرتا ہے، اپنے فارم کے ساتھ جو `admin_post_aiowc_rma_action` پر بھیجتا ہے۔

## ڈیٹا بیس اسکیما {#database-schema}

`Schema/ReturnsSchema.php` اسکیما ورژن `1.0.0` پر بناتی ہے۔

| ٹیبل | اس میں کیا رہتا ہے |
| --- | --- |
| `{prefix}aiowc_returns_adv_requests` | درخواست: آرڈر، گاہک، RMA نمبر، وجہ، حل، حالت |
| `{prefix}aiowc_returns_adv_items` | آرڈر کے واپس کیے جانے والے آئٹمز |
| `{prefix}aiowc_returns_adv_messages` | گاہک اور دکان کے درمیان پیغامات کا سلسلہ |
| `{prefix}aiowc_returns_adv_reasons` | واپسی کی قابلِ ترتیب وجوہات |

## REST اینڈ پوائنٹس {#rest-endpoints}

نیم اسپیس ⁦`aiowc/v1`⁩۔ تمام جوابات مشترکہ شکل میں آتے ہیں۔

### گاہک {#customer}

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس | اجازت |
| --- | --- | --- | --- | --- |
| POST | `/rma/create` | درخواست دیں؛ `reason_id`، `resolution`، `customer_note` بھی قبول کرتا ہے | `order_id`, `items` | سائن اِن |
| GET | `/rma/my` | گاہک کی اپنی درخواستیں | — | سائن اِن |
| GET | `/rma/{id}` | ایک درخواست پڑھیں | `id` | مالک یا منتظم |
| POST | `/rma/{id}/message` | سلسلے میں پیغام بھیجیں | `id`, `message` | مالک یا منتظم |
| GET | `/rma/reasons` | واپسی کی فعال وجوہات کی فہرست | — | ریٹ لمٹ کے ساتھ عوامی پڑھائی |

### دکان {#shop}

اجازت: انتظام۔

| میتھڈ | راستہ | مقصد | لازمی آرگومنٹس |
| --- | --- | --- | --- |
| GET | `/rma/admin/requests` | درخواستوں کی فہرست، `status` کے فلٹر کے ساتھ، صفحہ وار | — |
| POST | `/rma/{id}/approve` | درخواست منظور کریں، اختیاری `note` کے ساتھ | `id` |
| POST | `/rma/{id}/reject` | درخواست مسترد کریں، اختیاری `note` کے ساتھ | `id` |
| POST | `/rma/{id}/tracking` | واپسی کی شپمنٹ درج کریں | `id`, `carrier`, `number` |
| POST | `/rma/{id}/refund` | WooCommerce سے رقم واپس کریں | `id` |
| POST | `/rma/{id}/label` | چھاپنے کے قابل واپسی کا لیبل بنائیں | `id` |
| POST | `/rma/{id}/exchange` | واپسی کو تبادلے سے مکمل کریں | `id` |
| POST | `/rma/reasons` | وجہ بنائیں؛ `slug`، `requires_evidence`، `sort_order`، `is_active` بھی قبول کرتا ہے | `label` |
| PATCH | `/rma/reasons/{id}` | وجہ بدلیں | `id` |
| DELETE | `/rma/reasons/{id}` | وجہ حذف کریں | `id` |
| GET | `/rma/settings` | ترتیبات پڑھیں | — |
| PUT / PATCH / POST | `/rma/settings` | ترتیبات بدلیں | — |

## WooCommerce اور WordPress کے ساتھ انٹیگریشن {#woocommerce-and-wordpress-integration}

### میرا اکاؤنٹ {#my-account}

| ہُک | اثر |
| --- | --- |
| `init` | `aiowc-returns` اکاؤنٹ اینڈ پوائنٹ رجسٹر کرتا ہے |
| `query_vars` | اس صفحے کا کوئری ویری ایبل رجسٹر کرتا ہے |
| `woocommerce_account_menu_items` | واپسیوں کا مینو آئٹم شامل کرتا ہے |
| `woocommerce_account_aiowc-returns_endpoint` | واپسیوں کا ٹیب دکھاتا ہے، جو اہل آرڈرز دکھاتے وقت `return_window_days` کا خیال رکھتا ہے |

### ایڈمن {#admin}

| ہُک | اثر |
| --- | --- |
| `admin_menu` | WordPress ایڈمن کا الگ صفحہ رجسٹر کرتا ہے |
| `admin_post_aiowc_rma_action` | اس صفحے کا بھیجا ہوا فارم سنبھالتا ہے |

### شارٹ کوڈ {#shortcode}

| شارٹ کوڈ | مقصد |
| --- | --- |
| `[aiowc_returns]` | واپسیوں کی اسکرین «میرا اکاؤنٹ» کے باہر دکھاتا ہے |

کوئی بلاک رجسٹر نہیں ہوتا۔ رقم WooCommerce کے اپنے ⁦`wc_create_refund()`⁩ سے واپس ہوتی ہے، اس لیے اسے وہی گیٹ وے سنبھالتا ہے جو آرڈر میں استعمال ہوا تھا؛ پلگ اِن کے ساتھ ادائیگی کا کوئی اپنا فراہم کنندہ نہیں آتا۔

## پس منظر کے کام {#background-jobs}

دونوں WordPress کے cron شیڈولر پر روزانہ چلتے ہیں۔

| ہُک | مقصد |
| --- | --- |
| `aiowc_rma_expire` | وہ درخواستیں بند کرتا ہے جن کی واپس بھیجنے کی مدت گزر گئی |
| `aiowc_rma_reminders` | زیر التوا رہ جانے والی درخواستوں، اور منظور ہو کر ابھی نہ بھیجی گئی درخواستوں کی یاد دہانی کراتا ہے، اپنی دنوں کی حدوں کے ساتھ |

## حق کی حدیں {#entitlement-limits}

`returns-advanced` کا حق پورے ماڈیول کو کھولتا ہے۔ واپسی اور واپس بھیجنے کی مدتیں دکان کی ترتیبات ہیں، لائسنس کی حدیں نہیں، اور درخواستوں پر کوئی حد نہیں۔

## متعلقہ دستاویزات {#related-documentation}

- [ماڈیولز کا آرکیٹیکچر](/reference/architecture)
