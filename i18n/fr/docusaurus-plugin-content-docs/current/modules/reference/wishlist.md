---
id: wishlist
title: "Liste de souhaits : listes et alertes de prix"
sidebar_label: "Liste de souhaits"
description: "Les clients, même sans compte, gardent des produits WooCommerce dans plusieurs listes, en partagent une par un lien et reçoivent un e-mail quand le prix d’un article baisse."
keywords:
  - woocommerce wishlist
  - saved products
  - price drop alert
  - share wishlist
format: md
---
## Présentation {#overview}

Le module Liste de souhaits permet aux acheteurs de mettre des produits de côté, de tenir plusieurs listes, de partager une liste par lien et de recevoir un e-mail quand un produit enregistré baisse de prix. Les visiteurs non connectés ont aussi une liste de souhaits, rattachée à leur session WooCommerce et fusionnée dans leur compte quand ils se connectent.

Il s’adresse aux boutiques où l’on flâne longtemps avant d’acheter, et où une liste d’articles enregistrés mérite un e-mail quand le prix bouge.

C’est un module du niveau gratuit : il est accordé par les droits par défaut et fonctionne donc sans licence.

Pour les acheteurs qui hésitent entre quelques produits proches, le module gratuit [Comparateur de produits](/modules/reference/compare) les place côte à côte.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `wishlist` |
| Niveau | Free |
| Clé de droit | `wishlist` |
| Onglet d’administration | `wishlist`, dans **Fidélité et clients** |
| Option d’activation | `aiowc_module_enabled_wishlist` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches via Action Scheduler, dans le groupe `aiowc-wishlist`. Le désactiver annule leur planification. Les gestionnaires côté boutique ne sont pas construits dans `wp-admin`.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_wl_settings` ; les anciennes options par clé `aiowc_wl_<key>` sont migrées à la première lecture. La couche REST expose chaque clé sous un nom en camelCase, reconverti à l’écriture.

| Nom dans l’API | Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- | --- |
| `enableForGuests` | `enable_for_guests` | `true` | Autorise les listes de souhaits pour les acheteurs non connectés. |
| `defaultPrivacy` | `default_privacy` | `private` | `private`, `shared` (par lien) ou `public`. |
| `buttonPosition` | `button_position` | `after_add_to_cart` | L’endroit où le bouton d’enregistrement s’affiche sur la page produit. |
| `showCount` | `show_count` | `true` | Lu par l’API des réglages, mais par aucun gestionnaire côté boutique (voir [Limites connues](#known-gaps)). |
| `priceDropThreshold` | `price_drop_threshold` | `10` | La baisse, en pourcentage, qui compte comme une baisse de prix. |
| `priceDropEmail` | `price_drop_email` | `true` | Envoie l’e-mail de baisse de prix. Désactivé, la tâche s’arrête sans rien vérifier. |
| `maxWishlistsPerUser` | `max_wishlists_per_user` | `5` | Le nombre maximal de listes par acheteur. |
| `cleanupDays` | `cleanup_days` | `90` | L’ancienneté à partir de laquelle la tâche de nettoyage supprime une liste abandonnée par un visiteur non connecté. |

> Le préfixe de réglages `aiowc_wl_` est partagé avec le module [Liste d’attente de produits](/modules/reference/waitlist) : les deux écrivent donc dans la même ligne `aiowc_wl_settings`. Voir [Limites connues](#known-gaps).

## Identité : clients connectés et visiteurs {#identity-signed-in-and-guest}

Une ligne de liste de souhaits porte soit un `user_id`, soit un `session_id`, jamais les deux. Pour un visiteur non connecté, l’identifiant de session est l’identifiant client de WooCommerce : la liste survit ainsi aux chargements de page sans compte. Sur `wp_login`, le module fusionne les listes de visiteur de cette session dans celles de l’utilisateur connecté.

`wishlist_session_permission` protège presque toutes les routes : il limite le débit à 120 requêtes par minute, exige un nonce REST et refuse d’emblée un visiteur non connecté avec `aiowc_wishlist_login_required` quand `enableForGuests` est désactivé.

## Confidentialité et partage {#privacy-and-sharing}

Chaque liste a l’une des trois valeurs de confidentialité. `GET /wishlists/{id}/share` renvoie une URL de partage construite à partir du slug de la liste, et `GET /wishlists/shared/{slug}` est la seule lecture publique : elle ne demande aucun identifiant et reste soumise à une limite de débit.

## Baisses de prix {#price-drops}

`PriceDropService::checkAndNotify()` compare le `price_at_add` de chaque article enregistré au prix actuel, rassemble tout ce qui a baissé d’au moins `priceDropThreshold` pour cent, le regroupe par acheteur et envoie un e-mail par acheteur. Après un envoi réussi, il réécrit `price_at_add` pour que la même baisse ne soit pas signalée deux fois.

Toute la tâche s’arrête aussitôt quand `priceDropEmail` est désactivé.

## Écran d’administration {#admin-screen}

L’onglet **Liste de souhaits et favoris** tient en un seul écran :

- Quatre tuiles : listes de souhaits, articles enregistrés, acheteurs connectés, listes des visiteurs non connectés.
- **Produits les plus enregistrés**, un tableau de ce qui figure sur le plus grand nombre de listes.
- **Comportement sur la boutique**, un formulaire qui couvre les réglages ci-dessus : listes des visiteurs non connectés, compteur d’enregistrements, e-mails de baisse de prix, confidentialité par défaut, position du bouton, seuil, nombre maximal de listes et jours avant nettoyage.

Il appelle `GET /wishlists/overview`, `GET /wishlists/settings` et `PUT /wishlists/settings`.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`. Sauf mention contraire, la permission est le contrôle de session décrit plus haut.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/wishlists` | Les listes de l’appelant. | Contrôle de session | – |
| POST | `/wishlists` | Crée une liste, avec `privacy`. | Contrôle de session | `title` |
| GET | `/wishlists/{id}` | Lit une liste avec ses articles. | Contrôle de session | `id` |
| PUT / PATCH / POST | `/wishlists/{id}` | Renomme une liste ou change sa confidentialité. | Contrôle de session | `id` |
| DELETE | `/wishlists/{id}` | Supprime une liste. | Contrôle de session | `id` |
| POST | `/wishlists/{id}/items` | Ajoute un produit, avec `variation_id` et `quantity`. | Contrôle de session | `id`, `product_id` |
| DELETE | `/wishlists/items/{item_id}` | Retire un article. | Contrôle de session | `item_id` |
| POST | `/wishlists/{id}/move-to-cart` | Déplace tous les articles de la liste dans le panier. | Contrôle de session | `id` |
| GET | `/wishlists/{id}/share` | L’URL de partage d’une liste. | Contrôle de session | `id` |
| POST | `/wishlists/quick-add` | Ajoute un produit à la liste par défaut de l’appelant, en la créant si nécessaire. | Contrôle de session | `product_id` |
| GET | `/wishlists/shared/{slug}` | Lit une liste partagée par son slug. Sans identifiants. | Lecture ouverte, 120 par minute | `slug` |
| GET | `/wishlists/overview` | Les totaux et les produits les plus enregistrés, pour l’écran d’administration. | `manage_woocommerce` | – |
| GET | `/wishlists/settings` | Lit les réglages ci-dessus, en camelCase. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wishlists/settings` | Met à jour les réglages ci-dessus. | `manage_woocommerce` | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_before_add_to_cart_button` / `woocommerce_after_add_to_cart_button` / `woocommerce_after_single_product_summary` | Affiche le bouton d’enregistrement à la position indiquée par `buttonPosition`. |
| `woocommerce_after_shop_loop_item` (15) | Affiche le bouton d’enregistrement dans la boucle des produits de la boutique. |
| `woocommerce_cart_item_remove_link` | Ajoute un lien « Déplacer vers la liste de souhaits » à côté de chaque ligne du panier. |
| `wp_loaded` | Traite ce déplacement. |
| `wp_login` | Fusionne dans le compte les listes de souhaits de la session du visiteur. |
| `woocommerce_account_menu_items` | Ajoute **Listes de souhaits** à Mon compte. |
| `woocommerce_account_wishlists_endpoint` | Affiche la page des listes de souhaits. |
| `init` | Enregistre le point de terminaison de compte `wishlists`. |
| `the_title` | Définit le titre de la page sur ce point de terminaison. |
| `wp_enqueue_scripts` | Charge les ressources côté boutique. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_wishlists` | Une ligne par liste : identifiant utilisateur **ou** identifiant de session, titre, slug, indicateur de liste par défaut, confidentialité. |
| `{prefix}aiowc_wishlist_items` | Les articles enregistrés : produit, variation, quantité, date d’ajout, note, priorité et prix au moment de l’enregistrement. Unique par liste, produit et variation. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Groupe | Travail |
| --- | --- | --- | --- |
| `aiowc_wishlist_price_drop_check` | 12 heures | `aiowc-wishlist` | Repère les articles qui ont dépassé le seuil de baisse et écrit à leurs propriétaires. |
| `aiowc_wishlist_cleanup` | tous les jours | `aiowc-wishlist` | Supprime les listes abandonnées depuis plus de `cleanupDays`. |

## Limites des droits {#entitlement-limits}

`wishlist` est accordé avec le niveau gratuit : le droit n’impose donc rien. Les limites propres à la boutique sont `maxWishlistsPerUser`, le délai `cleanupDays` et la limite de 120 requêtes par minute sur les routes protégées par le contrôle de session.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif. Sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- **Le préfixe des réglages entre en collision avec celui de Liste d’attente.** Les deux modules déclarent `SETTINGS_PREFIX = 'aiowc_wl_'` et enregistrent tous deux dans `aiowc_wl_settings`. Liste de souhaits lit ses réglages via `ModuleSettings`, qui superpose ses propres valeurs par défaut à ce que contient la ligne : le module continue donc de fonctionner. Mais les clés des deux modules partagent une seule ligne, et Liste d’attente, qui n’initialise ses valeurs que si la ligne est vide, n’écrit jamais les siennes.
- **La confidentialité d’une liste par défaut est lue dans une ancienne option.** `WishlistRepository::createDefault()` appelle `get_option('aiowc_wl_default_privacy', 'private')` au lieu du réglage groupé. Dès que la ligne groupée existe, la migration supprime cette ancienne clé : une liste par défaut nouvellement créée est donc toujours `private`, quelle que soit la valeur de `defaultPrivacy` (`includes/Modules/Wishlist/Repository/WishlistRepository.php:143`).
- **`showCount` n’a aucun effet sur la boutique.** Il est stocké, renvoyé par l’API des réglages et proposé dans le formulaire d’administration, mais aucun gestionnaire côté boutique ne le lit.
- Il n’existe pas d’écran d’administration pour parcourir ou modifier une liste de souhaits en particulier ; la vue d’ensemble ne donne que les totaux et les produits les plus enregistrés.
