---
id: bundles-enhanced
title: "Lots de produits (amélioré)"
description: "Un lot que le client compose à partir d’un produit existant, vérifié par sa table de règles avant d’être accepté, à prix dynamique ou fixe, ou placé par un shortcode."
keywords:
  - woocommerce bundle builder
  - configurable bundles
  - dynamic bundle pricing
  - bundle rules
format: md
---
## Présentation {#overview}

Le module Lots de produits (amélioré) rattache un lot à un produit WooCommerce existant et laisse le client le configurer avant de l’ajouter au panier. Le prix est soit **dynamique** (la somme de ce qui a été choisi, avec des remises en pourcentage facultatives), soit **fixe** pour tout le lot, quel que soit son contenu.

Ce qui le distingue du module plus simple [Lots de produits](/modules/reference/bundles), c’est sa table de règles : un lot porte des règles qui encadrent ce qui peut être configuré, évaluées par le service du configurateur avant que la configuration soit acceptée.

Le lot peut être placé avec un code court, en plus de la page produit : il n’a donc pas besoin de vivre dans le modèle produit habituel.

Il s’adresse aux boutiques où un lot se configure au lieu de simplement s’acheter.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `bundles-enhanced` |
| Niveau | Premium |
| Clé de droit | `bundles-enhanced` |
| Onglet d’administration | `bundles-enhanced` |
| Option d’activation | `aiowc_module_enabled_bundles-enhanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie la synchronisation des stocks.

`registerHooks()` s’arrête aussitôt dans deux cas : quand la licence n’accorde pas `bundles-enhanced`, et quand `enable_bundles` est désactivé. Désactiver ce réglage retire donc entièrement de la requête les routes REST et tous les hooks. Il **réaligne aussi la tâche de synchronisation à chaque requête** : si `sync_inventory_hourly` est activé, la tâche est planifiée, et s’il est désactivé, elle est déprogrammée ; changer le réglage prend donc effet sans autre action.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_pb_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_bundles` | `true` | Interrupteur général. Désactivé, il n’y a ni hooks, ni routes, ni interface de lots. |
| `sync_inventory_hourly` | `true` | Indique si la synchronisation horaire des stocks tourne. Réalignée à chaque requête. |

## Lots {#bundles}

| Champ | Signification |
| --- | --- |
| `name` | Le nom du lot. |
| `product_id` | Le produit WooCommerce auquel le lot est rattaché. |
| `pricing_mode` | `dynamic` (par défaut) ou un prix fixe. |
| `fixed_price` | Le prix de tout le lot, utilisé quand le mode de tarification est fixe. |
| `discount_percent` | Une remise en pourcentage, appliquée en mode dynamique. |
| `allow_variable_quantity` | Indique si le client peut changer les quantités des articles. Activé par défaut. |
| `track_inventory` | Indique si la disponibilité du lot découle du stock de ses composants. |
| `is_active` | Indique si le lot est proposé. |

Chaque article désigne un produit et, éventuellement, une variation, avec une quantité par défaut, minimale et maximale, un indicateur « facultatif », son propre pourcentage de remise et un ordre de tri.

## Règles {#rules}

Un lot peut porter des règles dans sa propre table, chacune étant un type de règle avec une valeur stockée. Elles sont évaluées par le service du configurateur quand une configuration est envoyée : une configuration qui enfreint une règle est refusée avant d’atteindre le panier, au lieu d’être corrigée après coup.

## Écran d’administration {#admin-screen}

L’onglet **Lots de produits** liste les lots avec une pagination, les crée et les modifie, et gère les articles de chaque lot. Les suppressions sont confirmées avant d’avoir lieu, et la liste a des états explicites (vide, en attente, en erreur) au lieu d’un tableau vide pendant le chargement.

Le module ajoute aussi un panneau à l’**écran de modification du produit** de WooCommerce : un lot peut ainsi se configurer depuis le produit auquel il appartient.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Description | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/bundles-enhanced` | Tous les lots. | `manage_woocommerce` | – |
| POST | `/bundles-enhanced` | Crée un lot. | `manage_woocommerce` | `name`, `pricing_mode` |
| GET | `/bundles-enhanced/{id}` | Un lot, avec ses articles. Lu par la boutique. | Publique, avec limite de débit | `id` |
| PATCH | `/bundles-enhanced/{id}` | Met à jour un lot. | `manage_woocommerce` | – |
| DELETE | `/bundles-enhanced/{id}` | Supprime un lot. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/bundles-enhanced/settings` | Lit et enregistre les réglages du module. | `manage_woocommerce` | – |
| POST | `/bundles-enhanced/{id}/configure` | Calcule le prix d’une configuration et la valide sans l’ajouter. | Nonce, avec limite de débit | `id`, `selections` |
| POST | `/bundles-enhanced/add-to-cart` | Ajoute un lot configuré au panier. | Nonce, avec limite de débit | `bundle_id`, `selections` |

`/configure` est ce qui permet au configurateur d’afficher un prix à jour au fil des choix du client, sans rien engager dans le panier.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_single_product_summary` | Affiche le configurateur de lot sur la page produit. |
| `woocommerce_add_to_cart_validation` | Refuse une configuration qui enfreint les règles du lot. |
| `woocommerce_add_cart_item_data` | Enregistre la configuration dans l’article du panier. |
| `woocommerce_get_cart_item_from_session` | La restaure quand le panier est reconstruit à partir de la session. |
| `woocommerce_before_calculate_totals` | Calcule le prix du lot selon son mode de tarification. |
| `woocommerce_get_item_data` | Liste le contenu choisi sous la ligne du panier. |
| `woocommerce_checkout_create_order_line_item` | Écrit la configuration sur la ligne de commande. |
| `woocommerce_product_data_tabs` / `_panels` | Ajoute le panneau du lot à l’écran de modification du produit. |

Le **code court** `[aiowc_bundle]` affiche un configurateur de lot n’importe où sur le site.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_pb_bundles` | Le lot : nom, produit auquel il est rattaché, mode de tarification, prix fixe, pourcentage de remise, indicateurs de quantité et de stock, indicateur d’activité. |
| `{prefix}aiowc_pb_bundle_items` | Le contenu : produit et variation, quantité par défaut, minimale et maximale, indicateur « facultatif », remise par article, ordre de tri. |
| `{prefix}aiowc_bundle_rules` | Les contraintes d’un lot : type de règle et valeur stockée. |

Les deux premières portent le préfixe `pb_`, car les noms plus simples appartiennent au module distinct [Lots de produits](/modules/reference/bundles). Chaque module possède ses propres tables, et aucun ne lit celles de l’autre.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_bundles_sync_inventory` | toutes les heures | Remet la disponibilité des lots en accord avec le stock des composants. |

La tâche tourne sur WP-Cron, et elle est planifiée ou déprogrammée à chaque requête pour suivre `sync_inventory_hourly`.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

Le module n’expose aucun filtre pour la tarification des lots ni pour ajouter un type de règle.

## Limites des droits {#entitlement-limits}

`bundles-enhanced` est une autorisation accordée ou non, sans plafond sur le nombre de lots, d’articles ou de règles.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Deux modules de lots sont livrés, et les deux peuvent être activés en même temps.** Celui-ci et [Lots de produits](/modules/reference/bundles) interviennent tous deux sur le panier et calculent tous deux le prix des lots. Rien ne détecte qu’ils sont actifs ensemble : une boutique doit donc en choisir un.
- Les types de règles qu’un lot peut porter sont stockés sous forme de lignes libres type-valeur, sans filtre pour les étendre : une contrainte que le configurateur n’implémente pas déjà ne peut pas être ajoutée sans modifier le module.
- `track_inventory` est un indicateur par lot, mais la synchronisation tourne pour tout le module selon un cycle horaire fixe : la disponibilité peut donc avoir jusqu’à une heure de retard sur le stock réel.
- Il n’existe pas d’action de duplication sur un lot : un lot semblable se construit à partir de zéro.
