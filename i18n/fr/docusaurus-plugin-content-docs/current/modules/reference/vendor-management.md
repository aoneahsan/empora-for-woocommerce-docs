---
id: vendor-management
title: "Gestion des vendeurs"
description: "Transformez une boutique en place de marché : les vendeurs possèdent des produits, les commandes se répartissent en lignes par vendeur, la commission est calculée à la fin de la commande, et un administrateur gère les versements."
keywords:
  - woocommerce marketplace
  - multi vendor
  - vendor commission
  - vendor payouts
format: md
---
## Présentation {#overview}

Le module Gestion des vendeurs transforme une boutique unique en place de marché. Les vendeurs possèdent des produits, une commande est répartie en lignes par vendeur au moment où elle est passée, la commission est calculée quand la commande est terminée, et le solde dû est réglé par des versements qu’un administrateur ouvre puis marque comme effectués.

Chaque vendeur dispose d’une page boutique publique à l’adresse `/vendor/{slug}/`, d’une page **Tableau de bord vendeur** dans Mon compte et d’une ligne « Vendu par » sur ses produits. Les candidatures peuvent être recueillies par un code court et approuvées par un administrateur.

Il s’adresse aux boutiques qui vendent le stock d’autres personnes. Les mouvements d’argent sont enregistrés, pas exécutés : le module ouvre un versement, enregistre une référence de transaction et le marque comme effectué ou échoué ; aucun prestataire de paiement n’est fourni avec lui.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `vendor_management` |
| Niveau | Premium |
| Clé de droit | `vendor_management` |
| Onglet d’administration | `vendors`, dans **Opérations** |
| Option d’activation | `aiowc_module_enabled_vendor_management` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les cinq tables ci-dessous, enregistre les valeurs par défaut, ajoute le rôle `aiowc_vendor`, planifie les deux tâches et signale que les règles de réécriture doivent être régénérées au prochain `init`. Le désactiver annule la planification des tâches.

## Le rôle de vendeur {#the-vendor-role}

`onEnable()` ajoute un rôle WordPress `aiowc_vendor` doté de `read`, `edit_products`, `delete_products` et `upload_files`, et explicitement **sans** `publish_products`, `edit_posts`, `delete_posts` ni `view_woocommerce_reports`. Un vendeur peut donc rédiger et modifier des produits, mais pas les publier : c’est ce qui donne tout son sens à l’approbation.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_vm_settings` ; les anciennes options par clé sont migrées à la première lecture.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_registration` | `true` | Accepte les candidatures de vendeurs. |
| `registration_approval` | `true` | Un nouveau vendeur arrive avec l’état `pending` et doit être approuvé. |
| `default_commission_rate` | `10` | La commission appliquée quand un vendeur ou un produit n’a pas de taux propre. |
| `commission_type` | `percentage` | `percentage`, `fixed` ou `tiered`. |
| `minimum_payout_amount` | `50` | Un vendeur dont le solde est inférieur à ce montant est ignoré par le cycle de versement. |
| `payout_schedule` | `monthly` | `weekly`, `biweekly` ou `monthly` : le moment où la tâche de versement s’estime due. |
| `auto_approve_products` | `false` | Lu quand un produit est attribué, mais les deux branches donnent le même résultat (voir [Limites connues](#known-gaps)). |
| `vendor_dashboard_page` | `0` | L’identifiant de la page qui contient le code court du tableau de bord. |
| `enable_vendor_ratings` | `true` | Stocké, mais rien n’enregistre de note (voir [Limites connues](#known-gaps)). |
| `show_vendor_on_product` | `true` | Affiche la ligne « Vendu par » sur la page produit. |
| `vendor_store_page_enabled` | `true` | Sert l’archive boutique `/vendor/{slug}/`. |

Les deux derniers sont lus une seule fois, à l’enregistrement des hooks : en désactiver un signifie que les hooks correspondants ne sont jamais attachés.

## Écran d’administration {#admin-screen}

L’onglet **Gestion multivendeur** tient en un seul écran, avec deux tableaux.

**Vendeurs** liste tous les vendeurs avec leur boutique, leur taux de commission, leurs gains en attente et leur état, et propose les actions approuver, suspendre, ouvrir un versement et retirer, ainsi qu’une boîte de dialogue **Ajouter un vendeur** qui demande un e-mail, un nom de contact, un nom de boutique et un taux de commission facultatif.

**Versements en attente** liste les versements ouverts et reçoit une référence de transaction pour en marquer un comme effectué, ou le marque comme échoué.

## Déroulement d’une commande {#order-flow}

1. **`woocommerce_checkout_order_processed`** : la commande est répartie en une ligne de commande vendeur par article appartenant à un vendeur.
2. **`woocommerce_order_status_completed`** : la répartition est relancée (elle est idempotente), puis la commission de chaque ligne en attente est calculée. Le montant de la commission et le gain du vendeur sont écrits sur la ligne et dans la table des commissions, et les totaux du vendeur sont mis à jour.
3. **Rapprochement** : la tâche horaire parcourt jusqu’à 100 lignes encore en attente, consulte chaque commande, et soit calcule la ligne (commande terminée), soit l’annule (commande annulée, remboursée, échouée ou mise à la corbeille). L’annulation reprend les gains déjà crédités et marque les lignes comme annulées, en laissant de côté tout ce qui a déjà été versé.

L’annulation ne passe que par ce passage horaire. Aucun hook ne réagit à `woocommerce_order_status_cancelled` ni à `_refunded` : la commission d’une commande annulée est donc reprise au rapprochement suivant, et non immédiatement.

## Versements {#payouts}

`createPayout()` ouvre un versement pour le solde non payé d’un vendeur. `runPayoutCycle()` parcourt les vendeurs dont le solde atteint au moins `minimum_payout_amount`, en ignorant ceux qui ont déjà un versement en attente, et ouvre un versement pour chacun. Un versement est ensuite marqué comme effectué avec une référence de transaction, ou comme échoué avec une note ; dans les deux cas, l’administrateur qui agit et l’heure sont enregistrés.

La tâche de versement est planifiée chaque jour, mais n’agit que lorsque `payout_schedule` indique qu’elle est due, en se comparant à la dernière exécution, dans le fuseau horaire du site.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`. Les routes CRUD des vendeurs répondent **sans enveloppe**, avec les données brutes ; les autres utilisent `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/vendors` | Liste les vendeurs ; filtres `status`, `search`, `page`, `per_page`. | `manage_woocommerce` | – |
| POST | `/vendors` | Crée un vendeur. | `manage_woocommerce` | `store_name` |
| GET | `/vendors/{id}` | Lit un vendeur. | `manage_woocommerce` | `id` |
| PUT / PATCH / POST | `/vendors/{id}` | Met à jour un vendeur. | `manage_woocommerce` | `id` |
| DELETE | `/vendors/{id}` | Supprime un vendeur. | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/status` | Définit l’état d’un vendeur : c’est ainsi qu’une candidature est approuvée ou suspendue. | `manage_woocommerce` | `id`, `status` |
| GET | `/vendors/{id}/products` | Les produits attribués à un vendeur. | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/products` | Attribue un produit, éventuellement avec son propre taux et son propre type de commission. | `manage_woocommerce` | `id`, `product_id` |
| DELETE | `/vendors/{id}/products/{product_id}` | Retire l’attribution d’un produit. | `manage_woocommerce` | `id`, `product_id` |
| GET | `/vendors/{id}/orders` | Les lignes de commande d’un vendeur. | `manage_woocommerce` | `id` |
| GET | `/vendors/{id}/payouts` | Les versements d’un vendeur. | `manage_woocommerce` | `id` |
| POST | `/vendors/{id}/payouts` | Ouvre un versement pour un vendeur. | `manage_woocommerce` | `id` |
| GET | `/vendors/payouts` | Tous les versements ; filtres `status`, `vendor_id`, `page`, `per_page`. | `manage_woocommerce` | – |
| POST | `/vendors/payouts/{id}/complete` | Marque un versement comme effectué, avec un `transaction_id`. | `manage_woocommerce` | `id` |
| POST | `/vendors/payouts/{id}/fail` | Marque un versement comme échoué, avec des `notes`. | `manage_woocommerce` | `id` |
| GET | `/vendors/settings` | Lit les réglages ci-dessus. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/vendors/settings` | Met à jour les réglages ci-dessus. | `manage_woocommerce` | – |
| GET | `/vendors/me` | Les données du tableau de bord du vendeur connecté. | Utilisateur connecté | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_checkout_order_processed` | 10 | Répartit la commande en lignes par vendeur. |
| `woocommerce_order_status_completed` | 10 | Calcule la commission des lignes en attente de cette commande. |
| `woocommerce_single_product_summary` | 7 | Affiche la ligne « Vendu par » (quand `show_vendor_on_product` est activé). |
| `woocommerce_account_menu_items` | 10 | Ajoute **Tableau de bord vendeur** à Mon compte. |
| `woocommerce_account_vendor-dashboard_endpoint` | 10 | Affiche le tableau de bord dans Mon compte. |
| `template_redirect` | 10 | Traite une candidature de vendeur envoyée. |
| `pre_get_posts` / `posts_join` | 10 | Limite l’archive `/vendor/{slug}/` aux produits de ce vendeur. |
| `woocommerce_archive_description` | 10 | Affiche l’en-tête de la boutique sur cette archive. |
| `init` | 10 | Enregistre le point de terminaison du compte et les deux règles de réécriture `/vendor/{slug}/`. |

**Codes courts**

| Code court | Affiche |
| --- | --- |
| `[empora_vendor_dashboard]` | Le tableau de bord du vendeur connecté. |
| `[empora_vendor_register]` | Le formulaire de candidature vendeur. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_vendors` | Le vendeur : identifiant utilisateur, nom et slug de la boutique, description, logo et bannière, taux et type de commission, état, totaux cumulés des ventes et des gains, note, moyen de paiement et ses détails, adresse, téléphone, liens vers les réseaux sociaux. Unique par identifiant utilisateur et par slug de boutique. |
| `{prefix}aiowc_vendor_products` | Quels produits appartiennent à quel vendeur, avec une commission facultative par produit. |
| `{prefix}aiowc_vendor_orders` | Une ligne par vendeur et par article de commande : quantité, total de la ligne, montant de la commission, gain du vendeur, état, état de la commission, identifiant du versement. |
| `{prefix}aiowc_vendor_payouts` | Les versements : montant, moyen de paiement, détails, identifiant de transaction, état, notes, qui l’a traité et quand. |
| `{prefix}aiowc_vendor_commissions` | L’enregistrement de commission derrière chaque ligne : taux, type, montant, gain, état, identifiant du versement, dates de calcul et de paiement. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_vendor_commissions_reconcile` | toutes les heures | Calcule ou annule jusqu’à 100 lignes de commande en attente que les hooks en direct ont manquées. |
| `aiowc_vendor_payouts_process` | tous les jours | Lance le cycle de versement quand `payout_schedule` indique qu’il est dû, et enregistre l’heure d’exécution. |

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_vendor_registered` | Une fiche vendeur est créée, avec son état. |
| `aiowc_vendor_status_changed` | Un vendeur change d’état. |
| `aiowc_vendor_commission_calculated` | La commission d’une ligne est calculée. |
| `aiowc_vendor_payout_created` | Un versement est ouvert. |
| `aiowc_vendor_payout_completed` | Un versement est marqué comme effectué. |
| `aiowc_vendor_payout_failed` | Un versement est marqué comme échoué. |

## Limites des droits {#entitlement-limits}

`vendor_management` est une autorisation accordée ou non, sans plafond sur les vendeurs, les produits ou les versements. Les limites chiffrées sont des réglages de la boutique et des constantes : le montant minimal de versement, le calendrier des versements et le lot de rapprochement de 100 lignes.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif. Sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- **Aucun paiement n’est exécuté.** Marquer un versement comme effectué enregistre une référence de transaction fournie par un administrateur ; rien n’est envoyé à un prestataire de paiement.
- `commission_type` accepte `tiered`, et les fiches vendeur et produit portent chacune un type, mais il n’existe pas de table de paliers : un taux par paliers n’a nulle part où définir ses tranches.
- Il n’y a pas d’écran d’administration pour attribuer des produits aux vendeurs, ni pour parcourir les lignes de commande d’un vendeur ; les deux ne passent que par REST.
- **Les notes des vendeurs ne sont jamais enregistrées.** `enable_vendor_ratings` est un réglage, la ligne du vendeur a `rating_average` et `rating_count`, et `VendorRepository::updateRating()` existe, mais rien ne l’appelle, et aucune route ni aucun écran ne recueille de note.
- **`auto_approve_products` n’a aucun effet.** Dans `VendorService::assignProduct()`, les deux branches de son opérateur ternaire produisent `'active'` : un produit attribué est donc actif dans tous les cas (`includes/Modules/VendorManagement/Service/VendorService.php:305`).
