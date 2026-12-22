---
id: webhooks
title: "Empora वेबहुक: इवेंट और हस्ताक्षर"
sidebar_label: "वेबहुक"
description: "लाइसेंस, साइट, प्लान या स्टोर कनेक्शन बदलने पर Empora आपके सर्वर को साइन किया हुआ संदेश भेजता है। हर इवेंट, डिलीवरी के नमूने, और Node और PHP में जांच।"
sidebar_position: 5
keywords:
  - empora webhooks
  - woocommerce licence webhook
  - standard webhooks php
  - verify webhook signature node
  - whsec signing secret
last_update:
  date: 2026-11-21
---

# वेबहुक

**वेबहुक आपके किसी सर्वर का वह पता है जिस पर Empora आपके खाते में कुछ बदलने पर हस्ताक्षर वाला संदेश भेजता है।** कोई लाइसेंस रिन्यू होता है, कोई साइट बंद की जाती है, कोई भुगतान नहीं हो पाता, कोई स्टोर सिंक होना बंद कर देता है: आपके अपने सिस्टम को बिना पूछे इसकी खबर मिल जाती है। हर डिलीवरी में लाइसेंस, साइट, प्लान या कनेक्शन वैसे ही होता है जैसे [API](./api.md) उसे लौटाता है, और कभी कोई लाइसेंस कुंजी, स्टोर का क्रेडेंशियल या आपके खरीदारों के बारे में कुछ नहीं होता।

पते आपके खाते में **सेटिंग्स, [दूसरे ऐप](https://empora.aoneahsan.com/dashboard/settings?tab=apps), वेबहुक** में सेट किए जाते हैं।

## पता जोड़ना {#adding-an-address}

1. **पता जोड़ें** चुनें।
2. अपने किसी सर्वर का `https` पता डालें, जैसे `https://hooks.yourstore.com/empora`।
3. काम का लगे तो एक नोट जोड़ें, जैसे *लाइसेंस बदलाव पर Slack अलर्ट*।
4. चुनें कि इस पते को कौन-से इवेंट मिलें। कम से कम एक।
5. **पता जोड़ें** चुनें। पता जोड़ने से एक साइनिंग सीक्रेट बनता है, इसलिए अगर आपका पिछला साइन-इन 10 मिनट से पुराना है, तो Empora आपसे पुष्टि करने को कहता है कि यह आप ही हैं, और [टू-फ़ैक्टर](./two-factor.md) चालू होने पर एक कोड भी मांगता है।

Empora साइनिंग सीक्रेट दिखाता है, जो `whsec_` से शुरू होता है, और तुरंत एक टेस्ट भेजता है। सीक्रेट को अपने सर्वर में कॉपी करें: इसी से आपकी ओर साबित होता है कि डिलीवरी Empora से आई है। साइन इन के 10 मिनट के अंदर इसे **साइनिंग सीक्रेट** से फिर से देखा जा सकता है, और उसके बाद Empora पहले पुष्टि करने को कहता है।

## वे पते जिन्हें Empora मना कर देता है {#addresses-empora-refuses}

Empora पता जोड़ते समय और फिर हर बार भेजने से पहले उसे जांचता है। यह आठ तरह के पते मना कर देता है:

| किसे मना किया जाता है | क्यों |
|---|---|
| `https` के अलावा कुछ भी | हर डिलीवरी पर हस्ताक्षर होता है, और हस्ताक्षर का मोल सिर्फ़ https पर ही है |
| पते में यूज़र नाम या पासवर्ड | हस्ताक्षर से भेजने वाला पहले ही साबित हो जाता है, इसलिए पते में इनकी ज़रूरत नहीं |
| 443 या 8443 के अलावा कोई पोर्ट | Empora किसी दूसरे पोर्ट पर नहीं भेजता |
| खुद वही मशीन (`localhost`, `127.0.0.1`, `::1`) | यह उसी मशीन का पता है जिस पर यह चलता है, इंटरनेट पर किसी सर्वर का नहीं |
| प्राइवेट, लिंक-लोकल, साझा या मल्टीकास्ट पता | जैसे `10.0.0.5`, `192.168.1.20`, `169.254.169.254` या `100.64.0.1`। ऑनलाइन कोई भी इन तक नहीं पहुंच सकता |
| ऐसा नाम जो सिर्फ़ किसी नेटवर्क के अंदर काम करता है | `.local`, `.internal`, `.lan`, `.home` या `.corp` पर खत्म होने वाले नाम |
| Empora का अपना कोई पता | `aoneahsan.com` पर कुछ भी। इसे अपने किसी सर्वर की ओर करें |
| ऐसा नाम जो ऊपर के किसी पते की ओर इशारा करता है | Empora नाम को लुकअप करता है, और अगर कोई भी जवाब इनमें से कोई पता हो, तो उसे मना कर देता है |

आखिरी जांच भेजते समय भी चलती है, और Empora ठीक उसी पते से जुड़ता है जिसे उसने जांचा, ताकि जांच और भेजने के बीच किसी नाम को किसी प्राइवेट जगह की ओर न मोड़ा जा सके। `2130706433` या `0x7f.1` जैसे अंकों वाले रूप उसी पते के रूप में पढ़े जाते हैं जो वे असल में हैं।

हर बार मना करते समय बताया जाता है कि कौन-सा नियम टूटा। आपके WooCommerce स्टोर के अपने डोमेन का पता ठीक है, बशर्ते वह पब्लिक हो और https पर हो।

## इवेंट {#events}

| इवेंट | कब भेजा जाता है | `data` में क्या होता है |
|---|---|---|
| `licence.created` | आपके खाते में एक लाइसेंस जोड़ा गया | [लाइसेंस](#licence-events) |
| `licence.renewed` | किसी लाइसेंस की समाप्ति तारीख आगे बढ़ी | [लाइसेंस](#licence-events) |
| `licence.expired` | किसी लाइसेंस की समाप्ति तारीख आ गई | [लाइसेंस](#licence-events) |
| `licence.suspended` | किसी लाइसेंस को निलंबित किया गया | [लाइसेंस](#licence-events) |
| `licence.revoked` | किसी लाइसेंस को रद्द किया गया | [लाइसेंस](#licence-events) |
| `activation.activated` | किसी लाइसेंस पर एक साइट चालू हुई | [साइट](#site-events) |
| `activation.deactivated` | एक साइट बंद की गई | [साइट](#site-events) |
| `subscription.started` | एक पेड प्लान शुरू हुआ | [प्लान](#plan-events) |
| `subscription.plan_changed` | आपका प्लान बदला | [प्लान](#plan-events) |
| `subscription.renewed` | आपके प्लान का नवीनीकरण हुआ | [प्लान](#plan-events) |
| `subscription.past_due` | एक भुगतान नहीं हो पाया | [प्लान](#plan-events) |
| `subscription.canceled` | आपका प्लान रद्द हुआ | [प्लान](#plan-events) |
| `connection.connected` | एक स्टोर जुड़ा | [कनेक्शन](#connection-events) |
| `connection.renamed` | किसी कनेक्शन का नाम बदला गया | [कनेक्शन](#connection-events) |
| `connection.sync_failed` | कोई स्टोर लगातार तीन बार सिंक नहीं हो पाया | [कनेक्शन](#connection-events) |
| `connection.disconnected` | एक स्टोर डिस्कनेक्ट हुआ | [कनेक्शन](#connection-events) |
| `webhook.test` | सिर्फ़ तब, जब **टेस्ट भेजें** दबाया जाए, कोई पता जोड़ा जाए या किसी पते को फिर से चालू किया जाए | [एक टेस्ट](#test-event) |

इवेंट खुद बदलाव से बनता है, चाहे बदलाव किसी भी रास्ते से हुआ हो: आपका डैशबोर्ड, प्लगइन, कोई भुगतान, कोई कुंजी, कोई असिस्टेंट या Empora टीम। इसलिए एक बदलाव से एक ही इवेंट, एक ही बार, हर उस पते पर जाता है जिसे वह इवेंट मिलना है। `subscription.canceled` और उसकी `status` वैल्यू की स्पेलिंग `canceled` है, एक l के साथ, ठीक वैसी ही जैसी वे आती हैं; अपने कोड में यही स्पेलिंग रखें।

## डिलीवरी कैसी दिखती है {#what-a-delivery-looks-like}

हर डिलीवरी JSON बॉडी और इन हेडर के साथ एक `POST` होती है:

```text
POST /empora HTTP/1.1
Host: hooks.yourstore.com
Content-Type: application/json
User-Agent: Empora-Webhooks/1.0
webhook-id: msg_2Kp7vQ9xLm4TzR8wNc3bYh
webhook-timestamp: 1795252443
webhook-signature: v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=

{"type":"licence.renewed","timestamp":"2026-11-21T09:14:03Z","data":{"id":4182,"plan":"professional","status":"active","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-21T09:12:40+00:00"}}
```

| हिस्सा | इसमें क्या होता है |
|---|---|
| `webhook-id` | हर इवेंट की एक आईडी। हर दोबारा कोशिश में और **फिर से भेजें** पर यह वही रहती है, ताकि आपकी ओर दोहराव को अनदेखा किया जा सके |
| `webhook-timestamp` | इस कोशिश पर हस्ताक्षर कब हुआ, 1970 (UTC) से अब तक के सेकंड में |
| `webhook-signature` | `v1,` और एक base64 HMAC-SHA256। सीक्रेट बदलने के बाद 24 घंटे तक, स्पेस से अलग की गई दो एंट्री |
| `type` | इवेंट का नाम |
| `timestamp` | इवेंट कब हुआ, UTC में |
| `data` | लाइसेंस, साइट, प्लान या कनेक्शन, उन्हीं फ़ील्ड के साथ जो API लौटाता है |

यह [Standard Webhooks](https://www.standardwebhooks.com) का पालन करता है, इसलिए उसके लिए लिखी कोई भी लाइब्रेरी Empora की डिलीवरी को बिना किसी बदलाव के जांच लेती है।

## डिलीवरी के नमूने {#sample-deliveries}

हर नमूना सिर्फ़ बॉडी है। वैल्यू उदाहरण के लिए हैं।

### लाइसेंस के इवेंट {#licence-events}

`licence.created`, `licence.renewed`, `licence.expired`, `licence.suspended` और `licence.revoked` में लाइसेंस होता है।

```json title="licence.created"
{"type":"licence.created","timestamp":"2026-11-21T09:12:40Z","data":{"id":4183,"plan":"business","status":"active","expires_at":"2027-11-21T09:12:40+00:00","max_sites":3,"active_sites":0,"created_at":"2026-11-21T09:12:40+00:00"}}
```

```json title="licence.renewed"
{"type":"licence.renewed","timestamp":"2026-11-21T09:14:03Z","data":{"id":4182,"plan":"professional","status":"active","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-21T09:12:40+00:00"}}
```

```json title="licence.expired"
{"type":"licence.expired","timestamp":"2026-11-21T00:00:05Z","data":{"id":3977,"plan":"starter","status":"expired","expires_at":"2026-11-21T00:00:00+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-20T14:02:51+00:00"}}
```

```json title="licence.suspended"
{"type":"licence.suspended","timestamp":"2026-11-21T10:30:00Z","data":{"id":4182,"plan":"professional","status":"suspended","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":1,"created_at":"2025-11-21T09:12:40+00:00"}}
```

```json title="licence.revoked"
{"type":"licence.revoked","timestamp":"2026-11-21T10:31:12Z","data":{"id":4182,"plan":"professional","status":"revoked","expires_at":"2027-11-21T09:14:03+00:00","max_sites":1,"active_sites":0,"created_at":"2025-11-21T09:12:40+00:00"}}
```

### साइट के इवेंट {#site-events}

`activation.activated` और `activation.deactivated` में साइट होती है। `licence_id` बताता है कि वह किस लाइसेंस पर है।

```json title="activation.activated"
{"type":"activation.activated","timestamp":"2026-11-21T11:20:15Z","data":{"id":9032,"licence_id":4183,"site_url":"https://wholesale.example.com","site_name":"Harbour Tea Wholesale","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":true,"activated_at":"2026-11-21T11:20:15+00:00","last_validated_at":"2026-11-21T11:20:15+00:00"}}
```

```json title="activation.deactivated"
{"type":"activation.deactivated","timestamp":"2026-11-21T11:45:02Z","data":{"id":9031,"licence_id":4182,"site_url":"https://shop.example.com","site_name":"Harbour Tea Co.","wp_version":"6.8.3","wc_version":"10.3.0","plugin_version":"1.0.0","is_active":false,"activated_at":"2026-02-03T11:20:15+00:00","last_validated_at":"2026-11-21T06:00:02+00:00"}}
```

### प्लान के इवेंट {#plan-events}

`subscription.started`, `subscription.plan_changed`, `subscription.renewed`, `subscription.past_due` और
`subscription.canceled` में प्लान होता है। कार्ड का विवरण कभी नहीं।

```json title="subscription.started"
{"type":"subscription.started","timestamp":"2026-11-21T09:10:00Z","data":{"plan":"starter","status":"active","current_period_end":"2026-12-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.plan_changed"
{"type":"subscription.plan_changed","timestamp":"2026-11-21T12:00:41Z","data":{"plan":"professional","status":"active","current_period_end":"2026-12-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.renewed"
{"type":"subscription.renewed","timestamp":"2026-12-21T09:10:07Z","data":{"plan":"professional","status":"active","current_period_end":"2027-01-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.past_due"
{"type":"subscription.past_due","timestamp":"2027-01-21T09:11:30Z","data":{"plan":"professional","status":"past_due","current_period_end":"2027-01-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

```json title="subscription.canceled"
{"type":"subscription.canceled","timestamp":"2027-01-24T09:11:30Z","data":{"plan":"professional","status":"canceled","current_period_end":"2027-01-21T09:10:00+00:00","cancel_at_period_end":false,"pending_plan":null}}
```

### कनेक्शन के इवेंट {#connection-events}

`connection.connected`, `connection.renamed`, `connection.sync_failed` और `connection.disconnected` में स्टोर कनेक्शन होता है। `totals` में सिर्फ़ संख्याएं होती हैं। `connection.disconnected` में कनेक्शन वैसा होता है जैसा वह हटने से ठीक पहले था।

```json title="connection.connected"
{"type":"connection.connected","timestamp":"2026-11-21T13:02:19Z","data":{"id":312,"name":"Harbour Tea Wholesale","url":"https://wholesale.example.com","status":"connected","last_sync_at":null,"last_sync_status":null,"totals":null,"created_at":"2026-11-21T13:02:19+00:00"}}
```

```json title="connection.renamed"
{"type":"connection.renamed","timestamp":"2026-11-21T13:10:44Z","data":{"id":311,"name":"Harbour Tea, retail","url":"https://shop.example.com","status":"connected","last_sync_at":"2026-11-21T08:00:11+00:00","last_sync_status":"ok","totals":{"orders":12,"revenue":340.5},"created_at":"2026-03-14T16:41:09+00:00"}}
```

```json title="connection.sync_failed"
{"type":"connection.sync_failed","timestamp":"2026-11-21T14:00:09Z","data":{"id":311,"name":"Harbour Tea, retail","url":"https://shop.example.com","status":"error","last_sync_at":"2026-11-21T14:00:09+00:00","last_sync_status":"error","totals":{"orders":12,"revenue":340.5},"created_at":"2026-03-14T16:41:09+00:00"}}
```

```json title="connection.disconnected"
{"type":"connection.disconnected","timestamp":"2026-11-21T14:20:55Z","data":{"id":311,"name":"Harbour Tea, retail","url":"https://shop.example.com","status":"error","last_sync_at":"2026-11-21T14:00:09+00:00","last_sync_status":"error","totals":{"orders":12,"revenue":340.5},"created_at":"2026-03-14T16:41:09+00:00"}}
```

`connection.sync_failed` लगातार तीसरी नाकामी पर भेजा जाता है, हर नाकामी पर नहीं, और तब तक दोबारा नहीं, जब तक कोई सिंक कामयाब होकर उसके बाद तीन और नाकाम न हो जाएं।

### टेस्ट इवेंट {#test-event}

`webhook.test` आपके खाते में किसी बदलाव से कभी नहीं भेजा जाता। `address` उस पते का रेफ़रेंस है जिस पर इसे भेजा गया।

```json title="webhook.test"
{"type":"webhook.test","timestamp":"2026-11-21T09:20:00Z","data":{"address":"wh_3fk8q2mzv7tx9pd4hc6n","message":"A test from Empora. If your server checked the signature and answered 2xx, this address works."}}
```

## हस्ताक्षर जांचना {#checking-the-signature}

किसी डिलीवरी पर कुछ करने से पहले उसे जांचें। हस्ताक्षर, बीच में डॉट लगाकर जोड़ी गई तीन चीज़ों का HMAC-SHA256 है: `webhook-id`, `webhook-timestamp`, और बॉडी **ठीक वैसी, जैसी वह पहुंची**। कुंजी आपके सीक्रेट का `whsec_` के बाद वाला हिस्सा है, base64 से डिकोड किया हुआ।

जांच तीन नियमों से सही होती है:

- **रॉ बॉडी इस्तेमाल करें।** JSON को पार्स करके दोबारा एन्कोड करने से बाइट बदल जाते हैं, और हस्ताक्षर फिर मेल नहीं खाता।
- **तुलना कॉन्स्टेंट टाइम में करें,** और किसी भी `v1` एंट्री से मेल को सही मानें: सीक्रेट बदलने के बाद दो एंट्री आती हैं।
- **पुराना टाइमस्टैम्प न मानें।** आपकी घड़ी से पांच मिनट आगे या पीछे तक की छूट आम है। Empora हर कोशिश पर भेजते समय हस्ताक्षर करता है, इसलिए दोबारा कोशिश में नया टाइमस्टैम्प होता है।

### Node {#node}

किसी पैकेज की ज़रूरत नहीं। Node का अपना `crypto` यह काम करता है।

```js title="verify-empora.mjs"
import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Checks one Empora delivery. `rawBody` is the request body exactly as it arrived,
 * before any JSON parsing. Returns true only for a genuine, recent delivery.
 */
export function verifyEmporaDelivery({ rawBody, headers, secret, toleranceSeconds = 300 }) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > toleranceSeconds) return false;

  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key)
    .update(`${id}.${timestamp}.${rawBody}`)
    .digest();

  // Two signatures arrive for 24 hours after you replace the secret: accept either.
  return signatures.split(' ').some((entry) => {
    const [version, value] = entry.split(',');
    if (version !== 'v1' || !value) return false;
    const given = Buffer.from(value, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
```

इसे इस्तेमाल करने वाला एक छोटा सर्वर, Node के अपने `http` के साथ, ताकि जांच से पहले बॉडी कभी पार्स न हो:

```js title="server.mjs"
import { createServer } from 'node:http';
import { verifyEmporaDelivery } from './verify-empora.mjs';

createServer((req, res) => {
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    const rawBody = Buffer.concat(chunks).toString('utf8');
    const ok = verifyEmporaDelivery({ rawBody, headers: req.headers, secret: process.env.EMPORA_WEBHOOK_SECRET });
    if (!ok) {
      res.writeHead(401).end();
      return;
    }
    const event = JSON.parse(rawBody);
    // Hand the event to a queue here, and answer straight away.
    res.writeHead(204).end();
  });
}).listen(8080);
```

Express में इस रूट पर बॉडी `express.raw({ type: 'application/json' })` से पढ़ें, ताकि जांच के समय `req.body` अब भी रॉ बाइट ही हो।

### PHP {#php}

सादा PHP 8.1, कुछ भी इंस्टॉल नहीं करना:

```php title="verify-empora.php"
<?php
/**
 * Checks one Empora delivery. $raw_body is the request body exactly as it arrived,
 * before json_decode(). Returns true only for a genuine, recent delivery.
 */
function empora_verify_delivery(string $raw_body, string $id, string $timestamp, string $signatures, string $secret, int $tolerance = 300): bool
{
    if ($id === '' || $signatures === '' || ! ctype_digit($timestamp)) {
        return false;
    }
    if (abs(time() - (int) $timestamp) > $tolerance) {
        return false;
    }

    $key = base64_decode(preg_replace('/^whsec_/', '', $secret), true);
    if ($key === false) {
        return false;
    }
    $expected = base64_encode(hash_hmac('sha256', $id . '.' . $timestamp . '.' . $raw_body, $key, true));

    // Two signatures arrive for 24 hours after you replace the secret: accept either.
    foreach (explode(' ', $signatures) as $entry) {
        [$version, $value] = array_pad(explode(',', $entry, 2), 2, '');
        if ($version === 'v1' && hash_equals($expected, $value)) {
            return true;
        }
    }

    return false;
}
```

किसी अलग PHP एंडपॉइंट पर बॉडी `file_get_contents('php://input')` से पढ़ें, और हेडर
`$_SERVER['HTTP_WEBHOOK_ID']`, `$_SERVER['HTTP_WEBHOOK_TIMESTAMP']` और `$_SERVER['HTTP_WEBHOOK_SIGNATURE']` से।

### आपकी WordPress साइट पर {#on-wordpress}

अगर डिलीवरी लेने वाली आपकी WooCommerce साइट है, तो कोई छोटा प्लगइन या आपकी थीम की `functions.php` इसके लिए एक REST रूट रजिस्टर कर सकती है। `WP_REST_Request::get_body()` रॉ बॉडी लौटाता है, और जांच को यही चाहिए। सीक्रेट डेटाबेस में नहीं, `wp-config.php` में रखें।

```php title="empora-webhook-receiver.php"
<?php
/**
 * Plugin Name: Empora webhook receiver
 * Description: Receives signed deliveries from Empora at /wp-json/empora-hooks/v1/receive.
 */

// In wp-config.php: define( 'EMPORA_WEBHOOK_SECRET', 'whsec_…' );

require_once __DIR__ . '/verify-empora.php';

add_action( 'rest_api_init', function () {
    register_rest_route( 'empora-hooks/v1', '/receive', array(
        'methods'             => 'POST',
        'permission_callback' => function ( WP_REST_Request $request ) {
            return empora_verify_delivery(
                $request->get_body(),
                (string) $request->get_header( 'webhook-id' ),
                (string) $request->get_header( 'webhook-timestamp' ),
                (string) $request->get_header( 'webhook-signature' ),
                (string) EMPORA_WEBHOOK_SECRET
            );
        },
        'callback'            => function ( WP_REST_Request $request ) {
            $event = json_decode( $request->get_body(), true );
            // Remember $request->get_header( 'webhook-id' ) and skip one you have seen.
            // Schedule the slow work, for example with as_enqueue_async_action(), and answer at once.
            return new WP_REST_Response( null, 204 );
        },
    ) );
} );
```

तब Empora में जोड़ने वाला पता `https://yourstore.com/wp-json/empora-hooks/v1/receive` होगा। हस्ताक्षर न माने जाने पर WordPress से जवाब `401` आता है, जिसे Empora नाकामी गिनता है और फिर से कोशिश करता है।

### अपनी जांच को इस डिलीवरी पर परखें {#test-vector}

किसी असली पते को अपने कोड की ओर करने से पहले, उसे इस डिलीवरी पर चलाकर देखें। नीचे का सीक्रेट इसी पेज के लिए बना एक उदाहरण है और किसी और चीज़ पर हस्ताक्षर नहीं करता।

| इनपुट | वैल्यू |
|---|---|
| सीक्रेट | `whsec_ZW1wb3JhLWRvY3MtZXhhbXBsZS1ub3QtYS1zZWNyZXQ=` |
| `webhook-id` | `msg_2Kp7vQ9xLm4TzR8wNc3bYh` |
| `webhook-timestamp` | `1795252443` |
| बॉडी | [डिलीवरी कैसी दिखती है](#what-a-delivery-looks-like) वाली `licence.renewed` बॉडी, बिल्कुल वैसी ही, आखिर में बिना न्यूलाइन के |
| अपेक्षित `webhook-signature` | `v1,Kd3/gYx/g1NffbIUFddudPFyF9nek+pZwDttre1DASo=` |

समय की छूट इतनी बढ़ाने पर कि 2026 का टाइमस्टैम्प पार हो सके, आपकी जांच को इसे मानना चाहिए, और बॉडी का एक भी अक्षर बदलने पर इसे मना करना चाहिए। यह वैल्यू Empora के अपने साइनिंग कोड से बनी है, और इस पेज की दोनों जांचें इसे पास करती हैं।

## डिलीवरी का जवाब देना {#answering-a-delivery}

10 सेकंड के अंदर कोई भी `2xx` जवाब दें। धीमा काम बाद में, किसी कतार से करें, क्योंकि Empora इससे ज़्यादा इंतज़ार नहीं करता।

- `3xx` नाकामी गिना जाता है। रीडायरेक्ट कभी फ़ॉलो नहीं किए जाते, इसलिए Empora को आखिरी पता दें।
- डिलीवरी लॉग के लिए Empora आपके जवाब का सिर्फ़ स्टेटस और पहले 4 KB रखता है, उसके हेडर कभी नहीं।
- `410 Gone` पते को तुरंत बंद कर देता है। इसे तब इस्तेमाल करें जब पता हमेशा के लिए हटाया जा रहा हो।

## दोबारा कोशिशें और बंद होना {#retries}

नाकाम डिलीवरी को 5 सेकंड, 5 मिनट, 30 मिनट, 2 घंटे, 5 घंटे और 10 घंटे बाद दो बार फिर से भेजा जाता है: कुल आठ कोशिशें। हर दोबारा कोशिश में वही `webhook-id` होती है।

जब कोई पता लगातार 5 दिन तक नाकाम रहता है, तो Empora उसे बंद कर देता है और उसके आखिरी जवाब के साथ आपको ईमेल करता है। इसके बाद उस पर कुछ नहीं भेजा जाता। जब वह फिर से जवाब देने लगे, तो **चालू करें** चुनें: Empora पहले एक टेस्ट भेजता है, और जब तक टेस्ट को `2xx` न मिले, पता बंद ही रहता है।

## रोकना, टेस्ट करना, फिर से भेजना {#pause-test-send-again}

- **रोकें** किसी पते को हटाए बिना उस पर डिलीवरी रोक देता है। रुके रहने के दौरान बने इवेंट उसकी डिलीवरी में इंतज़ार करते हैं, और पते को फिर से चालू करने पर सबसे पुराने से शुरू होकर भेजे जाते हैं (Empora पहले एक टेस्ट भेजता है)। 30 दिन के लॉग से पुराने इवेंट नहीं रखे जाते। नाकामियों के बाद Empora के **बंद किए गए** पते पर इवेंट जमा नहीं होते: वे छोड़े गए इवेंट के रूप में दिखते हैं, और **फिर से भेजें** उनमें से किसी को भी भेज देता है।
- **टेस्ट भेजें** पते पर एक `webhook.test` इवेंट भेजता है, उसकी स्थिति चाहे जो हो। उसका जवाब **डिलीवरी** में दिखता है।
- **डिलीवरी** में दिखता है कि पिछले 30 दिनों में किसी पते पर क्या गया: इवेंट, कब, जवाब, कितनी कोशिशें, और अगली कोशिश। **फिर से भेजें** किसी इवेंट को उसी `webhook-id` और कोशिशों के नए सेट के साथ दोबारा भेजता है।
- **हटाएं** पते को मिटा देता है। उस पर आगे कुछ नहीं जाता।

किसी पते का URL या इवेंट बदलने से उसका साइनिंग सीक्रेट वही रहता है।

## साइनिंग सीक्रेट बदलना {#replacing-the-secret}

**सीक्रेट बदलें** एक नया सीक्रेट बनाता है। अगले 24 घंटे हर डिलीवरी पर दो हस्ताक्षर होते हैं, हर सीक्रेट से एक, ताकि कोई डिलीवरी छूटे बिना आपके सर्वर पर सीक्रेट बदला जा सके। 24 घंटे बाद सिर्फ़ नया सीक्रेट हस्ताक्षर करता है। बदलने के लिए वही पुष्टि चाहिए जो उसे दिखाने के लिए।

## कितने पते रखे जा सकते हैं {#how-many-addresses}

Free पर 3 वेबहुक पतों की अनुमति है, Starter, Professional और Business पर 20 की, और Enterprise पर 40 की। रुके हुए और बंद किए गए पते भी गिने जाते हैं; किसी को हटाने से उसकी जगह खाली हो जाती है।
