---
id: rest-api
title: "Routes REST internes : tableau de bord, extension"
sidebar_label: "API REST"
description: "Les routes de compte du tableau de bord Empora et l’espace de noms REST interne aiowc/v1 de l’extension, à titre de référence, et où trouver l’API publique pour vos scripts."
keywords:
  - empora rest api
  - woocommerce plugin rest
  - laravel api
  - empora public api
sidebar_position: 3
---

# API REST

Empora expose deux surfaces REST : l’**API de compte et de facturation du backend** (Laravel) et l’**espace de noms REST interne de l’extension** (WordPress).

:::note Public visé
Ces notes de référence s’adressent aux développeurs et aux intégrateurs. La gestion quotidienne d’une boutique ne demande pas d’appeler ces routes directement : l’interface d’administration et le tableau de bord s’en chargent pour vous.
:::

## API de compte du backend (Laravel) {#backend-account-api-laravel}

URL de base : `https://empora-api.aoneahsan.com/api`. Toutes les routes sont versionnées sous `v1`.

:::tip Pour vos propres scripts, utilisez l’API publique
Les routes de cette section servent le tableau de bord d’Empora et demandent la connexion propre au tableau de bord. Pour lire vos licences, vos sites, votre formule et vos connexions de boutique depuis un script, un assistant ou votre propre serveur, utilisez l’[API publique](../developers/api.md) avec une [clé d’accès](../developers/access-keys.md). Elle est documentée route par route, décrite en OpenAPI, et n’atteint que ce que la clé autorise.
:::

### Authentification {#auth}

Vous vous connectez au tableau de bord avec Google ; il n’existe pas de connexion par e-mail et mot de passe.

| Méthode | Chemin | Rôle |
|---|---|---|
| `POST` | `/v1/auth/google` | Se connecter avec Google. |
| `POST` | `/v1/auth/logout` | Mettre fin à cette connexion. |
| `GET` | `/v1/auth/user` | Profil de l’utilisateur actuel. |
| `PATCH` | `/v1/auth/user` | Mettre à jour le profil. |

### Licences (liées au compte, jeton requis) {#licenses-account-scoped-token-required}

| Méthode | Chemin | Rôle |
|---|---|---|
| `GET` | `/v1/user/licenses` | Lister vos licences. |
| `GET` | `/v1/user/licenses/{id}` | Une licence et ses sites connectés. |
| `POST` | `/v1/user/licenses/{id}/deactivate-site` | Libérer un site connecté. |

### Abonnement (jeton requis) {#subscription-token-required}

| Méthode | Chemin | Rôle |
|---|---|---|
| `GET` | `/v1/user/subscription` | État actuel de l’abonnement : formule, statut et date de renouvellement. |

:::note Le paiement passe par le site du compte Empora
Cet espace de noms REST de l’extension ne prend aucun paiement. Achetez une formule depuis la [page des tarifs d’Empora](/pricing), qui ouvre la page de paiement hébergée de Polar. Le point de terminaison d’abonnement ci-dessus indique la formule et le statut qui en résultent pour votre compte, ce qui vous permet de vérifier les droits d’une licence.
:::

### Mises à jour et santé {#updates--health}

| Méthode | Chemin | Rôle |
|---|---|---|
| `GET` | `/v1/updates/check` | Vérification des mises à jour de la version premium de l’extension. |
| `GET` | `/health` | Vérification de disponibilité. |
| `GET` | `/health/detailed` | État de santé détaillé (avec limite de débit). |

Les **points de terminaison de licence destinés à l’extension** (`/v1/licenses/activate`, `/validate`, `/deactivate`) sont documentés à part, dans la [référence de l’API de licence](/reference/license-api).

## REST interne de l’extension (WordPress) {#plugin-internal-rest-wordpress}

Dans WordPress, l’extension enregistre ses routes sous l’espace de noms **`aiowc/v1`**. Chaque module activé y ajoute ses propres points de terminaison, consommés par l’administration React. Par exemple, le module E-mails et automatisations expose des routes comme :

```
GET    /wp-json/aiowc/v1/email-automation/overview
GET    /wp-json/aiowc/v1/email-automation/templates
POST   /wp-json/aiowc/v1/email-automation/templates
GET    /wp-json/aiowc/v1/email-automation/workflows
POST   /wp-json/aiowc/v1/email-automation/workflows/{id}/toggle
POST   /wp-json/aiowc/v1/email-automation/send-test
GET    /wp-json/aiowc/v1/email-automation/diagnostics
```

Ces routes internes utilisent l’authentification par nonce et cookie de WordPress, ainsi que des vérifications de la capacité `manage_woocommerce`. Elles existent pour servir l’interface d’administration ; leur liste exacte dépend des modules activés.

## Voir aussi {#related}

- [Empora pour les développeurs](../developers/index.md) : l’API publique, les assistants, les webhooks et la connexion à double authentification
- [API de licence](/reference/license-api)
- [Architecture](/reference/architecture)
