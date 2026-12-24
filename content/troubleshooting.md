---
id: troubleshooting
title: "Troubleshooting Empora for WooCommerce"
sidebar_label: "Troubleshooting"
description: "Fixes for the usual Empora problems: no Empora menu, a greyed-out premium module, a licence that will not activate, features that do not render, and caching."
keywords:
  - empora troubleshooting
  - woocommerce plugin not working
  - license not activating
sidebar_position: 90
---

import compatibility from '@site/src/data/compatibility.json';

# Troubleshooting

## The Empora menu doesn't appear {#the-empora-menu-doesnt-appear}

- Confirm **WooCommerce is installed and active**. Empora stays dormant without it.
- Confirm PHP is **{compatibility.phpMinimum} or newer** and WordPress is **{compatibility.wordpressMinimum} or newer** (see [Requirements](/reference/requirements)).
- Check for a fatal error from a conflicting plugin in your server error log.

## A premium module is greyed out / missing {#a-premium-module-is-greyed-out--missing}

- It is not part of your plan. Open **Empora → Plan** and read the entitlement list — only listed modules are unlocked.
- If you just upgraded, wait for the next licence validation or reload **Empora → Plan** to refresh entitlements.

## Licence won't activate {#license-wont-activate}

| Message | Cause | Fix |
|---|---|---|
| Invalid licence key | Typo or wrong account | Re-copy from [your dashboard](https://empora.aoneahsan.com/dashboard/license). |
| Licence limit reached | All site slots used | Deactivate an unused site or upgrade the plan. |
| Request failed / timeout | Server can't reach the licence API | Allow outbound HTTPS to `empora-api.aoneahsan.com`. |

See [Activating your licence](/getting-started/activating-your-license).

## A `todo` keeps showing on the Dashboard {#a-todo-keeps-showing-on-the-dashboard}

The Dashboard config checker flags required setup. Open the flagged item — it links to the screen where you complete it (onboarding step, a security constant, an integration key). Once satisfied, the item flips to `ok`.

## Storefront feature doesn't render {#storefront-feature-doesnt-render}

- Confirm the module is **enabled** (Modules grid) and **configured** (Settings tab).
- Your theme may override WooCommerce templates — check the theme's WooCommerce template overrides.
- A **full-page cache** can serve stale markup. Exclude AJAX endpoints (e.g. the product-filter request) from caching.

## Changes don't take effect {#changes-dont-take-effect}

- Clear any object cache / page cache after changing settings.
- Hard-refresh the admin (the React admin may hold a cached view) and reload **Settings**.

## Integration (Square, Klaviyo, SMS, …) not syncing {#integration-square-klaviyo-sms--not-syncing}

- Re-check the credentials on that module's Settings tab.
- Confirm outbound HTTPS to that provider's endpoint is allowed (see [Privacy & Data](/reference/privacy-and-data) for the endpoints).
- Look at the module's diagnostics/logs view if it has one.

## Still stuck? {#still-stuck}

- Support for every plan, free included: [Support & contact](/support).
- Premium support + contact: [empora.aoneahsan.com/support](https://empora.aoneahsan.com/support).
