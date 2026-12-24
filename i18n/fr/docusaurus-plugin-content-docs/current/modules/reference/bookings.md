---
id: bookings
title: "Réservations et locations"
description: "Des produits réservables avec disponibilités calculées, ressources (personnel, salles, équipements), fuseau horaire propre à chaque réservation, machine à états encadrée et synchronisation d’agenda facultative."
keywords:
  - woocommerce bookings
  - appointment booking
  - booking resources
  - availability rules
format: md
---
## Présentation {#overview}

Le module Réservations et locations ajoute un **type de produit réservable** : ce qui se vend comme un créneau horaire plutôt que comme une unité de stock. Un rendez-vous, une table, une salle, un équipement pour un week-end.

Les disponibilités sont calculées, et non stockées sous forme de liste. Des règles définissent quand un produit peut être réservé (globalement, par produit ou par ressource), et un générateur de créneaux transforme ces règles en créneaux que le client voit réellement, moins ceux déjà pris. Un détecteur de conflits revérifie ensuite au moment de la réservation : deux clients qui se disputent le dernier créneau ne l’obtiennent pas tous les deux.

Les **ressources** sont ce qu’une réservation mobilise : personnel, salles, équipements, véhicules. Une ressource a une capacité et peut modifier le prix : réserver le coiffeur le plus expérimenté ou la grande salle coûte alors plus cher.

Les réservations portent un **fuseau horaire** et stockent leur prix décomposé en part de base, part ressource et part par personne : ce qui a été facturé reste ainsi explicable plus tard.

Il sert aux rendez-vous, aux réservations et à la location.

La location avec dépôt, retour et frais de retard relève de [Location de produits](/modules/reference/rentals) ; ce module vend le créneau horaire.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `bookings` |
| Niveau | Premium |
| Clé de droit | `bookings` |
| Onglet d’administration | `bookings` |
| Option d’activation | `aiowc_module_enabled_bookings` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |
| Type de produit | Produit réservable |

Activer le module crée les tables ci-dessous et planifie ses [tâches de fond](#background-jobs).

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée. Il enregistre le type de produit, la partie boutique, les tâches, les classes d’e-mails WooCommerce, le fournisseur d’agenda et les déclencheurs de l’automatisation des e-mails.

## Réglages {#settings}

Quatre réglages valables pour tout le module forment un seul ensemble dans l’option `aiowc_bkg_settings`. Au premier chargement, cet ensemble est initialisé à partir des valeurs par défaut, en reprenant les valeurs qu’une boutique avait écrites à la main dans l’ancienne option `aiowc_booking_settings`.

| Clé | Valeur par défaut | Effet |
| --- | --- | --- |
| `expire_pending_after_minutes` | `30` | Durée pendant laquelle une réservation en attente non payée garde son créneau avant que la tâche d’expiration ne le libère, de 0 à 1 440. `0` désactive l’expiration. |
| `send_expiry_notification` | `false` | Indique si le client reçoit un e-mail quand sa réservation en attente expire. |
| `reminder_hours_before` | `[24, 2]` | Moment d’envoi des e-mails de rappel, en heures avant la réservation : jusqu’à trois valeurs, chacune de 1 à 168. |
| `log_retention_days` | `365` | Durée de conservation des lignes du journal des transitions, de 0 à 3 650. `0` désactive le nettoyage du journal. |

Ils se modifient dans l’onglet **Réglages** de l’écran d’administration, ou par `/bookings/settings`. Tout le reste se configure par produit, par ressource et par règle de disponibilité. Les clés Google Calendar ne font pas partie de cet ensemble : voir *Synchronisation d’agenda*.

## La réservation {#the-booking}

| Champ | Signification |
| --- | --- |
| `start_datetime`, `end_datetime`, `all_day` | Le moment de la réservation. |
| `timezone` | Le fuseau dans lequel elle a été faite, stocké pour chaque réservation au lieu d’être supposé. |
| `duration_value`, `duration_unit` | Sa durée, en minutes, heures, jours ou semaines. |
| `persons` | Le nombre de personnes concernées. |
| `status` | `pending`, `confirmed`, `complete`, `cancelled`, `expired` ou `no_show`. |
| `payment_status` | `unpaid`, `paid`, `refunded` ou `partial`. |
| `base_price`, `resource_price`, `person_price`, `total_price` | Le prix décomposé en ses parts. |
| `customer_*` | E-mail, nom et téléphone, enregistrés même pour une réservation sans compte. |
| `notes`, `internal_notes` | Ce que le client a indiqué, et ce que l’équipe a noté. **Conservés séparément.** |
| `custom_fields` | Tout ce que la boutique recueille d’autre, en JSON. |
| `external_calendar_id`, `external_event_id`, `calendar_synced_at` | L’événement d’agenda associé. |
| `confirmed_at`, `cancelled_at`, `cancelled_by`, `cancellation_reason` | La trace de ce qui s’est passé et de qui l’a fait. |

Stocker un fuseau horaire pour chaque réservation, au lieu de tout convertir dans le fuseau de la boutique, permet à une réservation de garder son sens lors d’un changement d’heure.

## Ressources {#resources}

| Champ | Signification |
| --- | --- |
| `type` | `staff`, `room`, `equipment`, `vehicle` ou `custom`. |
| `capacity` | Le nombre de réservations qu’elle peut servir en même temps. |
| `price_modifier_type`, `price_modifier` | `none`, `fixed`, `percent` ou `multiply`, et le montant. |
| `availability_override` | Des règles propres à cette ressource, en JSON. |
| `display_order`, `is_active` | Sa présentation, et si elle est proposée. |

Une réservation est reliée à ses ressources par une table de jointure : une même réservation peut donc en mobiliser plusieurs.

## Règles de disponibilité {#availability-rules}

Une règle a une **portée** (`global`, `product` ou `resource`) : une boutique définit ainsi ses horaires d’ouverture généraux une seule fois, puis les remplace là où un produit ou un membre du personnel fait exception.

## Machine à états {#status-machine}

Les changements d’état passent par une machine à états au lieu d’être fixés librement, et chaque transition est écrite dans un journal lisible à `/bookings/{id}/logs`. La possibilité pour un client d’annuler est décidée par le filtre `aiowc_booking_cancellation_allowed` : une boutique peut ainsi exprimer son propre délai d’annulation.

## Synchronisation d’agenda {#calendar-sync}

L’onglet **Réglages** contient une carte **Google Agenda**. Saisissez l’identifiant et le secret d’un client OAuth de votre propre projet Google Cloud, connectez un compte Google et choisissez un agenda. Le secret et les jetons sont enregistrés chiffrés dans l’option `aiowc_booking_calendar`.

Une réservation payée apparaît dans cet agenda dès sa confirmation, se déplace quand elle est reprogrammée et disparaît quand elle est annulée ou expire. La tâche horaire reprend ce qui a échoué.

Avec **Bloquer les heures occupées de cet agenda** activé, vos clients ne peuvent pas réserver par-dessus les autres événements de cet agenda. Les heures occupées sont relues toutes les heures. La déconnexion libère ces heures et laisse en place les événements déjà inscrits.

## Écran d’administration {#admin-screen}

L’onglet **Réservations** liste les réservations et permet de les confirmer, de les annuler, de les terminer, de les reprogrammer ou de les marquer comme non présentées, une par une ou en groupe ; il gère les ressources et les règles de disponibilité, affiche des statistiques, exporte les réservations et affiche le journal des transitions d’une réservation. Son onglet **Réglages** modifie les quatre réglages ci-dessus. Son onglet **Locations** ne gère plus les locations : il indique que le stock de location, les cautions, les retours et les frais de retard relèvent de [Location de produits](/modules/reference/rentals), avec un lien vers ce module. Un service de **diagnostic** sert à vérifier la configuration du module lui-même.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

### Routes d’administration (`manage_woocommerce`) {#administrator-routes--manage_woocommerce}

| Méthode | Chemin | Description |
| --- | --- | --- |
| GET / POST | `/bookings` | Liste et crée des réservations. |
| GET / PATCH / DELETE | `/bookings/{id}` | Gère une réservation. |
| POST | `/bookings/{id}/confirm` | La confirme. |
| POST | `/bookings/{id}/cancel` | L’annule. |
| POST | `/bookings/{id}/complete` | La marque comme terminée. |
| POST | `/bookings/{id}/no-show` | Indique que le client ne s’est pas présenté. |
| POST | `/bookings/{id}/reschedule` | La déplace. |
| GET | `/bookings/{id}/logs` | Son historique de transitions. |
| GET | `/bookings/diagnostics` | Détail de l’état de santé du module. |
| POST | `/bookings/bulk/confirm` / `/bulk/cancel` | Agit sur plusieurs réservations à la fois. |
| GET | `/bookings/export` | Exporte les réservations. |
| GET / POST / PUT / PATCH | `/bookings/settings` | Lit l’ensemble des réglages ; n’écrit que les clés envoyées. |
| GET | `/bookings/statistics` | Totaux et décomptes. |
| GET / PATCH | `/bookings/calendar` | Lit ou modifie la connexion à l’agenda. |
| GET | `/bookings/calendar/calendars` | Les agendas que le compte connecté peut utiliser. |
| POST | `/bookings/calendar/connect` / `/sync` / `/disconnect` | Connecte un compte, synchronise tout de suite ou déconnecte. |
| GET / POST | `/bookings/resources` | Liste et crée des ressources. |
| GET / PATCH / DELETE | `/bookings/resources/{id}` | Gère une ressource. |
| POST | `/bookings/resources/reorder` | Change leur ordre d’affichage. |
| GET / POST | `/bookings/rules` | Liste et crée des règles de disponibilité. |
| GET / PATCH / DELETE | `/bookings/rules/{id}` | Gère une règle. |

### Routes clients {#customer-routes}

| Méthode | Chemin | Description | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/public/bookings/slots` | Les créneaux disponibles d’un produit sur une plage de dates. | Publique, avec limite de débit | `productId`, `startDate`, `endDate` |
| GET | `/public/bookings/resources` | Les ressources que propose un produit. | Publique, avec limite de débit | `productId` |
| POST | `/public/bookings/price` | Calcule le prix d’une réservation envisagée. | Publique, avec limite de débit | – |
| GET | `/public/bookings/my-bookings` | Les réservations de l’appelant. | Vérification client | – |
| GET | `/public/bookings/{id}` | Une des réservations de l’appelant. | Vérification client | `id` |
| POST | `/public/bookings/{id}/cancel` | Annule sa propre réservation. | Vérification client | `id` |
| POST | `/public/bookings/{id}/reschedule` | Déplace sa propre réservation. | Vérification client | `id`, `startDatetime`, `endDatetime` |

Les trois routes clients qui nomment un identifiant de réservation passent par une **vérification des permissions du client** : un client ne peut ni lire ni modifier une réservation qui n’est pas la sienne en devinant un identifiant.

## Intégration à WooCommerce {#woocommerce-integration}

| Domaine | Hooks |
| --- | --- |
| Type de produit | `product_type_selector`, `product_type_options`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_process_product_meta` |
| Page produit | `woocommerce_before_add_to_cart_button`, `woocommerce_product_single_add_to_cart_text`, `woocommerce_quantity_input_args` / `_classes` |
| Panier | `woocommerce_add_to_cart_validation`, `_add_cart_item_data`, `_cart_id`, `_get_item_data`, `_before_calculate_totals`, `_check_cart_items` |
| Paiement | `woocommerce_checkout_process`, `woocommerce_checkout_create_order_line_item` |
| État de commande | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_failed`, `_refunded` |
| Compte | `woocommerce_account_menu_items`, `woocommerce_account_bookings_endpoint` |
| E-mails | `woocommerce_email_classes` : le module livre les e-mails de confirmation, d’annulation et de rappel comme de vraies classes d’e-mails WooCommerce, modifiables dans les réglages d’e-mails de WooCommerce |
| Affichage de la commande | `woocommerce_order_item_meta_end` |

**Codes courts** : `[aiowc_booking_calendar]`, `[aiowc_booking_search]` et `[aiowc_my_bookings]`.

`woocommerce_cart_id` mérite d’être signalé : il fait de chaque réservation une ligne de panier distincte, si bien que deux créneaux différents du même produit ne se fondent pas en une seule ligne de quantité 2.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_bookings` | Les réservations, telles que décrites plus haut. |
| `{prefix}aiowc_booking_resources` | Les ressources : type, capacité, modificateur de prix, règles de disponibilité propres. |
| `{prefix}aiowc_booking_resource_assignments` | Les ressources que mobilise chaque réservation. |
| `{prefix}aiowc_booking_availability_rules` | Quand on peut réserver, avec une portée globale, par produit ou par ressource. |
| `{prefix}aiowc_booking_logs` | Chaque transition d’état, avec qui l’a faite et pourquoi. |
| `{prefix}aiowc_rental_inventory` | Le stock de location détenu par ce module. |
| `{prefix}aiowc_rental_reservations` | Les réservations de location détenues par ce module. |

Les deux dernières sont héritées. **[Location de produits](/modules/reference/rentals) gère les locations** : ce module ne les lit ni ne les écrit plus, et Location de produits copie une seule fois leurs réservations dans ses propres tables (voir cette page). Les tables sont conservées, jamais modifiées ni supprimées.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_booking_expiry` | toutes les 15 minutes | Fait expirer les réservations en attente qui n’ont jamais été payées. |
| `aiowc_booking_reminder` | toutes les 15 minutes | Envoie les rappels des réservations à venir. |
| `aiowc_booking_calendar_sync` | toutes les heures | Reprend les mises à jour d’agenda qui ont échoué et relit les heures occupées, tant qu’un agenda est connecté. |
| `aiowc_booking_cleanup` | tous les jours | Élague les anciennes lignes du journal. |

La tâche d’expiration, toutes les 15 minutes, est ce qui libère un créneau retenu par un paiement abandonné : c’est pourquoi elle tourne bien plus souvent que les autres.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

Cycle de vie : `aiowc_booking_created`, `_confirmed`, `_cancelled`, `_completed`, `_rescheduled`, `_no_show`, `_expired`, `_reminder_sent`.

Filtres : `aiowc_booking_cancellation_allowed`, `aiowc_booking_max_cart_age`, `aiowc_customer_booking_actions`, et trois filtres pour les données, le contenu et les en-têtes de l’e-mail de rappel.

Ainsi que `aiowc_booking_cleanup_complete`, `aiowc_booking_calendar_sync_complete` et `aiowc_email_automation_trigger`.

## Limites des droits {#entitlement-limits}

`bookings` est une autorisation accordée ou non, sans plafond sur le nombre de réservations, de ressources ou de règles.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Le service de diagnostic donne plus de détails.

## Limites connues {#known-gaps}

- Un délai d’annulation par défaut n’est pas un réglage ; il s’exprime par règle, par produit ou par `aiowc_booking_cancellation_allowed`.
- Les réservations stockent le nom, l’e-mail et le téléphone du client directement sur la ligne de réservation, y compris pour les réservations sans compte : ce sont des données personnelles de clients hors des tables de commandes de WooCommerce, à prendre en compte dans une politique de conservation.
