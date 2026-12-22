---
id: requirements
title: ज़रूरतें और संगतता
description: "Empora को कौन-से संस्करण चाहिए: WordPress 6.6, WooCommerce 8.0 और PHP 8.1 या इनसे नए, साथ में HPOS संगतता, मल्टीसाइट, ब्राउज़र और होस्टिंग के नोट।"
keywords:
  - empora requirements
  - woocommerce hpos compatible
  - php 8.1 woocommerce
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# ज़रूरतें और संगतता

## न्यूनतम संस्करण {#minimum-versions}

| हिस्सा | न्यूनतम | नोट |
|---|---|---|
| WordPress | {compatibility.wordpressMinimum} | न्यूनतम संस्करण के लिए प्लगइन हेडर देखें। |
| WooCommerce | {compatibility.woocommerceMinimum} | इंस्टॉल और सक्रिय होना ज़रूरी है। {compatibility.woocommerceTestedUpTo} तक टेस्ट किया गया। |
| PHP | {compatibility.phpMinimum} | 8.2 या 8.3 की सलाह दी जाती है। |

इनमें से किसी भी न्यूनतम सीमा से नीचे प्लगइन अपने मॉड्यूल चालू नहीं करेगा। प्लगइन को सक्रिय होने देने से पहले WordPress खुद WordPress और PHP की ज़रूरतें जांचता है; WooCommerce की जांच Empora लोड होते समय करता है, और WooCommerce न होने या बहुत पुराना होने पर Empora साइट तोड़ने के बजाय एडमिन सूचना के साथ चुपचाप पड़ा रहता है।

## HPOS (High-Performance Order Storage) {#hpos-high-performance-order-storage}

Empora **पूरी HPOS संगतता** घोषित करता है। WooCommerce का High-Performance Order Storage और Empora साथ-साथ चलाए जा सकते हैं; जहां ऑर्डर का डेटा शामिल हो, वहां प्लगइन सीधे पोस्ट-मेटा तक जाने के बजाय WooCommerce के CRUD/डेटा API इस्तेमाल करता है। इसकी पुष्टि **WooCommerce → स्थिति** में की जा सकती है — Empora वहां खुद को HPOS के साथ संगत बताता है।

## होस्टिंग से जुड़े नोट {#hosting-notes}

- **बाहर जाने वाले HTTPS** की अनुमति होनी चाहिए, ताकि लाइसेंस चालू करने और जांचने के लिए प्लगइन लाइसेंस/अपडेट सर्वर तक पहुंच सके।
- सामान्य WooCommerce होस्टिंग (PHP {compatibility.phpMinimum} या उससे नया, MySQL या MariaDB) काफ़ी है। कोर को किसी खास PHP एक्सटेंशन की ज़रूरत नहीं; इमेज या बारकोड बनाने वाले कुछ मॉड्यूल वहां बेहतर काम करते हैं जहां इमेज के आम एक्सटेंशन मौजूद हों।
- बड़े कैटलॉग के लिए, बल्क कामों (प्रोडक्ट का बल्क एडिट, प्रोडक्ट इंपोर्ट/एक्सपोर्ट) के लिए PHP को पर्याप्त मेमोरी दें।

## मल्टीसाइट {#multisite}

Empora एक सामान्य सिंगल साइट पर चलता है। WordPress मल्टीसाइट पर इसे हर साइट पर अलग से सक्रिय करें, जैसे किसी भी WooCommerce प्लगइन को किया जाता है; लाइसेंस में साइटों की गिनती साइट URL के हिसाब से होती है।

## ब्राउज़र सपोर्ट (एडमिन) {#browser-support-admin}

एडमिन पैनल एक आधुनिक React ऐप्लिकेशन है और अपने-आप अपडेट होने वाले मौजूदा ब्राउज़रों के लिए बना है (Chrome, Firefox, Safari, Edge के नए संस्करण)।

## संबंधित {#related}

- [इंस्टॉलेशन](/getting-started/installation)
- [आर्किटेक्चर](/reference/architecture)
