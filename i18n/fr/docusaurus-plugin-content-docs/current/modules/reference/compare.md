---
id: compare
title: "Comparateur de produits : listes côte à côte"
sidebar_label: "Comparateur de produits"
description: "Les clients réunissent des produits WooCommerce dans une liste et voient côte à côte prix, note, stock, attributs et dimensions. Inclus dans le noyau gratuit, sans licence."
keywords:
  - woocommerce compare products
  - comparison table
  - free woocommerce module
  - product comparison
format: md
---
## Présentation {#overview}

Le module Comparateur de produits permet à un acheteur de réunir plusieurs produits dans une liste de comparaison et de les voir côte à côte : prix, description, note, SKU, stock, poids, dimensions et attributs communs. Une barre d’outils flottante montre le contenu de la liste, et le tableau de comparaison peut être placé sur n’importe quelle page avec un code court.

C’est le module d’expérience produit du niveau gratuit : il ne demande ni licence ni service externe.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `compare` |
| Niveau | **Noyau gratuit** |
| Clé de droit | `compare` |
| Onglet d’administration | `compare`, dans **Expérience produit** |
| Option d’activation | `aiowc_module_enabled_compare` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Le niveau gratuit signifie que le droit `compare` est accordé par défaut : le module peut donc être activé sans clé de licence. Il reste désactivé tant qu’on ne l’active pas. L’activer crée la table ci-dessous et planifie la tâche de nettoyage.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_cmp_settings` ; les anciennes options par clé `aiowc_cmp_<key>` sont migrées à la première lecture.

| Nom dans l’API | Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- | --- |
| `maxProducts` | `max_products` | `4` | Nombre de produits qu’une liste peut contenir. Un ajout de plus est refusé. |
| `compareFields` | `compare_fields` | `price`, `description`, `rating`, `sku`, `stock`, `weight`, `dimensions` | Champs proposés dans le tableau de comparaison. |
| `showButtonPosition` | `show_button_position` | `after_add_to_cart` | Emplacement du bouton sur une page produit (voir ci-dessous). |
| `enableForGuests` | `enable_for_guests` | `true` | Indique si les visiteurs sans compte peuvent constituer une liste. |
| `comparePageId` | `compare_page_id` | `0` | Page vers laquelle la barre d’outils et les boutons renvoient pour la comparaison complète. |

`showButtonPosition` accepte `before_add_to_cart`, `after_add_to_cart` et `after_summary`. Toute autre valeur n’affiche aucun bouton sur la page produit ; le bouton des listes de la boutique est ajouté dans tous les cas.

`enableForGuests` n’est consulté que si la requête n’a ni utilisateur connecté ni identifiant de session WooCommerce. Un visiteur ordinaire avec une session WooCommerce passe ce contrôle : en pratique, désactiver le réglage ne bloque donc pas la plupart des visiteurs non connectés.

## Écran d’administration {#admin-screen}

L’onglet **Comparateur** contient un petit formulaire de réglages avec trois commandes : autoriser la comparaison aux visiteurs non connectés, nombre maximal d’articles, et afficher le bouton dans la boutique.

Le formulaire envoie `guest_compare`, `max_items` et `show_on_shop`. La route des réglages n’accepte que `maxProducts`, `compareFields`, `showButtonPosition`, `enableForGuests` et `comparePageId`, et ignore tout le reste : pour l’instant, les enregistrements faits depuis cet écran ne modifient donc pas les réglages stockés. La route des réglages fonctionne ; ce sont les noms des champs de l’écran qui ne lui correspondent pas.

## Listes et identité {#lists-and-identity}

Une liste appartient soit à l’identifiant d’un utilisateur connecté, soit à l’identifiant de session WooCommerce d’un visiteur. `getOrCreate` associe le visiteur actuel à une liste à chaque lecture ou écriture. Une routine de fusion qui transférerait la liste d’un visiteur vers un compte existe dans le service et le repository, mais rien ne l’appelle : la liste d’un visiteur n’est pas reprise à la connexion.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`.

| Méthode | Chemin | Description | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/compare` | La liste du visiteur actuel. | – | Lecture ouverte, avec limite de débit |
| GET | `/compare/data` | La matrice de comparaison de la liste actuelle. | – | Lecture ouverte, avec limite de débit |
| POST | `/compare/add` | Ajoute un produit à la liste. | `product_id` | Écriture publique (nonce, limite de débit) |
| POST | `/compare/remove` | Retire un produit de la liste. | `product_id` | Écriture publique (nonce, limite de débit) |
| DELETE | `/compare/clear` | Vide la liste. | – | Écriture publique (nonce, limite de débit) |
| GET | `/compare/overview` | Totaux pour la vue d’ensemble de l’administration. | – | Gestion (`manage_woocommerce`) |
| GET | `/compare/settings` | Lit les réglages ci-dessus. | – | Gestion |
| PUT / PATCH / POST | `/compare/settings` | Met à jour les réglages ci-dessus. | – | Gestion |

Les lectures ouvertes sont limitées à 120 requêtes par minute et par appelant ; les écritures publiques à 30 par minute, et elles exigent un nonce REST.

## Intégration à WooCommerce {#woocommerce-integration}

Les gestionnaires côté boutique sont ignorés dans `wp-admin`.

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_before_add_to_cart_button` | 10 | Bouton de comparaison, quand `showButtonPosition` vaut `before_add_to_cart`. |
| `woocommerce_after_add_to_cart_button` | 10 | Bouton de comparaison, quand `showButtonPosition` vaut `after_add_to_cart`. |
| `woocommerce_after_single_product_summary` | 6 | Bouton de comparaison, quand `showButtonPosition` vaut `after_summary`. |
| `woocommerce_after_shop_loop_item` | 16 | Bouton de comparaison dans les listes de la boutique. |
| `wp_enqueue_scripts` | 10 | Charge les ressources du comparateur. |
| `wp_footer` | 10 | Affiche la barre d’outils flottante, uniquement sur les pages produit, boutique, catégorie, étiquette et comparaison. |
| `template_redirect` | 10 | Quand `aiowc-compare` figure dans la chaîne de requête, accroche le tableau au contenu de la page. |
| `the_content` | 10 | Insère le tableau de comparaison, dans la requête principale uniquement. |

### Code court {#shortcode}

| Code court | Affiche |
| --- | --- |
| `[aiowc_compare]` | Le tableau de comparaison complet. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_compare_lists` | Une liste par utilisateur ou par session de visiteur, avec les identifiants des produits qu’elle contient. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Groupe | Travail |
| --- | --- | --- | --- |
| `aiowc_compare_cleanup` | 24 heures | `aiowc-compare` | Supprime les listes de visiteurs de plus de 30 jours. Les 30 jours sont fixés dans la tâche, ce n’est pas un réglage. |

## Limites des droits {#entitlement-limits}

`compare` est accordé avec le niveau gratuit : en pratique, il n’y a ni contrôle de licence ni quota. La seule limite que rencontre un acheteur est `maxProducts`, un réglage de la boutique qui vaut 4 par défaut.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand sa table manque ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.
