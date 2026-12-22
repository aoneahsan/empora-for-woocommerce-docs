---
id: seo
title: "SEO और स्कीमा मार्कअप"
description: "हर ऑब्जेक्ट का मेटा शीर्षक और विवरण, प्रोडक्ट का स्ट्रक्चर्ड डेटा, Open Graph टैग, XML साइटमैप, और 404 के लॉग के साथ रीडायरेक्ट। फ़्री कोर।"
keywords:
  - woocommerce seo
  - product schema
  - open graph
  - xml sitemap
format: md
---
## मकसद {#goal}

WooCommerce स्टोर को अलग SEO प्लगइन के बिना SEO की बुनियादी चीज़ें दें: हर ऑब्जेक्ट का मेटा शीर्षक और विवरण, प्रोडक्ट का स्ट्रक्चर्ड डेटा, Open Graph टैग, XML साइटमैप, 404 के लॉग के साथ रीडायरेक्ट, और हर पेज का स्कोर जो बताए कि क्या कम है।

## टियर और एंटाइटलमेंट {#tier-and-entitlement}

| फ़ील्ड | मान |
| --- | --- |
| टियर | **फ़्री कोर** |
| एंटाइटलमेंट कुंजी | `seo` |
| एडमिन टैब | `seo` |
| मॉड्यूल कुंजी | `seo` |
| सेटिंग्स का उपसर्ग | `aiowc_seo_` |

इस समूह के जो पांच मॉड्यूल फ़्री टियर में आते हैं, यह उनमें से एक है। हुक फिर भी तभी रजिस्टर होते हैं जब `aiowc_module_enabled_seo` सही हो।

## कोड क्या करता है {#what-the-code-does}

### मेटा टैग और शीर्षक {#meta-tags-and-titles}

`Frontend/MetaTagHandler.php` प्राथमिकता 1 वाले `wp_head` पर मेटा टैग लिखता है, और पेज का शीर्षक प्राथमिकता 20 पर `pre_get_document_title` और `document_title_parts`, दोनों से बदलता है। मेटा हर ऑब्जेक्ट का अलग रहता है, ऑब्जेक्ट के प्रकार और ID से पहचाना हुआ, इसलिए प्रोडक्ट, पोस्ट, पेज या टर्म, हर एक का अपना मेटा हो सकता है।

### स्ट्रक्चर्ड डेटा {#structured-data}

`Frontend/SchemaHandler.php` प्राथमिकता 5 वाले `wp_head` पर JSON-LD लिखता है, जिसमें `Product` (अंदर `Offer`, `Brand` और `AggregateRating` के साथ), `Organization`, `WebSite` और `BreadcrumbList` रहते हैं।

**वह WooCommerce के अपने वाले बंद कर देता है** ताकि पेज पर दो टकराते हुए ग्राफ़ न हों:

```php
add_filter('woocommerce_structured_data_product', '__return_empty_array');
add_filter('woocommerce_structured_data_breadcrumblist', '__return_empty_array');
```

प्रोडक्ट स्कीमा देने वाले किसी दूसरे SEO प्लगइन के साथ यह मॉड्यूल चालू करने से पहले यह जानना काम आता है।

### साइटमैप {#sitemap}

दो रीराइट नियम, जो `init` पर जुड़ते हैं और `template_redirect` पर जवाब देते हैं:

| URL | क्या देता है |
| --- | --- |
| `/aiowc-sitemap.xml` | साइटमैप का इंडेक्स |
| `/aiowc-sitemap-{type}-{page}.xml` | हर ऑब्जेक्ट प्रकार का एक साइटमैप, पेजों में बंटा |

कौन-से पोस्ट प्रकार शामिल हों, यह `sitemap_post_types` सेटिंग से आता है। कैश किया साइटमैप `save_post`, `delete_post`, `edited_term` और `delete_term` पर साफ़ होता है, सब प्राथमिकता 20 पर।

फ़ाइल के नाम पर ध्यान दें: यह प्लगइन का अपना साइटमैप `aiowc-sitemap.xml` पर है, WordPress का अपना `wp-sitemap.xml` नहीं।

### रीडायरेक्ट और 404 {#redirects-and-404s}

`Frontend/RedirectHandler.php` प्राथमिकता 1 वाले `template_redirect` पर रीडायरेक्ट चलाता है, और प्राथमिकता 99 पर 404 लॉग करता है। वह `post_updated` पर नज़र रखता है ताकि बदले हुए परमालिंक से रीडायरेक्ट बन सके, और `allowed_redirect_hosts` फ़िल्टर जोड़ता है ताकि साइट के बाहर का पता वहां चले जहां वह तय किया गया है। रीडायरेक्ट की हर पंक्ति का अपना `redirect_type` होता है, इसलिए स्टेटस कोड पूरी साइट का नहीं, हर रीडायरेक्ट का अलग है।

### स्कोर {#score}

`Service/ScoreService.php` ऑब्जेक्ट को 100 में से अंक देता है और एक अक्षर वाला ग्रेड लौटाता है। जांच में ये हैं: मेटा शीर्षक की लंबाई (30–60 अक्षर), मेटा विवरण की लंबाई (120–160), फ़ोकस कीवर्ड का होना, कीवर्ड का शीर्षक, विवरण और कंटेंट में आना, कंटेंट की लंबाई, सोशल शेयर के लिए फ़ीचर्ड इमेज, Open Graph टैग, और अंदरूनी लिंक का होना।

## सेटिंग्स {#settings}

`ModuleSettings` से `aiowc_seo_` उपसर्ग के साथ पढ़ी जाती हैं; डिफ़ॉल्ट `SeoModule::defaults()` से आते हैं। इनमें से दो JSON में सहेजी जाती हैं।

| सेटिंग | डिफ़ॉल्ट | मतलब |
| --- | --- | --- |
| `enable_schema` | `true` | JSON-LD स्ट्रक्चर्ड डेटा देना |
| `enable_og` | `true` | Open Graph टैग देना |
| `enable_sitemap` | `true` | XML साइटमैप देना |
| `enable_redirects` | `true` | रीडायरेक्ट चलाना और 404 लॉग करना |
| `default_og_image` | खाली | ऑब्जेक्ट की अपनी तस्वीर न हो, तब इस्तेमाल होने वाली तस्वीर |
| `schema_organization` | JSON: साइट का नाम, होम URL और खाली लोगो | ग्राफ़ का `Organization` हिस्सा |
| `sitemap_post_types` | JSON: `["product","post","page"]` | साइटमैप में कौन-से प्रकार आएं |
| `auto_redirect_404` | `false` | लॉग हुआ 404 अपने-आप रीडायरेक्ट बने या नहीं |
| `replace_woo_schema` | `true` | WooCommerce का अपना प्रोडक्ट और ब्रेडक्रंब वाला स्ट्रक्चर्ड डेटा हटाना, ताकि सिर्फ़ इस मॉड्यूल का स्कीमा रहे |

## एडमिन स्क्रीन {#admin-screen}

एडमिन टैब `seo`। वह हर ऑब्जेक्ट का मेटा उसके स्कोर के साथ दिखाता है, रीडायरेक्ट संभालता है, प्रोडक्ट के स्कीमा की झलक देता है, साइटमैप दोबारा बनवाता है, और उसमें सेटिंग्स का फ़ॉर्म है।

## डेटाबेस स्कीमा {#database-schema}

इन्हें `Schema/DatabaseSchema.php` स्कीमा संस्करण `1.0.0` पर बनाता है।

| टेबल | इसमें क्या रहता है |
| --- | --- |
| `{prefix}aiowc_seo_meta` | हर ऑब्जेक्ट का मेटा शीर्षक, विवरण, फ़ोकस कीवर्ड और स्कोर |
| `{prefix}aiowc_seo_redirects` | मूल URL, नया URL और रीडायरेक्ट का प्रकार |

## REST एंडपॉइंट {#rest-endpoints}

नेमस्पेस `aiowc/v1`। सभी जवाब साझा ढांचे में आते हैं, और हर रूट के लिए मैनेज की अनुमति चाहिए।

### मेटा और स्कोर {#meta-and-score}

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट |
| --- | --- | --- | --- |
| GET | `/seo/meta` | मेटा की पंक्तियों की सूची, `object_type` से फ़िल्टर हो सकने वाली, पेजों में बंटी | — |
| GET | `/seo/meta/{object_type}/{object_id}` | एक ऑब्जेक्ट का मेटा पढ़ना | — |
| POST | `/seo/meta/{object_type}/{object_id}` | एक ऑब्जेक्ट का मेटा सहेजना | — |
| DELETE | `/seo/meta/{object_type}/{object_id}` | एक ऑब्जेक्ट का मेटा मिटाना | — |
| GET | `/seo/score/{object_type}/{object_id}` | एक ऑब्जेक्ट का स्कोर और हर जांच का विवरण | — |
| GET | `/seo/overview` | एडमिन के ओवरव्यू के कुल आंकड़े | — |

### रीडायरेक्ट {#redirects}

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट |
| --- | --- | --- | --- |
| GET | `/seo/redirects` | रीडायरेक्ट की सूची, पेजों में बंटी | — |
| POST | `/seo/redirects` | रीडायरेक्ट बनाना; `redirect_type` वैकल्पिक है | `source_url`, `target_url` |
| PUT / PATCH / POST | `/seo/redirects/{id}` | रीडायरेक्ट अपडेट करना | — |
| DELETE | `/seo/redirects/{id}` | रीडायरेक्ट मिटाना | — |

### स्कीमा, साइटमैप और सेटिंग्स {#schema-sitemap-and-settings}

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट |
| --- | --- | --- | --- |
| GET | `/seo/schema/preview/{product_id}` | वह JSON-LD जो किसी प्रोडक्ट के लिए निकलेगा | — |
| POST | `/seo/sitemap/regenerate` | साइटमैप अभी दोबारा बनाना | — |
| GET | `/seo/settings` | सेटिंग्स पढ़ना | — |
| PUT / PATCH / POST | `/seo/settings` | सेटिंग्स अपडेट करना | — |

## WordPress और WooCommerce से जुड़ाव {#wordpress-and-woocommerce-integration}

| हुक | प्राथमिकता | असर |
| --- | --- | --- |
| `wp_head` | 1 | मेटा टैग और Open Graph |
| `wp_head` | 5 | JSON-LD स्ट्रक्चर्ड डेटा |
| `pre_get_document_title` | 20 | पेज का शीर्षक बदलता है |
| `document_title_parts` | 20 | शीर्षक के हिस्से बदलता है |
| `woocommerce_structured_data_product` | — | खाली किया जाता है, ताकि WooCommerce भी प्रोडक्ट स्कीमा न दे |
| `woocommerce_structured_data_breadcrumblist` | — | ब्रेडक्रंब के लिए भी इसी तरह खाली किया जाता है |
| `template_redirect` | 1 | मेल खाने वाला रीडायरेक्ट चलाता है |
| `template_redirect` | 99 | 404 लॉग करता है |
| `post_updated` | 10 | परमालिंक का बदलाव पकड़ता है |
| `init` | — | साइटमैप के दोनों रीराइट नियम जोड़ता है |
| `query_vars` | — | `aiowc_sitemap` और `aiowc_sitemap_page` रजिस्टर करता है |
| `save_post` / `delete_post` / `edited_term` / `delete_term` | 20 | कैश किया साइटमैप साफ़ करता है |

कोई शॉर्टकोड या ब्लॉक रजिस्टर नहीं होता।

## बैकग्राउंड जॉब {#background-jobs}

दोनों Action Scheduler से `aiowc-seo` समूह में चलते हैं।

| हुक | शेड्यूल | काम |
| --- | --- | --- |
| `aiowc_seo_sitemap_regenerate` | रोज़ाना, आधी रात से | साइटमैप दोबारा बनाता है |
| `aiowc_seo_score_recalculate` | साप्ताहिक, रविवार आधी रात से | सभी ऑब्जेक्ट के स्कोर दोबारा निकालता है |

## प्लान की सीमाएं {#entitlement-limits}

`seo` फ़्री टियर का एंटाइटलमेंट है, इसलिए मॉड्यूल प्रीमियम लाइसेंस के बिना मिलता है। मेटा की पंक्तियों, रीडायरेक्ट या साइटमैप की एंट्री पर कोई सीमा नहीं है; बड़ा साइटमैप पेजों में बांट दिया जाता है।

## संबंधित दस्तावेज़ {#related-documentation}

- [मॉड्यूल आर्किटेक्चर](/reference/architecture)
