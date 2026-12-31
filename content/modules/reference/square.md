---
id: square
title: "Square Sync: stock kept in step with Square"
sidebar_label: "Square Sync"
description: "Connect a Square location over OAuth and keep WooCommerce stock and Square inventory in step both ways, with a signed webhook and automatic token refresh."
keywords:
  - square woocommerce
  - square inventory sync
  - pos integration
  - square oauth
format: md
---
## Overview {#overview}

Square Sync connects your store to a Square account over **OAuth** and keeps the stock of linked products in step. A shop that sells in person through Square and online through WooCommerce has one stock level in two systems, and this module matches them.

You choose the direction: from Square to WooCommerce, from WooCommerce to Square, or both ways. Products with the same SKU are linked by themselves. A pair whose SKUs differ can be linked by hand.

A **webhook** lets Square report a stock change as it happens instead of waiting for the next sync, and a daily job renews the connection before it expires.

It is for retailers who sell in person and online.

## Availability {#availability}

| Item            | Value                                                     |
| --------------- | ----------------------------------------------------------- |
| Module key      | `square`                                                   |
| Tier            | Premium                                                    |
| Entitlement key | `square`                                                   |
| Admin tab       | `square`                                                   |
| Enabled option  | `aiowc_module_enabled_square` (off until turned on)        |
| REST namespace  | `aiowc/v1`                                                 |

`registerHooks()` registers only the REST routes and the jobs. **This module hooks nothing in WooCommerce**: it does not add a payment gateway to checkout or change the storefront. Despite the name, what it implements is the **sync** half.

## Settings {#settings}

The **Sync Settings** tab opens once Square is connected.

| On the screen                | Default                                | What it does                                                                                     |
| ---------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Direction**                | **Square to WooCommerce (One-way)**    | Also **WooCommerce to Square (One-way)** and **Bidirectional (Two-way sync)**.                   |
| **Sync Inventory**           | On                                     | Matches the stock of linked products.                                                            |
| **Sync Prices**              | Off                                    | Copies the price in Square to the linked product.                                                |
| **Missing Product Behavior** | **Skip (ignore missing products)**     | What happens to an item your shop does not have. Also **Create as Draft** and **Create as Published**. |
| **Enable Auto Sync**         | Off                                    | Runs a sync at a regular interval.                                                               |
| **Sync Interval (hours)**    | 1                                      | How often that is, from 1 to 24 hours.                                                           |

Prices go one way only, from Square to WooCommerce, and only when both use the same currency. With **WooCommerce to Square (One-way)**, no price is copied and no product is created.

## Connecting {#connecting}

1. Create an application in the Square Developer Dashboard. Under OAuth, set the address shown on the **Connection** tab as its production redirect URL.
2. On the **Connection** tab, enter the production **Application ID** and **Application secret**, choose **Connect to Square** and approve the access on Square's page. The secret is kept encrypted. To keep both out of the database, set the constants `AIOWC_SQUARE_CLIENT_ID` and `AIOWC_SQUARE_CLIENT_SECRET` in `wp-config.php` instead; the fields then disappear.
3. Under **Square Location**, select a location and choose **Save Location**. A Square account can have several, and stock is counted for each one, so this decides which shop's stock yours follows. Nothing syncs before a location is saved.

**Disconnect** ends the connection. Syncing stops until you connect again.

The connection is renewed by a job that runs once a day.

## Linked products {#linked-products}

Stock and prices follow each other only for linked products. The list **Linked products** on the **Connection** tab shows each pair: your product, its name in Square, and when the two were last matched.

**By SKU.** At each sync, a Square item and a product with the same SKU are linked. When a Square item has several sizes, each size is linked to the product or variation that has its SKU.

**By hand.** Use this for a pair whose SKUs differ.

1. Choose **Link a product**.
2. Under **Your product**, search by name or SKU. Products that are already linked are not offered.
3. Under **In Square**, search by name or SKU. Each size of an item is a choice of its own. A line under the field says what the next sync copies with your settings.
4. Choose **Link**.

Each search shows up to 20 results. Type more of the name when yours is not among them.

**Unlink** separates a pair. Both products stay, and their price and stock no longer follow each other. A later sync does not link them again, even when their SKUs match. You can link them again by hand.

## Syncing {#syncing}

A sync runs when you choose **Sync Now**, and at the interval you set once **Enable Auto Sync** is on. It first looks for new pairs and copies prices, then matches the stock. Each step follows its setting.

- **One way:** the stock of the side you chose replaces the stock of the other.
- **Both ways:** the first time a pair is matched, the stock in Square counts. After that, the changes on both sides since the last sync are added together, so a sale in each place takes two.
- A product that does not manage stock in WooCommerce starts to when Square has a count for it.
- An item your shop does not have is skipped, or created with its name, description, price and SKU. An item with several sizes is not created: make it in WooCommerce with the same SKUs, and it is linked at the next sync.

Each run is listed under **Sync Logs** with its type, **direction**, status, the number of items processed and failed, its times and any error. A second sync does not start while one is running.

## The webhook {#the-webhook}

With the webhook set up, Square reports a stock change as it happens, and your shop does not wait for the next sync.

1. Open the **Diagnostics** tab and copy the **Webhook URL** into your application in the Square Developer Dashboard. Subscribe to `inventory.count.updated`.
2. Copy the signature key Square shows you into **Webhook Signature Key** and choose **Save**.

`POST /square/webhook` is public and rate-limited. Each notice is checked against an **HMAC-SHA256 signature** in the `x-square-hmacsha256-signature` header. **When no signature key is saved, every notice is refused** and a warning is logged.

A stock notice changes your shop only for a linked product at the location you chose, with **Sync Inventory** on and a direction that lets Square change your stock. Notices about the catalogue, payments and refunds are answered and change nothing.

## Admin screen {#admin-screen}

The **Square** screen has five tabs.

| Tab               | What it holds                                                                    |
| ----------------- | -------------------------------------------------------------------------------- |
| **Overview**      | The connection, the location, the last sync and **Sync Now**.                    |
| **Connection**    | Connect and disconnect, the location, and the linked products.                   |
| **Sync Settings** | Direction, stock, prices, missing products and the automatic sync.               |
| **Sync Logs**     | Past runs.                                                                       |
| **Diagnostics**   | The state of the connection, the webhook and the tables, with **Repair**.        |

**Sync Settings** and **Sync Logs** open once Square is connected.

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1` and answer with the `{ success, data, message }` envelope. All require an administrator except the OAuth callback and the webhook.

| Method     | Path                            | Purpose                                          |
| ---------- | ------------------------------- | -------------------------------------------------- |
| POST       | `/square/connect`               | Begin the OAuth flow.                             |
| GET        | `/square/oauth/callback`        | Receive Square's redirect. Public, rate-limited.  |
| POST       | `/square/disconnect`            | End the connection.                               |
| GET        | `/square/connection`            | Whether the store is connected.                   |
| GET        | `/square/locations`             | The locations in the Square account.              |
| POST       | `/square/locations/select`      | Choose the location to sync against.              |
| GET        | `/square/catalog`               | What Square sells and is not linked yet, one row for each size. Search with `q`. |
| GET        | `/square/products`              | Products of your shop that are not linked yet. Search with `q`. |
| GET / POST | `/square/mappings`              | List linked products, and link two. Answers 409 when either is linked already. |
| DELETE     | `/square/mappings/{id}`         | Unlink a pair.                                    |
| GET / POST | `/square/sync/settings`         | Read and write the sync settings.                 |
| POST       | `/square/sync/now`              | Run a sync immediately.                           |
| GET        | `/square/sync/status`           | Whether a sync is running.                        |
| GET        | `/square/sync/logs`             | Past runs.                                        |
| GET        | `/square/sync/logs/{id}`        | One run in detail.                                |
| POST       | `/square/webhook`               | Receive a Square notification. Public, rate-limited. |
| GET / POST | `/square/webhook/settings`      | Read and write the webhook settings.              |
| GET        | `/square/diagnostics`           | Detected problems.                                |
| POST       | `/square/diagnostics/repair`    | Repair them.                                      |

## WooCommerce integration {#woocommerce-integration}

None. The module adds nothing to the request of a shopper. It reads and writes products when a sync runs or Square sends a notice.

## Database schema {#database-schema}

| Table                                       | Holds                                                                                 |
| ------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `{prefix}aiowc_square_product_mappings`     | One row for each pair: the product, the Square item and variation, its name in Square, the last matched stock, the last sync, and when it was unlinked. |
| `{prefix}aiowc_square_sync_logs`            | Each run: type, direction, status, items processed and failed, timings, error and details. |

OAuth tokens are not kept in these tables.

## Background jobs {#background-jobs}

| Hook                            | Interval        | Work                                                 |
| ------------------------------- | --------------- | ------------------------------------------------------ |
| `aiowc_square_inventory_sync`   | configurable    | Runs a full sync. Scheduled only while **Enable Auto Sync** is on. |
| `aiowc_square_token_refresh`    | daily           | Renews the OAuth tokens before they expire.           |
| `aiowc_square_sync_cleanup`     | daily           | Prunes old sync logs.                                 |

The connection expires when the token refresh job does not run. Check it on a site where scheduled tasks are unreliable.

## Action hooks for integrators {#action-hooks-for-integrators}

| Hook                                        | Fired when                                    |
| ------------------------------------------- | ----------------------------------------------- |
| `aiowc_square_mapping_created` / `_updated` / `_deleted` | A pair is linked, changed or unlinked. |
| `aiowc_square_sync_log_created` / `_updated` / `_deleted` | A sync run changes state.        |
| `aiowc_track_event`                         | The module is enabled or disabled.             |

## Entitlement limits {#entitlement-limits}

`square` is an on/off grant with no cap on mappings or sync runs. Square's own API rate limits apply on their side.

## Health check {#health-check}

The module reports a warning when its tables are missing, WooCommerce is inactive, or no Square account is connected. A disabled module reports that it is disabled.

The **Diagnostics** tab also checks the access token, the webhook signature key and the last sync. **Repair** creates missing tables and renews the access token.

## Known gaps {#known-gaps}

- **This module syncs stock, and prices from Square. It does not take payments**, so it registers no WooCommerce payment gateway.
- **You need a Square account and your own Square application.** The module does nothing until both are set up.
- It works with Square's live service only. There is no switch for the Square sandbox.
- One location is synced at a time. A chain with several Square locations follows one of them, not the total.
- Square items are not created from WooCommerce products. Make the item in Square, then link it.
- When scheduled tasks do not run on your site, the connection expires and syncing stops. The run is reported as failed.
