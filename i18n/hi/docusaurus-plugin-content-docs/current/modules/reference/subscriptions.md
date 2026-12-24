---
id: subscriptions
title: "सब्सक्रिप्शन: WooCommerce में बार-बार होने वाली बिलिंग"
sidebar_label: "सब्सक्रिप्शन"
description: "बार-बार होने वाली बिलिंग: ट्रायल, साइनअप शुल्क, तय समय पर नवीनीकरण, दर्ज होने वाली दोबारा कोशिशें, जांच से गुज़रते स्थिति के बदलाव और ग्राहक का अपना प्रबंधन।"
keywords:
  - woocommerce subscriptions
  - recurring payments
  - subscription renewals
  - payment retries
format: md
---
## परिचय {#overview}

सब्सक्रिप्शन एक नया प्रोडक्ट प्रकार जोड़ता है और वह सब जो बार-बार के भुगतान को चलाए रखता है: बिलिंग की अवधि और अंतराल, चाहें तो मुफ़्त ट्रायल, चाहें तो साइनअप शुल्क, और अगले भुगतान की तारीख जिससे नवीनीकरण वाला जॉब काम करता है।

नवीनीकरण WooCommerce का नया ऑर्डर बनाता है और सहेजे हुए गेटवे टोकन से भुगतान लेता है। वह विफल हो, तो सब्सक्रिप्शन बस रुक नहीं जाता — **दोबारा कोशिश का शेड्यूल** और कोशिशें करता है, हर एक अपने नतीजे और गेटवे के जवाब के साथ दर्ज होती है, इसलिए विफलता का एक नतीजा नहीं, पूरा इतिहास रहता है।

स्थिति का हर बदलाव अपने लॉग में वजह और करने वाले के साथ लिखा जाता है, और स्थिति मनमाने ढंग से नहीं, जांच से गुज़रकर बदलती है।

ग्राहक अपने सब्सक्रिप्शन अपने खाते से संभालते हैं: रद्द करना, रोकना, फिर शुरू करना, और चालू सब्सक्रिप्शन का बिलिंग या शिपिंग पता बदलना।

यह उन स्टोर के लिए है जो कुछ भी बार-बार के भुगतान पर बेचते हैं।

## उपलब्धता {#availability}

| विवरण | मान |
| --- | --- |
| मॉड्यूल कुंजी | `subscriptions` |
| टियर | प्रीमियम |
| एंटाइटलमेंट कुंजी | `subscriptions` |
| एडमिन टैब | `subscriptions` |
| चालू होने का ऑप्शन | `aiowc_module_enabled_subscriptions` (चालू न किए जाने तक बंद) |
| REST नेमस्पेस | `aiowc/v1` |
| प्रोडक्ट प्रकार | सब्सक्रिप्शन |

मॉड्यूल चालू करने पर नीचे दी गई चार टेबल बनती हैं और इसके जॉब शेड्यूल होते हैं।

`registerHooks()` खुद लाइसेंस की जांच नहीं करता; यह रोक मॉड्यूल रजिस्ट्री एक ही जगह से लगाती है। वह प्रोडक्ट प्रकार, फ़्रंट-एंड, जॉब और ईमेल ऑटोमेशन के ट्रिगर रजिस्टर करता है।

## सेटिंग्स {#settings}

यह मॉड्यूल `DEFAULTS` कॉन्स्टेंट घोषित नहीं करता। इसकी सेटिंग्स `GET`/`PUT /subscriptions/settings` से पढ़ी और लिखी जाती हैं।

## सब्सक्रिप्शन की जानकारी {#the-subscription}

| फ़ील्ड | मतलब |
| --- | --- |
| `status` | वह अपने सफ़र में कहां है। बनते समय `pending`। |
| `parent_order_id`, `last_order_id` | वह ऑर्डर जिससे यह बना, और सबसे हाल का नवीनीकरण। |
| `start_date`, `trial_end_date`, `next_payment_date`, `end_date` | समय-सारणी। |
| `billing_period`, `billing_interval` | डिफ़ॉल्ट रूप से हर `1` `month` — इसलिए "हर 3 महीने" अवधि और अंतराल को मिलाकर बनता है। |
| `recurring_total`, `recurring_tax`, `recurring_shipping` | जो रकम बार-बार ली जाती है, साइनअप शुल्क से अलग रखी हुई। |
| `signup_fee` | शुरू में एक ही बार लिया जाता है। |
| `payment_method`, `payment_token` | गेटवे और **उसका टोकन** — कार्ड की जानकारी नहीं। |
| `billing_address`, `shipping_address` | सब्सक्रिप्शन पर ही रहता है, इसलिए बदलाव पुराने ऑर्डर को छुए बिना आगे के नवीनीकरण पर लगता है। |
| `requires_manual_renewal` | तब तय होता है जब गेटवे अपने-आप भुगतान नहीं ले सकता। |
| `retry_count` | भुगतान पाने की कितनी कोशिशें हो चुकी हैं। |

कार्ड के डेटा के बजाय `payment_token` सहेजना सही तरीका है: टोकन वह है जो गेटवे ने जारी किया, और प्लगइन कार्ड को खुद कभी नहीं रखता।

## नवीनीकरण और दोबारा कोशिशें {#renewals-and-retries}

नवीनीकरण वाला जॉब नवीनीकरण का ऑर्डर बनाता है और भुगतान लेता है। विफल होने पर दोबारा कोशिश की टेबल काम संभालती है: हर कोशिश में उसका नंबर, कब शेड्यूल और कब की गई, नतीजा और गेटवे का जवाब दर्ज होता है।

`requires_manual_renewal` ईमानदार रास्ता है — जिस गेटवे में टोकन से भुगतान लेने की सुविधा नहीं, उससे अपने-आप बिलिंग नहीं हो सकती, और सब्सक्रिप्शन हर बार चुपचाप विफल होने के बजाय यह बता देता है।

एडमिन से `POST /subscriptions/{id}/force-renewal` के ज़रिए नवीनीकरण तुरंत भी चलाया जा सकता है; एडमिनिस्ट्रेटर इसी से किसी सब्सक्रिप्शन को हाथ से वापस पटरी पर लाता है।

## स्थिति कैसे संभाली जाती है {#status-handling}

बदलाव `aiowc_subscription_can_transition` फ़िल्टर की जांच से गुज़रते हैं, इसलिए स्टोर उस बदलाव को मना कर सकता है जिसकी उसके अपने नियम इजाज़त नहीं देते। हर बदलाव स्थिति के लॉग में एक पंक्ति लिखता है: पुरानी और नई स्थिति, वजह और किसने किया।

पेमेंट गेटवे हर सब्सक्रिप्शन के लिए `aiowc_subscription_filter_payment_gateways` से छांटे जा सकते हैं, और मॉड्यूल `woocommerce_available_payment_gateways` को भी फ़िल्टर करता है — इसलिए जो गेटवे बार-बार का भुगतान नहीं ले सकता, वह सब्सक्रिप्शन की खरीद पर नहीं दिखता।

## रिपोर्ट {#reporting}

`GET /subscriptions/overview` सब्सक्रिप्शन की पूरी सूची से **हर महीने आने वाला नियमित राजस्व** और **छोड़ने की दर** निकालता है — रद्द हुए, रद्द और चालू के जोड़ के मुकाबले — साथ में हर स्थिति की गिनती। यह डेटा से निकली असली रिपोर्ट है, सिर्फ़ पंक्तियों की गिनती नहीं।

## एडमिन स्क्रीन {#admin-screen}

**सब्सक्रिप्शन** टैब सब्सक्रिप्शन की सूची और MRR और छोड़ने की दर वाला ओवरव्यू दिखाता है; किसी एक को रद्द करता, रोकता, फिर शुरू करता, उसकी तारीख बदलता और नवीनीकरण तुरंत चलाता है; उसके ऑर्डर, स्थिति का इतिहास और दोबारा कोशिशों का इतिहास पढ़ता है; और सेटिंग्स बदलता है। एक **डायग्नॉस्टिक्स** रूट मॉड्यूल के अपने कॉन्फ़िगरेशन की हालत बताता है।

## REST API एंडपॉइंट {#rest-api-endpoints}

सभी रूट `aiowc/v1` पर हैं और `{ success, data, message }` रिस्पॉन्स ढांचे में जवाब देते हैं।

### एडमिन रूट — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट |
| --- | --- | --- | --- |
| GET | `/subscriptions` | सभी सब्सक्रिप्शन। | – |
| GET | `/subscriptions/{id}` | एक सब्सक्रिप्शन। | `id` |
| POST | `/subscriptions/{id}/cancel` | उसे रद्द करना। | `id` |
| POST | `/subscriptions/{id}/pause` | उसे रोकना। | `id` |
| POST | `/subscriptions/{id}/resume` | उसे फिर शुरू करना। | `id` |
| POST | `/subscriptions/{id}/reschedule` | अगले भुगतान की तारीख बदलना। | `id`, `next_payment_date` |
| POST | `/subscriptions/{id}/force-renewal` | उसका नवीनीकरण अभी करना। | `id` |
| GET | `/subscriptions/{id}/orders` | उसके ऑर्डर। | `id` |
| GET | `/subscriptions/{id}/status-history` | उसकी स्थिति का लॉग। | `id` |
| GET | `/subscriptions/{id}/retry-history` | उसके भुगतान की कोशिशें। | `id` |
| POST | `/subscriptions/cleanup` | सफ़ाई अभी चलाना। | – |
| GET | `/subscriptions/overview` | MRR, छोड़ने की दर और हर स्थिति की गिनती। | – |
| GET | `/subscriptions/diagnostics` | मॉड्यूल की अपनी हेल्थ का विवरण। | – |
| GET / PATCH / PUT / POST | `/subscriptions/settings` | सेटिंग्स पढ़ना और लिखना। | – |

### ग्राहक वाले रूट — ग्राहक की अनुमति की जांच {#customer-routes--customer-permission-check}

| मेथड | पाथ | काम |
| --- | --- | --- |
| GET | `/subscriptions/me` | कॉल करने वाले के सब्सक्रिप्शन। |
| GET | `/subscriptions/me/{id}` | उनमें से एक सब्सक्रिप्शन। |
| POST | `/subscriptions/me/{id}/cancel` | अपना सब्सक्रिप्शन रद्द करना। |
| POST | `/subscriptions/me/{id}/pause` | अपना सब्सक्रिप्शन रोकना। |
| POST | `/subscriptions/me/{id}/resume` | अपना सब्सक्रिप्शन फिर शुरू करना। |
| PATCH / PUT / POST | `/subscriptions/me/{id}/billing-address` | बिलिंग पता अपडेट करना। |
| PATCH / PUT / POST | `/subscriptions/me/{id}/shipping-address` | शिपिंग पता अपडेट करना। |

ग्राहक वाले रूट ढीली अनुमति वाले एडमिनिस्ट्रेटर रूट नहीं हैं; वे ग्राहक की अनुमति की जांच के पीछे एक अलग `/me/` शाखा हैं। इसी अलगाव से कोई ग्राहक ID का अंदाज़ा लगाकर दूसरे का सब्सक्रिप्शन नहीं पढ़ सकता।

## WooCommerce से जुड़ाव {#woocommerce-integration}

| हिस्सा | हुक |
| --- | --- |
| प्रोडक्ट प्रकार | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_product_options_general_product_data`, `woocommerce_process_product_meta_subscription` |
| प्रोडक्ट पेज | `woocommerce_subscription_add_to_cart` |
| कार्ट | `woocommerce_add_cart_item_data`, `_get_cart_item_from_session`, `_add_to_cart_validation`, `_get_item_data`, `_cart_item_price`, `_cart_item_subtotal`, `_cart_calculate_fees`, `_cart_totals_after_order_total` |
| चेकआउट | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_created`, `woocommerce_checkout_registration_required`, `woocommerce_review_order_before_submit`, `_review_order_after_order_total` |
| गेटवे | `woocommerce_available_payment_gateways`, `woocommerce_before_pay_action` |
| भुगतान | `woocommerce_payment_complete`, `woocommerce_order_status_pending_to_processing` |
| ऑर्डर की स्थिति | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_failed` |
| खाता | `woocommerce_account_menu_items` और मॉड्यूल का अपना खाता एंडपॉइंट |

`woocommerce_checkout_registration_required` ध्यान देने लायक है: सब्सक्रिप्शन को बाद में संभालने के लिए खाता चाहिए, इसलिए कार्ट में सब्सक्रिप्शन हो तो मॉड्यूल रजिस्ट्रेशन ज़रूरी कर देता है।

मॉड्यूल **कोई शॉर्टकोड** रजिस्टर नहीं करता।

## डेटाबेस स्कीमा {#database-schema}

| टेबल | इसमें क्या रहता है |
| --- | --- |
| `{prefix}aiowc_subscriptions` | सब्सक्रिप्शन, जैसा ऊपर बताया गया है। |
| `{prefix}aiowc_subscription_items` | किस चीज़ का सब्सक्रिप्शन है: प्रोडक्ट, वैरिएशन, नाम, मात्रा और बार-बार की रकम। |
| `{prefix}aiowc_subscription_status_log` | स्थिति का हर बदलाव: पुरानी और नई स्थिति, वजह, किसने किया। |
| `{prefix}aiowc_subscription_retry_log` | भुगतान पाने की हर कोशिश: कोशिश का नंबर, कब शेड्यूल और कब की गई, नतीजा और गेटवे का जवाब। |

आइटम में अपना `name` और बार-बार की रकम रहती है, इसलिए प्रोडक्ट का नाम या कीमत बदलने के बाद भी सब्सक्रिप्शन बताता है कि क्या खरीदा गया था और किस तय कीमत पर।

## बैकग्राउंड जॉब {#background-jobs}

| हुक | काम |
| --- | --- |
| `aiowc_subscription_renewal` | जिनका समय आ गया, उन नवीनीकरण के ऑर्डर बनाता है और भुगतान लेता है। |
| `aiowc_subscription_retry` | विफल नवीनीकरण की, दोबारा कोशिश के शेड्यूल पर, फिर कोशिश करता है। |
| `aiowc_subscription_renewal_reminder` | ग्राहक को बताता है कि नवीनीकरण आने वाला है। |
| `aiowc_subscription_cleanup` | पुरानी पंक्तियां हटाता है। |

## इंटीग्रेशन बनाने वालों के लिए एक्शन हुक {#action-hooks-for-integrators}

लाइफ़साइकल: `aiowc_subscription_created`, `_activated`, `_cancelled`, `_pending_cancel`, `_paused`, `_resumed`, `_reactivated`, `_on_hold`, `_expired`, `_rescheduled`, `_status_changed`।

भुगतान: `aiowc_subscription_payment_failed`, `_renewal_order_created`, `_renewal_payment_complete`, `_payment_method_updated`, `_manual_renewal_required`, और `aiowc_process_subscription_payment`।

फ़िल्टर: `aiowc_subscription_can_transition`, `_filter_payment_gateways`, `_allow_cart_mixing`, `_price_html`, `_add_to_cart_text`, `_single_add_to_cart_text`, `_add_to_cart_url`, `_customer_action`।

`aiowc_subscription_allow_cart_mixing` तय करता है कि सब्सक्रिप्शन और एक बार खरीदा जाने वाला प्रोडक्ट एक ही कार्ट में रह सकते हैं या नहीं। यह तकनीकी रोक नहीं, स्टोर की नीति है — इसीलिए यह फ़िल्टर है।

## प्लान की सीमाएं {#entitlement-limits}

`subscriptions` या तो पूरा मिलता है या नहीं; सब्सक्रिप्शन, आइटम या नवीनीकरण की संख्या पर कोई सीमा नहीं है।

## हेल्थ जांच {#health-check}

टेबल न मिलने पर या WooCommerce सक्रिय न होने पर मॉड्यूल चेतावनी देता है, नहीं तो बताता है कि सामान्य रूप से काम कर रहा है। डायग्नॉस्टिक्स रूट ज़्यादा जानकारी देता है।

## मौजूदा कमियां {#known-gaps}

- **वेरिएबल सब्सक्रिप्शन का प्रोडक्ट प्रकार नहीं है।** सब्सक्रिप्शन एक ही प्रोडक्ट प्रकार है; बिलिंग के कई विकल्पों वाला प्लान एक प्रोडक्ट के वैरिएशन के बजाय अलग-अलग प्रोडक्ट के रूप में बनता है।
- **ग्राहक मॉड्यूल के अपने रूट से भुगतान का तरीका नहीं बदल सकता।** वह रद्द कर सकता है, रोक सकता है, फिर शुरू कर सकता है और पते बदल सकता है; सहेजा हुआ भुगतान टोकन बदलना गेटवे के अपने क्रम पर निर्भर है, और `aiowc_subscription_payment_method_updated` किसी और के चलाने के लिए है।
- अपने-आप नवीनीकरण इस पर निर्भर है कि गेटवे टोकन से भुगतान ले सके। जहां ऐसा नहीं है, वहां `requires_manual_renewal` तय होता है और ग्राहक को हर नवीनीकरण का भुगतान खुद करना पड़ता है — यह ईमानदार विकल्प है, लेकिन गेटवे चुनने से पहले इसे समझ लेना चाहिए।
- मॉड्यूल में सेटिंग्स का कोई कॉन्स्टेंट नहीं है, इसलिए कोड में ऐसी कोई एक जगह नहीं जो डिफ़ॉल्ट बताए।
- MRR और छोड़ने की दर किसी चुनी हुई अवधि के लिए नहीं, सभी सब्सक्रिप्शन पर निकाली जाती हैं, इसलिए वे बताती हैं कि "अभी कुल हाल क्या है", यह नहीं कि "पिछला महीना कैसा रहा"।
