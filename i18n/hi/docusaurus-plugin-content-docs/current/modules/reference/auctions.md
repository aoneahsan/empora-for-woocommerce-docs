---
id: auctions
title: "नीलामी: प्रॉक्सी, सीलबंद और रिज़र्व बोलियां"
sidebar_label: "नीलामी"
description: "मानक, प्रॉक्सी और सीलबंद नीलामी, रिज़र्व और तुरंत खरीद की कीमत, स्तरों वाली बोली की बढ़त, आखिरी पल की बोली पर समय बढ़ना, विजेता के भुगतान की समय सीमा और दोबारा लिस्टिंग।"
keywords:
  - woocommerce auctions
  - proxy bidding
  - sealed bid auction
  - anti sniping
format: md
---
## परिचय {#overview}

नीलामी एक नीलामी प्रोडक्ट प्रकार जोड़ता है, बोली के तीन तरीकों के साथ। **मानक** नीलामी में सबसे ऊंची बोली जीतती है। **प्रॉक्सी** नीलामी ग्राहक की अधिकतम रकम लेकर उसकी ओर से उस तक बोली लगाती है, इसलिए वह अपनी ऊपरी सीमा पर नहीं, अगले बोलीदाता से सबसे छोटी बढ़त पर जीतता है। **सीलबंद** नीलामी बंद होने तक हर बोली छिपाकर रखती है।

इसके साथ वह सब है जो असली नीलामी को चाहिए: रिज़र्व कीमत जिस तक पहुंचना ज़रूरी है, चाहें तो तुरंत खरीद की कीमत, तय या मूल्य के हिसाब से स्तरों वाली बोली की बढ़त, और **एंटी-स्नाइपिंग** — आखिरी मिनटों में लगी बोली नीलामी का समय एक सीमा तक बढ़ा देती है, ताकि नीलामी सबसे ऊंची बोली से जीती जाए, सबसे आखिरी बोली से नहीं।

नीलामी खत्म होने पर विजेता तय होता है, उसे भुगतान का समय मिलता है और रिमाइंडर जाते हैं; भुगतान न होने पर अगले बोलीदाता को दूसरा मौका दिया जा सकता है और नीलामी दोबारा लिस्ट की जा सकती है।

यह उन स्टोर के लिए है जो बोली लगवाकर बेचते हैं।

## नई बोली खुले पेज तक कैसे पहुंचती है {#how-a-new-bid-reaches-an-open-page}

पुश सेवा जुड़ी हो (**नीलामी → सेटिंग्स → लाइव अपडेट**, जो [लाइव चैट](/modules/reference/livechat) के साथ साझा है), तो बोली लगभग एक सेकंड में नीलामी के हर खुले पेज पर दिख जाती है। सेवा को बस इतना बताया जाता है कि नीलामी बदली है। उसे न बोली मिलती है, न बोली लगाने वाले की जानकारी। सेवा जुड़ी न हो, तो पेज नीलामी को तब पढ़ता है जब खरीदार उसे खोलता है, उस पर लौटता है या बोली लगाता है।

## उपलब्धता {#availability}

| विवरण | मान |
| --- | --- |
| मॉड्यूल कुंजी | `auctions` |
| टियर | प्रीमियम |
| एंटाइटलमेंट कुंजी | `auctions` |
| एडमिन टैब | `auctions` |
| चालू होने का ऑप्शन | `aiowc_module_enabled_auctions` (चालू न किए जाने तक बंद) |
| REST नेमस्पेस | `aiowc/v1` |
| प्रोडक्ट प्रकार | नीलामी |

मॉड्यूल चालू करने पर नीचे दी गई चार टेबल बनती हैं और पांच जॉब शेड्यूल होते हैं।

`registerHooks()` खुद लाइसेंस की जांच नहीं करता; यह रोक मॉड्यूल रजिस्ट्री एक ही जगह से लगाती है। यह प्रोडक्ट प्रकार, फ़्रंट-एंड, जॉब और WooCommerce की ईमेल क्लास रजिस्टर करता है।

## सेटिंग्स {#settings}

इस मॉड्यूल में `DEFAULTS` कॉन्स्टेंट नहीं है। सेटिंग्स `GET`/`PUT /auctions/settings` से पढ़ी और लिखी जाती हैं, और नीलामी को चलाने वाली ज़्यादातर बातें खुद नीलामी की पंक्ति में रहती हैं।

## नीलामी {#the-auction}

| फ़ील्ड | मतलब |
| --- | --- |
| `auction_type` | `standard`, `proxy` या `sealed`। |
| `status` | `draft`, `scheduled`, `active`, `ended`, `closed` या `cancelled`। |
| `start_datetime`, `end_datetime`, `original_end_datetime` | यह कब चलती है, और समय बढ़ने से पहले **मूल रूप से** कब खत्म होनी थी। |
| `timezone` | हर नीलामी के साथ सहेजा जाता है, मान नहीं लिया जाता। |
| `starting_price` | बोली कहां से शुरू होती है। |
| `reserve_price`, `reserve_met` | वह न्यूनतम कीमत जिससे नीचे आइटम नहीं बिकता, और वह पूरी हुई या नहीं। |
| `buy_now_price`, `buy_now_enabled` | तुरंत खरीद लेने की कीमत। |
| `current_bid`, `bid_count` | चलती नीलामी का मौजूदा हाल। |
| `increment_type`, `increment_value`, `increment_tiers` | `fixed` या `tiered`; स्तरों वाली बढ़त कीमत के साथ बड़ी होती जाती है। |
| `anti_sniping_enabled`, `_minutes`, `_extension`, `extension_count`, `max_extensions` | आखिरी पल की बोली से बचाव, और वह कितनी बार काम आया। |
| `winner_user_id`, `winner_bid_id`, `winning_price` | नतीजा। |
| `payment_due_hours` | विजेता के पास भुगतान के लिए कितना समय है। डिफ़ॉल्ट 48। |
| `pay_now_token`, `pay_now_expires` | एक बार चलने वाला लिंक जिससे विजेता भुगतान करता है, अपनी अलग एक्सपायरी के साथ। |
| `allow_auto_relist` | न बिकी नीलामी खुद दोबारा लिस्ट हो या नहीं। |
| `featured` | लिस्टिंग में इसे आगे दिखाया जाए या नहीं। |

`end_datetime` के साथ `original_end_datetime` रखने से ही बढ़ाई गई नीलामी की जांच हो पाती है — दिखता है कि समय बढ़ा था, और कितना।

## बोलियां {#bids}

| फ़ील्ड | मतलब |
| --- | --- |
| `bid_amount`, `max_bid` | लगाई गई बोली, और प्रॉक्सी बोली की ऊपरी सीमा। |
| `is_proxy`, `is_sealed`, `is_winning` | बोली किस तरह की है और फ़िलहाल सबसे आगे है या नहीं। |
| `user_id`, `user_email`, `user_name` | किसने लगाई। |
| `ip_address`, `user_agent` | **हर बोली के लिए दर्ज होता है।** नीचे दी गई सीमाएं देखें। |
| `triggered_extension` | इस बोली की वजह से एंटी-स्नाइपिंग में समय बढ़ा या नहीं। |

बोली लगाने पर रेट लिमिट है, `aiowc_auction_max_bids_per_minute` फ़िल्टर के ज़रिए।

## नीलामी खत्म होना {#ending-an-auction}

बंद करने वाला जॉब **हर मिनट** चलता है, इसीलिए नीलामी अगले घंटे के दौर पर नहीं, अपने बताए समय पर खत्म होती है। वह विजेता तय करता है, जीतने वाली कीमत लगाता है और भुगतान का टोकन जारी करता है।

कोई बोली रिज़र्व तक न पहुंचे, तो नीलामी बिना विजेता के खत्म होती है और — `allow_auto_relist` लगा हो तो — खुद दोबारा लिस्ट हो जाती है। विजेता `payment_due_hours` के अंदर भुगतान न करे, तो तय किए गए अंतराल पर रिमाइंडर जाते हैं और स्टोर वह आइटम अगले बोलीदाता को दे सकता है।

## एडमिन स्क्रीन {#admin-screen}

**नीलामी** टैब नीलामियों की सूची और प्रबंधन के लिए है — शुरू करना, खत्म करना, रद्द करना, दोबारा लिस्ट करना, एक साथ या एक-एक करके। यह आंकड़े और विजेताओं की सूची दिखाता है, दूसरा मौका देता है या भुगतान का रिमाइंडर भेजता है, नीलामी या उपयोगकर्ता के हिसाब से बोलियां दिखाता है, नीलामियां एक्सपोर्ट करता है और किसी नीलामी का लॉग पढ़ता है।

इसमें **मरम्मत के एक्शन के साथ डायग्नॉस्टिक्स** भी है: `GET /auctions/diagnostics` गड़बड़ियां बताता है और `POST /auctions/diagnostics/repair` चुनी हुई गड़बड़ियां ठीक करता है। इस प्लगइन में ऐसा कम ही है, और जिस मॉड्यूल का हाल समय पर चलने वाले जॉब तय करते हों, उसके लिए यह काम की चीज़ है।

## REST API एंडपॉइंट {#rest-api-endpoints}

सभी रूट `aiowc/v1` पर हैं और `{ success, data, message }` रिस्पॉन्स ढांचे में जवाब देते हैं। सभी एडमिन रूट के लिए `manage_woocommerce` चाहिए।

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट |
| --- | --- | --- | --- |
| GET / POST | `/auctions` | नीलामियों की सूची और नई नीलामी बनाना। | बनाते समय `product_id`, `end_datetime`, `starting_price` |
| GET / PATCH / PUT / POST / DELETE | `/auctions/{id}` | एक नीलामी संभालना। | `id` |
| POST | `/auctions/{id}/start` / `/end` | उसे अभी शुरू या खत्म करना। | `id` |
| POST | `/auctions/{id}/cancel` | वजह बताकर उसे रद्द करना। | `id`, `reason` |
| POST | `/auctions/{id}/relist` | खत्म होने के नए समय के साथ दोबारा लिस्ट करना। | `id`, `end_datetime` |
| GET | `/auctions/{id}/logs` | उसका इतिहास। | `id` |
| GET | `/auctions/bids` | सभी नीलामियों की बोलियां। | – |
| GET | `/auctions/export` | नीलामियां एक्सपोर्ट करना। | – |
| POST | `/auctions/bulk/end` / `/bulk/cancel` | एक साथ कई पर एक्शन लगाना। | `ids` |
| GET | `/auctions/{auction_id}/bids` | एक नीलामी की बोलियां। | `auction_id` |
| DELETE | `/auctions/{auction_id}/bids/{bid_id}` | बोली वापस लेना — **वजह बताना ज़रूरी है।** | `auction_id`, `bid_id`, `reason` |
| GET | `/auctions/winners` | वे नीलामियां जिनका विजेता तय है। | – |
| POST | `/auctions/winners/{id}/remind` | विजेता को भुगतान याद दिलाना। | `id` |
| POST | `/auctions/winners/{id}/offer-second` | आइटम अगले बोलीदाता को देना। | `id` |
| GET | `/auctions/statistics` / `/export` | रिपोर्ट और एक्सपोर्ट। | – |
| GET | `/auctions/diagnostics` | पकड़ी गई गड़बड़ियां। | – |
| POST | `/auctions/diagnostics/repair` | चुनी हुई गड़बड़ियां ठीक करना। | `repairs` |
| GET / PATCH / PUT / POST | `/auctions/settings` | सेटिंग्स पढ़ना और लिखना। | – |
| GET | `/bids`, `/bids/{id}`, `/bids/recent`, `/bids/statistics`, `/bids/user/{user_id}` | सभी नीलामियों की बोलियां देखना। | – |
| GET | `/public/auctions` | नीलामियों की सार्वजनिक लिस्टिंग। | सार्वजनिक, रेट लिमिट के साथ |

बोली वापस लेने या नीलामी रद्द करने पर `reason` मांगना सोच-समझकर रखा गया है: दोनों ही मुकाबले में दखल हैं, और वजह दर्ज होती है।

## WooCommerce से जुड़ाव {#woocommerce-integration}

| हिस्सा | हुक |
| --- | --- |
| प्रोडक्ट प्रकार | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_process_product_meta_auction` |
| प्रोडक्ट पेज | `woocommerce_single_product_summary`, `woocommerce_product_tabs`, `woocommerce_get_price_html` |
| कार्ट | `woocommerce_add_to_cart_validation`, `woocommerce_cart_item_class`, `_cart_item_name`, `_cart_item_quantity`, `woocommerce_before_calculate_totals` |
| चेकआउट | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_processed` |
| ऑर्डर की स्थिति | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_refunded` |
| ऑर्डर में दिखना | `woocommerce_order_item_meta_start`, `woocommerce_admin_order_item_headers` / `_values` |
| खाता | `woocommerce_account_menu_items` |
| ईमेल | `woocommerce_email_classes` — नीलामी के सात ईमेल असली WooCommerce ईमेल क्लास के रूप में आते हैं |
| एडमिन सूची | `manage_product_posts_custom_column` |
| अन्य | `query_vars`, `template_redirect`, `body_class` |

**शॉर्टकोड** `[aiowc_active_auctions]`, `[aiowc_auction_search]`, `[aiowc_my_auction_bids]` और `[aiowc_my_watchlist]`।

कार्ट के हुक इसलिए मायने रखते हैं कि नीलामी की जीत साधारण 'कार्ट में जोड़ें' नहीं है: मात्रा एक पर तय है और कीमत जीतने वाली कीमत है, इसलिए ग्राहक दोनों में से कुछ नहीं बदल सकता।

## डेटाबेस स्कीमा {#database-schema}

| टेबल | इसमें क्या रहता है |
| --- | --- |
| `{prefix}aiowc_auctions` | नीलामी, जैसा ऊपर बताया गया है। |
| `{prefix}aiowc_auction_bids` | हर बोली: रकम, प्रॉक्सी की ऊपरी सीमा, निशान, बोलीदाता की पहचान, IP पता और यूज़र एजेंट, और उससे समय बढ़ा या नहीं। |
| `{prefix}aiowc_auction_watchlist` | कौन-से ग्राहक किन नीलामियों पर नज़र रखे हुए हैं। |
| `{prefix}aiowc_auction_logs` | नीलामी का इतिहास, जो अवधि वाले फ़िल्टर के हिसाब से छांटा जाता है। |

## बैकग्राउंड जॉब {#background-jobs}

| हुक | अंतराल | काम |
| --- | --- | --- |
| `aiowc_auction_closing` | हर मिनट | नीलामियां बताए समय पर खत्म करता है और विजेता तय करता है। |
| `aiowc_auction_start` | हर 15 मिनट | शेड्यूल की हुई नीलामियां शुरू करता है। |
| `aiowc_auction_ending_soon` | हर 15 मिनट | नज़र रखने वालों और बोलीदाताओं को बताता है कि नीलामी बंद होने वाली है। |
| `aiowc_auction_payment_reminder` | हर घंटे | भुगतान न करने वाले विजेताओं को याद दिलाता है। |
| `aiowc_auction_cleanup` | रोज़ाना | तय अवधि से पुराने लॉग हटाता है। |

नीलामियां समय पर खत्म न हों, तो सबसे पहले हर मिनट चलने वाला बंद करने का जॉब देखें: यह इस पर निर्भर है कि WP-Cron सचमुच चले, और कम ट्रैफ़िक वाली साइट पर इसका मतलब है पेज खुलने से चलने वाला क्रॉन नहीं, असली सिस्टम क्रॉन।

## इंटीग्रेशन बनाने वालों के लिए एक्शन हुक {#action-hooks-for-integrators}

लाइफ़साइकल: `aiowc_auction_created`, `_updated`, `_deleted`, `_status_changed`, `_extended`, `_bid_placed`, `_user_outbid`, `_buy_now`, `_auto_relist`, `aiowc_sealed_bids_revealed`।

सूचनाएं: `aiowc_auction_started_notification`, `_ended_notification`, `_ended_seller_notification`, `_no_winner_notification`, `_winner_notification`, `_second_chance_notification`, `_cancelled_notify`, `_payment_reminder`, `_payment_overdue`, `_payment_confirmation`, और सीलबंद नीलामी की दो सूचनाएं।

फ़िल्टर: `aiowc_auction_max_bids_per_minute`, `aiowc_auction_log_retention_days`, `aiowc_ending_soon_notification_windows`, `aiowc_payment_reminder_thresholds`।

## प्लान की सीमाएं {#entitlement-limits}

`auctions` या तो पूरा मिलता है या नहीं; नीलामी, बोली या वॉचलिस्ट की संख्या पर कोई सीमा नहीं है। बोली की रेट लिमिट एक फ़िल्टर है।

## हेल्थ जांच {#health-check}

टेबल न मिलने पर या WooCommerce सक्रिय न होने पर मॉड्यूल चेतावनी देता है, नहीं तो बताता है कि वह सामान्य रूप से काम कर रहा है। डायग्नॉस्टिक्स रूट इससे कहीं ज़्यादा जानकारी देता है, उन गड़बड़ियों समेत जिन्हें वह ठीक कर सकता है।

## मौजूदा कमियां {#known-gaps}

- **हर बोली के साथ बोलीदाता का IP पता और यूज़र एजेंट सहेजा जाता है।** नीलामी में यह वाजिब है — नकली बोली और विवादों की जांच इसी रिकॉर्ड से होती है — और स्टोर की निजता सूचना में इसका ज़िक्र होना ज़रूरी है। 2026-09-13 से इसकी सीमा है: सफ़ाई वाला जॉब `aiowc_auction_bid_retention_days` से पुरानी बोलियों पर `ip_address` और `user_agent` खाली कर देता है। इसका डिफ़ॉल्ट वही है जो `aiowc_auction_log_retention_days` से निकले, इसलिए जब तक स्टोर जानबूझकर दो अवधियां न चाहे, उसके पास एक ही सेटिंग रहती है।
- 🔴 **बोली की पंक्ति बनी रहती है, सिर्फ़ पहचान बताने वाले दो कॉलम खाली होते हैं।** यह पंक्ति पूरी हो चुकी बिक्री का रिकॉर्ड है; उसे मिटाना तय हो चुके नतीजे को बदलना होगा।
- 🔴 **बंद करने वाला जॉब हर मिनट चलता है, पर WP-Cron सिर्फ़ पेज के अनुरोध पर चलता है।** शांत स्टोर पर यह दौर अगले विज़िटर के आने पर चलता है, इसलिए नीलामी अपने खत्म होने के समय के बाद भी बोलियां ले सकती है। नीलामी से बेचने वाले स्टोर को असली सिस्टम क्रॉन और साथ में `DISABLE_WP_CRON` चाहिए; यह सर्वर पर लगाने की ज़रूरत है, कोई सेटिंग नहीं।
- मॉड्यूल में सेटिंग्स का कोई कॉन्स्टेंट नहीं है, इसलिए नई नीलामी के डिफ़ॉल्ट मान कोड में किसी एक जगह नहीं लिखे हैं।
- सीलबंद नीलामी की बोलियां ग्राहकों से छिपी रहती हैं, लेकिन नीलामी चलते हुए भी कोई भी एडमिनिस्ट्रेटर उन्हें बोलियों वाले रूट से पढ़ सकता है।
- दूसरा मौका देना और दोबारा लिस्ट करना हाथ से होने वाले काम हैं, सिवाय तब जब नीलामी पर `allow_auto_relist` लगा हो।
