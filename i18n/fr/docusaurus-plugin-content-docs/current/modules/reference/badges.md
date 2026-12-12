---
id: badges
title: "Badges et étiquettes de produit"
description: "Affichez des étiquettes promo, nouveauté et rupture de stock sur les images des produits, à la main ou par des règles qu’une tâche en arrière-plan réévalue sur tout le catalogue."
keywords:
  - woocommerce product badges
  - sale labels
  - product ribbons
  - badge rules
format: md
---
## Présentation {#overview}

Le module Badges et étiquettes de produit affiche une petite étiquette sur l’image d’un produit : « Sale », « New », « Out of stock » et tout ce que la boutique définit d’autre. Un badge peut être attaché à un produit à la main, ou automatiquement par des règles qu’une tâche en arrière-plan réévalue sur tout le catalogue.

Il s’adresse aux boutiques qui veulent signaler des produits dans les listes de la boutique et sur la page produit sans modifier un modèle du thème.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `badges` |
| Niveau | Premium |
| Clé de droit | `badges` |
| Onglet d’administration | `badges`, dans **Prix et promotions** |
| Option d’activation | `aiowc_module_enabled_badges` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie la tâche d’évaluation des règles. Le désactiver annule la planification de cette tâche.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_bdg_settings` ; les anciennes options par clé `aiowc_bdg_<key>` sont migrées à la première lecture.

| Nom dans l’API | Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- | --- |
| `enableOnShop` | `enable_on_shop` | `true` | Affiche les badges dans les listes de la boutique et des catégories. |
| `enableOnSingle` | `enable_on_single` | `true` | Affiche les badges sur la page produit. |
| `maxBadgesPerProduct` | `max_badges_per_product` | `3` | Nombre maximal de badges affichés pour un même produit. |
| `defaultPosition` | `default_position` | `top_left` | Coin qu’occupe un badge qui n’a pas de position propre. |
| `newProductDays` | `new_product_days` | `30` | Âge en dessous duquel la condition de règle `new` considère un produit comme nouveau. |

Les deux réglages d’affichage sont lus une seule fois, à l’enregistrement des hooks : désactiver `enableOnShop` ou `enableOnSingle` signifie que le gestionnaire correspondant n’est jamais construit pendant cette requête.

## Écran d’administration {#admin-screen}

L’onglet **Badges** est un écran provisoire. Il affiche un titre, un bouton « Ajouter un badge » et un tableau d’une ligne montrant un badge d’exemple « Hot Sale ». Aucune commande n’est reliée à une requête, et la page n’appelle aucun point de terminaison : les routes des badges, des règles et des attributions ci-dessous ne sont accessibles qu’en appelant l’API directement.

## Fiches des badges {#badge-records}

Une ligne de badge porte son titre, un type (`text` par défaut), le texte à afficher, la couleur de fond et celle du texte, la taille de police, le rayon de la bordure, la position, une URL d’image facultative, un SVG en ligne facultatif et une classe CSS facultative. Par défaut, les couleurs sont un fond rouge et un texte blanc.

## Règles {#rules}

Une règle attache un badge à tous les produits qui remplissent une condition. Le moteur de règles comprend huit types de conditions ; tout autre type ne correspond à rien :

| Type de condition | Correspond à |
| --- | --- |
| `on_sale` | Le produit est en promotion. |
| `new` | Date de publication comprise dans `newProductDays`. |
| `featured` | L’indicateur « mis en avant » de WooCommerce. |
| `stock_status` | L’état du stock. |
| `price_range` | Le prix comparé à la valeur de la règle. |
| `category` | La catégorie du produit. |
| `tag` | L’étiquette du produit. |
| `custom_field` | Une valeur méta de produit nommée. |

Chaque règle porte un opérateur et une priorité, en plus de son type de condition et de sa valeur.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et exigent `manage_woocommerce` (plus un nonce REST pour les requêtes authentifiées par cookie), sauf la lecture par produit, qui est ouverte et limitée à 120 requêtes par minute.

| Méthode | Chemin | Description | Arguments requis |
| --- | --- | --- | --- |
| GET | `/badges` | Liste les badges. | – |
| POST | `/badges` | Crée un badge ; accepte `title`, `type`, `text`, `position`. | `title` |
| GET | `/badges/{id}` | Lit un badge. | `id` |
| PUT / PATCH / POST | `/badges/{id}` | Met à jour un badge. | `id` |
| DELETE | `/badges/{id}` | Supprime un badge. | `id` |
| GET | `/badges/overview` | Totaux pour la vue d’ensemble de l’administration. | – |
| GET | `/badges/settings` | Lit les réglages ci-dessus. | – |
| PUT / PATCH / POST | `/badges/settings` | Met à jour les réglages ci-dessus. | – |
| POST | `/badges/{badge_id}/assign` | Attache un badge à un produit. | `badge_id`, `product_id` |
| POST | `/badges/{badge_id}/unassign` | Détache un badge d’un produit. | `badge_id`, `product_id` |
| GET | `/badges/{badge_id}/rules` | Liste les règles d’un badge. | `badge_id` |
| POST | `/badges/{badge_id}/rules` | Crée une règle ; accepte `condition_value`, `operator`, `priority`. | `badge_id`, `condition_type` |
| PUT / PATCH / POST | `/badges/rules/{rule_id}` | Met à jour une règle. | `rule_id` |
| DELETE | `/badges/rules/{rule_id}` | Supprime une règle. | `rule_id` |
| GET | `/badges/product/{product_id}` | Les badges qui s’appliquent actuellement à un produit. Lecture ouverte, avec limite de débit. | `product_id` |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_before_shop_loop_item_title` | 9 | Affiche les badges du produit dans les listes (uniquement si `enableOnShop` est activé). |
| `woocommerce_sale_flash` | 10 | Filtre la pastille promo de WooCommerce. |
| `woocommerce_before_single_product_summary` | 9 | Affiche les badges du produit sur la page produit (uniquement si `enableOnSingle` est activé). |
| `wp_enqueue_scripts` | 10 | Met en file d’attente la feuille de style des badges. |
| `wp_head` | 99 | Émet le CSS en ligne de chaque badge. |

Les gestionnaires côté boutique sont entièrement ignorés dans `wp-admin`.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_badges` | Définitions des badges : texte, couleurs, taille, rayon, position, image ou SVG, classe. |
| `{prefix}aiowc_badge_rules` | Règles : type de condition, valeur, opérateur et priorité, par badge. |
| `{prefix}aiowc_badge_assignments` | Attributions directes d’un badge à un produit. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Groupe | Travail |
| --- | --- | --- | --- |
| `aiowc_badge_rule_evaluate` | 6 heures | `aiowc-badges` | Réévalue chaque règle sur tout le catalogue et met à jour les attributions. |

## Limites des droits {#entitlement-limits}

`badges` est une autorisation accordée ou non. La licence ne fixe aucun plafond sur le nombre de badges, de règles ou d’attributions ; la seule limite chiffrée est `maxBadgesPerProduct`, un réglage de la boutique et non de la licence.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.
