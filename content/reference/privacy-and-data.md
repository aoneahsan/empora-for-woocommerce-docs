---
id: privacy-and-data
title: Privacy & Data Handling
description: "What the Empora plugin sends, to which addresses and when: licence checks, uploads, the integrations you switch on, and the store data that stays on your site."
keywords:
  - empora privacy
  - woocommerce gdpr
  - plugin data handling
  - third party endpoints
sidebar_position: 5
---

# Privacy & Data Handling

This page mirrors the plugin's own Privacy Policy disclosure (the canonical version ships inside the plugin `readme.txt` and at [empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy)). The principle: **your store data stays on your site** unless you actively enable an integration that sends it somewhere.

The policies were read against the code on 6 November 2026 and corrected. The release note lists
[what the plugin sends and what it never did](/changelog/update-screen-and-corrected-policies-2026-11-06).

## What never leaves your site {#what-never-leaves-your-site}

Customer personal data, order details, your product catalogue, and store settings live on your own WordPress installation and are **never** transmitted to the author's servers. The only customer/order data that leaves your site is what you actively push through a third-party integration you turn on (for example, syncing an order to Klaviyo).

## 1. Licence activation & validation (premium only) {#1-license-activation--validation-premium-only}

- **Endpoint:** `https://empora-api.aoneahsan.com`
- **When:** only when an admin activates a licence under **Empora → Plan** and on scheduled re-validations.
- **Data sent:** licence key, site URL, site name, WordPress version, WooCommerce version, PHP version, plugin version.
- **Why:** to verify the licence and determine which premium modules this site may enable.
- **Opt-out:** don't enter a licence key. With no key, the plugin makes no calls here and the free core works fully.

## 2. File / media uploads (premium features only) {#2-file--media-uploads-premium-features-only}

- **Endpoint:** `https://fileshub.zaions.com`
- **What:** FilesHub — a **sister product operated by Zaions**, the same organisation that
  publishes Empora, not a third-party vendor. It holds media a premium module generates or that
  an admin uploads.
- **When:** only when an admin uses a feature that uploads media — PDF invoices, gift-card images, or
  import/export attachments. Nothing is uploaded in the free core, and nothing is uploaded in the
  background.
- **Data sent:** the file you choose to upload, plus an authentication token identifying the site. No
  customer records and no order data are sent by this path.
- **Opt-out:** do not enable the premium modules that upload files. They are off by default.

### The website's white-label and verify pages {#the-websites-white-label-and-verify-pages}

This is the website, not the plugin. The [white-label pages](https://empora.aoneahsan.com/white-label) and the
[verify page](https://empora.aoneahsan.com/verify-license) fetch prices, quotes and licence checks from our licence
service in your browser, so your IP address and those requests reach that service; starting a checkout opens our
payment page with the transfer details, and you pay by Wise bank transfer. The website's [Privacy Policy](https://empora.aoneahsan.com/privacy) (section 2.6) lists what
a white-label buyer's order keeps.

## 3. Per-module third-party integrations (off by default) {#3-per-module-third-party-integrations-off-by-default}

These are off until you enable the module and configure credentials. What is sent depends on the module:

| Integration           | Endpoint                                  | Data                                                      |
| --------------------- | ----------------------------------------- | --------------------------------------------------------- |
| Square                | `connect.squareup.com`                    | Product and inventory sync.                               |
| Klaviyo               | `a.klaviyo.com`                           | Customer + order events.                                  |
| Google Listings & Ads | Google                                    | Product feed sync.                                        |
| Multi-Currency rates  | exchangerate-api.com / openexchangerates.org | Currency code list only — no store data.                  |
| Social Login          | OAuth providers                           | Standard OAuth handshake when a customer chooses it.      |
| SMS                   | Twilio (etc.)                             | Message body + recipient phone, only when SMS is enabled. |

## 4. Telemetry & analytics {#4-telemetry--analytics}

This release includes **no** built-in usage analytics. If telemetry is added later, it will be opt-in by default and disclosed here and in the plugin.

## 5. Apps you connect to your Empora account (off until you add one) {#5-apps-you-connect-to-your-empora-account-off-until-you-add-one}

This is your Empora account, not the plugin. An [access key](../developers/access-keys.md), a
[connected assistant](../developers/assistants.md) such as Claude or ChatGPT, or a
[webhook address](../developers/webhooks.md) receives only the parts of your account you tick: your licences, the
sites they are activated on, your plan, and your store connections with the totals your Overview shows. Licence
keys, the WooCommerce keys behind a store connection, card details and anything about your shoppers are never
sent, whatever you tick. Each one sends the data to whoever runs it: the assistant's maker, or your own server.
None exists until you add it, and removing it stops it at once.

## GDPR / compliance notes {#gdpr--compliance-notes}

- Because store/customer data stays on your site, you remain the data controller for it.
- Where you enable an integration, that provider acts as a processor (or its own controller) for the data you send it — review each provider's terms.
- Document any enabled integrations in your own store privacy policy so your customers' disclosures match reality.

## Canonical sources {#canonical-sources}

- Plugin Privacy Policy: bundled in `readme.txt` and at [empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy).
- Author privacy policy: [zaions.com/privacy](https://zaions.com/privacy).

## Related {#related}

- [Licence API](/reference/license-api)
- [FAQ](/faq)
