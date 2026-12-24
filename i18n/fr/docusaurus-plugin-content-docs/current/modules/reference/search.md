---
id: search
title: "Recherche instantanée AJAX"
description: "Remplacez le champ de recherche WooCommerce par des résultats en direct tirés de l’index du module, avec synonymes, tolérance aux fautes, pondération et statistiques de clics."
keywords:
  - woocommerce ajax search
  - live product search
  - search synonyms
  - fuzzy search
format: md
---
## Présentation {#overview}

Le module Recherche instantanée AJAX remplace le champ de recherche de WooCommerce par un champ qui répond pendant que le client tape. Les résultats proviennent de la **table d’index propre au module**, et non d’une requête `LIKE` sur les publications : la correspondance est rapide et l’index peut être pondéré.

Trois éléments améliorent la correspondance par rapport à une recherche ordinaire. L’index stocke séparément le titre, le contenu, le SKU et les termes : la boutique peut décider de ce qui est cherché. Les **synonymes** relient un terme saisi par le client aux termes qu’utilise le catalogue. Et la **correspondance approximative** tolère une faute de frappe, selon un seuil réglable.

Les recherches sont journalisées avec leur nombre de résultats, et un clic sur un résultat est rattaché à la recherche qui l’a produit : c’est ce qui permet de savoir ce que les gens ont cherché, et s’ils l’ont trouvé.

Il s’adresse aux boutiques dont le catalogue est trop grand pour être parcouru.

Il remplace le champ de recherche. [Recherche de produits intelligente](/modules/reference/smart-search) est l’autre module de recherche : il garde le champ de votre thème et y ajoute la saisie semi-automatique et les recherches du moment.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `search` |
| Niveau | Premium |
| Clé de droit | `search` |
| Onglet d’administration | `search` |
| Option d’activation | `aiowc_module_enabled_search` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous et planifie les tâches de reconstruction de l’index et de nettoyage du journal.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée avant de l’appeler.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_als_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `min_chars` | `2` | Le nombre de caractères à saisir avant qu’une recherche ne parte. |
| `max_results` | `10` | Le nombre de résultats affichés dans la liste déroulante. |
| `search_in` | `title,content,sku` | Les champs indexés dans lesquels chercher, sous forme de liste séparée par des virgules. |
| `fuzzy_enabled` | `true` | Indique si un terme approchant correspond quand même. |
| `fuzzy_threshold` | `70` | La proximité exigée d’un terme approchant, en pourcentage de similarité. |
| `debounce_ms` | `300` | Les millisecondes d’attente après une frappe avant de lancer la recherche. |
| `show_images` | `true` | Indique si les résultats affichent une image du produit. |
| `show_prices` | `true` | Indique si les résultats affichent un prix. |
| `show_categories` | `true` | Indique si les résultats affichent la catégorie du produit. |

`search_in` est le réglage qui mérite d’être compris : retirer `content` rend la recherche beaucoup plus stricte et généralement plus précise, car un mot présent n’importe où dans une longue description ne compte plus comme une correspondance.

## L’index {#the-index}

Chaque ligne indexée contient le type et l’identifiant de l’objet, son titre, son contenu, son SKU et ses termes, ainsi qu’un **poids** : un produit peut être mis en avant ou relégué dans les résultats sans modifier son contenu.

La correspondance s’appuie sur l’**index plein texte** de MySQL lui-même, en mode booléen, et les résultats sont classés selon le score de pertinence plein texte **multiplié par le poids de la ligne**. Une recherche par SKU et une recherche par titre sont traitées comme des requêtes distinctes, par préfixe et par sous-chaîne : un client qui tape une référence ne dépend donc pas d’une pertinence fondée sur les mots. Le module a par conséquent besoin d’une base de données dont le moteur de stockage prend en charge l’indexation plein texte sur la table d’index.

L’index est tenu à jour au fil de l’eau : le module s’accroche à `woocommerce_new_product`, `woocommerce_update_product`, `woocommerce_trash_product` et `before_delete_post`, si bien qu’un produit modifié dans l’administration est réindexé aussitôt, sans attendre la tâche de reconstruction. La tâche est le filet de sécurité, pas le mécanisme.

## Synonymes {#synonyms}

Une ligne de synonymes associe un terme à une liste d’équivalents, stockée en JSON. C’est ainsi que « canapé » trouve « sofa », ou que le mot d’un client pour un produit trouve celui du fabricant. Les synonymes se gèrent par leurs propres routes.

## Statistiques de recherche {#search-analytics}

Chaque recherche écrit une ligne avec la requête, le nombre de résultats, la session et, si la personne est connectée, l’utilisateur. `POST /search/click` enregistre ensuite quel produit a été ouvert depuis cette recherche, ce qui rattache le résultat obtenu à la requête.

Une recherche qui donne des résultats sur lesquels personne ne clique pose un autre problème qu’une recherche sans résultat, et les deux se distinguent ici.

## Écran d’administration {#admin-screen}

L’onglet **Recherche** affiche une vue d’ensemble et les statistiques de recherche, gère les synonymes, indique les statistiques de l’index, déclenche une reconstruction et modifie les neuf réglages.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/search` | Cherche dans l’index (`q`). | Publique, avec limite de débit | `q` |
| GET | `/search/suggestions` | Des suggestions pour une requête partielle. | Publique, avec limite de débit | – |
| POST | `/search/click` | Enregistre le résultat qui a été ouvert. | Publique, avec limite de débit | `log_id`, `product_id` |
| GET | `/search/analytics` | Les requêtes, les décomptes et les clics. | `manage_woocommerce` | – |
| GET | `/search/overview` | Un résumé de l’activité de recherche. | `manage_woocommerce` | – |
| GET | `/search/index/stats` | La taille et la fraîcheur de l’index. | `manage_woocommerce` | – |
| POST | `/search/index/rebuild` | Reconstruit l’index tout de suite. | `manage_woocommerce` | – |
| GET | `/search/synonyms` | Tous les synonymes. | `manage_woocommerce` | – |
| POST | `/search/synonyms` | Ajoute un synonyme. | `manage_woocommerce` | `term`, `synonyms` |
| DELETE | `/search/synonyms/{id}` | Retire un synonyme. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/search/settings` | Lit et enregistre les réglages. | `manage_woocommerce` | – |

`/search/click` est une écriture publique, ce qui est inhabituel mais nécessaire : le clic a lieu dans le navigateur du client, et il ne transporte qu’un identifiant de journal et un identifiant de produit.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `get_search_form`, `get_product_search_form` | Remplace le formulaire de recherche par le formulaire instantané. |
| `woocommerce_before_shop_loop` | Affiche le champ de recherche au-dessus du catalogue. |
| `woocommerce_no_products_found` | Propose des suggestions quand une recherche ne renvoie rien. |
| `woocommerce_product_query_meta_query` | Applique la recherche à la requête de produits. |
| `woocommerce_new_product`, `_update_product`, `_trash_product`, `before_delete_post` | Maintient l’index au diapason du catalogue. |
| `the_title` | Utilisé pour l’affichage des résultats. |
| `wp_enqueue_scripts`, `wp_footer` | Charge les ressources de la recherche et le conteneur des résultats. |

Le module n’enregistre **aucun code court** : le champ de recherche se place en remplaçant le formulaire de recherche de WordPress lui-même, et non en étant inséré dans une page.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_search_index` | La copie interrogeable de chaque produit : type et identifiant, titre, contenu, SKU, termes et poids. |
| `{prefix}aiowc_search_synonyms` | Les associations entre un terme et ses équivalents, stockées en JSON. |
| `{prefix}aiowc_search_log` | Chaque recherche : la requête, le nombre de résultats, la session, l’utilisateur, et le produit ouvert depuis cette recherche. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Travail |
| --- | --- |
| `aiowc_search_index_rebuild` | Reconstruit tout l’index, en filet de sécurité derrière les mises à jour en direct. |
| `aiowc_search_log_cleanup` | Élague les anciennes lignes du journal de recherche. |

Les deux tournent sur Action Scheduler.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |
| `aiowc_capture_error` | Une erreur est interceptée pendant l’indexation ou la recherche. |

Le module n’expose aucun filtre pour ajuster la pertinence ou l’ordre des résultats.

## Limites des droits {#entitlement-limits}

`search` est une autorisation accordée ou non, sans plafond sur l’index, les synonymes ou les lignes du journal.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Deux modules de recherche sont livrés, et chacun tient son propre index.** Celui-ci et [Recherche de produits intelligente](/modules/reference/smart-search) gèrent chacun un index distinct, un journal de requêtes distinct et une tâche de reconstruction distincte. Faire tourner les deux revient à indexer le catalogue deux fois et à recueillir deux images incomplètes de ce que les clients ont cherché. Une boutique devrait en choisir un.
- La tâche de nettoyage du journal n’a **aucun réglage de conservation** : contrairement à [Recherche de produits intelligente](/modules/reference/smart-search) et à [Filtres de produits avancés](/modules/reference/filters-advanced), qui ont chacun un réglage `analytics_retention`, la durée de conservation des journaux de recherche n’est pas proposée comme option.
- Les requêtes de recherche sont stockées avec un identifiant de session et, pour les clients connectés, un identifiant d’utilisateur. Ce sont des données comportementales sur des personnes identifiables, qui ont leur place dans la politique de confidentialité de la boutique.
- Il n’existe pas de filtre de pertinence : l’ordre des résultats ne peut donc être influencé que par le poids de chaque ligne de l’index.
- `weight` figure sur la ligne d’index, mais aucune route ni aucun écran ne permet de le définir : mettre un produit en avant oblige à écrire directement dans la table.
