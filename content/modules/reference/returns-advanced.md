---
id: returns-advanced
title: "Returns & Refunds (Advanced)"
description: "Customers ask for a return from their order, with a photo when you want one. You approve, label, receive, then refund, exchange or repair."
keywords:
  - woocommerce returns
  - rma
  - refund workflow
  - return requests
format: md
---
## Goal {#goal}

Let customers send something back from their own account, and give the shop a queue to work through. A
customer picks what comes back, why, and what they want for it. The shop approves or rejects the request,
makes a label, receives the parcel, and then refunds, exchanges or repairs. Both sides can write to each
other on the request.

## Tier and entitlement {#tier-and-entitlement}

| Field           | Value              |
| --------------- | ------------------ |
| Tier            | Premium            |
| Entitlement key | `returns-advanced` |
| Admin tab       | `rma`              |
| Module key      | `returns-advanced` |
| Settings prefix | `aiowc_rma_`       |

Hooks register only when `aiowc_module_enabled_returns-advanced` is true and the licence permits the
`returns-advanced` entitlement.

## The request lifecycle {#the-request-lifecycle}

A request moves through the statuses `pending`, `approved`, `shipped`, `received` and `completed`. It can also
end as `rejected`, `cancelled` or `expired`.

- Only a completed order can be returned. An order that is still processing has not arrived yet.
- `return_window_days` counts from the day the order was completed. With `0` there is no end.
- A customer must be signed in and can only return their own orders. A guest order has no return button, so
  settle those by email.
- Nobody can send back more than they bought. Pieces from a rejected or expired request can be asked for again.
- With `require_approval` on, the request starts `pending` and waits for you. Otherwise it is `approved` at
  once. Approval opens a window of `ship_back_window_days` to send the goods. After that, the request expires.
- Tracking details move it to `shipped`, and **Mark as received** to `received`. The customer cannot enter
  tracking; you do.
- The refund, the exchange order or the finished repair completes it.

The amount comes from the order: what was paid for those pieces, with tax and discounts, less the restocking
fee. It is never more than what is left to refund on the order. The refund is created with WooCommerce's own
`wc_create_refund()`.

Each request gets a number of the form `RMA-<date>-<random>`. The `rma_number_prefix` setting changes the first part.

## What the customer sees {#what-the-customer-sees}

**Request return** appears on an order in **My Account › Orders** as soon as it can be returned. When it cannot,
the order page says why: it has not arrived, the days are over, or everything was sent back already.

The form asks for:

1. What comes back, and how many of each.
2. Why, from your list of reasons. A reason can ask for a photo: JPG, PNG or WebP, 5 MB at most. Without the
   photo, the request is refused.
3. What they would like: their money back, store credit, another size or colour, or a repair. For another size
   or colour, they write which one in the note.
4. Anything you should know.

The form shows what they get back while they choose, with the restocking fee on its own line.

A **Returns** entry in My Account lists their requests. Each one opens to a page that shows how far it is, what
to do next, the label or the address to send to, and the messages. They can write to you there until the request
is completed. `[aiowc_returns]` shows the same page anywhere else in your shop.

## Emails {#emails}

| Who          | When                                                                                                        |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| The customer | You approve, reject, write, make a label, refund, send an exchange or finish a repair                        |
| The shop     | A new request, and a message from the customer                                                               |

The approval names the day by which the goods must be sent. Shop emails go to `notify_admin_email`, or to the
administration address of the site when that is empty.

## Labels and exchanges {#what-is-not-wired}

| Step           | What it does                                                                                       | Route                     |
| -------------- | -------------------------------------------------------------------------------------------------- | ------------------------- |
| Label          | Makes a printable return label for an approved request. The customer opens it from the return page | `POST /rma/{id}/label`    |
| Exchange       | Creates a new order with nothing to pay                                                            | `POST /rma/{id}/exchange` |
| Repair         | Closes a repair once it was received and sent back                                                 | `POST /rma/{id}/repaired` |

The label is a page to print, not postage. You or the customer still pay for the parcel.

`allow_exchange` and `allow_store_credit` decide which wishes a customer can choose. Store credit also needs the
[Store Credit](/modules/reference/store-credit) module to be on. Money back and a repair are always there.

The photo and the label are deleted once the request is refunded, exchanged, repaired, rejected or expired, and when
the customer's data is erased.

## Settings {#settings}

Read through `ModuleSettings` with the `aiowc_rma_` prefix; defaults are
`ReturnsAdvancedModule::DEFAULTS`.

| Label                              | Setting                  | Default | Meaning                                                                                      |
| ---------------------------------- | ------------------------ | ------- | -------------------------------------------------------------------------------------------- |
| Return window (days)               | `return_window_days`     | `30`    | Days after the order was completed that a return may be requested, 0–365. `0` means always    |
| Ship-back window (days)            | `ship_back_window_days`  | `14`    | Days after approval to send the goods, 1–365                                                 |
| Default restocking fee (%)         | `restocking_fee_default` | `0.0`   | Percentage kept from the refund, 0–100, whatever the reason                                  |
| RMA number prefix                  | `rma_number_prefix`      | `RMA`   | First part of the request number, 1–10 characters                                            |
| Notify this email about new requests | `notify_admin_email`   | empty   | Who gets the shop emails and the reminder about parcels that did not come                    |
| Require approval                   | `require_approval`       | `true`  | Whether a request waits for the shop before proceeding                                       |
| Refund automatically on receipt    | `auto_refund`            | `false` | Refunds when you mark the return as received. Only for money back and store credit           |
| Allow exchanges                    | `allow_exchange`         | `true`  | Offers another size or colour                                                                |
| Allow store credit                 | `allow_store_credit`     | `true`  | Offers store credit                                                                          |
| –                                  | `refund_via_gateway`     | `true`  | Whether a refund goes back through the payment gateway. Set through the REST API only        |

When the payment method of the order cannot refund by itself, or `refund_via_gateway` is off, the refund is
recorded on the order and you send the money yourself. The customer is told so.

## Admin screens {#admin-screens}

The admin tab `rma` has three tabs. The WordPress menu entry **Returns (RMA)** opens the same screen.

**Requests** lists every request, with a status filter. **Open** shows the facts, the photo and the messages.
The other actions appear when they fit:

| Action                    | When                                       | What it does                                              |
| ------------------------- | ------------------------------------------ | --------------------------------------------------------- |
| Approve                   | Waiting                                    | Opens the ship-back window                                |
| Reject                    | Waiting                                    | Asks for a reason and emails it to the customer           |
| Write                     | Any time                                   | Sends the customer a message                              |
| Make a label              | Approved                                   | Puts the label on the customer's return page              |
| Add tracking              | Approved or on its way                     | Stores the carrier and the tracking number                |
| Mark as received          | Approved or on its way                     | Refunds too, when that setting is on                      |
| Send the exchange         | The customer wants another size or colour  | Makes a new order with nothing to pay                     |
| Repaired and sent back    | The customer wants a repair, once received | Completes the request                                     |
| Refund                    | From approved until it is completed        | Refunds the amount on the request                         |

**Reasons** is the list the customer chooses from. Each reason has a text, a place in the list, **Ask for a photo**
and **Show it to customers**.

**Settings** holds the values above.

## Database schema {#database-schema}

Created by `Schema/ReturnsSchema.php` at schema version `1.2.0`.

| Table                                | Holds                                                                |
| ------------------------------------ | -------------------------------------------------------------------- |
| `{prefix}aiowc_returns_adv_requests` | The request: order, customer, RMA number, reason, resolution, amounts, photo, label, tracking, status |
| `{prefix}aiowc_returns_adv_items`    | The order lines being returned                                       |
| `{prefix}aiowc_returns_adv_messages` | The message thread between customer and shop                         |
| `{prefix}aiowc_returns_adv_reasons`  | Configurable return reasons                                          |

## REST endpoints {#rest-endpoints}

Namespace `aiowc/v1`. All responses use the shared envelope.

### Customer {#customer}

| Method | Path                | Purpose                                                                  | Required args       | Permission               |
| ------ | ------------------- | ------------------------------------------------------------------------ | ------------------- | ------------------------ |
| POST   | `/rma/create`       | Raise a request; also accepts `reason_id`, `resolution`, `customer_note` and the file `photo` | `order_id`, `items` | Signed in |
| GET    | `/rma/my`           | The customer's own requests                                              | —                   | Signed in                |
| GET    | `/rma/{id}`         | Read one request                                                         | `id`                | Owner or manager         |
| POST   | `/rma/{id}/message` | Post a message on the thread                                             | `id`, `message`     | Owner or manager         |
| GET    | `/rma/reasons`      | List active return reasons                                               | —                   | Rate-limited public read |

### Shop {#shop}

Permission: manage.

| Method             | Path                  | Purpose                                                                              | Required args             |
| ------------------ | --------------------- | ------------------------------------------------------------------------------------ | ------------------------- |
| GET                | `/rma/admin/requests` | List requests, filterable by `status`, paginated                                     | —                         |
| POST               | `/rma/{id}/approve`   | Approve a request, with an optional `note`                                           | `id`                      |
| POST               | `/rma/{id}/reject`    | Reject a request, with an optional `note`                                            | `id`                      |
| POST               | `/rma/{id}/tracking`  | Record the return shipment                                                           | `id`, `carrier`, `number` |
| POST               | `/rma/{id}/receive`   | Mark the goods as received                                                           | `id`                      |
| POST               | `/rma/{id}/refund`    | Issue the WooCommerce refund                                                         | `id`                      |
| POST | `/rma/{id}/label` | Create the printable return label | `id` |
| POST | `/rma/{id}/exchange` | Send the exchange as a new order | `id` |
| POST | `/rma/{id}/repaired` | Close a repair that was sent back | `id` |
| GET                | `/rma/admin/reasons`  | List every reason, hidden ones too                                                   | —                         |
| POST               | `/rma/reasons`        | Create a reason; also accepts `requires_evidence`, `sort_order`, `is_active`         | `label`                   |
| PATCH              | `/rma/reasons/{id}`   | Update a reason                                                                      | `id`                      |
| DELETE             | `/rma/reasons/{id}`   | Delete a reason                                                                      | `id`                      |
| GET                | `/rma/settings`       | Read settings                                                                        | —                         |
| PUT / PATCH / POST | `/rma/settings`       | Update settings                                                                      | —                         |

## WooCommerce and WordPress integration {#woocommerce-and-wordpress-integration}

### My Account {#my-account}

| Hook                                             | Effect                                                    |
| ------------------------------------------------ | --------------------------------------------------------- |
| `init`                                           | Registers the `aiowc-returns` account endpoint            |
| `query_vars`, `woocommerce_get_query_vars`       | Register the endpoint's query variable                    |
| `woocommerce_my_account_my_orders_actions`       | Adds **Request return** to an order that can be returned  |
| `woocommerce_order_details_after_order_table`    | Says on the order page why it cannot be returned          |
| `woocommerce_account_menu_items`                 | Adds the **Returns** menu item                            |
| `woocommerce_account_aiowc-returns_endpoint`     | Renders the list, the form and the page of one return     |

### Admin {#admin}

| Hook         | Effect                                                    |
| ------------ | --------------------------------------------------------- |
| `admin_menu` | Adds **Returns (RMA)** to the WordPress menu              |

### Emitted action {#emitted-action}

| Action                 | Fired when                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| `aiowc_return_updated` | Something happens to a request; receives the request ID, the event and the text written with it |

### Shortcode {#shortcode}

| Shortcode         | Purpose                                          |
| ----------------- | ------------------------------------------------ |
| `[aiowc_returns]` | Renders the same returns page outside My Account |

No block is registered. The plugin ships no payment provider of its own.

## Background jobs {#background-jobs}

Both run on the WordPress cron scheduler, daily.

| Hook                  | Purpose                                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------- |
| `aiowc_rma_expire`    | Closes requests whose ship-back window has passed                                                              |
| `aiowc_rma_reminders` | Writes once to the customer when a request waits for 3 days, and once to the shop when an approved parcel was not sent for 5 days |

## Entitlement limits {#entitlement-limits}

The `returns-advanced` entitlement gates the module as a whole. The return and ship-back windows are shop
settings, not licence limits, and no cap on requests is implemented.

## Related documentation {#related-documentation}

- [Module Architecture](/reference/architecture)
