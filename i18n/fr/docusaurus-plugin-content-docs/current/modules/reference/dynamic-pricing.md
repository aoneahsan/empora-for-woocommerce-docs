---
id: dynamic-pricing
title: "Prix dynamiques : les règles gratuites"
sidebar_label: "Prix dynamiques"
description: "Le moteur de prix du noyau gratuit, trois outils en un : des règles qui changent le prix d’un produit, des remises sur tout le panier et des cadeaux ajoutés quand les conditions sont là."
keywords:
  - woocommerce dynamic pricing
  - cart discount rules
  - free gift rule
  - automatic discounts
format: md
---
## Présentation {#overview}

Le module Prix dynamiques est l’un des huit modules du noyau gratuit. Il applique des règles qui changent ce que paie un client, de trois façons distinctes : en ajustant le **prix d’un produit**, en appliquant une **remise sur le panier**, ou en ajoutant un **cadeau** au panier quand les conditions de la règle sont remplies.

Ce sont trois mécanismes vraiment différents. Une règle de prix de produit filtre les accesseurs de prix de WooCommerce : le nouveau prix apparaît donc partout où un prix s’affiche (liste de la boutique, page produit, prix des variations, ligne du panier). Une remise sur le panier prend la forme de frais négatifs dans les totaux du panier. Une règle de cadeau place un produit dans le panier et l’y garde selon les conditions du module, pas celles du client.

C’est le moteur de prix du noyau gratuit, disponible avec toutes les formules.

Pour des paliers de quantité selon le rôle du client, avec badge de remise et cache des prix, le module premium [Règles de prix dynamiques](/modules/reference/dynamic-pricing-rules) va plus loin, sur le seul prix du produit.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `dynamic_pricing` |
| Niveau | **Free**, dans le noyau gratuit |
| Clé de droit | `dynamic_pricing` |
| Onglet d’administration | `dynamic-pricing` |
| Option d’activation | `aiowc_module_enabled_dynamic_pricing` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous et planifie la tâche de nettoyage.

`registerHooks()` ne fait aucune vérification de licence par lui-même et ne lit aucun réglage d’activation : il enregistre sans condition les routes REST, les trois mécanismes d’application, les gestionnaires côté boutique et l’écouteur de la tâche. Comme le module fait partie du niveau gratuit, le contrôle du droit l’accorde de toute façon avec toutes les formules.

## Réglages {#settings}

Deux réglages valables pour tout le module sont regroupés dans l’option `aiowc_dyp_settings`, initialisée au premier chargement :

| Clé | Valeur par défaut | Effet |
| --- | --- | --- |
| `conflict_strategy` | `highest_priority` | La façon de concilier plusieurs règles applicables : `highest_priority`, `first`, `best_discount` ou `stack_all`. |
| `usage_retention_days` | `90` | Durée de conservation des lignes d’utilisation, de 7 à 3 650 jours, valeur ensuite transmise au filtre `aiowc_dynamic_pricing_usage_retention_days`. |

Ils se modifient dans l’onglet **Réglages** de l’écran d’administration, ou par `/dynamic-pricing/settings`. Tout le reste s’exprime règle par règle : c’est pourquoi la ligne d’une règle porte ses propres champs d’exclusivité, d’articles en promotion et de limite d’utilisation.

## Types de règles {#rule-types}

| `rule_type` | Effet |
| --- | --- |
| `product_price` | Change le prix d’un produit, par les filtres de prix de WooCommerce. |
| `cart_discount` | Applique au panier une remise sous forme de frais négatifs. |
| `free_gift` | Ajoute gratuitement un produit au panier quand les conditions sont remplies. |

| `discount_type` | Signification |
| --- | --- |
| `percentage` | Un pourcentage de remise. |
| `fixed` | Un montant fixe de remise. |
| `fixed_product` | Un prix fixe pour le produit, au lieu d’un montant de remise. |

L’état d’une règle est `active`, `draft`, `scheduled` ou `expired`, et la tâche de nettoyage fait passer à l’état expiré les règles dont la date de fin est dépassée.

## Règles {#rules}

| Champ | Signification |
| --- | --- |
| `conditions` | Quand la règle s’applique, stocké en JSON. |
| `discount_config` | Ce qu’elle fait quand elle s’applique, stocké en JSON. |
| `priority` | La règle qui l’emporte quand plusieurs correspondent. |
| `start_date`, `end_date` | La période pendant laquelle la règle est en vigueur. |
| `usage_limit` | Le nombre total d’utilisations autorisées de la règle. |
| `usage_limit_per_user` | Le nombre d’utilisations autorisées pour un même client. |
| `is_exclusive` | Si activé, cette règle s’applique seule et aucune autre ne s’y cumule. |
| `exclude_sale_items` | Laisse de côté les produits déjà en promotion. |
| `created_by` | L’administrateur qui a créé la règle. |

Chaque application est enregistrée dans la table d’utilisation avec la règle, la commande, le client et le montant remisé : c’est à la fois ce qui permet d’appliquer les limites et ce que comptent les statistiques par règle.

## Cadeaux {#free-gifts}

Une règle de cadeau ajoute son produit au panier. Cette ligne appartient au module : il remplace son prix, son nom, sa commande de quantité et son lien de retrait, et réagit quand le client la retire ou quand le panier change au point que la règle ne s’applique plus. C’est pourquoi le module intervient sur une si grande partie de l’affichage des articles du panier : un cadeau dont le client pourrait changer le prix, ou qu’il pourrait garder sans remplir les conditions, ne serait pas un cadeau.

## Conflits entre règles {#conflicts-between-rules}

Plusieurs règles peuvent correspondre à un même produit ou à un même panier. Une règle exclusive l’emporte seule ; sinon, le résolveur de conflits applique la `conflict_strategy` enregistrée, et la possibilité de cumuler deux règles précises passe par le filtre `aiowc_dynamic_pricing_can_stack_rules`. Un type de condition que le module ne reconnaît pas est transmis à `aiowc_dynamic_pricing_evaluate_condition` : une boutique peut ainsi ajouter les siens sans modifier le module.

## Écran d’administration {#admin-screen}

L’onglet **Prix dynamiques** liste les règles avec une vue d’ensemble de leur nombre et de leur fréquence d’application, les crée et les modifie, en duplique une, supprime par lot et affiche les statistiques par règle. Un point de terminaison d’**aperçu** calcule le prix d’une règle hypothétique avant son enregistrement. Un onglet **Réglages** modifie la stratégie de conflit et la durée de conservation de l’historique d’utilisation.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`, répondent avec l’enveloppe `{ success, data, message }` et exigent `manage_woocommerce`.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/dynamic-pricing/rules` | Toutes les règles. | – |
| POST | `/dynamic-pricing/rules` | Crée une règle. | `name`, `rule_type` |
| GET | `/dynamic-pricing/rules/{id}` | Une règle. | `id` |
| PATCH / PUT / POST | `/dynamic-pricing/rules/{id}` | Met à jour une règle. Les trois verbes sont enregistrés. | `id` |
| DELETE | `/dynamic-pricing/rules/{id}` | Supprime une règle. | `id` |
| POST | `/dynamic-pricing/rules/{id}/duplicate` | Copie une règle. | `id` |
| GET | `/dynamic-pricing/rules/{id}/stats` | Combien de fois la règle s’est appliquée, et pour quel montant. | `id` |
| POST | `/dynamic-pricing/bulk` | Applique une action à plusieurs règles à la fois. | `action`, `ids` |
| GET | `/dynamic-pricing/overview` | Les chiffres affichés dans la vue d’ensemble. | – |
| POST | `/dynamic-pricing/preview` | Calcule le prix d’une règle sans l’enregistrer. | `rule_type` |
| GET | `/dynamic-pricing/settings` | Le groupe de réglages, converti et borné. | – |
| POST / PUT / PATCH | `/dynamic-pricing/settings` | N’écrit que les clés envoyées ; répond avec ce qui a été stocké. | – |

Toutes les routes sont réservées aux administrateurs ; la boutique obtient ses prix par les filtres de WooCommerce, et non en appelant l’API.

## Intégration à WooCommerce {#woocommerce-integration}

Ce module a la plus large surface de hooks de tous les modules de prix, car changer un prix de façon crédible, c’est le changer partout où il s’affiche.

| Domaine | Hooks |
| --- | --- |
| Prix du produit | `woocommerce_product_get_price`, `_get_regular_price`, `_get_sale_price`, `_is_on_sale`, et les trois filtres `product_variation_get_*` correspondants, plus `woocommerce_variation_prices_price` |
| Affichage du prix | `woocommerce_get_price_html`, `woocommerce_after_shop_loop_item_title`, `woocommerce_single_product_summary` |
| Totaux du panier | `woocommerce_before_calculate_totals`, `woocommerce_cart_calculate_fees`, `woocommerce_cart_totals_before_order_total`, `woocommerce_review_order_before_order_total` |
| Lignes du panier | `woocommerce_cart_item_price`, `_subtotal`, `_name`, `_quantity`, `_remove_link`, `_removed` |
| Cycle de vie du panier | `woocommerce_add_to_cart`, `woocommerce_cart_updated`, `woocommerce_cart_loaded_from_session` |
| Coupons | `woocommerce_applied_coupon`, `woocommerce_removed_coupon` : une règle peut ainsi réagir à l’utilisation d’un coupon |
| Commande | `woocommerce_checkout_create_order`, `woocommerce_checkout_order_processed`, `woocommerce_order_status_completed` : enregistrement de l’utilisation |
| Affichage de la commande | `woocommerce_order_details_after_order_table`, `woocommerce_admin_order_data_after_billing_address` |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_pricing_rules` | La règle : nom, slug, description, type, état, priorité, conditions et configuration de la remise en JSON, période de validité, limites et nombre d’utilisations, exclusivité, exclusion des articles en promotion, créateur. |
| `{prefix}aiowc_rule_usage` | Une ligne par application : la règle, la commande, le client et le montant remisé. |

`aiowc_pricing_rules` est la table de ce module. Le module premium [Règles de prix dynamiques](/modules/reference/dynamic-pricing-rules) garde la sienne sous un préfixe `dpr_` : le module gratuit et le module premium ne partagent donc jamais une ligne.

## Tâches en arrière-plan {#background-jobs}

| Hook | Travail |
| --- | --- |
| `aiowc_dynamic_pricing_cleanup` | Fait passer à l’état expiré les règles dont la date de fin est dépassée, et élague les anciennes lignes d’utilisation. |

La tâche tourne sur Action Scheduler.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Rôle |
| --- | --- |
| `aiowc_dynamic_pricing_evaluate_condition` | Filtre : évalue un type de condition que le module ne connaît pas. |
| `aiowc_dynamic_pricing_can_stack_rules` | Filtre : décide si deux règles applicables peuvent se combiner. |
| `aiowc_dynamic_pricing_usage_retention_days` | Filtre : durée de conservation des lignes d’utilisation. |
| `aiowc_track_event` | Le module est activé ou désactivé. |
| `aiowc_capture_error` | Une erreur est interceptée pendant l’évaluation ou l’application d’une règle. |

## Limites des droits {#entitlement-limits}

`dynamic_pricing` est accordé avec toutes les formules, y compris la formule Free, sans plafond sur le nombre de règles. Les limites d’utilisation sont des réglages propres à chaque règle, pas des limites de licence.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Deux modules filtrent `woocommerce_product_get_price`** : celui-ci et le module premium [Règles de prix dynamiques](/modules/reference/dynamic-pricing-rules). Quand les deux sont activés, chacun ajuste le même prix sans connaître l’autre : le prix obtenu dépend alors de l’ordre des filtres, et non de la résolution des conflits de l’un ou l’autre module. Une boutique doit utiliser l’un ou l’autre.
- Les réglages ne comportent aucun interrupteur d’arrêt côté boutique : le module est soit actif avec tous ses hooks, soit entièrement désactivé.
- Les règles expirent par une tâche en arrière-plan au lieu d’être vérifiées à la lecture : une règle peut donc s’appliquer brièvement après sa date de fin, jusqu’au prochain passage de la tâche.
- Le point de terminaison d’aperçu calcule le prix d’une règle isolément ; il ne montre pas comment elle interagirait avec les autres règles déjà actives.
