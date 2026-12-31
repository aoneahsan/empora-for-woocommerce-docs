---
id: popups
title: "Popups & Exit-Intent Builder"
description: "Show storefront popups that collect an email address, hand over a coupon, count down, ask a question or play a video, and count what visitors do."
keywords:
  - woocommerce popups
  - exit intent
  - popup targeting
  - conversion tracking
format: md
---
## Goal {#goal}

Show a popup on the storefront, let it do one job, and count whether it worked. A popup can say something,
collect an email address, hand over a coupon, count down to a moment, ask one question or play a video.
Every showing and every action on it is counted, and two versions of the text can run against each other.

## Tier and entitlement {#tier-and-entitlement}

| Field           | Value        |
| --------------- | ------------ |
| Tier            | Premium      |
| Entitlement key | `popups`     |
| Admin tab       | `popups`     |
| Module key      | `popups`     |
| Settings prefix | `aiowc_pop_` |

Hooks register only when `aiowc_module_enabled_popups` is true and the licence permits the `popups`
entitlement.

## What the code does {#what-the-code-does}

- Popup records with a name, one of seven types, content, a look, a trigger and a status. A new popup is a
  `draft` and shows to nobody until you activate it.
- Six triggers: `exit_intent`, `time_delay`, `scroll_depth`, `click`, `page_load` and `inactivity`. A delay
  and an inactivity window carry seconds, a scroll depth carries a percentage.
- A check before a popup goes live. Saving an active popup or activating one is refused, with a sentence that
  says why, when a part it needs is missing, its countdown has passed or its coupon does not exist.
- One popup at a time. A second one waits, and a popup never opens over another open dialogue.
- Cart and checkout pages stay free of popups while that setting is on.
- Counting. A showing counts when the popup is in view in the tab the visitor is looking at. Only the first
  action in a showing counts.
- A second version of the text, tested against the first. A daily job picks the winner.

## The seven types {#the-seven-types}

Every type needs a heading. For a survey, the heading is the question.

| Type           | What else it needs                                                  | What the shopper can do                                                                     |
| -------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Announcement   | Nothing. A button is optional                                       | Read it, or follow the button                                                               |
| Email capture  | A button text. A coupon code is optional                            | Leave an email address. With a coupon, the code appears and is also sent by email           |
| Discount offer | A coupon code and a button text                                     | Press the button to put the code in the cart, or copy the code                              |
| Exit offer     | Nothing. A button and a coupon code are optional                    | Follow the button. With a coupon, the code goes in the cart first                           |
| Countdown      | **Counts down to**, a date and time in the time zone of your shop   | Watch the time run down, or follow the button. The popup closes and stops by itself at zero |
| Survey         | At least two answers and a button text                              | Send one answer                                                                             |
| Video          | A YouTube or Vimeo page, or a video file (mp4, m4v, webm, ogv, mov) | Press play. Nothing is loaded from YouTube or Vimeo before that                             |

A survey keeps 12 different answers at most. A coupon code can be any coupon in your shop. A button on an
announcement, exit offer, countdown or video also needs an address in **Button goes to**.

When the cart is empty, a coupon waits. It goes in with the first product it works for.

## Make a popup {#make-a-popup}

1. Open **Popups** and choose **Create Popup**.
2. Give it a **Name** and a **Type**. The form then asks for what that type needs.
3. Write the **Heading** (190 characters at most) and the **Text**. A button holds 60 characters.
4. Pick a **Look**: Minimal, Dark, Sale, or Bar at the top. The bar is a strip above the page and does not
   take the focus. The other three open as a dialogue.
5. Pick a **Trigger**: On page load, After a delay (seconds), Scroll depth (percent), Exit intent, After
   inactivity (seconds) or On click. Set the **Trigger value** where the trigger has one.
6. Save it, then choose **Activate** in its row. **Pause** takes it off the storefront again.

Exit intent needs a mouse, so it never opens a popup on a phone. A click trigger leaves links and submit
buttons alone.

## What the shopper sees {#what-the-shopper-sees}

- A dialogue closes with its close button, with Escape, or with a click outside it.
- After a popup was shown, it stays away for **Wait between showings (days)**. One visit shows no more
  popups than **Most popups in one visit** allows.
- An email capture with a coupon shows the code on the page and sends it to the address. One address gets
  that email once a day at most for each popup.
- The popup tells people that every email has a link to stop them.

An address collected here goes to [Klaviyo](/modules/reference/klaviyo) when that module is on and set up.
The addresses are also part of WordPress's own export and erase tools for personal data.

## Try a second version {#try-a-second-version}

Choose **Try a second version** in the popup's row, give it a **Name** and a **Text**, and press
**Add version**. Half the visitors see each version. Everything but the text stays the same, and a visitor
keeps the version they saw first for the visit.

A daily job ends the test when the leading version has at least 100 showings and the difference reaches a
confidence of 0.95. Two versions run at most, so a third is refused until the test has ended.

## Settings {#settings}

Read through `ModuleSettings` with the `aiowc_pop_` prefix; defaults are `PopupsModule::DEFAULTS`. They are
on the **Settings** tab of the **Popups** screen.

| Label                                    | Setting                    | Default | Meaning                                                 |
| ---------------------------------------- | -------------------------- | ------- | ------------------------------------------------------- |
| Show popups on the storefront            | `enable_popups`            | `true`  | Master switch                                           |
| Stay out of the way on cart and checkout | `disable_on_cart_checkout` | `true`  | Shows no popup on cart and checkout pages               |
| Show popups on phones and tablets        | `enable_mobile_popups`     | `true`  | Whether popups show on mobile devices                   |
| Wait between showings (days)             | `frequency_days`           | `7`     | Days before the same visitor sees a popup again, 1–365  |
| Most popups in one visit                 | `max_popups_per_session`   | `1`     | Cap on popups in one visit, 1–10                        |

## Admin screen {#admin-screen}

Admin tab `popups`, with two tabs of its own.

**Popups** lists every popup with its status and, for the last 30 days, how often it was shown and acted on.
Each row can be edited, activated, paused or deleted. Deleting a popup deletes its figures too. The email
addresses it collected stay.

**Results** in a row shows Shown, Acted on, Rate and Closed. A survey adds its answers with a count for each,
an email capture adds its 50 newest addresses, and a test adds the figures of both versions.

**Settings** holds the five values above.

### Targeting rules {#targeting-rules}

The form has no fields for targeting. A popup made there can show on every page. Rules are set through the
REST API, in `rules`, and are checked on your server:

| Group           | Matches                                          |
| --------------- | ------------------------------------------------ |
| `pages`         | Part of the page address                         |
| `devices`       | The visitor's device                             |
| `user_roles`    | The role of the signed-in visitor                |
| `exclude_paths` | Paths that never show it. These always win       |

A `categories` group is stored as well, but a popup that carries one is not shown on the storefront. Leave it
out.

## Database schema {#database-schema}

Created by `Schema/PopupsSchema.php` at schema version `1.1.0`.

| Table                             | Holds                                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------------ |
| `{prefix}aiowc_popups`            | The popup itself: `name`, `popup_type`, `content`, `design`, `triggers`, `rules`, `status` |
| `{prefix}aiowc_popup_displays`    | One row per display, used for the counts                                                   |
| `{prefix}aiowc_popup_conversions` | One row per action, with its type and, where there is one, the address or the answer       |
| `{prefix}aiowc_popup_ab_tests`    | The versions of a popup, with the time each one ended                                      |

`content`, `design`, `triggers` and `rules` are stored as JSON text.

## REST endpoints {#rest-endpoints}

Namespace `aiowc/v1`. All responses use the shared envelope.

### Management {#management}

Permission: manage.

| Method             | Path                     | Purpose                                                         | Required args        |
| ------------------ | ------------------------ | --------------------------------------------------------------- | -------------------- |
| GET                | `/popups`                | List popups, filterable by `status` and `popup_type`, paginated | —                    |
| POST               | `/popups`                | Create a popup                                                  | —                    |
| PUT / PATCH / POST | `/popups/{id}`           | Update a popup                                                  | `id`                 |
| DELETE             | `/popups/{id}`           | Delete a popup                                                  | `id`                 |
| POST               | `/popups/{id}/ab-test`   | Add a second version; answers 409 while two are running         | `id`, `variant_name`, `variant_content` |
| GET                | `/popups/{id}/analytics` | Figures of the last 30 days, answers, addresses and versions    | `id`                 |
| GET / PATCH / PUT / POST | `/popups/settings` | Read and write the module settings | — |

### Storefront {#storefront}

| Method | Path                   | Purpose                                                   | Required args                         | Permission               |
| ------ | ---------------------- | --------------------------------------------------------- | ------------------------------------- | ------------------------ |
| GET    | `/popups/active`       | Popups for the current `url`, `post_id`, `device` and `session_id` | —                            | Rate-limited public read |
| POST   | `/popups/{id}/display` | Log a display                                             | `id`, `session_id`                    | Public write check       |
| POST   | `/popups/{id}/convert` | Log an action: `signup`, `answer`, `coupon`, `click` or `play` | `id`, `session_id`, `conversion_type` | Public write check |
| POST   | `/popups/{id}/coupon`  | Put the popup's coupon in the visitor's cart              | `id`, `session_id`                    | Public write check       |

## WordPress and WooCommerce integration {#wordpress-and-woocommerce-integration}

| Hook                      | Effect                                                             |
| ------------------------- | ------------------------------------------------------------------ |
| `wp_enqueue_scripts`      | Loads the popup script and styles, with the settings and the words |
| `woocommerce_add_to_cart` | Applies a coupon that was waiting for the first product            |

The module registers no shortcode and no block. It does not touch orders or products.

### Emitted action {#emitted-action}

| Action                         | Fired when                                                                                                 |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `aiowc_popup_converted`        | A visitor acts on a popup; receives the popup ID, the type, its data, the session ID and the user ID       |
| `aiowc_popup_ab_winner_picked` | The daily job selects a winning version; receives the popup ID and the winning version ID                   |

## Background jobs {#background-jobs}

Both run on the WordPress cron scheduler, daily.

| Hook                     | Purpose                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| `aiowc_popups_cleanup`   | Prunes display rows older than 30 days. The retention window is a constant, not a setting |
| `aiowc_popups_ab_winner` | Ends a running test once the leader has 100 showings and reaches 0.95 confidence          |

## Entitlement limits {#entitlement-limits}

The `popups` entitlement gates the module as a whole. The per-visitor caps — `frequency_days` and
`max_popups_per_session` — are settings, not licence limits, and the module imposes no cap on how many
popups may exist.

## Related documentation {#related-documentation}

- [Module Architecture](/reference/architecture)
