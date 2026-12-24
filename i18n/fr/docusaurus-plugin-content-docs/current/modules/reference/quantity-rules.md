---
id: quantity-rules
title: "Règles de quantités minimum et maximum"
description: "Quantités minimales, maximales et par multiples selon le produit, la variation, la catégorie, le rôle ou tout le panier, appliquées au champ de quantité et à chaque changement."
keywords:
  - woocommerce minimum quantity
  - maximum order quantity
  - step quantity
  - wholesale minimums
format: md
---
## Présentation {#overview}

Le module Règles de quantités minimum et maximum encadre les quantités qu’un client peut mettre dans le panier : un minimum, un maximum et un pas, pour que les quantités évoluent par multiples. Une règle cible un produit, une variation, une catégorie, un rôle client ou le panier dans son ensemble.

La contrainte s’applique à deux endroits qui comptent. Le champ de quantité de la page produit reçoit les bornes de la règle : le sélecteur lui-même ne proposera donc pas un nombre interdit. Et le panier est revérifié à chaque ajout et à chaque mise à jour : une quantité arrivée par un autre chemin est quand même refusée.

Il s’adresse aux boutiques qui vendent par lots, qui imposent des minimums de vente en gros ou des plafonds par client.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `quantity-rules` |
| Niveau | Premium |
| Clé de droit | `quantity-rules` |
| Onglet d’administration | `quantity-rules` |
| Option d’activation | `aiowc_module_enabled_quantity-rules` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée la table ci-dessous et enregistre les valeurs par défaut.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée avant de l’appeler.

## Réglages {#settings}

Stockés dans la ligne d’option `aiowc_mm_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_quantity_rules` | `true` | Interrupteur général. Désactivé, toutes les quantités sont autorisées. |
| `show_validation_messages` | `true` | Indique si une quantité refusée s’accompagne d’un avis qui l’explique. |
| `enforce_step_quantity` | `true` | Indique si la règle de pas est appliquée, ou seulement le minimum et le maximum. |

Contrairement à la plupart des modules, ces valeurs par défaut sont écrites directement dans la ligne d’option à l’activation du module, et non par l’utilitaire de réglages partagé. La ligne n’est écrite que si elle n’existe pas déjà : réactiver le module n’écrase donc pas les choix d’une boutique.

## Règles {#rules}

| Champ | Signification |
| --- | --- |
| `rule_type` | La cible de la règle : `product`, `variation`, `category`, `role` ou `cart`. |
| `target_id` | L’identifiant du produit, de la variation ou de la catégorie. Obligatoire pour ces trois types. |
| `target_key` | La clé du rôle. Obligatoire pour une règle `role`. |
| `min_qty` | La plus petite quantité autorisée. `0` signifie aucun minimum. |
| `max_qty` | La plus grande quantité autorisée. `0` signifie aucun maximum. |
| `step_qty` | Les quantités doivent être un multiple de cette valeur. Vaut `1` par défaut. |
| `message` | L’avis affiché quand la règle refuse une quantité. |
| `priority` | La règle qui l’emporte quand plusieurs s’appliquent. |
| `is_active` | Indique si la règle est appliquée. |

Une règle est rejetée à la création si elle indique un type qui exige une cible sans en fournir : les règles `product`, `variation` et `category` exigent un `target_id` positif, et une règle `role` exige une `target_key`. Le message personnalisé a une longueur maximale, et un message plus long est refusé, pas tronqué.

## Écran d’administration {#admin-screen}

L’onglet **Règles de quantité** liste les règles et permet de les créer, de les modifier et de les supprimer, avec une action groupée pour en traiter plusieurs à la fois. Il comporte aussi un **testeur** : saisissez un produit et une quantité, et il indique si les règles l’autoriseraient. C’est ainsi qu’une boutique vérifie une règle avant qu’un client ne la rencontre. Le testeur reflète l’interrupteur général du module : avec `enable_quantity_rules` désactivé, toutes les quantités sont indiquées comme autorisées, puisque c’est ce que ferait la boutique.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/quantity-rules` | Toutes les règles. | `manage_woocommerce` | – |
| POST | `/quantity-rules` | Crée une règle. | `manage_woocommerce` | `rule_type` |
| GET | `/quantity-rules/{id}` | Une règle. | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/quantity-rules/{id}` | Met à jour une règle. Les trois verbes sont enregistrés. | `manage_woocommerce` | `id` |
| DELETE | `/quantity-rules/{id}` | Supprime une règle. | `manage_woocommerce` | `id` |
| POST | `/quantity-rules/bulk` | Applique une action à plusieurs règles à la fois. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/quantity-rules/settings` | Lit et enregistre les réglages du module. | `manage_woocommerce` | – |
| POST | `/quantity-rules/validate` | Demande si une quantité serait autorisée. | Publique, avec limite de débit | `product_id` |

`/validate` est public et limité en débit, car la page produit l’appelle pour des visiteurs non connectés ; c’est aussi lui qu’utilise le testeur de l’administration.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_quantity_input_args` | Définit le minimum, le maximum et le pas du sélecteur de quantité, pour que le champ lui-même applique la règle. |
| `woocommerce_add_to_cart_validation` | Refuse un ajout qui enfreint une règle. |
| `woocommerce_update_cart_validation` | Refuse une mise à jour du panier qui enfreint une règle. |
| `woocommerce_check_cart_items` | Revérifie tout le panier : c’est ce qui détecte une règle portant sur le panier entier, ou un panier valide au moment où il a été constitué mais qui ne l’est plus. |
| `wp_enqueue_scripts` | Charge les scripts et les styles du sélecteur de quantité. |

La contrainte s’applique au sélecteur **et** à chaque chemin d’écriture : une quantité envoyée hors de l’interface est quand même refusée.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_quantity_rules` | Une ligne par règle : son type, l’identifiant de la cible ou la clé du rôle, le minimum, le maximum et le pas, le message personnalisé, la priorité, l’indicateur d’activité. |

## Tâches en arrière-plan {#background-jobs}

Ce module ne planifie aucune tâche en arrière-plan. Les règles sont évaluées pendant la requête qui en a besoin.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

Le module n’expose aucun filtre pour ajouter un type de règle ou modifier une décision.

## Limites des droits {#entitlement-limits}

`quantity-rules` est une autorisation accordée ou non, sans plafond sur le nombre de règles.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- Les réglages sont écrits directement dans la ligne d’option, et non par l’utilitaire de réglages partagé : ce module ne participe donc pas à la migration à la volée des anciennes options clé par clé qu’utilisent les autres.
- Il n’existe pas de filtre pour ajouter un type de règle : une contrainte que les cinq types ne savent pas exprimer exige de modifier le module.
- Le `message` d’une règle est une chaîne unique sans variables : un avis ne peut donc pas citer la quantité en cause ni la limite qu’elle a dépassée.
- Les règles ne portent que sur les quantités. Il n’existe pas d’équivalent fondé sur la valeur : un montant minimal de commande ne peut pas s’exprimer ici.
