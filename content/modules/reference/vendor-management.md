---
id: vendor-management
title: "Vendor Management"
description: "Turn one store into a marketplace: vendors own products, orders split into per-vendor lines, a page where vendors add products, and payouts you record."
keywords:
  - woocommerce marketplace
  - multi vendor
  - vendor commission
  - vendor payouts
format: md
---
## Overview {#overview}

The Vendor module turns a single store into a marketplace. Vendors own products, an order is split into per-vendor lines when it is placed, commission is calculated when the order completes, and the balance owed is settled through payouts an administrator opens and marks complete.

Each vendor gets a public store page at `/vendor/{slug}/`, a **Vendor dashboard** page in My Account where they add products and follow their sales, and a "Sold by" line on their products. People apply through a form in your shop, and you approve them.

It is for stores selling other people's stock. Money movement is recorded, not executed: the module opens a payout, records a transaction reference and marks it complete or failed — no payment provider ships with it.

## Availability {#availability}

| Item            | Value                                                          |
| --------------- | -------------------------------------------------------------- |
| Module key      | `vendor_management`                                            |
| Tier            | Premium                                                        |
| Entitlement key | `vendor_management`                                            |
| Admin tab       | `vendors`, under **Operations**                                |
| Enabled option  | `aiowc_module_enabled_vendor_management` (off until turned on) |
| REST namespace  | `aiowc/v1`                                                     |

Enabling the module creates the five tables below, seeds the defaults, adds the `aiowc_vendor` role, schedules both jobs and flags the rewrite rules to be flushed on the next `init`. Disabling it unschedules the jobs.

## The vendor role {#the-vendor-role}

`onEnable()` adds an `aiowc_vendor` WordPress role with `read`, `edit_products`, `delete_products` and `upload_files`, and explicitly **without** `publish_products`, `edit_posts`, `delete_posts` or `view_woocommerce_reports`. A vendor can therefore write and edit products but not publish them, which is what makes approval meaningful.

Only an active vendor has the role. Waiting, suspending and rejecting take it away. In the WordPress admin area, a vendor sees only their own products and pictures. A product they write belongs to them at once and waits for your check, unless `auto_approve_products` is on. Somebody who also runs the shop keeps the full view.

## Take on a vendor {#take-on-a-vendor}

1. Put `[empora_vendor_register]` on a page and publish it. People need an account in your shop to apply. The form asks for a store name and a few words about the store.
2. You get an email for each application. Open **Vendors**, choose **View application**, then approve or remove it.
3. The vendor gets an email that their shop is open, with the share you keep and a button to add a product.
4. Check the products they send in. WordPress lists them as **Pending**. Publish one to put it on sale.

You can also skip the form: **Add vendor** makes one from an email address and a shop name. To give a vendor something you already sell, use **Give a product**.

## What a vendor sees {#what-a-vendor-sees}

The page is **Vendor dashboard** in My Account. `[empora_vendor_dashboard]` shows it on any other page.

- **Add a product** opens the product form of WordPress. **All my products** opens their own list, once they have written one.
- **Your shop so far** shows total sales, pending earnings, what was paid out and how many products they have.
- **Your products** lists the ten newest with price, stock and state: On sale, Sold out, Waiting for the shop, Planned, Hidden or Draft. A product you gave them is listed too, and stays yours to edit.
- **Recent orders** and **Payouts** appear once there is something in them.

Somebody who waits or was turned down sees one line about it and no buttons. A suspended vendor is told that the shop is paused and keeps the figures, without the buttons.

Suspending a vendor closes their store page and hides the "Sold by" line. It does not take their products off sale. Set those to draft yourself, if nobody should buy them.

## Emails {#emails}

| When                                      | Who gets it                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------------- |
| Somebody applies and waits for approval   | The "From" address of your WooCommerce emails                                   |
| A vendor may sell for the first time      | The vendor. Coming back after a pause sends nothing                             |
| You mark a payout as paid                 | The vendor, with the amount and your transaction reference                      |

A rejection, a pause and a failed payout send no email.

## Settings {#settings}

Stored in the bundled option row `aiowc_vm_settings`; legacy per-key options are migrated on first read.

| Label                                  | Stored key                  | Default      | Meaning                                                                                                    |
| -------------------------------------- | --------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------- |
| Accept applications                    | `enable_registration`       | `true`       | Whether the form takes applications.                                                                       |
| Approve each vendor yourself           | `registration_approval`     | `true`       | A new vendor lands as `pending` and must be approved.                                                      |
| Publish their products without a check | `auto_approve_products`     | `false`      | Whether vendors may publish the products they write. A product you give them counts at once either way.    |
| You keep                               | `commission_type`           | `percentage` | `percentage` of the sale, or `fixed`: an amount for each product in an order.                              |
| How much                               | `default_commission_rate`   | `10`         | Used when a vendor or product has no rate of its own. A percentage is 100 at most.                         |
| Smallest payout                        | `minimum_payout_amount`     | `50`         | A vendor below this balance is skipped by the payout cycle.                                                |
| Payouts are due                        | `payout_schedule`           | `monthly`    | `weekly`, `biweekly` or `monthly`: when the payout job considers itself due.                               |
| Give each vendor a page                | `vendor_store_page_enabled` | `true`       | Serve the `/vendor/{slug}/` store archive.                                                                 |
| Name the vendor on the product page    | `show_vendor_on_product`    | `true`       | Draw the "Sold by" line on the product page.                                                               |
| Let customers rate vendors             | `enable_vendor_ratings`     | `true`       | Counts approved product reviews into the vendor’s rating.                                                  |
| –                                      | `vendor_dashboard_page`     | `0`          | Page id holding the dashboard shortcode. The My Account link then opens that page. REST API only.          |

`show_vendor_on_product` and `vendor_store_page_enabled` are read once, when hooks are registered: turning either off means the matching hooks are never attached.

## Admin screen {#admin-screen}

The screen is called **Vendors** and has two tabs.

The **Vendors** tab lists every vendor with their status, what you keep and their sales. Search it by name or filter it by status: Waiting, Active, Suspended or Rejected.

| Action              | When                        | What it does                                                                                                                      |
| ------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| View application    | Waiting                     | Shows what the applicant wrote, with approve and remove under it.                                                                 |
| Open                | Not waiting                 | Shows sales, what you owe, the rating, and the newest products, orders and payouts, up to 50 of each.                             |
| Give a product      | Active                      | Gives them a product from your catalogue, on their own terms or special ones. A product can belong to one vendor only.            |
| Take a product back | Active                      | It stays in your shop, and its sales are yours again.                                                                             |
| Open a payout       | Something is owed           | Opens a payout for the whole balance.                                                                                             |
| Approve, Suspend    | Depends on the status       | Lets them sell, or takes their access away.                                                                                       |

**Pending payouts**, below it, lists what waits to be sent. You send the money yourself, then choose **Mark paid** with a transaction reference, or **Failed** with a note. After a failed payout, the balance returns to the vendor. A vendor with a payout waiting cannot be deleted.

The **Settings** tab holds the values above.

## Order flow {#order-flow}

1. **Checkout**: the order is split into one line per item that belongs to a vendor, in the classic and in the block checkout. Each line keeps the rate of that moment, so a rate you change later is for new orders only.
2. **`woocommerce_order_status_completed`**: the vendor is credited at that rate. The split runs again first, for orders made without a checkout.
3. **`woocommerce_order_refunded`** and **`woocommerce_refund_deleted`**: the line follows what the customer got back for that item. A refund that names no item changes nothing, and neither does one for a line that is already paid out.
4. **`woocommerce_order_status_cancelled`**, **`_refunded`** and **`_failed`**: the credit is reversed at once, unless it was paid out.
5. **Reconciliation**: the hourly job looks at up to 100 waiting lines that the hooks missed, and credits or voids each one.

## Payouts {#payouts}

`createPayout()` opens a payout for a vendor's unpaid balance. `runPayoutCycle()` walks the vendors whose balance is at or above `minimum_payout_amount`, skipping any vendor that already has a pending payout, and opens one each. A payout is then completed with a transaction reference, or failed with a note; both record the acting administrator and the time.

The payout job runs daily and opens payouts when the last due day of `payout_schedule` has come, in the time zone of your shop. A day on which no scheduled task ran is made up for on the next one.

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1`. Creating, changing and deleting a vendor answers **bare** rather than in the envelope; the rest use `{ success, data, message }`. Lists answer `{ items, total }`.

| Method             | Path                                  | Purpose                                                                      | Permission           | Required args      |
| ------------------ | ------------------------------------- | ---------------------------------------------------------------------------- | -------------------- | ------------------ |
| GET                | `/vendors`                            | List vendors; filters `status`, `search`, `page`, `per_page`.                | `manage_woocommerce` | –                  |
| POST               | `/vendors`                            | Create a vendor.                                                             | `manage_woocommerce` | `store_name`       |
| PUT / PATCH / POST | `/vendors/{id}`                       | Update a vendor.                                                             | `manage_woocommerce` | `id`               |
| DELETE             | `/vendors/{id}`                       | Delete a vendor.                                                             | `manage_woocommerce` | `id`               |
| POST               | `/vendors/{id}/status`                | Set a vendor's status — this is how an application is approved or suspended. | `manage_woocommerce` | `id`, `status`     |
| GET                | `/vendors/{id}/products`              | Products assigned to a vendor.                                               | `manage_woocommerce` | `id`               |
| POST               | `/vendors/{id}/products`              | Assign a product, optionally with its own commission rate and type.          | `manage_woocommerce` | `id`, `product_id` |
| DELETE             | `/vendors/{id}/products/{product_id}` | Unassign a product.                                                          | `manage_woocommerce` | `id`, `product_id` |
| GET                | `/vendors/{id}/orders`                | A vendor's order lines.                                                      | `manage_woocommerce` | `id`               |
| GET                | `/vendors/{id}/payouts`               | A vendor's payouts.                                                          | `manage_woocommerce` | `id`               |
| POST               | `/vendors/{id}/payouts`               | Open a payout for a vendor.                                                  | `manage_woocommerce` | `id`               |
| GET                | `/vendors/payouts`                    | All payouts; filters `status`, `vendor_id`, `page`, `per_page`.              | `manage_woocommerce` | –                  |
| POST               | `/vendors/payouts/{id}/complete`      | Mark a payout complete with a `transaction_id`.                              | `manage_woocommerce` | `id`               |
| POST               | `/vendors/payouts/{id}/fail`          | Mark a payout failed with `notes`.                                           | `manage_woocommerce` | `id`               |
| GET                | `/vendors/settings`                   | Read the settings above.                                                     | `manage_woocommerce` | –                  |
| PUT / PATCH / POST | `/vendors/settings`                   | Update the settings above.                                                   | `manage_woocommerce` | –                  |
| GET                | `/vendors/me`                         | The signed-in vendor's own dashboard data.                                   | Signed-in user       | –                  |

## WooCommerce integration {#woocommerce-integration}

| Hook                                            | Priority | What the module does                                                        |
| ----------------------------------------------- | -------- | --------------------------------------------------------------------------- |
| `woocommerce_checkout_order_processed`, `woocommerce_store_api_checkout_order_processed` | 10 | Splits the order into per-vendor lines. |
| `woocommerce_order_status_completed`            | 10       | Calculates commission for that order's pending lines.                       |
| `woocommerce_order_refunded`, `woocommerce_refund_deleted` | 10 | Follows a refund, and a refund that was taken back.                    |
| `woocommerce_order_status_cancelled` / `_refunded` / `_failed` | 10 | Reverses the credit.                                                |
| `woocommerce_single_product_summary`            | 7        | Draws the "sold by" line (when `show_vendor_on_product` is on).             |
| `woocommerce_account_menu_items`                | 10       | Adds **Vendor dashboard** to My Account.                                    |
| `woocommerce_account_vendor-dashboard_endpoint` | 10       | Renders the dashboard in My Account.                                        |
| `template_redirect`                             | 10       | Handles a submitted vendor registration.                                    |
| `pre_get_posts` / `posts_join`                  | 10       | Scopes the `/vendor/{slug}/` archive to that vendor's products.             |
| `woocommerce_archive_description`, `render_block_core/query-title` | 10 | Draws the picture and words of the vendor on that archive. |
| `init`                                          | 10       | Registers the account endpoint and the two `/vendor/{slug}/` rewrite rules. |

**Shortcodes**

| Shortcode                   | Renders                           |
| --------------------------- | --------------------------------- |
| `[empora_vendor_dashboard]` | The signed-in vendor's dashboard. |
| `[empora_vendor_register]`  | The vendor application form.      |

## Database schema {#database-schema}

| Table                              | Holds                                                                                                                                                                                                                                               |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `{prefix}aiowc_vendors`            | The vendor: user id, store name and slug, description, logo and banner, commission rate and type, status, running sales and earnings totals, rating, payment method and details, address, phone, social links. Unique on user id and on store slug. |
| `{prefix}aiowc_vendor_products`    | Which products belong to which vendor, with an optional per-product commission.                                                                                                                                                                     |
| `{prefix}aiowc_vendor_orders`      | One line per vendor per order item: quantity, line total, commission amount, vendor earning, status, commission status, payout id.                                                                                                                  |
| `{prefix}aiowc_vendor_payouts`     | Payouts: amount, method, details, transaction id, status, notes, who processed it and when.                                                                                                                                                         |
| `{prefix}aiowc_vendor_commissions` | The commission record behind each line: rate, type, amount, earning, status, payout id, calculated and paid times.                                                                                                                                  |

## Background jobs {#background-jobs}

| Hook                                 | Interval | Work                                                                                   |
| ------------------------------------ | -------- | -------------------------------------------------------------------------------------- |
| `aiowc_vendor_commissions_reconcile` | hourly   | Calculates or voids up to 100 pending order lines the live hooks missed.               |
| `aiowc_vendor_payouts_process`       | daily    | Runs the payout cycle when `payout_schedule` says it is due, and records the run time. |

## Action hooks for integrators {#action-hooks-for-integrators}

| Hook                                 | Fired when                                   |
| ------------------------------------ | -------------------------------------------- |
| `aiowc_vendor_registered`            | A vendor record is created, with its status. |
| `aiowc_vendor_approved`              | A vendor may sell for the first time.        |
| `aiowc_vendor_status_changed`        | A vendor moves between statuses.             |
| `aiowc_vendor_commission_calculated` | A line's commission is worked out.           |
| `aiowc_vendor_payout_created`        | A payout is opened.                          |
| `aiowc_vendor_payout_completed`      | A payout is marked complete.                 |
| `aiowc_vendor_payout_failed`         | A payout is marked failed.                   |

## Entitlement limits {#entitlement-limits}

`vendor_management` is an on/off grant with no cap on vendors, products or payouts. The numeric limits are store settings and constants: the minimum payout amount, the payout schedule, and the 100-line reconciliation batch.

## Health check {#health-check}

The module reports a warning when its tables or the vendor role are missing or WooCommerce is inactive. Otherwise it reports that it is functioning normally.

## Known gaps {#known-gaps}

- **No payment is executed.** Completing a payout records a transaction reference an administrator supplies; nothing is sent to a payment provider.
- **A suspended vendor's products stay on sale**, and their sales are still credited to the vendor. Unpublish the products, or take them back, to stop that.
- The vendor page has no form for the vendor's own details. You change the shop name, the email address and the words about them on the **Vendors** tab.
