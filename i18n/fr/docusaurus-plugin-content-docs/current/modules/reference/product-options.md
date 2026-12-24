---
id: product-options
title: "Options de produit : des groupes réutilisables"
sidebar_label: "Options de produit"
description: "Un groupe d’options, comme Gravure ou Encadrement, attribué à de nombreux produits, catégories ou étiquettes, avec champs conditionnels, fichiers et prix fixes ou calculés."
keywords:
  - woocommerce product options
  - option sets
  - configurable products
  - formula pricing
format: md
---
## Présentation {#overview}

Le module Options de produit regroupe des champs configurables en **jeux d’options**, rattachés à des produits, à des catégories, à des étiquettes ou à tout le catalogue à la fois. Là où [Options supplémentaires de produit](/modules/reference/addons) définit chaque champ séparément, un jeu d’options est un ensemble réutilisable (« Gravure », « Emballage cadeau », « Encadrement ») affecté partout où il s’applique et modifié à un seul endroit.

Les champs d’un jeu sont stockés en JSON dans le jeu lui-même, avec sa logique conditionnelle : ajouter un champ à un jeu modifie donc chaque produit auquel le jeu est rattaché. La tarification prend en charge un montant fixe, un pourcentage et une **formule** évaluée à partir du prix du produit et de la valeur saisie.

Il s’adresse aux boutiques où la même configuration revient d’un bout à l’autre du catalogue.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `product_options` |
| Niveau | Premium |
| Clé de droit | `product_options` |
| Onglet d’administration | `product-options` |
| Option d’activation | `aiowc_module_enabled_product_options` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous et planifie la tâche de nettoyage des fichiers.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée avant de l’appeler.

## Réglages {#settings}

Deux réglages de téléversement valables pour toute la boutique sont regroupés dans l’option `aiowc_popt_settings`, initialisée au premier chargement :

| Clé | Valeur par défaut | Effet |
| --- | --- | --- |
| `max_upload_mb` | `5` | Le plus gros fichier qu’un acheteur peut téléverser, de 1 à 50 Mo. La règle `max_size` propre à un champ s’applique toujours à l’intérieur de cette limite. |
| `allow_pdf_uploads` | `true` | Indique si le PDF figure dans la liste des types acceptés, à côté des types d’image. |

Ils se modifient dans l’onglet **Réglages** de l’écran d’administration, ou par `/product-options/settings`. Tout le reste se configure par jeu d’options : voir *Téléversements* ci-dessous pour la façon dont les deux filtres s’y ajoutent.

## Jeux d’options {#option-sets}

| Champ | Signification |
| --- | --- |
| `name`, `slug` | Le nom du jeu et son identifiant stable. |
| `description` | Une note interne. |
| `is_global` | Indique si le jeu s’applique à tous les produits, quelles que soient les affectations. |
| `priority` | L’ordre d’application des jeux quand plusieurs atteignent un même produit. |
| `status` | `draft`, `active` ou `archived`. **Un nouveau jeu est en `draft` par défaut.** |
| `fields` | Les champs du jeu, stockés en JSON. |
| `conditional_logic` | Les règles qui affichent ou masquent des champs selon les autres réponses, stockées en JSON. |

Un jeu reste en `draft` tant qu’il n’est pas activé : créer un jeu et l’affecter ne suffit donc pas à le faire apparaître sur la boutique.

## Affectations {#assignments}

Une affectation rattache un jeu à une cible :

| `target_type` | Rattache le jeu à |
| --- | --- |
| `product` | Un produit, par son identifiant. |
| `category` | Tous les produits d’une catégorie. |
| `tag` | Tous les produits qui portent une étiquette. |
| `all` | Tous les produits. |

Les affectations ont leur propre priorité : une affectation au niveau du produit peut ainsi passer avant une affectation au niveau de la catégorie.

## Validation des champs {#field-validation}

Chaque champ porte des règles de validation, appliquées quand le client envoie le formulaire : `required`, une valeur minimale et maximale, une longueur minimale et maximale, et un motif d’expression régulière `pattern`. Un motif sans délimiteurs en reçoit avant d’être utilisé : une expression simple fonctionne donc telle qu’elle est écrite.

## Tarification {#pricing}

| Type | Effet |
| --- | --- |
| `fixed` | Ajoute un montant fixe. |
| `percent` | Ajoute un pourcentage du prix du produit. |
| `formula` | Évalue une expression arithmétique. |

Une formule peut utiliser les variables `{base_price}`, `{value}` et `{qty}`, et les opérateurs `+`, `-`, `*`, `/` avec des parenthèses. Elle est découpée en jetons et évaluée par le module lui-même, et **non** par l’évaluateur de PHP ; l’analyseur n’accepte que des chiffres, un point décimal, ces quatre opérateurs, des parenthèses et des espaces : une formule ne peut donc pas servir à exécuter du code. Une division par zéro donne `0.0` au lieu d’une erreur, et une valeur saisie non numérique est traitée comme `0`.

## Téléversements {#uploads}

Un champ de fichier envoie vers `/product-options/upload`. Les téléversements acceptent `image/jpeg`, `image/png`, `image/gif` et `image/webp`, plus `application/pdf` tant que `allow_pdf_uploads` est activé, jusqu’à `max_upload_mb` (**5 Mo** par défaut). La liste obtenue et la limite en octets passent ensuite par `aiowc_product_options_allowed_mime_types` et `aiowc_product_options_max_upload_bytes` : un extrait de code peut donc encore ajuster l’une ou l’autre.

Un fichier téléversé est enregistré pour la session du visiteur avec une date d’expiration, puis rattaché à une commande quand le paiement aboutit. Les fichiers jamais rattachés sont supprimés par la tâche de nettoyage.

## Écran d’administration {#admin-screen}

L’onglet **Options de produit** liste les jeux d’options et permet de les créer, de les modifier, de les dupliquer et de les supprimer ; il modifie les champs et la logique conditionnelle de chaque jeu, et gère les affectations qui décident des produits qu’un jeu atteint. Un onglet **Réglages** modifie la limite de taille des téléversements et l’acceptation des PDF.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/product-options/option-sets` | Tous les jeux d’options. | `manage_woocommerce` | – |
| POST | `/product-options/option-sets` | Crée un jeu d’options. | `manage_woocommerce` | `name` |
| GET | `/product-options/option-sets/{id}` | Un jeu d’options. | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/product-options/option-sets/{id}` | Met à jour un jeu. Les trois verbes sont enregistrés. | `manage_woocommerce` | `id` |
| DELETE | `/product-options/option-sets/{id}` | Supprime un jeu. | `manage_woocommerce` | `id` |
| POST | `/product-options/option-sets/{id}/duplicate` | Copie un jeu, avec ses champs. | `manage_woocommerce` | `id` |
| GET | `/product-options/option-sets/{id}/assignments` | Les affectations du jeu. | `manage_woocommerce` | `id` |
| POST | `/product-options/option-sets/{id}/assignments` | Rattache le jeu à une cible. | `manage_woocommerce` | `id`, `target_type` |
| DELETE | `/product-options/assignments/{id}` | Supprime une affectation. | `manage_woocommerce` | `id` |
| GET | `/product-options/products/{id}/option-sets` | Les jeux qui s’appliquent à un produit. | Publique, avec limite de débit | `id` |
| POST | `/product-options/upload` | Téléverse un fichier pour un champ de fichier. | Contrôle de téléversement | – |
| DELETE | `/product-options/upload/{fileId}` | Abandonne un fichier téléversé avant le paiement. | Contrôle de téléversement | `fileId` |
| GET | `/product-options/settings` | Les réglages groupés, convertis dans le bon type et bornés. | `manage_woocommerce` | – |
| POST / PUT / PATCH | `/product-options/settings` | N’écrit que les clés envoyées ; répond avec ce qui a été stocké. | `manage_woocommerce` | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_before_add_to_cart_button` | Affiche les champs d’options sur la page produit. |
| `woocommerce_add_to_cart_validation` | Refuse l’ajout quand un champ obligatoire est vide ou qu’une règle échoue. |
| `woocommerce_add_cart_item_data` | Enregistre les réponses dans l’article du panier. |
| `woocommerce_cart_item_key` | Intègre les réponses à l’identité de l’article du panier : deux exemplaires d’un même produit configurés différemment restent ainsi sur des lignes séparées. |
| `woocommerce_before_calculate_totals` | Applique la tarification. |
| `woocommerce_get_item_data` | Affiche les réponses dans le panier et au paiement. |
| `woocommerce_checkout_create_order_line_item` | Écrit les réponses sur la ligne de commande. |
| `woocommerce_checkout_order_processed` | Rattache les fichiers téléversés à la commande. |
| `woocommerce_order_item_name` / `_meta_end` | Affiche la configuration sur la commande. |
| `woocommerce_before_order_itemmeta` | L’affiche sur l’écran de commande de l’administration. |
| `wp_enqueue_scripts` | Charge les scripts et les styles des champs d’options. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_option_sets` | Le jeu : nom, slug, description, indicateur global, priorité, état, ainsi que ses champs et sa logique conditionnelle en JSON. |
| `{prefix}aiowc_option_set_assignments` | Quels jeux atteignent quelles cibles : le jeu, le type et l’identifiant de la cible, une priorité. |
| `{prefix}aiowc_uploaded_files` | Les fichiers en attente d’une commande : l’identifiant du fichier, la session, le jeu et le champ, le nom d’origine, la taille et le type MIME, la commande qui l’a rattaché, et une date d’expiration. |

Les colonnes `fields` et `conditional_logic` sont de type MySQL `JSON` : ce module a donc besoin d’une base de données qui prend en charge ce type.

## Tâches en arrière-plan {#background-jobs}

| Hook | Travail |
| --- | --- |
| `aiowc_product_options_file_cleanup` | Supprime les fichiers téléversés dont la date d’expiration est passée sans qu’une commande les ait rattachés. |

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Rôle |
| --- | --- |
| `aiowc_product_options_max_upload_bytes` | Filtre : la limite de taille des téléversements en octets, après `max_upload_mb`. |
| `aiowc_product_options_allowed_mime_types` | Filtre : les types MIME acceptés. |
| `aiowc_product_options_set_created` | Un jeu d’options est créé. |
| `aiowc_product_options_set_updated` | Un jeu d’options est mis à jour. |
| `aiowc_product_options_set_deleted` | Un jeu d’options est supprimé. |
| `aiowc_product_options_set_duplicated` | Un jeu d’options est copié. |
| `aiowc_product_options_assignment_created` | Un jeu est rattaché à une cible. |
| `aiowc_product_options_assignment_deleted` | Une affectation est supprimée. |
| `aiowc_product_options_delete_file` | Un fichier téléversé non rattaché est abandonné. |
| `aiowc_track_event`, `aiowc_capture_error` | Événements du cycle de vie du module et erreurs interceptées. |

C’est la surface d’intégration la plus riche des modules de configuration de produit : une boutique peut réagir à chaque changement de jeu ou d’affectation sans interrogation périodique.

## Limites des droits {#entitlement-limits}

`product_options` est une autorisation accordée ou non, sans plafond sur le nombre de jeux, de champs ou d’affectations.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- **Un nouveau jeu d’options est créé à l’état de brouillon**, et un jeu en brouillon ne s’applique pas sur la boutique. Créer un jeu et l’affecter ne suffit pas ; il faut aussi l’activer, ce qui passe facilement inaperçu.
- Des types d’image autres que les quatre listés ne peuvent être ajoutés que par le filtre MIME ; les réglages ne permettent d’activer ou de désactiver que le PDF.
- Les réglages ne comportent pas d’interrupteur d’arrêt côté boutique : le module est soit activé, avec tous ses hooks, soit entièrement désactivé.
- Deux modules peuvent rattacher des champs au même produit (celui-ci et [Options supplémentaires de produit](/modules/reference/addons)), et ils gardent des tables, des écrans d’administration et des données de ligne de commande distincts. Rien ne les réconcilie ni ne signale que les deux sont actifs.
