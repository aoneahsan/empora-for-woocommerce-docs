---
id: bulk-edit
title: "Modification groupée des produits"
description: "Modifiez d’un coup les prix, le stock, les dimensions, la visibilité et les taxonomies de nombreux produits, avec une table d’historique qui permet d’annuler une exécution."
keywords:
  - woocommerce bulk edit
  - bulk price change
  - batch product update
  - revert bulk edit
format: md
---
## Présentation {#overview}

Le module Modification groupée des produits modifie de nombreux produits en une seule opération : prix, stock, dimensions, visibilité, taxonomies et réglages de taxe. Il consigne chaque exécution dans une table d’historique avec les valeurs précédentes, si bien qu’une exécution peut être annulée pendant une période de conservation, et il peut enregistrer un ensemble de modifications comme préréglage réutilisable.

Il s’adresse aux boutiques qui font des changements sur tout le catalogue (un changement de prix saisonnier, une remise à niveau du stock, la correction d’une classe de livraison) qu’il faudrait sinon faire produit par produit.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `bulk_edit` |
| Niveau | Premium |
| Clé de droit | `bulk_edit` |
| Onglet d’administration | `bulk-edit`, dans **Opérations** |
| Option d’activation | `aiowc_module_enabled_bulk_edit` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous et initialise la ligne de réglages.

## Réglages {#settings}

Stockés dans une seule ligne d’option, `aiowc_be_settings`, écrite une seule fois à l’activation si elle n’existe pas déjà. Ce module écrit la ligne directement, sans passer par l’outil de réglages partagé : il n’y a donc pas d’anciennes options par clé à migrer.

| Clé | Valeur par défaut | Signification |
| --- | --- | --- |
| `max_products_per_edit` | `500` | Une exécution avec plus d’identifiants de produits que cette valeur est refusée avec `too_many_products`. |
| `enable_undo` | `true` | Indique si les valeurs précédentes sont capturées avant une exécution, et si l’annulation est permise. |
| `undo_retention_days` | `30` | Âge au-delà duquel une exécution appliquée ne peut plus être annulée. |
| `editable_fields` | les 20 champs ci-dessous | Les champs que la route des réglages déclare modifiables. |

## Champs modifiables {#editable-fields}

`regular_price`, `sale_price`, `stock_quantity`, `stock_status`, `manage_stock`, `weight`, `length`, `width`, `height`, `status`, `catalog_visibility`, `featured`, `categories`, `tags`, `sku`, `backorders`, `sold_individually`, `tax_status`, `tax_class`, `shipping_class`.

Les champs numériques acceptent une opération, et pas seulement une valeur littérale. Les prix acceptent `set`, `increase_fixed`, `decrease_fixed`, `increase_percent` et `decrease_percent` ; la quantité en stock accepte `set`, `increase` et `decrease`.

## Écran d’administration {#admin-screen}

L’onglet **Modification groupée** est un écran provisoire. Il affiche un titre, un bouton « Appliquer les modifications groupées » et un tableau d’exemple d’une ligne. Aucune commande n’y est reliée à une requête et la page n’appelle aucun point de terminaison : les routes ci-dessous ne sont accessibles qu’en appelant l’API directement.

## Déroulement d’une exécution {#how-a-run-behaves}

`POST /bulk-edit/apply` s’exécute de façon synchrone dans la requête. Dans l’ordre, il : refuse une liste de produits vide ou un ensemble de modifications vide ; valide les modifications ; refuse une liste plus longue que `max_products_per_edit` ; capture la valeur actuelle de chaque champ modifié pour chaque produit quand l’annulation est activée ; écrit une ligne d’historique `pending` qui contient les champs, les identifiants des produits et les valeurs capturées ; puis applique les modifications produit par produit, en recueillant les erreurs de chaque produit au lieu de tout interrompre.

L’annulation lit la ligne d’historique et refuse quand l’annulation est désactivée, quand la ligne n’est pas `applied` ou quand elle est plus ancienne que `undo_retention_days` ; sinon, elle réécrit les valeurs capturées.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et exigent `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie. Contrairement à la plupart des modules, ces routes renvoient leur contenu directement, sans passer par l’enveloppe de réponse commune.

| Méthode | Chemin | Description | Arguments requis |
| --- | --- | --- | --- |
| POST | `/bulk-edit/apply` | Applique un ensemble de modifications. Le corps contient `productIds`, `changes` et un `presetId` facultatif. | – |
| POST | `/bulk-edit/products` | Liste les produits qui correspondent à un ensemble de filtres. Le corps contient `filters`, `limit` (50 par défaut) et `offset`. | – |
| GET | `/bulk-edit/filter-options` | Les valeurs disponibles pour construire un filtre. | – |
| GET | `/bulk-edit/editable-fields` | Les champs qu’une exécution peut modifier. | – |
| GET | `/bulk-edit/history` | Les exécutions passées ; accepte `limit`, `offset`, `status`. | – |
| POST | `/bulk-edit/undo/{id}` | Annule une exécution appliquée. | `id` |
| GET | `/bulk-edit/presets` | Liste les préréglages enregistrés ; accepte `search`. | – |
| POST | `/bulk-edit/presets` | Crée un préréglage. | – |
| GET | `/bulk-edit/presets/{id}` | Lit un préréglage. | `id` |
| PATCH | `/bulk-edit/presets/{id}` | Met à jour un préréglage. | `id` |
| DELETE | `/bulk-edit/presets/{id}` | Supprime un préréglage. | `id` |
| GET | `/bulk-edit/settings` | Lit les réglages ci-dessus. | – |
| POST | `/bulk-edit/settings` | Met à jour les réglages ci-dessus. | – |

## Intégration à WooCommerce {#woocommerce-integration}

Le module n’enregistre aucun hook côté boutique, aucun code court et aucun bloc. Chaque écriture de produit passe par l’API `WC_Product` (`wc_get_product()` et les setters du produit) : les modifications respectent ainsi la couche de données de WooCommerce.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_bulk_edit_presets` | Les ensembles de modifications enregistrés. |
| `{prefix}aiowc_bulk_edit_history` | Une ligne par exécution : préréglage, utilisateur, nombre de produits, champs modifiés, identifiants des produits, valeurs précédentes capturées et état de l’exécution. |

## Tâches en arrière-plan {#background-jobs}

`BulkApplyJob` existe et écoute `aiowc_be_bulk_apply` (lots de 50), mais rien ne le planifie : `BulkApplyJob::schedule()` n’est appelé nulle part, et la route d’application fait son travail directement. Dans cette version, chaque modification groupée s’exécute dans la requête qui l’a lancée, et c’est ce que protège `max_products_per_edit`.

## Limites des droits {#entitlement-limits}

`bulk_edit` est une autorisation accordée ou non, sans quota côté licence. La taille d’une exécution est bornée par `max_products_per_edit`, un réglage de la boutique.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ; sinon, il indique qu’il fonctionne normalement.
