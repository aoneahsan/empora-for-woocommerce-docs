---
id: gift-cards-advanced
title: "Cartes cadeaux et bons d’achat"
description: "Le plus petit des deux modules de cartes cadeaux d’Empora : une carte à votre image, envoyée maintenant ou à une date, utilisable par parties, dans les limites de montant que vous fixez."
keywords:
  - woocommerce gift vouchers
  - gift card designs
  - scheduled gift card
  - gift card balance check
format: md
---
## Présentation {#overview}

Le module Cartes cadeaux et bons d’achat est le plus petit des deux modules de cartes cadeaux de l’extension. Il ajoute un type de produit carte cadeau, émet une carte avec un code et un solde, l’applique au panier et l’envoie au destinataire, immédiatement ou à une date programmée.

Ce qui le distingue, ce sont les **visuels** : une carte est émise à partir d’un visuel enregistré, avec une image et un modèle HTML, si bien que la carte envoyée peut porter une présentation propre à chaque occasion.

Là où le module plus complet [Cartes cadeaux et avoirs](/modules/reference/gift-cards) gère le multidevise, les bons PDF, les transferts et un registre complet des transactions, celui-ci s’en tient à l’essentiel et exprime ses limites de montant sous forme de réglages.

Il s’adresse aux boutiques qui veulent des cartes cadeaux sans toute la mécanique qui les entoure.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `gift-cards-advanced` |
| Niveau | Premium |
| Clé de droit | `gift-cards-advanced` |
| Onglet d’administration | `gift-cards-advanced` |
| Option d’activation | `aiowc_module_enabled_gift-cards-advanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous et enregistre les valeurs par défaut.

`registerHooks()` s’arrête tôt quand la licence n’accorde pas `gift-cards-advanced`, et aussi quand `enable_gift_cards` est désactivé, mais **après** avoir enregistré les routes REST : l’écran d’administration continue donc de fonctionner sur une boutique qui a désactivé la fonction côté boutique.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_gc_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_gift_cards` | `true` | Interrupteur côté boutique. Désactivé : les routes restent actives, mais aucun hook n’est enregistré. |
| `allow_partial_redemption` | `true` | Indique si une carte peut être dépensée sur plusieurs commandes. |
| `expiry_months` | `12` | Durée de validité d’une nouvelle carte. |
| `min_amount` | `10.0` | Le plus petit montant de carte qu’un client peut acheter. |
| `max_amount` | `500.0` | Le plus gros montant de carte qu’un client peut acheter. |
| `allow_scheduled_delivery` | `true` | Indique si l’acheteur peut choisir une date d’envoi future. |

Ces valeurs sont lues une seule fois au démarrage du module et transmises aux services : les limites sont donc appliquées par les objets qui font le travail, au lieu d’être relues à chaque appel.

## La carte {#the-card}

| Champ | Signification |
| --- | --- |
| `code` | Le code qui permet d’utiliser la carte. |
| `initial_balance`, `current_balance` | Sa valeur de départ et ce qu’il en reste. |
| `recipient_email` | À qui elle est destinée. |
| `sender_email`, `sender_name` | De la part de qui. |
| `message` | Le mot de l’acheteur. |
| `design_id` | Le visuel avec lequel la carte est rendue. |
| `scheduled_for`, `sent_at` | Quand elle doit être envoyée, et quand elle l’a été. |
| `expires_at` | Quand elle expire, fixé à partir de `expiry_months` à l’émission. |
| `status` | `active` par défaut. |

Chaque mouvement écrit une ligne de transaction avec le montant, le type, le solde qui en résulte et une description : l’historique d’une carte peut donc être reconstitué.

## Visuels {#designs}

Un visuel se compose d’un nom, d’une URL d’image, d’un modèle HTML, d’un indicateur d’activité et d’un ordre de tri. Les visuels sont lisibles **publiquement** (`GET /gift-cards-advanced/designs` est une route publique limitée en débit) : la boutique peut ainsi montrer à l’acheteur à quoi ressemblera la carte avant l’achat.

## Écran d’administration {#admin-screen}

L’onglet **Cartes cadeaux et bons d’achat** liste les cartes émises, permet d’en émettre une directement et gère les visuels.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/gift-cards-advanced/list` | Toutes les cartes émises. | `manage_woocommerce` | – |
| POST | `/gift-cards-advanced` | Émet une carte. | `manage_woocommerce` | `amount` |
| POST | `/gift-cards-advanced/send` | Envoie une carte à son destinataire. | Contrôle d’envoi | `card_id` |
| GET | `/gift-cards-advanced/designs` | Les visuels disponibles. | Publique, avec limite de débit | – |
| POST | `/gift-cards-advanced/designs` | Crée un visuel. | `manage_woocommerce` | `name` |
| GET / PATCH / PUT / POST | `/gift-cards-advanced/settings` | Lit et enregistre les réglages du module. | `manage_woocommerce` | – |
| GET | `/gift-cards-advanced/{code}/balance` | Consulte le solde d’un code. | Publique, avec limite de débit | – |
| POST | `/gift-cards-advanced/{code}/apply` | Applique un code au panier. | Nonce, avec limite de débit | – |

Sur les routes de solde et d’application, le code figure dans le **chemin** et non dans la chaîne de requête, ce qu’il faut garder en tête en relisant les journaux du serveur : un chemin est généralement enregistré par davantage de couches du serveur qu’une chaîne de requête.

Il n’existe pas de route de modification ni de suppression pour une carte. Une carte émise par erreur se corrige en ajustant son solde depuis l’écran d’administration, et non en la supprimant.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `product_type_selector`, `woocommerce_product_class` | Enregistre le type de produit carte cadeau. |
| `woocommerce_product_options_general_product_data` | Ajoute les champs de la carte à l’écran de modification du produit. |
| `woocommerce_process_product_meta` | Les enregistre. |
| `woocommerce_before_calculate_totals` | Applique au panier la valeur d’une carte utilisée. |
| `woocommerce_checkout_order_processed` | Émet la carte quand la commande est passée. |
| `cron_schedules` | Enregistre l’intervalle personnalisé de la tâche d’envoi programmé. |

Le **code court** `[aiowc_gift_card_balance]` affiche un formulaire de consultation du solde.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_gc_gift_cards` | Les cartes : code, soldes, destinataire et expéditeur, message, visuel, programmation, expiration, état. |
| `{prefix}aiowc_gc_gift_card_transactions` | Chaque mouvement : la carte, la commande, le montant, le type, le solde qui en résulte et une description. |
| `{prefix}aiowc_gift_card_designs` | Les visuels : nom, image, modèle HTML, indicateur d’activité, ordre de tri. |

Les deux premières portent un préfixe `gc_`, car les noms plus simples appartiennent au module distinct [Cartes cadeaux et avoirs](/modules/reference/gift-cards). Les deux modules ne partagent jamais une ligne.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_gift_cards_send_scheduled` | intervalle personnalisé | Envoie les cartes dont la date programmée est arrivée. |
| `aiowc_gift_cards_expire` | tous les jours | Fait expirer les cartes dont la date est passée. |
| `aiowc_gift_cards_reminders` | toutes les heures | Prévient les clients dont la carte va bientôt expirer. |

Les trois tournent sur WP-Cron. La tâche d’envoi programmé déclare son propre intervalle par `cron_schedules` au lieu d’utiliser l’une des fréquences intégrées de WordPress.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

**Ce module ne déclenche aucun événement du cycle de vie des cartes cadeaux.** Rien n’est déclenché quand une carte est émise, envoyée, utilisée ou expire : une intégration ne peut donc pas y réagir. Le module plus complet [Cartes cadeaux et avoirs](/modules/reference/gift-cards) les déclenche tous.

## Limites des droits {#entitlement-limits}

`gift-cards-advanced` est une autorisation accordée ou non, sans plafond sur le nombre de cartes, de transactions ou de visuels. Les limites de montant sont des réglages de la boutique.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Deux modules de cartes cadeaux sont livrés, et chacun enregistre un type de produit carte cadeau.** Celui-ci et [Cartes cadeaux et avoirs](/modules/reference/gift-cards). Utiliser les deux, c’est avoir deux types de produits, deux registres et deux ensembles de cartes qui ne peuvent pas servir l’un pour l’autre. Une boutique doit en choisir un, sachant que l’autre module est le plus complet.
- **Aucun hook de cycle de vie n’est déclenché** : rien en dehors du module ne peut réagir à l’émission, à l’envoi, à l’utilisation ou à l’expiration d’une carte.
- Il n’existe ni route de modification ou de suppression pour une carte, ni route de liste des transactions : l’historique d’une carte n’est donc visible que dans l’écran d’administration.
- Le code de la carte figure dans le chemin de l’URL sur deux routes, ce qui le fait apparaître dans les journaux de requêtes ordinaires.
- Les visuels sont lisibles publiquement, modèle HTML compris. C’est ce qui permet l’aperçu côté boutique, mais cela signifie qu’un visuel n’est pas une ressource privée.
