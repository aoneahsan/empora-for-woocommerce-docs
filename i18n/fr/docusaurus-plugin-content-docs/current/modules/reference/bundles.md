---
id: bundles
title: "Lots de produits : fixes ou au choix"
sidebar_label: "Lots de produits"
description: "Un lot qui est lui-même un produit : un ensemble fixe ou une sélection au choix du client, avec une remise en pourcentage, fixe ou par article, et des lignes qui restent ensemble."
keywords:
  - woocommerce product bundles
  - mix and match
  - product kits
  - bundle discount
format: md
---
## Présentation {#overview}

Le module Lots de produits vend plusieurs produits en un seul achat. Un lot est soit **fixe** (une liste définie de produits que le client achète ensemble), soit **au choix**, le client choisissant alors dans une sélection, jusqu’à la quantité que fixe le lot.

La remise s’exprime sur le lot : un pourcentage, un montant fixe ou une réduction par article. Le contenu du lot est recalculé à chaque calcul des totaux du panier : l’économie suit les produits au lieu d’être fixée une fois pour toutes.

Le panier traite un lot comme un groupe : les lignes enfants sont liées à leur parent, retirer le parent retire les enfants, et la commande de quantité du lot régit tout le groupe.

Il s’adresse aux boutiques qui vendent des kits, des paniers garnis et des lots à composer soi-même.

[Lots de produits (amélioré)](/modules/reference/bundles-enhanced) est l’autre module de lots : le client y compose un lot à partir d’un produit existant, vérifié par des règles.

Un lot est un produit à part entière. Pour proposer un article de plus à côté d’un produit, sous le panier ou au paiement, utilisez plutôt [Tunnels de vente et ventes additionnelles](/modules/reference/upsells).

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `bundles` |
| Niveau | Premium |
| Clé de droit | `bundles` |
| Onglet d’administration | `bundles` |
| Option d’activation | `aiowc_module_enabled_bundles` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie la synchronisation des stocks.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée avant de l’appeler.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_bun_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_quantity_editing` | `true` | Indique si le client peut changer les quantités des articles d’un lot. |
| `default_pricing_type` | `per_item` | Le type de remise avec lequel commence un nouveau lot. |
| `show_savings` | `true` | Indique si l’économie s’affiche à côté du prix du lot. |
| `min_discount_display` | `5` | La plus petite économie qui vaille la peine d’être affichée ; en dessous, l’économie n’est pas montrée. |

## Lots {#bundles}

| Champ | Signification |
| --- | --- |
| `title`, `slug`, `description` | Le nom du lot et sa description. |
| `bundle_type` | `fixed` ou `mix_match`. |
| `discount_type` | `percentage`, `fixed` ou `per_item`. |
| `discount_value` | Le montant appliqué, lu selon le type de remise. |
| `min_quantity`, `max_quantity` | Pour un lot au choix, combien d’articles doivent et peuvent être choisis. `0` signifie aucun maximum. |
| `is_active` | Indique si le lot est proposé. |

Chaque article du lot désigne un produit, éventuellement une variation, une quantité par défaut, ses propres minimum et maximum, une remise par article facultative qui remplace celle du lot, et indique si l’article est **facultatif** : le client peut alors le retirer du lot.

Pour un lot au choix, la sélection de produits parmi lesquels le client peut choisir est conservée dans sa propre table, séparée de la liste fixe des articles.

## Stock {#stock}

La disponibilité d’un lot découle de son contenu : le module dispose d’un service de stock qui détermine ce qu’on peut réellement constituer avec les composants, et une tâche en arrière-plan le tient en accord avec le stock des produits. `woocommerce_check_cart_items` revérifie le panier : un lot dont un composant s’est épuisé après l’ajout au panier est repéré avant le paiement.

## Écran d’administration {#admin-screen}

L’onglet **Lots** liste les lots, avec sous le nom de chacun les pages produit indiquées dans **Affiché sur**, et permet de les créer, de les modifier et de les supprimer. Les quatre réglages du module se modifient depuis le même écran.

### Contenu du lot {#bundle-contents}

La boîte de dialogue du lot modifie les réglages ci-dessus et deux autres sections.

**Contenu** est une liste de **50 articles** au maximum. Pour chaque article, vous indiquez :

- le produit, choisi par une recherche au fil de la saisie (20 résultats au plus, avec une ligne qui indique combien d’autres correspondent) ;
- une variation, demandée seulement quand le produit est variable ;
- la quantité par défaut, minimale et maximale, avec minimum ≤ par défaut ≤ maximum, un maximum de 0 signifiant aucune limite ;
- une remise facultative sur l’article, dans l’unité de remise du lot ; laissée vide, c’est la remise du lot qui s’applique ;
- si l’article est **facultatif**.

Une poignée de glissement réordonne les articles ; elle déplace aussi un article avec les touches fléchées et annonce le déplacement. Retirer un article propose **Annuler**, et une ligne indique le prix du lot aux quantités par défaut.

**Affiché sur** choisit les pages produit qui affichent l’offre du lot. Un lien ajoute les pages des produits qui sont déjà dans le lot.

### Vérifications à l’enregistrement {#checks-on-save}

L’enregistrement lance toutes les vérifications et affiche un résumé cliquable, avec à chaque champ un message qui se met à jour à mesure que vous corrigez. Un lot est refusé dans les cas suivants :

- aucun article, ou un article dont le produit est supprimé ou inconnu ;
- une variation qui appartient à un autre produit ;
- des quantités dans le mauvais ordre, ou un article obligatoire avec un minimum de 0 ;
- une remise en pourcentage supérieure à 100 %, ou une remise fixe sur un article supérieure au prix de cet article ;
- l’interrupteur **Actif** activé sans aucune page produit dans **Affiché sur**.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`. Toutes exigent `manage_woocommerce`, sauf la route du panier.

| Méthode | Chemin | Description |
| --- | --- | --- |
| GET | `/bundles` | Tous les lots. |
| POST | `/bundles` | Crée un lot. |
| GET | `/bundles/{id}` | Un lot, avec ses articles. |
| PATCH / PUT / POST | `/bundles/{id}` | Met à jour un lot. Les trois verbes sont enregistrés. |
| DELETE | `/bundles/{id}` | Supprime un lot. |
| GET / PATCH / PUT / POST | `/bundles/{id}/contents` | Lit et enregistre les produits d’un lot. |
| GET | `/bundles/products/{id}/variations` | Les variations d’un produit. |
| GET | `/bundles/product-search` | Trouve des produits à mettre dans un lot. |
| POST | `/bundles/{id}/items` | Ajoute un article à un lot. |
| PATCH / PUT / POST | `/bundles/items/{id}` | Met à jour un article de lot. |
| DELETE | `/bundles/items/{id}` | Retire un article de lot. |
| GET / POST | `/bundles/settings` | Lit et écrit les réglages du module. |
| POST | `/bundles/{id}/cart` | Ajoute un lot configuré au panier. Nonce, avec limite de débit. |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_before_add_to_cart_form` / `_after_add_to_cart_form` | Affiche le configurateur de lot autour du formulaire d’ajout au panier. |
| `woocommerce_before_calculate_totals` | Applique la remise du lot aux lignes groupées. |
| `woocommerce_get_price_html` | Affiche le prix du lot, et l’économie quand elle atteint `min_discount_display`. |
| `woocommerce_before_shop_loop_item_title` | Signale les lots dans la liste de la boutique. |
| `woocommerce_cart_item_class` | Met en forme les lignes parent et enfants comme un seul groupe. |
| `woocommerce_cart_item_quantity` | Donne au groupe une seule commande de quantité, en respectant `enable_quantity_editing`. |
| `woocommerce_cart_item_remove_link` / `_removed` | Retire tout le lot quand la ligne parent est retirée. |
| `woocommerce_check_cart_items` | Revérifie que le lot peut encore être constitué avec le stock disponible. |
| `woocommerce_get_item_data` | Liste le contenu du lot sous la ligne du panier. |
| `woocommerce_checkout_create_order_line_item` | Écrit la structure du lot sur la commande. |
| `woocommerce_order_item_name`, `_display_meta_key`, `_hidden_order_itemmeta`, `_after_order_itemmeta` | Présente le lot sur la commande sans exposer ses clés méta internes. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_bundles` | Le lot : titre, slug, description, type et valeur de remise, quantité minimale et maximale, type de lot, indicateur d’activité. |
| `{prefix}aiowc_bundle_items` | Le contenu : produit et variation, quantité par défaut, minimale et maximale, remise propre, indicateur « facultatif », ordre de tri. |
| `{prefix}aiowc_bundle_products` | La sélection dans laquelle puise un lot au choix. |

Ces noms appartiennent à ce module. Le module distinct [Lots de produits (amélioré)](/modules/reference/bundles-enhanced) garde ses propres tables sous un autre préfixe : les deux ne partagent jamais une ligne.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_bundle_inventory_sync` | 6 heures | Remet la disponibilité de chaque lot en accord avec le stock des composants. |

La tâche tourne sur Action Scheduler.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |
| `aiowc_capture_error` | Une erreur est interceptée pendant le calcul du prix ou la constitution du lot. |

Le module n’expose aucun filtre pour remplacer la tarification des lots.

## Limites des droits {#entitlement-limits}

`bundles` est une autorisation accordée ou non, sans plafond sur le nombre de lots ou d’articles.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Deux modules de lots sont livrés, et les deux peuvent être activés en même temps.** Celui-ci et [Lots de produits (amélioré)](/modules/reference/bundles-enhanced) interviennent tous deux sur le panier et calculent tous deux le prix des lots, avec des tables et des écrans d’administration distincts. Rien ne détecte qu’ils sont actifs ensemble ni n’accorde leur comportement : une boutique doit donc en choisir un.
- La disponibilité des lots est actualisée selon un cycle de six heures, et non quand le stock des composants change : un lot peut donc apparaître disponible jusqu’à six heures après l’épuisement de ses composants. C’est la revérification du panier qui empêche réellement de vendre au-delà du stock.
- Il n’existe aucun filtre pour la tarification des lots : une remise que les trois types ne peuvent pas exprimer demande de modifier le module.
- Supprimer un lot n’affecte pas les commandes déjà passées, qui gardent leur propre copie de la structure du lot.
