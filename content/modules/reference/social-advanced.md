---
id: social-advanced
title: "Social Media Integration (Advanced)"
description: "Share buttons with counts, shopper photos you approve before they show, and your product catalogue sent to Facebook, Instagram and Pinterest."
keywords:
  - woocommerce social sharing
  - user generated content
  - product catalogue feed
format: md
---
## Overview {#overview}

The Social module does three separate things: it draws share buttons on the product page and counts what gets shared, it accepts photo or video submissions from shoppers against a product and holds them for moderation, and it pushes the product catalogue to Facebook, Instagram and Pinterest. Sign-in buttons belong to the [Social Login](/modules/reference/social-login) module.

It is for stores that want product pages to carry share counts and shopper photos, and that already have Meta and Pinterest developer credentials. Nothing external happens without those credentials — the catalogue sync returns zero synced rather than failing.

This is a free-tier module: it is granted by the default entitlements, so it works without a licence.

## Availability {#availability}

| Item            | Value                                                        |
| --------------- | ------------------------------------------------------------ |
| Module key      | `social-advanced`                                            |
| Tier            | Free                                                         |
| Entitlement key | `social-advanced`                                            |
| Admin tab       | `social-advanced`, under **Marketing & Email**               |
| Enabled option  | `aiowc_module_enabled_social-advanced` (off until turned on) |
| REST namespace  | `aiowc/v1`                                                   |

Enabling the module creates the two tables below, seeds the defaults and schedules the catalogue job. Disabling it unschedules the job.

## Settings {#settings}

Stored in the bundled option row `aiowc_soc_settings`; legacy per-key options `aiowc_soc_<key>` are migrated on first read.

| Stored key              | Default | Meaning                                                                   |
| ----------------------- | ------- | ------------------------------------------------------------------------- |
| `enable_share_buttons`  | `true`  | Draw the share buttons and the share counts on the product page.          |
| `enable_user_content` | `true` | Accept photos and videos from shoppers. Off, the route answers 403. |
| `facebook_access_token` | `''`    | Graph API token used by the catalogue sync.                               |
| `facebook_catalog_id`   | `''`    | Target catalogue for the Facebook and Instagram sync.                     |
| `pinterest_feed_key`    | `''`    | Gate on writing the Pinterest feed file; empty means the feed is skipped. |

The share-button setting is read once, when hooks are registered: with it off, the buttons are never added on that request.

The **Settings** sub-tab edits these values over `GET` and `PATCH`/`POST`/`PUT` on `/social/settings`, administrator-only. 🔴 **The read redacts the credentials** — `facebook_access_token` and `pinterest_feed_key` are accepted on a write and never returned by a read.

## Admin screen {#admin-screen}

The **Social Media** tab has two sub-tabs.

**Content review** has two cards. **Submissions** is the moderation queue, read from `GET /social/content/queue`: a paged table of id, product, type, content, caption and submitted date, filtered by whether a submission is waiting for review, approved or rejected, with approve and reject on each row. Both decisions take effect immediately and there is no undo. Below it, a second card reads the _approved_ content on a product id, so an approval can be confirmed as a shopper would see it.

**Catalogue sync** pushes the catalogue to one platform or to all of them, and reports per-platform results. A platform missing from the response was not run, which the screen distinguishes from a platform that ran and synced nothing.

## Share tracking {#share-tracking}

Six platforms are recognised: `facebook`, `twitter`, `pinterest`, `linkedin`, `whatsapp`, `email`. Anything else is refused. Each share is counted per product and platform in a single row with a unique key on the pair, so counts accumulate rather than duplicating.

## Catalogue sync {#catalogue-sync}

| Platform  | What happens                                                                                                                                                     |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Facebook  | Posts products to `graph.facebook.com/v18.0/{catalog_id}/products`. Needs both the token and the catalogue id; without them it returns zero synced and no error. |
| Instagram | Delegates to the Facebook sync — it is the same catalogue, not a separate integration.                                                                           |
| Pinterest | Writes an XML feed file to the uploads directory. Needs `pinterest_feed_key` to be set.                                                                          |

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1` and answer with the `{ success, data, message }` envelope.

| Method | Path                           | Purpose                                                                                                       | Permission                                       | Required args               |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | --------------------------- |
| POST   | `/social/share`                | Record a share of a product on a platform, and return the new count.                                          | Open to guests, REST nonce, 30 requests a minute | `product_id`, `platform`    |
| GET    | `/social/content/{product_id}` | List the **approved** content on a product, capped at 50 rows.                                                | Open read, 120 requests a minute                 | `product_id`                |
| GET    | `/social/content/queue`        | The moderation queue: submissions by `status` (default `pending`), paged with `page` and `per_page` (max 50). | `manage_woocommerce`                             | –                           |
| POST   | `/social/content`              | Submit content against a product; it is stored with status `pending`.                                         | Signed-in user                                   | `product_id`, `content_url` |
| POST   | `/social/content/{id}/approve` | Approve one submission.                                                                                       | `manage_woocommerce`                             | `id`                        |
| POST   | `/social/content/{id}/reject`  | Reject one submission.                                                                                        | `manage_woocommerce`                             | `id`                        |
| POST   | `/social/sync-catalog`         | Run the catalogue sync for `facebook`, `instagram`, `pinterest` or `all`.                                     | `manage_woocommerce`                             | –                           |

## WooCommerce integration {#woocommerce-integration}

| Hook                                 | Priority | What the module does                                                  |
| ------------------------------------ | -------- | --------------------------------------------------------------------- |
| `woocommerce_single_product_summary` | 38       | Draws the six share buttons (only when `enable_share_buttons` is on). |
| `woocommerce_product_meta_end`       | 10       | Draws the share counts under the product meta.                        |

**Shortcodes**

| Shortcode                                            | Renders                                     |
| ---------------------------------------------------- | ------------------------------------------- |
| `[aiowc_social_share product_id="123"]`              | The share buttons for a named product.      |
| `[aiowc_social_gallery product_id="123" limit="12"]` | The approved shopper content for a product. |

## Database schema {#database-schema}

| Table                         | Holds                                                                     |
| ----------------------------- | ------------------------------------------------------------------------- |
| `{prefix}aiowc_social_shares` | One row per product and platform with its share count and last update.    |
| `{prefix}aiowc_user_content`  | Shopper submissions: product, user, type, URL, caption and status.        |

## Background jobs {#background-jobs}

| Hook                         | Interval | Work                                                                     |
| ---------------------------- | -------- | ------------------------------------------------------------------------ |
| `aiowc_social_sync_catalog`  | daily    | Runs the Facebook, Instagram and Pinterest syncs and records the counts. |

## Entitlement limits {#entitlement-limits}

`social-advanced` is granted on the free tier, so the entitlement imposes nothing. The practical limits are the module’s own: 50 approved items per product read, and 2,000 products in the Pinterest feed.

## Known gaps {#known-gaps}

- **The public product read is approved-only.** `listContent` hardcodes the status to `approved` and takes no status argument, which is correct for a shop page. Anything else — pending or rejected — is reachable only through the administrator queue route.
- Instagram is not a separate integration — it reuses the Facebook catalogue call.
