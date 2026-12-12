---
id: klaviyo
title: "Intégration Klaviyo"
description: "Envoyez à Klaviyo les événements de la boutique, les profils clients et le catalogue de produits, avec une file d’envoi idempotente, des nouvelles tentatives consignées et des consentements e-mail et SMS distincts."
keywords:
  - klaviyo woocommerce
  - email marketing integration
  - customer profile sync
  - catalog sync
format: md
---
## Présentation {#overview}

Le module Intégration Klaviyo transmet l’activité de la boutique à Klaviyo, pour que ses automatisations d’e-mails et de SMS puissent s’en servir. Trois choses circulent : les **événements** (un produit consulté, ajouté au panier, une commande passée, annulée ou remboursée), les **profils** (la fiche client, avec le consentement) et le **catalogue** (les produits, pour que Klaviyo puisse les afficher dans un e-mail).

Ce qui distingue ce module d’un simple webhook, c’est que l’envoi y est considéré comme peu fiable. Chaque événement est mis en file d’attente dans une table locale avec une **clé d’idempotence**, un état, un nombre de tentatives et l’heure de la prochaine reprise, et une tâche de reprise traite les échecs. La réponse de Klaviyo est enregistrée avec l’événement : un échec peut donc être diagnostiqué au lieu d’être deviné.

Le consentement est modélisé explicitement : la correspondance de profil enregistre séparément le consentement e-mail et le consentement SMS.

Il s’adresse aux boutiques qui gèrent leur marketing dans Klaviyo.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `klaviyo` |
| Niveau | Premium |
| Clé de droit | `klaviyo` |
| Onglet d’administration | `klaviyo` |
| Option d’activation | `aiowc_module_enabled_klaviyo` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

`registerHooks()` enregistre les routes REST et les tâches, puis enregistre les écouteurs d’événements WooCommerce **uniquement quand la boutique est connectée**. C’est le bon choix : sans identifiants, aucun événement de la boutique n’est capté, et aucune file ne s’accumule derrière une connexion qui n’existe pas.

## Réglages {#settings}

Les réglages sont lus et enregistrés par `GET`/`POST /klaviyo/settings`. Les identifiants sont conservés dans un dépôt qui leur est réservé, et non avec les réglages ordinaires.

## Événements {#events}

L’écouteur capte ces événements WooCommerce et WordPress :

| Hook | Ce que cela signifie pour Klaviyo |
| --- | --- |
| `woocommerce_add_to_cart` | Un produit a été ajouté à un panier. |
| `woocommerce_checkout_init` | Un client a commencé le paiement. |
| `woocommerce_checkout_order_processed` | Une commande a été passée. |
| `woocommerce_order_status_completed` | Une commande est terminée. |
| `woocommerce_order_status_cancelled` | Une commande a été annulée. |
| `woocommerce_order_status_refunded` | Une commande a été remboursée. |
| `woocommerce_created_customer` | Un compte client a été créé. |
| `woocommerce_customer_save_address`, `profile_update` | Les coordonnées d’un client ont changé. |

Chacun devient une ligne qui porte son type et son nom, l’e-mail et l’identifiant du client, la charge utile au format JSON et une **clé d’idempotence**. C’est cette clé qui empêche un hook déclenché de nouveau, ou une tâche relancée, d’enregistrer deux fois le même événement dans Klaviyo.

## Envoi et nouvelles tentatives {#delivery-and-retries}

L’état d’un événement est `pending`, `sent`, `failed` ou `retrying`, avec un nombre de tentatives, l’heure de la dernière tentative et celle de la suivante. Une tâche d’envoi vide la file d’attente et une tâche de reprise traite les échecs, en enregistrant sur la ligne le message d’erreur et la réponse de Klaviyo.

Les nouvelles tentatives peuvent aussi être lancées à la main : `/klaviyo/events/retry` relance un événement et `/klaviyo/events/retry-all` relance tout ce qui est en souffrance. C’est ce qu’utilise un administrateur après avoir corrigé un identifiant ou une fois une panne passée.

## Profils et consentement {#profiles-and-consent}

Une correspondance de profil relie un client WooCommerce à un identifiant de profil Klaviyo et enregistre l’e-mail, le téléphone, **le consentement e-mail et le consentement SMS séparément**, ainsi qu’une empreinte des propriétés envoyées en dernier, pour qu’un profil inchangé ne soit pas renvoyé.

Ces indicateurs de consentement distincts comptent : consentir aux e-mails, ce n’est pas consentir aux SMS, et un module qui confond les deux place la boutique du mauvais côté de cette distinction.

## Catalogue {#catalogue}

Les articles du catalogue associent un produit WooCommerce à un identifiant d’article Klaviyo, avec une empreinte de synchronisation et un état `pending`, `synced` ou `failed`, plus l’erreur en cas d’échec.

## Écran d’administration {#admin-screen}

L’onglet **Klaviyo** connecte et déconnecte le compte, affiche l’état de la connexion et une vue d’ensemble, présente les listes Klaviyo et les profils associés, lance une synchronisation des profils ou du catalogue et affiche l’état du catalogue, consulte et vide le journal des événements, relance les événements en échec un par un ou en masse, modifie les réglages et lance un diagnostic accompagné d’une action de réparation.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`, répondent avec l’enveloppe `{ success, data, message }` et exigent un administrateur.

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| POST | `/klaviyo/connect` | Connecte le compte. |
| POST | `/klaviyo/disconnect` | Le déconnecte. |
| GET | `/klaviyo/connection` | Indique si la boutique est connectée. |
| GET | `/klaviyo/overview` | Résumé des événements, des profils et de l’état du catalogue. |
| GET | `/klaviyo/lists` | Les listes du compte connecté. |
| GET | `/klaviyo/profiles` | Les profils clients associés. |
| POST | `/klaviyo/profiles/sync` | Synchronise les profils tout de suite. |
| GET | `/klaviyo/catalog/status` | L’état de synchronisation du catalogue. |
| POST | `/klaviyo/catalog/sync` | Synchronise le catalogue tout de suite. |
| GET | `/klaviyo/events/logs` | La file d’événements et son historique. |
| POST | `/klaviyo/events/retry` | Relance un événement. |
| POST | `/klaviyo/events/retry-all` | Relance tout ce qui est en souffrance. |
| POST | `/klaviyo/events/logs/clear` | Vide le journal. |
| GET / POST | `/klaviyo/settings` | Lit et enregistre les réglages. |
| GET | `/klaviyo/diagnostics` | Les problèmes détectés. |
| POST | `/klaviyo/diagnostics/repair` | Les répare. |

## Intégration à WooCommerce {#woocommerce-integration}

En plus des hooks d’événements listés plus haut, le module enregistre `cron_schedules` pour ajouter l’intervalle sur lequel tournent ses tâches de synchronisation. Il n’affiche rien sur la boutique et ne modifie aucun comportement de WooCommerce : il observe et transmet.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_klaviyo_event_logs` | La file d’événements : type et nom, e-mail et identifiant du client, charge utile, clé d’idempotence, état, tentatives, dernière tentative et prochaine reprise, message d’erreur et réponse de Klaviyo. |
| `{prefix}aiowc_klaviyo_profile_mappings` | Du client au profil Klaviyo : identifiant du profil, e-mail, téléphone, consentements e-mail et SMS, empreinte des propriétés, heure de la dernière synchronisation. |
| `{prefix}aiowc_klaviyo_catalog_items` | Du produit à l’article Klaviyo : identifiant de l’article, empreinte de synchronisation, état, heure de la dernière synchronisation et éventuelle erreur. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Travail |
| --- | --- |
| `aiowc_klaviyo_send_event` | Vide la file des événements en attente. |
| `aiowc_klaviyo_retry_failed` | Relance les événements en échec selon leur calendrier de reprise. |
| `aiowc_klaviyo_profile_sync` | Synchronise les profils clients. |
| `aiowc_klaviyo_catalog_sync` | Synchronise le catalogue de produits. |
| `aiowc_klaviyo_log_cleanup` | Élague les anciennes lignes d’événements. |

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_klaviyo_event_log_created` / `_updated` | Un événement est mis en file d’attente ou son état change. |
| `aiowc_track_event` | Le module est activé ou désactivé. |

## Limites des droits {#entitlement-limits}

`klaviyo` est une autorisation accordée ou non, sans plafond sur les événements, les profils ou les articles du catalogue. Les limites propres au compte Klaviyo s’appliquent de leur côté.

## Contrôle de santé {#health-check}

La route de diagnostic rend compte de l’état du module, et l’action de réparation corrige ce qu’elle peut.

## Limites connues {#known-gaps}

- **Un compte Klaviyo et des identifiants d’API sont nécessaires**, et l’extension n’en fournit aucun. Tant que la boutique n’en a pas connecté un, le module ne capte aucun événement. C’est le comportement voulu, mais cela signifie qu’avant la connexion, « il ne se passe rien » est l’état normal.
- 🔴 **Les données personnelles des clients quittent la boutique.** Les événements portent l’e-mail du client et une charge utile JSON ; les profils portent l’e-mail et le téléphone. C’est la raison d’être de l’intégration, mais il s’agit d’un transfert de données client identifiables à un tiers : il doit figurer dans la politique de confidentialité de la boutique, avec une base légale et, le cas échéant, un contrat de sous-traitance avec Klaviyo.
- Le module enregistre les consentements e-mail et SMS sur le profil, mais ce consentement doit être recueilli quelque part : rien dans ce module ne le demande au client.
- La charge utile de chaque événement est stockée localement en entier : le journal des événements est donc lui-même un dépôt de données client, et seule la tâche de nettoyage l’élague.
- Aucun filtre n’est exposé pour modifier ou écarter un événement avant sa mise en file d’attente : exclure un type d’événement précis impose de désactiver le hook dans le code.
