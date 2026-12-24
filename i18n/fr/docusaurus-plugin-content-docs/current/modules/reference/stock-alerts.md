---
id: stock-alerts
title: "Alertes de retour en stock"
description: "Le module de retour en stock le plus complet : une inscription en deux temps, un e-mail quand le stock revient, un journal de chaque alerte et un rapport sur ce qui est attendu."
keywords:
  - woocommerce back in stock
  - notify me
  - stock alerts
  - restock email
format: md
---
## Présentation {#overview}

Le module Alertes de retour en stock ajoute un formulaire « Me prévenir » aux produits en rupture de stock, tient la liste des personnes en attente et leur écrit quand le produit revient. Il fonctionne pour les produits simples comme pour chaque variation d’un produit variable.

Il s’adresse aux boutiques qui perdent des ventes sur des pages en rupture de stock et qui veulent savoir quels produits sont réellement attendus. Le module agrège aussi cette demande, si bien que la liste d’attente vous dit également quoi réapprovisionner.

[Liste d’attente de produits](/modules/reference/waitlist) fait le même travail plus simplement : une case de consentement, sans confirmation en deux temps et sans rapport de demande.

Une inscription peut exiger un clic de confirmation avant d’être prise en compte (double opt-in, activé par défaut), et chaque e-mail de notification contient un lien de désinscription qui fonctionne sans connexion.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `stock_alerts` |
| Niveau | Premium |
| Clé de droit | `stock_alerts` |
| Onglet d’administration | `stock-alerts`, dans **Expérience produit** |
| Option d’activation | `aiowc_module_enabled_stock_alerts` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches via Action Scheduler, dans le groupe `aiowc`. Le désactiver annule leur planification.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_bis_settings`, enregistrée avec l’autoload désactivé.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_guest_subscriptions` | `true` | Accepte les inscriptions des acheteurs qui ne sont pas connectés. |
| `require_double_optin` | `true` | Une inscription n’est prise en compte qu’après un clic sur le lien de confirmation envoyé par e-mail. |
| `notification_email_template` | `default` | Le modèle utilisé par l’e-mail de notification. |
| `batch_size` | `50` | Le nombre maximal de notifications envoyées en un passage pour un même produit. |
| `auto_unsubscribe_after_days` | `90` | L’ancienneté, en jours, au-delà de laquelle la tâche de nettoyage retire les inscriptions restées sans suite. |
| `show_waitlist_count` | `false` | Affiche sur la page produit le nombre de personnes déjà en attente. |

## Écran d’administration {#admin-screen}

L’onglet **Alertes de stock** tient en un seul écran : un tableau paginé des inscriptions, avec un champ de recherche sur l’adresse e-mail et un filtre d’état qui propose _En attente du retour en stock_, _Notifié_, _Désinscrit_ et _Tous_. Chaque ligne indique la date de l’inscription, le produit (avec l’identifiant de la variation, s’il y en a une), l’e-mail du client, l’état et la date de notification.

Il appelle `GET /stock-alerts/subscriptions` avec `page`, `per_page`, `status` et `search`. Les routes d’analyse de la demande et d’historique des notifications, ci-dessous, n’ont pas d’écran.

## États d’une inscription {#subscription-states}

| État | Signification |
| --- | --- |
| `active` | En attente du retour du produit. |
| `notified` | L’e-mail de retour en stock a été envoyé. |
| `unsubscribed` | Retirée par le client, ou par la tâche de nettoyage quand l’inscription est devenue trop ancienne. |

Quand le double opt-in est activé, une nouvelle ligne est écrite avec un `optin_token` et ne reçoit aucune notification tant que `optin_confirmed_at` n’est pas renseigné. Quand le double opt-in est exigé, `NotificationService` ne lit que les inscriptions confirmées.

## Liens de désinscription et de confirmation {#unsubscribe-and-confirmation-links}

Un lien de désinscription s’ouvre depuis un logiciel de messagerie : il ne peut donc pas porter de nonce WordPress, puisqu’un nonce est lié à une session et expire en moins d’un jour. Le module dérive à la place un jeton, avec `wp_hash()` sous le schéma `nonce`, à partir de l’adresse e-mail, de l’identifiant du produit et de celui de la variation. Ce jeton sert de justificatif : sans lui, le gestionnaire accepterait une adresse et un identifiant de produit pris tels quels dans la chaîne de requête, et n’importe qui pourrait désinscrire n’importe qui.

Les deux côtés normalisent l’adresse avec `sanitize_email()` et convertissent les identifiants en entiers avant le hachage, car le gestionnaire reçoit l’adresse décodée depuis l’URL, alors que le générateur du lien la reçoit telle qu’elle est stockée.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`. Les routes d’administration exigent `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/stock-alerts/subscriptions` | Les inscriptions, paginées ; filtres `status`, `product_id`, `search`. | `manage_woocommerce` | – |
| GET | `/stock-alerts/subscriptions/{id}` | Lit une inscription. | `manage_woocommerce` | – |
| DELETE | `/stock-alerts/subscriptions/{id}` | Supprime une inscription. | `manage_woocommerce` | – |
| GET | `/stock-alerts/demand` | La demande sur l’ensemble des produits : produits les plus attendus, totaux et statistiques des notifications. | `manage_woocommerce` | – |
| GET | `/stock-alerts/demand/{product_id}` | La demande pour un produit : nombre de personnes en attente, état du stock, conversion, tendance. | `manage_woocommerce` | – |
| GET | `/stock-alerts/notifications` | L’historique des notifications ; filtres `status`, `product_id`, `search`. | `manage_woocommerce` | – |
| GET | `/stock-alerts/settings` | Lit les réglages ci-dessus. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/stock-alerts/settings` | Met à jour les réglages ci-dessus. | `manage_woocommerce` | – |
| POST | `/stock-alerts/subscribe` | Inscrit une adresse pour un produit ou une variation. Répond `201`. | Ouverte aux visiteurs non connectés, nonce REST, 30 requêtes par minute | `product_id`, `email` |
| POST | `/stock-alerts/unsubscribe` | Désinscrit une adresse d’un produit. | Lecture ouverte, 120 requêtes par minute | `email`, `product_id` |
| POST | `/stock-alerts/confirm` | Confirme une inscription en double opt-in à partir de son jeton. | Lecture ouverte, 120 requêtes par minute | `token` |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 31 | Affiche le formulaire d’alerte, mais seulement quand le produit est simple et en rupture de stock. |
| `woocommerce_after_variations_form` | 10 | Affiche le formulaire d’alerte des variations sur les produits variables. |
| `wp_enqueue_scripts` | 10 | Charge les ressources de la boutique. |
| `wp_loaded` | 10 | Traite un envoi du formulaire sans JavaScript. |
| `wp_ajax_aiowc_bis_subscribe` / `wp_ajax_nopriv_aiowc_bis_subscribe` | 10 | Traite l’inscription en AJAX, pour les acheteurs connectés comme pour les visiteurs. |
| `init` | 10 | Traite les liens de désinscription et de confirmation reçus par e-mail. |

L’e-mail de notification part avec `wp_mail()` : il passe donc par le service d’envoi que la boutique utilise déjà.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_stock_subscriptions` | Une ligne par acheteur en attente : produit, variation, e-mail, identifiant utilisateur, état, jeton d’opt-in et confirmation, date de notification. |
| `{prefix}aiowc_stock_notification_log` | Chaque tentative de notification, avec son état et son message d’erreur. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Groupe | Travail |
| --- | --- | --- | --- |
| `aiowc_bis_stock_check` | 30 minutes | `aiowc` | Repère les produits revenus en stock qui ont des inscrits en attente, et envoie le lot. |
| `aiowc_bis_cleanup` | tous les jours | `aiowc` | Supprime les inscriptions plus anciennes que `auto_unsubscribe_after_days`. |

## Limites des droits {#entitlement-limits}

`stock_alerts` est une autorisation accordée ou non, sans plafond chiffré. La seule limite chiffrée est `batch_size`, un réglage de la boutique et non de la licence, qui borne le nombre d’e-mails envoyés en un passage pour un même produit.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif. Sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- L’écran d’administration ne liste que les inscriptions. L’analyse de la demande et l’historique des notifications sont accessibles en REST, mais n’ont pas d’écran.
- `notification_email_template` accepte une valeur, mais l’e-mail de notification est composé dans `NotificationService` au lieu d’être choisi dans un jeu de modèles.
- `StockCheckJob` porte aussi sa propre fonction `schedule()`, qui enregistrerait un `wp_schedule_event` toutes les heures. Le module ne l’appelle pas (la planification passe par la file de tâches, toutes les 30 minutes) : cette fonction n’est donc jamais utilisée.
