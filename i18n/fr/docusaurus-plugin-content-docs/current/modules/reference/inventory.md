---
id: inventory
title: "Gestion avancée des stocks"
description: "Comptez le stock WooCommerce par emplacement et non par produit, déplacez-le entre emplacements par des transferts consignés et gardez un journal d’audit de chaque modification."
keywords:
  - woocommerce multi location stock
  - inventory transfers
  - stock audit log
  - low stock alerts
format: md
---
## Présentation {#overview}

Le module Gestion avancée des stocks compte le stock par emplacement, et pas seulement par produit. Une boutique qui garde sa marchandise à plusieurs endroits (un magasin et un entrepôt, plusieurs succursales) obtient un niveau de stock par emplacement, des transferts qui déplacent le stock de l’un à l’autre avec leur propre cycle de vie, un journal d’audit qui consigne chaque modification avec sa raison, et un e-mail quotidien d’alerte de stock faible.

C’est un module premium. Activez-le depuis **Empora → Modules** dès que votre licence inclut `inventory` ; son activation crée ses trois tables et initialise ses réglages.

Pour trouver un produit en scannant sa boîte, ajoutez [Codes-barres et références (SKU)](/modules/reference/barcode). Il garde un code par produit ou variation et retrouve le produit à partir d’un scan.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `inventory` |
| Niveau | Premium |
| Clé de droit | `inventory` |
| Onglet d’administration | `inventory`, dans **Opérations** |
| Option d’activation | `aiowc_module_enabled_inventory` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_iv_settings`. Le préfixe a été renommé, car l’ancien entrait en collision avec le stockage du module de facturation ; sur les installations existantes, les options enregistrées clé par clé sont recopiées lors de la première requête qui suit la mise à jour.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_multi_location` | `true` | Compte le stock par emplacement. |
| `enable_transfers` | `true` | Autorise les transferts de stock entre emplacements. |
| `enable_audit_log` | `true` | Consigne chaque modification de stock. |
| `enable_low_stock_alerts` | `true` | Envoie l’e-mail de stock faible. |
| `low_stock_threshold` | `5` | Un produit est en stock faible à cette quantité ou en dessous. |
| `alert_email` | e-mail de l’administrateur du site | Destinataire de l’e-mail de stock faible. |
| `show_location_stock` | `false` | Affiche le stock par emplacement sur la page produit. |
| `show_stock_status_label` | `true` | Affiche un badge de stock dans les listes de produits de la boutique. |
| `enable_auto_sync` | `true` | Autorise l’exécution de la tâche de synchronisation. |
| `sync_interval` | `hourly` | `hourly`, `twicedaily` ou `daily` ; toute autre valeur revient au rythme horaire. |

## Écran d’administration {#admin-screen}

L’onglet **Inventaire** contient cinq sous-onglets, dont celui qui est ouvert est conservé dans l’URL : **Vue d’ensemble**, **Emplacements**, **Journaux d’audit**, **Transferts** et **Réglages**. Tous les cinq appellent les routes ci-dessous.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Enregistrées par `InventoryRest` sur `rest_api_init` et répertoriées dans le fichier de contrat REST. Chacune passe par le contrôle de permission partagé `manage_woocommerce`, qui vérifie aussi le nonce REST pour les requêtes authentifiées par cookie. Contrairement à la plupart des routes de l’extension, celles-ci renvoient leurs données telles quelles, sans l’enveloppe de réponse partagée : voir [Limites connues](#known-gaps).

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/inventory/summary` | Les chiffres de la vue d’ensemble. | – |
| GET | `/inventory/locations` | Liste les emplacements ; accepte `active_only`. | – |
| POST | `/inventory/locations` | Crée un emplacement ; accepte une adresse, un contact, `is_default`, `is_active`, `priority`. | `name` |
| GET | `/inventory/locations/{id}` | Lit un emplacement. | `id` |
| PUT | `/inventory/locations/{id}` | Met à jour un emplacement. | `id` |
| DELETE | `/inventory/locations/{id}` | Supprime un emplacement. | `id` |
| GET | `/inventory/logs` | Le journal d’audit ; accepte `product_id`, `location_id`, `change_type`, `start_date`, `end_date`, `limit`, `offset`. | – |
| POST | `/inventory/sync` | Lance maintenant la synchronisation du stock. | – |
| GET | `/inventory/low-stock` | Les produits à un seuil donné ou en dessous ; accepte `threshold`, `limit`. | – |
| POST | `/inventory/products/{product_id}/adjust` | Ajuste le stock ; accepte `reason` et `location_id`. | `product_id`, `quantity` |
| GET | `/inventory/products/{product_id}/history` | L’historique de stock d’un produit ; accepte `limit`. | `product_id` |
| GET | `/inventory/transfers` | Liste les transferts ; accepte `status`, `limit`, `offset`. | – |
| POST | `/inventory/transfers` | Crée un transfert ; accepte `notes`. | `from_location_id`, `to_location_id`, `product_id`, `quantity` |
| GET | `/inventory/transfers/{id}` | Lit un transfert. | `id` |
| POST | `/inventory/transfers/{id}/ship` | Fait passer un transfert en transit. | `id` |
| POST | `/inventory/transfers/{id}/complete` | Termine un transfert. | `id` |
| POST | `/inventory/transfers/{id}/cancel` | Annule un transfert ; accepte `reason`. | `id` |
| GET | `/inventory/settings` | Lit les réglages ci-dessus. | – |
| POST | `/inventory/settings` | Met à jour les réglages ci-dessus. | – |

Un transfert passe par les états `pending`, `in_transit`, `completed` et `cancelled` ; seul un transfert en attente ou en transit peut être annulé.

## Intégration à WooCommerce {#woocommerce-integration}

Attachés par `registerHooks()` quand le module est activé et que la licence l’accorde.

| Hook | Rôle |
| --- | --- |
| `woocommerce_product_set_stock` | Consigne une modification de stock. |
| `woocommerce_variation_set_stock` | Consigne une modification du stock d’une variation. |
| `woocommerce_order_status_changed` | Consigne le mouvement de stock causé par un changement d’état de commande. |
| `admin_init` | Enregistre les réglages. |
| `woocommerce_get_stock_html` | Remplace le message de stock. |
| `woocommerce_after_add_to_cart_form` | Affiche le stock par emplacement. |
| `woocommerce_before_shop_loop_item_title` | Affiche un badge de stock dans les listes de produits. |
| `manage_product_posts_columns` et `manage_product_posts_custom_column` | Ajoute une colonne de stock à la liste des produits. |
| `wp_enqueue_scripts` | Charge les scripts et les styles de l’affichage du stock. |

## Schéma de base de données {#database-schema}

Créées par `Schema/DatabaseSchema.php` quand le module est activé.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_inventory_locations` | Les emplacements : nom, code, adresse, contact, indicateur par défaut, indicateur d’activité, priorité. |
| `{prefix}aiowc_inventory_logs` | Les modifications de stock, avec le produit, l’emplacement, le type de modification et la raison. |
| `{prefix}aiowc_inventory_transfers` | Les transferts entre emplacements, avec leur état. |

## Tâches en arrière-plan {#background-jobs}

Planifiées à l’activation du module et déprogrammées à sa désactivation.

| Hook | Fréquence | Rôle |
| --- | --- | --- |
| `aiowc_inventory_low_stock_alerts` | Tous les jours | Envoie par e-mail à `alert_email` jusqu’à 100 produits en stock faible. S’arrête aussitôt si `enable_low_stock_alerts` est désactivé. |
| `aiowc_inventory_stock_sync` | Selon `sync_interval` | Vérifie les niveaux de stock et traite les transferts en souffrance. S’arrête aussitôt si `enable_auto_sync` est désactivé. |
| `aiowc_inventory_cleanup` | Tous les jours | Supprime les lignes du journal de plus de 90 jours, ainsi que les transferts terminés ou annulés de plus de 180 jours. Ces deux durées sont fixées dans la tâche. |

## Limites des droits {#entitlement-limits}

Le droit est une simple autorisation accordée ou non : sans `inventory`, le module reste verrouillé, et tant qu’il manque, rien de ce qui précède n’est chargé. Rien dans le code n’applique de quota côté licence aux emplacements, aux transferts ou aux lignes du journal.

## Limites connues {#known-gaps}

Les routes REST du module répondent avec les seules données, là où le reste de l’extension place chaque réponse dans une enveloppe partagée. Un client qui lit ces points de terminaison doit s’attendre au corps brut.

Désactiver le module déprogramme ses tâches, mais laisse en place ses trois tables et leurs lignes : l’historique du stock survit donc à un module désactivé puis réactivé.
