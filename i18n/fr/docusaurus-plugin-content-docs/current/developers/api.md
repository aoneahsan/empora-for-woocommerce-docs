---
id: api
title: "L’API Empora : routes et exemples"
sidebar_label: "L’API Empora"
description: "Toutes les routes de l’API Empora avec des exemples curl et de vraies réponses : lisez licences, sites, formule et connexions, désactivez un site ou renommez une connexion."
sidebar_position: 3
keywords:
  - empora api
  - empora rest api
  - woocommerce licence api
  - empora openapi
  - deactivate licence site api
last_update:
  date: 2026-11-21
---

# L’API Empora

**L’API Empora lit vos propres licences, les sites sur lesquels elles sont activées, votre formule et vos connexions
de boutique, et fait deux modifications : désactiver un site et renommer une connexion.** La déconnexion d’une
boutique peut être demandée, puis attend votre accord sur Empora. L’API se trouve à l’adresse :

```text
https://empora-api.aoneahsan.com/api/v1
```

Chaque route ci-dessous répond en JSON et n’accède qu’au compte auquel appartient la clé. Un enregistrement du compte de
quelqu’un d’autre répond `404`, jamais `403` : une clé ne peut donc même pas savoir qu’il existe.

La description lisible par machine est [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json)
(OpenAPI 3.1, aussi en [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md)). Elle ne demande aucune clé, et
elle est construite à partir de la même liste que les routes : une route de cette page qui n’y figure pas est donc une
erreur de cette page.

## Authentifier les requêtes {#signing-requests}

Envoyez une [clé d’accès](./access-keys.md) comme jeton bearer :

```bash
export EMPORA_KEY='em_pat_…'

curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

Avec une clé absente, supprimée, expirée ou mal saisie, la réponse est `401` :

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Send an access key as a bearer token: Authorization: Bearer em_pat_…"
  }
}
```

L’API n’accepte que les clés. La connexion de votre navigateur au tableau de bord ne fonctionne pas ici, pas plus
qu’une clé de licence.

## Ce que renvoie l’API {#what-comes-back}

Un seul élément est renvoyé dans `data` :

```json
{ "success": true, "data": { "id": 4182, "plan": "professional" } }
```

Une liste renvoie un tableau dans `data`, avec le curseur de la page suivante dans `meta` :

```json
{ "success": true, "data": [ { "id": 4182 } ], "meta": { "next_cursor": null } }
```

Les dates sont au format ISO 8601 avec un décalage horaire, comme `2026-11-21T09:14:03+00:00`. Un champ sans valeur
vaut `null` et n’est jamais absent : chaque réponse pour une partie porte les mêmes champs.

## Erreurs {#errors}

Toutes les erreurs ont la même forme :

```json
{
  "success": false,
  "error": {
    "code": "SCOPE_REQUIRED",
    "message": "This key was not given that. Make a new key and tick it.",
    "details": { "scope": "stores:write" }
  }
}
```

| Statut | `code` | Quand |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Aucune clé, ou une clé supprimée, expirée ou qui n’est pas une vraie clé |
| 403 | `SCOPE_REQUIRED` | La clé n’a pas reçu la case que demande cette route. `details.scope` la nomme |
| 404 | `NOT_FOUND` | Rien ne porte cet identifiant sur votre compte |
| 422 | `VALIDATION_FAILED` | Un paramètre ou le corps est incorrect. `details` indique lequel |
| 422 | `INVALID_CURSOR` | Le curseur n’a pas été donné par Empora pour cette liste, ou il date de plus de 15 minutes |
| 429 | `DAILY_REQUEST_LIMIT` | Les requêtes du jour de votre formule sont épuisées |
| 429 | `TOO_MANY_REQUESTS` | Plus de 120 requêtes en une minute depuis une même adresse |

Lisez `code`, pas `message`. Les codes ne changent pas ; les messages sont écrits pour des personnes et peuvent être
reformulés.

## Pages de résultats {#pages-of-results}

Les listes arrivent du plus récent au plus ancien, 20 éléments par page. Demandez-en jusqu’à 50 avec `limit`.
Quand `meta.next_cursor` est une chaîne, renvoyez-la comme `cursor` pour obtenir la page suivante ; quand il vaut
`null`, vous avez la dernière page.

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?limit=50&cursor=$NEXT" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

Un curseur dure 15 minutes et appartient à une seule liste. Il ne peut ni servir pour une autre liste, ni être lu pour
connaître son contenu.

## Limites de débit {#rate-limits}

Chaque appel fait avec une clé valide compte dans les **requêtes par jour** de votre formule, y compris un appel refusé
faute de case cochée. Le compteur repart à zéro à minuit UTC. Chaque réponse porte :

| En-tête | Contient |
|---|---|
| `RateLimit-Limit` | Les requêtes par jour de votre formule |
| `RateLimit-Remaining` | Ce qui reste aujourd’hui |
| `RateLimit-Reset` | Les secondes restantes jusqu’à minuit UTC |

Au-delà de la limite, la réponse est `429`, avec `Retry-After` en secondes et `details.resets_at`. Rien n’est facturé,
et rien n’est mis en file d’attente : rappelez après la remise à zéro. Les chiffres de chaque formule se trouvent dans
[Les limites de chaque formule](./index.md#limits-on-each-plan).

## Votre compte {#your-account}

### `GET /account` {#get-account}

Votre nom, votre formule, ce que cette clé peut faire et l’utilisation du jour par rapport aux limites de votre
formule. N’importe quelle clé peut l’appeler. La réponse est montrée dans
[Vérifier ce qu’une clé peut faire](./access-keys.md#checking-what-a-key-can-do).

## Licences {#licences}

Demande **Licences, Lecture** (`licences:read`).

### `GET /licences` {#get-licences}

Vos licences, de la plus récente à la plus ancienne.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 4182,
      "plan": "professional",
      "status": "active",
      "expires_at": "2027-11-21T09:14:03+00:00",
      "max_sites": 1,
      "active_sites": 1,
      "created_at": "2025-11-21T09:12:40+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`status` vaut `active`, `expired`, `suspended` ou `revoked`. `expires_at` vaut `null` pour une licence qui n’expire
pas. `active_sites` compte les sites activés dessus en ce moment. La clé de licence elle-même ne figure jamais dans une
réponse.

### `GET /licences/{id}` {#get-licence}

Une licence, sous la même forme.

## Sites {#sites}

La lecture demande **Sites, Lecture** (`sites:read`).

### `GET /sites` {#get-sites}

Où vos licences sont activées, du plus récent au plus ancien. Ajoutez `licence_id` pour n’obtenir que les sites
d’une licence.

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?licence_id=4182" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 9031,
      "licence_id": 4182,
      "site_url": "https://shop.example.com",
      "site_name": "Harbour Tea Co.",
      "wp_version": "6.8.3",
      "wc_version": "10.3.0",
      "plugin_version": "1.0.0",
      "is_active": true,
      "activated_at": "2026-02-03T11:20:15+00:00",
      "last_validated_at": "2026-11-21T06:00:02+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

Les versions sont celles que l’extension a signalées lors de son dernier contact : elles peuvent donc avoir un jour de
retard sur votre boutique.

### `POST /sites/{id}/deactivate` {#deactivate-site}

Demande **Sites, Désactiver un site** (`sites:write`). Libère la place du site sur sa licence, comme **Désactiver**
dans votre tableau de bord. L’extension de ce site cesse de se valider avec cette licence jusqu’à ce qu’elle soit de
nouveau activée. Les données de la boutique elle-même ne sont pas touchées.

```bash
curl -s -X POST https://empora-api.aoneahsan.com/api/v1/sites/9031/deactivate \
  -H "Authorization: Bearer $EMPORA_KEY"
```

La réponse est le site avec `"is_active": false`. Désactiver un site déjà inactif ne change rien et renvoie la même
réponse.

## Formule et facturation {#plan}

### `GET /plan` {#get-plan}

Demande **Formule et facturation, Lecture** (`plan:read`).

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/plan \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "plan": "professional",
    "status": "active",
    "current_period_end": "2026-12-21T09:14:03+00:00",
    "cancel_at_period_end": false,
    "pending_plan": null
  }
}
```

Un compte sans formule payante répond `"status": "none"` avec sa formule, en général `free`. `pending_plan` indique un
changement de formule déjà programmé pour plus tard, et vaut `null` quand il n’y en a pas. Les données de carte ne
figurent jamais ici ; c’est Polar qui les conserve.

## Connexions de boutique {#stores}

La lecture demande **Connexions de boutique, Lecture** (`stores:read`).

### `GET /stores` {#get-stores}

Les boutiques connectées à votre tableau de bord, de la plus récente à la plus ancienne.

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/stores \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 311,
      "name": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "status": "connected",
      "last_sync_at": "2026-11-21T08:00:11+00:00",
      "last_sync_status": "ok",
      "totals": { "orders": 12, "revenue": 340.5 },
      "created_at": "2026-03-14T16:41:09+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`totals` contient les chiffres de synthèse que votre Vue d’ensemble affiche pour cette boutique, uniquement des
nombres et 20 au plus, et vaut `null` avant la première synchronisation. Les chiffres présents dépendent de ce que la
boutique a transmis. Un nom, un e-mail ou quoi que ce soit d’autre sur un client ne peut pas passer par ce champ : tout
ce qui n’est pas un nombre est écarté. Les clés WooCommerce qu’Empora conserve pour la connexion ne figurent jamais
dans une réponse.

### `GET /stores/{id}` {#get-store}

Une connexion de boutique, sous la même forme.

### `PATCH /stores/{id}` {#rename-store}

Demande **Connexions de boutique, Renommer une connexion** (`stores:write`). Seul le nom sur Empora change ; la
boutique elle-même n’est pas touchée.

```bash
curl -s -X PATCH https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "Harbour Tea, wholesale"}'
```

Le nom compte de 1 à 120 caractères, et tout HTML en est retiré. La réponse est la connexion avec son nouveau nom.

### `DELETE /stores/{id}` {#disconnect-store}

Demande **Connexions de boutique, Déconnecter une boutique** (`stores:delete`). Cette route ne déconnecte rien. Elle
demande, et répond `202` avec un lien qui vous est destiné :

```bash
curl -s -X DELETE https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "ref": "rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "status": "waiting",
    "kind": "store",
    "asked_by": "Monthly sales sheet",
    "preview": {
      "store": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "connected_at": "2026-03-14T16:41:09+00:00"
    },
    "confirm_url": "https://empora.aoneahsan.com/dashboard/confirm/rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "expires_at": "2026-11-21T09:24:03+00:00",
    "note": "Nothing happens unless you say yes here."
  }
}
```

## Les suppressions attendent votre accord {#removals-wait-for-you}

Une suppression demandée par une clé ou un assistant n’est qu’une demande. Vous ouvrez `confirm_url` dans un
navigateur connecté à Empora, et vous lisez ce qui part et ce qui reste :

- **Ce qui part :** la connexion entre cette boutique et votre tableau de bord, les clés WooCommerce qu’Empora conserve
  pour elle (supprimées définitivement), et ses totaux dans votre Vue d’ensemble.
- **Ce qui reste :** votre boutique, avec ses commandes, ses clients et ses produits ; l’extension Empora qui y est
  installée ; et votre licence.

Vous choisissez ensuite **Déconnecter** ou **La garder connectée**. Ni la clé ni un assistant ne peuvent répondre à
votre place. Une demande dure 10 minutes ; passé ce délai, elle expire et rien ne change. Les demandes encore en
attente apparaissent aussi en haut d’Autres applications.

### `GET /removals/{ref}` {#get-removal}

Indique si une demande faite par ce compte a reçu une réponse. N’importe quelle clé peut l’appeler.

| `status` | Signification |
|---|---|
| `waiting` | Personne n’a encore répondu, et les 10 minutes ne sont pas écoulées |
| `done` | Vous avez dit oui, et la boutique est déconnectée |
| `kept` | Vous avez dit non. Rien n’a changé |
| `gone` | Vous avez dit oui, mais la connexion n’existait déjà plus |
| `expired` | Personne n’a répondu dans les 10 minutes. Rien n’a changé |

## Ce que l’API ne fournit jamais {#what-the-api-never-serves}

- Les clés de licence, et les clés WooCommerce derrière une connexion de boutique.
- Quoi que ce soit sur vos clients ou vos commandes. Ils se trouvent sur votre boutique, et l’API n’a aucune route
  vers eux.
- Les données de carte ou votre connexion Google.
- Les licences, les sites ou les boutiques de toute autre personne.
- Des modifications du compte au-delà des trois de cette page : ni nouvelle licence, ni changement de formule, ni
  suppression de compte.
