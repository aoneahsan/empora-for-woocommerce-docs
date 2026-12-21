---
id: architecture
title: "How Empora is built: plugin, app, backend"
sidebar_label: "Architecture"
description: "How Empora fits together: the WordPress plugin with its module registry and React admin, the dashboard web app, and the Laravel backend for licences and bills."
keywords:
  - empora architecture
  - woocommerce plugin architecture
  - module registry
  - laravel license backend
sidebar_position: 2
---

# Architecture

Empora is a small ecosystem. This page explains how the pieces fit together so developers and technical store owners know what runs where.

## The three surfaces {#the-three-surfaces}

```mermaid
flowchart LR
  subgraph Store["Your WooCommerce site"]
    Plugin["Empora plugin\n(free core + premium modules)\nReact admin"]
  end
  subgraph Cloud["Hosted by Empora"]
    Web["Marketing + dashboard\nempora.aoneahsan.com"]
    API["Backend API\nLaravel + Nova\nlicense + billing"]
  end
  Plugin -- "license activate / validate (HTTPS)" --> API
  Plugin -- "premium update check (HTTPS)" --> API
  Web -- "auth, checkout, license mgmt" --> API
  User["Store owner"] --> Plugin
  User --> Web
```

You install only the **plugin**. The **web app** and **API** are hosted services.

## 1. The WordPress plugin {#1-the-wordpress-plugin}

The plugin (`empora-for-woocommerce`) is organised around a **module registry**:

- Each feature lives in its own module directory under `includes/Modules/` (82 modules).
- A module implements a common interface (`ModuleInterface` / `AbstractModule`) and is registered with the `ModuleRegistry`.
- Enabling a module (from the Modules grid) registers its hooks, REST routes, and front-end behaviour; disabling it unregisters them — cleanly, without deleting data.
- Settings for every module are stored behind one option (`aiowc_module_settings`).
- A **REST layer** (namespace `aiowc/v1`) exposes per-module endpoints that the React admin calls.
- A **Dashboard** with a config checker surfaces pending-setup items (`ok` / `todo`).
- A **License** client activates/validates against the backend and gates premium modules by entitlement.
- A premium **Updater** checks the backend for updates of the premium build.

The admin UI is a **React** application (built with Vite) embedded in the WordPress admin, talking to the plugin's REST endpoints.

## 2. The marketing + dashboard web app {#2-the-marketing--dashboard-web-app}

A **React 19 + Vite + TanStack Router** application (`empora.aoneahsan.com`) that serves:

- Marketing pages (home, features, pricing, changelog).
- Documentation and legal pages.
- A signed-in **dashboard** to manage your licence and connected stores.
- A tools page that links the free utilities on ZTools.

A **Capacitor** wrapper packages this same web build into an Android app (the Android project is committed; the app is a thin wrapper around the web experience).

Two of our own packages run inside it: [Strata Storage](/ecosystem/strata-storage) holds what the app keeps in the browser and on the phone, and [Capacitor Auth Manager](/ecosystem/capacitor-auth-manager) puts the Google sign-in button behind one call on the web and in the Android app.

## 3. The backend API {#3-the-backend-api}

A **Laravel 12 + Nova 5** application providing:

- **Auth** (Google sign-in only, held as a Sanctum session or token).
- **License** issuance, activation, validation, and deactivation.
- **Subscription and entitlement** state — which plan a licence is on, and therefore which modules it unlocks.
- **Update** checks for the premium plugin build.
- **Health** endpoints for monitoring.

See the [REST API](/reference/rest-api) and [Licence API](/reference/license-api) references for the concrete endpoints.

## Shared packages {#shared-packages}

The monorepo also contains shared TypeScript packages — UI primitives, authentication helpers, observability, file-upload and shared types — reused by both the web app and the plugin admin, so the two surfaces behave the same way without duplicating code.

## Why a module registry {#why-a-module-registry}

The registry pattern is what lets Empora be "all-in-one" without being a monolith: stores enable only what they need, each module is independently testable, and the free/premium split is enforced in one place (entitlements) rather than scattered across the codebase.

## Related {#related}

- [REST API](/reference/rest-api)
- [Licence API](/reference/license-api)
