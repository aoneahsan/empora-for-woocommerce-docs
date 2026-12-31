---
id: checkout
title: "Custom Checkout Fields"
description: "Add fields to WooCommerce checkout with conditional logic and validation, stored against the order and shown on the order screen, account page and emails."
keywords:
  - woocommerce checkout fields
  - custom checkout
  - checkout validation
  - conditional checkout fields
format: md
---
## Overview {#overview}

Custom Checkout Fields adds fields to WooCommerce's checkout: a delivery instruction, a VAT number, a purchase-order reference, a date the customer needs the order by. Each field declares where it belongs, whether it is required, how it is validated, and the conditions under which it appears at all.

The values are stored against the order in the module's own table and shown wherever the order is — the admin order screen, the customer's order detail page, and the order emails.

It is for stores that need to collect something WooCommerce's checkout does not ask for.

## Availability {#availability}

| Item            | Value                                                    |
| --------------- | ---------------------------------------------------------- |
| Module key      | `checkout`                                                |
| Tier            | Premium                                                   |
| Entitlement key | `checkout`                                                |
| Admin tab       | `checkout`                                                |
| Enabled option  | `aiowc_module_enabled_checkout` (off until turned on)     |
| REST namespace  | `aiowc/v1`                                                |

Enabling the module creates the two tables below, seeds the defaults and schedules the cleanup job.

`registerHooks()` performs no licence check of its own; the module registry applies the entitlement gate centrally before calling it.

## Settings {#settings}

Stored in the bundled option row `aiowc_co_settings`.

| Label                                                | Stored key                 | Default                          | Meaning                                                                    |
| ---------------------------------------------------- | -------------------------- | -------------------------------- | -------------------------------------------------------------------------- |
| Fields may be placed in                              | `field_positions`          | `["billing","shipping","order"]` | The sections that may hold a field. A field for any other one is refused.  |
| Check answers before the order is placed             | `enable_field_validation`  | `true`                           | Whether the module's own validation rules are applied.                     |
| Let a field appear only when another has an answer   | `enable_conditional_logic` | `true`                           | Whether conditions are evaluated. Off, every field shows.                  |

## Fields {#fields}

| Field               | Meaning                                                                        |
| ------------------- | -------------------------------------------------------------------------------- |
| `field_key`         | The stable key the value is stored under.                                       |
| `label`             | The label shown to the customer.                                                |
| `field_type`        | The control used. Defaults to `text`.                                           |
| `placeholder`       | Placeholder text for the control.                                               |
| `required`          | Whether checkout refuses to proceed without it.                                 |
| `section`           | `billing`, `shipping` or `order`. Defaults to `billing`.                        |
| `position`          | Where within that section the field sits. Defaults to `after_billing_form`.     |
| `priority`          | The place among all fields of the section. A new field goes after the last one. |
| `options`           | The choices, for a field type that has them. Stored as JSON.                    |
| `conditional_rules` | When the field is shown. Stored as JSON.                                        |
| `validation_rules`  | How a submitted value is checked. Stored as JSON.                               |
| `enabled`           | Whether the field is on the form at all.                                        |

## Show a field only sometimes {#show-a-field-only-sometimes}

A gift note that appears only for a gift, or a phone number that goes away for local pickup, is a condition on that field.

1. Open the field on the **Fields** tab, or add one, and switch on **Show it only sometimes**.
2. Under **Then**, choose **Show this field** or **Hide this field**.
3. Under **When**, choose **Every line below is true** or **One line below is true**.
4. Add a line for each condition: what to **Look at**, how it is **Compared**, and the **Answer**.

| Look at                                                                                        | It is about                     |
| ---------------------------------------------------------------------------------------------- | ------------------------------- |
| Any other extra field, except a heading                                                        | What the shopper filled in      |
| Cart total, Items in the cart, Delivery method, Payment method, A coupon is used               | The cart as it is now           |
| Customer is signed in, Customer’s role, Orders before this one, Spent before this order        | The person who is ordering      |

Write the answer as it reads in your shop, such as `Yes` or `Local pickup`. The form offers the answers there are while you type. A delivery method's own name, such as `Flat rate`, means that method in every zone. A date is written like `2027-03-15`.

The form refuses a line that could never be true: an answer that is not in the list, a field that is switched off, more or less than something that is not a number, or two fields that wait for each other. A field that another one depends on cannot be deleted until you change that condition.

The shopper sees the field come and go while they fill in the form. A required field that is hidden does not hold up the order.

:::caution The Checkout block leaves these fields out
Conditions work on the classic checkout. The Checkout block of WooCommerce does not show a field that has a condition. The list marks such a field **Classic checkout only**.
:::

## The Checkout block {#the-checkout-block}

The block shows text, choice and checkbox fields from the billing and order sections, as long as they have no condition. Fields from the shipping section, and the kinds that let somebody pick several answers, appear on the classic checkout only.

## Validation {#validation}

Validation runs on `woocommerce_after_checkout_validation`, so a value that fails is reported with the rest of WooCommerce's own checkout errors rather than in a separate pass. The module also exposes `POST /checkout/validate` for checking a value before submission, which is what allows the form to report a problem as the customer types.

## Admin screen {#admin-screen}

The **Checkout** screen has two tabs.

**Fields** counts the fields, how many are required and how many answers are saved, and lists the extra fields in the order shoppers meet them. **Add field** asks for a label, a kind, a place at the checkout, whether it is required and whether it shows only sometimes. The kinds are Text, Long text, Choice, Checkbox, Email, Phone, Number and Date. The kind and the place are chosen once and cannot be changed later.

Each row has **Move up**, which moves the field one place among the extra fields of its section, and **Answers**, which shows what customers wrote, the newest 50 first. Deleting a field takes it off the checkout. The answers on past orders stay there.

**Settings** holds the three values above.

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1` and answer with the `{ success, data, message }` envelope. Every route requires `manage_woocommerce` except `/checkout/validate`.

| Method            | Path                            | Purpose                                                      |
| ----------------- | ------------------------------- | -------------------------------------------------------------- |
| GET               | `/checkout/fields`              | Every field definition.                                       |
| POST              | `/checkout/fields`              | Create a field.                                               |
| PATCH / PUT / POST | `/checkout/fields/{id}`         | Update a field. All three verbs are registered.               |
| DELETE            | `/checkout/fields/{id}`         | Delete a field.                                               |
| GET               | `/checkout/fields/{id}/values`  | The values collected for one field.                           |
| POST              | `/checkout/fields/{id}/up`      | Move a field one place up in its section.                     |
| GET               | `/checkout/condition-answers`   | Delivery methods, payment methods and roles by name, for the condition form. |
| GET               | `/checkout/overview`            | A summary of the configured checkout.                         |
| GET / PATCH / PUT / POST | `/checkout/settings`     | Read and write the module's settings.                         |
| POST              | `/checkout/validate`            | Validate a value before submission. Nonce, rate-limited.      |

These sit under `/checkout/`, while the separate [Multi-Step Checkout](/modules/reference/multi-step-checkout) module owns `/checkout/steps/` and its own step routes, so neither shadows the other.

## WooCommerce integration {#woocommerce-integration}

| Hook                                              | What the module does                                               |
| ------------------------------------------------- | -------------------------------------------------------------------- |
| `woocommerce_checkout_fields`                     | Adds the configured fields to the checkout form.                    |
| `woocommerce_init`                                | Registers the fields the Checkout block can show.                   |
| `woocommerce_checkout_before_order_review`, `woocommerce_update_order_review_fragments` | Keep the cart facts that conditions look at up to date. |
| `woocommerce_after_checkout_validation`           | Applies the validation rules alongside WooCommerce's own.           |
| `woocommerce_checkout_create_order`               | Stores the submitted values against the order.                      |
| `woocommerce_store_api_checkout_order_processed`  | Does the same for an order from the Checkout block.                 |
| `woocommerce_admin_order_data_after_billing_address` / `_shipping_address`, `woocommerce_admin_order_data_after_order_details` | Shows the values on the admin order screen.  |
| `woocommerce_order_details_after_order_table`     | Shows them on the customer's order page.                            |
| `woocommerce_email_after_order_table`             | Adds them to the order emails.                                      |
| `wp_enqueue_scripts`                              | Loads the conditional-logic and validation assets.                  |

## Database schema {#database-schema}

| Table                                    | Holds                                                                                                        |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `{prefix}aiowc_checkout_fields`          | The field definitions: key, label, type, placeholder, required flag, section and position, priority, options, conditional and validation rules as JSON, enabled flag. |
| `{prefix}aiowc_checkout_field_values`    | One row per value collected: the field, the order, and the value.                                             |

The fields table is named `aiowc_checkout_fields`. The separate [Multi-Step Checkout](/modules/reference/multi-step-checkout) module keeps its own field table under an `msc_` prefix, so the two never share a row.

## Background jobs {#background-jobs}

| Hook                             | Interval | Work                                                                    |
| -------------------------------- | -------- | ------------------------------------------------------------------------- |
| `aiowc_checkout_field_cleanup`   | daily    | Deletes values whose **field definition** no longer exists, and deleted fields that no order has an answer for. |

The job runs on Action Scheduler, in the `aiowc` group.

## Action hooks for integrators {#action-hooks-for-integrators}

| Hook                | Fired when                           |
| ------------------- | -------------------------------------- |
| `aiowc_track_event` | The module is enabled or disabled.   |

The module exposes no filter for adding a field type or a validation rule.

## Entitlement limits {#entitlement-limits}

`checkout` is an on/off grant with no cap on the number of fields or stored values.

## Health check {#health-check}

The module reports a warning when its tables are missing or WooCommerce is inactive, and otherwise reports that it is functioning normally. A disabled module reports that it is disabled.

## Known gaps {#known-gaps}

- **Two modules filter `woocommerce_checkout_fields`** — this one and [Multi-Step Checkout](/modules/reference/multi-step-checkout). With both enabled they both modify the same field array, and nothing coordinates the result or warns that both are active.
- **Conditions work on the classic checkout only.** The Checkout block leaves a field with a condition out.
- There is no filter for field types or validation rules, so anything the module does not already implement requires modifying it.
- Trashing an order does **not** remove its checkout field values; permanently deleting it does. That is
  deliberate — a trashed order can be restored, and these values cannot be recovered once deleted, so
  removing them on trash would destroy data the store still believes it has. Emptying the trash deletes
  them.

## Changed on 2026-09-13 {#changed-on-2026-09-13}

This page previously recorded that **deleting an order did not remove its checkout field values** — the
repository had a delete-by-order method with no caller, and the cleanup job only removed values orphaned
by a deleted *field*, which is a different question. Permanent order deletion now removes them, for
orders in `wp_posts` and orders in the HPOS tables alike. It is named rather than silently dropped
because this page published it, and because it changes what a data-retention answer should say.
