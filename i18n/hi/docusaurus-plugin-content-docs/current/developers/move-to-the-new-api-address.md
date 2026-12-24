---
id: move-to-the-new-api-address
title: "नए API पते पर जाएं"
sidebar_label: "नया API पता"
description: "Empora API अब api.emporacommerce.com पर है। पुराना पता अब भी जवाब देता है। अपने स्टोर, स्क्रिप्ट और असिस्टेंट में क्या बदलना है और कब, यहां पढ़ें।"
sidebar_position: 8
keywords:
  - empora api address
  - empora-api.aoneahsan.com
  - api.emporacommerce.com
last_update:
  date: 2026-12-24
---

# नए API पते पर जाएं

**24 दिसंबर 2026 को Empora API `https://api.emporacommerce.com` पर चला गया।** इससे पहले का पता, `https://empora-api.aoneahsan.com`, अब भी हर अनुरोध का जवाब देता है। इसलिए पिछले महीने सेट किए गए स्टोर का लाइसेंस और उसके अपडेट आज भी चलते हैं।

हम पुराने पते को एक दिन बंद करना चाहते हैं। यह तभी होगा जब पूरे एक महीने तक किसी ने उसका इस्तेमाल न किया हो। तब तक, अगर आपकी कोई चीज़ उसे इस्तेमाल कर रही है, तो आपका डैशबोर्ड आपको बताता है।

## क्या बदलता है {#what-changes}

| कहां इस्तेमाल होता है | पुराना पता | नया पता |
|---|---|---|
| API | `https://empora-api.aoneahsan.com/api/v1` | `https://api.emporacommerce.com/api/v1` |
| असिस्टेंट (MCP) | `https://empora-api.aoneahsan.com/mcp` | `https://api.emporacommerce.com/mcp` |
| प्लगइन की लाइसेंस और अपडेट जांच | `https://empora-api.aoneahsan.com/api` | `https://api.emporacommerce.com/api` |

लाइसेंस कुंजियां, एक्सेस कुंजियां और वेबहुक सीक्रेट वैसे ही रहते हैं। वेबहुक भी नहीं बदलते: Empora आपको कॉल करता है और हर संदेश पर उसी तरह हस्ताक्षर करता है।

## आपके स्टोर {#stores}

Empora प्लगइन अपडेट करें। 1.0.0 के बाद का वर्शन अपने आप नया पता इस्तेमाल करता है, आपको कुछ टाइप नहीं करना है। अगर आपकी `wp-config.php` में `AIOWC_LICENSE_API_URL` सेट है, तो उसे `https://api.emporacommerce.com/api` कर दें।

अगर आपका फ़ायरवॉल सिर्फ़ सूची में दिए पतों को अनुमति देता है, तो उसमें `api.emporacommerce.com` जोड़ें। हर स्टोर अपडेट होने तक पुराना पता भी सूची में रखें।

## आपकी स्क्रिप्ट {#scripts}

पता बदलें, कुंजी वही रखें:

```bash
curl https://api.emporacommerce.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

## आपके असिस्टेंट {#assistants}

Claude, ChatGPT, Claude Code या Cursor में Empora को डिस्कनेक्ट करें, फिर `https://api.emporacommerce.com/mcp` से दोबारा कनेक्ट करें। हर एक के चरण [असिस्टेंट](./assistants.md#connecting) में हैं।

## कैसे पता चले कि काम हो गया? {#check}

पुराने पते के हर जवाब में एक `Deprecation` हेडर होता है, और एक `Link` हेडर जिसमें नए पते पर वही पाथ होता है। नया पता दोनों में से कोई नहीं भेजता। पुराने पते पर आख़िरी अनुरोध के 30 दिन बाद डैशबोर्ड की सूचना हट जाती है।
