---
id: invoicing
title: "PDF Invoices & Packing Slips"
description: "Number and store an invoice or packing slip for every WooCommerce order from a template, and link customers to it from order emails and from My Account."
keywords:
  - woocommerce pdf invoice
  - packing slip
  - invoice numbering
  - order documents
format: md
---
## Overview {#overview}

The Invoicing module numbers and stores documents for an order — an invoice, a credit note, a packing slip or a delivery note — built from a template, and gives the customer a link to the invoice from the order emails and from My Account. Store staff generate, list, view and delete documents from the admin screen.

It is for stores that need a numbered document per order with their own company details, tax number and layout on it.

## What the module produces {#what-the-module-produces}

A document opens as a **PDF**, drawn on your own server with Dompdf, which ships with the premium build. Customers open it from My Account and the order emails, and staff from the Invoices tab and the order screen. It shows your logo, address and tax number, the items, shipping, tax and total, and the date it was issued.

A document with text in Arabic, Urdu, Hebrew, Hindi or another Indian script, Thai, Chinese, Japanese or Korean opens as a web page instead, because the PDF fonts cannot set those scripts correctly. The browser prints it or saves it as a PDF with the right letters.

An HTML copy of each document is kept in `wp-content/uploads/aiowc-invoices/`. The folder is closed with an `.htaccess` file, and the file names cannot be guessed, so the copies stay private on servers that ignore `.htaccess` as well.

## Availability {#availability}

| Item            | Value                                                  |
| --------------- | ------------------------------------------------------ |
| Module key      | `invoicing`                                            |
| Tier            | Premium                                                |
| Entitlement key | `invoicing`                                            |
| Admin tab       | `invoicing`, under **Operations**                      |
| Enabled option  | `aiowc_module_enabled_invoicing` (off until turned on) |
| REST namespace  | `aiowc/v1`                                             |

Enabling the module creates the two tables below, seeds the defaults and schedules the two jobs.

## Settings {#settings}

Stored in the bundled option row `aiowc_inv_settings`; legacy per-key options `aiowc_inv_<key>` are migrated on first read.

| API name            | Stored key            | Default    | Meaning                                                                                    |
| ------------------- | --------------------- | ---------- | ------------------------------------------------------------------------------------------ |
| `companyName`       | `company_name`        | site title | Company name printed on the document.                                                      |
| `companyAddress`    | `company_address`     | empty      | Company address block.                                                                     |
| `companyLogoUrl`    | `company_logo_url`    | empty      | Logo shown on the document.                                                                |
| `taxNumber`         | `tax_number`          | empty      | Tax or VAT registration number.                                                            |
| `invoicePrefix`     | `invoice_prefix`      | `INV-`     | Prefix on generated numbers.                                                               |
| `nextInvoiceNumber` | `next_invoice_number` | `1`        | The next sequence number.                                                                  |
| `templateId` | `template_id` | `0` | A template of your own from the templates table; `0` means the built-in document. |
| `autoAttachEmail`   | `auto_attach_email`   | `true`     | Whether a link to the invoice is added to customer order emails.                           |
| `paperSize` | `paper_size` | `a4` | Paper size of the PDF, A4 or US Letter. |

## Admin screens {#admin-screens}

The **Invoices** tab has two sub-tabs:

| Sub-tab      | What it offers                                                                    |
| ------------ | --------------------------------------------------------------------------------- |
| **Invoices** | The invoice list with its filters, generation for an order, viewing and deletion. |
| **Settings** | A form over the company details, numbering and email settings above.              |

The WooCommerce order screen has an invoicing box as well. It lists the documents of the order, opens them, and generates any of the four types.

## REST API endpoints {#rest-api-endpoints}

All routes are on `aiowc/v1`. "Manage" means `manage_woocommerce` plus a REST nonce on cookie-authenticated requests.

| Method             | Path                                | Purpose                                                                             | Required args | Permission |
| ------------------ | ----------------------------------- | ----------------------------------------------------------------------------------- | ------------- | ---------- |
| POST | `/invoicing/generate` | Generate a document for an order; `type` selects invoice, credit note, packing slip or delivery note. | `order_id` | Manage |
| GET                | `/invoicing/invoices`               | List documents; accepts `page`, `per_page`, `type`, `status`, `order_id`, `search`. | –             | Manage     |
| GET                | `/invoicing/invoices/{id}`          | Read one document record.                                                           | `id`          | Manage     |
| DELETE             | `/invoicing/invoices/{id}`          | Delete the record and its stored file.                                              | `id`          | Manage     |
| GET | `/invoicing/invoices/{id}/download` | Return the document: `html`, and `pdf` in base64, or `null` when it opens as a web page. | `id` | See below |
| GET                | `/invoicing/overview`               | Counts for the admin overview.                                                      | –             | Manage     |
| GET                | `/invoicing/settings`               | Read the settings above.                                                            | –             | Manage     |
| PUT / PATCH / POST | `/invoicing/settings`               | Update the settings above.                                                          | –             | Manage     |

The download route has its own check: a user with `manage_woocommerce` is allowed; otherwise the caller must be signed in, the invoice must exist, and its order must be the caller's own. An anonymous caller is refused with 401, a missing invoice with 404, and an invoice on someone else's order with 403.

## WooCommerce integration {#woocommerce-integration}

| Hook                                          | What the module does                                                                          |
| --------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `woocommerce_email_after_order_table`         | Adds an invoice link to customer order emails, in both HTML and plain text.                   |
| `woocommerce_my_account_my_orders_actions`    | Adds an invoice action button to the My Account orders list.                                  |
| `woocommerce_order_details_after_order_table` | Shows an invoice download section on the order detail page, only to the order's own customer. |
| `template_redirect`                           | Serves `?aiowc_invoice=<id>&key=<order key>`.                                                 |

The email link is added only when `autoAttachEmail` is on, only to customer-facing mail (never the admin copy), and only for the completed, processing, invoice and on-hold customer emails. It links to the first non-cancelled document of type `invoice` for that order.

The public view path takes the invoice id and the WooCommerce order key. The order key is treated as the credential and compared with `hash_equals`; a caller with `manage_woocommerce` or the order's own customer is allowed. A missing invoice or order is a 404.

## Database schema {#database-schema}

| Table                             | Holds                                                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `{prefix}aiowc_invoices`          | One row per document: order, number, type, status, stored file path, total, tax total, currency, issue date. |
| `{prefix}aiowc_invoice_templates` | Document templates.                                                                                          |

## Background jobs {#background-jobs}

Both are Action Scheduler recurring actions in the `aiowc-invoicing` group.

| Hook                         | Interval | Work                                                                                                   |
| ---------------------------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `aiowc_invoice_cleanup`      | Weekly   | Deletes documents older than 365 days. The retention period is fixed in the job, not a setting.        |
| `aiowc_invoice_number_reset` | Daily    | Once per calendar year, prefixes the invoice prefix with the new year and resets the next number to 1. |

An invoice is generated automatically when an order moves to processing or completed, unless it already has one. This follows the `autoAttachEmail` setting: with it off, invoices are made only when someone asks for them.

## Entitlement limits {#entitlement-limits}

`invoicing` is an on/off grant with no licence-side cap on the number of documents. Retention is bounded by the cleanup job's fixed 365 days.

## Health check {#health-check}

The module reports a warning when its tables are missing, when WooCommerce is inactive, or when the invoice storage directory is not writable, and otherwise reports that it is functioning normally.
