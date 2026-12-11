---
id: configuring-modules
title: Configuring Modules
description: How the Empora for WooCommerce Modules grid and unified Settings page work — enabling, disabling, and configuring each module behind tabs backed by a single settings store.
keywords:
  - configure woocommerce modules
  - empora settings
  - enable disable woocommerce features
sidebar_position: 4
---

# Configuring Modules

Empora keeps configuration in two places: the **Modules** grid (turn features on/off) and the **Settings** page (configure the ones you turned on).

## The Modules grid {#the-modules-grid}

**Empora → Modules** shows every available module grouped by category, with a one-click enable/disable toggle per module.

- **Free-core modules** are always toggleable.
- **Premium modules** appear once your license unlocks them; if a module is greyed out, your plan does not include it (see [Activating your license](/getting-started/activating-your-license)).

Enabling a module registers its hooks, REST routes, and any front-end behaviour immediately. Disabling it unregisters them without deleting your data.

## The unified Settings page {#the-unified-settings-page}

**Empora → Settings** collects every enabled module's settings behind tabs. The plugin keeps module settings together so they are easier to find and move between stores.

To configure a module:

1. Enable it on the **Modules** grid.
2. Open **Settings** and select its tab.
3. Adjust options and **Save**.

## Dashboard Cards and pending configuration {#dashboard-cards-and-pending-configuration}

The configuration checks appear in **Empora → Dashboard Cards** and on the WordPress Dashboard. Each item has a status of `ok` or `todo`:

- A `todo` item means a required configuration step (onboarding, a security constant, an API key, etc.) is not yet satisfied.
- The card links straight to the place you fix it.

Clear the `todo` items before using the affected modules on your store.

## Order of operations for a new store {#order-of-operations-for-a-new-store}

1. Install + activate (WooCommerce first).
2. Activate your license (if you have one).
3. Enable the modules you need on the **Modules** grid — start small.
4. Configure each on **Settings**.
5. Clear any `todo` items in **Dashboard Cards**.
6. Verify behaviour on the storefront.

## Data and uninstalling {#data-and-uninstalling}

Disabling a module preserves its data; you can re-enable later and pick up where you left off. Deleting the plugin also keeps that data unless **Delete all Empora data on uninstall** is on in **Empora → Dashboard Cards**. Export anything you want to keep before using that switch.

## Next {#next}

- [Guides](/guides/product-filters)
- [Troubleshooting](/troubleshooting)
