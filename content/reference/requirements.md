---
id: requirements
title: Requirements & Compatibility
description: "The versions Empora needs: WordPress 6.6, WooCommerce 8.0 and PHP 8.1 or newer, plus HPOS compatibility, multisite, browser support and hosting notes."
keywords:
  - empora requirements
  - woocommerce hpos compatible
  - php 8.1 woocommerce
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# Requirements & Compatibility

## Minimum versions {#minimum-versions}

| Component | Minimum | Notes |
|---|---|---|
| WordPress | {compatibility.wordpressMinimum} | Check the plugin header for the minimum version. |
| WooCommerce | {compatibility.woocommerceMinimum} | Must be installed and active. Tested up to {compatibility.woocommerceTestedUpTo}. |
| PHP | {compatibility.phpMinimum} | 8.2 or 8.3 recommended. |

Below any of these floors the plugin will not activate its modules. WordPress checks the WordPress and
PHP requirements itself before it will let the plugin activate; WooCommerce is checked by Empora on
load, and a missing or too-old WooCommerce leaves Empora dormant with an admin notice rather than
breaking the site.

## HPOS (High-Performance Order Storage) {#hpos-high-performance-order-storage}

Empora declares **full HPOS compatibility**. You can run WooCommerce's High-Performance Order Storage and Empora together; the plugin uses WooCommerce CRUD/data APIs rather than direct post-meta access where order data is involved. You can confirm this under **WooCommerce → Status** — Empora lists itself as HPOS-compatible.

## Hosting notes {#hosting-notes}

- **Outbound HTTPS** must be allowed so the plugin can reach the licence/update server for activation and validation.
- Standard WooCommerce hosting (PHP {compatibility.phpMinimum} or newer, MySQL or MariaDB) is sufficient. The core needs no special PHP extensions; some modules that generate images or barcodes work better where the common image extensions are present.
- For large catalogues, give PHP enough memory for bulk operations (Bulk Edit, Import/Export).

## Multisite {#multisite}

Empora runs on a standard single site. On WordPress Multisite, activate per-site as you would any WooCommerce plugin; licence site-counting is keyed to site URL.

## Browser support (admin) {#browser-support-admin}

The admin panel is a modern React application and targets current evergreen browsers (latest Chrome, Firefox, Safari, Edge).

## Related {#related}

- [Installation](/getting-started/installation)
- [Architecture](/reference/architecture)
