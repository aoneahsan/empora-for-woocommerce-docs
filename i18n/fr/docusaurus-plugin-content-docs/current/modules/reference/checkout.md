---
id: checkout
title: "Champs personnalisés du paiement"
description: "Ajoutez des champs au paiement WooCommerce avec logique conditionnelle et validation, enregistrés avec la commande et affichés sur l’écran de commande, la page du compte et les e-mails."
keywords:
  - woocommerce checkout fields
  - custom checkout
  - checkout validation
  - conditional checkout fields
format: md
---
## Présentation {#overview}

Le module Champs personnalisés du paiement ajoute des champs à la page de paiement de WooCommerce : une consigne de livraison, un numéro de TVA, une référence de bon de commande, la date à laquelle le client a besoin de sa commande. Chaque champ déclare où il se place, s’il est obligatoire, comment il est validé et dans quelles conditions il apparaît.

Les valeurs sont enregistrées avec la commande, dans la table propre au module, et affichées partout où la commande apparaît : l’écran de commande de l’administration, la page de détail de la commande du client et les e-mails de commande.

Une mise en page peut être enregistrée : la disposition du formulaire de paiement devient alors elle-même un élément stocké et interchangeable, et non un ensemble de positions de champs individuelles.

Il s’adresse aux boutiques qui doivent recueillir une information que le paiement WooCommerce ne demande pas.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `checkout` |
| Niveau | Premium |
| Clé de droit | `checkout` |
| Onglet d’administration | `checkout` |
| Option d’activation | `aiowc_module_enabled_checkout` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie la tâche de nettoyage.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée avant de l’appeler.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_co_settings`. Les valeurs par défaut sont produites par une méthode plutôt que déclarées dans une constante, car l’une d’elles est encodée en JSON à l’exécution.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `field_positions` | `["billing","shipping","order"]` | Les sections où les champs peuvent être placés, stockées sous forme de chaîne JSON. |
| `enable_field_validation` | `true` | Indique si les règles de validation propres au module sont appliquées. |
| `enable_conditional_logic` | `true` | Indique si les règles conditionnelles sont évaluées. |

## Champs {#fields}

| Champ | Signification |
| --- | --- |
| `field_key` | La clé stable sous laquelle la valeur est stockée. |
| `label` | Le libellé montré au client. |
| `field_type` | Le contrôle de saisie utilisé. `text` par défaut. |
| `placeholder` | Le texte indicatif du champ. |
| `required` | Indique si le paiement refuse d’aller plus loin sans lui. |
| `section` | `billing`, `shipping` ou `order`. `billing` par défaut. |
| `position` | L’emplacement du champ dans cette section. `after_billing_form` par défaut. |
| `priority` | L’ordre d’apparition des champs. |
| `options` | Les choix, pour un type de champ qui en a. Stockés en JSON. |
| `conditional_rules` | Quand le champ s’affiche. Stocké en JSON. |
| `validation_rules` | Comment une valeur envoyée est vérifiée. Stocké en JSON. |
| `enabled` | Indique si le champ figure dans le formulaire. |

## Mises en page {#layouts}

Une mise en page est une disposition nommée et stockée du formulaire de paiement, dont `is_active` décide si elle est en vigueur ; et **aucune mise en page n’est active par défaut** : une boutique qui n’en a pas choisi garde les positions champ par champ.

## Validation {#validation}

La validation se fait sur `woocommerce_after_checkout_validation` : une valeur refusée est signalée avec les autres erreurs du paiement de WooCommerce, et non lors d’un passage séparé. Le module expose aussi `POST /checkout/validate` pour vérifier une valeur avant l’envoi ; c’est ce qui permet au formulaire de signaler un problème pendant que le client tape.

## Écran d’administration {#admin-screen}

L’onglet **Paiement** définit les champs (création, modification, suppression et réordonnancement), gère les mises en page et modifie les réglages du module. Un point de terminaison de vue d’ensemble alimente un résumé de la configuration, et les valeurs recueillies pour chaque champ peuvent être consultées depuis le même écran.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`. Toutes exigent `manage_woocommerce`, sauf `/checkout/validate`.

| Méthode | Chemin | Description |
| --- | --- | --- |
| GET | `/checkout/fields` | Toutes les définitions de champs. |
| POST | `/checkout/fields` | Crée un champ. |
| GET | `/checkout/fields/{id}` | Un champ. |
| PATCH / PUT / POST | `/checkout/fields/{id}` | Met à jour un champ. Les trois verbes sont enregistrés. |
| DELETE | `/checkout/fields/{id}` | Supprime un champ. |
| GET | `/checkout/fields/{id}/values` | Les valeurs recueillies pour un champ. |
| POST | `/checkout/fields/reorder` | Réordonne les champs. |
| GET | `/checkout/overview` | Un résumé du paiement configuré. |
| GET / PATCH / PUT / POST | `/checkout/settings` | Lit et écrit les réglages du module. |
| POST | `/checkout/validate` | Valide une valeur avant l’envoi. Nonce, avec limite de débit. |

Ces routes se trouvent sous `/checkout/`, tandis que le module distinct [Paiement en plusieurs étapes](/modules/reference/multi-step-checkout) possède `/checkout/steps/` et ses propres routes d’étapes : aucun ne masque l’autre.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_checkout_fields` | Ajoute les champs configurés au formulaire de paiement. |
| `woocommerce_billing_fields` / `woocommerce_shipping_fields` | Place des champs dans ces deux sections. |
| `woocommerce_before_checkout_form` / `_after_checkout_form` | Affiche les champs placés hors des sections standard. |
| `woocommerce_after_checkout_validation` | Applique les règles de validation en même temps que celles de WooCommerce. |
| `woocommerce_checkout_create_order` | Enregistre les valeurs envoyées avec la commande. |
| `woocommerce_admin_order_data_after_billing_address` / `_shipping_address` | Affiche les valeurs sur l’écran de commande de l’administration. |
| `woocommerce_order_details_after_order_table` | Les affiche sur la page de commande du client. |
| `woocommerce_email_after_order_table` | Les ajoute aux e-mails de commande. |
| `wp_enqueue_scripts`, `wp_footer` | Charge les ressources de la logique conditionnelle et de la validation. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_checkout_fields` | Les définitions de champs : clé, libellé, type, texte indicatif, indicateur « obligatoire », section et position, priorité, choix, règles conditionnelles et de validation en JSON, indicateur d’activation. |
| `{prefix}aiowc_checkout_layouts` | Les mises en page nommées du formulaire, dont une peut être active, avec la disposition stockée comme configuration. |
| `{prefix}aiowc_checkout_field_values` | Une ligne par valeur recueillie : le champ, la commande et la valeur. |

La table des champs s’appelle `aiowc_checkout_fields`. Le module distinct [Paiement en plusieurs étapes](/modules/reference/multi-step-checkout) garde sa propre table de champs sous un préfixe `msc_` : les deux ne partagent jamais une ligne.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_checkout_field_cleanup` | tous les jours | Supprime les valeurs recueillies dont la **définition de champ** n’existe plus. |

La tâche tourne sur Action Scheduler, dans le groupe `aiowc`.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

Le module n’expose aucun filtre pour ajouter un type de champ ou une règle de validation.

## Limites des droits {#entitlement-limits}

`checkout` est une autorisation accordée ou non, sans plafond sur le nombre de champs, de mises en page ou de valeurs stockées.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Deux modules filtrent `woocommerce_checkout_fields`** : celui-ci et [Paiement en plusieurs étapes](/modules/reference/multi-step-checkout). Quand les deux sont activés, ils modifient le même tableau de champs, et rien ne coordonne le résultat ni ne prévient que les deux sont actifs.
- Aucune mise en page n’est active par défaut : la fonction de mise en page ne fait donc rien tant qu’on n’en a pas choisi une explicitement, ce qui peut facilement passer pour une fonction qui ne marche pas.
- Il n’existe aucun filtre pour les types de champs ou les règles de validation : tout ce que le module n’implémente pas déjà demande de le modifier.
- **Supprimer un champ supprime les valeurs recueillies sous ce champ**, y compris celles des commandes terminées : ce qu’un client a saisi par le passé disparaît avec la définition. Aucune confirmation n’avertit de cette conséquence, et aucun export n’est proposé avant.
- Mettre une commande à la corbeille ne supprime **pas** les valeurs de ses champs de paiement ; la supprimer définitivement, si. C’est voulu : une commande mise à la corbeille peut être restaurée, et ces valeurs ne se récupèrent plus une fois supprimées ; les effacer dès la mise à la corbeille détruirait des données que la boutique croit toujours avoir. Vider la corbeille les supprime.

## Changements du 13 septembre 2026 {#changed-on-2026-09-13}

Cette page indiquait auparavant que **supprimer une commande ne supprimait pas les valeurs de ses champs de paiement** : le repository avait une méthode de suppression par commande qui n’était appelée nulle part, et la tâche de nettoyage ne supprimait que les valeurs orphelines d’un *champ* supprimé, ce qui est une autre question. La suppression définitive d’une commande les supprime désormais, que la commande soit dans `wp_posts` ou dans les tables HPOS. Ce changement est signalé plutôt que retiré en silence, parce que cette page l’avait publié, et parce qu’il change ce que doit dire une réponse sur la conservation des données.
