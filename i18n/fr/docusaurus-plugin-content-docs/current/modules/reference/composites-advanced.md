---
id: composites-advanced
title: "Produits composés (avancé)"
description: "Composez un produit WooCommerce à partir d’éléments choisis : des composants avec limites de quantité, produits autorisés et dépendances, et le prix de chaque choix sur la commande."
keywords:
  - woocommerce composite products
  - configurable products
  - product builder
  - component pricing
format: md
---
## Présentation {#overview}

Le module Produits composés (avancé) construit un produit à partir de pièces choisies. Un produit composé définit des composants (chacun avec un nom, un indicateur « obligatoire », une quantité minimale et maximale, une liste de produits autorisés et une dépendance facultative envers un autre composant), et l’acheteur choisit un produit pour chacun. L’ensemble des choix reçoit un prix, passe dans le panier et s’enregistre sur la ligne de commande.

Il convient aux produits configurables : un vélo monté à partir d’un cadre, de roues et d’une selle, un panier garni composé d’après une liste fixe, une machine avec des pièces obligatoires et d’autres facultatives.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `composites-advanced` |
| Niveau | Premium |
| Clé de droit | `composites-advanced` |
| Onglet d’administration | `composite`, dans **Expérience produit** |
| Option d’activation | `aiowc_module_enabled_composites-advanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

`registerHooks()` revérifie le droit et s’arrête aussitôt s’il est absent ; `onEnable()` fait de même avant de créer les tables. La désinstallation supprime les trois tables et la ligne de réglages.

## Réglages {#settings}

Le réglage est stocké dans la ligne d’option groupée `aiowc_cp_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_composites` | `true` | Indicateur enregistré pour le configurateur de produits composés. |

Depuis le 14 septembre 2026, il se modifie dans l’onglet **Réglages**, par `GET`/`PATCH /composites/settings`.

⚠️ **Cette page listait auparavant trois réglages et affirmait qu’aucun n’avait de route.** Les deux affirmations étaient fausses. Il existe un seul réglage, et non trois : `allow_save_configs` et `allow_share_configs` ne sont déclarés nulle part dans le module et aucun code n’y fait référence. Ils ont donc presque certainement disparu lors du nettoyage du 2 septembre 2026, qui a retiré 51 réglages inertes, et cette page continuait à les décrire. Documenter un réglage qu’une boutique ne peut pas trouver est pire que de n’en documenter aucun.

## Modes de prix {#pricing-modes}

Un produit composé porte un `pricing_mode`, un `base_price` et un `discount_percent`.

| Mode | Total |
| --- | --- |
| `fixed` | `base_price`, quels que soient les choix. |
| `sum` | La somme, pour chaque choix, de son prix unitaire multiplié par sa quantité. |
| `sum_with_discount` | Cette somme, diminuée de `discount_percent` pour cent. |

Toute valeur autre que `fixed` est traitée comme une somme ; la remise ne s’applique qu’avec `sum_with_discount`, et seulement si le pourcentage est supérieur à zéro.

## Écrans d’administration {#admin-screens}

### Onglet d’administration de l’extension {#plugin-admin-tab}

L’onglet **Produits composés** liste les produits composés avec leur mode de prix, leur prix de base, leur remise et leur état, et propose une action de suppression ainsi qu’un lien pour modifier le produit sous-jacent. Il n’a pas de formulaire de création : l’état vide invite à créer un produit puis à lui ajouter des composants.

### Écran de modification du produit {#product-edit-screen}

Le module ajoute un onglet **Composé** au panneau Données produit de WooCommerce. Cet onglet affiche une case à cocher « Produit composé ? » et, une fois le produit marqué, un tableau en lecture seule de ses composants (nom, obligatoire, min/max, produits autorisés, dépend de).

La case est affichée mais pas enregistrée : le module n’accroche aucun gestionnaire à `woocommerce_process_product_meta`, si bien que la cocher puis enregistrer le produit laisse `_aiowc_is_composite` inchangé. Comme le configurateur côté boutique ne s’affiche que lorsque cette méta vaut `yes`, il ne peut pas, pour l’instant, être activé depuis cet écran.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`.

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/composites` | Liste les produits composés. | – | Gestion |
| POST | `/composites` | Crée un produit composé ; accepte `product_id`, `base_price`, `discount_percent`, `allow_save_config`, `is_active`, `components`. | `name`, `pricing_mode` | Gestion |
| GET | `/composites/{id}` | Lit un produit composé avec ses composants. | `id` | Lecture ouverte, avec limite de débit |
| PATCH | `/composites/{id}` | Met à jour un produit composé et ses composants. | – | Gestion |
| DELETE | `/composites/{id}` | Supprime un produit composé. | `id` | Gestion |
| GET / PATCH / PUT / POST | `/composites/settings` | Lit et enregistre les réglages du module. | – | Gestion |
| POST | `/composites/{id}/configure` | Valide un ensemble de choix et calcule son prix, sans l’enregistrer. | `id`, `selections` | Écriture publique |
| POST | `/configurations/save` | Enregistre un ensemble de choix pour l’utilisateur actuel ou la session du visiteur ; accepte `name`. | `composite_id`, `selections` | Écriture publique |
| GET | `/configurations/{share_token}` | Charge une configuration enregistrée d’après son jeton de partage. | `share_token` | Lecture ouverte, avec limite de débit |

Les lectures ouvertes sont limitées à 120 requêtes par minute et par appelant ; les écritures publiques à 30 par minute, et elles exigent un nonce REST. Une configuration enregistrée est identifiée par un jeton de partage unique et appartient à un identifiant d’utilisateur ou à un identifiant de session WooCommerce.

`configure` et `configurations/save` acceptent un `price` facultatif sur chaque choix et s’en servent dans le total qu’ils renvoient et enregistrent. Le total que donnent ces routes est donc un aperçu que l’appelant peut influencer, et non un prix qui fait foi.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 28 | Affiche le configurateur de composants, seulement quand la méta `_aiowc_is_composite` du produit vaut `yes`. |
| `woocommerce_add_cart_item_data` | 10 | Lit l’identifiant du produit composé et les choix envoyés, puis stocke les choix et un instantané du produit composé sur l’article du panier. |
| `woocommerce_get_cart_item_from_session` | 10 | Restaure ces données quand le panier est reconstruit à partir de la session. |
| `woocommerce_before_calculate_totals` | 30 | Recalcule le prix de la ligne à partir de l’instantané et des choix stockés, et l’applique à l’article du panier. |
| `woocommerce_get_item_data` | 10 | Affiche les composants choisis sous la ligne du panier et du paiement. |
| `woocommerce_checkout_create_order_line_item` | 10 | Enregistre la configuration sur l’article de la commande. |
| `woocommerce_product_data_tabs` | 10 | Ajoute l’onglet Composé au panneau Données produit. |
| `woocommerce_product_data_panels` | 10 | Affiche ce panneau. |

Côté panier, le module ne lit que `product_id` et `qty` dans les choix envoyés et reprend chaque prix sur le produit lui-même : un formulaire d’ajout au panier falsifié ne peut donc pas imposer un prix. En revanche, il n’accroche aucun rappel à `woocommerce_add_to_cart_validation` : un choix qui enfreint les règles d’un composant est écarté silencieusement, au lieu d’être refusé avec un message.

### Code court {#shortcode}

| Code court | Affiche |
| --- | --- |
| `[aiowc_composite id="123"]` | Le formulaire du configurateur pour un produit composé. N’affiche rien sans `id` valide. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_composites` | Les définitions des produits composés : nom, produit lié, mode de prix, prix de base, remise, indicateur d’activité. |
| `{prefix}aiowc_composite_components` | Les composants : indicateur « obligatoire », quantité minimale et maximale, ordre de tri, identifiants des produits autorisés, dépendance facultative envers un autre composant. |
| `{prefix}aiowc_configurations` | Les ensembles de choix enregistrés, avec leur utilisateur ou leur session, leur jeton de partage, leurs sélections, leur nom et leur total. |

## Tâches en arrière-plan {#background-jobs}

Le module n’en déclare aucune.

## Limites des droits {#entitlement-limits}

`composites-advanced` est une autorisation accordée ou non, vérifiée à l’activation du module, puis de nouveau dans `registerHooks()` et dans `onEnable()`. La licence ne plafonne ni les produits composés, ni les composants, ni les configurations enregistrées. Les seules limites propres à un produit composé sont les valeurs `min_quantity` et `max_quantity` de ses composants.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.
