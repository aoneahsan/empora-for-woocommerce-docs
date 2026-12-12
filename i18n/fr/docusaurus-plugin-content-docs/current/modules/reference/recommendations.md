---
id: recommendations
title: "Recommandations de produits"
description: "Suggérez des produits à partir de ce que font réellement les acheteurs dans la boutique : des interactions enregistrées et des scores recalculés selon un calendrier, et non des listes choisies à la main."
keywords:
  - woocommerce recommendations
  - related products
  - behavioural scoring
  - cross-sell
format: md
---
## Objectif {#goal}

Suggérer les produits qu’un acheteur a de bonnes chances de vouloir, à partir de ce que font réellement les acheteurs dans la boutique plutôt que de listes de ventes additionnelles choisies à la main. Les interactions sont enregistrées, les scores sont recalculés selon un calendrier, et trois stratégies sont combinées en un seul classement.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `recommendations` |
| Onglet d’administration | `recommendations` |
| Clé du module | `recommendations` |
| Préfixe des réglages | `aiowc_rec_` |

`registerHooks()` se protège deux fois : il s’arrête tôt si la licence n’autorise pas le module, puis de nouveau si `enable_recommendations` est désactivé. Le contrôle d’activation et de droit du registre lui-même s’applique avant les deux.

## Fonctionnement du classement {#how-the-ranking-works}

Trois services produisent des scores, que `Service/RecommendationEngine.php` combine selon leur poids et filtre par un score minimal :

| Stratégie | Service | Base |
| --- | --- | --- |
| Collaborative | `CollaborativeFilteringService` | Les produits avec lesquels ont interagi les acheteurs qui ont interagi avec celui-ci |
| Fondée sur le contenu | `ContentBasedService` | Le recoupement des attributs et des taxonomies des produits |
| Tendances | `TrendingAnalysisService` | Le volume d’interactions sur les dernières 24 heures |

Chaque stratégie doit fournir trois fois le nombre de candidats demandé ; les résultats sont combinés selon leur poids, tout ce qui passe sous `min_score_threshold` est écarté, et le résultat combiné est mis en cache pendant `cache_duration` secondes.

## Réglages {#settings}

Lus par `ModuleSettings` avec le préfixe `aiowc_rec_` ; les valeurs par défaut sont `RecommendationsModule::DEFAULTS`. Ils sont lus et enregistrés par `/recommendations/settings` (réservé aux administrateurs).

| Réglage | Valeur par défaut | Signification | Pris en compte |
| --- | --- | --- | --- |
| `enable_recommendations` | `true` | Interrupteur général ; désactivé, aucun hook ne s’enregistre | Oui |
| `collaborative_weight` | `40` | Poids du score collaboratif | Oui |
| `content_based_weight` | `30` | Poids du score fondé sur le contenu | Oui |
| `trending_weight` | `30` | Poids du score de tendance | Oui |
| `min_score_threshold` | `0.3` | Score combiné en dessous duquel un candidat est écarté | Oui |
| `cache_duration` | `3600` | Secondes de mise en cache d’un résultat combiné | Oui |
| `interaction_days` | `90` | Âge à partir duquel les lignes d’interaction sont élaguées | Oui : transmis à la tâche de nettoyage |
| `show_on_product_page` | `true` | Indique si les rangées de la page produit s’affichent | Oui : décide si le hook est ajouté ou non |
| `show_on_cart` | `true` | Indique si les ventes croisées du panier s’affichent | Oui : décide si le hook est ajouté ou non |
| `max_recommendations` | `8` | Longueur de la liste pour les codes courts | Oui, quand un code court n’indique pas de `limit` ; la rangée de la page produit utilise toujours `8` |

## Écran d’administration {#admin-screen}

Onglet d’administration `recommendations`. Il lit les points de terminaison des tendances et des recommandations par produit, et propose l’action d’actualisation manuelle.

## Schéma de base de données {#database-schema}

Créées par `Schema/RecommendationsSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_recommendation_views` | Les consultations de produits qui alimentent les stratégies |
| `{prefix}aiowc_recommendation_interactions` | Les interactions d’autres types, achats compris |
| `{prefix}aiowc_recommendation_scores` | Les scores écrits par la tâche de recalcul |
| `{prefix}aiowc_recommendation_cache` | Les résultats combinés mis en cache, par algorithme |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée.

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/recommendations/{product_id}` | Les recommandations pour un produit, dans la limite de `limit` | `product_id` | Lecture publique avec limite de débit |
| GET | `/recommendations/personalized` | Les recommandations pour l’appelant, dans la limite de `limit` | — | Lecture publique avec limite de débit |
| GET | `/recommendations/trending` | Les produits tendance, dans la limite de `limit` | — | Lecture publique avec limite de débit |
| POST | `/recommendations/track` | Enregistre une interaction du `type` indiqué | `product_id`, `type` | Contrôle d’écriture publique |
| POST | `/recommendations/refresh` | Recalcule les scores tout de suite | — | Gestion |
| GET / POST / PUT / PATCH | `/recommendations/settings` | Lit et enregistre les réglages ci-dessus | — | Gestion |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 15 | Affiche deux rangées, « Frequently bought together » et « You may also like », et enregistre une consultation. Ajouté seulement quand `show_on_product_page` est activé |
| `woocommerce_cart_collaterals` | 20 | Affiche les ventes croisées du panier. Ajouté seulement quand `show_on_cart` est activé |
| `woocommerce_order_status_completed` | 10 | Enregistre une interaction `purchase` pour les produits de la commande |

### Codes courts {#shortcodes}

| Code court | Rôle |
| --- | --- |
| `[aiowc_recommendations]` | Affiche une rangée de recommandations |
| `[aiowc_trending]` | Affiche la rangée des tendances |

### Bloc {#block}

`empora/recommendations` (**Recommandations de produits**, dans la catégorie de blocs WooCommerce) est rendu côté serveur par les moteurs de rendu des codes courts. Attributs :

| Attribut | Valeur par défaut | Signification |
| --- | --- | --- |
| `source` | `trending` | `trending` affiche la rangée des tendances ; `product` affiche les recommandations liées à un produit. |
| `productId` | `0` | Le produit pour `source: product`. `0` utilise le produit consulté sur une fiche produit. |
| `count` | `4` | Le nombre de produits, borné entre 1 et 12. |

Les deux codes courts sont conservés.

## Tâches en arrière-plan {#background-jobs}

Les trois tournent sur le planificateur cron de WordPress.

| Hook | Fréquence | Rôle |
| --- | --- | --- |
| `aiowc_recommendations_calculate` | Toutes les 6 heures, via l’intervalle personnalisé `aiowc_every_6_hours` que la tâche enregistre | Recalcule les scores sur les 90 derniers jours d’historique |
| `aiowc_trending_update` | Toutes les heures | Recalcule la liste des tendances sur une fenêtre de 24 heures, normalise les scores et les met en cache pendant une heure |
| `aiowc_recommendations_cleanup` | Tous les jours | Élague les lignes d’interaction plus anciennes que `interaction_days` |

La fenêtre d’historique de 90 jours utilisée par la tâche de recalcul est une constante de la tâche, distincte du réglage `interaction_days` qu’utilise la tâche de nettoyage.

## Limites des droits {#entitlement-limits}

Le droit `recommendations` conditionne le module, et `registerHooks()` le revérifie avant de faire quoi que ce soit. Aucun quota n’est implémenté sur les interactions suivies ni sur les recommandations générées.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
