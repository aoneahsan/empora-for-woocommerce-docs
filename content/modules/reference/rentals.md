---
id: rentals
title: "Product Rentals: hire, return and fees"
sidebar_label: "Product Rentals"
description: "Hire a product out by day, week or month: a deposit at checkout, reserved dates with turnaround buffers, then an email before it is due back, and late and damage fees on its return."
keywords:
  - woocommerce rentals
  - equipment hire
  - rental deposit
  - rental calendar
format: md
---
## Overview {#overview}

Product Rentals sells a product for a period rather than outright. A customer picks a start and end date, the module prices the hire from the product's rental periods, takes a deposit, and tracks the item until it comes back.

What distinguishes it from a booking is what happens **after** the hire. A rental has an expected return date and an actual one; when the return is recorded, a late fee is calculated from how many days it ran over. A damage fee can be recorded against the rental, and the deposit has its own status so it can be held, returned or kept.

Availability is a calendar of reserved dates per product, which is also how an administrator blocks dates for maintenance — the same mechanism, a different block type.

It is for hire businesses: equipment, costumes, vehicles, party goods.

## Availability {#availability}

| Item            | Value                                                      |
| --------------- | ------------------------------------------------------------ |
| Module key      | `rentals`                                                   |
| Tier            | Premium                                                     |
| Entitlement key | `rentals`                                                   |
| Admin tab       | `rentals`                                                   |
| Enabled option  | `aiowc_module_enabled_rentals` (off until turned on)        |
| REST namespace  | `aiowc/v1`                                                  |

Enabling the module creates the three tables below, seeds the defaults and schedules both jobs.

`registerHooks()` performs no licence check of its own; the module registry applies the entitlement gate centrally before calling it.

## Settings {#settings}

Stored in the bundled option row `aiowc_rt_settings`.

| Label                                | Stored key                   | Default  | Meaning                                                                       |
| ------------------------------------ | ---------------------------- | -------- | ----------------------------------------------------------------------------- |
| Rent by the day                      | `enable_daily_rentals`       | `true`   | Whether daily hire is offered.                                                |
| Rent by the week                     | `enable_weekly_rentals`      | `true`   | Whether weekly hire is offered.                                               |
| Rent by the month                    | `enable_monthly_rentals`     | `true`   | Whether monthly hire is offered.                                              |
| Shown first                          | `default_rental_period`      | `daily`  | Which period a product starts with.                                           |
| Shortest rental                      | `min_rental_days`            | `1`      | Shortest hire accepted, in days.                                              |
| Longest rental                       | `max_rental_days`            | `30`     | Longest hire accepted, in days.                                               |
| Days kept free between rentals       | `buffer_days_between`        | `1`      | Days left free between hires, for cleaning and turnaround.                    |
| Allow pick-up on the day of the order | `allow_same_day_pickup`     | `false`  | Whether a hire may start today. **Off by default.**                           |
| Show free dates on the product page  | `show_availability_calendar` | `true`   | Whether the calendar is shown on the product page.                            |
| Take a deposit                       | `require_deposit`            | `true`   | Whether a deposit is taken.                                                   |
| Deposit                              | `default_deposit_percent`    | `20`     | The deposit as a percentage of the hire price.                                |
| Charge for a late return             | `enable_late_fees`           | `true`   | Whether a late return is charged for.                                         |
| Late fee for each day                | `late_fee_daily_percent`     | `5`      | The daily late fee, as a percentage of the hire price.                        |
| Mark as late after                   | `auto_mark_overdue_days`     | `1`      | Days past the return date before a rental is marked overdue.                  |
| Remind the customer before the end   | `reminder_days_before`       | `2`      | How many days before the last day the reminder email goes out.                |

`buffer_days_between` is the setting that separates this from a naive calendar: without it, one customer's return date and the next customer's pickup date can follow each other with no day in between.

## Rental periods {#rental-periods}

A product carries its own period rows, so pricing is per product rather than global:

| Field                                     | Meaning                                                 |
| ----------------------------------------- | --------------------------------------------------------- |
| `period_type`                             | `daily`, `weekly` or `monthly`.                          |
| `price`                                   | What one period costs.                                   |
| `min_duration`, `max_duration`            | How many periods may be hired.                           |
| `deposit_percent`, `deposit_fixed`        | The deposit, as a percentage or a fixed amount.          |
| `late_fee_percent`, `late_fee_fixed`      | The late fee, likewise.                                  |
| `is_active`                               | Whether the period is offered.                           |

The **Prices and dates** tab sets the period, the price and how many periods can be hired. It has no fields for a deposit or a late fee of one product, so every product you price there uses the two percentages in the settings.

## The rental {#the-rental}

| Field                                   | Meaning                                                             |
| --------------------------------------- | --------------------------------------------------------------------- |
| `rental_start`, `rental_end`            | The hire period as booked.                                           |
| `actual_return_date`                    | When the item actually came back. Empty while it is out.             |
| `status`                                | Where the rental is in its life. `pending` at creation.              |
| `rental_price`                          | The hire charge.                                                     |
| `deposit_amount`, `deposit_status`      | The deposit and whether it is held, returned or kept.                |
| `late_fee`, `damage_fee`                | Charges added after the fact.                                        |
| `late_fee_order_id`, `damage_fee_order_id` | The WooCommerce order that charges each fee, once created.   |
| `legacy_reservation_id`                 | The Bookings reservation a row was copied from, if any (unique). |
| `pickup_location`, `return_location`    | Where the item is collected and returned — which may differ.         |
| `notes`                                 | Anything recorded against the hire.                                  |

## The email before the end {#the-email-before-the-end}

A customer who has something out gets one email before it is due back.

- It goes to the email address on the order, so guests get it too.
- It is sent once for each rental, when the last day is no further away than **Remind the customer before the end** says. A daily job looks for them. If an email does not leave, the next run tries again.
- It names what was rented, the first day, the day it is due back, the deposit and what one late day costs. It asks the customer to reply if they need it for longer, and has a button to their order.
- With `0` in the setting, it goes out on the last day itself.

**You must press Hand over** when the customer collects the item. Only a rental that was handed over gets the email. One that still shows as booked gets nothing, and is not marked as late either.

A reply is an ordinary email. The customer cannot extend a rental in the shop.

## Charging late and damage fees {#charging-late-and-damage-fees}

When a return is recorded through `/rentals/{id}/return`, each non-zero fee becomes its **own new WooCommerce order**, linked to the rental and to the order the rental came from:

- one fee line named for the charge, with the customer, addresses and currency copied from the original order;
- order meta `_aiowc_rental_id`, `_aiowc_rental_original_order_id` and `_aiowc_rental_fee_kind`, plus an order note on both orders;
- status **pending payment**, and WooCommerce's own customer invoice email is sent, which carries the pay-for-order link.

The original order's totals are not changed. Each fee is created at most once per rental: the rental's `late_fee_order_id` / `damage_fee_order_id` column is claimed before the order is written, so a return processed twice, or two racing requests, produce one order per fee. A rental with no order or customer keeps the fee on the rental row only, and the route says so. The return route answers with `feeOrders`, the outcome per fee kind.

Fees are **not taxed by default**. A store that must tax them returns a tax status from the `aiowc_rental_fee_tax_status` filter (`'none'` by default; it receives the fee kind and the rental).

The module charges through WooCommerce orders only. It registers no payment gateway of its own, and the [Square](/modules/reference/square) module does not either.

## Rentals copied from Bookings {#rentals-copied-from-bookings}

Product Rentals owns rentals. Rental reservations that the [Bookings & Rentals](/modules/reference/bookings) module recorded in `aiowc_rental_reservations` are copied in, one bounded batch per admin page load, until the run is complete:

- each reservation becomes one `aiowc_rentals` row, its product taken from the reservation's inventory item and its order and customer from the booking; one still reserved or checked out also blocks its dates in the calendar;
- `aiowc_rental_inventory` rows are not copied — this module reads capacity from the product's own stock — but their count is recorded in the run summary (option `aiowc_rentals_legacy_migration`) so the store can check stock;
- the legacy tables are read, never altered, dropped or truncated, and `legacy_reservation_id` makes a second run copy nothing.

## The availability calendar {#the-availability-calendar}

Each reserved day is a row naming the product, the quantity reserved and a **block type**, which defaults to `rental`. Closing dates writes rows with a type of its own, `manual`, `maintenance` or `holiday`, so your closed days and the hires share one calendar and stay apart.

## Admin screen {#admin-screen}

The screen is called **Product Rentals** and has three tabs.

**Rentals** counts All bookings, Awaiting confirmation, Out on hire and Overdue back, and lists every rental with its product, customer, dates and status.

| Action    | When                  | What it does                                                                                                                         |
| --------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Hand over | Booked                | Records that the customer has it. This also starts the reminder and the overdue check.                                               |
| Take back | Until it is over      | Asks for the day it was returned and a damage fee, works out the late fee, and frees the dates. The deposit is yours to refund.      |
| Cancel    | Booked                | Frees the dates, with a reason you can note. A payment is not refunded by itself.                                                    |

**Prices and dates** is where a product becomes rentable:

1. Choose **Rent out a product** and pick the product.
2. Add a price for a day, a week or a month. Each has a price and, if you want, how many can be hired at least and at most. A product without a price cannot be rented.
3. Use **Close dates** to block days, as Not available, Being repaired or Holiday. You can close a year at most at a time. Rentals already booked stay. **Open dates** makes them free again.

**Settings** holds the fifteen values above.

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1` and answer with the `{ success, data, message }` envelope.

| Method            | Path                                            | Purpose                                          | Permission           | Required args                             |
| ----------------- | ----------------------------------------------- | -------------------------------------------------- | -------------------- | ----------------------------------------- |
| GET               | `/rentals`                                      | Every rental; filters `status`, `page`, `per_page`. | `manage_woocommerce` | –                                       |
| POST              | `/rentals/{id}/hand-over`                       | Record that the customer has it.                  | `manage_woocommerce` | `id`                                      |
| POST              | `/rentals/{id}/return`                          | Record the return.                                | `manage_woocommerce` | `id`, `return_date`                       |
| POST              | `/rentals/{id}/cancel`                          | Cancel a rental.                                  | `manage_woocommerce` | `id`                                      |
| POST | `/rentals/quote` | Price a rental for the chosen dates; public and rate-limited. | Public, rate-limited | `product_id`, `start`, `end`, `period` |
| GET               | `/rentals/overview`                             | Counts and totals.                                | `manage_woocommerce` | –                                         |
| GET               | `/rentals/products`                             | Products with their prices and closed dates.      | `manage_woocommerce` | –                                         |
| POST              | `/rentals/products/{product_id}/periods`        | Set a product's prices. They replace the old ones. | `manage_woocommerce` | `product_id`, `periods`                  |
| POST / DELETE     | `/rentals/products/{product_id}/block-dates`    | Close and open dates.                             | `manage_woocommerce` | `product_id`, `start_date`, `end_date`; `block_type` to close |
| GET / PATCH / PUT / POST | `/rentals/settings`                      | Read and write the settings.                      | `manage_woocommerce` | –                                         |
| GET               | `/rentals/my-rentals`                           | The caller's own rentals.                         | Signed-in user       | –                                         |
| GET               | `/rentals/products/{product_id}/calendar`       | A product's availability for a month.             | Public, rate-limited | `product_id`, `month`                     |
| GET               | `/rentals/products/{product_id}/options`        | A product's rental options.                       | Public, rate-limited | `product_id`                              |
| POST              | `/rentals/check-availability`                   | Whether a period is free.                         | Public, rate-limited | `product_id`, `start_date`, `end_date`    |
| POST              | `/rentals/calculate-price`                      | Price a proposed hire.                            | Public, rate-limited | `product_id`, `period_type`, `duration`   |

There is no create route: a rental is created by the customer buying it, not by an administrator posting one.

## WooCommerce integration {#woocommerce-integration}

| Hook                                          | What the module does                                              |
| --------------------------------------------- | ------------------------------------------------------------------- |
| `woocommerce_before_add_to_cart_button`       | Draws the date picker and the availability calendar.               |
| `woocommerce_add_to_cart_validation`          | Refuses a hire whose dates are unavailable or out of bounds.       |
| `woocommerce_add_cart_item_data`              | Captures the chosen dates into the cart item.                      |
| `woocommerce_get_item_data`                   | Shows the hire period in the cart and at checkout.                 |
| `woocommerce_checkout_create_order_line_item` | Writes the hire onto the order line.                               |
| `woocommerce_checkout_order_processed`, `woocommerce_store_api_checkout_order_processed` | Creates the rental and reserves the dates, in the classic and in the block checkout. |
| `woocommerce_cart_calculate_fees`             | Adds the deposit as a **Security deposit** line.                   |
| `woocommerce_payment_complete`, `woocommerce_order_status_processing` / `_completed` | Confirms the rental. |
| `woocommerce_order_status_cancelled` / `_failed` / `_refunded` | Cancels a rental that was not handed over, and frees its dates. |
| `wp_enqueue_scripts`                          | Loads the calendar assets.                                         |

The module registers **no shortcode** and adds no product type: any product becomes rentable by being given rental periods.

## Database schema {#database-schema}

| Table                             | Holds                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------- |
| `{prefix}aiowc_rentals`           | The hires: order and item, product, customer, quantity, the period as booked and as returned, status, price, deposit and its status, late and damage fees and the orders charging them, pickup and return locations, notes, and the legacy reservation id. |
| `{prefix}aiowc_rental_periods`    | Per-product pricing: period type, price, duration bounds, deposit and late fee as percentage or fixed. |
| `{prefix}aiowc_rental_calendar`   | One row per reserved day: the product, the rental, the date, the quantity reserved and the block type. |

## Background jobs {#background-jobs}

| Hook                                | Interval | Work                                                          |
| ----------------------------------- | -------- | --------------------------------------------------------------- |
| `aiowc_rentals_return_reminders`    | daily    | Emails customers whose rental ends within `reminder_days_before` days, once each. |
| `aiowc_rentals_process_overdue`     | hourly   | Sets the status of rentals more than `auto_mark_overdue_days` past their return date to `overdue`, and fires `aiowc_rental_overdue` for each. It calculates no fee. |

Both run on WP-Cron. The overdue job starts one hour after the module is enabled and the reminder job three hours after, so they do not collide.

## Action hooks for integrators {#action-hooks-for-integrators}

| Hook                             | Fired when                                    |
| -------------------------------- | ----------------------------------------------- |
| `aiowc_rental_overdue`           | A rental passes its return date.               |
| `aiowc_rental_fee_tax_status`    | Filter — the tax status of a fee line. Default `none`. |
| `aiowc_track_event`              | The module is enabled or disabled.             |

## Entitlement limits {#entitlement-limits}

`rentals` is an on/off grant with no cap on rentals, periods or calendar rows. The duration bounds and fees are store settings.

## Health check {#health-check}

The module reports a warning when its tables are missing or WooCommerce is inactive, and otherwise reports that it is functioning normally. A disabled module reports that it is disabled.

## Known gaps {#known-gaps}

- The late fee is worked out when the return is recorded — from the product's rental period, or from `late_fee_daily_percent` if the period has none. A fee order waits for the customer to pay it; the module does not take payment by itself.
- Likewise `deposit_status` records what should happen to a deposit — held, returned or kept — but the module does not move money to make it so.
- Because the fee is computed at return time, a rental that is overdue and **not yet returned** shows a `late_fee` of zero. The running total a customer owes is not visible until the item comes back.
- The availability calendar is one row per reserved day, so a long hire of a popular product produces a lot of rows and there is no archival job for past dates.
- There is no create route, so a rental taken over the phone has to be entered as a WooCommerce order rather than recorded directly.
