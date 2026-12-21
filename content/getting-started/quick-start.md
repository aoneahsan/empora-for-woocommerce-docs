---
id: quick-start
title: "Quick start: Empora in five minutes"
sidebar_label: "Quick Start"
description: "Get Empora for WooCommerce running in about five minutes: install the plugin, switch on your first modules, and set them up from the one Empora admin screen."
keywords:
  - empora quick start
  - woocommerce toolkit setup
  - enable woocommerce modules
sidebar_position: 2
---

import compatibility from '@site/src/data/compatibility.json';

# Quick Start

This walks you from a fresh install to a configured store feature in about five minutes.

## 1. Confirm prerequisites {#1-confirm-prerequisites}

WooCommerce {compatibility.woocommerceMinimum} or newer is installed and active, and you are on WordPress {compatibility.wordpressMinimum} or newer with PHP {compatibility.phpMinimum} or newer. See [Installation](/getting-started/installation) if not.

## 2. Open the Empora dashboard {#2-open-the-empora-dashboard}

In the WordPress admin sidebar, click **Empora**. **Home** shows:

- Your licence state (Free, or the active plan name and entitlements).
- Which modules are enabled.
- The configuration checks in **Dashboard Cards** flag anything still needing setup (they show a `todo` marker until a required step is done).

## 3. Enable a free module {#3-enable-a-free-module}

1. Go to **Empora → Modules**.
2. Find **Product Filters** in the grid (it is part of the free core).
3. Toggle it **on**. The module registers its front-end behaviour immediately.

## 4. Configure it {#4-configure-it}

1. Open **Empora → Settings**.
2. Select the **Product Filters** tab.
3. Choose the filter types you want (price, attribute, category, rating, etc.) and save.

All module settings live behind tabs on this one Settings page. The plugin keeps those settings together, rather than scattering them across module screens.

## 5. Verify on the storefront {#5-verify-on-the-storefront}

Open a shop or category page on your site. The filters you enabled now render and filter products over AJAX without a full page reload.

## 6. (Optional) Unlock premium modules {#6-optional-unlock-premium-modules}

If you have a licence, [activate it](/getting-started/activating-your-license), then return to **Empora → Modules** to enable premium modules such as Advanced Shipping, Gift Cards, or Subscriptions.

## What to read next {#what-to-read-next}

- [All modules](/modules/overview) — the full catalogue.
- [Configuring modules](/modules/configuring-modules) — how enable/disable and per-module settings work.
- [Product Filters guide](/guides/product-filters) — a deeper walkthrough.
- [Ask the team for help](/support) — where to write and what to put in the message.
