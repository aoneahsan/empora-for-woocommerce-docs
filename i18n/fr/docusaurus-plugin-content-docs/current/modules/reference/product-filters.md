---
id: product-filters
title: "Filtres de produits : le panneau gratuit"
sidebar_label: "Filtres de produits"
description: "Le panneau de filtres du noyau gratuit : prix, catégorie, attribut, étiquette, note et stock, avec un décompte par choix, l’état dans l’URL et les pages filtrées hors de l’index."
keywords:
  - woocommerce product filters
  - ajax filters
  - filter by attribute
  - faceted search
format: md
---
## Présentation {#overview}

Le module Filtres de produits permet aux clients d’affiner la boutique par prix, catégorie, attribut, étiquette, note et stock. C’est l’un des huit modules du noyau gratuit.

Deux choses le distinguent d’un simple widget de filtre. Les **compteurs de résultats** affichés à côté de chaque option sont calculés et mis en cache : le client voit combien de produits chaque choix laisserait avant de cliquer. Et l’état du filtrage vit dans l’**URL**, sous un préfixe de paramètre configurable : une vue filtrée peut donc être partagée, ajoutée aux favoris et retrouvée plus tard.

Il prend aussi une position délibérée vis-à-vis des moteurs de recherche : les pages filtrées ne sont **pas indexées par défaut**, ce qui est le bon réglage par défaut pour éviter que des milliers d’URL quasi identiques ne concurrencent la page de catégorie canonique.

C’est le moteur de filtrage du noyau gratuit, disponible avec toutes les formules.

Le module premium [Filtres de produits avancés](/modules/reference/filters-advanced) est un autre outil : des jeux de filtres nommés à placer où vous voulez, avec les statistiques de ce que les clients filtrent.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `product_filters` |
| Niveau | **Free**, inclus dans le noyau gratuit |
| Clé de droit | `product_filters` |
| Onglet d’administration | `product-filters` |
| Option d’activation | `aiowc_module_enabled_product_filters` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous et planifie la tâche de préchauffage du cache.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; comme le module fait partie du niveau gratuit, le contrôle du droit l’accorde avec toutes les formules.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_pf_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_on_shop` | `true` | Indique si les filtres apparaissent sur la page principale de la boutique. |
| `enable_on_archives` | `true` | Indique s’ils apparaissent sur les archives de catégories et d’étiquettes. |
| `enable_ajax` | `true` | Indique si le filtrage met à jour la grille sans recharger la page. |
| `seo_index_filtered` | `false` | Indique si les pages filtrées peuvent être indexées. **Désactivé par défaut.** |
| `cache_ttl` | `3600` | Durée de mise en cache des compteurs calculés, en secondes. |
| `url_param_prefix` | `pf_` | Le préfixe de chaque paramètre de filtre dans l’URL. |
| `debounce_delay` | `300` | Millisecondes d’attente avant d’appliquer un changement, pour que le glissement d’un curseur ne déclenche pas une requête par pixel. |
| `show_result_count` | `true` | Indique si le compteur s’affiche à côté de chaque option. |
| `show_active_filters` | `true` | Indique si les filtres appliqués sont listés au-dessus des résultats. |
| `scroll_to_results` | `true` | Indique si la page défile jusqu’à la grille après le filtrage. |

## Préréglages de filtres {#filter-presets}

Un préréglage est une configuration de filtres enregistrée :

| Champ | Signification |
| --- | --- |
| `name`, `slug`, `description` | Comment le préréglage s’appelle. |
| `context_type`, `context_value` | L’endroit où il s’applique : `global` par défaut, ou un contexte nommé. |
| `filters_config` | Les filtres qu’il propose, en JSON. |
| `display_config` | Leur présentation, en JSON. |
| `status` | `draft` par défaut. **Un nouveau préréglage n’est actif qu’une fois publié.** |
| `priority` | Le préréglage qui l’emporte quand plusieurs s’appliquent. |

## Mise en cache et invalidation {#caching-and-invalidation}

Les compteurs coûtent cher à calculer : ils sont donc mis en cache avec une empreinte de contexte et une date d’expiration, et préchauffés par une tâche en arrière-plan.

Le cache est aussi **invalidé par des événements**, pas seulement par le temps : le module se greffe sur `woocommerce_new_product`, `woocommerce_update_product` et `woocommerce_delete_product`, ainsi que sur `created_term`, `edited_term` et `delete_term`. Ajouter un produit ou renommer une catégorie supprime donc le cache concerné, au lieu de laisser un compteur périmé jusqu’à son expiration.

## Gestion du SEO {#seo-handling}

Avec `seo_index_filtered` désactivé (la valeur par défaut), le module marque les pages filtrées pour qu’elles ne soient pas indexées, et fait pointer l’URL canonique vers la page non filtrée. Il s’intègre à Yoast quand l’extension est présente, via `wpseo_canonical`, `wpseo_opengraph_url` et `wpseo_robots`, pour que les deux ne se contredisent pas sur la nature d’une URL filtrée.

## Écran d’administration {#admin-screen}

L’onglet **Filtres de produits** gère les préréglages (création, modification, duplication, suppression), affiche une vue d’ensemble, liste les attributs de produit sur lesquels filtrer, présente les statistiques du cache et le vide, et modifie les dix réglages.

Il dispose aussi d’un point de terminaison d’**explication de requête**, qui renvoie la requête produite par une combinaison de filtres. C’est un vrai outil de diagnostic : il explique pourquoi un filtre a renvoyé ce qu’il a renvoyé, au lieu de laisser deviner.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/product-filters/filter` | Les produits qui correspondent à une combinaison de filtres. | Publique, avec limite de débit | – |
| GET | `/product-filters/counts` | Les compteurs par option pour un préréglage. | Publique, avec limite de débit | `preset_id` |
| GET | `/product-filters/price-range` | Les bornes de prix du contexte actuel. | Publique, avec limite de débit | – |
| GET / POST | `/product-filters/presets` | Liste et crée des préréglages. | `manage_woocommerce` | `name` à la création |
| GET / PATCH / PUT / POST / DELETE | `/product-filters/presets/{id}` | Gère un préréglage. | `manage_woocommerce` | `id` |
| POST | `/product-filters/presets/{id}/duplicate` | Copie un préréglage. | `manage_woocommerce` | `id` |
| GET | `/product-filters/attributes` | Les attributs sur lesquels filtrer. | `manage_woocommerce` | – |
| GET | `/product-filters/overview` | Résumé de la configuration. | `manage_woocommerce` | – |
| GET | `/product-filters/cache/stats` | Taille du cache et statistiques de succès. | `manage_woocommerce` | – |
| POST | `/product-filters/cache/clear` | Vide le cache. | `manage_woocommerce` | – |
| GET | `/product-filters/debug/explain` | La requête produite par une combinaison de filtres. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/product-filters/settings` | Lit et enregistre les réglages. | `manage_woocommerce` | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `pre_get_posts` | Applique les filtres à la requête des produits. |
| `posts_request` | Sert au diagnostic d’explication pour capturer la requête telle qu’elle est construite. |
| `woocommerce_before_shop_loop` / `_after_shop_loop` | Affiche le panneau de filtres et la liste des filtres actifs. |
| `woocommerce_new_product`, `_update_product`, `_delete_product` | Invalide les caches concernés. |
| `created_term`, `edited_term`, `delete_term` | Invalide les caches quand les taxonomies changent. |
| `wp_head`, `wpseo_canonical`, `wpseo_opengraph_url`, `wpseo_robots` | Tient les pages filtrées hors de l’index. |
| `wp_enqueue_scripts` | Charge les scripts et les styles des filtres. |

**Codes courts** : `[aiowc_product_filters]` affiche le panneau de filtres, `[aiowc_filtered_products]` la grille des résultats et `[aiowc_active_filters]` la liste de ce qui est appliqué. Les trois parties peuvent ainsi être placées indépendamment dans une mise en page personnalisée.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_filter_presets` | Les préréglages : nom, slug, description, contexte, configuration des filtres et de l’affichage en JSON, état, priorité, créateur. |
| `{prefix}aiowc_filter_cache` | Les compteurs et résultats mis en cache : une clé et un type de cache, la valeur, une empreinte de contexte et une date d’expiration. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Travail |
| --- | --- |
| `aiowc_product_filters_cache_warmup` | Précalcule les compteurs pour que le premier client n’en fasse pas les frais. |

La tâche tourne sur Action Scheduler.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |
| `aiowc_capture_error` | Une erreur est interceptée pendant le filtrage. |

Le module n’expose aucun filtre pour ajouter son propre type de filtre.

## Limites des droits {#entitlement-limits}

`product_filters` est accordé avec toutes les formules, y compris la formule gratuite, sans plafond sur les préréglages ou les lignes en cache.

## Limites connues {#known-gaps}

- **Un nouveau préréglage est créé à l’état de brouillon** et n’est actif qu’une fois publié, ce qui passe facilement inaperçu quand un préréglage tout juste créé n’apparaît pas sur la boutique.
- **Trois modules se greffent sur `pre_get_posts` pour modifier la requête des produits** : celui-ci, [Filtres de produits avancés](/modules/reference/filters-advanced) et [Recherche de produits intelligente](/modules/reference/smart-search). En utiliser plusieurs, c’est laisser plusieurs modules réécrire la même requête, avec un résultat qui dépend de l’ordre des hooks. Une boutique devrait choisir un seul module de filtrage et un seul module de recherche.
- Il n’existe pas de filtre pour ajouter un type de filtre : tout ce qui va au-delà du prix, de la catégorie, de l’attribut, de l’étiquette, de la note et du stock exige de modifier le module.
- Le diagnostic d’explication n’est accessible que par REST ; aucun écran ne le présente.
