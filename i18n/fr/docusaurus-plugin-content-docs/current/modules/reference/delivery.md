---
id: delivery
title: "Date et créneaux de livraison"
description: "Laissez vos clients choisir une date et une plage horaire de livraison au paiement, avec des modèles de créneaux hebdomadaires, une capacité et des frais par créneau, des dates bloquées et des rappels."
keywords:
  - woocommerce delivery date
  - delivery time slots
  - checkout delivery picker
  - delivery scheduling
format: md
---
## Présentation {#overview}

Le module Date et créneaux de livraison laisse le client choisir quand sa commande arrive. Au paiement, il choisit une date et, si des créneaux sont configurés, une plage horaire ; ce choix est validé, facturé si le créneau comporte des frais, et rattaché à la commande : il apparaît ainsi sur l’écran de commande, dans le compte du client et dans les e-mails de commande.

Les créneaux sont des modèles hebdomadaires, et non des lignes datées : un créneau dit « le mardi, de 9 h à 11 h, dix commandes au maximum, deux livres de frais ». Une date est proposée quand son jour de la semaine a des créneaux, qu’elle est assez éloignée pour respecter le délai minimum, qu’elle tombe dans la fenêtre de réservation et qu’elle n’est pas bloquée.

Il s’adresse aux boutiques qui livrent elles-mêmes et doivent maîtriser le moment de la livraison.

La date de livraison indique quand une commande doit arriver, pas où se trouve le colis. Pour ajouter un transporteur et un numéro de suivi aux e-mails de commande et au compte du client, activez [Suivi des expéditions](/modules/reference/shipment-tracking).

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `delivery` |
| Niveau | Premium |
| Clé de droit | `delivery` |
| Onglet d’administration | `delivery` |
| Option d’activation | `aiowc_module_enabled_delivery` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie les tâches de nettoyage, de rappel et de génération des créneaux.

`registerHooks()` ne fait aucune vérification de licence par lui-même et ne lit aucun réglage d’activation : il enregistre sans condition les routes REST, les gestionnaires du paiement et des commandes, et les écouteurs des tâches. Le contrôle du droit s’applique de façon centralisée (le registre des modules n’appelle `registerHooks()` que pour les modules activés et accordés) : le module reste donc correctement verrouillé, mais il n’existe pas de second interrupteur, lié à un réglage, pour désactiver le champ du paiement tout en laissant le module actif.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_del_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_date_picker` | `true` | Indique si le champ de date s’affiche au paiement. |
| `enable_time_slots` | `true` | Indique si un créneau horaire est proposé avec la date. |
| `lead_days` | `1` | Combien de jours à l’avance se situe la première date sélectionnable. |
| `max_days_ahead` | `30` | Jusqu’à combien de jours à l’avance le client peut réserver. |
| `delivery_days` | `[1,2,3,4,5]` | Jours de la semaine où les livraisons ont lieu, stockés sous forme de chaîne JSON. Le lundi vaut 1. |
| `slot_duration_minutes` | `120` | Durée d’un créneau généré. |
| `max_orders_per_slot` | `10` | Capacité d’un créneau généré. |
| `cleanup_days` | `90` | Durée de conservation des enregistrements de livraison. |
| `reminder_hours_before` | `24` | Combien de temps avant la livraison le rappel est envoyé. |
| `enable_reminders` | `true` | Indique si des rappels sont envoyés. |

`delivery_days` est stocké sous la forme de la chaîne JSON littérale `[1,2,3,4,5]`, et non d’un tableau, et le code qui le lit la décode. Écrire un vrai tableau dans cette clé ne se comportera pas comme la valeur par défaut stockée.

## Choix de la livraison {#choosing-a-delivery}

Le gestionnaire du paiement ajoute les champs de date et de créneau après les notes de commande. À l’envoi, `woocommerce_checkout_process` valide le choix et `woocommerce_cart_calculate_fees` ajoute les frais du créneau au panier : le client voit donc le coût de la livraison dans les totaux avant de payer. `woocommerce_checkout_order_processed` rattache la date et le créneau choisis à la commande.

Une date est proposée quand toutes ces conditions sont réunies : son jour de la semaine figure dans `delivery_days`, elle se situe à au moins `lead_days` jours et à au plus `max_days_ahead` jours, et ce n’est pas une date bloquée. Un créneau cesse d’être proposé pour une date dès qu’il a reçu `max_orders` commandes pour cette date.

Ces quatre tests s’appliquent quand le **calendrier est construit**. La vérification faite sur la sélection **envoyée** exige une date lisible qui n’est pas passée, et un créneau qui existe pour ce jour de la semaine, n’est pas bloqué et a encore de la place ; `lead_days` et `max_days_ahead` y sont aussi revérifiés, et les dates sont déterminées dans le fuseau horaire de la boutique (voir le changement consigné plus bas).

## Dates bloquées {#blackout-dates}

Une date bloquée retire un jour du calendrier, avec un motif enregistré. Une date bloquée marquée `recurring_yearly` s’applique à ce jour chaque année : c’est ainsi que se gèrent les jours fériés. Les dates bloquées passées et non récurrentes sont supprimées par le générateur de créneaux.

## Écran d’administration {#admin-screen}

L’onglet **Livraison** gère les modèles de créneaux hebdomadaires, les dates bloquées et les réglages du module, et liste les commandes avec la livraison qui leur est attribuée. Les créneaux se créent par jour de la semaine, avec une heure de début, une heure de fin, une capacité et des frais.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/delivery/slots` | Tous les modèles de créneaux. | `manage_woocommerce` | – |
| POST | `/delivery/slots` | Crée un modèle de créneau. | `manage_woocommerce` | `day_of_week`, `start_time`, `end_time` |
| PATCH / PUT / POST | `/delivery/slots/{id}` | Met à jour un modèle de créneau. | `manage_woocommerce` | – |
| DELETE | `/delivery/slots/{id}` | Supprime un modèle de créneau. | `manage_woocommerce` | – |
| GET | `/delivery/shipping-methods` | Méthodes de livraison auxquelles un créneau peut être lié. | `manage_woocommerce` | — |
| GET | `/delivery/slots/{date}` | Les créneaux disponibles à une date, avec la capacité restante. | Publique, avec limite de débit | – |
| GET | `/delivery/available-dates` | Les dates qu’un client peut choisir. | Publique, avec limite de débit | – |
| GET | `/delivery/blackout-dates` | Toutes les dates bloquées. | `manage_woocommerce` | – |
| POST | `/delivery/blackout-dates` | Ajoute une date bloquée. | `manage_woocommerce` | `date` |
| DELETE | `/delivery/blackout-dates/{id}` | Retire une date bloquée. | `manage_woocommerce` | – |
| POST | `/delivery/orders/{order_id}` | Attribue une date et un créneau de livraison à une commande. | Nonce, avec limite de débit | `delivery_date`, `slot_id` |
| PATCH / PUT | `/delivery/orders/{order_id}` | Change la date et le créneau de livraison d’une commande. | `manage_woocommerce` | `delivery_date`, `slot_id` |
| GET | `/delivery/settings` | Lit les réglages du module. | `manage_woocommerce` | – |
| PATCH / PUT / POST | `/delivery/settings` | Met à jour les réglages du module. | `manage_woocommerce` | – |

Les deux lectures publiques sont limitées en débit, car la page de paiement les appelle pour des visiteurs non connectés. `POST /delivery/orders/{order_id}` est l’écriture propre à la boutique : elle exige un nonce REST valide et reste limitée à 30 requêtes par minute. Les formes `PATCH` et `PUT` du même chemin, elles, sont réservées à l’administrateur et exigent `manage_woocommerce`.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_after_order_notes` | Affiche les champs de date et de créneau de livraison au paiement. |
| `woocommerce_checkout_process` | Valide la date et le créneau choisis, et refuse un choix invalide. |
| `woocommerce_cart_calculate_fees` | Ajoute les frais du créneau au total du panier. |
| `woocommerce_checkout_order_processed` | Rattache la livraison à la commande. |
| `woocommerce_thankyou` | Affiche la livraison sur la page de confirmation de commande. |
| `woocommerce_order_details_after_order_table` | L’affiche sur la page de détail de la commande, et sur le tableau des articles. |
| `woocommerce_email_after_order_table` | L’ajoute aux e-mails de commande. |
| `woocommerce_view_order` | L’affiche dans le compte du client. |
| `woocommerce_my_account_my_orders_columns` | Ajoute une colonne de livraison à la liste des commandes du compte. |
| `woocommerce_admin_order_data_after_shipping_address` | L’affiche sur l’écran de commande de l’administration, sous l’adresse de livraison. |
| `wp_enqueue_scripts` | Charge les ressources du sélecteur de date au paiement. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_delivery_slots` | Les modèles de créneaux hebdomadaires : jour de la semaine, heure de début et de fin, capacité, frais, modes de livraison concernés, indicateur d’activité. |
| `{prefix}aiowc_delivery_orders` | Une ligne par commande avec livraison : la date, le créneau, la plage horaire telle que réservée, les frais facturés, la note du client, un état. |
| `{prefix}aiowc_delivery_blackout_dates` | Les jours sans livraison : la date, un motif, et si elle revient chaque année. |

Une ligne de livraison stocke la plage horaire à côté de l’identifiant du créneau : modifier plus tard un modèle de créneau ne réécrit donc pas ce qui a été promis à une commande passée.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_delivery_slot_cleanup` | tous les jours | Supprime les enregistrements de livraison plus anciens que `cleanup_days`. |
| `aiowc_delivery_reminder` | toutes les heures | Envoie un e-mail aux clients dont la livraison a lieu dans `reminder_hours_before` heures. |
| `aiowc_delivery_generate_slots` | — | Créerait des modèles de créneaux par défaut pour chaque jour de livraison et supprimerait les dates bloquées passées. **Jamais planifiée : voir plus bas.** |

Les tâches tournent sur Action Scheduler, dans le groupe `aiowc`. Quand Action Scheduler n’est pas disponible, les appels de planification se terminent sans rien faire.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

## Limites des droits {#entitlement-limits}

`delivery` est une autorisation accordée ou non, sans plafond sur les créneaux, les commandes ou les dates bloquées. Les limites chiffrées sont des réglages de la boutique (le délai minimum, la fenêtre de réservation, la capacité par créneau), auxquels s’ajoute la limite de débit des lectures publiques.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- `enable_date_picker` et `enable_time_slots` ne régissent que les champs du paiement ; les routes REST répondent quels que soient ces deux réglages.
- La route de reprogrammation de l’administration (`PUT`/`PATCH /delivery/orders/{id}`) n’applique délibérément **pas** `lead_days` ni `max_days_ahead`. Déplacer une commande à l’intérieur du délai minimum fait partie du travail normal d’un gérant de boutique : la fenêtre s’impose donc là où le client envoie son choix, pas là où l’équipe le corrige.

## Changements du 13 septembre 2026 {#changed-on-2026-09-13}

Cinq limites que cette page listait auparavant sont corrigées. Elles sont nommées plutôt que retirées en silence, parce que cette page les avait publiées et qu’il vaut la peine de pouvoir retrouver la correction :

- **Le générateur de créneaux tourne désormais.** `SlotGeneratorJob` est planifié à l’activation du module et déprogrammé à sa désactivation, à côté des tâches de nettoyage et de rappel. `slot_duration_minutes` et `max_orders_per_slot` l’alimentent désormais, au lieu d’être seulement saisis à la main. Cette même tâche nettoie les dates bloquées passées : ces lignes ne s’accumulent plus.
- **`lead_days` et `max_days_ahead` sont revérifiés quand une date est envoyée**, avec un message distinct pour une date trop proche et pour une date trop éloignée. La vérification a aussi lieu au moment où un créneau est attribué, là où arrive le POST du paiement classique : les bornes du sélecteur de date sont une aide à la saisie, pas une barrière.
- **`GET /delivery/slots/{date}` consulte désormais `delivery_days`**, comme le calendrier et la recherche de la prochaine date disponible : les deux ne peuvent plus être en désaccord sur la possibilité de livrer un jour donné. Le réglage avait quatre décodeurs distincts et un chemin qui ne le lisait jamais ; il n’y a plus qu’un seul lecteur.
- **Les dates de livraison sont déterminées dans le fuseau horaire de la boutique**, et non en UTC. Les colonnes stockées `created_at` / `updated_at` restent en UTC, ce qui ne change pas et reste correct : la conversion se fait là où une date du calendrier est décidée.
- Un changement de comportement mérite d’être signalé : `getNextAvailableDate()` s’arrête désormais à `max_days_ahead` au lieu de s’arrêter un jour avant, ce qui correspond à la plage qui a toujours été annoncée.
