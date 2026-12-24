---
id: barcode
title: "Codes-barres et références (SKU)"
description: "Enregistrez un code-barres sur chaque produit et variation WooCommerce, créez en arrière-plan ceux qui manquent et retrouvez un produit à partir d’un code scanné."
keywords:
  - woocommerce barcode
  - sku management
  - barcode lookup
  - product labels
format: md
---
## Présentation {#overview}

Le module Codes-barres et références (SKU) attribue à chaque produit et à chaque variation une valeur de code-barres stockée, génère en arrière-plan celles qui manquent, retrouve un produit à partir d’un code scanné et construit les données d’une étiquette à imprimer.

Il s’adresse aux boutiques qui préparent et emballent elles-mêmes leurs commandes et veulent un code qu’elles peuvent scanner pour retrouver un produit. Le module stocke et résout des _valeurs_ de codes-barres ; dessiner les barres et imprimer la planche reste à la charge de l’application cliente qui exploite les données d’impression.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `barcode` |
| Niveau | Premium |
| Clé de droit | `barcode` |
| Onglet d’administration | `barcode`, dans **Opérations** |
| Option d’activation | `aiowc_module_enabled_barcode` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée sa table, enregistre les valeurs par défaut et planifie la tâche de génération des codes manquants ; le désactiver annule la planification de cette tâche.

## Symbologies prises en charge {#supported-symbologies}

| Valeur | Symbologie |
| --- | --- |
| `code128` | Code 128. Généré à partir d’un préfixe, d’une base numérique et d’un suffixe alphanumérique aléatoire. |
| `ean13` | EAN-13, construit avec un préfixe pseudo-aléatoire de 200 à 299 (la plage réservée à l’usage interne) et une clé de contrôle. |
| `upc-a` | UPC-A, construit à partir de la base avec une clé de contrôle. |
| `code39` | Code 39, la base plus un suffixe alphanumérique aléatoire. |

Les valeurs EAN-13 et UPC-A générées sont des codes internes : elles sont bien formées et portent une clé de contrôle valide, mais elles ne sont pas enregistrées auprès de GS1 et ne peuvent pas servir d’identifiants commerciaux en dehors de la boutique.

La génération est idempotente. Si le produit ou la variation a déjà une ligne, sa valeur existante est renvoyée telle quelle. Une nouvelle valeur qui entre en collision avec une ligne existante est reconstruite, jusqu’à cinq tentatives.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_bc_settings` ; les anciennes options par clé `aiowc_bc_<key>` sont migrées à la première lecture.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_barcodes` | `true` | Lu et écrit par les routes des réglages, et affiché dans le formulaire d’administration. |
| `barcode_type` | `code128` | Symbologie utilisée quand un code-barres est généré depuis la page produit, en masse ou par la tâche. |
| `auto_generate` | `true` | Indique si la tâche en arrière-plan complète les codes-barres manquants. |
| `include_variations` | `true` | Indique si la tâche génère aussi des codes pour les variations d’un produit variable. |

`enable_barcodes` est stocké et renvoyé, mais aucun chemin de code ne le lit : le champ du produit, les routes REST et la tâche fonctionnent tous quelle que soit sa valeur. Pour l’instant, le désactiver ne désactive rien.

## Écran d’administration {#admin-screen}

L’onglet **Codes-barres** contient trois cartes :

- **Réglages** : un formulaire pour les quatre réglages ci-dessus, validé dans le navigateur et enregistré par la route des réglages.
- **Générer pour un produit** : génère et stocke un code-barres pour un produit ou une variation.
- **Rechercher un code** : retrouve le produit auquel correspond un code.

## Écran de modification du produit {#product-edit-screen}

Dans le panneau des données produit de WooCommerce, le module ajoute à l’onglet **Inventaire** une liste de types de code-barres et un champ pour la valeur, avec un bouton Générer à côté du champ. La valeur est limitée à 64 caractères, et l’enregistrement vérifie son propre nonce.

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_product_options_inventory_product_data` | Affiche les champs du type et de la valeur du code-barres. |
| `woocommerce_process_product_meta` | Enregistre le code-barres envoyé. |

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et exigent `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie. Le module n’a aucune route publique : un scan est une action authentifiée de l’équipe, pas une action d’acheteur.

| Méthode | Chemin | Description | Arguments requis |
| --- | --- | --- | --- |
| POST | `/barcodes/generate` | Génère et stocke un code-barres ; accepte `variation_id` et `type`. | `product_id` |
| GET | `/barcodes/lookup` | Trouve un code-barres par `sku` ou par `value`. | – |
| POST | `/barcodes/scan` | Résout un code scanné en son produit, sa variation, son SKU, son nom et son état de stock. | `value` |
| POST | `/barcodes/print` | Construit les données d’une étiquette ; `layout` vaut `4x6`, `2x1`, `3x2` ou `a4-sheet`, et `4x6` par défaut. | `ids` |
| GET | `/barcodes/settings` | Lit les réglages ci-dessus. | – |
| PUT / PATCH / POST | `/barcodes/settings` | Met à jour les réglages ci-dessus. | – |

`POST /barcodes/print` renvoie la mise en page choisie et, pour chaque identifiant demandé, la valeur du code-barres, son type, le nom du produit et le SKU. Il ne renvoie ni image ni PDF.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_barcodes` | Une ligne par produit ou variation : la valeur du code-barres, son type et les identifiants propriétaires. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Fréquence | Travail |
| --- | --- | --- |
| `aiowc_barcodes_generate_missing` | Quotidien | S’arrête aussitôt quand `auto_generate` est désactivé. Sinon, génère des codes pour un maximum de 200 produits qui n’en ont pas et, quand `include_variations` est activé, pour un maximum de 200 variations par produit variable. Les échecs sont journalisés, pas remontés. |

## Limites des droits {#entitlement-limits}

`barcode` est une autorisation accordée ou non, sans quota par code. La seule borne est la taille de lot de la tâche : 200 par passage.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand sa table manque ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.
