---
id: advanced-shipping
title: "Règles de livraison avancées"
description: "Des tarifs de livraison conditionnels sous la forme d’un mode de livraison WooCommerce : des règles avec conditions, six types de tarifs et cinq stratégies quand plusieurs règles correspondent à un même panier."
keywords:
  - woocommerce advanced shipping
  - conditional shipping rates
  - shipping rules engine
  - tiered shipping
format: md
---
## Présentation {#overview}

Le module Règles de livraison avancées ajoute à WooCommerce un mode de livraison dont le tarif est décidé par des règles plutôt que par un tableau fixe. Une règle porte un ensemble de conditions (total du panier, poids, destination, rôle du client, date) et une configuration de tarif qui dit quoi facturer quand ces conditions sont remplies.

Plusieurs règles peuvent correspondre à un même panier. Ce qui se passe alors relève d’une stratégie de résolution : prendre la règle la plus prioritaire, la moins chère, la plus chère, ou les cumuler toutes. Une règle marquée exclusive passe outre tout cela : la règle exclusive la plus prioritaire s’applique seule.

Il s’adresse aux boutiques dont les frais de port ne tiennent ni dans un tarif forfaitaire ni dans un tableau de poids.

Deux autres modules agissent autrement sur la livraison : [Livraison par grille tarifaire](/modules/reference/table-rate-shipping) lit le coût dans des paliers, et [Règles de livraison conditionnelles](/modules/reference/shipping-rules) modifie les tarifs produits par d’autres méthodes.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `advanced_shipping` |
| Niveau | Premium |
| Clé de droit | `advanced_shipping` |
| Onglet d’administration | `advanced-shipping` |
| Option d’activation | `aiowc_module_enabled_advanced_shipping` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |
| Mode de livraison | `aiowc_advanced_shipping` |

Activer le module crée les trois tables ci-dessous et planifie la tâche de nettoyage.

`registerHooks()` ne fait aucune vérification de licence par lui-même. Il n’en a pas besoin : le registre des modules ne l’appelle que pour les modules à la fois activés et accordés par la licence. Le contrôle du droit s’applique donc une seule fois, de façon centralisée, avant qu’un module enregistre quoi que ce soit.

## Réglages {#settings}

Les réglages du module forment un seul ensemble dans l’option `aiowc_ash_settings`, initialisée au premier chargement :

| Clé | Valeur par défaut | Effet |
| --- | --- | --- |
| `conflict_strategy` | `highest_priority` | La façon dont plusieurs règles correspondantes sont départagées : l’une des cinq stratégies ci-dessous. |
| `usage_retention_days` | `365` | Durée de conservation des lignes d’utilisation, de 7 à 3 650 jours. Le filtre de rétention ci-dessous s’applique en plus. |

Ils se modifient dans l’onglet **Réglages** de l’écran d’administration, ou par `/shipping-rules/settings`.

Tout le reste se trouve à deux autres endroits :

- **Chaque règle** est une ligne de la base de données, créée et modifiée depuis l’écran d’administration ou par les routes REST.
- **L’instance du mode de livraison** se configure par zone de livraison dans **WooCommerce → Réglages → Expédition**, avec quatre champs : le titre du mode, l’état de la taxe, un tarif de repli utilisé quand aucune règle ne correspond, et un résumé en lecture seule des règles en jeu.

Une boutique ajoute donc le mode à une zone dans les écrans de WooCommerce, et rédige les règles dans ceux d’Empora.

## Règles {#rules}

Une règle a un état, une priorité, un type de tarif et un ensemble de conditions.

| État | Signification |
| --- | --- |
| `active` | Peut correspondre. |
| `draft` | Enregistrée, ne correspond jamais. |
| `scheduled` | Attend sa date de début. |
| `expired` | Sa date de fin est passée. C’est la tâche de nettoyage qui pose cet état. |

| Type de tarif | Facture |
| --- | --- |
| `flat` | Un montant fixe. |
| `percentage` | Un pourcentage du panier. |
| `per_item` | Un montant par article. |
| `per_weight` | Un montant par unité de poids. |
| `tiered` | Un montant lu dans les paliers propres à la règle. |
| `free` | Rien. |

## Conditions {#conditions}

Les conditions sont regroupées, et chaque groupe porte un type de correspondance : une règle peut ainsi exiger toutes ses conditions ou n’importe laquelle d’entre elles.

Treize types de conditions sont évalués : `cart_total`, `cart_quantity`, `cart_weight`, `product_in_cart`, `category_in_cart`, `user_role`, `user_order_count`, `shipping_country`, `shipping_state`, `shipping_postcode`, `shipping_class`, `date_range` et `time_range`. Tout autre type est transmis au filtre `aiowc_advanced_shipping_evaluate_condition` : une boutique peut ainsi ajouter son propre type de condition sans toucher au module.

Les opérateurs sont `=`, `!=`, `>`, `>=`, `<`, `<=`, `between`, `contains`, `not_contains`, `in`, `not_in` et `starts_with`. Pour `user_role`, un visiteur non connecté compte comme un rôle à part entière, au lieu d’être ignoré.

## Résoudre plusieurs règles correspondantes {#resolving-several-matching-rules}

`ConflictResolver` applique la stratégie stockée dans `conflict_strategy`, par défaut la priorité la plus haute :

| Stratégie | Résultat |
| --- | --- |
| `highest_priority` | La règle de meilleure priorité. **Par défaut.** |
| `first` | La première correspondance, dans l’ordre où les règles sont revenues. |
| `lowest_rate` | Le tarif calculé le moins cher ; en cas d’égalité, la priorité départage. |
| `highest_rate` | Le tarif calculé le plus cher ; en cas d’égalité, la priorité départage. |
| `stack_all` | Toutes les règles non exclusives, additionnées. |

Une règle exclusive court-circuite tout cela : dès qu’une règle correspondante est marquée exclusive, la règle exclusive la plus prioritaire s’applique seule. La possibilité de cumuler deux règles passe aussi par le filtre `aiowc_advanced_shipping_can_stack_rules`.

## Écran d’administration {#admin-screen}

L’onglet **Livraison avancée** contient trois onglets et un outil de test.

- **Vue d’ensemble** compte les règles, les règles actives et les calculs effectués.
- **Règles** est la liste paginée des règles : création, modification, duplication et suppression, plus une action groupée et des statistiques par règle. Une nouvelle règle commence par le choix de son type de tarif dans un menu : le formulaire s’ouvre ainsi déjà adapté à un tarif fixe, en pourcentage, par article, au poids, par paliers ou gratuit.
- **Réglages** modifie les deux réglages ci-dessus : la stratégie de conflit et la durée de conservation de l’historique d’utilisation.
- **Test du calculateur de livraison** envoie un panier d’exemple (total, quantité, poids, pays, région, code postal et zone) à `/shipping-rules/test` et montre ce que les règles factureraient, sans passer de commande.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`, répondent avec l’enveloppe `{ success, data, message }` et exigent `manage_woocommerce`.

| Méthode | Chemin | Description | Arguments requis |
| --- | --- | --- | --- |
| GET | `/shipping-rules` | Liste paginée des règles ; filtre par `status` et `rate_type`. | – |
| POST | `/shipping-rules` | Crée une règle, avec ses conditions et ses paliers. | `name`, `rate_config` |
| GET | `/shipping-rules/{id}` | Une règle. | `id` |
| PATCH / PUT / POST | `/shipping-rules/{id}` | Met à jour une règle. Les trois verbes sont enregistrés. | `id` |
| DELETE | `/shipping-rules/{id}` | Supprime une règle. | `id` |
| POST | `/shipping-rules/{id}/duplicate` | Copie une règle. | `id` |
| GET | `/shipping-rules/{id}/stats` | Le nombre de fois où la règle s’est appliquée. | `id` |
| POST | `/shipping-rules/bulk` | Applique une action à plusieurs règles à la fois. | `action`, `ids` |
| GET | `/shipping-rules/overview` | Les totaux affichés dans l’onglet de vue d’ensemble. | – |
| POST | `/shipping-rules/test` | Calcule le tarif d’un panier d’exemple selon les règles. | – |
| GET | `/shipping-rules/settings` | L’ensemble des réglages, converti et borné. | – |
| POST / PUT / PATCH | `/shipping-rules/settings` | N’écrit que les clés envoyées ; répond avec ce qui a été stocké. | – |

Les trois verbes d’écriture distincts de `/shipping-rules/{id}` aboutissent tous à la même fonction de mise à jour : un client peut utiliser celui qu’il préfère.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_shipping_init` | Charge la classe du mode de livraison. |
| `woocommerce_shipping_methods` | Enregistre `aiowc_advanced_shipping` pour qu’il puisse être ajouté à une zone. |
| `woocommerce_cart_updated` | Réévalue les règles quand le panier change. |
| `woocommerce_checkout_create_order_shipping_item` | Note sur la commande quelle règle a produit le tarif. |
| `woocommerce_checkout_order_processed` | Écrit la ligne d’utilisation à partir de laquelle les statistiques sont comptées. |
| `woocommerce_admin_order_item_headers` | Ajoute la colonne de règle aux articles de livraison de l’écran de commande. |
| `woocommerce_update_options_shipping_*` | Enregistre les réglages d’instance du mode. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_advanced_shipping_rules` | La règle : nom, slug, description, état, priorité, ses conditions et sa configuration de tarif, exclusivité, tarif de repli, dates de début et de fin, zones auxquelles elle s’applique. |
| `{prefix}aiowc_shipping_rate_tiers` | Les paliers d’une règle par paliers. |
| `{prefix}aiowc_shipping_rule_usage` | Une ligne chaque fois qu’une règle a produit un tarif ; c’est ce que comptent les statistiques par règle. |

La table des règles s’appelle `aiowc_advanced_shipping_rules` et non `aiowc_shipping_rules`, car le nom le plus simple appartient au module distinct [Règles de livraison conditionnelles](/modules/reference/shipping-rules). Chaque module possède ses propres tables ; aucun ne lit celles de l’autre.

## Tâches en arrière-plan {#background-jobs}

| Hook | Fréquence | Travail |
| --- | --- | --- |
| `aiowc_advanced_shipping_cleanup` | tous les jours, à partir de 1 heure du matin | Marque comme expirées les règles dont la date de fin est passée, supprime les lignes d’utilisation plus anciennes que la période de conservation et vide les caches de tarifs périmés. |

Cette tâche tourne sur **Action Scheduler**, pas sur WP-Cron, et elle est planifiée dans le groupe `aiowc-advanced-shipping`. Quand Action Scheduler n’est pas disponible, l’appel de planification revient sans rien faire : la tâche ne tourne tout simplement pas, et aucune erreur n’apparaît.

Les lignes d’utilisation sont conservées pendant `usage_retention_days` (**365** jours par défaut), valeur ensuite transmise au filtre `aiowc_advanced_shipping_usage_retention_days`.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Rôle |
| --- | --- |
| `aiowc_advanced_shipping_evaluate_condition` | Filtre : évalue un type de condition que le module ne connaît pas. |
| `aiowc_advanced_shipping_can_stack_rules` | Filtre : décide si deux règles correspondantes peuvent s’additionner. |
| `aiowc_advanced_shipping_usage_retention_days` | Filtre : durée de conservation des lignes d’utilisation. |
| `aiowc_track_event` | Le module est activé ou désactivé. |
| `aiowc_capture_error` | Une erreur est interceptée pendant l’évaluation des règles. |

## Limites des droits {#entitlement-limits}

`advanced_shipping` est une autorisation accordée ou non, sans plafond sur le nombre de règles, de paliers ou de lignes d’utilisation.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- Le cache des tarifs est vidé selon un calendrier, et non à la modification d’une règle : un tarif peut donc venir du cache jusqu’au passage de la tâche quotidienne.
- La tâche de nettoyage dépend d’Action Scheduler, livré avec WooCommerce ; sur un site où il manque, la tâche ne tourne jamais et les règles expirées ne sont jamais marquées, sans que le contrôle de santé lève le moindre avertissement.
