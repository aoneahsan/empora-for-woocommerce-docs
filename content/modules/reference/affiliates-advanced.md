---
id: affiliates-advanced
title: "Affiliates (Advanced)"
description: "Run a partner programme in your own store: sign-up, links and codes, commission on completed orders, a page for partners, and payouts you record."
keywords:
  - woocommerce affiliates
  - affiliate commission
  - affiliate payouts
  - referral tracking
format: md
---
## Overview {#overview}

The Affiliates module lets signed-in customers become partners, gives each one a code, records clicks on their links and credits a commission when a referred order completes. Partners have their own page in your shop with their link, their figures, their earnings and a button to ask for a payout. You approve partners, publish material for them and record payouts from the admin screen.

It is for stores running a referral or partner programme themselves. Nothing pays an affiliate automatically: the module records what is owed and what has been requested, and a person settles it outside the plugin.

## Availability {#availability}

| Item            | Value                                                            |
| --------------- | ---------------------------------------------------------------- |
| Module key      | `affiliates-advanced`                                            |
| Tier            | Premium                                                          |
| Entitlement key | `affiliates-advanced`                                            |
| Admin tab       | `affiliates`, under **Marketing & Email**                        |
| Enabled option  | `aiowc_module_enabled_affiliates-advanced` (off until turned on) |
| REST namespace  | `aiowc/v1`                                                       |

`registerHooks()` re-checks the licence entitlement and returns immediately when it is absent, so tracking, shortcodes, jobs and REST routes only exist while the module is both enabled and entitled. Enabling it creates the five tables below and schedules the three jobs; disabling it unschedules them. Uninstalling drops the tables.

## Set it up {#set-it-up}

1. Switch on the module and open **Affiliate Management**. Check the rate, the referral window and the minimum payout on the **Settings** tab.
2. Put `[aiowc_affiliate_dashboard]` on a page and publish it. One page is enough: it signs people up and shows partners their figures. The emails link to the published page that holds this shortcode, so use this one and not only `[aiowc_affiliate_register]`.
3. Link to that page from your menu or footer. The module does not add a link to My Account.
4. Add pictures and texts on the **Materials** tab, if you want partners to use yours.

## What a partner sees {#what-a-partner-sees}

The page changes with the person who opens it.

| Who opens it            | What it shows                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Somebody signed out     | **Sign in**, and **Create an account** when WooCommerce lets customers register. Both lead back to this page.                               |
| A customer              | The rate and the referral window, a PayPal email address, an optional **Tax number**, and **Become a partner**.                             |
| A partner who waits     | A note that you are looking at the request.                                                                                                |
| An approved partner     | The parts below.                                                                                                                           |
| A suspended partner     | A note, their payouts and their earnings. They cannot ask for a payout.                                                                    |
| A partner you turned down | A note and **Write to us**.                                                                                                              |

An approved partner has:

- **Your link**, ready to copy, and a form that makes a link to one product or page of your shop.
- **The last 30 days**: visits, orders, what is not ready yet and what was earned in all.
- **Payouts**: the amount that is ready, a choice of PayPal, Bank transfer or Store credit, and a button that asks for it. Earlier requests show their state and your note. One request can be open at a time.
- **What you earned**: the newest five, with **Show older** for more, up to 500.
- **Pictures and texts to use**: up to 50 of your materials, with the partner's own link filled in and a button that copies the code or the text.

## Emails {#emails}

| When                                   | Who gets it                                      |
| -------------------------------------- | ------------------------------------------------ |
| Somebody asks to join and needs approval | The administration email address of the site   |
| A partner asks for a payout            | The administration email address of the site     |
| You approve a partner                  | The partner                                      |
| A payout is paid, failed or cancelled  | The partner, with your note                      |

Nobody is written to when you reject or suspend a partner. Tell them yourself, if you want them to know.

## Settings {#settings}

Stored in the bundled option row `aiowc_aff_settings`; legacy per-key options `aiowc_aff_<key>` are migrated on first read.

| Label                                       | Stored key                | Default  | Meaning                                                                                            |
| ------------------------------------------- | ------------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| Default commission rate (%)                 | `default_commission_rate` | `10.0`   | Percentage of the order total when the affiliate has no rate of their own, 0–100.                  |
| When an order is refunded                   | `commission_on_refund`    | `deduct` | What happens to the commission. See the three choices below.                                       |
| Skip commission on orders that used a coupon | `exclude_coupon_orders`  | `false`  | When on, an order that used any coupon earns no commission.                                        |
| Pay a second-tier commission                | `two_tier_enabled`        | `false`  | When on, the partner who brought in another partner earns half of what that partner earns.         |
| Review applications before approving        | `require_approval`        | `true`   | Whether a new affiliate starts `pending` rather than `approved`.                                   |
| Referral window (days)                      | `cookie_duration`         | `30`     | Days the referral cookie lives, 1–365.                                                             |
| Minimum payout amount                       | `min_payout_amount`       | `50.0`   | Balance an affiliate needs before a payout request is accepted.                                    |
| Keep click history for (days)               | `click_retention_days`    | `180`    | Age at which click rows are deleted by the cleanup job, 1–3650.                                    |

A refund does one of three things to the commission:

| Choice                                      | Stored value | Effect                                                    |
| ------------------------------------------- | ------------ | --------------------------------------------------------- |
| Reverse the commission in full              | `deduct`     | The partner earns nothing from the order.                 |
| Reduce the commission by the refunded share | `partial`    | The partner keeps the share for what was not refunded.    |
| Leave the commission untouched              | `keep`       | Nothing changes.                                          |

An open payout goes down by the same amount, unless it is already marked **Processing**. A payout with nothing left in it is cancelled.

## Admin screen {#admin-screen}

The screen is called **Affiliate Management** and has four tabs.

- **Partners** lists the affiliates of one status at a time: Active, Pending approval, Suspended or Rejected. It shows the partner, their code, commission, approved earnings and status. Each row can be approved, suspended or rejected.
- **Payouts** lists the requests, with a status filter. **Change status** moves one to Requested, Approved, Processing, Paid, Failed or Cancelled, with a note of up to 500 characters. The partner sees the status and the note.
- **Materials** holds what partners can use. **Add material** asks for a name and a kind: Banner, Text link, Email, Video or Social post. A banner and a video take a file or page address. The other kinds take a text to copy, where `{link}` stands for the partner's own link. **Show it to partners** puts it on their page.
- **Settings** holds the values above.

### Pay a partner {#pay-a-partner}

You send the money yourself, then record it here. The module has no connection to PayPal or to a bank. Store credit is different: mark the payout as paid and the amount is added to the partner's balance, once. The partner can choose it only while [Store Credit](/modules/reference/store-credit) is on.

Paid, Failed and Cancelled are final. After Failed or Cancelled, the commissions are free again and the partner can ask once more.

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1`. "Manage" means `manage_woocommerce` plus a REST nonce on cookie-authenticated requests.

### Affiliate-facing {#affiliate-facing}

| Method | Path                         | Purpose                                                                                                                                  | Required args | Permission         |
| ------ | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------------ |
| POST   | `/affiliates/register`       | Register the current user as an affiliate; accepts `payment_email` and `tax_info`.                                                       | –             | Signed in          |
| GET    | `/affiliates/dashboard`      | Totals for the current user's affiliate account.                                                                                         | –             | Signed in          |
| GET    | `/affiliates/commissions`    | The current user's commission rows, up to 200.                                                                                           | –             | Signed in          |
| POST   | `/affiliates/generate-link`  | Build a referral URL; `target_url` must be in your shop and defaults to the site home.                                                   | –             | Signed in          |
| POST   | `/affiliates/request-payout` | Request a payout. `payment_method` is `paypal`, `bank` or `store_credit`. It is a label on the request; no payment is sent by the plugin. | –             | Signed in          |
| GET    | `/affiliates/materials`      | List active promotional material (up to 100).                                                                                            | –             | Open, rate limited |

`request-payout` refuses an affiliate whose status is not `approved`, and refuses when the balance is under the minimum.

### Administration {#administration}

| Method             | Path                                | Purpose                                                            | Required args |
| ------------------ | ----------------------------------- | ------------------------------------------------------------------ | ------------- |
| GET                | `/affiliates/admin/affiliates`      | List affiliates; reads `status` (defaulting to `pending`), `page` and `per_page`. | – |
| PUT / PATCH / POST | `/affiliates/admin/affiliates/{id}` | Change an affiliate's status to `approved`, `rejected` or `suspended`. | `status`  |
| GET                | `/affiliates/admin/materials`       | List promotional material; reads `page` and `per_page`.            | –             |
| POST               | `/affiliates/admin/materials`       | Create a material record.                                          | `name`, `type` |
| PUT / PATCH / POST | `/affiliates/admin/materials/{id}`  | Update a material record.                                          | –             |
| DELETE             | `/affiliates/admin/materials/{id}`  | Delete a material record.                                          | –             |
| GET                | `/affiliates/admin/payouts`         | List payout requests; reads `status`, `page` and `per_page`.       | –             |
| PUT / PATCH / POST | `/affiliates/admin/payouts/{id}`    | Change a payout's status; accepts a `note`. A closed payout answers 409. | `status` |
| GET / PATCH / PUT / POST | `/affiliates/settings` | Read and write the module settings. | – |

## WooCommerce integration {#woocommerce-integration}

| Hook                                 | What the module does                                                                                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `init` (priority 5)                  | Reads `ref` or `aff` from the query string, records a click row, and writes an `aiowc_aff` cookie holding the code and click id for `cookie_duration` days. |
| `woocommerce_checkout_create_order`, `woocommerce_store_api_checkout_update_order_meta` | Writes the partner from the cookie onto the order, in the classic and in the block checkout. |
| `woocommerce_order_status_completed` | Checks the affiliate is approved, records the conversion against the click and creates one commission row for the order, as pending. |
| `woocommerce_order_refunded`, `woocommerce_order_status_refunded` | Changes the commission by the refund setting. |
| `cron_schedules`                     | Registers a weekly interval for the payouts job.                                                                                                            |

Commission is calculated from the order total. When `exclude_coupon_orders` is on and the order used any coupon, nothing is credited. When `two_tier_enabled` is on, somebody who signs up after following a partner's link gets that partner as their parent, and the parent is credited half of each amount they earn. A sign-up while the setting is off gets no parent, and there is no screen to add one later.

A commission waits as pending until the daily job has seen its order. A completed order makes it approved, which is when it counts towards a payout. A cancelled, failed or deleted order rejects it.

### Shortcodes {#shortcodes}

| Shortcode                     | Renders                                  |
| ----------------------------- | ---------------------------------------- |
| `[aiowc_affiliate_dashboard]` | The whole partner page: sign-in, sign-up and the partner's own figures. |
| `[aiowc_affiliate_register]`  | The same page. It stays empty on a page that also has the first shortcode. |

## Database schema {#database-schema}

| Table                                 | Holds                                                                                |
| ------------------------------------- | ------------------------------------------------------------------------------------ |
| `{prefix}aiowc_affiliates`            | Affiliate accounts: user, code, status, payment email, tax details, optional parent. |
| `{prefix}aiowc_affiliate_commissions` | Commission rows per order, with tier and status.                                     |
| `{prefix}aiowc_affiliate_clicks`      | Referral clicks with IP, user agent, referrer and landing URL.                       |
| `{prefix}aiowc_affiliate_payouts`     | Payout requests with their amount, method, status and note.                          |
| `{prefix}aiowc_affiliate_materials`   | Promotional material records.                                                        |

## Background jobs {#background-jobs}

WP-Cron events, scheduled on enable and removed on disable.

| Hook                                  | Schedule | Work                                                                                                                             |
| ------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `aiowc_affiliate_process_commissions` | Daily    | Approves pending commissions whose order is complete and rejects those whose order was cancelled, failed or deleted, in batches of 500. |
| `aiowc_affiliate_payouts`             | Weekly   | Counts requested payouts and fires `aiowc_affiliate_payouts_pending_notice`. It does not move money or change a payout's status. |
| `aiowc_affiliate_cleanup_clicks`      | Daily    | Deletes click rows older than `click_retention_days`.                                                                            |

## Entitlement limits {#entitlement-limits}

`affiliates-advanced` is an on/off grant checked twice — once before the module can be enabled and again inside `registerHooks()`. There is no per-affiliate, per-click or per-commission quota in the licence. The only numeric bounds in the module are its own settings, the batch size above and the lengths of the lists.

## Health check {#health-check}

The module reports a warning when its tables are missing or WooCommerce is inactive, and otherwise reports that it is functioning normally.
