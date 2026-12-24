---
id: google-shopping-feed
title: "Flux Google Shopping"
description: "Un flux de produits public avec GTIN, MPN, marque et catégorie Google par produit, correspondances de catégories, validation du flux et synchronisation facultative par la Content API."
keywords:
  - google shopping feed
  - product feed xml
  - gtin mpn
  - merchant feed
format: md
---
## Présentation {#overview}

Le module Flux Google Shopping génère un flux de produits à une URL publique que Google Merchant Center, ou tout autre service qui lit un flux de produits, peut récupérer à intervalles réguliers. C’est la plus simple des deux façons de faire entrer un catalogue dans Google, et elle ne demande pas d’OAuth.

Les produits portent les identifiants dont un flux shopping a besoin : **GTIN**, **MPN**, marque et catégorie de produits Google, modifiables produit par produit depuis l’onglet Inventaire de WooCommerce. Une table de correspondances traduit les catégories et les valeurs de la boutique en celles de Google.

Un produit peut être exclu du flux individuellement, et chaque produit enregistre sa dernière synchronisation et l’erreur rencontrée.

Le module peut aussi envoyer directement à la Content API quand on lui donne un identifiant marchand et un jeton d’accès ; voir toutefois les limites sur la façon dont ce jeton est stocké.

Il s’adresse aux boutiques qui veulent un flux shopping sans connexion OAuth.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `google-shopping-feed` |
| Niveau | Premium |
| Clé de droit | `google-shopping-feed` |
| Onglet d’administration | `google-shopping-feed` |
| Option d’activation | `aiowc_module_enabled_google-shopping-feed` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches.

`registerHooks()` s’arrête tôt quand la licence n’accorde pas `google-shopping-feed`.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_gs_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `auto_sync` | `false` | Indique si les produits sont envoyés automatiquement à l’API. **Désactivé par défaut.** |
| `include_variations` | `true` | Indique si les variations apparaissent comme des articles distincts. |
| `exclude_out_of_stock` | `true` | Indique si les produits en rupture de stock sont laissés de côté. **Activé par défaut.** |
| `default_brand` | `''` | La marque utilisée quand un produit n’en a pas. |
| `default_condition` | `new` | L’état déclaré pour les articles. |
| `default_google_category` | `''` | La catégorie utilisée quand un produit n’en a pas. |
| `merchant_id` | `''` | Le compte Merchant Center, pour la synchronisation par API. |
| `access_token` | `''` | Le jeton d’API. **Voir les limites plus bas.** |
| `feed_url` | `''` | L’adresse où le flux généré est servi. |
| `feed_name` | `aiowc-google-shopping` | Le nom du flux. |

## Données par produit {#per-product-data}

Chaque produit peut porter ses propres identifiants de flux, modifiables depuis l’onglet **Inventaire** de l’écran produit de WooCommerce :

| Champ | Signification |
| --- | --- |
| `gtin` | Le code article international (Global Trade Item Number). |
| `mpn` | La référence fabricant (Manufacturer Part Number). |
| `brand` | Remplace `default_brand`. |
| `google_category` | Remplace `default_google_category`. |
| `is_excluded` | Exclut le produit du flux. |
| `last_synced_at`, `last_error` | Quand il a été envoyé pour la dernière fois, et ce qui a échoué. |

Placer ces champs dans l’onglet Inventaire plutôt que sur un écran séparé permet de les modifier là où se trouve le SKU, c’est-à-dire là où travaille déjà la personne qui tient à jour les identifiants des produits.

## Le flux public {#the-public-feed}

Le flux est servi par une route publique limitée en débit, et par un gestionnaire côté boutique accroché à `template_redirect` avec sa propre variable de requête : le flux a ainsi une URL propre que Google peut interroger, et pas seulement un chemin REST.

Comme le flux est public, tout ce qu’il contient l’est aussi : titres des produits, prix, disponibilité et identifiants ci-dessus. C’est le principe d’un flux shopping, mais il vaut la peine d’utiliser `is_excluded` à bon escient pour les produits qui ne doivent pas y figurer.

## Validation {#validation}

`POST /feeds/validate` vérifie le flux au regard des exigences avant que Google ne le fasse : c’est ainsi qu’une boutique repère un GTIN manquant ou une catégorie sans correspondance sans attendre un refus de Merchant Center.

## Écran d’administration {#admin-screen}

L’onglet **Flux Google Shopping** liste les produits du flux et modifie leurs identifiants, gère les correspondances de catégories et de valeurs, génère le flux, lance une synchronisation, valide le flux et affiche les journaux d’exécution.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/feeds/google-shopping` | Le flux généré. | Publique, avec limite de débit | – |
| POST | `/feeds/generate` | Régénère le flux tout de suite. | `manage_woocommerce` | – |
| POST | `/feeds/sync` | Envoie à la Content API. | `manage_woocommerce` | – |
| POST | `/feeds/validate` | Recherche les problèmes du flux. | `manage_woocommerce` | – |
| GET | `/feeds/products` | Les produits et leurs identifiants de flux. | `manage_woocommerce` | – |
| PATCH | `/feeds/products/{product_id}` | Modifie les identifiants d’un produit. | `manage_woocommerce` | `product_id` |
| GET | `/feeds/mappings` | Les correspondances d’un type donné. | `manage_woocommerce` | `type` |
| POST | `/feeds/mappings` | Crée une correspondance. | `manage_woocommerce` | `type`, `local_value`, `mapped_value` |
| DELETE | `/feeds/mappings/{id}` | Supprime une correspondance. | `manage_woocommerce` | `id` |
| GET | `/feeds/logs` | Les générations et synchronisations passées. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/feeds/settings` | Lit et enregistre les réglages du module. | `manage_woocommerce` | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_product_options_inventory_product_data` | Ajoute les champs d’identifiants du flux à l’onglet Inventaire. |
| `woocommerce_process_product_meta` | Les enregistre quand le produit est enregistré. |
| `init`, `query_vars`, `template_redirect` | Sert le flux à sa propre URL. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_feed_products` | Les données de flux par produit : GTIN, MPN, marque, catégorie Google, indicateur d’exclusion, dernière synchronisation et dernière erreur. |
| `{prefix}aiowc_feed_mappings` | Les correspondances de valeurs : le type de correspondance, la valeur locale et sa traduction. |
| `{prefix}aiowc_feed_logs` | Chaque passage : type, état, message, nombre de produits, durée et horaires. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_feeds_regenerate` | toutes les heures | Reconstruit le fichier du flux. |
| `aiowc_feeds_sync_google` | tous les jours | Envoie à la Content API, quand c’est configuré. |

Les deux tournent sur WP-Cron, décalées l’une par rapport à l’autre.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

Le module ne déclenche aucun événement de flux ou de synchronisation : une intégration ne peut donc observer ni la régénération d’un flux ni l’échec d’une synchronisation.

## Limites des droits {#entitlement-limits}

`google-shopping-feed` est une autorisation accordée ou non, sans plafond sur les produits, les correspondances ou les lignes de journal.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- Le jeton d’accès à la Content API est **chiffré au repos** (AES-256-GCM, avec une clé dérivée de l’`AUTH_KEY` du site) et n’est jamais renvoyé par une lecture des réglages : il apparaît à la place sous la forme du booléen `access_token_set`. Un jeton écrit en clair par une version antérieure passe sous forme chiffrée à sa première lecture. Un jeton impossible à déchiffrer, parce que les clés du site ont changé, est refusé au lieu d’être utilisé : la synchronisation signale des identifiants manquants au lieu d’envoyer un jeton bearer corrompu.
- 🔴 Le chiffrement repose sur `AUTH_KEY`. **Changer cette constante rend le jeton stocké illisible**, et il faut alors le coller à nouveau.
- Il n’y a pas de flux OAuth ici : `access_token` doit être obtenu ailleurs puis collé, et rien ne le renouvelle. La synchronisation par API s’arrête donc quand le jeton expire, et l’échec apparaît comme une erreur de synchronisation, et non comme un avis d’expiration.
- **Un second module, qui recoupe celui-ci, envoie aussi des produits à Google** : [Google Listings & Ads](/modules/reference/google-listings-ads). Utiliser les deux, c’est avoir deux ensembles d’associations de produits et deux calendriers de synchronisation pour le même compte Merchant Center. Une boutique doit en choisir un.
- Aucun événement de flux ou de synchronisation n’est déclenché : les échecs ne se voient qu’en lisant les journaux.
- Le flux est public par conception ; il n’existe pas d’URL de flux signée ou à jeton pour une boutique qui préférerait ne pas publier son catalogue ouvertement.
