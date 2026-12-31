---
id: smart-coupons-advanced
title: "Smart Coupons Advanced"
description: "Extends WooCommerce's own coupons: coupons that apply themselves, coupons in a link, buy-one-get-one offers, and a store credit balance kept for each customer."
keywords:
  - woocommerce auto apply coupon
  - url coupon
  - bogo coupon
  - store credit balance
format: md
---
## Overview {#overview}

Smart Coupons Advanced adds rules to the coupons you make in WooCommerce. A rule can add the coupon to the cart by itself, let a link add it, turn it into a buy-one-get-one offer, and limit who can use it and how often.

The coupon stays a WooCommerce coupon. Its amount, restrictions and usage limits still count, and the rule comes on top.

The module also keeps a **store credit** balance for each customer, and can give a percentage of a completed order back as credit.

It is for shops whose offers should work without the shopper having to know a code.

## Availability {#availability}

| Item            | Value                                                                   |
| --------------- | ------------------------------------------------------------------------- |
| Module key      | `smart-coupons-advanced`                                                 |
| Tier            | Premium                                                                  |
| Entitlement key | `smart-coupons-advanced`                                                 |
| Admin tab       | `smart-coupons`                                                          |
| Enabled option  | `aiowc_module_enabled_smart-coupons-advanced` (off until turned on)      |
| REST namespace  | `aiowc/v1`                                                               |

Enabling the module creates the four tables below, seeds the defaults and schedules the three jobs. Nothing runs when the licence does not grant `smart-coupons-advanced`.

## Add a rule to a coupon {#add-a-rule-to-a-coupon}

1. Create the coupon in WooCommerce.
2. Open **Smart Coupons**. The **Coupons** tab lists every coupon of your shop.
3. Choose **Add rule** on the coupon, switch on what it should do, and save.

| Field                             | What it does                                                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Add to the cart automatically** | The coupon adds itself when the cart meets what the coupon asks for.                                                 |
| **Let a link add it**             | Put `?coupon=` and the code after any address of your shop.                                                          |
| **Only for a first order**        | Shoppers sign in to use it. A customer who has an order already is refused.                                          |
| **Rule ends**                     | From then on the coupon is refused. The daily job then turns the WooCommerce coupon into a draft. Empty means no end. |
| **Buy one, get one**              | Opens the fields of an [offer](#buy-one-get-one).                                                                    |
| **Limit who can use it**          | Opens the [limits](#limits).                                                                                         |

**Edit rule** changes it. **Remove rule** takes only the rule away: the WooCommerce coupon stays and works when a shopper types its code.

## Buy one, get one {#buy-one-get-one}

An offer has two sides: what the shopper buys, and what they get for less.

| Field                                                 | What to enter                                                           |
| ----------------------------------------------------- | ----------------------------------------------------------------------- |
| **Buy how many**                                      | How many the shopper has to buy.                                        |
| **Get how many**                                      | How many cost less.                                                     |
| **Of these products**, **Or from these categories**   | Asked for on both sides. Choose at least one product or category.       |
| **They cost**                                         | **Nothing**, **A percentage less** or **A fixed amount less each**.     |
| **How much less**                                     | The percentage or the amount.                                           |

For an offer without another discount, set the amount of the WooCommerce coupon to 0. With an amount above 0, the coupon takes that off as well.

The offer works while its coupon is in the cart, whether the shopper typed the code, came through a link, or the coupon added itself. The shopper puts everything in the cart, the reduced products too: nothing is added for them. The cheapest products that fit cost less, **once for each cart**. The discount has a line of its own, such as "Buy 2, get 1 (SOCKS)".

A coupon that is only an offer is refused while something is missing, and the shopper reads what to put in the cart.

## Limits {#limits}

These come on top of the limits the coupon has in WooCommerce. They count for a typed code, a link and a coupon that adds itself. A refused shopper reads the reason. Leave a limit empty for none.

| Field                       | What it does                                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Smallest cart**           | The products in the cart before discounts, in your shop's currency.                                  |
| **Only these customers**    | **Customers**, **Wholesale** (approved wholesale accounts) or **Vendors**. Tick none for everybody.  |
| **Uses for each customer**  | How often one customer can use it.                                                                   |
| **Uses a day**              | Counted from midnight in your shop's time.                                                           |
| **Uses in all**             | How often it can be used by everybody together.                                                      |

A guest is asked to sign in when a coupon is limited to certain customers or to a number of uses for each customer. A cancelled or failed order gives its use back.

## Settings {#settings}

Stored in the bundled option row `aiowc_sc_settings` and edited on the **Settings** tab.

| Stored key                 | On the screen                          | Default | Meaning                                                                                  |
| -------------------------- | -------------------------------------- | ------- | ---------------------------------------------------------------------------------------- |
| `enable_auto_apply`        | **Auto-apply coupons**                 | `true`  | Whether coupons add themselves.                                                          |
| `allow_coupon_stacking`    | **Allow stacking**                     | `false` | Whether a coupon may add itself beside others.                                           |
| `show_coupon_notification` | **Show a cart notice**                 | `true`  | Whether the shopper is told which coupon was added.                                      |
| `enable_url_coupons`       | **URL coupons**                        | `true`  | Whether a link can add a coupon.                                                         |
| `enable_bogo`              | **Buy one, get one**                   | `true`  | Whether offers run.                                                                      |
| `enable_store_credit`      | **Store credit coupons**               | `true`  | Whether completed orders give credit back.                                               |
| `reminder_days_before`     | **Expiry reminder (days before)**      | `3`     | How many days before its end a gift coupon is mentioned by email.                        |
| `credit_expiry_days`       | **Store credit expires after (days)**  | `365`   | How long issued store credit lasts. `0` keeps it for good.                               |
| `reward_percent`           | **Reward on purchase (%)**             | `0.0`   | Percentage of a completed order returned as store credit. **Nothing is given at zero.**  |

## Coupon behaviours {#coupon-behaviours}

**A coupon that adds itself** is added once WooCommerce would accept it for the cart. When several fit, the one with the largest discount is taken. With **Allow stacking** off, which is the default, none is added to a cart that has a coupon already. With it on, every coupon that fits is added, unless one of them is set to individual use in WooCommerce. A coupon the shopper takes out stays out until the cart is emptied.

**A coupon from a link** is remembered for seven days in the cookie `aiowc_sc_url_coupon`. A shopper can open the link with an empty cart, and the coupon is added once it fits.

**Allow stacking** does not stop a shopper from typing a second code. That is the individual use setting of the WooCommerce coupon.

## Store credit {#store-credit}

A credit row carries a balance, a source, the order it came from, and an expiry. Spending writes a transaction row with the amount, the type, a description and the order.

With **Reward on purchase (%)** above zero, a completed order gives a signed-in customer that percentage of its total back as credit. It expires after `credit_expiry_days`. Orders of guests earn nothing.

Customers pay with their credit at checkout through [Store Credit](/modules/reference/store-credit#paying-from-store-credit-at-checkout), which has to be on for that. This module adds no field to the checkout.

🔴 **Balances live in the Store Credit ledger.** [Store Credit](/modules/reference/store-credit) owns store credit. Once its ledger is ready (Store Credit switched on at the current version), every balance this module reads or writes goes through `StoreCreditLedger` under idempotency keys prefixed `smart_coupons:`, and checkout spends that one balance.

This module's own `aiowc_store_credits` rows move into the ledger once: a customer's rows when their balance is first read, and the rest in batches of 100 on admin page loads until done (option `aiowc_sc_ledger_migration_version`). A moved row keeps its id and history; its balance goes to zero with a `debit` transaction reading "Moved to the Store Credit ledger". Nothing is deleted.

If Store Credit has never been switched on, this module keeps using its own tables, the balances are not combined with any other, and an admin notice on the Empora screen and the dashboard says so.

## Admin screen {#admin-screen}

The **Smart Coupons** screen has three tabs.

| Tab            | What it holds                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| **Coupons**    | Every WooCommerce coupon of your shop: its code, how often it was used, its status and its rule. Search by code. |
| **Auto-apply** | The coupons that add themselves, and the settings for them.                                            |
| **Settings**   | The nine settings.                                                                                     |

**Results** on a coupon shows the orders with it, their sales, the discount given and the average order. The discount includes what an offer took off. Cancelled, failed and refunded orders are left out.

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1` and answer with the `{ success, data, message }` envelope.

| Method            | Path                        | Purpose                                             | Permission           | Required args |
| ----------------- | --------------------------- | ----------------------------------------------------- | -------------------- | ------------- |
| GET               | `/coupons/smart`            | The coupons of the shop, a page at a time, with their rules. | `manage_woocommerce` | –             |
| POST              | `/coupons/smart`            | Add a rule to a coupon.                              | `manage_woocommerce` | `coupon_id` or `coupon_code` |
| PATCH             | `/coupons/smart/{id}`       | Change the rule.                                     | `manage_woocommerce` | `id`          |
| DELETE            | `/coupons/smart/{id}`       | Remove the rule. The coupon stays.                   | `manage_woocommerce` | `id`          |
| GET               | `/coupons/{id}/analytics`   | Orders, sales, discount and average order. `id` is the WooCommerce coupon. | `manage_woocommerce` | `id`          |
| GET / PATCH / PUT / POST | `/coupons/settings`  | Read and write the settings.                         | `manage_woocommerce` | –             |
| GET               | `/coupons/auto-apply`       | The coupons that would apply to this cart.           | Public, rate-limited | –             |
| POST              | `/coupons/url-apply/{code}` | Apply a coupon by code from a link.                  | Nonce, rate-limited  | –             |
| GET               | `/store-credits/balance`    | The signed-in customer's credit balance.             | Signed-in user       | –             |
| POST              | `/store-credits/apply`      | Works out how much credit fits the current cart. It takes nothing from the balance. | Signed-in user       | –             |

A rule keeps its offer in `bogo_config` and its limits in `restrictions`. There, `customer_roles` takes any WordPress role as well as the three groups of the screen. The form keeps such a role.

The two store-credit routes require a signed-in customer, so a balance is always read for the caller rather than for a named user id.

## WooCommerce integration {#woocommerce-integration}

| Hook                                                                                     | What the module does                                                                |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `wp_loaded`                                                                              | Keeps the code of a coupon link, and adds the coupon once it fits the cart.         |
| `woocommerce_before_calculate_totals`                                                    | Adds the coupons that add themselves.                                               |
| `woocommerce_cart_calculate_fees`                                                        | Takes off what the offers of the coupons in the cart give.                          |
| `woocommerce_coupon_is_valid`                                                            | Refuses a coupon whose rule has ended, or whose limits or offer are not met.        |
| `woocommerce_coupon_discount_amount_html`                                                | Shows "Applied" for a coupon that is only an offer.                                 |
| `woocommerce_removed_coupon`, `woocommerce_cart_emptied`                                 | Remembers what the shopper took out, until the cart is emptied.                     |
| `woocommerce_checkout_order_processed`, `woocommerce_store_api_checkout_order_processed` | Records each coupon of the order once, with what it took off.                       |
| `woocommerce_order_status_changed`                                                       | Gives the use of a cancelled or failed order back.                                  |
| `woocommerce_order_status_completed`                                                     | Issues the reward credit, where `reward_percent` is set.                            |
| `deleted_post`                                                                           | Deletes the rule of a deleted coupon.                                               |

**Shortcodes** `[aiowc_my_coupons]` lists the gift coupons made out to the customer's email address, not every coupon they could use, and `[aiowc_store_credit]` prints their credit balance.

## Database schema {#database-schema}

| Table                                        | Holds                                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `{prefix}aiowc_smart_coupons`                | The behaviour attached to a WooCommerce coupon: type, auto-apply and link switches, the offer, the limits, its own end. |
| `{prefix}aiowc_coupon_usage_log`             | One row for each coupon of a placed order: customer, order and amount taken off. |
| `{prefix}aiowc_store_credits`                | A customer's credit: balance, source, originating order, expiry.                          |
| `{prefix}aiowc_store_credit_transactions`    | Movements against a credit: amount, type, description, order.                             |

## Background jobs {#background-jobs}

| Hook                             | Interval | Work                                                        |
| -------------------------------- | -------- | ------------------------------------------------------------- |
| `aiowc_coupons_expire_check`     | daily    | Turns coupons whose rule has ended into drafts.              |
| `aiowc_coupons_send_reminders`   | daily    | Emails the recipient of an unused gift coupon that ends within `reminder_days_before` days. |
| `aiowc_store_credits_expire`     | daily    | Expires store credit past `credit_expiry_days`.              |

All three run on WP-Cron, first scheduled an hour after the module is enabled.

## Action hooks for integrators {#action-hooks-for-integrators}

| Hook                | Fired when                           |
| ------------------- | -------------------------------------- |
| `aiowc_track_event` | The module is enabled or disabled.   |

The module fires no event when a coupon adds itself or when credit is issued or spent.

## Entitlement limits {#entitlement-limits}

`smart-coupons-advanced` is an on/off grant with no cap on the number of smart coupons, credits or transactions.

## Health check {#health-check}

The module reports a warning when its tables are missing or WooCommerce is inactive, and otherwise reports that it is functioning normally. A disabled module reports that it is disabled.

## Known gaps {#known-gaps}

- An offer gives its discount once for each cart, however many products the shopper buys.
- The products a shopper gets for less are not added to the cart for them.
- **No screen makes a gift coupon.** Expiry reminders and `[aiowc_my_coupons]` look only at gift coupons, so they stay silent for the coupons you make in WooCommerce.
- Until Store Credit is switched on, this module's balances stay separate from the store-credit cards of Gift Cards, and an admin notice says so.
- Results are for one coupon at a time. There is no view of all coupons together.
- No hook fires when a coupon adds itself or credit is issued.
