---
id: product-options
title: "Product Options: reusable option sets"
sidebar_label: "Product Options"
description: "One option set, such as Engraving or Framing, attached to many products, categories or tags, with conditional fields, uploads and fixed or formula prices."
keywords:
  - woocommerce product options
  - option sets
  - configurable products
  - formula pricing
format: md
---
## Overview {#overview}

Product Options puts choices and questions on the product page: initials to engrave, a frame, a delivery date, a picture to print. You group them into **option sets**, such as "Engraving" or "Gift wrapping", and choose where each set shows: one product, a category, a tag, or every product.

A set is edited in one place. A new option in a set appears on every product the set shows on. Where [Product Add-Ons](/modules/reference/addons) defines each input for itself, an option set is one bundle for many products.

An option can cost nothing, a fixed amount or a percentage of the product's price. It can be required, have limits, and show only after a certain answer to another option.

## Availability {#availability}

| Item            | Value                                                          |
| --------------- | ---------------------------------------------------------------- |
| Module key      | `product_options`                                               |
| Tier            | Premium                                                         |
| Entitlement key | `product_options`                                               |
| Admin tab       | `product-options`                                               |
| Enabled option  | `aiowc_module_enabled_product_options` (off until turned on)    |
| REST namespace  | `aiowc/v1`                                                      |

Enabling the module creates the three tables below and schedules the file cleanup job.

`registerHooks()` performs no licence check of its own; the module registry applies the entitlement gate centrally before calling it.

## Set it up {#set-it-up}

1. Open **Product Options** and choose **Create Option Set**. Give it a name, set **Status** to **Active**, and choose **Create**. Shoppers read the name above the options, and the description under it when you write one.
2. Under **Options**, choose **Add option**. Do this once for each choice or question. Each option is saved by itself.
3. Under **Where each set shows**, choose **Add a place** and pick a product, a category, a tag, or **Every product**.

Shoppers see a set only when it is active and has a place. A change to an option reaches shoppers as soon as you save it.

## Settings {#settings}

Two store-wide upload settings live in one bundle in the option `aiowc_popt_settings`, seeded on first load:

| Key                 | Default | What it does                                                                                            |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `max_upload_mb`     | `5`     | The largest file a shopper may upload, 1–50 MB. An option can set a smaller limit of its own.            |
| `allow_pdf_uploads` | `true`  | Whether PDF is on the accepted list alongside the image types.                                          |

On the screen they are **Largest file a shopper may upload (MB)** and **Accept PDF uploads**, under **Product options settings** at the foot of the page. The route is `/product-options/settings`. See [Uploads](#uploads) for the two filters that come after them.

## Option sets {#option-sets}

| Field               | Meaning                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| `name`, `slug`      | What the set is called, and its stable identifier. Shoppers read the name.                  |
| `description`       | A line under the name. Shoppers read it.                                                    |
| `priority`          | A number kept with the set. The order on the page comes from the priority of each place.    |
| `status`            | `draft`, `active` or `archived`. **A new set is `draft` by default.** Only `active` shows.  |
| `fields`            | The options of the set, stored as JSON.                                                     |
| `conditional_logic` | Rules that show or hide the whole set, stored as JSON. Set through the REST API only.       |

You can edit, duplicate and delete a set from the list. A copy has the same options, starts as a draft, and has no place yet.

## Options {#options}

The **Options** list holds every option of every set, in the order shoppers see them. **Move up** changes the order. With more than one set, you can filter the list by set.

| Field           | What to enter                                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Option set**  | The set it belongs to. Change it to move the option to another set.                                                           |
| **Label**       | What the shopper reads.                                                                                                       |
| **Type**        | **Checkboxes**, **Radio buttons**, **Dropdown**, **Text**, **Long text**, **Number**, **Date**, **Colour** or **File upload**. |
| **Placeholder** | For text, long text and number.                                                                                               |
| **Help text**   | One line under the label.                                                                                                     |
| **Choices**     | For checkboxes, radio buttons and dropdown: at least one, each with its own cost.                                             |
| **Costs**       | **Nothing extra**, **A fixed amount** or **A percentage of the price**, with **How much**.                                    |
| **Required**    | The product cannot go in the cart without an answer.                                                                          |

Some types have limits of their own:

- **Text** and **Long text:** **Fewest characters** and **Most characters**. Without a limit, text takes up to 255 characters and long text up to 1,000.
- **Number:** **Smallest number** and **Largest number**. Without a smallest number, a number below zero is refused.
- **File upload:** **Files allowed** (**Pictures**, **PDF**) and **Largest file**. The upload limit in the settings still counts.

You can rename a choice at any time. Its stored value stays, so conditions and carts that are already filled still find it.

Deleting an option takes it off the product page. Orders already placed keep the answers.

### Show it only sometimes {#show-it-only-sometimes}

Switch on **Show it only sometimes** to make an option wait for the answer to another option of the same set.

1. Choose **Show this option** or **Hide this option**.
2. Choose whether every line below must be true, or one of them.
3. Add a condition: the other option, how it is compared, and the answer. The comparisons are **is**, **is not**, **contains**, **is more than**, **is less than**, **is filled in** and **is empty**.

**Is more than** and **is less than** work on numbers and dates. Write a date like `2027-03-15`.

An option that is hidden is not required, not charged and not stored.

The form refuses a condition that can never come true, an option that depends on itself through others, and deleting or moving an option that another one depends on. It says which option is in the way.

A condition can look only at other options. It cannot look at a variation, the customer's role or the cart.

## What the shopper sees {#what-the-shopper-sees}

The options stand above the add-to-cart button. A line under them adds up what the chosen options cost.

A required option that is empty, or text that is too short, is marked before the page is sent. A colour counts only once the shopper has opened it, so an untouched colour is neither charged nor stored.

The cart, the checkout and the order list the answers under the product. The order screen also shows the price difference and links to uploaded files. Two copies of a product with different answers are two lines in the cart.

## Assignments {#assignments}

**Where each set shows** lists the places. Over the API a place is called an assignment.

| On the screen     | `target_type` | Shows the set on                |
| ----------------- | ------------- | ------------------------------- |
| **One product**   | `product`     | That product.                   |
| **A category**    | `category`    | Every product in the category.  |
| **A tag**         | `tag`         | Every product carrying the tag. |
| **Every product** | `all`         | Every product.                  |

A category covers the products assigned to it directly. A product that is only in a subcategory needs a place for that subcategory.

When several sets reach one product, the place with the lowest **Priority** comes first. A set that reaches a product through two places shows once.

Removing a place leaves the set itself as it is.

## Field validation {#field-validation}

The browser checks the answers first, and your server checks each one again when the product is added to the cart. A refusal names the option.

The form writes the rules for required, characters, numbers and files. A regular expression, a `pattern`, can be added through the REST API. The form leaves such a rule in place. A pattern without delimiters is given them, so a plain expression works as written.

## Pricing {#pricing}

| Type      | On the screen                 | Effect                                    |
| --------- | ----------------------------- | ----------------------------------------- |
| `fixed`   | **A fixed amount**            | Adds the amount.                          |
| `percent` | **A percentage of the price** | Adds a percentage of the product's price. |
| `formula` | REST API only                 | Works out an arithmetic expression.       |

Use a minus for a choice that costs less. The amount is added to the price of one product, so it counts again for each product bought.

The page shows the price as the shopper chooses. The server works it out again from the stored option, so a changed form cannot set a price.

A formula may use the placeholders `{base_price}`, `{value}` and `{qty}`, and the operators `+`, `-`, `*`, `/` with parentheses. `{value}` and `{qty}` both stand for the number the shopper entered. An answer that is not a number counts as `0`, and so does a division by zero. The module reads the formula itself and accepts nothing but numbers, those operators and parentheses, so a formula cannot run code. The form shows an option with a formula as **By a formula** and keeps it when you save.

## Uploads {#uploads}

A shopper sends the file from the product page, before adding the product to the cart. Uploads accept `image/jpeg`, `image/png`, `image/gif` and `image/webp`, plus `application/pdf` while `allow_pdf_uploads` is on, up to `max_upload_mb` (**5 MB** by default). The list and the limit then pass through `aiowc_product_options_allowed_mime_types` and `aiowc_product_options_max_upload_bytes`, so a snippet can adjust either.

A file belongs to the visit it was sent in and is attached to the order at checkout. A file that no order claims within 24 hours is deleted by the cleanup job.

## Admin screen {#admin-screen}

The **Product Options** screen is one page:

- **Option sets:** create, edit, duplicate and delete, with a filter by status.
- **Options:** every option of every set.
- **Where each set shows:** the places.
- **Product options settings:** the upload limit and PDF.

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1` and answer with the `{ success, data, message }` envelope.

| Method             | Path                                          | Purpose                                                 | Permission           | Required args                                   |
| ------------------ | --------------------------------------------- | ------------------------------------------------------- | -------------------- | ----------------------------------------------- |
| GET                | `/product-options/option-sets`                | The option sets, a page at a time.                      | `manage_woocommerce` | –                                               |
| POST               | `/product-options/option-sets`                | Create an option set.                                   | `manage_woocommerce` | `name`                                          |
| PATCH / PUT / POST | `/product-options/option-sets/{id}`           | Update a set.                                           | `manage_woocommerce` | `id`                                            |
| DELETE             | `/product-options/option-sets/{id}`           | Delete a set and its places.                            | `manage_woocommerce` | `id`                                            |
| POST               | `/product-options/option-sets/{id}/duplicate` | Copy a set, with its fields.                            | `manage_woocommerce` | `id`                                            |
| GET                | `/product-options/assignments`                | The places, a page at a time.                           | `manage_woocommerce` | –                                               |
| POST               | `/product-options/assignments`                | Add a place.                                            | `manage_woocommerce` | `option_set_id`, `target_type`                  |
| PATCH / PUT / POST | `/product-options/assignments/{id}`           | Change a place.                                         | `manage_woocommerce` | `id`                                            |
| DELETE             | `/product-options/assignments/{id}`           | Remove a place.                                         | `manage_woocommerce` | `id`                                            |
| POST               | `/product-options/upload`                     | Upload a file for a file option.                        | Upload check         | `product_id`, `option_set_id`, `field_key`, file |
| DELETE             | `/product-options/upload/{fileId}`            | Discard an upload before checkout.                      | Upload check         | `fileId`                                        |
| GET                | `/product-options/settings`                   | The settings bundle, coerced and bounded.               | `manage_woocommerce` | –                                               |
| POST / PUT / PATCH | `/product-options/settings`                   | Write only the keys sent; answers with what was stored. | `manage_woocommerce` | –                                               |

## WooCommerce integration {#woocommerce-integration}

| Hook                                          | What the module does                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------- |
| `woocommerce_before_add_to_cart_button`       | Draws the option fields on the product page.                           |
| `woocommerce_add_to_cart_validation`          | Refuses the add when a required field is empty or a rule fails.        |
| `woocommerce_add_cart_item_data`              | Captures the answers into the cart item.                               |
| `woocommerce_cart_item_key`                   | Makes the answers part of the cart item's identity, so two differently configured copies of one product stay separate lines. |
| `woocommerce_before_calculate_totals`         | Applies the pricing.                                                   |
| `woocommerce_get_item_data`                   | Shows the answers in the cart and at checkout.                         |
| `woocommerce_checkout_create_order_line_item` | Writes the answers onto the order line.                                |
| `woocommerce_checkout_order_processed`, `woocommerce_store_api_checkout_order_processed` | Attaches the uploaded files to the order, from the classic checkout and the Checkout block. |
| `woocommerce_before_order_itemmeta`           | Shows it on the admin order screen.                                    |
| `wp_enqueue_scripts`                          | Loads the option-field assets.                                         |

## Database schema {#database-schema}

| Table                                    | Holds                                                                                                          |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `{prefix}aiowc_option_sets`              | The set: name, slug, description, priority, status, and its fields and conditional logic as JSON.  |
| `{prefix}aiowc_option_set_assignments`   | Which sets reach which targets: the set, the target type and id, a priority.                                    |
| `{prefix}aiowc_uploaded_files`           | Files awaiting an order: the file id, the session, the set and field, the original name, size and MIME type, the claiming order, and an expiry. |

The `fields` and `conditional_logic` columns are MySQL `JSON`, so this module needs a database that supports that type.

## Background jobs {#background-jobs}

| Hook                                  | Work                                                                        |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| `aiowc_product_options_file_cleanup`  | Once a day, deletes uploaded files that no order claimed within 24 hours. |

## Action hooks for integrators {#action-hooks-for-integrators}

| Hook                                        | Purpose                                                        |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `aiowc_product_options_max_upload_bytes`    | Filter: the upload size limit in bytes, after `max_upload_mb`. |
| `aiowc_product_options_allowed_mime_types`  | Filter: the accepted MIME types.                               |
| `aiowc_product_options_set_created`         | An option set is created.                                       |
| `aiowc_product_options_set_updated`         | An option set is updated.                                       |
| `aiowc_product_options_set_deleted`         | An option set is deleted.                                       |
| `aiowc_product_options_set_duplicated`      | An option set is copied.                                        |
| `aiowc_product_options_assignment_created`  | A place is added. Changing a place does not fire it.             |
| `aiowc_product_options_assignment_deleted`  | A place is removed.                                             |
| `aiowc_product_options_delete_file`         | Filter: return true when your own code has deleted an unclaimed file. |
| `aiowc_track_event`, `aiowc_capture_error`  | Module lifecycle events and caught errors.                       |

## Entitlement limits {#entitlement-limits}

`product_options` is an on/off grant with no cap on the number of sets, fields or assignments.

## Health check {#health-check}

The module reports a warning when its tables are missing, and otherwise reports that it is functioning normally. A disabled module reports that it is disabled.

## Known gaps {#known-gaps}

- **A new option set is a draft, and a draft does not show.** Make it active and give it a place.
- Formula prices, patterns and conditions for a whole set are set through the REST API only.
- Conditions look only at other options of the same set.
- Picture types other than the four listed can be added only with the filter.
- Two modules can put inputs on the same product: this one and [Product Add-Ons](/modules/reference/addons). They keep separate tables, separate screens and separate order data, and nothing warns you that both are on.
