---
id: referral-program
title: "रेफ़रल प्रोग्राम"
description: "हर ग्राहक को रेफ़रल कोड दें, उससे आए साइनअप और ऑर्डर उसके नाम दर्ज करें, हर एक का इनाम लिखें, और सबको लीडरबोर्ड पर क्रम में रखें।"
keywords:
  - woocommerce referral program
  - referral codes
  - customer rewards
  - referral leaderboard
format: md
---
## मकसद {#goal}

हर ग्राहक को रेफ़रल कोड दें, साइनअप और ऑर्डर उसके नाम दर्ज करें जिसने उन्हें भेजा, और भेजने वाले का इनाम लिखें। यह उन दुकानों के लिए है जो चाहती हैं कि ग्राहक ही ग्राहक लाएं, लीडरबोर्ड और चाहें तो स्तरों के साथ।

दोस्तों को लाने वाले ग्राहकों को इनाम देने के बजाय, दुकान का प्रचार करने वाले पार्टनर को भुगतान करने के लिए [एफ़िलिएट](/modules/reference/affiliates-advanced) इस्तेमाल करें। वह हर पार्टनर का कमीशन बैलेंस और भुगतान के अनुरोध रखता है।

## टियर और एंटाइटलमेंट {#tier-and-entitlement}

| फ़ील्ड | मान |
| --- | --- |
| टियर | प्रीमियम |
| एंटाइटलमेंट कुंजी | `referral-program` |
| एडमिन टैब | `referrals` |
| मॉड्यूल कुंजी | `referral-program` |
| सेटिंग्स का उपसर्ग | `aiowc_ref_` |

हुक तभी रजिस्टर होते हैं जब `aiowc_module_enabled_referral-program` सही हो और लाइसेंस `referral-program` एंटाइटलमेंट की अनुमति दे।

## श्रेय कैसे तय होता है {#how-attribution-works}

1. विज़िटर `?ref=CODE` के साथ आता है। प्राथमिकता 5 वाले `init` पर क्लिक दर्ज होता है और कोड `cookie_duration` दिनों के लिए `aiowc_ref` कुकी में लिखा जाता है।
2. `user_register` पर कुकी के कोड के नाम साइनअप दर्ज होता है। `allow_self_referral` चालू न हो, तो खुद को रेफ़र करना मना है।
3. `woocommerce_checkout_order_processed` पर कोड से भेजने वाला पहचाना जाता है और ऑर्डर के लिए रेफ़रल की एक पंक्ति बनती है। उसी ऑर्डर और भेजने वाले का लंबित रेफ़रल पहले से हो, तो दूसरा नहीं बनता।
4. `woocommerce_order_status_completed` पर रेफ़रल इनाम के लायक हो जाता है।
5. रोज़ाना का इनाम वाला जॉब लायक रेफ़रल के इनाम जारी करता है, `min_order_total` और `require_approval` के हिसाब से।

## इनाम — भुगतान कैसे पहुंचता है {#rewards--how-a-payout-is-delivered}

`Service/RewardService.php` इनाम की एक पंक्ति लिखता है, उसे पहुंचाने की कोशिश करता है, और इनाम को `issued` और रेफ़रल को `paid` **सिर्फ़ तब बनाता है जब कोई सुनने वाला पक्का करे कि इनाम सच में पहुंच गया**। इनाम का हर प्रकार दूसरे कोड के लिए एक एक्शन चलाता है, फिर एक फ़िल्टर पढ़ता है जो बताता है कि पहुंचाना सफल रहा या नहीं:

| `reward_type` | चलने वाला एक्शन | पहुंचने का फ़िल्टर | जवाब कौन देता है |
| --- | --- | --- | --- |
| `store_credit` | `aiowc_award_store_credit` | `aiowc_referral_store_credit_delivered` | **वॉलेट** मॉड्यूल, चालू होने पर |
| `coupon` | `aiowc_create_coupon_for_user` | `aiowc_referral_coupon_delivered` | खुद रेफ़रल प्रोग्राम मॉड्यूल |
| `cash` | कोई एक्शन नहीं चलता | — | कोई नहीं — नीचे देखें |

`store_credit` इनाम ग्राहक के वॉलेट में जमा होता है, इसलिए उसके लिए वॉलेट मॉड्यूल चालू होना चाहिए। वॉलेट बंद हो, तो फ़िल्टर का जवाब कोई नहीं देता, पहुंचना पक्का नहीं होता, और इनाम चुकाया हुआ दर्ज होने के बजाय `pending` रहता है। साइट दोनों में से किसी भी फ़िल्टर के लिए अपना कोड लगा सकती है।

`cash` जानबूझकर नहीं है: अपने-आप भुगतान नहीं होता, इसलिए जब तक कोई व्यक्ति भुगतान दर्ज न करे, इनाम `pending` रहता है और रेफ़रल जहां था वहीं।

`redeemReward()` इनाम की पंक्ति को सिर्फ़ `issued` से `redeemed` में ले जाता है।

## सेटिंग्स {#settings}

`ModuleSettings` से `aiowc_ref_` उपसर्ग के साथ पढ़ी जाती हैं; डिफ़ॉल्ट `ReferralProgramModule::DEFAULTS` में हैं। दसों इस्तेमाल होती हैं।

| सेटिंग | डिफ़ॉल्ट | मतलब |
| --- | --- | --- |
| `enable_referrals` | `true` | मुख्य स्विच |
| `commission_type` | `percentage` | `commission_rate` को कैसे पढ़ा जाए |
| `commission_rate` | `10.0` | इनाम कितना हो, प्रतिशत या तय रकम |
| `reward_type` | `store_credit` | `store_credit`, `coupon` या `cash` में से एक |
| `min_order_total` | `0.0` | इनाम के लिए रेफ़रल के ऑर्डर की न्यूनतम रकम |
| `cookie_duration` | `30` | `aiowc_ref` कुकी कितने दिन रहे |
| `require_approval` | `false` | इनाम जारी होने से पहले रेफ़रल की मंज़ूरी ज़रूरी हो या नहीं |
| `allow_self_referral` | `false` | उपयोगकर्ता अपना ही कोड इस्तेमाल कर सकता है या नहीं |
| `enable_tiers` | `true` | स्तरों का सिस्टम लागू हो या नहीं |
| `show_leaderboard` | `true` | सार्वजनिक लीडरबोर्ड दिया जाए या नहीं |

## एडमिन स्क्रीन {#admin-screen}

एडमिन टैब `referrals`। वह रेफ़रल उनकी स्थिति के हिसाब से दिखाता है, प्रोग्राम के आंकड़े दिखाता है, और उसमें सेटिंग्स का फ़ॉर्म है।

## डेटाबेस स्कीमा {#database-schema}

इन्हें `Schema/ReferralsSchema.php` स्कीमा संस्करण `1.0.0` पर बनाता है।

| टेबल | इसमें क्या रहता है |
| --- | --- |
| `{prefix}aiowc_referral_codes` | शामिल होने वाले हर उपयोगकर्ता का एक कोड |
| `{prefix}aiowc_referrals` | नाम दर्ज साइनअप और ऑर्डर, स्थिति के साथ |
| `{prefix}aiowc_referral_rewards` | इनाम की पंक्तियां, जिनमें `reward_type` का डिफ़ॉल्ट `store_credit` है और स्थिति `issued` या `redeemed` |
| `{prefix}aiowc_referral_tiers` | स्तरों की परिभाषाएं; उपयोगकर्ता का मौजूदा स्तर `_aiowc_referral_tier_id` उपयोगकर्ता मेटा में रहता है |

## REST एंडपॉइंट {#rest-endpoints}

नेमस्पेस `aiowc/v1`। सभी जवाब साझा ढांचे में आते हैं।

### शामिल होने वाला {#participant}

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट | अनुमति |
| --- | --- | --- | --- | --- |
| GET | `/referrals/my-code` | साइन इन किए हुए उपयोगकर्ता का रेफ़रल कोड | — | साइन इन किया हुआ |
| GET | `/referrals/stats` | साइन इन किए हुए उपयोगकर्ता के अपने आंकड़े | — | साइन इन किया हुआ |
| GET | `/referrals/rewards` | साइन इन किए हुए उपयोगकर्ता के इनाम | — | साइन इन किया हुआ |
| POST | `/referrals/redeem` | एक इनाम रिडीम करना | `reward_id` | साइन इन किया हुआ |

### सार्वजनिक {#public}

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट | अनुमति |
| --- | --- | --- | --- | --- |
| GET | `/referrals/leaderboard` | सबसे ज़्यादा भेजने वाले, `limit` तक | — | रेट लिमिट के साथ सार्वजनिक पढ़ना |
| POST | `/referrals/track-click` | किसी कोड पर क्लिक दर्ज करना | `code` | सार्वजनिक लेखन की जांच |

### दुकान {#shop}

अनुमति: मैनेज।

| मेथड | पाथ | काम | ज़रूरी आर्गुमेंट |
| --- | --- | --- | --- |
| GET | `/referrals/admin/referrals` | रेफ़रल की सूची, `status` से फ़िल्टर हो सकने वाली, पेजों में बंटी | — |
| GET | `/referrals/admin/stats` | प्रोग्राम के आंकड़े | — |
| GET | `/referrals/settings` | सेटिंग्स पढ़ना | — |
| PUT / PATCH / POST | `/referrals/settings` | सेटिंग्स अपडेट करना | — |

## WooCommerce और WordPress से जुड़ाव {#woocommerce-and-wordpress-integration}

| हुक | प्राथमिकता | असर |
| --- | --- | --- |
| `init` | 5 | अनुरोध से `?ref=` पढ़ता है, क्लिक दर्ज करता है और `aiowc_ref` कुकी लगाता है |
| `user_register` | 10 | साइनअप को कुकी के कोड के नाम करता है |
| `woocommerce_checkout_order_processed` | 10 | ऑर्डर के लिए रेफ़रल की पंक्ति बनाता है |
| `woocommerce_order_status_completed` | 10 | रेफ़रल को इनाम के लायक बनाता है |

### शॉर्टकोड {#shortcode}

| शॉर्टकोड | काम |
| --- | --- |
| `[aiowc_referral_dashboard]` | शामिल होने वाले का अपना कोड, आंकड़े और इनाम |

कोई ब्लॉक रजिस्टर नहीं होता।

### चलने वाले एक्शन {#emitted-actions}

| एक्शन | कब चलता है |
| --- | --- |
| `aiowc_award_store_credit` | `store_credit` इनाम जारी हो — वॉलेट मॉड्यूल, चालू होने पर |
| `aiowc_create_coupon_for_user` | `coupon` इनाम जारी हो — खुद रेफ़रल प्रोग्राम मॉड्यूल |
| `aiowc_track_event`, `referral_reward_issued` के साथ | इनाम की पंक्ति लिखी जाए |
| `aiowc_track_event`, `referral_reward_redeemed` के साथ | इनाम रिडीम हो |

## बैकग्राउंड जॉब {#background-jobs}

तीनों WordPress के cron शेड्यूलर पर रोज़ाना चलते हैं।

| हुक | काम |
| --- | --- |
| `aiowc_referral_process_rewards` | लायक रेफ़रल के इनाम जारी करता है |
| `aiowc_referral_tier_updates` | हर शामिल होने वाले का स्तर दोबारा निकालता है और `_aiowc_referral_tier_id` लिखता है |
| `aiowc_referral_cleanup` | तय अवधि से पुराना रेफ़रल डेटा हटाता है |

## प्लान की सीमाएं {#entitlement-limits}

`referral-program` एंटाइटलमेंट पूरे मॉड्यूल को खोलता या बंद रखता है। `min_order_total` और `commission_rate` प्रोग्राम की सेटिंग्स हैं, लाइसेंस की सीमाएं नहीं, और कोड, रेफ़रल या इनाम की संख्या पर कोई सीमा नहीं है।

## संबंधित दस्तावेज़ {#related-documentation}

- [मॉड्यूल आर्किटेक्चर](/reference/architecture)
