---
id: pre-orders-advanced
title: "प्री-ऑर्डर (उन्नत)"
description: "WooCommerce प्रोडक्ट स्टॉक आने से पहले बेचें: चेकआउट पर अग्रिम रकम लें, हर प्री-ऑर्डर को उसकी अपनी स्थितियों से गुज़रते देखें, और रिलीज़ पर बाकी रकम वसूलें।"
keywords:
  - woocommerce pre-orders
  - deposit payment
  - balance capture
  - release date
format: md
---
## मकसद {#goal}

प्रोडक्ट स्टॉक में आने से पहले बेचें, चेकआउट पर अग्रिम रकम लें, और रिलीज़ होने पर बाकी रकम वसूलें। ग्राहक के ऑर्डर से प्री-ऑर्डर का रिकॉर्ड बनता है, उसकी अपनी स्थिति से उस पर नज़र रहती है, और तय समय वाला जॉब स्टोर के मौजूदा WooCommerce पेमेंट गेटवे से उसका हिसाब पूरा करता है।

## टियर और एंटाइटलमेंट {#tier-and-entitlement}

| फ़ील्ड | मान |
| --- | --- |
| टियर | प्रीमियम |
| एंटाइटलमेंट कुंजी | `pre-orders-advanced` |
| एडमिन टैब | `pre-orders` |
| मॉड्यूल कुंजी | `pre-orders-advanced` |
| सेटिंग्स का उपसर्ग | `aiowc_po_` |

हुक तभी रजिस्टर होते हैं जब `aiowc_module_enabled_pre-orders-advanced` सही हो और लाइसेंस `pre-orders-advanced` एंटाइटलमेंट की अनुमति दे।

## कोड क्या करता है {#what-the-code-does}

- प्रोडक्ट के दो मेटा फ़ील्ड उसे प्री-ऑर्डर बनाते हैं और उपलब्ध होने की संभावित तारीख देते हैं।
- प्री-ऑर्डर बनाया गया प्रोडक्ट `woocommerce_product_is_in_stock` से स्टॉक में दिखता है, इसलिए स्टॉक न होने पर भी खरीदा जा सकता है, और प्रोडक्ट के सार में एक बैज दिखाता है।
- ऑर्डर प्रोसेस होने पर उसकी हर प्री-ऑर्डर लाइन एक प्री-ऑर्डर रिकॉर्ड बनती है, जिसमें प्रोडक्ट, वैरिएशन, ग्राहक, ऑर्डर, अग्रिम रकम का प्रकार और मान, प्रोडक्ट की कीमत और उपलब्ध होने की तारीख रहती है।
- बाकी रकम इस तरह वसूली जाती है: ऑर्डर में इस्तेमाल हुए गेटवे के लिए ग्राहक का सहेजा हुआ डिफ़ॉल्ट WooCommerce भुगतान टोकन लिया जाता है और उस गेटवे का अपना `process_payment` कॉल होता है। प्लगइन के साथ अपनी कोई पेमेंट सेवा नहीं आती; वह उसी गेटवे को चलाता है जो स्टोर में पहले से है।
- जो वसूली आगे नहीं बढ़ सकती, वह प्री-ऑर्डर को वजह के साथ `failed` दर्ज करती है — `wc_unavailable`, `order_missing`, `no_customer_or_gateway`, `no_token`, `gateway_unavailable`, `gateway_failed` या `exception`।
- ग्राहक को जाने वाली सूचनाएं हर प्री-ऑर्डर पर लॉग होती हैं और `wp_mail` से भेजी जाती हैं। उनके प्रकार हैं `confirmation`, `reminder`, `charge_due`, `charged`, `shipping_soon`, `shipped` और `failed`।
- एक शॉर्टकोड, जिससे ग्राहक अपने प्री-ऑर्डर की स्थिति देख सकता है।

## सेटिंग्स {#settings}

`ModuleSettings` से `aiowc_po_` उपसर्ग के साथ पढ़ी जाती हैं; डिफ़ॉल्ट `PreOrdersAdvancedModule::DEFAULTS` में हैं। सेटिंग्स का एंडपॉइंट ठीक यही छह कुंजियां स्वीकार करता है।

| सेटिंग | डिफ़ॉल्ट | मतलब |
| --- | --- | --- |
| `enable_pre_orders` | `true` | प्री-ऑर्डर के काम का मुख्य स्विच |
| `require_deposit` | `false` | पूरी कीमत के बजाय अग्रिम रकम ली जाए या नहीं |
| `deposit_type` | `percentage` | `deposit_amount` को कैसे पढ़ा जाए |
| `deposit_amount` | `50.0` | अग्रिम रकम कितनी हो, प्रकार के हिसाब से प्रतिशत या तय रकम |
| `auto_charge_on_release` | `true` | रोज़ाना का वसूली जॉब बाकी रकम अपने-आप वसूले या नहीं |
| `notify_before_days` | `7` | उपलब्ध होने की तारीख से कितने दिन पहले याद दिलाई जाए |

## प्रोडक्ट के फ़ील्ड {#product-fields}

`woocommerce_product_options_advanced` पर WooCommerce के प्रोडक्ट एडिटर में दिखते हैं और `woocommerce_process_product_meta` पर सहेजे जाते हैं। सहेजने वाला हैंडलर `edit_product` जांचता है और प्रोडक्ट-मेटा का nonce खुद परखता है, यह मानकर नहीं चलता कि WooCommerce ने परख लिया होगा।

| मेटा कुंजी | फ़ील्ड | मतलब |
| --- | --- | --- |
| `_aiowc_po_enabled` | प्री-ऑर्डर चालू करें (चेकबॉक्स) | `yes` या `no` के रूप में सहेजा जाता है |
| `_aiowc_po_availability` | उपलब्ध होने की तारीख (`YYYY-MM-DD`) | रिलीज़ की संभावित तारीख |

## एडमिन स्क्रीन {#admin-screen}

एडमिन टैब `pre-orders`। वह प्री-ऑर्डर उनकी स्थिति के हिसाब से दिखाता है और हर रिकॉर्ड पर वे एक्शन देता है जो REST में हैं — वसूलना, रद्द करना, पूरा करना और सूचना भेजना — साथ में सेटिंग्स का फ़ॉर्म।

## डेटाबेस स्कीमा {#database-schema}

इन्हें `Schema/PreOrdersSchema.php` स्कीमा संस्करण `1.0.0` पर बनाता है।

| टेबल | इसमें क्या रहता है |
| --- | --- |
| `{prefix}aiowc_pre_orders` | प्री-ऑर्डर की हर लाइन की एक पंक्ति, अग्रिम रकम, बाकी रकम, स्थिति और उपलब्ध होने की तारीख के साथ |
| `{prefix}aiowc_pre_order_notifications` | किसी प्री-ऑर्डर के लिए भेजी गई सूचनाओं का लॉग |

## REST एंडपॉइंट {#rest-endpoints}

नेमस्पेस `aiowc/v1`। सभी जवाब साझा ढांचे में आते हैं।

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट | अनुमति |
| --- | --- | --- | --- | --- |
| GET | `/pre-orders` | प्री-ऑर्डर की सूची, `status` से फ़िल्टर हो सकने वाली, पेजों में बंटी | — | मैनेज |
| POST | `/pre-orders` | प्री-ऑर्डर का रिकॉर्ड बनाना | `product_id`, `order_id` | मैनेज |
| GET | `/pre-orders/{id}` | एक प्री-ऑर्डर पढ़ना | `id` | अपना रिकॉर्ड या मैनेज |
| POST | `/pre-orders/{id}/charge` | बाकी रकम अभी वसूलना | `id` | मैनेज |
| POST | `/pre-orders/{id}/cancel` | प्री-ऑर्डर रद्द करना | `id` | मैनेज |
| POST | `/pre-orders/{id}/fulfill` | प्री-ऑर्डर को पूरा दर्ज करना | `id` | मैनेज |
| POST | `/pre-orders/{id}/notify` | दिए गए `type` की एक सूचना भेजना | `id`, `type` | मैनेज |
| GET | `/pre-orders/my` | साइन इन किए हुए ग्राहक के प्री-ऑर्डर | — | साइन इन किया हुआ |
| GET | `/pre-orders/settings` | सेटिंग्स पढ़ना | — | मैनेज |
| PUT / PATCH / POST | `/pre-orders/settings` | सेटिंग्स अपडेट करना | — | मैनेज |

`POST /pre-orders` ये भी स्वीकार करता है: `variation_id`, `user_id`, `deposit_type`, `deposit_amount`, `product_price` और `availability_date`।

## WooCommerce से जुड़ाव {#woocommerce-integration}

| हुक | प्राथमिकता | असर |
| --- | --- | --- |
| `woocommerce_product_options_advanced` | डिफ़ॉल्ट | प्रोडक्ट के दोनों फ़ील्ड दिखाता है |
| `woocommerce_process_product_meta` | 10 | प्रोडक्ट के दोनों फ़ील्ड सहेजता है |
| `woocommerce_product_is_in_stock` | 10 | प्री-ऑर्डर प्रोडक्ट को स्टॉक में बताता है |
| `woocommerce_single_product_summary` | 24 | प्री-ऑर्डर का बैज दिखाता है |
| `woocommerce_checkout_order_processed` | 30 | ऑर्डर की लाइनों से प्री-ऑर्डर के रिकॉर्ड बनाता है |

### शॉर्टकोड {#shortcode}

| शॉर्टकोड | काम |
| --- | --- |
| `[aiowc_pre_order_status]` | मौजूदा ग्राहक के प्री-ऑर्डर की स्थिति दिखाता है |

कोई ब्लॉक रजिस्टर नहीं होता।

### चलने वाले एक्शन {#emitted-actions}

| एक्शन | कब चलता है |
| --- | --- |
| `aiowc_pre_order_charged` | बाकी रकम की वसूली सफल हो, या वसूलने को कुछ बचा ही न हो |
| `aiowc_track_event`, `pre_order_charged` के साथ | गेटवे की वसूली सफल हो |

## बैकग्राउंड जॉब {#background-jobs}

दोनों WordPress के cron शेड्यूलर पर रोज़ाना चलते हैं।

| हुक | काम |
| --- | --- |
| `aiowc_pre_orders_charge` | `auto_charge_on_release` चालू हो, तो रिलीज़ हो चुके प्री-ऑर्डर की बाकी रकम वसूलता है |
| `aiowc_pre_orders_notify` | रिलीज़ की तारीख से `notify_before_days` पहले उपलब्धता की याद भेजता है |

## प्लान की सीमाएं {#entitlement-limits}

`pre-orders-advanced` एंटाइटलमेंट पूरे मॉड्यूल को खोलता या बंद रखता है। मॉड्यूल के कोड में प्री-ऑर्डर प्रोडक्ट या रिकॉर्ड की संख्या पर कोई सीमा नहीं है।

## संबंधित दस्तावेज़ {#related-documentation}

- [मॉड्यूल आर्किटेक्चर](/reference/architecture)
