---
id: multi-currency
title: "मल्टी-करेंसी: ज़्यादा मुद्राओं में कीमतें"
sidebar_label: "मल्टी-करेंसी"
description: "कई मुद्राओं में बेचें: तय समय पर विनिमय दर, हर मुद्रा की राउंडिंग और मार्कअप, हर प्रोडक्ट की तय कीमत, विज़िटर की जगह की पहचान और गेटवे की सीमाएं।"
keywords:
  - woocommerce multi currency
  - currency switcher
  - exchange rates
  - geolocation currency
format: md
---
## परिचय {#overview}

मल्टी-करेंसी से स्टोर कई मुद्राओं में कीमत दिखा और भुगतान ले सकता है। मुद्रा एक सहेजी हुई पंक्ति है, जिसमें उसका चिह्न, लिखने का तरीका, विनिमय दर, राउंडिंग और चाहें तो मार्कअप रहते हैं, और मॉड्यूल हर उस जगह कीमत बदलता है जहां WooCommerce उसे दिखाता है।

यह सिर्फ़ कीमत बदलने तक नहीं रुकता। मुद्रा विज़िटर की जगह से **पहचानी** जा सकती है और ग्राहक उसे बदल सकता है, किसी खास मुद्रा में किसी खास प्रोडक्ट की **तय कीमत** बदली हुई कीमत की जगह ले सकती है, हर मुद्रा के लिए पेमेंट गेटवे सीमित किए जा सकते हैं, और चुनी हुई मुद्रा स्ट्रक्चर्ड डेटा और कैनॉनिकल URL में भी दिखती है, ताकि सर्च इंजन को एक मुद्रा और ग्राहक को दूसरी न दिखे।

दरें विनिमय दर देने वाली सेवा से तय समय पर आती हैं, और हर बार लाई गई दर इतिहास की टेबल में रहती है।

यह उन स्टोर के लिए है जो दूसरे देशों में बेचते हैं।

## उपलब्धता {#availability}

| विवरण | मान |
| --- | --- |
| मॉड्यूल कुंजी | `multi_currency` |
| टियर | प्रीमियम |
| एंटाइटलमेंट कुंजी | `multi_currency` |
| एडमिन टैब | `multi-currency` |
| चालू होने का ऑप्शन | `aiowc_module_enabled_multi_currency` (चालू न किए जाने तक बंद) |
| REST नेमस्पेस | `aiowc/v1` |

मॉड्यूल चालू करने पर नीचे दी गई तीन टेबल बनती हैं, और दरें अपडेट करने और इतिहास की सफ़ाई वाले जॉब शेड्यूल होते हैं।

`registerHooks()` खुद लाइसेंस की जांच नहीं करता; इसे कॉल करने से पहले यह रोक मॉड्यूल रजिस्ट्री एक ही जगह से लगाती है।

## सेटिंग्स {#settings}

`aiowc_mc_` उपसर्ग के नीचे सहेजी जाती हैं। सबसे ज़रूरी सेटिंग `rate_provider` है, जिसका डिफ़ॉल्ट **`open_exchange_rates`** है।

## मुद्राएं {#currencies}

| फ़ील्ड | मतलब |
| --- | --- |
| `code`, `name`, `symbol` | मुद्रा, उसका नाम और उसका चिह्न। |
| `symbol_position` | `left`, `right`, `left_space` या `right_space`। |
| `decimal_separator`, `thousand_separator`, `decimals` | रकम कैसे लिखी जाती है। |
| `exchange_rate`, `rate_updated_at` | मूल मुद्रा के मुकाबले दर, दशमलव के दस अंकों तक, और वह कब तय हुई। |
| `is_default`, `is_enabled`, `priority` | मूल मुद्रा कौन-सी है, कौन-सी पेश की जाती हैं, और किस क्रम में। |
| `rounding_type`, `rounding_value` | `none`, `up`, `down` या `nearest`, और किस अंतराल तक राउंड करना है। |
| `pricing_markup` | कीमत बदलते समय जुड़ने वाला प्रतिशत, दूसरे देश में बेचने की लागत निकालने के लिए। |
| `flag_emoji` | मुद्रा बदलने वाले कंट्रोल में दिखने वाला झंडा। |

राउंडिंग और मार्कअप से ही सीधा गणित एक ढंग की कीमत बनता है — बदलने पर आया 18.47 हिसाब के नतीजे के बजाय 18.99 दिखाया जा सकता है।

## विनिमय दरें {#exchange-rates}

दो सेवाएं जुड़ी हैं: **Open Exchange Rates** (डिफ़ॉल्ट) और **ExchangeRate-API**।

🔴 **दोनों को API कुंजी चाहिए, और दोनों में से किसी के साथ कुंजी नहीं आती।** कुंजी खाली रहने पर सेवा खुद को बिना सेटअप की बताती है, इसलिए कुंजी न हो तो तय समय वाला अपडेट कुछ नहीं लाता। यह विफलता नहीं है — मॉड्यूल फिर भी चलता है, क्योंकि हर मुद्रा की दर `PUT /multi-currency/rates/{currency}` या एडमिन स्क्रीन से हाथ से तय की जा सकती है। कुंजी के बिना स्टोर को जो नहीं मिलता, वह है दरों का **अपने-आप** अपडेट होना।

हर लाई गई दर उसकी सेवा और समय के साथ इतिहास की टेबल में लिखी जाती है, इसलिए पुरानी बदली हुई कीमत की वजह बताई जा सकती है। इतिहास को उसका अपना जॉब घटाता है।

## तय कीमतें {#fixed-prices}

हर प्रोडक्ट और मुद्रा के लिए बदली हुई कीमत की जगह तय कीमत रखी जा सकती है: तय कीमत की एक पंक्ति में किसी एक मुद्रा में एक प्रोडक्ट या वैरिएशन की सामान्य कीमत, सेल कीमत और सेल की अवधि रहती है। जहां तय कीमत हो, वहां कीमत बदलने के बजाय वही इस्तेमाल होती है; इसी से स्टोर बदली हुई के बजाय एक गोल स्थानीय कीमत रख सकता है।

## पेमेंट गेटवे {#payment-gateways}

गेटवे हर मुद्रा के लिए तय किए जा सकते हैं, और `woocommerce_available_payment_gateways` उसी हिसाब से फ़िल्टर होता है — इसलिए जो गेटवे चुनी हुई मुद्रा में भुगतान नहीं ले सकता, वह चेकआउट के आखिर में विफल होने के बजाय दिखता ही नहीं।

## पहचानना और बदलना {#detection-and-switching}

ग्राहक की मुद्रा 30 दिन चलने वाली कुकी में रहती है। वह उसकी जगह से पहचानी जा सकती है, उसे सुझाई जा सकती है, या वह खुद बदल सकता है — हर एक का अपना सार्वजनिक रूट है। मुद्रा बदलने का कंट्रोल विजेट के रूप में और `[aiowc_currency_switcher]` शॉर्टकोड के रूप में मिलता है।

## SEO {#seo-handling}

मॉड्यूल `get_canonical_url`, `woocommerce_structured_data_product`, और Yoast के `wpseo_canonical` और `wpseo_sitemap_entry` से जुड़ता है। मकसद यह है कि क्रॉलर को हर बार अलग कीमत के बजाय एक कैनॉनिकल पेज और एक जैसा स्ट्रक्चर्ड डेटा दिखे।

## एडमिन स्क्रीन {#admin-screen}

**मल्टी-करेंसी** टैब मुद्राएं संभालता है — बनाना, बदलना, एक साथ कई पर एक्शन, डिफ़ॉल्ट चुनना — ओवरव्यू दिखाता है, दर देने वाली सेवाएं और उनका सेटअप बताता है, हाथ से दर तय करता है, दरों का अपडेट चलाता है, हर मुद्रा की दर का इतिहास दिखाता है, हर प्रोडक्ट की तय कीमतें संभालता है, और तय करता है कि किस मुद्रा में कौन-सा गेटवे मिले।

## REST API एंडपॉइंट {#rest-api-endpoints}

सभी रूट `aiowc/v1` पर हैं और `{ success, data, message }` रिस्पॉन्स ढांचे में जवाब देते हैं।

### एडमिन रूट — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| मेथड | पाथ | काम |
| --- | --- | --- |
| GET / POST | `/multi-currency/currencies` | मुद्राओं की सूची और नई बनाना। |
| GET / PATCH / PUT / POST / DELETE | `/multi-currency/currencies/{id}` | एक मुद्रा संभालना। |
| POST | `/multi-currency/currencies/{id}/set-default` | किसी मुद्रा को मूल मुद्रा बनाना। |
| POST | `/multi-currency/currencies/bulk` | एक साथ कई पर एक्शन लगाना। |
| GET | `/multi-currency/overview` | कॉन्फ़िगरेशन का सार। |
| GET | `/multi-currency/providers` | दर देने वाली सेवाएं और हर एक का सेटअप हुआ है या नहीं। |
| PATCH / PUT / POST | `/multi-currency/rates/{currency}` | हाथ से दर तय करना। |
| GET | `/multi-currency/rates/history` | किसी मुद्रा की पुरानी दरें। |
| POST | `/multi-currency/rates/update` | दरें अभी लाना। |
| GET / POST | `/multi-currency/products/{product_id}/prices` | तय कीमतें पढ़ना और रखना। |
| DELETE | `/multi-currency/products/{product_id}/prices/{currency}` | तय कीमत हटाना। |
| GET | `/multi-currency/gateways` | हर मुद्रा में कौन-से गेटवे मिलते हैं। |
| PATCH / PUT / POST | `/multi-currency/gateways/{gateway_id}` | गेटवे का मोड तय करना। |
| GET / PATCH / PUT / POST | `/multi-currency/settings` | सेटिंग्स पढ़ना और लिखना। |

### स्टोरफ़्रंट के रूट — सार्वजनिक, रेट लिमिट के साथ {#storefront-routes--public-rate-limited}

| मेथड | पाथ | काम |
| --- | --- | --- |
| GET | `/public/currencies` | पेश की गई मुद्राएं। |
| GET | `/public/currency` | विज़िटर की मौजूदा मुद्रा। |
| POST | `/public/currency/switch` | मुद्रा बदलना (`code`)। |
| POST | `/public/currency/detect` | जगह से मुद्रा पहचानना। |
| GET | `/public/currency/suggest` | बदले बिना कोई मुद्रा सुझाना। |
| GET | `/public/currency/gateways` | मौजूदा मुद्रा में कौन-से गेटवे चलते हैं। |
| GET | `/public/convert` | एक कीमत बदलना (`price`)। |
| POST | `/public/convert/batch` | एक साथ कई कीमतें बदलना (`prices`)। |

एक साथ कई वाला रूट इसलिए है कि कैटलॉग का पेज हर प्रोडक्ट के अलग अनुरोध के बजाय एक ही अनुरोध में कीमतें बदल ले।

## WooCommerce से जुड़ाव {#woocommerce-integration}

| हिस्सा | हुक |
| --- | --- |
| मुद्रा | `woocommerce_currency`, `woocommerce_currency_symbol`, `wc_price_args` |
| प्रोडक्ट की कीमत | `woocommerce_product_get_price`, `_get_regular_price`, `_get_sale_price`, मेल खाते तीन `product_variation_get_*` फ़िल्टर, `woocommerce_variation_prices`, `woocommerce_get_variation_prices_hash` |
| दिखावट | `woocommerce_get_price_html`, `woocommerce_cart_item_price`, `_cart_item_subtotal` |
| कार्ट | `woocommerce_before_calculate_totals`, `woocommerce_before_cart`, `woocommerce_add_to_cart_fragments`, `woocommerce_widget_shopping_cart_before_buttons` |
| चेकआउट | `woocommerce_before_checkout_form`, `_checkout_process`, `_checkout_create_order`, `_checkout_order_created` |
| गेटवे | `woocommerce_available_payment_gateways` |
| शिपिंग | `woocommerce_package_rates` |
| कूपन | `woocommerce_coupon_get_amount` |
| ऑर्डर | `woocommerce_admin_order_data_after_billing_address`, `woocommerce_email_order_meta_fields` |
| SEO | `get_canonical_url`, `woocommerce_structured_data_product`, `wpseo_canonical`, `wpseo_sitemap_entry` |
| अन्य | `widgets_init`, `wp_head`, `wp_enqueue_scripts`, `wp_ajax_aiowc_get_mini_cart` और उसका `nopriv` जोड़ीदार |

वैरिएशन की कीमतों के **हैश** वाला फ़िल्टर मायने रखता है: उसके बिना WooCommerce एक मुद्रा की वैरिएशन कीमतें कैश करके सबको वही दिखाता।

## डेटाबेस स्कीमा {#database-schema}

| टेबल | इसमें क्या रहता है |
| --- | --- |
| `{prefix}aiowc_currencies` | मुद्राएं: कोड, नाम, चिह्न और उसकी जगह, विभाजक और दशमलव, दर और वह कब तय हुई, डिफ़ॉल्ट और चालू होने के निशान, प्राथमिकता, राउंडिंग, मार्कअप, झंडा। |
| `{prefix}aiowc_exchange_rate_history` | लाई गई हर दर: मुद्रा, मूल मुद्रा, दर, सेवा और समय। |
| `{prefix}aiowc_currency_fixed_prices` | हर प्रोडक्ट और हर मुद्रा की अलग कीमतें: सामान्य और सेल कीमत और सेल की अवधि। |

## बैकग्राउंड जॉब {#background-jobs}

| हुक | काम |
| --- | --- |
| `aiowc_multi_currency_rate_update` | चुनी हुई सेवा से दरें लाता है। |
| `aiowc_multi_currency_history_cleanup` | दरों का इतिहास घटाता है। |

ये Action Scheduler पर चलते हैं। मॉड्यूल अपने अंतराल खुद रजिस्टर करता है — हर घंटे, दिन में दो बार, रोज़ाना और साप्ताहिक — इसलिए अपडेट कितनी बार हो, यह तय नहीं है, स्टोर चुनता है।

## इंटीग्रेशन बनाने वालों के लिए एक्शन हुक {#action-hooks-for-integrators}

| हुक | काम |
| --- | --- |
| `aiowc_currency_changed` | विज़िटर ने मुद्रा बदली। |
| `aiowc_multi_currency_order_created` | ऑर्डर बना, उस मुद्रा के साथ जिसमें वह दिया गया। |
| `aiowc_mini_cart_fragments` | फ़िल्टर — मिनी-कार्ट के वे हिस्से बदलना जिन्हें मॉड्यूल ताज़ा करता है। |
| `aiowc_track_event`, `aiowc_capture_error` | मॉड्यूल का लाइफ़साइकल और पकड़े गए एरर। |

यह मॉड्यूल `aiowc_get_enabled_currencies` और `aiowc_get_exchange_rate` **देता** भी है, जिन्हें पढ़कर [गिफ़्ट कार्ड और स्टोर क्रेडिट](/modules/reference/gift-cards) कार्ड की कीमत ग्राहक की मुद्रा में लगाता है।

## प्लान की सीमाएं {#entitlement-limits}

`multi_currency` या तो पूरा मिलता है या नहीं; मुद्राओं, दरों या तय कीमतों की संख्या पर कोई सीमा नहीं है।

## हेल्थ जांच {#health-check}

टेबल न मिलने पर या WooCommerce सक्रिय न होने पर मॉड्यूल चेतावनी देता है, नहीं तो बताता है कि वह सामान्य रूप से काम कर रहा है।

## मौजूदा कमियां {#known-gaps}

- **दरों के अपने-आप अपडेट के लिए दोनों में से किसी एक सेवा की API कुंजी चाहिए, और साथ में कोई नहीं दी जाती।** कुंजी के बिना तय समय वाला जॉब कुछ नहीं लाता और दरें चुपचाप वहीं रहती हैं जहां पिछली बार तय हुई थीं। दरें हाथ से तय करें, या कुंजी जोड़ें। सेवाओं की सूची वाला एंडपॉइंट बताता है कि किसका सेटअप हुआ है, इसलिए इसे जांचा जा सकता है।
- मॉड्यूल प्रोडक्ट की कीमतें WooCommerce के उन्हीं हुक से फ़िल्टर करता है जो कीमत के दोनों मॉड्यूल इस्तेमाल करते हैं। मल्टी-करेंसी को [डायनैमिक प्राइसिंग](/modules/reference/dynamic-pricing) या [डायनैमिक प्राइसिंग के नियम](/modules/reference/dynamic-pricing-rules) के साथ चलाने का मतलब है कि कई फ़िल्टर एक ही कीमत बदलते हैं, और नतीजा फ़िल्टर के क्रम पर निर्भर रहता है।
- मार्कअप और राउंडिंग का नियम हर मुद्रा का है, प्रोडक्ट या श्रेणी का नहीं, इसलिए स्टोर सिर्फ़ उन आइटम की कीमत नहीं बढ़ा सकता जिन्हें बाहर भेजना महंगा है।
- दरों का इतिहास तय समय पर घटता है, और मुद्रा के बाकी विकल्पों के साथ उसे रखने की अवधि की कोई सेटिंग नहीं दी गई।
