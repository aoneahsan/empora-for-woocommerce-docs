---
id: filters-advanced
title: "Filtres de produits avancés"
description: "Des jeux de filtres nommés, placés en widget, en code court ou récupérés par leur slug, avec des statistiques qui enregistrent les filtres utilisés par les clients et ce qu’ils renvoient."
keywords:
  - woocommerce advanced filters
  - filter widget
  - filter analytics
  - filter sets
format: md
---
## Présentation {#overview}

Le module Filtres de produits avancés est le module de filtrage premium. Un **jeu de filtres** est une configuration de filtres nommée et plaçable, avec son propre slug : on peut le déposer dans une barre latérale sous forme de widget, le placer avec un code court, ou le récupérer par son slug sur une route publique pour une boutique sur mesure.

Ce qui le distingue, ce sont ses **statistiques** : chaque filtre qu’un client applique est enregistré avec le nombre de résultats qu’il a produit, et chaque recherche est enregistrée à côté. Cela répond à des questions qu’un panneau de filtres ne peut pas trancher seul : quels filtres les gens utilisent vraiment, et quelles combinaisons ne renvoient rien.

Les données enregistrées sont élaguées selon un réglage de conservation, au lieu d’être gardées indéfiniment.

Il s’adresse aux boutiques qui veulent apprendre de la façon dont leur catalogue est parcouru.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `filters-advanced` |
| Niveau | Premium |
| Clé de droit | `filters-advanced` |
| Onglet d’administration | `filters-advanced` |
| Option d’activation | `aiowc_module_enabled_filters-advanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches.

`registerHooks()` s’arrête tôt dans deux cas : quand la licence n’accorde pas `filters-advanced`, et quand `enable_filters` est désactivé. Désactiver ce réglage retire donc entièrement de la requête les routes REST et tous les hooks.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_flt_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_filters` | `true` | Interrupteur général. Désactivé : aucun hook, aucune route et aucune interface de filtres. |
| `mobile_as_dropdown` | `true` | Indique si le panneau se replie en liste déroulante sur les petits écrans. |
| `enable_ajax` | `true` | Indique si le filtrage met à jour la grille sans recharger la page. |
| `analytics_retention` | `90` | Nombre de jours de conservation des enregistrements de filtres et de recherches. |
| `count_cache_ttl` | `3600` | Durée de mise en cache des compteurs des options, en secondes. |

## Jeux de filtres {#filter-sets}

| Champ | Signification |
| --- | --- |
| `name` | Le nom du jeu. |
| `slug` | Son identifiant stable, et ce qui permet à la boutique de le récupérer. |
| `config` | Les filtres qu’il propose et leur présentation. |
| `placement` | L’endroit où il doit apparaître. `sidebar` par défaut. |
| `is_active` | Indique si le jeu est proposé. |

Un jeu se lit **publiquement par son slug** : c’est ce qui permet à une boutique à thème ou headless d’afficher son propre panneau à partir de la configuration qu’utilise le widget.

## Statistiques {#analytics}

Deux choses sont enregistrées, chacune avec la session et, si le client est connecté, l’utilisateur :

- **L’utilisation des filtres** : le jeu, le type et la valeur du filtre appliqué, et le nombre de résultats obtenus.
- **Les recherches** : la requête saisie et le nombre de résultats renvoyés.

Le nombre de résultats est la partie utile. Un filtre souvent utilisé qui ne renvoie rien révèle un problème de catalogue, et ce sont ces données qui le montrent.

Les deux sont élagués par la tâche de nettoyage pour ne garder que `analytics_retention` jours.

## Écran d’administration {#admin-screen}

L’onglet **Filtres avancés** gère les jeux de filtres et présente les statistiques : quels filtres sont utilisés et ce qu’ils renvoient.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/filters/sets` | Les jeux de filtres actifs. | Publique, avec limite de débit | – |
| GET | `/filters/sets/{slug}` | Un jeu, par son slug, pour que la boutique l’affiche. | Publique, avec limite de débit | `slug` |
| GET | `/filters/sets/all` | Tous les jeux, y compris les inactifs. | `manage_woocommerce` | – |
| POST | `/filters/sets` | Crée un jeu. | `manage_woocommerce` | `name` |
| PATCH | `/filters/sets/{id}` | Met à jour un jeu. | `manage_woocommerce` | – |
| DELETE | `/filters/sets/{id}` | Supprime un jeu. | `manage_woocommerce` | `id` |
| GET | `/filters/analytics` | Les filtres et les recherches utilisés par les clients. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/filters/settings` | Lit et enregistre les réglages du module. | `manage_woocommerce` | – |
| GET | `/products/filter` | Les produits qui correspondent à une combinaison de filtres. | Publique, avec limite de débit | – |

Notez que `/filters/sets` et `/filters/sets/all` sont deux routes distinctes, avec deux permissions distinctes : la route publique ne renvoie que les jeux actifs, celle de l’administrateur renvoie tout.

`GET /products/filter` se trouve au premier niveau de l’espace de noms et non sous `/filters/` : il n’entre donc pas en collision avec `/product-filters/filter` du module [Filtres de produits](/modules/reference/product-filters).

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `pre_get_posts` | Applique les filtres à la requête de produits. |
| `widgets_init` | Enregistre le widget de filtres. |
| `wp_enqueue_scripts` | Charge les ressources des filtres. |

Le **code court** `[aiowc_filters]` affiche un jeu de filtres sur n’importe quelle page.

C’est une surface de hooks bien plus étroite que celle du module gratuit [Filtres de produits](/modules/reference/product-filters), qui affiche aussi ses filtres dans la liste de la boutique, invalide ses caches quand un produit ou un terme change, et gère le SEO des pages filtrées. Ce module ne fait rien de tout cela.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_filter_sets` | Les jeux : nom, slug, configuration, emplacement, indicateur d’activité. |
| `{prefix}aiowc_filter_usage` | Une ligne par filtre appliqué : le jeu, le type et la valeur du filtre, le nombre de résultats, la session et l’utilisateur. |
| `{prefix}aiowc_search_queries` | Une ligne par recherche : la requête, le nombre de résultats, la session et l’utilisateur. |

`aiowc_search_queries` est la table de ce module. Le module distinct [Recherche de produits intelligente](/modules/reference/smart-search) tient son propre journal de recherches dans `aiowc_smart_search_queries` : les deux ne partagent pas de lignes, mais ils enregistrent des choses qui se recoupent.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_filters_update_counts` | toutes les heures | Actualise les compteurs d’options en cache. |
| `aiowc_filters_cleanup` | tous les jours | Élague les lignes d’utilisation et de recherche au-delà de `analytics_retention`. |

Les deux tournent sur WP-Cron ; leur première exécution est planifiée une heure après l’activation du module.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

Le module ne déclenche aucun événement de filtre ou de statistiques : une intégration ne peut donc pas observer en direct l’application d’un filtre, seulement lire l’historique enregistré.

## Limites des droits {#entitlement-limits}

`filters-advanced` est une autorisation accordée ou non, sans plafond sur le nombre de jeux ou de lignes enregistrées. La période de conservation est un réglage de la boutique.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Les compteurs sont mis en cache pour une durée fixe, sans invalidation sur événement.** Contrairement au module gratuit [Filtres de produits](/modules/reference/product-filters), celui-ci ne vide pas son cache quand un produit ou une catégorie change : un compteur peut donc rester faux pendant au plus `count_cache_ttl` après une modification du catalogue.
- **Ce module ne s’occupe pas du SEO des pages filtrées.** Le module gratuit les marque comme non indexables par défaut ; celui-ci ne le fait pas : une boutique qui n’utilise que ce module peut donc exposer un grand nombre d’URL filtrées aux robots d’exploration.
- **Trois modules s’accrochent à `pre_get_posts` pour modifier la requête de produits** : celui-ci, [Filtres de produits](/modules/reference/product-filters) et [Recherche de produits intelligente](/modules/reference/smart-search). En utiliser plusieurs, c’est laisser plusieurs modules réécrire la même requête. Une boutique doit en choisir un.
- L’utilisation des filtres est enregistrée avec un identifiant de session et, si le client est connecté, un identifiant d’utilisateur. Ce sont des données de comportement sur des clients identifiables, conservées 90 jours par défaut, qui doivent figurer dans la politique de confidentialité de la boutique.
- Les statistiques ne peuvent pas être exportées : les données ne sont visibles que dans l’écran d’administration.
