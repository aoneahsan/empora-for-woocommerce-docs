---
id: square
title: "Synchronisation Square : un stock à jour"
sidebar_label: "Synchronisation avec Square"
description: "Connectez un point de vente Square par OAuth et gardez les stocks de WooCommerce et de Square identiques dans les deux sens, avec un webhook signé et un jeton renouvelé seul."
keywords:
  - square woocommerce
  - square inventory sync
  - pos integration
  - square oauth
format: md
---
## Présentation {#overview}

Le module Synchronisation avec Square relie la boutique à un compte Square par **OAuth** et garde les stocks alignés entre les deux. Une boutique qui vend à la fois en magasin avec Square et en ligne avec WooCommerce a un seul niveau de stock dans deux systèmes ; le rôle de ce module est d’éviter qu’ils se contredisent.

La synchronisation est **bidirectionnelle** (chaque exécution enregistre un sens), et chaque produit porte une correspondance vers son article et sa variation Square, avec une empreinte de synchronisation : une exécution ne transfère donc que ce qui a changé.

Un point de terminaison de **webhook** permet à Square d’envoyer les changements au moment où ils se produisent, sans attendre la prochaine exécution planifiée, et une **tâche d’actualisation des jetons** maintient la connexion OAuth sans que personne ait à la rétablir à la main.

Il s’adresse aux commerçants qui vendent en magasin et en ligne.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `square` |
| Niveau | Premium |
| Clé de droit | `square` |
| Onglet d’administration | `square` |
| Option d’activation | `aiowc_module_enabled_square` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

`registerHooks()` n’enregistre que les routes REST et les tâches. **Ce module ne s’accroche à rien dans WooCommerce** : il n’ajoute aucune passerelle de paiement au paiement et ne modifie pas la boutique. Malgré le nom Square, ce qu’il implémente, c’est la partie **synchronisation**.

## Réglages {#settings}

Les réglages de synchronisation sont lus et enregistrés par `GET`/`POST /square/sync/settings`, et ceux du webhook ont leur propre paire de routes. L’intervalle de synchronisation est un réglage, et non une constante.

## Connexion {#connecting}

- `POST /square/connect` lance le flux OAuth auprès du point de terminaison d’autorisation de Square.
- `GET /square/oauth/callback` reçoit la redirection. Elle est **publique et soumise à une limite de débit**, car Square l’appelle dans le navigateur.
- `POST /square/disconnect` met fin à la connexion.
- `POST /square/locations/select` choisit l’**établissement** Square avec lequel la boutique se synchronise : un compte Square peut en avoir plusieurs, et le stock est tenu par établissement ; ce choix décide donc du magasin dont WooCommerce reflète le stock.

Les jetons sont conservés dans un dépôt de jetons dédié, et une **tâche d’actualisation des jetons** tourne deux fois par jour pour les renouveler avant leur expiration.

## Synchronisation {#syncing}

Chaque exécution écrit une ligne de journal qui porte son type, son **sens**, son état, le nombre d’articles traités et en échec, ses durées et un message d’erreur.

Les correspondances rattachent un produit WooCommerce à un identifiant d’article et à un identifiant de variation Square, avec une empreinte de synchronisation. Comme Square modélise un article avec ses variations à peu près comme WooCommerce, la correspondance conserve les deux niveaux.

## Le webhook {#the-webhook}

`POST /square/webhook` est une route publique, avec limite de débit, qui reçoit les notifications de Square et qui a sa propre paire de routes de réglages pour sa configuration. C’est ce qui transforme un reflet planifié en reflet quasi en direct : une vente encaissée sur un terminal Square peut réduire le stock WooCommerce sans attendre la prochaine exécution.

Les notifications entrantes sont authentifiées par une **signature HMAC-SHA256** dans l’en-tête `x-square-hmacsha256-signature`, vérifiée avec une clé de signature tirée des réglages du webhook. 🔴 **Quand aucune clé de signature n’est configurée, la vérification est sautée** : le code y voit une commodité de développement. Configurez la clé de signature au moment même où vous mettez en place le webhook ; voir les limites ci-dessous.

## Écran d’administration {#admin-screen}

L’onglet **Square** gère la connexion, liste les établissements Square et permet d’en choisir un, parcourt le catalogue Square, gère les correspondances de produits, modifie les réglages de synchronisation et du webhook, lance une synchronisation immédiate, affiche l’état et les journaux de synchronisation, et exécute des diagnostics avec une action de réparation.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`. Toutes exigent un administrateur, sauf le rappel OAuth et le webhook.

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| POST | `/square/connect` | Lance le flux OAuth. |
| GET | `/square/oauth/callback` | Reçoit la redirection de Square. Publique, avec limite de débit. |
| POST | `/square/disconnect` | Met fin à la connexion. |
| GET | `/square/connection` | Indique si la boutique est connectée. |
| GET | `/square/locations` | Les établissements du compte Square. |
| POST | `/square/locations/select` | Choisit l’établissement avec lequel se synchroniser. |
| GET | `/square/catalog` | Le catalogue Square. |
| GET / POST | `/square/mappings` | Liste et crée des correspondances de produits. |
| DELETE | `/square/mappings/{id}` | Retire une correspondance. |
| GET / POST | `/square/sync/settings` | Lit et enregistre les réglages de synchronisation. |
| POST | `/square/sync/now` | Lance une synchronisation immédiatement. |
| GET | `/square/sync/status` | Indique si une synchronisation est en cours. |
| GET | `/square/sync/logs` | Les exécutions passées. |
| GET | `/square/sync/logs/{id}` | Le détail d’une exécution. |
| POST | `/square/webhook` | Reçoit une notification de Square. Publique, avec limite de débit. |
| GET / POST | `/square/webhook/settings` | Lit et enregistre les réglages du webhook. |
| GET | `/square/diagnostics` | Les problèmes détectés. |
| POST | `/square/diagnostics/repair` | Les répare. |

## Intégration à WooCommerce {#woocommerce-integration}

Aucune. Le module enregistre `cron_schedules` pour ajouter son intervalle de synchronisation et, pour le reste, ne se mêle pas des requêtes : il lit et écrit les produits quand une synchronisation tourne.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_square_product_mappings` | La correspondance entre un produit WooCommerce et un article et une variation Square, avec une empreinte de synchronisation et l’heure de la dernière synchronisation. |
| `{prefix}aiowc_square_sync_logs` | Chaque exécution : type, sens, état, articles traités et en échec, durées, erreur et détails. |

Les jetons OAuth sont conservés dans leur propre dépôt, et non dans ces tables.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_square_inventory_sync` | réglable | Synchronise les stocks entre WooCommerce et Square. |
| `aiowc_square_token_refresh` | deux fois par jour | Renouvelle les jetons OAuth avant leur expiration. |
| `aiowc_square_sync_cleanup` | tous les jours | Élague les anciens journaux de synchronisation. |

C’est la tâche d’actualisation des jetons qui empêche cette intégration de s’éteindre sans bruit au bout de quelques semaines : mieux vaut vérifier qu’elle tourne vraiment sur un site où WP-Cron n’est pas fiable.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_square_mapping_created` / `_updated` / `_deleted` | Une correspondance de produit change. |
| `aiowc_square_sync_log_created` / `_updated` / `_deleted` | Une exécution de synchronisation change d’état. |
| `aiowc_track_event` | Le module est activé ou désactivé. |

## Limites des droits {#entitlement-limits}

`square` est une autorisation accordée ou non, sans plafond sur les correspondances ni sur les exécutions de synchronisation. Les limites de débit de l’API de Square s’appliquent de son côté.

## Contrôle de santé {#health-check}

La route des diagnostics indique l’état propre au module (connexion, jetons, correspondances), et l’action de réparation corrige ce qu’elle peut.

## Limites connues {#known-gaps}

- **Ce module synchronise les stocks et le catalogue. Il n’encaisse pas de paiements** : il n’enregistre donc aucune passerelle de paiement WooCommerce.
- **Un compte Square et une application OAuth sont nécessaires**, et l’extension n’en fournit aucun : le module reste inactif tant que la boutique n’a pas terminé cette configuration du côté de Square.
- Un seul établissement est synchronisé à la fois : une enseigne qui a plusieurs établissements Square n’en reflète qu’un seul dans WooCommerce, pas l’ensemble.
- La synchronisation des stocks dépend de l’exécution de la tâche d’actualisation des jetons. Si WP-Cron ne se déclenche pas, le jeton expire et la synchronisation s’arrête, ce qui est signalé comme un échec de synchronisation plutôt que comme une expiration.
- 🔴 **Le webhook saute la validation de la signature quand aucune clé de signature n’est configurée.** La route est publique : sans clé, elle accepte donc toute requête qui l’atteint et la traite comme une notification de Square, laquelle modifie les stocks. Définir la clé de signature n’est pas un renforcement facultatif ; cela fait partie intégrante de l’activation du webhook.
