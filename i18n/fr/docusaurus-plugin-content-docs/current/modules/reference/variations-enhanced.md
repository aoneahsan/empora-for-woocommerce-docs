---
id: variations-enhanced
title: "Variations de produit améliorées"
description: "Des pastilles à la place des listes déroulantes d’attributs, le prix, le stock et la description de la variation choisie sous le formulaire, et la modification groupée des variations."
keywords:
  - woocommerce variation swatches
  - variable products
  - bulk edit variations
  - colour swatches
format: md
---
## Présentation {#overview}

Le module Variations de produit améliorées apporte trois choses aux produits variables de WooCommerce : il remplace les listes déroulantes d’attributs par des pastilles, il affiche le prix, le stock et la description de la variation choisie sous le formulaire des variations, et il permet de modifier les champs des variations en masse plutôt qu’une variation à la fois.

Il s’adresse aux boutiques dont les produits se déclinent en couleurs, matières ou tailles, là où une rangée de pastilles de couleur se lit mieux qu’un `<select>`, et dont le catalogue compte assez de variations pour que les modifier une par une devienne impraticable.

Les pastilles sont rattachées aux **termes** d’attribut, et non aux produits : une même définition de pastille vaut pour tous les produits qui utilisent ce terme.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `variations-enhanced` |
| Niveau | Premium |
| Clé de droit | `variations-enhanced` |
| Onglet d’administration | `variations-enhanced`, dans **Expérience produit** |
| Option d’activation | `aiowc_module_enabled_variations-enhanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous et enregistre les valeurs par défaut. La désinstallation supprime les tables et la ligne de réglages. `registerHooks()` s’arrête aussitôt quand la licence n’accorde pas `variations-enhanced`.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_ve_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_swatches` | `true` | Enregistre le moteur de rendu des pastilles. Désactivé, les listes déroulantes de WooCommerce restent telles quelles. |
| `swatch_size` | `medium` | La classe de taille appliquée aux pastilles affichées. |
| `enable_tooltips` | `true` | Affiche l’info-bulle d’une pastille au survol. |
| `show_variation_stock` | `true` | Affiche la disponibilité de la variation choisie sous le formulaire. |
| `show_variation_price` | `true` | Affiche le prix de la variation choisie sous le formulaire. |
| `enable_bulk_update` | `true` | Enregistre l’outil de mise à jour groupée sur l’écran de modification du produit. |

`enable_swatches` et `enable_bulk_update` sont lus une seule fois, à l’enregistrement des hooks. Quand `show_variation_stock` et `show_variation_price` sont tous deux désactivés, le bloc de détails n’est pas affiché du tout.

## Types de pastilles {#swatch-types}

| Type | Rendu | Champ utilisé |
| --- | --- | --- |
| `color` | Une pastille de couleur. | `color_value`, validé comme valeur hexadécimale à 3 ou 6 chiffres. |
| `image` | Une miniature. | `image_url` |
| `button` | Un bouton avec libellé. | `button_label` |
| `label` | Un libellé texte. | `button_label` |

Chaque pastille porte aussi une info-bulle facultative et un ordre de tri, et elle est unique pour un couple slug d’attribut et identifiant de terme.

## Écran d’administration {#admin-screen}

L’onglet **Variations de produit améliorées** comporte deux sous-onglets ; il existe parce que les routes d’administration du module n’avaient aucun appelant.

**Pastilles** crée, modifie et supprime les pastilles d’un attribut, avec `POST`, `PATCH` et `DELETE` sur `/variations/swatches`.

**Données des variations** modifie les métadonnées des variations : `PATCH /variations/{id}/meta` pour une variation, `POST /variations/bulk-update` pour plusieurs.

Les pastilles peuvent aussi se modifier là où vivent les termes : le module ajoute des champs de pastille aux formulaires d’ajout et de modification de terme de chaque taxonomie d’attribut de produit WooCommerce. Une pastille de couleur peut ainsi être définie au moment où l’on crée le terme de couleur.

## Mise à jour groupée {#bulk-update}

`POST /variations/bulk-update` reçoit une liste de mises à jour et n’applique que les champs suivants ; tout le reste d’une mise à jour est ignoré :

`price`, `regular_price`, `sale_price`, `stock_quantity`, `stock_status`, `sku`, `description`, `weight`, `dimensions`, `custom_meta`.

`stock_status` accepte `instock`, `outofstock` ou `onbackorder`. Les métadonnées personnalisées sont écrites dans la table des métadonnées de variation propre au module, et non dans les post meta de WordPress.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/variations/{id}/meta` | Lit les métadonnées supplémentaires d’une variation. | Lecture ouverte, 120 par minute | `id` |
| PATCH | `/variations/{id}/meta` | Écrit les métadonnées supplémentaires d’une variation. | `edit_products` | `id`, `fields` |
| POST | `/variations/bulk-update` | Applique les champs autorisés à de nombreuses variations. | `edit_products` | `updates` |
| GET | `/variations/swatches/{attribute_slug}` | Liste les pastilles d’un attribut. | Lecture ouverte, 120 par minute | `attribute_slug` |
| POST | `/variations/swatches` | Crée une pastille. | `manage_woocommerce` | `attribute_slug`, `term_id`, `swatch_type` |
| PATCH | `/variations/swatches/{id}` | Met à jour une pastille. | `manage_woocommerce` | `id` |
| DELETE | `/variations/swatches/{id}` | Supprime une pastille. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/variations/settings` | Lit et enregistre les réglages du module. | `manage_woocommerce` | – |

Les deux routes d’écriture sur les données des variations exigent `edit_products` plutôt que `manage_woocommerce` : un gestionnaire de boutique ou un éditeur autorisé à modifier les produits peut donc les utiliser.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_dropdown_variation_attribute_options_html` | Remplace la liste déroulante de l’attribut par des pastilles, quand cet attribut en a. |
| `woocommerce_after_variations_form` | Affiche le bloc prix, stock et description, rempli par l’événement `found_variation`. |
| `wp_enqueue_scripts` | Charge la feuille de style et le script des pastilles, sur les pages produit uniquement. |
| `admin_init` | Ajoute les champs de pastille aux formulaires de termes de chaque taxonomie d’attribut de produit. |
| `created_pa_*` / `edited_pa_*` | Enregistre les champs de pastille avec le terme. |
| `woocommerce_product_options_general_product_data` | Affiche l’outil de mise à jour groupée sur l’écran de modification du produit. |
| `admin_enqueue_scripts` | Charge les ressources de cet outil. |

Un attribut sans pastilles reste tel quel : le filtre renvoie sans modification le balisage de WooCommerce.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_variation_swatches` | Une ligne par terme d’attribut : type, couleur, URL de l’image, libellé du bouton, info-bulle, ordre de tri. Unique pour un couple slug d’attribut et identifiant de terme. |
| `{prefix}aiowc_variation_meta` | Les métadonnées supplémentaires de chaque variation, sous forme de clé et de valeur, uniques pour un couple identifiant de variation et clé. |

## Tâches en arrière-plan {#background-jobs}

Aucune. Le module n’a aucun travail planifié, et `onDisable()` se contente d’enregistrer l’événement.

## Limites des droits {#entitlement-limits}

`variations-enhanced` est une autorisation accordée ou non, sans plafond chiffré. Aucune limite ne s’applique au nombre de pastilles, de variations ou de mises à jour groupées.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif. Sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- Le bloc de détails de la variation est rempli par un script en ligne lié à l’événement jQuery `found_variation` de WooCommerce : il dépend donc du formulaire de variations par défaut, et un thème qui remplace ce formulaire ne le verra pas se remplir.
- `swatch_size` est transmis au moteur de rendu comme nom de classe ; le module fournit une seule feuille de style et ne valide pas autrement la valeur.
