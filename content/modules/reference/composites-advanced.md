---
id: composites-advanced
title: "Composite Products (Advanced)"
description: "Build one WooCommerce product from chosen parts: components with quantity limits, allowed products and dependencies, each choice priced onto the order line."
keywords:
  - woocommerce composite products
  - configurable products
  - product builder
  - component pricing
format: md
---
## Overview {#overview}

The Composites module sells one product that a shopper puts together from parts. You name the parts, say which products fit each one, and choose how the price is worked out. The shopper picks on the product page, sees the price of the whole choice, and can save it as a link when you allow that.

It is for goods made to a choice: a bike built from a frame, wheels and a saddle, a hamper filled from a fixed list, a machine with required and optional parts.

The parts are ordinary WooCommerce products. Each one keeps its own price and its own stock.

## Availability {#availability}

| Item            | Value                                                            |
| --------------- | ---------------------------------------------------------------- |
| Module key      | `composites-advanced`                                            |
| Tier            | Premium                                                          |
| Entitlement key | `composites-advanced`                                            |
| Admin tab       | `composite`, under **Product Experience**                        |
| Enabled option  | `aiowc_module_enabled_composites-advanced` (off until turned on) |
| REST namespace  | `aiowc/v1`                                                       |

`registerHooks()` re-checks the entitlement and returns immediately when it is absent, and `onEnable()` does the same before creating tables. Uninstalling drops the three tables and deletes the settings row.

## Make a composite {#make-a-composite}

First create a simple product in WooCommerce and give it a price. This is the product shoppers open. Then go to **Composites** and choose **New composite**.

| Field                             | What to enter                                                                                            |
| --------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **Name**                          | The name of the composite, up to 190 characters.                                                         |
| **Sold as**                       | The WooCommerce product shoppers open. One product carries one composite.                                |
| **Price**                         | **The parts added up**, **One fixed price**, or **The parts, less a discount**.                          |
| **Fixed price**                   | Asked for with one fixed price.                                                                          |
| **Discount (%)**                  | Asked for with a discount.                                                                               |
| **Parts**                         | One row for each part: its name, **Products to choose from**, **Must be picked**, and **How many at most**. |
| **Let shoppers save what they made** | Shows **Save this kit** on the product page.                                                          |
| **Sell it**                       | Puts the composite on sale. Switched off, the composite is kept and shoppers do not see the parts.       |

Use **Add a part** for the next row. The form refuses a composite without a name or without a part, a part without a product, a product that only holds other products, and a second composite for the same product. A composite can go on sale only when its product is a simple product with a price.

Two rules have no field in the form and are set through the REST API: the smallest quantity of a part, and a part that depends on another part.

## What the shopper sees {#what-the-shopper-sees}

The parts stand above the add-to-cart button on the product page.

- Each part lists its products with their prices. With one fixed price, the parts show no prices.
- A part the shopper can leave out says "if you want".
- A number field appears where more than one of a part can be taken.
- A product that is out of stock is listed and cannot be picked.
- A running total follows the choice, first as "So far", then as "Your kit". It counts tax and currency as the cart does. With a discount it also shows what the parts cost one by one and what the shopper saves.
- While a required part is missing, the page names it ("Still to choose") and nothing goes in the cart. A refused add-to-cart keeps what was picked.

In shop and category lists, the product shows "From" and the price of the cheapest whole choice. With one fixed price, it shows that price.

The cart, the checkout and the order list the chosen products under the line. When the order takes stock, the stock of each part goes down by the number sold, and it comes back when WooCommerce restores the stock of the order.

### Save this kit {#save-this-kit}

**Save this kit** gives the shopper a link. Anybody who opens it finds the same choice on the product page and can change it or buy it. The link keeps the choice, not the price: the page shows the prices of that day. A product that has sold out or is no longer offered is left for the shopper to choose again.

## Settings {#settings}

The **Settings** tab has one switch. It is stored in the bundled option row `aiowc_cp_settings`.

| Stored key          | On the screen                         | Default | What it does                                                   |
| ------------------- | ------------------------------------- | ------- | -------------------------------------------------------------- |
| `enable_composites` | **Run the composite product builder** | `true`  | Shows the parts on product pages and opens the shopper routes. |

Switched off, the products sell as ordinary ones at their own price, the shopper routes are closed, and your composites and the kits shoppers saved are kept. The **Composite** tab leaves the product edit screen too. You can still work on your composites on the **Composites** screen.

## Pricing modes {#pricing-modes}

A composite carries a `pricing_mode`, a `base_price` and a `discount_percent`.

| Mode                | Total                                                         |
| ------------------- | ------------------------------------------------------------- |
| `fixed`             | `base_price`, whatever was picked.                            |
| `sum`               | The sum of each pick's unit price multiplied by its quantity. |
| `sum_with_discount` | That sum, less `discount_percent` of it.                      |

Anything other than `fixed` is treated as a sum; the discount is applied only for `sum_with_discount` and only when the percentage is above zero.

## Admin screens {#admin-screens}

### Plugin admin tab {#plugin-admin-tab}

The **Composites** screen has two tabs, **Composites** and **Settings**. The list shows the name, the parts and the status of each composite, **On sale** or **Off**. From there you create, edit and delete.

Deleting a composite makes its product an ordinary one again. The kits shoppers saved of it are deleted too.

### Product edit screen {#product-edit-screen}

The module adds a **Composite** tab to the WooCommerce product data panel. It holds the **Composite product?** checkbox and, on a marked product, a table of its parts to read (name, required, min and max, allowed products, depends on). **Manage Composites** opens the plugin screen, where the parts are changed.

You do not need the checkbox to start: creating a composite marks its product for you. Clearing the checkbox and saving the product takes the parts off the product page.

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1`.

| Method | Path                            | Purpose                                                                                                                     | Required args                | Permission              |
| ------ | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ----------------------- |
| GET    | `/composites`                   | List composites.                                                                                                            | –                            | Manage                  |
| POST   | `/composites`                   | Create a composite. Accepts `product_id`, `base_price`, `discount_percent`, `allow_save_config`, `is_active`, `components`. | `name`, `pricing_mode`       | Manage                  |
| GET    | `/composites/{id}`              | Read a composite with its components. Shoppers get a 404 for one that is off.                                                                                      | `id`                         | Open read, rate limited |
| PATCH  | `/composites/{id}`              | Change only what is sent.                                                                                     | –                            | Manage                  |
| DELETE | `/composites/{id}`              | Delete a composite, its parts and the kits saved of it.                                                                                                       | `id`                         | Manage                  |
| GET / PATCH / PUT / POST | `/composites/settings` | Read and write the module settings. | – | Manage |
| POST   | `/composites/{id}/configure`    | Validate a pick set and price it, without saving.                                                                           | `id`, `selections`           | Public write            |
| POST   | `/configurations/save`          | Save a pick set for the current user or guest session. Accepts `name` and answers with `link`.                                                      | `composite_id`, `selections` | Public write            |
| GET    | `/configurations/{share_token}` | Load a saved configuration by its share token, without whose it is.                                                                             | `share_token`                | Open read, rate limited |

Open reads are limited to 120 requests a minute per caller; public writes to 30 a minute and they require a REST nonce. A saved configuration is keyed by a unique share token, and belongs to a user id or a WooCommerce session id.

Both write routes read every price from the product. A price sent with a pick is ignored. `configurations/save` answers 403 when the composite does not let shoppers save, and 422 when the picks break a rule of a part.

## WooCommerce integration {#woocommerce-integration}

| Hook                                          | Priority | What the module does                                                                       |
| --------------------------------------------- | -------- | ------------------------------------------------------------------------------------------ |
| `woocommerce_before_add_to_cart_button`       | 10       | Shows the parts and the running total on a composite product.                              |
| `woocommerce_after_add_to_cart_button`        | 10       | Shows **Save this kit** when the composite allows it.                                      |
| `woocommerce_get_price_html`                  | 15       | Shows "From" and the cheapest whole choice in lists, or the fixed price.                   |
| `woocommerce_add_to_cart_validation`          | 10       | Refuses a missing part, a product the part does not offer, and one that is out of stock.   |
| `woocommerce_add_cart_item_data`              | 10       | Stores the picks and a snapshot of the composite on the cart item.                         |
| `woocommerce_get_cart_item_from_session`      | 10       | Restores them when the cart is rebuilt from the session.                                   |
| `woocommerce_before_calculate_totals`         | 30       | Works out the line price from the snapshot and the picks.                                  |
| `woocommerce_get_item_data`                   | 10       | Lists the chosen products under the cart and checkout line.                                |
| `woocommerce_checkout_create_order_line_item` | 10       | Writes the choice onto the order line.                                                     |
| `woocommerce_reduce_order_stock`              | 10       | Takes the sold parts out of stock.                                                         |
| `woocommerce_restore_order_stock`             | 10       | Puts them back.                                                                            |
| `woocommerce_product_data_tabs`               | 10       | Adds the Composite tab to the product data panel.                                          |
| `woocommerce_product_data_panels`             | 10       | Fills that tab.                                                                            |
| `woocommerce_process_product_meta`            | 10       | Saves the **Composite product?** checkbox.                                                 |

The cart reads only the product and the quantity of each pick and takes every price from the product, so a forged form cannot set a price.

The filter `aiowc_price_depends_on_choice` receives a boolean and the product, and is true for a composite. The plugin's pay-later and points lines stay away from such a product, because its own price is not what the shopper pays.

### Shortcode {#shortcode}

| Shortcode                    | Renders                                                                   |
| ---------------------------- | ------------------------------------------------------------------------- |
| `[aiowc_composite id="123"]` | The parts of one composite with an add-to-cart button. Renders nothing for an unknown composite or one that is off. |

## Database schema {#database-schema}

| Table                                | Holds                                                                                                                       |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `{prefix}aiowc_composites`           | Composite definitions: name, linked product, pricing mode, base price, discount, active flag.                               |
| `{prefix}aiowc_composite_components` | Components: required flag, min and max quantity, sort order, allowed product ids, optional dependency on another component. |
| `{prefix}aiowc_configurations`       | Saved pick sets with their user or session, share token, selections, name and total.                                        |

## Background jobs {#background-jobs}

The module registers none.

## Entitlement limits {#entitlement-limits}

`composites-advanced` is an on/off grant, checked when the module is enabled, again in `registerHooks()` and again in `onEnable()`. There is no licence-side cap on composites, components or saved configurations. The only per-composite limits are the component `min_quantity` and `max_quantity` values.

## Health check {#health-check}

The module reports a warning when its tables are missing or WooCommerce is inactive, and otherwise reports that it is functioning normally.
