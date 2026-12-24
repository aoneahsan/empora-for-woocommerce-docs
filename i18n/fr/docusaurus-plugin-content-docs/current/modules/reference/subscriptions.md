---
id: subscriptions
title: "Abonnements : paiements récurrents WooCommerce"
sidebar_label: "Abonnements"
description: "Facturation récurrente avec périodes d’essai, frais d’inscription, renouvellements planifiés, calendrier de nouvelles tentatives consigné, machine à états protégée et gestion autonome par le client."
keywords:
  - woocommerce subscriptions
  - recurring payments
  - subscription renewals
  - payment retries
format: md
---
## Présentation {#overview}

Le module Abonnements ajoute un type de produit abonnement et toute la mécanique qui fait tourner un paiement récurrent : une période et un intervalle de facturation, un essai gratuit facultatif, des frais d’inscription facultatifs, et une date de prochain paiement sur laquelle s’appuie la tâche de renouvellement.

Un renouvellement crée une nouvelle commande WooCommerce et encaisse le paiement à l’aide du jeton enregistré auprès de la passerelle. En cas d’échec, l’abonnement ne s’arrête pas pour autant : un **calendrier de nouvelles tentatives** relance le paiement, et chaque tentative est consignée avec son résultat et la réponse de la passerelle. Un échec a ainsi un historique, et pas un simple résultat.

Chaque changement d’état est écrit dans un journal dédié, avec sa raison et son auteur, et les transitions d’état passent par un contrôle au lieu d’être modifiées librement.

Les clients gèrent eux-mêmes leurs abonnements depuis leur compte : résiliation, mise en pause, reprise, et modification de l’adresse de facturation ou de livraison d’un abonnement en cours.

Il s’adresse aux boutiques qui vendent quoi que ce soit de façon récurrente.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `subscriptions` |
| Niveau | Premium |
| Clé de droit | `subscriptions` |
| Onglet d’administration | `subscriptions` |
| Option d’activation | `aiowc_module_enabled_subscriptions` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |
| Type de produit | Abonnement |

Activer le module crée les quatre tables ci-dessous et planifie ses tâches.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée. Il enregistre le type de produit, la partie boutique, les tâches et les déclencheurs d’automatisation d’e-mails.

## Réglages {#settings}

Ce module ne déclare aucune constante `DEFAULTS`. Ses réglages sont lus et écrits par `GET`/`PUT /subscriptions/settings`.

## L’abonnement {#the-subscription}

| Champ | Signification |
| --- | --- |
| `status` | Son étape dans le cycle de vie. `pending` à la création. |
| `parent_order_id`, `last_order_id` | La commande qui l’a créé, et le renouvellement le plus récent. |
| `start_date`, `trial_end_date`, `next_payment_date`, `end_date` | Le calendrier. |
| `billing_period`, `billing_interval` | Par défaut, `month` et `1` : « tous les 3 mois » combine donc une période et un intervalle. |
| `recurring_total`, `recurring_tax`, `recurring_shipping` | Ce qui revient à chaque échéance, tenu à part des frais d’inscription. |
| `signup_fee` | Facturés une seule fois, au début. |
| `payment_method`, `payment_token` | La passerelle et **son jeton**, jamais les données de la carte. |
| `billing_address`, `shipping_address` | Enregistrées sur l’abonnement : une modification s’applique aux renouvellements à venir sans toucher aux commandes passées. |
| `requires_manual_renewal` | Activé quand la passerelle ne peut pas débiter automatiquement. |
| `retry_count` | Le nombre de tentatives de récupération déjà faites. |

Stocker `payment_token` plutôt que les données de la carte est la bonne approche : le jeton est ce que la passerelle a émis, et l’extension ne détient jamais le moyen de paiement lui-même.

## Renouvellements et nouvelles tentatives {#renewals-and-retries}

La tâche de renouvellement crée une commande de renouvellement et la débite. En cas d’échec, la table des nouvelles tentatives prend le relais : chaque tentative consigne son numéro, sa date prévue et sa date effective, son résultat et la réponse de la passerelle.

`requires_manual_renewal` est l’issue de secours honnête : une passerelle qui ne sait pas débiter à partir d’un jeton ne peut pas être facturée automatiquement, et l’abonnement le dit, au lieu d’échouer en silence à chaque période.

Un renouvellement peut aussi être forcé depuis l’administration avec `POST /subscriptions/{id}/force-renewal` : c’est ce qu’utilise un administrateur pour rattraper un abonnement à la main.

## Gestion des états {#status-handling}

Les transitions sont contrôlées par le filtre `aiowc_subscription_can_transition` : une boutique peut ainsi refuser une transition que ses propres règles n’autorisent pas. Chaque changement écrit une ligne dans le journal des états, avec l’ancien et le nouvel état, une raison et son auteur.

Les passerelles de paiement peuvent être filtrées par abonnement via `aiowc_subscription_filter_payment_gateways`, et le module filtre aussi `woocommerce_available_payment_gateways` : une passerelle incapable de gérer les paiements récurrents n’est donc pas proposée pour l’achat d’un abonnement.

## Rapports {#reporting}

`GET /subscriptions/overview` calcule le **revenu mensuel récurrent** (MRR) et un **taux d’attrition** (churn) à partir du portefeuille d’abonnements (les résiliations rapportées à la somme des résiliations et des abonnements actifs), ainsi que le nombre d’abonnements par état. Ce sont de vrais indicateurs, tirés des données, et pas un simple comptage de lignes.

## Écran d’administration {#admin-screen}

L’onglet **Abonnements** liste les abonnements et affiche la vue d’ensemble avec le MRR et l’attrition ; il résilie, met en pause, reprend, replanifie ou renouvelle de force un abonnement ; il lit ses commandes, son historique d’états et son historique de tentatives ; et il modifie les réglages. Une route de **diagnostic** indique l’état de la configuration propre au module.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

### Routes d’administration : `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/subscriptions` | Tous les abonnements. | – |
| GET | `/subscriptions/{id}` | Un abonnement. | `id` |
| POST | `/subscriptions/{id}/cancel` | Le résilie. | `id` |
| POST | `/subscriptions/{id}/pause` | Le met en pause. | `id` |
| POST | `/subscriptions/{id}/resume` | Le reprend. | `id` |
| POST | `/subscriptions/{id}/reschedule` | Déplace le prochain paiement. | `id`, `next_payment_date` |
| POST | `/subscriptions/{id}/force-renewal` | Le renouvelle immédiatement. | `id` |
| GET | `/subscriptions/{id}/orders` | Ses commandes. | `id` |
| GET | `/subscriptions/{id}/status-history` | Son journal des états. | `id` |
| GET | `/subscriptions/{id}/retry-history` | Ses tentatives de paiement. | `id` |
| POST | `/subscriptions/cleanup` | Lance le nettoyage maintenant. | – |
| GET | `/subscriptions/overview` | MRR, attrition et nombre d’abonnements par état. | – |
| GET | `/subscriptions/diagnostics` | Le détail de santé propre au module. | – |
| GET / PATCH / PUT / POST | `/subscriptions/settings` | Lit et écrit les réglages. | – |

### Routes clients : vérification de la permission client {#customer-routes--customer-permission-check}

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| GET | `/subscriptions/me` | Les abonnements de l’appelant. |
| GET | `/subscriptions/me/{id}` | L’un de ses abonnements. |
| POST | `/subscriptions/me/{id}/cancel` | Résilie l’un de ses abonnements. |
| POST | `/subscriptions/me/{id}/pause` | Met en pause l’un de ses abonnements. |
| POST | `/subscriptions/me/{id}/resume` | Reprend l’un de ses abonnements. |
| PATCH / PUT / POST | `/subscriptions/me/{id}/billing-address` | Met à jour l’adresse de facturation. |
| PATCH / PUT / POST | `/subscriptions/me/{id}/shipping-address` | Met à jour l’adresse de livraison. |

Les routes clients forment une branche `/me/` distincte, protégée par une vérification de permission client, et non les routes d’administration avec une permission plus souple. C’est cette séparation qui empêche un client de lire l’abonnement d’un autre en devinant un identifiant.

## Intégration à WooCommerce {#woocommerce-integration}

| Domaine | Hooks |
| --- | --- |
| Type de produit | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_product_options_general_product_data`, `woocommerce_process_product_meta_subscription` |
| Page produit | `woocommerce_subscription_add_to_cart` |
| Panier | `woocommerce_add_cart_item_data`, `_get_cart_item_from_session`, `_add_to_cart_validation`, `_get_item_data`, `_cart_item_price`, `_cart_item_subtotal`, `_cart_calculate_fees`, `_cart_totals_after_order_total` |
| Paiement | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_created`, `woocommerce_checkout_registration_required`, `woocommerce_review_order_before_submit`, `_review_order_after_order_total` |
| Passerelles | `woocommerce_available_payment_gateways`, `woocommerce_before_pay_action` |
| Encaissement | `woocommerce_payment_complete`, `woocommerce_order_status_pending_to_processing` |
| État de la commande | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_failed` |
| Compte | `woocommerce_account_menu_items` et le point de terminaison de compte propre au module |

`woocommerce_checkout_registration_required` mérite d’être signalé : un abonnement a besoin d’un compte pour être géré ensuite, et le module impose donc la création d’un compte pour un panier qui en contient un.

Le module n’enregistre **aucun code court**.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_subscriptions` | L’abonnement, tel que décrit plus haut. |
| `{prefix}aiowc_subscription_items` | Ce qui fait l’objet de l’abonnement : produit, variation, nom, quantité et montants récurrents. |
| `{prefix}aiowc_subscription_status_log` | Chaque changement d’état : ancien et nouvel état, raison, auteur. |
| `{prefix}aiowc_subscription_retry_log` | Chaque tentative de récupération : numéro de tentative, dates prévue et effective, résultat et réponse de la passerelle. |

Les articles portent leur propre `name` et leurs montants récurrents : un abonnement décrit toujours ce qui a été acheté, au prix convenu, même après que le produit a été renommé ou que son prix a changé.

## Tâches en arrière-plan {#background-jobs}

| Hook | Travail |
| --- | --- |
| `aiowc_subscription_renewal` | Crée et débite les commandes de renouvellement arrivées à échéance. |
| `aiowc_subscription_retry` | Relance un renouvellement échoué selon le calendrier des nouvelles tentatives. |
| `aiowc_subscription_renewal_reminder` | Prévient un client qu’un renouvellement approche. |
| `aiowc_subscription_cleanup` | Purge les anciennes lignes. |

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

Cycle de vie : `aiowc_subscription_created`, `_activated`, `_cancelled`, `_pending_cancel`, `_paused`, `_resumed`, `_reactivated`, `_on_hold`, `_expired`, `_rescheduled`, `_status_changed`.

Paiements : `aiowc_subscription_payment_failed`, `_renewal_order_created`, `_renewal_payment_complete`, `_payment_method_updated`, `_manual_renewal_required`, et `aiowc_process_subscription_payment`.

Filtres : `aiowc_subscription_can_transition`, `_filter_payment_gateways`, `_allow_cart_mixing`, `_price_html`, `_add_to_cart_text`, `_single_add_to_cart_text`, `_add_to_cart_url`, `_customer_action`.

`aiowc_subscription_allow_cart_mixing` décide si un abonnement et un produit à achat unique peuvent partager un panier. C’est une politique de la boutique et non une contrainte technique : voilà pourquoi c’est un filtre.

## Limites des droits {#entitlement-limits}

`subscriptions` est une autorisation accordée ou non, sans plafond sur le nombre d’abonnements, d’articles ou de renouvellements.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. La route de diagnostic donne plus de détails.

## Limites connues {#known-gaps}

- **Il n’existe pas de type de produit abonnement variable.** Un abonnement est un type de produit unique ; une offre qui propose plusieurs options de facturation se modélise par des produits distincts, et non par les variations d’un seul produit.
- **Un client ne peut pas changer de moyen de paiement par les routes du module.** Il peut résilier, mettre en pause, reprendre et modifier ses adresses ; la mise à jour du jeton de paiement enregistré dépend des parcours propres à la passerelle, et `aiowc_subscription_payment_method_updated` existe pour qu’autre chose le déclenche.
- Le renouvellement automatique suppose que la passerelle sache débiter à partir d’un jeton. Sinon, `requires_manual_renewal` est activé et le client doit payer chaque renouvellement à la main : un repli honnête, mais qu’il vaut mieux connaître avant de choisir une passerelle.
- Le module n’a pas de constante de réglages : les valeurs par défaut ne sont donc pas indiquées à un seul endroit du code.
- Le MRR et l’attrition sont calculés sur l’ensemble du portefeuille d’abonnements, et non sur une période choisie : ils répondent à la question « où en est le portefeuille ? », pas à « comment le mois dernier se compare-t-il ? »
