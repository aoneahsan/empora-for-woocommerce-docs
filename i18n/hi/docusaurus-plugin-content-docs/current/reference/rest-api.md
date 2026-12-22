---
id: rest-api
title: "अंदरूनी REST रूट: डैशबोर्ड और प्लगइन"
sidebar_label: "REST API"
description: "संदर्भ के लिए Empora डैशबोर्ड के अपने खाता रूट और प्लगइन का अंदरूनी aiowc/v1 REST नेमस्पेस, और आपकी स्क्रिप्ट के लिए सार्वजनिक API कहां है।"
keywords:
  - empora rest api
  - woocommerce plugin rest
  - laravel api
  - empora public api
sidebar_position: 3
---

# REST API

Empora के दो REST हिस्से हैं: **बैकएंड का खाता/बिलिंग API** (Laravel) और **प्लगइन का अंदरूनी REST नेमस्पेस** (WordPress)।

:::note किसके लिए
ये डेवलपर और इंटीग्रेशन बनाने वालों के लिए संदर्भ नोट हैं। स्टोर के रोज़ के कामों के लिए इन्हें सीधे कॉल करने की ज़रूरत नहीं — यह काम एडमिन UI और डैशबोर्ड आपके लिए करते हैं।
:::

## बैकएंड का खाता API (Laravel) {#backend-account-api-laravel}

बेस URL: `https://empora-api.aoneahsan.com/api`। सभी रूट `v1` संस्करण के तहत हैं।

:::tip अपनी स्क्रिप्ट के लिए सार्वजनिक API इस्तेमाल करें
इस हिस्से के रूट Empora डैशबोर्ड के काम आते हैं और इनके लिए डैशबोर्ड का अपना साइन-इन चाहिए। किसी स्क्रिप्ट, असिस्टेंट या अपने सर्वर से अपने लाइसेंस, साइटें, प्लान और स्टोर कनेक्शन पढ़ने के लिए [एक्सेस कुंजी](../developers/access-keys.md) के साथ [सार्वजनिक API](../developers/api.md) इस्तेमाल करें। उसका हर रूट दस्तावेज़ में दर्ज है, वह OpenAPI में बताया गया है, और वह सिर्फ़ उन्हीं चीज़ों तक पहुंचता है जो कुंजी को दी गई हैं।
:::

### साइन-इन {#auth}

डैशबोर्ड में साइन इन Google से होता है; ईमेल और पासवर्ड से साइन-इन नहीं है।

| मेथड | पाथ | काम |
|---|---|---|
| `POST` | `/v1/auth/google` | Google से साइन इन। |
| `POST` | `/v1/auth/logout` | यह साइन-इन खत्म करना। |
| `GET` | `/v1/auth/user` | मौजूदा उपयोगकर्ता की प्रोफ़ाइल। |
| `PATCH` | `/v1/auth/user` | प्रोफ़ाइल अपडेट करना। |

### लाइसेंस (खाते तक सीमित, टोकन ज़रूरी) {#licenses-account-scoped-token-required}

| मेथड | पाथ | काम |
|---|---|---|
| `GET` | `/v1/user/licenses` | आपके लाइसेंस की सूची। |
| `GET` | `/v1/user/licenses/{id}` | एक लाइसेंस + जुड़ी हुई साइटें। |
| `POST` | `/v1/user/licenses/{id}/deactivate-site` | जुड़ी हुई किसी साइट को लाइसेंस से अलग करना। |

### सब्सक्रिप्शन (टोकन ज़रूरी) {#subscription-token-required}

| मेथड | पाथ | काम |
|---|---|---|
| `GET` | `/v1/user/subscription` | सब्सक्रिप्शन का मौजूदा हाल — प्लान, स्थिति और रिन्यू होने की तारीख। |

:::note चेकआउट Empora खाते वाली साइट पर होता है
यह प्लगइन REST नेमस्पेस भुगतान नहीं लेता। प्लान [Empora के प्राइसिंग पेज](/pricing) से खरीदें, जो Polar का होस्टेड चेकआउट खोलता है। ऊपर वाला सब्सक्रिप्शन एंडपॉइंट बताता है कि इसके बाद आपके खाते पर कौन-सा प्लान है और उसकी स्थिति क्या है, ताकि जांचा जा सके कि किसी लाइसेंस में क्या-क्या शामिल है।
:::

### अपडेट और हेल्थ {#updates--health}

| मेथड | पाथ | काम |
|---|---|---|
| `GET` | `/v1/updates/check` | प्रीमियम प्लगइन के अपडेट की जांच। |
| `GET` | `/health` | सर्वर चल रहा है या नहीं। |
| `GET` | `/health/detailed` | विस्तृत हेल्थ जानकारी (रेट लिमिट के साथ)। |

**प्लगइन के लिए बने लाइसेंस एंडपॉइंट** (`/v1/licenses/activate`, `/validate`, `/deactivate`) अलग से [लाइसेंस API संदर्भ](/reference/license-api) में दर्ज हैं।

## प्लगइन का अंदरूनी REST (WordPress) {#plugin-internal-rest-wordpress}

WordPress के अंदर प्लगइन अपने रूट **`aiowc/v1`** नेमस्पेस के तहत रजिस्टर करता है। हर चालू मॉड्यूल अपने एंडपॉइंट जोड़ता है, जिन्हें React एडमिन इस्तेमाल करता है। उदाहरण के लिए, ईमेल और ऑटोमेशन मॉड्यूल इस तरह के रूट देता है:

```
GET    /wp-json/aiowc/v1/email-automation/overview
GET    /wp-json/aiowc/v1/email-automation/templates
POST   /wp-json/aiowc/v1/email-automation/templates
GET    /wp-json/aiowc/v1/email-automation/workflows
POST   /wp-json/aiowc/v1/email-automation/workflows/{id}/toggle
POST   /wp-json/aiowc/v1/email-automation/send-test
GET    /wp-json/aiowc/v1/email-automation/diagnostics
```

ये अंदरूनी रूट WordPress के nonce/कुकी ऑथेंटिकेशन और `manage_woocommerce` कैपेबिलिटी की जांच इस्तेमाल करते हैं। ये एडमिन UI के काम आने के लिए हैं; ठीक-ठीक कौन-से रूट होंगे, यह इस पर निर्भर है कि कौन-से मॉड्यूल चालू हैं।

## संबंधित {#related}

- [डेवलपर के लिए Empora](../developers/index.md): सार्वजनिक API, असिस्टेंट, वेबहुक और टू-फ़ैक्टर साइन-इन
- [लाइसेंस API](/reference/license-api)
- [आर्किटेक्चर](/reference/architecture)
