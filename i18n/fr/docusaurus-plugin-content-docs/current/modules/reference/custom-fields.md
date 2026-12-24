---
id: custom-fields
title: "Champs de produit personnalisés"
description: "Des données de produit remplies par la boutique et non par le client : un ISBN, une matière, un code fournisseur. Définies une fois, réglées par produit et consultables par REST."
keywords:
  - woocommerce custom fields
  - product attributes
  - product metadata
  - searchable product fields
format: md
---
## Présentation {#overview}

Le module Champs de produit personnalisés ajoute aux produits des champs structurés qui appartiennent à la boutique elle-même : un ISBN, une matière, une durée de garantie, un code fournisseur. Contrairement aux [Options supplémentaires de produit](/modules/reference/addons), ce ne sont pas des questions posées au client, et ils ne changent pas le prix : ce sont des attributs du produit, renseignés par la personne qui le modifie.

Un champ est défini une seule fois, avec une clé, un type et ses règles de validation, puis renseigné produit par produit depuis un panneau de l’écran de modification du produit. Les valeurs peuvent s’afficher sur la page produit et devenir interrogeables par la requête REST des produits de WooCommerce.

Il s’adresse aux boutiques dont le catalogue contient des données pour lesquelles WooCommerce n’a pas de champ.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `custom-fields` |
| Niveau | Premium |
| Clé de droit | `custom-fields` |
| Onglet d’administration | `custom-fields` |
| Option d’activation | `aiowc_module_enabled_custom-fields` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous et enregistre les valeurs par défaut.

`registerHooks()` s’arrête tout de suite quand la licence n’accorde pas `custom-fields`. Les routes REST et le panneau de modification du produit s’enregistrent toujours ; les deux gestionnaires facultatifs ne s’enregistrent que si leur réglage est activé.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_cf_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `allow_frontend_display` | `true` | Indique si les champs marqués pour l’affichage apparaissent sur la page produit. |
| `search_custom_fields` | `true` | Indique si les champs marqués comme interrogeables sont inclus dans la requête REST des produits de WooCommerce. |

Chaque réglage active ou désactive un gestionnaire entier : en désactiver un retire ses hooks de la requête, au lieu de masquer l’affichage après coup.

## Champs {#fields}

Une définition de champ comporte :

| Champ | Signification |
| --- | --- |
| `name`, `label` | Le nom interne, et le libellé montré à la personne qui renseigne le champ. |
| `field_key` | La clé stable sous laquelle la valeur est stockée et interrogée. |
| `field_type` | Le contrôle utilisé. `text` par défaut. |
| `options` | Les choix, pour un type de champ qui en a. |
| `validation_rules` | Les règles appliquées à une valeur envoyée. |
| `is_searchable` | Indique si la valeur entre dans la recherche de produits. |
| `is_frontend_display` | Indique si la valeur s’affiche sur la page produit. Activé par défaut. |
| `scope` | Ce à quoi le champ se rattache. `product` par défaut. |
| `applies_to` | Restreint le champ à certains produits ou à certaines catégories. |
| `sort_order` | L’ordre d’apparition des champs dans le panneau de modification. |

Une valeur est stockée par produit, et éventuellement par variation : un produit variable peut donc porter une valeur différente sur chaque variation.

## Écran d’administration {#admin-screen}

L’onglet **Champs personnalisés** définit les champs : création, modification, suppression et modification groupée. Les valeurs, elles, se renseignent ailleurs : le module ajoute son propre onglet et son propre panneau à l’**écran de modification du produit** de WooCommerce, et enregistre ce qui y est saisi sur `woocommerce_process_product_meta`.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/custom-fields` | Toutes les définitions de champs. | `manage_woocommerce` | – |
| POST | `/custom-fields` | Crée une définition de champ. | `manage_woocommerce` | `name`, `key`, `label`, `field_type` |
| PATCH | `/custom-fields/{id}` | Met à jour une définition de champ. | `manage_woocommerce` | `id` |
| DELETE | `/custom-fields/{id}` | Supprime une définition de champ et ses valeurs. | `manage_woocommerce` | – |
| POST | `/custom-fields/bulk` | Applique une action à plusieurs définitions à la fois. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/custom-fields/settings` | Lit et enregistre les réglages du module. | `manage_woocommerce` | – |
| GET | `/products/{id}/fields` | Les valeurs des champs d’un produit. | Publique, avec limite de débit | `id` |
| PUT | `/products/{id}/fields` | Écrit les valeurs des champs d’un produit. | `edit_products` | `id` |

La route d’écriture exige `edit_products` et non `manage_woocommerce` : un éditeur de la boutique qui peut modifier les produits renseigne ainsi les valeurs des champs sans recevoir la gestion complète de la boutique.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_product_data_tabs` | Ajoute l’onglet des champs personnalisés à l’écran de modification du produit. |
| `woocommerce_product_data_panels` | Affiche les champs dans cet onglet. |
| `woocommerce_process_product_meta` | Enregistre les valeurs saisies quand le produit est enregistré. |
| `woocommerce_product_meta_end` | Affiche sur la page produit les valeurs prévues pour l’affichage. |
| `woocommerce_rest_product_object_query` | Étend la requête REST des produits pour permettre de filtrer sur les champs interrogeables. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_custom_fields` | Les définitions de champs : nom, clé, libellé, type, choix, règles de validation, indicateurs de recherche et d’affichage, portée, ciblage, ordre de tri. |
| `{prefix}aiowc_custom_field_values` | Les valeurs : le champ, le produit, éventuellement la variation, et la valeur elle-même. |

## Tâches en arrière-plan {#background-jobs}

Ce module ne planifie aucune tâche en arrière-plan.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

## Limites des droits {#entitlement-limits}

`custom-fields` est une autorisation accordée ou non, sans plafond sur le nombre de définitions ou de valeurs.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- Supprimer une définition de champ supprime avec elle les valeurs stockées ; rien n’est archivé ni exporté avant.
- `is_searchable` n’agit que sur la requête de produits **REST** de WooCommerce. Il n’étend pas le champ de recherche ordinaire de la boutique : un champ marqué comme interrogeable n’est donc pas forcément trouvable par un acheteur qui tape dans la recherche du site.
- Le module ne propose aucun filtre pour ajouter son propre type de champ ou sa propre règle de validation.
- Il n’existe pas de saisie groupée : les valeurs se saisissent produit par produit sur l’écran de modification, ou s’écrivent un produit à la fois par REST.
