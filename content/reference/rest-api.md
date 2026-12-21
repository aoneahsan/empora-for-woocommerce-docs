---
id: rest-api
title: "Internal REST routes: dashboard and plugin"
sidebar_label: "REST API"
description: "The Empora dashboard's own account routes and the plugin's internal aiowc/v1 REST namespace, for reference, and where the public API for your scripts lives."
keywords:
  - empora rest api
  - woocommerce plugin rest
  - laravel api
  - empora public api
sidebar_position: 3
---

# REST API

Empora exposes two REST surfaces: the **backend account/billing API** (Laravel) and the **plugin's internal REST namespace** (WordPress).

:::note Audience
These are reference notes for developers and integrators. Day-to-day store management does not require calling these directly — the admin UI and dashboard do it for you.
:::

## Backend account API (Laravel) {#backend-account-api-laravel}

Base URL: `https://empora-api.aoneahsan.com/api`. All routes are versioned under `v1`.

:::tip For your own scripts, use the public API
The routes in this section serve the Empora dashboard and need the dashboard's own sign-in. To read your
licences, sites, plan and store connections from a script, an assistant or your own server, use the
[public API](../developers/api.md) with an [access key](../developers/access-keys.md). It is documented route by
route, described in OpenAPI, and reaches only what the key was given.
:::

### Auth {#auth}

You sign in to the dashboard with Google; there is no email and password sign-in.

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/v1/auth/google` | Sign in with Google. |
| `POST` | `/v1/auth/logout` | End this sign-in. |
| `GET` | `/v1/auth/user` | Current user profile. |
| `PATCH` | `/v1/auth/user` | Update profile. |

### Licences (account-scoped, token required) {#licenses-account-scoped-token-required}

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/v1/user/licenses` | List your licences. |
| `GET` | `/v1/user/licenses/{id}` | One licence + connected sites. |
| `POST` | `/v1/user/licenses/{id}/deactivate-site` | Release a connected site. |

### Subscription (token required) {#subscription-token-required}

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/v1/user/subscription` | Current subscription state — plan, status and renewal date. |

:::note Checkout uses the Empora account site
This plugin REST namespace does not take payments. Buy a plan through the [Empora pricing page](/pricing),
which opens Polar's hosted checkout. The subscription endpoint above reports your account's resulting plan
and status so you can check what a licence is entitled to.
:::

### Updates & health {#updates--health}

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/v1/updates/check` | Premium plugin update check. |
| `GET` | `/health` | Liveness. |
| `GET` | `/health/detailed` | Detailed health (rate-limited). |

The **plugin-facing license endpoints** (`/v1/licenses/activate`, `/validate`, `/deactivate`) are documented separately in the [Licence API reference](/reference/license-api).

## Plugin internal REST (WordPress) {#plugin-internal-rest-wordpress}

Inside WordPress the plugin registers routes under the **`aiowc/v1`** namespace. Each enabled module contributes its own endpoints, consumed by the React admin. For example, the Email Automation module exposes routes such as:

```
GET    /wp-json/aiowc/v1/email-automation/overview
GET    /wp-json/aiowc/v1/email-automation/templates
POST   /wp-json/aiowc/v1/email-automation/templates
GET    /wp-json/aiowc/v1/email-automation/workflows
POST   /wp-json/aiowc/v1/email-automation/workflows/{id}/toggle
POST   /wp-json/aiowc/v1/email-automation/send-test
GET    /wp-json/aiowc/v1/email-automation/diagnostics
```

These internal routes use WordPress nonce/cookie authentication and `manage_woocommerce` capability checks. They exist to serve the admin UI; the exact set depends on which modules are enabled.

## Related {#related}

- [Empora for developers](../developers/index.md): the public API, assistants, webhooks and two-factor sign-in
- [Licence API](/reference/license-api)
- [Architecture](/reference/architecture)
