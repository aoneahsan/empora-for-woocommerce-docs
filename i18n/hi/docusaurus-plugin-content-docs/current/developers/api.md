---
id: api
title: "Empora API: रूट और उदाहरण"
sidebar_label: "Empora API"
description: "Empora API का हर रूट, curl के उदाहरण और असली जवाबों के साथ: अपने लाइसेंस, साइटें, प्लान और स्टोर कनेक्शन पढ़ें, किसी साइट को बंद करें, कनेक्शन का नाम बदलें।"
sidebar_position: 3
keywords:
  - empora api
  - empora rest api
  - woocommerce licence api
  - empora openapi
  - deactivate licence site api
last_update:
  date: 2026-11-21
---

# Empora API

**Empora API आपके अपने लाइसेंस, वे साइटें जिन पर वे चालू हैं, आपका प्लान और आपके स्टोर कनेक्शन पढ़ता है, और दो बदलाव करता है: किसी साइट को बंद करना और किसी कनेक्शन का नाम बदलना।** स्टोर डिस्कनेक्ट करने का अनुरोध किया जा सकता है, जो फिर Empora पर आपकी हां का इंतज़ार करता है। इसका पता है:

```text
https://empora-api.aoneahsan.com/api/v1
```

नीचे का हर रूट JSON में जवाब देता है और सिर्फ़ उसी खाते तक पहुंचता है जिसकी वह कुंजी है। किसी और के खाते की किसी पंक्ति पर जवाब `404` आता है, कभी `403` नहीं, ताकि कुंजी को यह तक पता न चल सके कि वह पंक्ति मौजूद है।

मशीन से पढ़ा जा सकने वाला विवरण [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json) है (OpenAPI 3.1, [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md) में भी)। इसके लिए किसी कुंजी की ज़रूरत नहीं, और यह उसी सूची से बनता है जिससे रूट बनते हैं, इसलिए अगर इस पेज का कोई रूट वहां नहीं है, तो गलती इस पेज की है।

## अनुरोधों के साथ कुंजी भेजना {#signing-requests}

[एक्सेस कुंजी](./access-keys.md) को bearer टोकन के रूप में भेजें:

```bash
export EMPORA_KEY='em_pat_…'

curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

कुंजी न हो, हटाई जा चुकी हो, समाप्त हो चुकी हो या गलत टाइप हुई हो, तो जवाब `401` आता है:

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Send an access key as a bearer token: Authorization: Bearer em_pat_…"
  }
}
```

API सिर्फ़ कुंजियां स्वीकार करता है। डैशबोर्ड में आपके ब्राउज़र का साइन-इन यहां काम नहीं करता, और लाइसेंस कुंजी भी नहीं।

## जवाब में क्या आता है {#what-comes-back}

एक चीज़ का जवाब `data` के अंदर आता है:

```json
{ "success": true, "data": { "id": 4182, "plan": "professional" } }
```

सूची का जवाब `data` के अंदर एक ऐरे के रूप में आता है, और अगले पेज का कर्सर `meta` में:

```json
{ "success": true, "data": [ { "id": 4182 } ], "meta": { "next_cursor": null } }
```

तारीखें ऑफ़सेट के साथ ISO 8601 में होती हैं, जैसे `2026-11-21T09:14:03+00:00`। जिस फ़ील्ड की कोई वैल्यू नहीं, वह `null` होता है, कभी गायब नहीं: किसी हिस्से के हर जवाब में वही फ़ील्ड होते हैं।

## एरर {#errors}

हर एरर का ढांचा एक जैसा होता है:

```json
{
  "success": false,
  "error": {
    "code": "SCOPE_REQUIRED",
    "message": "This key was not given that. Make a new key and tick it.",
    "details": { "scope": "stores:write" }
  }
}
```

| स्टेटस | `code` | कब |
|---|---|---|
| 401 | `UNAUTHENTICATED` | कोई कुंजी नहीं, या ऐसी कुंजी जो हटाई जा चुकी है, समाप्त हो चुकी है या असली कुंजी नहीं है |
| 403 | `SCOPE_REQUIRED` | इस रूट को जिस टिक की ज़रूरत है, वह कुंजी को नहीं दिया गया। `details.scope` उसका नाम बताता है |
| 404 | `NOT_FOUND` | आपके खाते में उस आईडी वाली कोई चीज़ नहीं है |
| 422 | `VALIDATION_FAILED` | कोई पैरामीटर या बॉडी गलत है। `details` बताता है कि कौन-सा |
| 422 | `INVALID_CURSOR` | कर्सर वह नहीं है जो Empora ने इस सूची के लिए दिया था, या वह 15 मिनट से पुराना है |
| 429 | `DAILY_REQUEST_LIMIT` | आपके प्लान के आज के अनुरोध खत्म हो चुके हैं |
| 429 | `TOO_MANY_REQUESTS` | एक पते से एक मिनट में 120 से ज़्यादा अनुरोध |

`message` नहीं, `code` पढ़ें। कोड वही रहते हैं; संदेश लोगों के लिए लिखे जाते हैं और उनके शब्द बदल सकते हैं।

## नतीजों के पेज {#pages-of-results}

सूचियां सबसे नई चीज़ से शुरू होती हैं, एक पेज में 20। `limit` से 50 तक मांगें। जब `meta.next_cursor` कोई स्ट्रिंग हो, तो अगले पेज के लिए उसे `cursor` के रूप में वापस भेजें; जब वह `null` हो, तो आपके पास आखिरी पेज है।

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?limit=50&cursor=$NEXT" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

कर्सर 15 मिनट चलता है और एक ही सूची का होता है। उसे किसी दूसरी सूची के लिए दोबारा इस्तेमाल नहीं किया जा सकता, न ही यह पढ़ा जा सकता है कि उसके अंदर क्या है।

## रेट लिमिट {#rate-limits}

किसी मान्य कुंजी से की गई हर कॉल आपके प्लान के **रोज़ के अनुरोधों** में गिनी जाती है, उस कॉल समेत जो किसी टिक के न होने से मना कर दी गई। गिनती UTC आधी रात को फिर से शुरू होती है। हर जवाब में ये होते हैं:

| हेडर | इसमें क्या होता है |
|---|---|
| `RateLimit-Limit` | आपके प्लान के रोज़ के अनुरोध |
| `RateLimit-Remaining` | आज कितने बचे हैं |
| `RateLimit-Reset` | UTC आधी रात तक के सेकंड |

सीमा पार होने पर जवाब `429` आता है, सेकंड में `Retry-After` और `details.resets_at` के साथ। कोई शुल्क नहीं लगता, और कुछ भी कतार में नहीं रखा जाता: गिनती फिर से शुरू होने के बाद दोबारा कॉल करें। हर प्लान के आंकड़े [हर प्लान की सीमाएं](./index.md#limits-on-each-plan) में हैं।

## आपका खाता {#your-account}

### `GET /account` {#get-account}

आपका नाम, आपका प्लान, यह कुंजी क्या कर सकती है और आपके प्लान की सीमाओं का आज का इस्तेमाल। कोई भी कुंजी इसे कॉल कर सकती है। जवाब [कुंजी क्या कर सकती है, यह जांचना](./access-keys.md#checking-what-a-key-can-do) में दिखाया गया है।

## लाइसेंस {#licences}

**लाइसेंस, पढ़ना** (`licences:read`) चाहिए।

### `GET /licences` {#get-licences}

आपके लाइसेंस, सबसे नया पहले।

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 4182,
      "plan": "professional",
      "status": "active",
      "expires_at": "2027-11-21T09:14:03+00:00",
      "max_sites": 1,
      "active_sites": 1,
      "created_at": "2025-11-21T09:12:40+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`status` इनमें से एक होता है: `active`, `expired`, `suspended` या `revoked`। जो लाइसेंस समाप्त नहीं होता, उसके लिए `expires_at` का मान `null` होता है। `active_sites` उन साइटों को गिनता है जिन पर यह अभी चालू है। लाइसेंस कुंजी खुद किसी जवाब में कभी नहीं होती।

### `GET /licences/{id}` {#get-licence}

एक लाइसेंस, उसी ढांचे में।

## साइटें {#sites}

पढ़ने के लिए **साइटें, पढ़ना** (`sites:read`) चाहिए।

### `GET /sites` {#get-sites}

आपके लाइसेंस कहां-कहां चालू हैं, सबसे नया पहले। सिर्फ़ एक लाइसेंस की साइटों के लिए `licence_id` जोड़ें।

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?licence_id=4182" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 9031,
      "licence_id": 4182,
      "site_url": "https://shop.example.com",
      "site_name": "Harbour Tea Co.",
      "wp_version": "6.8.3",
      "wc_version": "10.3.0",
      "plugin_version": "1.0.0",
      "is_active": true,
      "activated_at": "2026-02-03T11:20:15+00:00",
      "last_validated_at": "2026-11-21T06:00:02+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

संस्करण वही होते हैं जो प्लगइन ने पिछली बार संपर्क करते समय बताए थे, इसलिए वे आपके स्टोर से एक दिन पीछे हो सकते हैं।

### `POST /sites/{id}/deactivate` {#deactivate-site}

**साइटें, किसी साइट को बंद करना** (`sites:write`) चाहिए। यह लाइसेंस पर उस साइट की जगह खाली करता है, ठीक वैसे ही जैसे आपके डैशबोर्ड में **बंद करें**। उस साइट का प्लगइन इस लाइसेंस से जांच करना तब तक बंद कर देता है, जब तक उसे फिर से चालू न किया जाए। स्टोर के अपने डेटा को छुआ नहीं जाता।

```bash
curl -s -X POST https://empora-api.aoneahsan.com/api/v1/sites/9031/deactivate \
  -H "Authorization: Bearer $EMPORA_KEY"
```

जवाब में वह साइट `"is_active": false` के साथ आती है। जो साइट पहले से बंद है, उसे बंद करने से कुछ नहीं बदलता और जवाब वही आता है।

## प्लान और बिलिंग {#plan}

### `GET /plan` {#get-plan}

**प्लान और बिलिंग, पढ़ना** (`plan:read`) चाहिए।

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/plan \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "plan": "professional",
    "status": "active",
    "current_period_end": "2026-12-21T09:14:03+00:00",
    "cancel_at_period_end": false,
    "pending_plan": null
  }
}
```

जिस खाते पर कोई पेड प्लान नहीं है, उसका जवाब `"status": "none"` होता है, उसके प्लान के साथ, जो आम तौर पर `free` होता है। `pending_plan` उस प्लान बदलाव का नाम बताता है जो पहले से तय है और बाद में लागू होगा, और ऐसा कोई बदलाव न हो तो यह `null` होता है। कार्ड का विवरण यहां कभी नहीं होता; वह Polar के पास रहता है।

## स्टोर कनेक्शन {#stores}

पढ़ने के लिए **स्टोर कनेक्शन, पढ़ना** (`stores:read`) चाहिए।

### `GET /stores` {#get-stores}

आपके डैशबोर्ड से जुड़े स्टोर, सबसे नया पहले।

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/stores \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 311,
      "name": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "status": "connected",
      "last_sync_at": "2026-11-21T08:00:11+00:00",
      "last_sync_status": "ok",
      "totals": { "orders": 12, "revenue": 340.5 },
      "created_at": "2026-03-14T16:41:09+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`totals` में वे सारांश आंकड़े होते हैं जो आपका ओवरव्यू उस स्टोर के लिए दिखाता है, सिर्फ़ संख्याएं और ज़्यादा से ज़्यादा 20, और पहले सिंक से पहले यह `null` होता है। कौन-से आंकड़े दिखेंगे, यह इस पर निर्भर है कि स्टोर ने क्या बताया। किसी खरीदार का नाम, ईमेल या उसके बारे में कुछ भी और इस फ़ील्ड में नहीं आ सकता: जो कुछ संख्या नहीं है, वह हटा दिया जाता है। कनेक्शन के लिए Empora जो WooCommerce कुंजियां रखता है, वे किसी जवाब में कभी नहीं होतीं।

### `GET /stores/{id}` {#get-store}

एक स्टोर कनेक्शन, उसी ढांचे में।

### `PATCH /stores/{id}` {#rename-store}

**स्टोर कनेक्शन, किसी कनेक्शन का नाम बदलना** (`stores:write`) चाहिए। सिर्फ़ Empora पर दिखने वाला नाम बदलता है; स्टोर को खुद छुआ नहीं जाता।

```bash
curl -s -X PATCH https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "Harbour Tea, wholesale"}'
```

नाम 1 से 120 अक्षरों का होता है, और उसमें से कोई भी HTML हटा दिया जाता है। जवाब में कनेक्शन अपने नए नाम के साथ आता है।

### `DELETE /stores/{id}` {#disconnect-store}

**स्टोर कनेक्शन, किसी स्टोर को डिस्कनेक्ट करना** (`stores:delete`) चाहिए। यह कुछ भी डिस्कनेक्ट नहीं करता। यह अनुरोध करता है, और आपके लिए एक लिंक के साथ `202` जवाब देता है:

```bash
curl -s -X DELETE https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "ref": "rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "status": "waiting",
    "kind": "store",
    "asked_by": "Monthly sales sheet",
    "preview": {
      "store": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "connected_at": "2026-03-14T16:41:09+00:00"
    },
    "confirm_url": "https://empora.aoneahsan.com/dashboard/confirm/rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "expires_at": "2026-11-21T09:24:03+00:00",
    "note": "Nothing happens unless you say yes here."
  }
}
```

## हटाने के अनुरोध आपका इंतज़ार करते हैं {#removals-wait-for-you}

कोई कुंजी या असिस्टेंट कुछ हटाने को कहे, तो वह सिर्फ़ एक अनुरोध होता है। Empora में साइन इन रहते हुए `confirm_url` खोलें और पढ़ें कि क्या जाएगा और क्या रहेगा:

- **क्या जाएगा:** उस स्टोर और आपके डैशबोर्ड के बीच का कनेक्शन, उसके लिए Empora जो WooCommerce कुंजियां रखता है (हमेशा के लिए मिटा दी जाती हैं), और आपके ओवरव्यू पर उसके कुल आंकड़े।
- **क्या रहेगा:** आपका स्टोर, उसके ऑर्डर, ग्राहकों और प्रोडक्ट के साथ; उस पर लगा Empora प्लगइन; और आपका लाइसेंस।

फिर **डिस्कनेक्ट करें** या **जुड़ा रहने दें** चुनें। न कुंजी आपकी जगह जवाब दे सकती है, न कोई असिस्टेंट। अनुरोध 10 मिनट तक चलता है; उसके बाद उसकी समय सीमा खत्म हो जाती है और कुछ नहीं बदलता। जो अनुरोध अब भी इंतज़ार में हैं, वे दूसरे ऐप में सबसे ऊपर भी दिखते हैं।

### `GET /removals/{ref}` {#get-removal}

इस खाते के किसी अनुरोध का जवाब मिला या नहीं। कोई भी कुंजी इसे कॉल कर सकती है।

| `status` | मतलब |
|---|---|
| `waiting` | अभी किसी ने जवाब नहीं दिया, और 10 मिनट पूरे नहीं हुए |
| `done` | आपने हां कहा, और स्टोर डिस्कनेक्ट हो गया |
| `kept` | आपने मना किया। कुछ नहीं बदला |
| `gone` | आपने हां कहा, पर कनेक्शन पहले ही हट चुका था |
| `expired` | 10 मिनट के अंदर किसी ने जवाब नहीं दिया। कुछ नहीं बदला |

## API कभी क्या नहीं देता {#what-the-api-never-serves}

- लाइसेंस कुंजियां, और स्टोर कनेक्शन के पीछे की WooCommerce कुंजियां।
- आपके खरीदारों या ऑर्डर के बारे में कुछ भी। वे आपके स्टोर पर रहते हैं, और API में उन तक कोई रूट नहीं है।
- कार्ड का विवरण या आपका Google साइन-इन।
- किसी दूसरे व्यक्ति के लाइसेंस, साइटें या स्टोर।
- इस पेज पर बताए तीन कामों के अलावा खाते में कोई बदलाव: न नया लाइसेंस, न प्लान बदलना, न खाता मिटाना।
