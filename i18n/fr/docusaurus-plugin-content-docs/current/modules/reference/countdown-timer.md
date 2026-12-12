---
id: countdown-timer
title: "Comptes à rebours des promotions"
description: "Des comptes à rebours planifiés et des compteurs de stock bas sur les pages produit, boutique et panier de WooCommerce. Chaque compte à rebours a une vraie fin, et une offre en pourcentage est un vrai prix qui n’existe que pendant le décompte."
keywords:
  - woocommerce countdown timer
  - sale countdown
  - scheduled sale price
  - low stock counter
format: md
---
## Présentation {#overview}

Le module Comptes à rebours des promotions affiche un compte à rebours et, si vous le souhaitez, une ligne de stock bas, sur la page produit, dans la liste de la boutique et au-dessus du panier. Chaque compte à rebours peut porter une offre en pourcentage, que le module applique comme un vrai prix, exactement pendant la durée du décompte.

Chaque compte à rebours suit un vrai calendrier. Un compte à rebours qui n’a pas encore commencé ou qui est déjà terminé n’affiche rien, et un décompte ne redémarre jamais pour un acheteur qui l’a déjà vu se terminer.

C’est un module premium. Activez-le depuis **Empora → Modules** dès que votre licence inclut `countdown-timer` ; l’activer crée sa table.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `countdown-timer` |
| Niveau | Premium, à partir de la formule **Starter** |
| Clé de droit | `countdown-timer` |
| Option d’activation | `aiowc_module_enabled_countdown-timer` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

## Programmation {#schedules}

| Mode | Fin du décompte | Offre |
| --- | --- | --- |
| `fixed` | À la date de fin que vous fixez (avec un début facultatif). Le même moment pour tous les acheteurs. | Un prix promo WooCommerce, appliqué au début et retiré à la fin. |
| `evergreen` | Au bout d’une durée que vous fixez, de 1 minute à 30 jours, comptée à partir du moment où chaque acheteur le voit pour la première fois. | Appliquée à cet acheteur seulement, tant que sa fenêtre est ouverte. |
| `product_sale` | À la date de fin de promotion WooCommerce propre à chaque produit ciblé. Un produit qui n’en a pas n’affiche aucun compte à rebours. | Aucune : c’est le prix promo du produit qui s’applique. |

Les dates saisies sans fuseau horaire sont lues dans le fuseau horaire de votre site.

Un compte à rebours est refusé quand il n’a pas de vrai calendrier : un compte à rebours fixe sans fin, ou qui se termine avant de commencer ; une durée evergreen hors de l’intervalle de 1 minute à 30 jours ; une offre supérieure à 90 %. Une offre, comme le mode `product_sale`, doit cibler des produits ou des catégories choisis, et non toute la boutique.

:::note Comment les offres sont appliquées
Pour un compte à rebours **fixe**, le module écrit le prix promo et les dates de promotion sur chaque produit ciblé (jusqu’à 200) à l’ouverture de la fenêtre, puis remet en place le prix promo et les dates d’origine du produit à sa fermeture. Un produit déjà remisé par un autre compte à rebours est ignoré, jamais remisé deux fois, et les variations sont remisées une à une.

Pour un compte à rebours **evergreen**, le prix ne change que sur la boutique, pour le seul acheteur dont la fenêtre est ouverte : la page produit, le panier et la commande facturent donc le même montant. Un produit déjà en promotion à un prix plus bas garde ce prix.
:::

L’heure à laquelle un acheteur a vu pour la première fois un compte à rebours evergreen est conservée dans un cookie du navigateur et, s’il est connecté, sur son compte : ouvrir le site dans un autre navigateur ne relance donc pas le décompte.

## Champs d’un compte à rebours {#timer-fields}

| Champ | Valeurs |
| --- | --- |
| `name` | Obligatoire. |
| `status` | `active` ou `paused`. |
| `mode` | `fixed`, `evergreen` ou `product_sale`. |
| `starts_at`, `ends_at` | Dates ISO-8601 (comptes à rebours fixes). |
| `evergreen_minutes` | 1 à 43 200 (comptes à rebours evergreen). |
| `target_type`, `target_ids` | `all`, `products` ou `categories`, avec jusqu’à 200 identifiants. |
| `placements` | Un ou plusieurs parmi `product`, `shop`, `cart`. |
| `style` | `bar`, `badge`, `inline` ou `sticky`. |
| `heading` | 40 caractères au maximum. |
| `offer_percent` | 0 à 90. |
| `background_color`, `text_color` | Couleurs hexadécimales. |
| `show_stock` | Ajoute « Only N left in stock » quand le produit gère son stock et que celui-ci est bas. |
| `priority` | Quand plusieurs comptes à rebours visent le même emplacement, le plus petit nombre l’emporte. |

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_cdt_settings`.

| Clé | Valeur par défaut | Effet |
| --- | --- | --- |
| `show_on_product` | activé | Comptes à rebours sur la page produit. |
| `show_on_shop` | activé | Comptes à rebours dans la liste de la boutique et des catégories. |
| `show_on_cart` | désactivé | Comptes à rebours au-dessus du panier. |
| `evergreen_cookie_days` | `30` | Durée de vie du cookie de première vue (1 à 365 jours). |
| `stock_threshold` | `10` | La ligne de stock bas s’affiche quand le stock est égal ou inférieur à cette quantité (1 à 1 000). |

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes exigent un administrateur.

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| GET | `/countdown-timers` | Une page de comptes à rebours (50 par page au maximum). |
| POST | `/countdown-timers` | Crée un compte à rebours. |
| GET | `/countdown-timers/{id}` | Un compte à rebours. |
| PUT / PATCH / POST | `/countdown-timers/{id}` | Met à jour un compte à rebours. |
| DELETE | `/countdown-timers/{id}` | Supprime un compte à rebours. |
| GET | `/countdown-timers/{id}/coverage` | Chaque produit ciblé : sa date de fin de promotion, si l’offre est appliquée et s’il reçoit un compte à rebours. |
| GET | `/countdown-timers/settings` | Lit les réglages. |
| PUT / PATCH / POST | `/countdown-timers/settings` | Met à jour les réglages. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_countdown_timers` | Une ligne par compte à rebours : les champs ci-dessus, avec les heures stockées en UTC. |

Créée à l’activation du module et conservée à sa désactivation.

## Intégration à WooCommerce {#woocommerce-integration}

Le compte à rebours est rendu sur le serveur avec son heure de fin et le temps restant : il s’affiche donc correctement sans JavaScript. Un petit script le fait avancer chaque seconde, ou chaque minute quand le visiteur préfère limiter les animations, et ne se charge que sur les pages qui affichent un compte à rebours.

| Hook | Ajoute |
| --- | --- |
| `woocommerce_single_product_summary` | Le compte à rebours sur une page produit |
| `woocommerce_after_shop_loop_item_title` | Le compte à rebours dans la liste de la boutique |
| `woocommerce_before_cart` | Le compte à rebours au-dessus du panier |

:::caution Cache de page
Les comptes à rebours fixes ne craignent rien derrière un cache de page complète. Les comptes à rebours evergreen, si : une page mise en cache montrerait l’heure de fin d’un acheteur au suivant. Excluez de votre cache les pages qui affichent des comptes à rebours evergreen.
:::

## Limites des droits {#entitlement-limits}

Le droit est une autorisation unique, accordée ou non. Sans `countdown-timer`, le module reste verrouillé et rien de ce qui précède ne se charge.
