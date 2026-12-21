---
id: faq
title: "Empora for WooCommerce: common questions"
sidebar_label: "FAQ"
description: Frequently asked questions about Empora for WooCommerce — licensing, WooCommerce/HPOS compatibility, free vs premium, data handling, and support.
keywords:
  - empora faq
  - woocommerce plugin faq
  - do i need a license
sidebar_position: 91
faq: true
last_update:
  date: 2026-12-12
---

import PlanTable from '@site/src/components/PlanTable';

# Frequently Asked Questions

## Does this plugin require WooCommerce? {#does-this-plugin-require-woocommerce}

Yes. WooCommerce 8.0 or higher must be installed and active.

## Do I need a paid licence to use the plugin? {#do-i-need-a-paid-license-to-use-the-plugin}

No. Eight core modules are free and work indefinitely without a licence. A paid licence is only required to enable premium modules.

## What licence plans are available? {#what-license-plans-are-available}

The [pricing page](https://empora.aoneahsan.com/pricing) shows the current plans, prices, modules and site limits.

<PlanTable />

## Is it compatible with HPOS (High-Performance Order Storage)? {#is-it-compatible-with-hpos-high-performance-order-storage}

Yes. Empora declares full compatibility with WooCommerce HPOS. You can confirm it under **WooCommerce → Status**.

## What data is sent to external services? {#what-data-is-sent-to-external-services}

By default, almost none. The free core makes no external calls. Premium licensing contacts the licence server only when an admin activates a licence under **Empora → Plan** and on scheduled re-validations. Per-module integrations (Square, Klaviyo, SMS, etc.) are off until you enable them. Your customer and order data stays on your site unless you actively enable an integration that sends it. Full disclosure: [Privacy & Data](/reference/privacy-and-data).

## Can I use one licence on multiple sites? {#can-i-use-one-license-on-multiple-sites}

Yes, up to your plan's site limit. Activation binds a licence to a site URL; deactivate a site to free a slot for another.

## Will enabling lots of modules slow my store down? {#will-enabling-lots-of-modules-slow-my-store-down}

Only enabled modules register their hooks and front-end behaviour — disabled modules add no runtime cost. Enable what you need and leave the rest off.

## What happens to my data if I disable a module or the plugin? {#what-happens-to-my-data-if-i-disable-a-module-or-the-plugin}

Disabling a module keeps its data so you can re-enable later. Deleting the plugin keeps your store data too, unless you turned on **Delete all Empora data on uninstall** under **Empora → Dashboard Cards**. Export anything you want to keep before using that switch.

## How do updates work? {#how-do-updates-work}

The free build will update through WordPress.org once it is listed there; it is not listed yet. The premium build uses a bundled updater that checks the licence/update server and updates in place once your licence is active.

## Where do I get support? {#where-do-i-get-support}

Every plan, free included, uses the same channel — see [Support & contact](/support) for what to include so your report can be answered in one reply.

## Is the free core really free forever? {#is-the-free-core-really-free-forever}

Yes. The free core remains fully functional indefinitely without a licence. A licence only unlocks premium modules.
