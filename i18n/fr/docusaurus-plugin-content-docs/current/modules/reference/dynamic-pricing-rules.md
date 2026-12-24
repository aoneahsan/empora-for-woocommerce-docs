---
id: dynamic-pricing-rules
title: "Règles de prix dynamiques"
description: "Le moteur premium de prix par quantité : des règles par paliers selon le produit, la catégorie ou le rôle du client, avec badge de remise, ancien prix barré et cache des prix."
keywords:
  - woocommerce bulk pricing
  - tiered pricing
  - role based pricing
  - quantity discounts
format: md
---
## Présentation {#overview}

Le module Règles de prix dynamiques est le moteur de prix premium, pensé pour les prix liés aux quantités : plus on achète, moins on paie. Une règle porte des paliers, un type de remise et une cible (des produits, des catégories ou des rôles de clients précis, chacun dans sa propre table), et le prix calculé est mis en cache pour qu’une page de catalogue ne réévalue pas toutes les règles pour chaque produit à chaque requête.

Là où le module gratuit [Prix dynamiques](/modules/reference/dynamic-pricing) couvre les prix des produits, les remises sur le panier et les cadeaux offerts, celui-ci se concentre sur le prix du produit et va plus loin : un badge de remise au texte configurable, le prix d’origine affiché barré, un choix explicite de cumul et un cache à la durée de vie configurable.

Il s’adresse aux boutiques qui vendent en volume, où le prix dépend de la quantité et de l’acheteur.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `dynamic-pricing-rules` |
| Niveau | Premium |
| Clé de droit | `dynamic-pricing-rules` |
| Onglet d’administration | `pricing-rules` |
| Option d’activation | `aiowc_module_enabled_dynamic-pricing-rules` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les six tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches.

`registerHooks()` s’arrête tôt dans deux cas : quand la licence n’accorde pas `dynamic-pricing-rules`, et quand `enable_dynamic_pricing` est désactivé. Désactiver ce réglage retire donc entièrement de la requête les routes REST et tous les filtres de prix.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_dpr_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_dynamic_pricing` | `true` | Interrupteur général. Désactivé : aucun hook, aucune route et aucun changement de prix. |
| `show_discount_badge` | `true` | Indique si un badge s’affiche sur un produit remisé. |
| `badge_text` | `Save {amount}!` | Le texte du badge. `{amount}` est remplacé par l’économie. |
| `show_original_price` | `true` | Indique si le prix non remisé s’affiche à côté du nouveau. |
| `apply_to_sale_products` | `false` | Indique si les produits déjà en promotion reçoivent une remise supplémentaire. **Désactivé par défaut.** |
| `stack_rules` | `false` | Indique si plusieurs règles applicables se cumulent, ou si seule la meilleure s’applique. **Désactivé par défaut.** |
| `cache_duration` | `3600` | Durée de mise en cache d’un prix calculé, en secondes : une heure. |

Les trois derniers sont transmis au service de prix au démarrage du module : les modifier change donc la façon dont les prix sont calculés, et pas seulement leur affichage.

## Règles {#rules}

| Champ | Signification |
| --- | --- |
| `rule_type` | Le genre de règle. `bulk` par défaut. |
| `discount_type` | `percentage` ou `fixed`. Pourcentage par défaut. |
| `discount_value` | Le montant, stocké avec quatre décimales. |
| `tiers` | Les paliers d’une règle « Paliers de quantité » : de, à et remise. |
| `priority` | Détermine la règle préférée quand plusieurs correspondent. |
| `stack_rules` | Remplace, pour cette règle, le réglage de cumul du module. |
| `apply_to_sale_products` | Remplace, pour cette règle, le réglage du module sur les articles en promotion. |
| `date_from`, `date_to` | La période pendant laquelle la règle est en vigueur. |
| `status` | `active` par défaut : contrairement au module gratuit, une nouvelle règle est ici en vigueur immédiatement. |

Le ciblage est relationnel et non en JSON : les produits, les catégories et les rôles d’une règle ont chacun leur propre table. Une règle peut donc en nommer autant qu’il faut, et la correspondance passe par une jointure plutôt que par un bloc décodé.

## Quand une règle s’applique {#when-a-rule-starts}

| Condition | Ce que vous saisissez | Elle s’applique quand |
| ------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| Une quantité achetée | À partir de la quantité | une ligne du panier atteint cette quantité |
| Paliers de quantité | Paliers : à partir de quelle quantité, et la remise de chacun | une ligne du panier atteint un palier ; le plus élevé atteint s’applique |
| Le total du panier | À partir de quel total | les produits du panier atteignent ce montant, avant remises, suppléments, livraison et taxes |
| Une combinaison de produits | Au moins deux ID de produit | tous les produits indiqués sont dans le panier ; la remise porte sur ces produits |
| Une catégorie de produits | Au moins un ID de catégorie | le produit appartient à l’une d’elles |
| Le rôle du client | Au moins un rôle | l’acheteur a l’un d’eux |
| Une période | Une date de début, une date de fin, ou les deux | le jour de début arrive, et jusqu’à la fin du dernier jour |

Une règle sans son nombre est refusée à l’enregistrement, car elle appliquerait une remise à tous les articles de la boutique.

## Choix du prix {#how-a-price-is-chosen}

Les règles candidates sont réunies pour le produit et triées par priorité ; ensuite, selon le réglage de cumul, soit **la meilleure s’applique**, soit **toutes se cumulent**. Le résultat est mis en cache sous une clé dérivée du produit, de la variation, du prix de base et du contexte de la requête : deux clients de rôles différents ne partagent donc pas un prix en cache.

Le cache est actualisé par une tâche en arrière-plan et peut être invalidé directement. Créer, modifier ou supprimer une règle l’invalide, et la durée de vie (TTL) est conservée comme filet de sécurité (voir le changement consigné plus bas).

## Écran d’administration {#admin-screen}

L’onglet **Règles de prix** liste les règles, les crée et les modifie avec leurs paliers et leur ciblage, et affiche l’utilisation de chacune. Les sept réglages du module se modifient depuis le même écran.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/pricing-rules` | Toutes les règles. | `manage_woocommerce` | – |
| POST | `/pricing-rules` | Crée une règle. | `manage_woocommerce` | – |
| PUT, PATCH, POST | `/pricing-rules/{id}` | Met à jour une règle. | `manage_woocommerce` | `id` |
| DELETE | `/pricing-rules/{id}` | Supprime une règle. | `manage_woocommerce` | `id` |
| GET | `/pricing-rules/{id}/usage` | Combien de fois la règle s’est appliquée. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/pricing-rules/settings` | Lit et enregistre les réglages du module. | `manage_woocommerce` | – |
| POST | `/pricing-rules/calculate` | Calcule le prix d’un produit selon les règles actuelles. | Publique, avec limite de débit | `product_id` |

`/calculate` est public et limité en débit, pour que la page produit puisse afficher en direct le prix du palier quand le client change la quantité.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_product_get_price` | Renvoie le prix d’un produit ajusté par les règles. |
| `woocommerce_product_variation_get_price` | La même chose pour une variation. |
| `woocommerce_before_calculate_totals` | Applique le prix ajusté aux lignes du panier. |
| `woocommerce_get_price_html` | Affiche le badge et le prix d’origine à côté du nouveau. |

Une surface volontairement étroite par rapport au module gratuit : celui-ci change le prix et sa présentation, et ne touche pas à l’affichage du panier ni de la commande.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_dpr_pricing_rules` | La règle : nom, type, type et valeur de remise, paliers, priorité, ses deux exceptions, période de validité, état. |
| `{prefix}aiowc_pricing_rule_conditions` | Les conditions d’une règle : type, opérateur et valeur. |
| `{prefix}aiowc_pricing_rule_products` | Les produits ciblés par une règle. |
| `{prefix}aiowc_pricing_rule_categories` | Les catégories ciblées par une règle. |
| `{prefix}aiowc_pricing_rule_roles` | Les rôles de clients ciblés par une règle. |
| `{prefix}aiowc_pricing_rule_usage` | Une ligne par application : la règle, le client, la commande et le montant remisé. |

La table des règles porte un préfixe `dpr_`, car le nom plus simple `aiowc_pricing_rules` appartient au module gratuit [Prix dynamiques](/modules/reference/dynamic-pricing). Les deux modules ne partagent jamais une ligne.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_pricing_cache_refresh` | toutes les heures | Reconstruit le cache des prix calculés. |
| `aiowc_pricing_rules_cleanup` | tous les jours | Élague les règles expirées et les anciennes lignes d’utilisation. |

Les deux tournent sur WP-Cron ; leur première exécution est planifiée une heure après l’activation du module.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

Contrairement au module gratuit, celui-ci n’expose **aucun** filtre pour ajouter un type de condition ou modifier le cumul : ce sont des réglages, pas des points d’extension.

## Limites des droits {#entitlement-limits}

`dynamic-pricing-rules` est une autorisation accordée ou non, sans plafond sur le nombre de règles, de paliers ou de cibles.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Deux modules filtrent `woocommerce_product_get_price`** : celui-ci et le module gratuit [Prix dynamiques](/modules/reference/dynamic-pricing). Quand les deux sont activés, chacun ajuste le même prix sans connaître l’autre, et le résultat dépend de l’ordre des filtres. Une boutique doit utiliser l’un ou l’autre.
- Il n’existe ni aperçu ni outil de test : on vérifie l’effet d’une règle en regardant un produit.
- `badge_text` ne prend en charge que la variable `{amount}` : un badge ne peut donc pas citer la quantité ni le palier qui a produit l’économie.

## Changements du 13 septembre 2026 {#changed-on-2026-09-13}

- 🔴 **Modifier une règle prend désormais effet immédiatement.** Le cache des prix était uniquement fondé sur le temps : un changement pouvait mettre jusqu’à `cache_duration` (une heure par défaut) à apparaître. Créer, modifier ou supprimer une règle invalide désormais le cache, et la durée de vie (TTL) est conservée comme filet de sécurité. Le problème avait un second niveau : la méthode d’invalidation elle-même ne faisait rien sur un cache d’objets sans vidage par groupe, car elle supprimait une clé que rien n’écrivait jamais. Elle incrémente désormais un numéro de génération intégré à la clé du cache, ce qui fonctionne avec tous les systèmes de cache.
- **La route de mise à jour accepte `PATCH` et `POST` en plus de `PUT`**, comme les modules comparables. Un client écrit pour ces verbes fonctionne désormais ici sans modification.
