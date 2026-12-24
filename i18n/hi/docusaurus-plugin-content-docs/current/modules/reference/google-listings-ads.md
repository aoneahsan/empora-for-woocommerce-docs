---
id: google-listings-ads
title: "Google Listings & Ads"
description: "OAuth से जुड़ा Google Merchant Center सिंक: सिर्फ़ बदले हुए प्रोडक्ट भेजना, लिस्टिंग की स्थिति और जांच की समस्याएं वापस पढ़ना, और टोकन एन्क्रिप्ट करके रखना।"
keywords:
  - google merchant center
  - woocommerce google shopping
  - product sync
  - google content api
format: md
---
## परिचय {#overview}

Google Listings & Ads स्टोर को **OAuth** से Google Merchant Center खाते से जोड़ता है और Content API से उसमें प्रोडक्ट भेजता है। हर प्रोडक्ट की एक जोड़ वाली पंक्ति होती है, जिसमें उसकी Google ऑफ़र ID, Google की बताई लिस्टिंग की स्थिति — लंबित, मंज़ूर, नामंज़ूर या खत्म होने वाली — और Google की उठाई जांच की समस्याएं दर्ज रहती हैं।

सिंक बनाया ही इस तरह गया है कि सिर्फ़ बदलाव जाएं: हर जोड़ में एक **सिंक हैश** रहता है, इसलिए हर दौर पूरा कैटलॉग नहीं, सिर्फ़ वही भेजता है जो सच में बदला है।

हर सिंक एक लॉग लिखता है कि क्या प्रोसेस हुआ, क्या विफल रहा और क्यों, और मॉड्यूल में डायग्नॉस्टिक्स के साथ मरम्मत का एक एक्शन है, जो उसकी अपनी स्थिति ठीक करता है।

यह उन स्टोर के लिए है जो Google पर अपने कैटलॉग का विज्ञापन करते हैं।

## उपलब्धता {#availability}

| विवरण | मान |
| --- | --- |
| मॉड्यूल कुंजी | `google_listings_ads` |
| टियर | प्रीमियम |
| एंटाइटलमेंट कुंजी | `google_listings_ads` |
| एडमिन टैब | `google-listings-ads` |
| चालू होने का ऑप्शन | `aiowc_module_enabled_google_listings_ads` (चालू न किए जाने तक बंद) |
| REST नेमस्पेस | `aiowc/v1` |

`registerHooks()` सिर्फ़ REST रूट और जॉब रजिस्टर करता है। **यह मॉड्यूल WooCommerce के किसी हुक से नहीं जुड़ता** — न कीमत फ़िल्टर करता है, न कार्ट बदलता है, न स्टोरफ़्रंट पर कुछ दिखाता है। यह प्रोडक्ट पढ़ता है और Google से बात करता है।

## सेटिंग्स {#settings}

फ़ीड की सेटिंग्स और सिंक की सेटिंग्स अलग हैं, दोनों के अपने रूट हैं।

| फ़ीड की सेटिंग | डिफ़ॉल्ट | मतलब |
| --- | --- | --- |
| `target_country` | `US` | फ़ीड किस देश के लिए है। |
| `content_language` | `en` | फ़ीड की भाषा। |
| `channel` | `online` | `online` या `local`। |
| `include_variations` | `true` | वैरिएशन अलग ऑफ़र के रूप में भेजे जाएं या नहीं। |
| `include_out_of_stock` | `false` | स्टॉक में न होने वाले प्रोडक्ट भेजे जाएं या नहीं। **डिफ़ॉल्ट रूप से बंद।** |
| `shipping_settings`, `tax_settings`, `category_mappings` | – | फ़ीड का कॉन्फ़िगरेशन, ढांचे वाले मानों के रूप में सहेजा हुआ। |

## कनेक्ट करना {#connecting}

मॉड्यूल Google के साथ OAuth का पूरा क्रम चलाता है:

- `POST /google-listings-ads/connect` इसे शुरू करता है।
- `GET /google-listings-ads/oauth/callback` पर Google वापस भेजता है। यह **सार्वजनिक, रेट लिमिट वाला** रूट है, क्योंकि Google इसे प्रमाणित अनुरोध के रूप में नहीं, ग्राहक के ब्राउज़र में कॉल करता है।
- `POST /google-listings-ads/disconnect` टोकन रद्द करता है।

यह `content` और `userinfo.email` स्कोप मांगता है, और कनेक्शन हटाने पर टोकन को सिर्फ़ यहां भुलाता नहीं, Google के रद्द करने वाले एंडपॉइंट से रद्द भी करता है।

🔴 **टोकन एन्क्रिप्ट करके रखे जाते हैं।** मॉड्यूल उन्हें सादी सेटिंग में नहीं, एक अलग रिपॉज़िटरी में रखता है, जो लिखने से पहले एन्क्रिप्ट और पढ़ते समय डिक्रिप्ट करती है। यह मिलते-जुलते [Google Shopping फ़ीड](/modules/reference/google-shopping-feed) मॉड्यूल से सच में बेहतर स्थिति है — उस पेज की सीमाएं देखें।

## सिंक {#syncing}

सिंक `full`, `incremental` या `single` होता है, और हर दौर लॉग की एक पंक्ति लिखता है: प्रोसेस हुए और विफल आइटम की गिनती, शुरू और पूरा होने का समय, एरर का संदेश और विवरण।

जोड़ में Google का अपना नज़रिया भी वापस आता है: `listing_status` दिखाता है कि Merchant Center ऑफ़र के बारे में क्या कहता है, और `validation_issues` में वह रहता है जिस पर उसे आपत्ति थी — इसलिए Google का नामंज़ूर किया प्रोडक्ट Merchant Center में साइन इन किए बिना WordPress में ही दिख जाता है।

## एडमिन स्क्रीन {#admin-screen}

**Google Listings & Ads** टैब कनेक्शन संभालता है, मर्चेंट खाता और ओवरव्यू दिखाता है, फ़ीड और सिंक की सेटिंग्स बदलता है, बनी हुई फ़ीड की झलक और डाउनलोड देता है, अभी सिंक चलाता है, सिंक की स्थिति और लॉग दिखाता है, प्रोडक्ट के जोड़ की सूची देता है, और मरम्मत के एक्शन के साथ डायग्नॉस्टिक्स चलाता है।

## REST API एंडपॉइंट {#rest-api-endpoints}

सभी रूट `aiowc/v1` पर हैं और `{ success, data, message }` रिस्पॉन्स ढांचे में जवाब देते हैं। OAuth कॉलबैक को छोड़कर सबके लिए `manage_woocommerce` चाहिए।

| मेथड | पाथ | काम |
| --- | --- | --- |
| POST | `/google-listings-ads/connect` | OAuth का क्रम शुरू करना। |
| GET | `/google-listings-ads/oauth/callback` | Google से वापसी लेना। सार्वजनिक, रेट लिमिट के साथ। |
| POST | `/google-listings-ads/disconnect` | टोकन रद्द करना और भुला देना। |
| GET | `/google-listings-ads/connection` | स्टोर कनेक्ट है या नहीं। |
| GET | `/google-listings-ads/merchant` | जुड़ा हुआ Merchant Center खाता। |
| GET | `/google-listings-ads/overview` | लिस्टिंग और सिंक की स्थिति का सार। |
| GET / POST | `/google-listings-ads/feed/settings` | फ़ीड की सेटिंग्स पढ़ना और लिखना। |
| GET | `/google-listings-ads/feed/preview` | बनी हुई फ़ीड की झलक। |
| GET | `/google-listings-ads/feed/download` | उसे डाउनलोड करना। |
| GET / POST | `/google-listings-ads/sync/settings` | सिंक की सेटिंग्स पढ़ना और लिखना। |
| POST | `/google-listings-ads/sync/now` | तुरंत सिंक चलाना। |
| GET | `/google-listings-ads/sync/status` | सिंक चल रहा है या नहीं। |
| GET | `/google-listings-ads/sync/logs` | सिंक के पिछले दौर। |
| GET | `/google-listings-ads/sync/logs/{id}` | एक दौर का विवरण। |
| POST | `/google-listings-ads/sync/logs/clear` | सिंक लॉग खाली करना। |
| GET | `/google-listings-ads/mappings` | प्रोडक्ट और Google के जोड़, उनकी स्थिति के साथ। |
| GET | `/google-listings-ads/diagnostics` | पकड़ी गई समस्याएं। |
| POST | `/google-listings-ads/diagnostics/repair` | उनकी मरम्मत। |

## WooCommerce से जुड़ाव {#woocommerce-integration}

कोई नहीं। मॉड्यूल WooCommerce का कोई हुक रजिस्टर नहीं करता — सिंक चलने पर वह WooCommerce के अपने API से प्रोडक्ट पढ़ता है, और बाकी समय अनुरोध से दूर रहता है।

## डेटाबेस स्कीमा {#database-schema}

| टेबल | इसमें क्या रहता है |
| --- | --- |
| `{prefix}aiowc_google_feed_settings` | फ़ीड का कॉन्फ़िगरेशन: देश, भाषा, चैनल, क्या शामिल हो इसके निशान, शिपिंग, टैक्स और श्रेणियों के जोड़। |
| `{prefix}aiowc_google_product_mappings` | हर प्रोडक्ट की एक पंक्ति: Google की प्रोडक्ट और ऑफ़र ID, लिस्टिंग की स्थिति, पिछले सिंक का समय, सिंक हैश और जांच की समस्याएं। |
| `{prefix}aiowc_google_sync_logs` | हर दौर: प्रकार, स्थिति, प्रोसेस हुए और विफल आइटम, समय, एरर का संदेश और विवरण। |

OAuth टोकन इन टेबल में **नहीं** हैं — वे अपने अलग, एन्क्रिप्ट किए ऑप्शन में हैं।

## बैकग्राउंड जॉब {#background-jobs}

| हुक | अंतराल | काम |
| --- | --- | --- |
| `aiowc_google_product_sync` | तय किया जा सकता है, हर घंटे या उससे ज़्यादा अंतराल | बदले हुए प्रोडक्ट Merchant Center को भेजता है। |
| `aiowc_google_sync_cleanup` | रोज़ाना | सिंक के पुराने लॉग हटाता है। |

सिंक का अंतराल कॉन्स्टेंट नहीं, सेटिंग है, इसलिए बड़ा कैटलॉग कम बार सिंक हो सकता है।

## इंटीग्रेशन बनाने वालों के लिए एक्शन हुक {#action-hooks-for-integrators}

| हुक | कब चलता है |
| --- | --- |
| `aiowc_google_feed_settings_created` / `_updated` | फ़ीड की सेटिंग्स बदलें। |
| `aiowc_google_mapping_created` / `_updated` / `_deleted` | प्रोडक्ट का जोड़ बदले। |
| `aiowc_google_sync_log_created` / `_updated` | सिंक का दौर शुरू या खत्म हो। |
| `aiowc_track_event` | मॉड्यूल चालू या बंद हो। |

## प्लान की सीमाएं {#entitlement-limits}

`google_listings_ads` या तो पूरा मिलता है या नहीं; प्रोडक्ट, जोड़ या सिंक के दौर की संख्या पर कोई सीमा नहीं है। Google के अपने Merchant Center कोटा उसकी ओर से लागू होते हैं।

## हेल्थ जांच {#health-check}

डायग्नॉस्टिक्स रूट मॉड्यूल की अपनी स्थिति बताता है — कनेक्शन, टोकन, जोड़ — और मरम्मत का एक्शन जो ठीक हो सके, उसे ठीक करता है।

## मौजूदा कमियां {#known-gaps}

- **जोड़ने के लिए Merchant Center की पहुंच वाला Google खाता और एक OAuth क्लाइंट चाहिए।** प्लगइन के साथ कोई नहीं आता, इसलिए जब तक स्टोर Google की ओर वह सेटअप पूरा न करे, मॉड्यूल कुछ नहीं करता।
- **एक दूसरा, मिलता-जुलता मॉड्यूल भी Google को प्रोडक्ट भेजता है** — [Google Shopping फ़ीड](/modules/reference/google-shopping-feed)। दोनों की टेबल, सेटिंग्स और सिंक जॉब अलग हैं, और दोनों चालू हों तो इसे कोई नहीं पकड़ता। स्टोर को एक चुनना चाहिए; सुरक्षा में यह वाला बेहतर बना है।
- WooCommerce के किसी हुक से जुड़ाव नहीं है, इसलिए एडमिन में बदला गया प्रोडक्ट अगले तय सिंक तक नहीं भेजा जाता। सिंक हैश से बदलाव पकड़ में आता है, लेकिन तुरंत नहीं।
- Google की लिस्टिंग की स्थिति उतनी ही ताज़ा है जितना पिछला सिंक, इसलिए दो दौरों के बीच Google की दी नामंज़ूरी अगले दौर तक नहीं दिखती।
