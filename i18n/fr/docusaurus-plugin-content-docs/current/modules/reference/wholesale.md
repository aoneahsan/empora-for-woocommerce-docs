---
id: wholesale
title: "Vente en gros"
description: "Donnez à vos clients professionnels approuvés leurs propres prix : rôles de vente en gros avec remises et exonération de taxe, et prix par rôle et par produit avec paliers de quantité."
keywords:
  - woocommerce wholesale
  - b2b pricing
  - trade prices
  - quantity tiers
format: md
---
## Présentation {#overview}

Le module Vente en gros donne aux clients professionnels approuvés leurs propres prix. Il définit des rôles de vente en gros, chacun avec une remise et une exonération de taxe facultative ; il conserve des prix par produit et par rôle, avec des paliers de quantité ; il filtre le prix de WooCommerce pour qu’un client grossiste connecté voie et paie le prix de gros ; et il reçoit des demandes B2B qu’un administrateur approuve.

Il s’adresse aux boutiques qui vendent à la fois au grand public et aux professionnels à partir d’un même catalogue.

L’API REST qui sous-tend tout cela est complète. L’écran d’administration ne l’est pas : lisez [Écran d’administration](#admin-screen) avant de vous organiser autour de lui.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `wholesale` |
| Niveau | Premium |
| Clé de droit | `wholesale` |
| Onglet d’administration | `wholesale`, dans **Fidélité et clients** |
| Option d’activation | `aiowc_module_enabled_wholesale` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |
| Problème consigné | « page d’administration déclarée inerte par l’audit d’août » |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie la tâche de synchronisation des prix via Action Scheduler, dans le groupe `aiowc-wholesale`. Le désactiver annule cette tâche.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_ws_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_registration` | `true` | Accepte les demandes B2B. |
| `registration_approval` | `true` | Une demande arrive avec l’état `pending` ; si ce réglage est désactivé, elle est approuvée sur-le-champ. |
| `min_order_amount` | `0` | Le minimum de commande pour toute la boutique ; un rôle peut fixer le sien. |
| `hide_prices_guests` | `false` | Masque les prix et bloque l’achat pour les visiteurs non connectés. |
| `tax_exempt_roles` | `[]` | Les rôles traités comme exonérés de TVA dans le panier. |

## Rôles, prix et règles {#roles-prices-and-rules}

Trois notions, dans l’ordre où le résolveur de prix les consulte :

1. **Un prix par produit avec palier de quantité** : une ligne identifiée par le produit, la variation, le rôle et la quantité minimale. La meilleure ligne pour la quantité présente dans le panier l’emporte.
2. **Une règle de catégorie** : une ligne de règle sur le rôle, de type `category_discount`, dont les données JSON indiquent `category_ids`, un `discount_type` et un `discount_value`. Toutes les règles correspondantes sont évaluées, et le meilleur prix l’emporte.
3. **La remise propre au rôle** : `percentage` ou `fixed`, appliquée au prix normal du produit. Un rôle dont la remise est nulle n’apporte rien.

La première des trois qui produit un prix est retenue ; si aucune n’en produit, le client paie le prix ordinaire.

Un client grossiste est un utilisateur WordPress dont la métadonnée de statut de vente en gros vaut `approved` et à qui un rôle est attribué. Les demandes, les approbations et les refus sont tous enregistrés dans les métadonnées utilisateur, et non dans une table.

## Écran d’administration {#admin-screen}

L’onglet **Vente en gros** présente les rôles professionnels avec leur propre tarification, ainsi que les clients en attente d’approbation, dans trois sous-onglets : **Rôles**, **Inscriptions** et **Réglages**.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`. Toutes exigent `manage_woocommerce` (plus un nonce REST pour les requêtes authentifiées par cookie), sauf les deux routes d’inscription signalées autrement.

### Rôles {#roles}

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/wholesale/roles` | Liste les rôles. | – |
| POST | `/wholesale/roles` | Crée un rôle ; accepte `discount_type`, `discount_value`, `min_order_amount`, `tax_exempt`. | `role_key`, `name` |
| PUT / PATCH / POST | `/wholesale/roles/{id}` | Met à jour un rôle. | `id` |
| DELETE | `/wholesale/roles/{id}` | Supprime un rôle. | `id` |

### Prix et règles {#prices-and-rules}

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/wholesale/prices` | Les prix, filtrés par `product_id` et `role_id`. | – |
| POST | `/wholesale/prices` | Crée ou met à jour une ligne de prix, avec `variation_id` et `min_quantity`. | `product_id`, `role_id`, `price` |
| DELETE | `/wholesale/prices/{id}` | Supprime une ligne de prix. | `id` |
| GET | `/wholesale/rules` | Les règles, filtrées par `role_id`. | – |
| POST | `/wholesale/rules` | Crée une règle. | `role_id`, `rule_type`, `rule_data` |
| PUT / PATCH / POST | `/wholesale/rules/{id}` | Met à jour une règle. | `id` |
| DELETE | `/wholesale/rules/{id}` | Supprime une règle. | `id` |

### Inscriptions, vue d’ensemble et réglages {#registrations-overview-and-settings}

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| POST | `/wholesale/register` | Soumet une demande, avec le nom de l’entreprise, le numéro fiscal, le téléphone, l’adresse et un message. | Utilisateur connecté | `role_id` |
| GET | `/wholesale/register/status` | L’état de la demande de l’appelant. | Utilisateur connecté | – |
| GET | `/wholesale/registrations` | Les demandes en attente d’examen. | `manage_woocommerce` | – |
| POST | `/wholesale/registrations/{user_id}/approve` | Approuve une demande et attribue le rôle demandé. | `manage_woocommerce` | `user_id` |
| POST | `/wholesale/registrations/{user_id}/reject` | Refuse une demande, avec un `reason` facultatif. | `manage_woocommerce` | `user_id` |
| GET | `/wholesale/overview` | Les chiffres de la vue d’ensemble d’administration. | `manage_woocommerce` | – |
| GET | `/wholesale/settings` | Lit les réglages ci-dessus. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wholesale/settings` | Met à jour les réglages ci-dessus. | `manage_woocommerce` | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_product_get_price` | 99 | Remplace le prix par le prix de gros. |
| `woocommerce_product_get_regular_price` | 99 | Remplace le prix normal pour un client grossiste. |
| `woocommerce_product_variation_get_price` | 99 | La même chose pour les variations. |
| `woocommerce_product_variation_get_regular_price` | 99 | La même chose pour les variations. |
| `woocommerce_get_price_html` | 99 | Réécrit le prix affiché. |
| `woocommerce_get_price_html` | 100 | Masque le prix pour les visiteurs non connectés quand `hide_prices_guests` est activé. |
| `woocommerce_is_purchasable` | 100 | Bloque l’achat par les visiteurs non connectés, selon le même réglage. |
| `woocommerce_before_calculate_totals` | 99 | Applique les prix de gros au panier. |
| `woocommerce_check_cart_items` | 10 | Impose le montant minimal de commande. |
| `woocommerce_cart_totals_before_order_total` et `woocommerce_review_order_before_order_total` | 10 | Affiche ce que le client a économisé. |
| `woocommerce_customer_is_vat_exempt` | 10 | Applique l’exonération de taxe du rôle. |
| `woocommerce_cart_item_name` | 10 | Signale qu’une ligne du panier est au prix de gros. |
| `woocommerce_account_menu_items` | 10 | Ajoute la page d’inscription à la vente en gros dans Mon compte. |
| `woocommerce_account_wholesale-register_endpoint` | 10 | Affiche cette page. |
| `woocommerce_register_form` | 10 | Ajoute les champs de vente en gros au formulaire d’inscription. |
| `woocommerce_created_customer` | 10 | Traite une demande de vente en gros envoyée à la création du compte. |
| `wp_loaded` | 10 | Traite le POST du formulaire d’inscription autonome. |

Le gestionnaire d’inscription n’est pas enregistré dans `wp-admin` ; les gestionnaires des prix et du panier le sont toujours.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_wholesale_roles` | Les rôles : clé (unique), nom, type et valeur de remise, montant minimal de commande, indicateur d’exonération de taxe, indicateur d’activité. |
| `{prefix}aiowc_wholesale_prices` | Les prix par produit : produit, variation, rôle, prix, quantité minimale. Unique pour cette combinaison. |
| `{prefix}aiowc_wholesale_rules` | Les règles des rôles : type, données JSON, indicateur d’activité, priorité. |

Les données de la demande, le rôle demandé, le statut d’approbation et l’éventuel motif de refus sont stockés dans les **métadonnées utilisateur**, et non dans une table.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Groupe | Travail |
| --- | --- | --- | --- |
| `aiowc_wholesale_price_sync` | 6 heures | `aiowc-wholesale` | Reporte le prix par rôle d’un produit variable sur ses variations qui n’en ont pas, et supprime les lignes de prix dont le produit ou la variation a été supprimé. |

## Limites des droits {#entitlement-limits}

`wholesale` est une autorisation accordée ou non, sans plafond sur les rôles, les prix ou les clients grossistes. Les limites chiffrées sont des réglages de la boutique : les montants minimaux de commande, pour toute la boutique et par rôle.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif. Sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- Il n’existe pas d’écran pour définir le prix de gros d’un produit : les prix doivent être envoyés directement à `/wholesale/prices`.
- `rule_type` est une chaîne libre dans la table, et la route de création accepte n’importe quelle valeur, mais le résolveur ne cherche jamais que `category_discount`. Une règle d’un autre type est stockée et jamais consultée.
