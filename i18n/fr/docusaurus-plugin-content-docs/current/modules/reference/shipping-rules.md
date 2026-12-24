---
id: shipping-rules
title: "Règles de livraison conditionnelles"
description: "Affichez, masquez ou recalculez les tarifs de livraison que WooCommerce a déjà produits, avec des règles conditionnées par le panier, la destination, le client et les coupons."
keywords:
  - woocommerce conditional shipping
  - hide shipping method
  - shipping rules
  - free shipping rule
format: md
---
## Présentation {#overview}

Le module Règles de livraison conditionnelles ne crée aucun mode de livraison. Il modifie les tarifs que WooCommerce a déjà produits : il masque un mode quand le panier n’y a pas droit, en fait apparaître un qui est normalement masqué, remplace un coût, l’augmente ou le rend gratuit.

Comme il filtre `woocommerce_package_rates`, il fonctionne avec les modes que la boutique possède déjà (forfait, livraison gratuite, extension d’un transporteur) au lieu de les remplacer. Une règle indique une action, un mode ciblé facultatif, un coût, une priorité et les conditions dans lesquelles elle s’applique.

Il s’adresse aux boutiques dont les modes de livraison sont justes, mais dont la disponibilité dépend du panier.

Pour créer plutôt une nouvelle méthode dont le prix suit des règles, voir [Règles de livraison avancées](/modules/reference/advanced-shipping).

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `shipping-rules` |
| Niveau | Premium |
| Clé de droit | `shipping-rules` |
| Onglet d’administration | `shipping-rules` |
| Option d’activation | `aiowc_module_enabled_shipping-rules` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie la tâche d’actualisation du cache.

`registerHooks()` s’arrête aussitôt si la licence n’accorde pas `shipping-rules`. Les routes REST s’enregistrent ensuite, et le filtre des tarifs ne s’enregistre que si `enable_filter` est activé : désactiver ce réglage empêche le module de toucher au paiement tout en laissant ses écrans et ses routes fonctionner.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_as_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_filter` | `true` | Indique si les règles s’appliquent ou non aux tarifs du paiement. |
| `dimensional_weight_enabled` | `false` | Indique si un poids volumétrique est calculé et proposé comme condition. |
| `dimensional_weight_factor` | `5000.0` | Le diviseur utilisé pour ce calcul. |
| `free_shipping_threshold` | `0.0` | Un total de panier au-delà duquel la livraison est gratuite. Zéro signifie aucun seuil. |

## Règles {#rules}

Une règle porte une seule action :

| Action | Effet sur les tarifs produits par WooCommerce |
| --- | --- |
| `show` | Fait apparaître le mode ciblé. |
| `hide` | Retire le mode ciblé du paiement. |
| `set_cost` | Remplace le coût du mode par celui de la règle. |
| `add_cost` | Ajoute le coût de la règle à celui du mode. |
| `free` | Met le coût à zéro. |
| `disable` | Désactive la règle sans la supprimer. |

Les règles sont classées par priorité, et chacune peut être limitée à une zone personnalisée définie par ce module plutôt qu’à une zone WooCommerce.

## Conditions {#conditions}

Les conditions sont stockées par règle et évaluées avec les opérateurs `>=`, `<=`, `=`, `!=`, `in`, `not_in` et `between`.

| Nature de la condition | Types |
| --- | --- |
| Numérique | `cart_total`, `weight`, `item_count`, `dimensional_weight` |
| Texte | `country`, `state`, `postcode` |
| Liste | `category`, `product`, `user_role`, `coupon_applied` |

`dimensional_weight` n’a de sens que si `dimensional_weight_enabled` est activé ; sinon, la valeur n’est pas calculée.

## Zones personnalisées {#custom-zones}

Le module tient sa propre table de zones : une règle peut cibler un ensemble de pays, de régions et de codes postaux qui ne correspond à aucune zone de livraison WooCommerce. Une zone a un nom, ses listes de pays, de régions et de codes postaux, une priorité et un indicateur d’activité.

## Écran d’administration {#admin-screen}

Ce module a **deux** interfaces d’administration, qui ne sont pas un seul et même écran.

- **Règles de livraison**, dans l’administration d’Empora, est l’écran React auquel on accède par l’onglet du module.
- Un élément de menu de premier niveau distinct, **Règles de livraison**, est enregistré dans l’administration de WordPress elle-même par le gestionnaire d’administration PHP du module, avec une icône d’avion en position 58 du menu. Il affiche un simple tableau des règles et un formulaire de création, enregistre par `admin_post_aiowc_as_save_rule` et supprime par `admin_post_aiowc_as_delete_rule`, tous deux protégés par un nonce et une vérification de la capacité `manage_woocommerce`.

Les deux lisent et écrivent la même table de règles : une règle créée dans l’une apparaît dans l’autre.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`, répondent avec l’enveloppe `{ success, data, message }` et exigent `manage_woocommerce`.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/shipping/rules` | Toutes les règles. | – |
| POST | `/shipping/rules` | Crée une règle. | `name` |
| PATCH / PUT / POST | `/shipping/rules/{id}` | Met à jour une règle. Les trois verbes sont enregistrés. | `id` |
| DELETE | `/shipping/rules/{id}` | Supprime une règle. | `id` |
| GET / PATCH / PUT / POST | `/shipping/rules/settings` | Lit et enregistre les réglages du module. | – |
| GET | `/shipping/zones` | Toutes les zones personnalisées. | – |
| POST | `/shipping/zones` | Crée une zone personnalisée. | `name` |
| PATCH / PUT / POST | `/shipping/zones/{id}` | Met à jour une zone personnalisée. | `id` |
| DELETE | `/shipping/zones/{id}` | Supprime une zone personnalisée. | `id` |
| POST | `/shipping/calculate` | Évalue les règles sur un contexte de panier fourni. | – |

Ces routes se trouvent sous `/shipping/`, tandis que le module distinct [Règles de livraison avancées](/modules/reference/advanced-shipping) détient `/shipping-rules/`. Les deux préfixes sont distincts à dessein, pour qu’aucun des deux modules ne masque les routes de l’autre.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_package_rates` | Applique les règles correspondantes aux tarifs produits par WooCommerce : c’est toute la fonctionnalité. |
| `admin_menu` | Enregistre la page d’administration WordPress autonome. |
| `admin_post_aiowc_as_save_rule` / `_delete_rule` | Traite les envois de formulaire de cette page. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_shipping_rules` | La règle : nom, action, identifiant du mode ciblé, coût, priorité, indicateur d’activité, et la zone à laquelle elle s’applique. |
| `{prefix}aiowc_shipping_conditions` | Une ligne par condition d’une règle : type, opérateur, valeur, ordre de tri. |
| `{prefix}aiowc_shipping_zones_custom` | Les zones propres au module : nom, pays, régions, codes postaux, priorité, indicateur d’activité. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_shipping_cache_refresh` | toutes les heures | Reconstruit le jeu de règles mis en cache que lit le filtre des tarifs. |

Cette tâche tourne sur WP-Cron, planifiée une heure après l’activation du module.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

Le module n’expose aucun filtre pour ajouter votre propre type de condition.

## Limites des droits {#entitlement-limits}

`shipping-rules` est une autorisation accordée ou non, sans plafond sur le nombre de règles, de conditions ou de zones.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Deux interfaces d’administration existent pour un seul module** (l’onglet d’Empora et un menu WordPress de premier niveau distinct), sans lien de l’une vers l’autre : un administrateur peut facilement trouver l’une sans jamais apprendre que l’autre existe.
- Le préfixe des réglages est `aiowc_as_`, qui évoque « advanced shipping » plutôt que ce module. Rien n’entre en collision aujourd’hui, car le module [Règles de livraison avancées](/modules/reference/advanced-shipping) range ses réglages sous `aiowc_ash_`, mais le nom est mal choisi et provoquerait une collision si ce module écrivait un jour sous le préfixe attendu.
- `free_shipping_threshold` est stocké comme un réglage au lieu d’être exprimé comme une règle : il se configure donc à un autre endroit que toutes les autres conditions.
- Il n’existe pas de filtre de conditions : une boutique ne peut pas ajouter son propre type de condition sans modifier le module.
