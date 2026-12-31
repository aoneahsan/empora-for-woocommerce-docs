---
id: multi-step-checkout
title: "Multi-Step Checkout"
description: "Split the classic WooCommerce checkout into steps that are checked one at a time, let customers save and resume with a link, and offer one product as an order bump."
keywords:
  - woocommerce multi step checkout
  - checkout steps
  - save checkout progress
  - order bump
format: md
---
## Overview {#overview}

Multi-Step Checkout breaks WooCommerce's single checkout page into a sequence of steps — by default Cart, Shipping, Payment and Review — with **Next** and **Back** between them. A customer can save what they entered and get a link that opens the checkout again at the step they reached.

Because each step is validated on its own, a customer is told about a problem at the step that caused it instead of meeting every error at once on submit.

The module also carries two conversion features: trust badges shown beside the payment step, and an **order bump** — a single product offered during checkout.

It is for long checkouts, where a single form loses people.

## Availability {#availability}

| Item            | Value                                                                |
| --------------- | ---------------------------------------------------------------------- |
| Module key      | `multi-step-checkout`                                                 |
| Tier            | Premium                                                               |
| Entitlement key | `multi-step-checkout`                                                 |
| Admin tab       | `multi-step-checkout`                                                 |
| Enabled option  | `aiowc_module_enabled_multi-step-checkout` (off until turned on)      |
| REST namespace  | `aiowc/v1`                                                            |

Enabling the module creates the two tables below, seeds the defaults and schedules the session cleanup job.

`registerHooks()` returns early when the licence does not grant `multi-step-checkout`.

## Settings {#settings}

Stored in the bundled option row `aiowc_msc_settings`.

| Label                                   | Stored key              | Default                                  | Meaning                                                                |
| --------------------------------------- | ----------------------- | ---------------------------------------- | ---------------------------------------------------------------------- |
| Split checkout into steps               | `enable_multi_step`     | `true`                                   | Whether checkout is split into steps.                                  |
| The steps                               | `step_labels`           | `['Cart','Shipping','Payment','Review']` | The names in the progress bar, 1 to 5 of them, 60 characters at most.  |
| Show trust badges                       | `show_trust_badges`     | `true`                                   | Whether trust badges are shown.                                        |
| Trust badges                            | `trust_badges`          | Secure Checkout                          | 1 to 6 short texts. The storefront shows no icon for them.             |
| Order bump product ID                   | `order_bump_product_id` | `0`                                      | The product offered as an order bump. `0` means none.                  |
| Keep a half-finished checkout for (days) | `session_ttl_days`     | `30`                                     | How long a saved checkout session is kept, 1–365.                      |

## Set up the steps {#set-up-the-steps}

Naming a step draws it in the progress bar. It has no content until a field is on it, and **without any field on the Fields tab the checkout stays one page**.

1. On the **Settings** tab, name your steps.
2. On the **Fields** tab, choose **New field** and give it a key, a label, an input type and a step.
3. To move one of WooCommerce's own fields to a step, use its key, such as `billing_phone`. The label, the order and whether it is required then come from here.
4. Use the step numbers from 1 without a gap. If a step in between has no field, the buttons do not reach the steps in the right order.
5. Go through the checkout once yourself before you leave it on.

## Steps and saved progress {#steps-and-saved-progress}

**Next** checks the fields of the current step. An empty required field and a wrong answer, such as an email address without a domain, are named under the field, and the customer stays on the step.

**Save & Continue Later** stores what was entered so far in the module's session table and shows a link. The link opens the checkout at the saved step with the answers filled in, on another device too. Nothing is saved until the customer presses that button. Anybody who has the link can read those answers, so it should not be shared.

Sessions carry an expiry derived from `session_ttl_days` and are removed by the cleanup job once past it.

### When the order is placed {#when-the-order-is-placed}

All steps are checked again. An empty required field is named once, in WooCommerce's own words. A wrong answer is named by the module. Shipping fields are not asked for when the order goes to the billing address.

## Step fields {#step-fields}

The module keeps its own field table so a field can be assigned to a particular step, with its own label, type, required flag, options, validation rules and sort order. This is how a field is made to appear at step 2 rather than wherever the checkout form would otherwise put it.

## Order bump {#order-bump}

When `order_bump_product_id` names a product, it is offered on `woocommerce_review_order_before_payment` — beside the payment section, at the point the customer is committing. One product, not a list.

## Admin screen {#admin-screen}

The **Multi-Step Checkout** screen has two tabs. **Fields** lists the step fields, all of them or those of one step, and is where you add, edit and delete them. **Settings** edits the steps, the trust badges, the order bump product and how long a half-finished checkout is kept.

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1` and answer with the `{ success, data, message }` envelope.

| Method | Path                            | Purpose                                                   | Permission           | Required args |
| ------ | ------------------------------- | ------------------------------------------------------------ | -------------------- | ------------- |
| GET    | `/checkout/steps/fields`        | Every step field definition.                               | `manage_woocommerce` | –             |
| POST   | `/checkout/steps/fields`        | Create a step field.                                       | `manage_woocommerce` | –             |
| PATCH  | `/checkout/steps/fields/{id}`   | Update a step field.                                       | `manage_woocommerce` | `id`          |
| DELETE | `/checkout/steps/fields/{id}`   | Delete a step field.                                       | `manage_woocommerce` | `id`          |
| GET / PATCH / PUT / POST | `/checkout/steps/settings` | Read and write the module settings. | `manage_woocommerce` | – |
| POST   | `/checkout/save-step`           | Save the customer's progress at a step.                    | Nonce, rate-limited  | –             |
| POST   | `/checkout/validate-step`       | Validate one step without submitting the order.            | Nonce, rate-limited  | –             |
| GET    | `/checkout/restore`             | Restore a saved session's step and data.                   | Public, rate-limited | –             |

These sit under `/checkout/steps/` and the three step verbs, while the separate [Custom Checkout Fields](/modules/reference/checkout) module owns `/checkout/fields` and `/checkout/settings`, so neither shadows the other.

## WooCommerce integration {#woocommerce-integration}

| Hook                                       | What the module does                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| `woocommerce_before_checkout_form`         | Draws the step progress indicator above the form.                       |
| `woocommerce_checkout_fields`              | Assigns the configured fields to their steps.                           |
| `woocommerce_checkout_process`             | Checks the answers of every step. Empty required fields are left to WooCommerce. |
| `woocommerce_review_order_before_payment`  | Shows the trust badges and the order bump.                              |
| `wp_enqueue_scripts`                       | Loads the step navigation and save-progress assets.                     |

## Database schema {#database-schema}

| Table                                  | Holds                                                                                              |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `{prefix}aiowc_checkout_sessions`      | Saved progress: the session id, the customer if signed in, the step data, the last step reached, and an expiry. |
| `{prefix}aiowc_msc_checkout_fields`    | Step field definitions: key, label, type, the step it belongs to, required flag, options, validation rules, sort order, enabled flag. |

The field table carries an `msc_` prefix because the plainer name belongs to the separate [Custom Checkout Fields](/modules/reference/checkout) module.

## Background jobs {#background-jobs}

| Hook                               | Interval | Work                                                     |
| ---------------------------------- | -------- | ---------------------------------------------------------- |
| `aiowc_checkout_cleanup_sessions`  | daily    | Deletes saved sessions past their expiry.                 |

The job runs on WP-Cron, first scheduled an hour after the module is enabled.

## Action hooks for integrators {#action-hooks-for-integrators}

| Hook                | Fired when                           |
| ------------------- | -------------------------------------- |
| `aiowc_track_event` | The module is enabled or disabled.   |

## Entitlement limits {#entitlement-limits}

`multi-step-checkout` is an on/off grant with no cap on the number of step fields or saved sessions. The order bump is **one** product by design, not a limit imposed by the licence.

## Health check {#health-check}

The module reports a warning when its tables are missing or WooCommerce is inactive, and otherwise reports that it is functioning normally. A disabled module reports that it is disabled.

## Known gaps {#known-gaps}

- **Two modules filter `woocommerce_checkout_fields`** — this one and [Custom Checkout Fields](/modules/reference/checkout). With both enabled they both modify the same field array, and nothing coordinates the result or warns that both are active.
- The names in the progress bar and the steps that hold fields are set in two places. A name without a field, or a field on a step without a name, is not reported.
- The order bump is a single product id with no targeting — it is offered to every customer regardless of what is in the cart.
- A saved session stores what the customer has entered until its expiry, which is 30 days by default. That is checkout data at rest, and it is worth accounting for in a store's retention and privacy position.

## Changed on 2026-12-12 {#changed-on-2026-12-12}

The `Money-Back Guarantee` trust badge no longer ships as a default; the default is **Secure Checkout** alone.
