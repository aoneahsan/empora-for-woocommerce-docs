---
id: dropshipping
title: "Automatisation du dropshipping"
description: "Gestion des fournisseurs avec association des produits à leur fournisseur, transmission automatique des commandes par e-mail, API ou webhook, retour du suivi et bénéfice par commande."
keywords:
  - woocommerce dropshipping
  - supplier management
  - order forwarding
  - dropship tracking
format: md
---
## Présentation {#overview}

Le module Automatisation du dropshipping gère les fournisseurs qui exécutent les commandes d’une boutique. Un produit est associé à un fournisseur avec un coût ; quand une commande arrive, les lignes concernées sont transmises à ce fournisseur et suivies jusqu’à la livraison, et le numéro de suivi est reporté sur la commande WooCommerce.

Comme chaque association porte le **coût** du fournisseur, le module peut indiquer le **bénéfice** d’une commande (ce que le client a payé, face à ce que les fournisseurs ont facturé) : c’est le chiffre sur lequel se pilote réellement une boutique en dropshipping.

Les fournisseurs sont génériques, et non liés à une place de marché. Chacun a un mode de notification : **e-mail**, appel d’**API**, **webhook**, ou **manuel** pour un fournisseur qu’on appelle simplement au téléphone.

Il s’adresse aux boutiques dont le stock est conservé et expédié par quelqu’un d’autre.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `dropshipping` |
| Niveau | Premium |
| Clé de droit | `dropshipping` |
| Onglet d’administration | `dropshipping` |
| Option d’activation | `aiowc_module_enabled_dropshipping` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous et planifie ses tâches.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée.

## Réglages {#settings}

Stockés sous le préfixe `aiowc_ds_` et déclarés par l’API Settings de WordPress sur `admin_init`, en plus de la route REST des réglages.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `auto_forward` | `true` | Indique si les commandes sont transmises automatiquement aux fournisseurs. |
| `auto_forward_statuses` | `['processing']` | Les états de commande qui déclenchent la transmission. |
| `notify_supplier` | `true` | Indique si le fournisseur est prévenu. |
| `notification_method` | `email` | Le mode de notification par défaut pour un fournisseur qui n’en indique aucun. |
| `enable_inventory_sync` | `true` | Indique si le stock des fournisseurs est synchronisé. |
| `sync_interval` | `hourly` | La fréquence de cette synchronisation. |
| `low_stock_threshold` | `5` | Le niveau à partir duquel le stock d’un fournisseur est considéré comme bas. |
| `default_margin_type` | `percentage` | La façon d’exprimer la marge par défaut : un pourcentage ou un montant fixe. |
| `default_margin_value` | `20` | La marge par défaut, soit 20 % au-dessus du coût fournisseur, sauf si un produit la remplace. |
| `order_email_template` | `''` | Le modèle utilisé pour prévenir un fournisseur d’une commande. **Vide par défaut.** |
| `tracking_email_template` | `''` | Le modèle utilisé pour une mise à jour du suivi. **Vide par défaut.** |

Une marge peut aussi être définie par produit et remplacer `default_margin_value` ; le type et la valeur de la marge figurent sur l’association du produit comme dans ces valeurs par défaut.

## Fournisseurs {#suppliers}

| Champ | Signification |
| --- | --- |
| `name`, `email`, `phone`, `website` | Qui est le fournisseur et comment le joindre. |
| `api_url`, `api_key`, `api_secret` | Les identifiants d’un fournisseur notifié par API. **Voir les limites.** |
| `notification_method` | `email`, `api`, `webhook` ou `manual`. E-mail par défaut. |
| `webhook_url` | L’adresse où une notification par webhook est envoyée. |
| `default_shipping_method` | Son mode d’expédition habituel. |
| `processing_time_days` | Son délai de traitement, à partir duquel une estimation de livraison est construite. |
| Champs d’adresse | Le lieu d’où il expédie. |
| `notes`, `is_active` | Des notes internes, et l’indication qu’il est utilisé ou non. |

Proposer quatre modes de notification, dont `manual`, est un choix honnête : tous les fournisseurs n’ont pas d’API, et un module qui en supposerait une serait inutilisable avec la plupart des vrais fournisseurs.

## Transmission des commandes {#order-forwarding}

Quand l’état d’une commande change, le module examine ses lignes et crée une commande de dropshipping par fournisseur, avec le coût du fournisseur, la quantité et un état qui passe par `pending`, `sent`, `confirmed`, `processing`, `shipped`, `delivered`, et `cancelled` ou `failed`.

La transmission tourne aussi en tâche de fond, et peut être déclenchée pour une commande avec `POST /dropshipping/orders/{wc_order_id}/forward` : c’est ce dont se sert un administrateur quand un fournisseur a manqué une notification.

## Suivi {#tracking}

Une commande de dropshipping enregistre le numéro de suivi, son URL, le transporteur et l’heure d’expédition. Le suivi est reporté par `POST /dropshipping/orders/{id}/tracking` : la réponse d’un fournisseur atteint ainsi la commande WooCommerce et, par elle, le client.

## Bénéfice {#profit}

`GET /dropshipping/orders/{wc_order_id}/profit` calcule ce que la commande a rapporté : le paiement du client face aux coûts des fournisseurs. Comme le coût figure sur l’association et est copié sur la commande de dropshipping, le chiffre reflète ce que le fournisseur facturait **au moment de la commande**, et non ce qu’il facture aujourd’hui.

## Écran d’administration {#admin-screen}

L’onglet **Dropshipping** gère les fournisseurs et les associations de produits, liste les commandes de dropshipping avec leur état, transmet une commande, enregistre le suivi et affiche le bénéfice d’une commande. Le module ajoute aussi une boîte méta sur le produit pour l’associer à son fournisseur, une colonne dans la liste des commandes WooCommerce et un panneau sur l’écran de détail de la commande.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`, répondent avec l’enveloppe `{ success, data, message }` et exigent un administrateur.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/dropshipping/orders` | Toutes les commandes de dropshipping. | – |
| POST | `/dropshipping/orders/{wc_order_id}/forward` | Transmet une commande à ses fournisseurs. | `wc_order_id` |
| POST / PUT | `/dropshipping/orders/{id}/tracking` | Enregistre le suivi d’une commande de dropshipping. | `id`, `tracking_number` |
| GET | `/dropshipping/orders/{wc_order_id}/profit` | Le bénéfice d’une commande. | `wc_order_id` |
| GET | `/dropshipping/stats` | Totaux pour la vue d’ensemble de l’administration. | – |
| POST | `/dropshipping/sync-inventory` | Lance maintenant la synchronisation du stock. | – |
| GET / PATCH / PUT / DELETE | `/dropshipping/suppliers/{id}` | Gère un fournisseur. | `id` |
| GET / POST | `/dropshipping/suppliers` | Liste et ajoute des fournisseurs. | `name` |
| GET | `/dropshipping/products/{product_id}/mapping` | L’association d’un produit à son fournisseur. | `product_id` |
| POST / PUT | `/dropshipping/products/{product_id}/mapping` | Associe un produit à un fournisseur. | `product_id`, `supplier_id` |
| DELETE | `/dropshipping/products/{product_id}/mapping` | Supprime l’association. | `product_id` |
| GET | `/dropshipping/settings` | Lit les réglages. | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_order_status_changed` | Transmet les lignes de la commande à leurs fournisseurs. |
| `add_meta_boxes` | Ajoute la boîte d’association au fournisseur sur l’écran du produit. |
| `woocommerce_process_product_meta` | Enregistre cette association. |
| `woocommerce_admin_order_data_after_order_details` | Affiche l’état du dropshipping sur l’écran de commande. |
| `manage_shop_order_posts_custom_column` | Ajoute une colonne de dropshipping à la liste des commandes. |
| `admin_init` | Déclare les réglages. |
| `admin_notices` | Signale les problèmes dans l’administration. |

Le module n’enregistre aucun code court et n’affiche rien sur la boutique : le client ne voit jamais que sa commande a été expédiée en dropshipping, et c’est bien le but.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_dropship_suppliers` | Les fournisseurs : coordonnées, identifiants d’API, mode de notification et URL du webhook, expédition par défaut, délai de traitement, adresse, notes, indicateur d’activité. |
| `{prefix}aiowc_dropship_orders` | Une ligne par fournisseur et par commande : la commande et l’article WooCommerce, le fournisseur et son numéro de commande, le produit et la variation, la quantité, le coût et le total, l’état, le numéro de suivi, l’URL et le transporteur, l’heure d’expédition. |
| `{prefix}aiowc_dropship_products` | Les associations entre produits et fournisseurs, avec leur coût. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Travail |
| --- | --- |
| Tâche de transmission des commandes | Envoie les commandes de dropshipping en attente à leurs fournisseurs. |
| `aiowc_dropshipping_sync_inventory` | Actualise les niveaux de stock des fournisseurs. |

Les deux tournent sur Action Scheduler, dans le groupe propre au module ; la synchronisation démarre dix minutes après l’activation du module, pour ne pas entrer en concurrence avec elle.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

Le module ne déclenche aucun événement lié aux fournisseurs ou aux commandes : une intégration ne peut donc pas réagir à la transmission d’une commande ni à l’arrivée d’un numéro de suivi.

## Limites des droits {#entitlement-limits}

`dropshipping` est une autorisation accordée ou non, sans plafond sur les fournisseurs, les associations ou les commandes de dropshipping.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- Les clés et secrets d’API des fournisseurs sont **chiffrés au repos** (AES-256-GCM, avec une clé dérivée de l’`AUTH_KEY` du site). L’API REST ne les renvoie jamais (un fournisseur se relit avec les booléens `api_key_set` / `api_secret_set` à la place), et envoyer une valeur vide conserve celle qui est stockée au lieu de l’effacer. Un identifiant impossible à déchiffrer, parce que les clés du site ont changé ou que la ligne a été altérée, est refusé au lieu d’être utilisé, et le fournisseur apparaît comme n’ayant aucune intégration d’API.
- 🔴 Le chiffrement repose sur `AUTH_KEY`. **Changer cette constante rend illisibles tous les identifiants de fournisseurs stockés**, qu’il faut alors saisir à nouveau. C’est le même compromis que celui de l’identifiant de licence, et c’est pourquoi les clés de salage d’un site doivent être traitées comme une partie de sa sauvegarde, et non changées à la légère.
- **Aucune intégration de place de marché n’est livrée.** Le module fait de la gestion de fournisseurs générique : il n’y a pas d’importateur AliExpress, Spocket ou CJ, ni aucun import de produits. Les produits se créent dans WooCommerce comme d’habitude, puis s’associent à un fournisseur.
- **Des données client sont envoyées aux fournisseurs** quand une commande est transmise : au minimum une adresse de livraison, puisque c’est le fournisseur qui expédie le colis. C’est un transfert de données personnelles à un tiers, qui doit figurer dans la politique de confidentialité de la boutique.
- Aucun hook de cycle de vie n’est déclenché : une intégration ne peut donc observer ni la transmission ni le suivi sans interroger régulièrement les tables.
- Le bénéfice se calcule par commande. Il n’existe pas de rapport de marge pour toute la boutique.
- **Les deux modèles d’e-mail sont vides par défaut** : une boutique qui compte sur la notification par e-mail doit les renseigner avant d’activer la transmission automatique.
- Les réglages de marge décrivent la majoration prévue sur le coût fournisseur, mais le module ne fixe pas le prix des produits à partir d’eux : le prix de vente d’un produit se fixe dans WooCommerce comme d’habitude, et la marge sert aux rapports, pas au calcul de ce qui est facturé au client.
