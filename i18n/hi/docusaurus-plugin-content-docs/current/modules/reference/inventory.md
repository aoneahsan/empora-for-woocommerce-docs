---
id: inventory
title: "उन्नत इन्वेंटरी प्रबंधन"
description: "WooCommerce का स्टॉक प्रोडक्ट के बजाय हर जगह के हिसाब से गिनें, नज़र में रहने वाले ट्रांसफ़र से उसे एक जगह से दूसरी जगह भेजें, और हर बदलाव का ऑडिट लॉग रखें।"
keywords:
  - woocommerce multi location stock
  - inventory transfers
  - stock audit log
  - low stock alerts
format: md
---
## परिचय {#overview}

उन्नत इन्वेंटरी प्रबंधन स्टॉक सिर्फ़ प्रोडक्ट के हिसाब से नहीं, हर जगह के हिसाब से गिनता है। जिस स्टोर का स्टॉक एक से ज़्यादा जगह रहता है — एक दुकान और एक गोदाम, कई शाखाएं — उसे हर जगह का स्टॉक मिलता है, उनके बीच स्टॉक भेजने वाले ट्रांसफ़र जिनका अपना लाइफ़साइकल है, हर बदलाव को उसकी वजह के साथ दर्ज करने वाला ऑडिट लॉग, और कम स्टॉक की रोज़ाना ईमेल सूचना।

यह प्रीमियम मॉड्यूल है। आपके लाइसेंस में `inventory` शामिल होने पर इसे **Empora → मॉड्यूल** से चालू करें; चालू करने पर इसकी तीन टेबल बनती हैं और सेटिंग्स भरी जाती हैं।

डिब्बा स्कैन करके प्रोडक्ट ढूंढने के लिए [बारकोड और SKU प्रबंधन](/modules/reference/barcode) जोड़ें। वह हर प्रोडक्ट या वैरिएशन का एक कोड रखता है और स्कैन से प्रोडक्ट ढूंढता है।

## उपलब्धता {#availability}

| विवरण | मान |
| --- | --- |
| मॉड्यूल कुंजी | `inventory` |
| टियर | प्रीमियम |
| एंटाइटलमेंट कुंजी | `inventory` |
| एडमिन टैब | `inventory`, **ऑपरेशन** के नीचे |
| चालू होने का ऑप्शन | `aiowc_module_enabled_inventory` (चालू न किए जाने तक बंद) |
| REST नेमस्पेस | `aiowc/v1` |

## सेटिंग्स {#settings}

एक ही ऑप्शन पंक्ति `aiowc_iv_settings` में सहेजी जाती हैं। उपसर्ग एक पुराने नाम से बदला गया, जो इनवॉइसिंग मॉड्यूल के डेटा से टकराता था; पहले से चल रही साइटों पर हर कुंजी के अलग ऑप्शन अपग्रेड के बाद के पहले अनुरोध पर कॉपी हो जाते हैं।

| सहेजी गई कुंजी | डिफ़ॉल्ट | मतलब |
| --- | --- | --- |
| `enable_multi_location` | `true` | हर जगह का स्टॉक गिनना। |
| `enable_transfers` | `true` | जगहों के बीच स्टॉक ट्रांसफ़र की अनुमति। |
| `enable_audit_log` | `true` | स्टॉक का हर बदलाव दर्ज करना। |
| `enable_low_stock_alerts` | `true` | कम स्टॉक का ईमेल भेजना। |
| `low_stock_threshold` | `5` | इतनी या इससे कम मात्रा पर प्रोडक्ट का स्टॉक कम माना जाता है। |
| `alert_email` | साइट एडमिन का ईमेल | कम स्टॉक का ईमेल कहां जाए। |
| `show_location_stock` | `false` | प्रोडक्ट पेज पर हर जगह का स्टॉक दिखाना। |
| `show_stock_status_label` | `true` | शॉप की सूची में स्टॉक का बैज दिखाना। |
| `enable_auto_sync` | `true` | सिंक जॉब को चलने देना। |
| `sync_interval` | `hourly` | `hourly`, `twicedaily` या `daily`; कुछ और हो, तो हर घंटे माना जाता है। |

## एडमिन स्क्रीन {#admin-screen}

**इन्वेंटरी** टैब में पांच उप-टैब हैं, और कौन-सा खुला है यह URL में रहता है: **ओवरव्यू**, **जगहें**, **ऑडिट लॉग**, **ट्रांसफ़र** और **सेटिंग्स**। पांचों नीचे के रूट कॉल करते हैं।

## REST API एंडपॉइंट {#rest-api-endpoints}

`InventoryRest` इन्हें `rest_api_init` पर रजिस्टर करता है और ये REST अनुबंध की फ़ाइल में दर्ज हैं। हर एक पर साझा `manage_woocommerce` अनुमति की जांच है, जो कुकी से प्रमाणित अनुरोधों पर REST nonce भी जांचती है। प्लगइन के ज़्यादातर हिस्से से अलग, ये रूट डेटा को साझा रिस्पॉन्स ढांचे में लपेटे बिना सीधे लौटाते हैं — [ज्ञात कमियां](#known-gaps) देखें।

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट |
| --- | --- | --- | --- |
| GET | `/inventory/summary` | ओवरव्यू के आंकड़े। | – |
| GET | `/inventory/locations` | जगहों की सूची; `active_only` स्वीकार करता है। | – |
| POST | `/inventory/locations` | जगह बनाना; पता, संपर्क, `is_default`, `is_active`, `priority` स्वीकार करता है। | `name` |
| GET | `/inventory/locations/{id}` | एक जगह पढ़ना। | `id` |
| PUT | `/inventory/locations/{id}` | जगह अपडेट करना। | `id` |
| DELETE | `/inventory/locations/{id}` | जगह मिटाना। | `id` |
| GET | `/inventory/logs` | ऑडिट लॉग; `product_id`, `location_id`, `change_type`, `start_date`, `end_date`, `limit`, `offset` स्वीकार करता है। | – |
| POST | `/inventory/sync` | स्टॉक सिंक अभी चलाना। | – |
| GET | `/inventory/low-stock` | किसी सीमा पर या उससे कम वाले प्रोडक्ट; `threshold`, `limit` स्वीकार करता है। | – |
| POST | `/inventory/products/{product_id}/adjust` | स्टॉक घटाना-बढ़ाना; `reason` और `location_id` स्वीकार करता है। | `product_id`, `quantity` |
| GET | `/inventory/products/{product_id}/history` | एक प्रोडक्ट के स्टॉक का इतिहास; `limit` स्वीकार करता है। | `product_id` |
| GET | `/inventory/transfers` | ट्रांसफ़र की सूची; `status`, `limit`, `offset` स्वीकार करता है। | – |
| POST | `/inventory/transfers` | ट्रांसफ़र बनाना; `notes` स्वीकार करता है। | `from_location_id`, `to_location_id`, `product_id`, `quantity` |
| GET | `/inventory/transfers/{id}` | एक ट्रांसफ़र पढ़ना। | `id` |
| POST | `/inventory/transfers/{id}/ship` | ट्रांसफ़र को रास्ते में होने की स्थिति में ले जाना। | `id` |
| POST | `/inventory/transfers/{id}/complete` | ट्रांसफ़र पूरा करना। | `id` |
| POST | `/inventory/transfers/{id}/cancel` | ट्रांसफ़र रद्द करना; `reason` स्वीकार करता है। | `id` |
| GET | `/inventory/settings` | ऊपर की सेटिंग्स पढ़ना। | – |
| POST | `/inventory/settings` | ऊपर की सेटिंग्स अपडेट करना। | – |

ट्रांसफ़र `pending`, `in_transit`, `completed` और `cancelled` से गुज़रता है; सिर्फ़ लंबित या रास्ते में मौजूद ट्रांसफ़र रद्द किया जा सकता है।

## WooCommerce से जुड़ाव {#woocommerce-integration}

मॉड्यूल चालू हो और लाइसेंस में शामिल हो, तब `registerHooks()` इन्हें जोड़ता है।

| हुक | मकसद |
| --- | --- |
| `woocommerce_product_set_stock` | स्टॉक का बदलाव दर्ज करना। |
| `woocommerce_variation_set_stock` | वैरिएशन के स्टॉक का बदलाव दर्ज करना। |
| `woocommerce_order_status_changed` | ऑर्डर की स्थिति बदलने से हुआ स्टॉक का बदलाव दर्ज करना। |
| `admin_init` | सेटिंग्स रजिस्टर करना। |
| `woocommerce_get_stock_html` | स्टॉक का संदेश बदलना। |
| `woocommerce_after_add_to_cart_form` | हर जगह का स्टॉक दिखाना। |
| `woocommerce_before_shop_loop_item_title` | सूची में स्टॉक का बैज दिखाना। |
| `manage_product_posts_columns` और `manage_product_posts_custom_column` | प्रोडक्ट की सूची में स्टॉक का कॉलम जोड़ना। |
| `wp_enqueue_scripts` | स्टॉक दिखाने वाली फ़ाइलें लोड करना। |

## डेटाबेस स्कीमा {#database-schema}

मॉड्यूल चालू करने पर `Schema/DatabaseSchema.php` इन्हें बनाता है।

| टेबल | इसमें क्या रहता है |
| --- | --- |
| `{prefix}aiowc_inventory_locations` | जगहें: नाम, कोड, पता, संपर्क, डिफ़ॉल्ट होने का निशान, चालू होने का निशान, प्राथमिकता। |
| `{prefix}aiowc_inventory_logs` | स्टॉक के बदलाव: प्रोडक्ट, जगह, बदलाव का प्रकार और वजह। |
| `{prefix}aiowc_inventory_transfers` | जगहों के बीच ट्रांसफ़र, उनकी स्थिति के साथ। |

## बैकग्राउंड जॉब {#background-jobs}

मॉड्यूल चालू करने पर रजिस्टर होते हैं और बंद करने पर शेड्यूल से हट जाते हैं।

| हुक | शेड्यूल | मकसद |
| --- | --- | --- |
| `aiowc_inventory_low_stock_alerts` | रोज़ाना | कम स्टॉक वाले 100 तक प्रोडक्ट `alert_email` को ईमेल करता है। `enable_low_stock_alerts` बंद हो, तो तुरंत लौट जाता है। |
| `aiowc_inventory_stock_sync` | `sync_interval` के हिसाब से | स्टॉक का स्तर जांचता है और अटके हुए ट्रांसफ़र निपटाता है। `enable_auto_sync` बंद हो, तो तुरंत लौट जाता है। |
| `aiowc_inventory_cleanup` | रोज़ाना | 90 दिन से पुरानी लॉग पंक्तियां और 180 दिन से पुराने, पूरे या रद्द हुए ट्रांसफ़र मिटाता है। दोनों अवधियां जॉब में तय हैं। |

## प्लान की सीमाएं {#entitlement-limits}

एंटाइटलमेंट या तो पूरा मिलता है या नहीं: `inventory` के बिना मॉड्यूल बंद रहता है, और तब तक ऊपर का कुछ भी लोड नहीं होता। कोड में जगहों, ट्रांसफ़र या लॉग की पंक्तियों पर लाइसेंस का कोई कोटा नहीं है।

## मौजूदा कमियां {#known-gaps}

मॉड्यूल के REST रूट सिर्फ़ डेटा लौटाते हैं, जबकि प्लगइन के बाकी हिस्से जवाब को साझा ढांचे में लपेटते हैं। ये एंडपॉइंट पढ़ने वाले क्लाइंट को सीधी बॉडी की उम्मीद रखनी चाहिए।

मॉड्यूल बंद करने पर उसके जॉब शेड्यूल से हट जाते हैं, लेकिन उसकी तीनों टेबल और उनकी पंक्तियां रहती हैं, इसलिए मॉड्यूल बंद करके दोबारा चालू करने पर भी स्टॉक का इतिहास बना रहता है।
