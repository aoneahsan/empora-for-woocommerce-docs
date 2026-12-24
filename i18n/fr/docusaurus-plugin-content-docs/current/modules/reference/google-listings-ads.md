---
id: google-listings-ads
title: "Google Listings & Ads"
description: "Une synchronisation avec Google Merchant Center connectée par OAuth : envoi incrémental des produits, retour de l’état des fiches et des problèmes de validation, et stockage chiffré des jetons."
keywords:
  - google merchant center
  - woocommerce google shopping
  - product sync
  - google content api
format: md
---
## Présentation {#overview}

Le module Google Listings & Ads connecte la boutique à un compte Google Merchant Center par **OAuth** et lui envoie les produits par la Content API. Chaque produit reçoit une ligne d’association qui enregistre son identifiant d’offre Google, l’état de sa fiche tel que Google l’indique (en attente, approuvée, refusée ou sur le point d’expirer) et les éventuels problèmes de validation relevés par Google.

La synchronisation est incrémentale par conception : chaque association porte une **empreinte de synchronisation**, si bien qu’un passage n’envoie que ce qui a vraiment changé, et non tout le catalogue.

Chaque synchronisation écrit un journal de ce qui a été traité, de ce qui a échoué et pourquoi, et le module propose des diagnostics avec une action de réparation pour remettre son propre état en ordre.

Il s’adresse aux boutiques qui font la promotion de leur catalogue sur Google.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `google_listings_ads` |
| Niveau | Premium |
| Clé de droit | `google_listings_ads` |
| Onglet d’administration | `google-listings-ads` |
| Option d’activation | `aiowc_module_enabled_google_listings_ads` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

`registerHooks()` n’enregistre que les routes REST et les tâches. **Ce module ne s’accroche à rien dans WooCommerce** : il ne filtre pas les prix, ne modifie pas le panier et n’affiche rien sur la boutique. Il lit les produits et dialogue avec Google.

## Réglages {#settings}

Les réglages du flux et ceux de la synchronisation sont distincts, chacun avec ses propres routes.

| Réglage du flux | Valeur par défaut | Signification |
| --- | --- | --- |
| `target_country` | `US` | Le pays ciblé par le flux. |
| `content_language` | `en` | La langue du flux. |
| `channel` | `online` | `online` ou `local`. |
| `include_variations` | `true` | Indique si les variations sont envoyées comme des offres distinctes. |
| `include_out_of_stock` | `false` | Indique si les produits en rupture de stock sont envoyés. **Désactivé par défaut.** |
| `shipping_settings`, `tax_settings`, `category_mappings` | – | Configuration du flux, stockée sous forme de valeurs structurées. |

## Connexion {#connecting}

Le module met en œuvre un flux OAuth complet avec Google :

- `POST /google-listings-ads/connect` le démarre.
- `GET /google-listings-ads/oauth/callback` reçoit la redirection de Google. C’est une route **publique, limitée en débit**, car Google l’appelle dans le navigateur du client et non sous forme de requête authentifiée.
- `POST /google-listings-ads/disconnect` révoque les jetons.

Il demande les portées `content` et `userinfo.email` et, à la déconnexion, révoque le jeton par le point de terminaison de révocation de Google au lieu de simplement l’oublier localement.

🔴 **Les jetons sont stockés chiffrés.** Le module les garde dans un repository dédié qui chiffre avant d’écrire et déchiffre à la lecture, au lieu d’en faire un simple réglage. C’est une situation nettement meilleure que celle du module voisin [Flux Google Shopping](/modules/reference/google-shopping-feed) (voir les limites sur sa page).

## Synchronisation {#syncing}

Une synchronisation est `full`, `incremental` ou `single`, et chaque passage écrit une ligne de journal avec le nombre d’éléments traités et en échec, les heures de début et de fin, un message d’erreur et des détails.

Les associations rapportent le point de vue de Google : `listing_status` reflète ce que Merchant Center dit de l’offre, et `validation_issues` contient ce qu’il lui reproche. Un produit refusé par Google est ainsi visible dans WordPress sans se connecter à Merchant Center.

## Écran d’administration {#admin-screen}

L’onglet **Google Listings & Ads** gère la connexion, affiche le compte marchand et une vue d’ensemble, modifie les réglages du flux et de la synchronisation, prévisualise et télécharge le flux généré, lance une synchronisation immédiate, affiche l’état et les journaux de synchronisation, liste les associations de produits et lance les diagnostics avec une action de réparation.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`. Toutes exigent `manage_woocommerce`, sauf le retour OAuth.

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| POST | `/google-listings-ads/connect` | Démarre le flux OAuth. |
| GET | `/google-listings-ads/oauth/callback` | Reçoit la redirection de Google. Publique, avec limite de débit. |
| POST | `/google-listings-ads/disconnect` | Révoque et oublie les jetons. |
| GET | `/google-listings-ads/connection` | Indique si la boutique est connectée. |
| GET | `/google-listings-ads/merchant` | Le compte Merchant Center connecté. |
| GET | `/google-listings-ads/overview` | Un résumé des fiches et de l’état de synchronisation. |
| GET / POST | `/google-listings-ads/feed/settings` | Lit et écrit les réglages du flux. |
| GET | `/google-listings-ads/feed/preview` | Prévisualise le flux généré. |
| GET | `/google-listings-ads/feed/download` | Le télécharge. |
| GET / POST | `/google-listings-ads/sync/settings` | Lit et écrit les réglages de synchronisation. |
| POST | `/google-listings-ads/sync/now` | Lance une synchronisation immédiatement. |
| GET | `/google-listings-ads/sync/status` | Indique si une synchronisation est en cours. |
| GET | `/google-listings-ads/sync/logs` | Les synchronisations passées. |
| GET | `/google-listings-ads/sync/logs/{id}` | Le détail d’un passage. |
| POST | `/google-listings-ads/sync/logs/clear` | Vide le journal de synchronisation. |
| GET | `/google-listings-ads/mappings` | Les associations entre produits et Google, avec leur état. |
| GET | `/google-listings-ads/diagnostics` | Les problèmes détectés. |
| POST | `/google-listings-ads/diagnostics/repair` | Les répare. |

## Intégration à WooCommerce {#woocommerce-integration}

Aucune. Le module n’enregistre aucun hook WooCommerce : il lit les produits par les API de WooCommerce quand une synchronisation tourne, et reste sinon en dehors de la requête.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_google_feed_settings` | La configuration du flux : pays ciblé, langue, canal, indicateurs d’inclusion, livraison, taxes et correspondances de catégories. |
| `{prefix}aiowc_google_product_mappings` | Une ligne par produit : les identifiants de produit et d’offre Google, l’état de la fiche, l’heure de la dernière synchronisation, une empreinte de synchronisation et les éventuels problèmes de validation. |
| `{prefix}aiowc_google_sync_logs` | Chaque passage : type, état, éléments traités et en échec, horaires, message d’erreur et détails. |

Les jetons OAuth ne sont **pas** dans ces tables : ils se trouvent dans leur propre option chiffrée.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_google_product_sync` | réglable, une heure minimum | Envoie les produits modifiés à Merchant Center. |
| `aiowc_google_sync_cleanup` | tous les jours | Élague les anciens journaux de synchronisation. |

L’intervalle de synchronisation est un réglage et non une constante : un gros catalogue peut donc se synchroniser moins souvent.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_google_feed_settings_created` / `_updated` | Les réglages du flux changent. |
| `aiowc_google_mapping_created` / `_updated` / `_deleted` | Une association de produit change. |
| `aiowc_google_sync_log_created` / `_updated` | Un passage de synchronisation commence ou se termine. |
| `aiowc_track_event` | Le module est activé ou désactivé. |

## Limites des droits {#entitlement-limits}

`google_listings_ads` est une autorisation accordée ou non, sans plafond sur les produits, les associations ou les synchronisations. Les quotas de Google Merchant Center s’appliquent de leur côté.

## Contrôle de santé {#health-check}

La route de diagnostic indique l’état propre au module (connexion, jetons, associations), et l’action de réparation corrige ce qu’elle peut.

## Limites connues {#known-gaps}

- **La connexion exige un compte Google ayant accès à Merchant Center, et un client OAuth.** Aucun n’est livré avec l’extension : le module ne fait donc rien tant que la boutique n’a pas terminé cette configuration côté Google.
- **Un second module, qui recoupe celui-ci, envoie aussi des produits à Google** : [Flux Google Shopping](/modules/reference/google-shopping-feed). Les deux ont des tables, des réglages et des tâches de synchronisation distincts, et rien ne détecte qu’ils sont actifs ensemble. Une boutique doit en choisir un ; celui-ci est le mieux sécurisé des deux.
- Rien n’est accroché dans WooCommerce : un produit modifié dans l’administration n’est donc envoyé qu’à la prochaine synchronisation planifiée. Grâce à l’empreinte de synchronisation, le changement est détecté, mais pas immédiatement.
- L’état des fiches Google n’est à jour qu’à la dernière synchronisation : un refus prononcé par Google entre deux passages n’est visible qu’au suivant.
