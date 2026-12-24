---
id: rentals
title: "Location de produits : retrait, retour et frais"
sidebar_label: "Location de produits"
description: "Louez un produit à la journée, à la semaine ou au mois : un dépôt au paiement, des dates réservées avec un délai de remise en état, et les frais de retard et de dégât au retour."
keywords:
  - woocommerce rentals
  - equipment hire
  - rental deposit
  - rental calendar
format: md
---
## Présentation {#overview}

Le module Location de produits vend l’usage d’un produit pour une durée donnée, plutôt que le produit lui-même. Le client choisit une date de début et une date de fin ; le module calcule le prix de la location à partir des périodes de location du produit, prend une caution et suit l’article jusqu’à son retour.

Ce qui le distingue d’une réservation, c’est ce qui se passe **après** la location. Une location a une date de retour prévue et une date de retour effective ; quand le retour est enregistré, des frais de retard sont calculés d’après le nombre de jours de dépassement. Des frais pour dommages peuvent être imputés à la location, et la caution a son propre état : elle peut être détenue, restituée ou retenue.

La disponibilité prend la forme d’un calendrier des dates réservées par produit, et c’est aussi par lui qu’un administrateur bloque des dates pour la maintenance : même mécanisme, autre type de blocage.

Il s’adresse aux entreprises de location : matériel, costumes, véhicules, articles de fête.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `rentals` |
| Niveau | Premium |
| Clé de droit | `rentals` |
| Onglet d’administration | `rentals` |
| Option d’activation | `aiowc_module_enabled_rentals` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée avant de l’appeler.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_rt_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_daily_rentals` | `true` | Indique si la location à la journée est proposée. |
| `enable_weekly_rentals` | `true` | Indique si la location à la semaine est proposée. |
| `enable_monthly_rentals` | `true` | Indique si la location au mois est proposée. |
| `default_rental_period` | `daily` | La période attribuée d’emblée à un produit. |
| `min_rental_days` | `1` | La location la plus courte acceptée. |
| `max_rental_days` | `30` | La location la plus longue acceptée. |
| `require_deposit` | `true` | Indique si une caution est demandée. |
| `default_deposit_percent` | `20` | La caution, en pourcentage du prix de la location. |
| `enable_late_fees` | `true` | Indique si un retour en retard est facturé. |
| `late_fee_daily_percent` | `5` | Les frais de retard par jour, en pourcentage. |
| `reminder_days_before` | `2` | Combien de jours avant la date de retour un rappel est envoyé. |
| `buffer_days_between` | `1` | Les jours laissés libres entre deux locations, pour le nettoyage et la remise en état. |
| `allow_same_day_pickup` | `false` | Indique si une location peut commencer le jour même. **Désactivé par défaut.** |
| `show_availability_calendar` | `true` | Indique si le calendrier s’affiche sur la page produit. |
| `auto_mark_overdue_days` | `1` | Le nombre de jours après la date de retour au-delà duquel une location est marquée en retard. |

`buffer_days_between` est le réglage qui distingue ce module d’un calendrier naïf : sans lui, la date de retour d’un client et la date de retrait du client suivant peuvent tomber le même jour.

## Périodes de location {#rental-periods}

Chaque produit porte ses propres lignes de période : la tarification se fait donc par produit, et non pour toute la boutique :

| Champ | Signification |
| --- | --- |
| `period_type` | `daily`, `weekly` ou `monthly`. |
| `price` | Le prix d’une période. |
| `min_duration`, `max_duration` | Le nombre de périodes qui peuvent être louées. |
| `deposit_percent`, `deposit_fixed` | La caution, en pourcentage ou en montant fixe. |
| `late_fee_percent`, `late_fee_fixed` | Les frais de retard, de la même façon. |
| `is_active` | Indique si la période est proposée. |

Les valeurs propres au produit remplacent les valeurs par défaut du module : un article de valeur peut ainsi exiger une caution plus élevée que le reste du catalogue.

## La location {#the-rental}

| Champ | Signification |
| --- | --- |
| `rental_start`, `rental_end` | La période de location telle qu’elle a été réservée. |
| `actual_return_date` | La date à laquelle l’article est réellement revenu. Vide tant qu’il est sorti. |
| `status` | L’étape où en est la location. `pending` à la création. |
| `rental_price` | Le prix de la location. |
| `deposit_amount`, `deposit_status` | La caution, et si elle est détenue, restituée ou retenue. |
| `late_fee`, `damage_fee` | Les frais ajoutés après coup. |
| `late_fee_order_id`, `damage_fee_order_id` | La commande WooCommerce qui facture chacun de ces frais, une fois créée. |
| `legacy_reservation_id` | La réservation du module Réservations et locations dont la ligne a été copiée, le cas échéant (unique). |
| `pickup_location`, `return_location` | Où l’article est retiré et où il est rendu, deux lieux qui peuvent différer. |
| `notes` | Toute remarque consignée sur la location. |

## Facturer les frais de retard et les frais pour dommages {#charging-late-and-damage-fees}

Quand un retour est enregistré par `/rentals/{id}/return`, chacun des frais non nuls donne lieu à **une nouvelle commande WooCommerce qui lui est propre**, liée à la location et à la commande d’origine de la location :

- une ligne de frais qui porte le nom de la charge, avec le client, les adresses et la devise copiés depuis la commande d’origine ;
- les métas de commande `_aiowc_rental_id`, `_aiowc_rental_original_order_id` et `_aiowc_rental_fee_kind`, ainsi qu’une note de commande sur les deux commandes ;
- l’état **en attente de paiement**, et l’envoi de l’e-mail de facture client de WooCommerce lui-même, qui contient le lien pour régler la commande.

Les totaux de la commande d’origine ne changent pas. Chaque type de frais est créé au plus une fois par location : la colonne `late_fee_order_id` / `damage_fee_order_id` de la location est réservée avant que la commande soit écrite ; un retour traité deux fois, ou deux requêtes concurrentes, produisent donc une seule commande par type de frais. Une location sans commande ni client garde les frais sur sa seule ligne de location, et la route le signale. La route de retour répond avec `feeOrders`, le résultat pour chaque type de frais.

Les frais ne sont **pas soumis à la taxe par défaut**. Une boutique qui doit les taxer renvoie un statut fiscal depuis le filtre `aiowc_rental_fee_tax_status` (`'none'` par défaut ; il reçoit le type de frais et la location).

Le module ne facture que par des commandes WooCommerce. Il n’enregistre aucune passerelle de paiement propre, et le module [Synchronisation avec Square](/modules/reference/square) non plus.

## Locations reprises du module Réservations et locations {#rentals-copied-from-bookings}

Location de produits gère les locations. Les réservations de location que le module [Réservations et locations](/modules/reference/bookings) a enregistrées dans `aiowc_rental_reservations` sont copiées ici, par lots limités à chaque chargement d’une page d’administration, jusqu’à la fin de l’opération :

- chaque réservation devient une ligne `aiowc_rentals` : son produit est tiré de l’article de stock de la réservation, sa commande et son client de la réservation du module Réservations et locations dont elle dépend ; une réservation encore à l’état réservé ou sorti bloque aussi ses dates dans le calendrier ;
- les lignes de `aiowc_rental_inventory` ne sont pas copiées (ce module lit la capacité dans le stock propre du produit), mais leur nombre est consigné dans le bilan de l’opération (option `aiowc_rentals_legacy_migration`) pour que la boutique puisse vérifier son stock ;
- les anciennes tables sont lues, jamais modifiées, supprimées ni vidées, et `legacy_reservation_id` fait qu’une deuxième opération ne copie rien.

## Le calendrier des disponibilités {#the-availability-calendar}

Chaque jour réservé est une ligne qui indique le produit, la quantité réservée et un **type de blocage**, `rental` par défaut. Quand un administrateur bloque des dates, il écrit des lignes avec un autre type de blocage : maintenance et locations partagent ainsi un même calendrier tout en restant distinctes.

## Écran d’administration {#admin-screen}

L’onglet **Locations** liste les locations avec une vue d’ensemble, enregistre un retour, annule une location, gère les périodes de location de chaque produit, bloque et débloque des dates, et modifie les quinze réglages.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/rentals` | Toutes les locations. | `manage_woocommerce` | – |
| GET | `/rentals/{id}` | Une location. | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/rentals/{id}` | Met à jour une location. | `manage_woocommerce` | `id` |
| POST | `/rentals/{id}/return` | Enregistre le retour. | `manage_woocommerce` | `id`, `return_date` |
| POST | `/rentals/{id}/cancel` | Annule une location. | `manage_woocommerce` | `id` |
| POST | `/rentals/quote` | Calcule le prix d’une location pour les dates choisies ; publique et à débit limité. | Publique, à débit limité | `product_id`, `start`, `end`, `period` |
| GET | `/rentals/overview` | Les décomptes et les totaux. | `manage_woocommerce` | – |
| GET / POST | `/rentals/products/{product_id}/periods` | Lit et définit les périodes de location d’un produit. | `manage_woocommerce` | `product_id`, et `periods` en écriture |
| POST / DELETE | `/rentals/products/{product_id}/block-dates` | Bloque et débloque des dates. | `manage_woocommerce` | `product_id`, `start_date`, `end_date` |
| GET / PATCH / PUT / POST | `/rentals/settings` | Lit et enregistre les réglages. | `manage_woocommerce` | – |
| GET | `/rentals/my-rentals` | Les locations de l’appelant. | Utilisateur connecté | – |
| GET | `/rentals/products/{product_id}/calendar` | La disponibilité d’un produit sur un mois. | Publique, avec limite de débit | `product_id`, `month` |
| GET | `/rentals/products/{product_id}/options` | Les options de location d’un produit. | Publique, avec limite de débit | `product_id` |
| POST | `/rentals/check-availability` | Indique si une période est libre. | Publique, avec limite de débit | `product_id`, `start_date`, `end_date` |
| POST | `/rentals/calculate-price` | Calcule le prix d’une location envisagée. | Publique, avec limite de débit | `product_id`, `period_type`, `duration` |

Il n’existe pas de route de création : une location naît de l’achat du client, pas d’un envoi par un administrateur.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Affiche le sélecteur de dates et le calendrier des disponibilités. |
| `woocommerce_add_to_cart_validation` | Refuse une location dont les dates sont indisponibles ou hors limites. |
| `woocommerce_add_cart_item_data` | Enregistre les dates choisies dans l’article du panier. |
| `woocommerce_get_item_data` | Affiche la période de location dans le panier et au paiement. |
| `woocommerce_checkout_create_order_line_item` | Inscrit la location sur la ligne de commande. |
| `woocommerce_order_status_processing` / `_completed` | Crée la location et réserve les dates. |
| `wp_enqueue_scripts` | Charge les ressources du calendrier. |

Le module n’enregistre **aucun code court** et n’ajoute aucun type de produit : n’importe quel produit devient louable dès qu’on lui donne des périodes de location.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_rentals` | Les locations : commande et article, produit, client, quantité, période réservée et période effective au retour, état, prix, caution et son état, frais de retard et frais pour dommages avec les commandes qui les facturent, lieux de retrait et de retour, notes, et identifiant de l’ancienne réservation. |
| `{prefix}aiowc_rental_periods` | La tarification par produit : type de période, prix, bornes de durée, caution et frais de retard, en pourcentage ou en montant fixe. |
| `{prefix}aiowc_rental_calendar` | Une ligne par jour réservé : le produit, la location, la date, la quantité réservée et le type de blocage. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_rentals_return_reminders` | toutes les heures | Envoie un rappel aux clients dont la date de retour est à `reminder_days_before` jours. |
| `aiowc_rentals_process_overdue` | tous les jours | Passe à `overdue` l’état des locations qui ont dépassé leur date de retour de plus de `auto_mark_overdue_days` jours, et déclenche `aiowc_rental_overdue` pour chacune. Elle ne calcule aucuns frais. |

Les deux tournent sur WP-Cron. La tâche des retards est décalée de trois heures par rapport à l’activation du module, et celle des rappels d’une heure, pour qu’elles ne se chevauchent pas.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_rental_overdue` | Une location dépasse sa date de retour. |
| `aiowc_rental_return_reminder` | Un rappel de retour doit partir. |
| `aiowc_rental_fee_tax_status` | Filtre : le statut fiscal d’une ligne de frais. `none` par défaut. |
| `aiowc_track_event` | Le module est activé ou désactivé. |

## Limites des droits {#entitlement-limits}

`rentals` est une autorisation accordée ou non, sans plafond sur le nombre de locations, de périodes ou de lignes de calendrier. Les bornes de durée et les frais sont des réglages de la boutique.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- Les frais de retard sont calculés à l’enregistrement du retour, à partir de la période de location du produit, ou de `late_fee_daily_percent` si la période n’en prévoit pas. Une commande de frais attend que le client la règle ; le module n’encaisse rien de lui-même.
- De même, `deposit_status` indique ce qu’il doit advenir d’une caution (détenue, restituée ou retenue), mais le module ne fait aucun mouvement d’argent en conséquence.
- Comme les frais sont calculés au retour, une location en retard et **pas encore rendue** affiche un `late_fee` nul. Le montant que le client doit à ce stade n’est visible qu’au retour de l’article.
- Le calendrier des disponibilités compte une ligne par jour réservé : une longue location d’un produit très demandé produit donc beaucoup de lignes, et aucune tâche n’archive les dates passées.
- Il n’existe pas de route de création : une location prise par téléphone doit donc être saisie comme une commande WooCommerce au lieu d’être enregistrée directement.
