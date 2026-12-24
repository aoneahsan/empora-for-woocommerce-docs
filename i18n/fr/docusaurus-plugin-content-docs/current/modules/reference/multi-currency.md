---
id: multi-currency
title: "Multidevise : vos prix en d’autres monnaies"
sidebar_label: "Multidevise"
description: "Vendez en plusieurs devises avec des taux mis à jour à heures fixes, un arrondi et une marge par devise, des prix fixes par produit, la géolocalisation et des limites par passerelle."
keywords:
  - woocommerce multi currency
  - currency switcher
  - exchange rates
  - geolocation currency
format: md
---
## Présentation {#overview}

Le module Multidevise permet à une boutique d’afficher ses prix et d’encaisser des paiements dans plusieurs devises. Une devise est une ligne enregistrée qui porte son symbole, son format, son taux de change, son arrondi et une majoration facultative, et le module convertit les prix partout où WooCommerce en affiche un.

La conversion n’est qu’une partie de la fonctionnalité. Une devise peut être **détectée** d’après la localisation du visiteur et changée par le client, un **prix fixe** peut remplacer la conversion pour un produit donné dans une devise donnée, les passerelles de paiement peuvent être restreintes par devise, et la devise choisie se retrouve dans les données structurées et l’URL canonique, pour que les moteurs de recherche ne voient pas une devise et les clients une autre.

Les taux proviennent d’un fournisseur de taux de change selon un calendrier, et chaque récupération est conservée dans une table d’historique.

Il s’adresse aux boutiques qui vendent au-delà de leurs frontières.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `multi_currency` |
| Niveau | Premium |
| Clé de droit | `multi_currency` |
| Onglet d’administration | `multi-currency` |
| Option d’activation | `aiowc_module_enabled_multi_currency` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous et planifie les tâches de mise à jour des taux et de nettoyage de l’historique.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée avant de l’appeler.

## Réglages {#settings}

Stockés sous le préfixe `aiowc_mc_`. Le réglage qui compte le plus est `rate_provider`, qui vaut **`open_exchange_rates`** par défaut.

## Devises {#currencies}

| Champ | Signification |
| --- | --- |
| `code`, `name`, `symbol` | La devise, son nom et le signe qui la représente. |
| `symbol_position` | `left`, `right`, `left_space` ou `right_space`. |
| `decimal_separator`, `thousand_separator`, `decimals` | Le format des montants. |
| `exchange_rate`, `rate_updated_at` | Le taux par rapport à la devise de base, avec dix décimales, et la date à laquelle il a été fixé. |
| `is_default`, `is_enabled`, `priority` | Quelle devise sert de base, lesquelles sont proposées, et dans quel ordre. |
| `rounding_type`, `rounding_value` | `none`, `up`, `down` ou `nearest`, et le pas de l’arrondi. |
| `pricing_markup` | Un pourcentage ajouté à la conversion, pour couvrir le coût de la vente à l’étranger. |
| `flag_emoji` | Le drapeau affiché dans le sélecteur. |

Ce sont l’arrondi et la majoration qui font d’une conversion brute un prix de vente présentable : un montant converti de 18,47 peut s’afficher à 18,99 au lieu du résultat exact du calcul.

## Taux de change {#exchange-rates}

Deux fournisseurs sont implémentés : **Open Exchange Rates** (par défaut) et **ExchangeRate-API**.

🔴 **Les deux exigent une clé d’API, et l’extension n’en fournit aucune.** Un fournisseur se déclare non configuré tant que sa clé est vide : sans clé, la mise à jour planifiée ne récupère donc rien. Ce n’est pas un état d’échec, car le module fonctionne toujours : un taux peut être saisi à la main pour chaque devise par `PUT /multi-currency/rates/{currency}` ou depuis l’écran d’administration. Ce qu’une boutique n’obtient pas sans clé, ce sont les mises à jour **automatiques** des taux.

Chaque taux récupéré est écrit dans une table d’historique avec son fournisseur et son horodatage : une conversion passée peut donc être expliquée. L’historique est élagué par sa propre tâche.

## Prix fixes {#fixed-prices}

La conversion peut être remplacée par produit et par devise : une ligne de prix fixe porte un prix normal, un prix promo et la période de promotion pour un produit ou une variation dans une devise. Quand un prix fixe existe, il est utilisé à la place de la conversion : c’est ainsi qu’une boutique affiche un prix local rond plutôt qu’un prix converti.

## Passerelles de paiement {#payment-gateways}

Les passerelles peuvent être configurées par devise, et `woocommerce_available_payment_gateways` est filtré en conséquence : une passerelle qui ne peut pas encaisser dans la devise choisie n’est donc pas proposée, au lieu d’échouer à la dernière étape du paiement.

## Détection et changement de devise {#detection-and-switching}

La devise du client est conservée dans un cookie valable 30 jours. Elle peut être détectée d’après sa localisation, lui être suggérée ou être changée explicitement, chaque cas s’appuyant sur sa propre route publique. Un sélecteur de devise est disponible sous forme de widget et avec le code court `[aiowc_currency_switcher]`.

## Gestion du SEO {#seo-handling}

Le module se greffe sur `get_canonical_url`, `woocommerce_structured_data_product`, ainsi que sur `wpseo_canonical` et `wpseo_sitemap_entry` de Yoast. Le but est qu’un robot d’indexation voie une seule page canonique avec des données structurées cohérentes, et non un prix différent à chaque visite.

## Écran d’administration {#admin-screen}

L’onglet **Multidevise** gère les devises (création, modification, actions groupées, choix de la devise par défaut), affiche une vue d’ensemble, liste les fournisseurs de taux et l’état de leur configuration, permet de saisir un taux à la main, déclenche une mise à jour des taux, affiche l’historique des taux par devise, gère les prix fixes par produit et configure la disponibilité des passerelles par devise.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

### Routes d’administration (`manage_woocommerce`) {#administrator-routes--manage_woocommerce}

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| GET / POST | `/multi-currency/currencies` | Liste et crée des devises. |
| GET / PATCH / PUT / POST / DELETE | `/multi-currency/currencies/{id}` | Gère une devise. |
| POST | `/multi-currency/currencies/{id}/set-default` | Fait d’une devise la devise de base. |
| POST | `/multi-currency/currencies/bulk` | Agit sur plusieurs devises à la fois. |
| GET | `/multi-currency/overview` | Résumé de la configuration. |
| GET | `/multi-currency/providers` | Les fournisseurs de taux, et si chacun est configuré. |
| PATCH / PUT / POST | `/multi-currency/rates/{currency}` | Saisit un taux à la main. |
| GET | `/multi-currency/rates/history` | Les taux passés d’une devise. |
| POST | `/multi-currency/rates/update` | Récupère les taux tout de suite. |
| GET / POST | `/multi-currency/products/{product_id}/prices` | Lit et définit les prix fixes. |
| DELETE | `/multi-currency/products/{product_id}/prices/{currency}` | Supprime un prix fixe. |
| GET | `/multi-currency/gateways` | La disponibilité des passerelles par devise. |
| PATCH / PUT / POST | `/multi-currency/gateways/{gateway_id}` | Définit le mode d’une passerelle. |
| GET / PATCH / PUT / POST | `/multi-currency/settings` | Lit et enregistre les réglages. |

### Routes de la boutique (publiques, avec limite de débit) {#storefront-routes--public-rate-limited}

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| GET | `/public/currencies` | Les devises proposées. |
| GET | `/public/currency` | La devise actuelle du visiteur. |
| POST | `/public/currency/switch` | Change de devise (`code`). |
| POST | `/public/currency/detect` | Détecte une devise d’après la localisation. |
| GET | `/public/currency/suggest` | En suggère une sans changer de devise. |
| GET | `/public/currency/gateways` | Les passerelles qui fonctionnent dans la devise actuelle. |
| GET | `/public/convert` | Convertit un prix (`price`). |
| POST | `/public/convert/batch` | Convertit plusieurs prix à la fois (`prices`). |

La route par lot existe pour qu’une page de catalogue fasse ses conversions en une seule requête, et non en une requête par produit.

## Intégration à WooCommerce {#woocommerce-integration}

| Domaine | Hooks |
| --- | --- |
| Devise | `woocommerce_currency`, `woocommerce_currency_symbol`, `wc_price_args` |
| Prix des produits | `woocommerce_product_get_price`, `_get_regular_price`, `_get_sale_price`, les trois équivalents `product_variation_get_*`, `woocommerce_variation_prices`, `woocommerce_get_variation_prices_hash` |
| Affichage | `woocommerce_get_price_html`, `woocommerce_cart_item_price`, `_cart_item_subtotal` |
| Panier | `woocommerce_before_calculate_totals`, `woocommerce_before_cart`, `woocommerce_add_to_cart_fragments`, `woocommerce_widget_shopping_cart_before_buttons` |
| Paiement | `woocommerce_before_checkout_form`, `_checkout_process`, `_checkout_create_order`, `_checkout_order_created` |
| Passerelles | `woocommerce_available_payment_gateways` |
| Livraison | `woocommerce_package_rates` |
| Coupons | `woocommerce_coupon_get_amount` |
| Commande | `woocommerce_admin_order_data_after_billing_address`, `woocommerce_email_order_meta_fields` |
| SEO | `get_canonical_url`, `woocommerce_structured_data_product`, `wpseo_canonical`, `wpseo_sitemap_entry` |
| Autres | `widgets_init`, `wp_head`, `wp_enqueue_scripts`, `wp_ajax_aiowc_get_mini_cart` et son pendant `nopriv` |

Le filtre d’**empreinte** des prix des variations compte : sans lui, WooCommerce mettrait en cache les prix des variations d’une seule devise et les servirait à tout le monde.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_currencies` | Les devises : code, nom, symbole et sa position, séparateurs et décimales, taux et date à laquelle il a été fixé, indicateurs par défaut et d’activation, priorité, arrondi, majoration, drapeau. |
| `{prefix}aiowc_exchange_rate_history` | Chaque taux récupéré : la devise, la base, le taux, le fournisseur et la date. |
| `{prefix}aiowc_currency_fixed_prices` | Les prix imposés par produit et par devise : prix normal, prix promo et période de promotion. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Travail |
| --- | --- |
| `aiowc_multi_currency_rate_update` | Récupère les taux auprès du fournisseur configuré. |
| `aiowc_multi_currency_history_cleanup` | Élague l’historique des taux. |

Elles tournent sur Action Scheduler. Le module enregistre son propre jeu d’intervalles (toutes les heures, deux fois par jour, tous les jours et toutes les semaines) : la fréquence de mise à jour est donc un choix de la boutique, et non une valeur figée.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Rôle |
| --- | --- |
| `aiowc_currency_changed` | Le visiteur a changé de devise. |
| `aiowc_multi_currency_order_created` | Une commande a été créée, avec la devise dans laquelle elle a été passée. |
| `aiowc_mini_cart_fragments` | Filtre : ajuste les fragments du mini-panier que le module actualise. |
| `aiowc_track_event`, `aiowc_capture_error` | Cycle de vie du module et erreurs interceptées. |

Ce module **fournit** aussi `aiowc_get_enabled_currencies` et `aiowc_get_exchange_rate`, que [Cartes cadeaux et avoirs](/modules/reference/gift-cards) lit pour fixer le prix d’une carte dans la devise du client.

## Limites des droits {#entitlement-limits}

`multi_currency` est une autorisation accordée ou non, sans plafond sur le nombre de devises, de taux ou de prix fixes.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- **Les mises à jour automatiques des taux exigent une clé d’API pour l’un des deux fournisseurs, et aucune n’est fournie.** Sans clé, la tâche planifiée ne récupère rien et les taux restent à leur dernière valeur, sans aucun signal. Saisissez les taux à la main, ou ajoutez une clé. Le point de terminaison qui liste les fournisseurs indique lesquels sont configurés : c’est donc vérifiable.
- Le module filtre les prix des produits avec les mêmes hooks WooCommerce que les deux modules de tarification. Utiliser Multidevise avec [Prix dynamiques](/modules/reference/dynamic-pricing) ou [Règles de prix dynamiques](/modules/reference/dynamic-pricing-rules), c’est faire ajuster un même prix par plusieurs filtres, avec un résultat qui dépend de l’ordre des filtres.
- La majoration et la règle d’arrondi se règlent par devise, et non par produit ou par catégorie : une boutique ne peut donc pas majorer uniquement les articles dont l’expédition à l’étranger coûte cher.
- L’historique des taux est élagué selon un calendrier, sans réglage de conservation proposé avec les autres options de devise.
