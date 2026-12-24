---
id: smart-search
title: "Recherche de produits intelligente"
description: "Une saisie semi-automatique greffée sur le champ de recherche du thème lui-même, avec correspondance approximative, suggestions écrites à la main ou issues des tendances, et un cache de résultats qui compte ses utilisations."
keywords:
  - woocommerce search autocomplete
  - smart search
  - trending searches
  - search suggestions
format: md
---
## Présentation {#overview}

Le module Recherche de produits intelligente se greffe sur le champ de recherche existant de la boutique et ajoute une saisie semi-automatique en dessous. Les suggestions proviennent d’une table qui mêle deux sources : des entrées ajoutées à la main par un administrateur, et des entrées que le module a tirées de ce que les clients ont réellement cherché.

Sa particularité, ce sont les **tendances** : une tâche en arrière-plan met en avant les requêtes cherchées en ce moment, si bien que les suggestions vues par un client reflètent la demande actuelle plutôt qu’une liste figée.

Il met aussi en cache les résultats par requête, avec un compteur d’utilisations : une recherche populaire reçoit sa réponse depuis le cache, et le cache montre lui-même quelles requêtes portent la charge.

Il s’adresse aux boutiques qui veulent un meilleur champ de recherche sans remplacer leur formulaire de recherche.

[Recherche instantanée AJAX](/modules/reference/search) est celle qui remplace le champ de recherche et répond depuis son propre index plein texte, avec pondération et synonymes.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `smart-search` |
| Niveau | Premium |
| Clé de droit | `smart-search` |
| Onglet d’administration | `smart-search` |
| Option d’activation | `aiowc_module_enabled_smart-search` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches.

`registerHooks()` s’arrête aussitôt si la licence n’accorde pas `smart-search`.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_ss_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_smart_search` | `true` | Indique si la recherche du module est utilisée. |
| `enable_autocomplete` | `true` | Indique si des suggestions apparaissent pendant la saisie du client. |
| `enable_fuzzy` | `true` | Indique si une faute de frappe donne quand même une correspondance. |
| `search_sku` | `true` | Indique si la recherche porte sur les SKU. |
| `search_tags` | `true` | Indique si la recherche porte sur les étiquettes. |
| `max_suggestions` | `8` | Le nombre de suggestions proposées. |
| `autocomplete_delay` | `200` | Les millisecondes d’attente après une frappe. |
| `analytics_retention` | `90` | Le nombre de jours de requêtes enregistrées qui sont conservés. |
| `input_selector` | `input[name="s"]` | **Le sélecteur CSS du champ de recherche sur lequel le module se greffe.** |

C’est `input_selector` qui décide si ce module fonctionne ou non avec un thème donné. Par défaut, il vise le champ de recherche standard de WordPress ; un thème qui utilise un autre nom ou un composant personnalisé exige d’adapter le sélecteur.

## Suggestions {#suggestions}

| Champ | Signification |
| --- | --- |
| `suggestion` | Le texte proposé au client. |
| `weight` | Le degré de préférence qui lui est accordé. |
| `source` | Son origine. `manual` par défaut ; la tâche des tendances en écrit d’autres. |
| `product_id` | Le produit vers lequel elle pointe, s’il y en a un. |
| `is_active` | Indique si elle est proposée. |

Comme `source` distingue les suggestions écrites à la main de celles qui sont déduites, les entrées d’un administrateur ne sont pas écrasées par ce que déduit la tâche.

## Journal des requêtes et tendances {#query-logging-and-trending}

Chaque recherche écrit une ligne qui porte la requête, sa forme **normalisée**, le nombre de résultats, le produit cliqué le cas échéant, la session et l’utilisateur s’il est connecté.

La normalisation compte : grâce à elle, « Chaussures Rouges » et « chaussures rouges », ou les mêmes mots avec une espace en trop, comptent comme une seule requête quand la tâche des tendances les classe.

La tâche des tendances tourne chaque jour et transforme ce journal en suggestions pondérées. Les enregistrements sont élagués au-delà de `analytics_retention` jours.

## Mise en cache {#caching}

Une ligne de cache contient une requête, ses résultats et une date d’expiration, ainsi qu’un **compteur d’utilisations** qui augmente à chaque usage. Ce compteur est vraiment utile : il montre quelles requêtes portent le trafic, c’est-à-dire celles qui méritent d’être optimisées.

## Écran d’administration {#admin-screen}

L’onglet **Recherche intelligente** compte trois sections : **Suggestions** gère la liste des suggestions, en ajoutant et en retirant des entrées ; **Ce que les gens recherchent** présente l’historique des recherches ; et **Réglages** modifie les neuf réglages ci-dessus, `input_selector` compris. Chacune est conservée dans l’URL : une actualisation ramène à la même section.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/smart-search/autocomplete` | Les suggestions pour une requête partielle (`q`). | Publique, avec limite de débit | `q` |
| GET | `/smart-search/results` | Les résultats de recherche d’une requête (`q`). | Publique, avec limite de débit | `q` |
| GET | `/smart-search/suggestions` | La liste des suggestions actives. | Publique, avec limite de débit | – |
| POST | `/smart-search/suggestions` | Ajoute une suggestion (`text`). | `manage_woocommerce` | `text` |
| DELETE | `/smart-search/suggestions/{id}` | Retire une suggestion. | `manage_woocommerce` | `id` |
| GET | `/smart-search/analytics` | Les requêtes, les décomptes et les clics. | `manage_woocommerce` | – |
| GET | `/smart-search/settings` | Les neuf réglages ci-dessus. | `manage_woocommerce` | – |
| PATCH | `/smart-search/settings` | Met à jour tout ou partie d’entre eux. | `manage_woocommerce` | – |

Ces deux routes de réglages ont été ajoutées le 13 septembre 2026 ; auparavant, les neuf réglages ne pouvaient pas du tout être lus ni enregistrés par REST. Une écriture ne met à jour que les clés qu’elle envoie, et les valeurs sont ramenées dans leurs bornes documentées (`max_suggestions` à 50 au plus, `autocomplete_delay` à 50 ms au moins) : une valeur hors limites est donc corrigée plutôt que refusée. Envoyer un `input_selector` vide rétablit la valeur par défaut au lieu d’enregistrer un sélecteur qui ne correspondrait à rien.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `pre_get_posts` | Applique la recherche du module à la requête de produits. |
| `wp_enqueue_scripts` | Charge les ressources de la saisie semi-automatique, configurées avec `input_selector`. |

Une surface volontairement réduite : le module se greffe en JavaScript sur le champ existant du thème au lieu de remplacer le formulaire de recherche de WordPress, et c’est pourquoi il ne s’accroche pas à `get_search_form` comme le fait [Recherche instantanée AJAX](/modules/reference/search).

Le module n’enregistre **aucun code court**.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_smart_search_queries` | Chaque recherche : la requête et sa forme normalisée, le nombre de résultats, le produit cliqué, la session, l’utilisateur. |
| `{prefix}aiowc_search_suggestions` | Les suggestions : texte, poids, source, produit facultatif, indicateur d’activité. |
| `{prefix}aiowc_search_cache` | Les résultats mis en cache : la clé de cache et la requête, les résultats, un compteur d’utilisations et une date d’expiration. |

La table des requêtes porte le préfixe `smart_search_` parce que [Filtres de produits avancés](/modules/reference/filters-advanced) détient `aiowc_search_queries`, au nom plus simple. Les deux ne partagent jamais une ligne.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_smart_search_index_rebuild` | toutes les heures | Reconstruit les données de recherche du module. |
| `aiowc_search_trending` | tous les jours | Transforme les requêtes populaires du moment en suggestions pondérées. |

Les deux tournent sur WP-Cron, planifiées pour la première fois une heure après l’activation du module.

⚠️ Notez que le hook de la tâche des tendances est `aiowc_search_trending`, sans préfixe `smart_search`, alors que la tâche d’index qui l’accompagne en a un. Bon à savoir quand on lit une liste des tâches cron.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

Le module ne déclenche aucun événement de recherche et n’expose aucun filtre de pertinence.

## Limites des droits {#entitlement-limits}

`smart-search` est une autorisation accordée ou non, sans plafond sur les suggestions, les requêtes ou les lignes en cache. La durée de conservation et le nombre de suggestions sont des réglages de la boutique.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- `analytics_retention` ne peut pas valoir `0`. La tâche des tendances documente `0` comme « conserver tout l’historique des recherches » et l’implémente, mais le minimum de la route est `1` : cette issue de secours est inaccessible depuis tout écran d’administration. L’onglet propose de 1 à 3 650 jours.
- **Deux modules de recherche sont livrés, et chacun tient ses propres données.** Celui-ci et [Recherche instantanée AJAX](/modules/reference/search) gèrent chacun un journal de requêtes et une tâche de reconstruction distincts. Faire tourner les deux indexe le catalogue deux fois et coupe en deux l’historique de ce que les clients ont cherché. Une boutique devrait en choisir un ; l’autre module propose en plus des synonymes, le suivi des clics et une colonne de poids dans l’index.
- **Trois modules s’accrochent à `pre_get_posts` pour modifier la requête de produits** : celui-ci, [Filtres de produits](/modules/reference/product-filters) et [Filtres de produits avancés](/modules/reference/filters-advanced). En faire tourner plus d’un, c’est laisser plusieurs modules réécrire la même requête.
- Les requêtes de recherche sont stockées avec un identifiant de session et, pour les clients connectés, un identifiant d’utilisateur, et conservées 90 jours par défaut. Cela a sa place dans la politique de confidentialité de la boutique.

## Changements du 13 septembre 2026 {#changed-on-2026-09-13}

- 🔴 **La saisie semi-automatique n’a jamais fonctionné sur aucun thème, pour une raison que cette page ne donnait pas.** L’interface pointait vers `aiowc/v1/search/autocomplete` et `.../search/results`, et aucune de ces deux routes n’existe : ce module enregistre `/smart-search/autocomplete` et `/smart-search/results`. Chaque requête aboutissait à une erreur 404, quels que soient le thème et le sélecteur. C’est désormais corrigé, et c’est probablement cela, plutôt que `input_selector`, qui faisait paraître le module inerte.
- **`input_selector` n’échoue plus en silence.** Une chaîne de repli est documentée, et un avertissement dans la console indique le cas rencontré : CSS invalide, repli utilisé, ou aucune correspondance. L’avertissement ne s’affiche que sur les sites en `WP_DEBUG` et pour les utilisateurs qui peuvent gérer WooCommerce : il atteint la personne capable de corriger, et jamais un acheteur. Chaque repli exige `name="s"`, la variable de requête de recherche de WordPress : la chaîne ne peut donc pas se rattacher à un champ sans rapport.
- **Les neuf réglages ont reçu une route REST, puis un écran d’administration.** Ils n’en avaient aucun auparavant et ne pouvaient être ni lus ni enregistrés. Un onglet **Réglages** figure désormais sur la page Recherche intelligente, conservé dans l’URL comme les deux autres. Après l’enregistrement, il se recharge à partir de la réponse stockée : vous voyez ensuite la valeur ramenée dans ses bornes, ou la valeur par défaut rétablie à la place d’un `input_selector` vidé, plutôt que ce que vous aviez saisi.
