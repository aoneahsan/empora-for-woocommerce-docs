---
id: instagram-shop-advanced
title: "Intégration Instagram Shop (avancé)"
description: "Affichez sur la boutique une grille des publications d’un compte Instagram connecté, comptez les vues et les clics, et envoyez les produits vers le catalogue Facebook qui alimente Instagram Shop."
keywords:
  - woocommerce instagram
  - instagram shop
  - facebook catalogue
  - social commerce
format: md
---
## Présentation {#overview}

Le module Instagram importe dans la boutique les publications récentes d’un compte Instagram connecté, les affiche sous forme de grille, enregistre les vues et les clics sur ces publications, envoie les produits WooCommerce vers le catalogue Facebook sur lequel repose Instagram Shop, et identifie un produit sur une publication à un emplacement donné.

Il s’adresse aux boutiques qui vendent déjà sur Instagram et veulent retrouver les mêmes publications et le même catalogue sur leur propre site.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `instagram-shop-advanced` |
| Niveau | Premium |
| Clé de droit | `instagram-shop-advanced` |
| Onglet d’administration | `instagram`, dans **Intégrations** |
| Option d’activation | `aiowc_module_enabled_instagram-shop-advanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

`registerHooks()` et `onEnable()` revérifient tous deux le droit et s’arrêtent aussitôt s’il est absent.

## Connexion {#connection}

Le module s’adresse à l’API Graph de Facebook, version 18.0, pour les deux volets du travail : d’un côté `<ig_user_id>/media` pour lire le flux et `<media_id>/product_tags` pour identifier un produit sur une publication, de l’autre `<catalog_id>/products` pour envoyer les produits dans le catalogue. Les requêtes expirent au bout de dix secondes, et une réponse hors de la plage 2xx est renvoyée comme un échec au lieu de lever une exception.

Les informations de connexion sont fournies par le propriétaire de la boutique et conservées dans les options du site lui-même, dans la ligne de réglages groupée.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_ig_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `access_token` | vide | Jeton Instagram Graph servant à lire les publications et à y identifier des produits. |
| `ig_user_id` | vide | Le compte Instagram dont les publications sont lues. |
| `facebook_access_token` | vide | Jeton utilisé pour l’envoi vers le catalogue. |
| `facebook_catalog_id` | vide | Le catalogue dans lequel les produits sont envoyés. |
| `show_feed_on_site` | `false` | Activé, la grille du flux s’affiche dans le pied de page du site. |
| `feed_count` | `12` | Nombre de publications affichées par défaut ; borné entre 1 et 50. |
| `auto_sync_catalog` | `true` | Indicateur stocké pour la tâche du catalogue. |
| `auto_refresh_feed` | `true` | Indicateur stocké pour la tâche du flux. |

Sans informations de connexion enregistrées, le service d’API se déclare non configuré, et la récupération comme l’envoi échouent en restant fermés. Ce module n’a pas de route REST de réglages : ces valeurs ne peuvent donc pas être modifiées par l’API.

Les deux indicateurs `auto_*` sont stockés mais jamais lus : les deux tâches sont planifiées dès que le module est activé et tournent dans tous les cas.

## Écran d’administration {#admin-screen}

L’onglet **Instagram** n’est qu’une maquette. Il affiche un titre, un bouton « Synchroniser maintenant », un champ en lecture seule qui montre un texte fixe à la place d’un jeton, un bouton « Reconnecter le compte Instagram » et quatre vignettes d’image vides. Aucun de ces éléments n’envoie de requête. Les routes ci-dessous ne sont accessibles qu’en appelant directement l’API, et les réglages de connexion ne peuvent être modifiés que dans la base de données.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`.

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/instagram/feed` | Les publications récentes enregistrées ; accepte `limit`. | – | Lecture ouverte, avec limite de débit |
| POST | `/instagram/posts/{id}/track-click` | Incrémente le compteur de clics d’une publication. Répond 404 pour une publication inconnue. | `id` | Écriture publique |
| POST | `/instagram/sync` | Envoie les produits vers le catalogue Facebook, jusqu’à 500 par exécution. | – | Gestion |
| POST | `/instagram/tag-products` | Identifie un produit sur une publication aux coordonnées `x` et `y`. | `post_id`, `product_id` | Gestion |
| DELETE | `/instagram/tags/{id}` | Retire une identification. | `id` | Gestion |
| GET | `/instagram/analytics` | Vues et clics sur une fenêtre fixe de 30 jours. | – | Gestion |

« Gestion » signifie `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie. Les lectures ouvertes sont limitées à 120 requêtes par minute et par appelant ; les écritures publiques, à 30 par minute, et elles exigent un nonce REST.

La fenêtre des statistiques est fixée à 30 jours dans le contrôleur et n’est pas configurable.

## Affichage sur la boutique {#storefront-output}

| Hook | Ce que fait le module |
| --- | --- |
| `wp_footer` | Affiche la grille du flux, mais seulement quand `show_feed_on_site` est activé. Rien n’est affiché dans `wp-admin`, ni quand aucune publication n’est enregistrée. |

La grille est une grille CSS adaptative dont les styles sont écrits en ligne, construite à partir des publications enregistrées et non d’un appel en direct à l’API.

### Codes courts {#shortcodes}

| Code court | Affiche |
| --- | --- |
| `[aiowc_instagram_feed count="12"]` | Une grille des publications récentes. `count` est borné entre 1 et 50. |
| `[aiowc_instagram_post]` | Une seule publication enregistrée. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_ig_posts` | Les publications importées du compte, avec leurs compteurs de vues et de clics. |
| `{prefix}aiowc_ig_products` | L’état d’envoi de chaque produit WooCommerce vers le catalogue Facebook. |
| `{prefix}aiowc_ig_tags` | Les identifications de produits placées sur une publication, avec leurs coordonnées. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Fréquence | Travail |
| --- | --- | --- |
| `aiowc_instagram_refresh_feed` | Toutes les heures | Récupère les publications récentes dans la table des publications. |
| `aiowc_instagram_sync_catalog` | Tous les jours | Envoie les produits vers le catalogue Facebook. |

Ce sont deux événements WP-Cron, planifiés à l’activation et retirés à la désactivation. Sans informations de connexion enregistrées, les deux tournent et échouent en restant fermés, sans rien écrire.

## Limites des droits {#entitlement-limits}

`instagram-shop-advanced` est une autorisation accordée ou non, sans quota côté licence. Les bornes du module lui sont propres : 500 produits par synchronisation du catalogue, 1 à 50 publications par affichage du flux, et une fenêtre de statistiques de 30 jours. Les limites de débit de l’API de Facebook s’appliquent en plus et ne sont pas gérées ici.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.
