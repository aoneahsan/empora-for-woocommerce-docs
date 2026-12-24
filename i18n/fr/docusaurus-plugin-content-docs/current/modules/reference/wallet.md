---
id: wallet
title: "Porte-monnaie : un solde rechargé par les clients"
sidebar_label: "Porte-monnaie"
description: "L’argent versé par le client : un solde rechargé par une commande, dépensé au paiement et qui peut expirer, avec un registre qui garde le solde après chaque mouvement."
keywords:
  - woocommerce wallet
  - store credit balance
  - customer top-up
  - credit ledger
format: md
---
## Présentation {#overview}

Le module Porte-monnaie donne à chaque client un solde qu’il peut recharger, dépenser au paiement et voir expirer. L’argent passe par un seul service, qui écrit en même temps la transaction et le solde qui en résulte : le registre porte donc toujours le solde produit par chaque mouvement.

Un client recharge son porte-monnaie en payant une commande WooCommerce que le module crée à cet effet ; quand cette commande est terminée, le crédit arrive. Au paiement, il peut cocher une case pour payer avec son solde, et un remboursement peut, en option, lui revenir sous forme de crédit plutôt que sur le moyen de paiement d’origine.

Il s’adresse aux boutiques qui proposent des soldes prépayés ou des systèmes de dépôt. Porte-monnaie contient l’argent versé par le client ; le module distinct [Avoir boutique](/modules/reference/store-credit) contient une valeur émise par la boutique, comme un geste commercial ou un avoir sur un retour. Les deux sont livrés avec l’extension, tiennent des registres séparés, et le paiement affiche un seul solde combiné, en dépensant d’abord l’avoir émis.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `wallet` |
| Niveau | Premium |
| Clé de droit | `wallet` |
| Onglet d’administration | `wallet`, dans **Fidélité et clients** |
| Option d’activation | `aiowc_module_enabled_wallet` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches. `registerHooks()` s’arrête tôt à deux endroits : quand la licence n’accorde pas `wallet`, puis quand `enable_wallet` est désactivé. Désactiver ce réglage retire donc entièrement de la requête les routes REST et tous les hooks.

À chaque requête, le module exécute aussi `WalletSchema::upgradeIfNeeded()` sur `init`, en priorité 5 : cette méthode met un ancien registre à niveau vers la version actuelle du schéma et complète rétroactivement les clés de référence.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_wal_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_wallet` | `true` | Interrupteur général. Désactivé : aucun hook, aucune route et aucune interface de porte-monnaie. |
| `min_top_up` | `5.0` | Le plus petit rechargement accepté ; un montant inférieur ne produit aucune commande. |
| `refund_as_credit` | `false` | Reverse un remboursement WooCommerce sur le porte-monnaie au lieu de le laisser à la passerelle. |
| `credit_expiry_days` | `365` | La durée de vie des montants crédités, utilisée quand une date d’expiration est fixée sur une transaction. |

## Idempotence {#idempotency}

Chaque transaction peut porter une `reference_key`, unique dans toute la table. `WalletService::credit()` refuse d’écrire une seconde transaction pour une clé qui existe déjà : c’est ce qui empêche un webhook répété ou un hook de commande déclenché à nouveau de créditer un client deux fois.

Les registres plus anciens, écrits avant cette colonne, sont complétés par la mise à niveau du schéma : la première ligne de chaque groupe `(type, source, source_ref)` reçoit la clé qu’elle aurait eue, et les lignes suivantes du même groupe (exactement les doublons que la clé sert à empêcher) sont marquées plutôt que supprimées, si bien qu’elles restent visibles dans le registre.

## Rechargements {#top-ups}

`TopUpService::createTopUpOrder()` crée une commande WooCommerce en attente qui porte une seule ligne de **frais** pour le montant, sans produit ni taxe, marquée avec `_aiowc_wallet_topup` et `_aiowc_wallet_topup_amount`. Le client la paie comme n’importe quelle autre commande. Sur `woocommerce_order_status_completed`, le service lit le marqueur et crédite le porte-monnaie, sous la clé `topup:order:{order_id}`, pour qu’une fin de commande déclenchée deux fois ne puisse pas créditer deux fois.

Un montant inférieur à `min_top_up` ne produit aucune commande.

## Dépenser son solde au paiement {#spending-at-checkout}

Un client connecté dont le solde est positif peut s’en servir pour régler tout ou partie d’une commande, sur le paiement classique comme sur le bloc de paiement. Au paiement, l’avoir boutique et l’argent du porte-monnaie forment un seul solde : **l’avoir boutique est utilisé en premier, puis le porte-monnaie**. Quand le solde couvre toute la commande, aucun moyen de paiement n’est nécessaire.

- **Paiement classique :** une case **Utiliser mon solde (disponible : …)** se trouve avant le bouton **Commander**, et les montants payés avec le solde sont listés avant le total de la commande.
- **Bloc de paiement :** une étape **Payer avec votre solde** se place entre les options de livraison et les options de paiement, et un groupe **Payé avec le solde** s’ajoute au récapitulatif de la commande. Quand seul Avoir boutique est activé, le client saisit un montant (ou utilise le raccourci « Utiliser … ») et l’applique ; un montant supérieur à ce que la commande autorise est refusé dès la saisie.

Un client non connecté voit « Connectez-vous pour utiliser votre solde ». Si le solde change pendant que le client passe commande, le montant est recalculé à la baisse, jamais à la hausse, et l’étape le signale avant que la commande soit passée.

Les écritures du registre pour le débit et l’enregistrement du règlement sur la commande sont validées ensemble : un paiement rejoué ou échoué ne peut donc pas dépenser le solde deux fois. L’autre registre est décrit dans [Avoir boutique](/modules/reference/store-credit).

### Commandes trop payées {#overpaid-orders}

Quand une commande payée en partie avec un solde est modifiée pour facturer moins, l’encadré **Payé avec le solde** de l’écran de la commande affiche le trop-perçu et sa raison, avec un bouton **Reverser … sur le solde du client**. La confirmation explique que la part du porte-monnaie est reversée en premier, puis l’avoir boutique, et affiche le résultat. Ensuite, l’encadré affiche **Déjà reversé** et ajoute une note à la commande. Annuler la commande, ou la rembourser entièrement, reverse automatiquement le reste. Si un reversement est impossible (par exemple parce que le module Porte-monnaie est désactivé), l’encadré le dit et rien ne change.

## Expiration et rappels {#expiry-and-reminders}

`ExpiryService` parcourt les crédits dont le `expires_at` est dépassé et les débite, en plafonnant chaque débit au solde actuel du porte-monnaie pour qu’il ne puisse pas devenir négatif, et en enregistrant le mouvement avec le type `expire`. Il compte ce qui a déjà expiré pour une référence, afin que le même crédit n’expire pas deux fois.

`RemindersJob` examine les 30 jours à venir, retient une ligne par client dont le solde est positif, et envoie par e-mail un rappel indiquant que du crédit va expirer.

## Écran d’administration {#admin-screen}

L’onglet **Porte-monnaie** ajuste le solde d’un client : un identifiant utilisateur, un montant dont **le signe détermine l’opération** (positif, il crédite ; négatif, il débite) et une raison. Un montant nul est refusé, tout comme un identifiant utilisateur nul, avec dans les deux cas le code `adjust_invalid`. La modification est enregistrée au nom de l’administrateur qui agit, sous la forme `admin:{id}`, et prend effet immédiatement ; il n’existe pas de route d’annulation, et une erreur se corrige donc en saisissant l’ajustement inverse.

**Vérifier le solde** lit le solde actuel de ce client et son historique paginé via `GET /wallet/admin/balance`, et la confirmation indique ensuite le solde avant et après. Quand le solde ne peut pas être lu, l’écran le dit, au lieu de laisser croire qu’il sait ce que produira l’ajustement.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/wallet/balance` | Le solde du client connecté. | Utilisateur connecté | – |
| GET | `/wallet/history` | Le registre du client connecté ; `page`, `per_page`, `type`. | Utilisateur connecté | – |
| POST | `/wallet/add` | Crée une commande de rechargement pour le client connecté et renvoie son URL de paiement. | Utilisateur connecté | `amount` |
| POST | `/wallet/spend` | Débite le porte-monnaie du client connecté, éventuellement pour un `order_id`. | Utilisateur connecté | `amount` |
| GET | `/wallet/admin/balance` | Le solde et l’historique paginé d’un client donné. `per_page` plafonné à 50. | `manage_woocommerce` | `user_id` |
| POST | `/wallet/{user_id}/adjust` | Crédite ou débite un client. Le signe de `amount` détermine l’opération. | `manage_woocommerce` | `user_id`, `amount` |
| GET / PATCH / PUT / POST | `/wallet/settings` | Lit et enregistre les réglages du module. | `manage_woocommerce` | – |

Les deux lectures côté client déterminent l’utilisateur à partir de `get_current_user_id()` : elles décrivent donc toujours l’appelant, jamais un autre client.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_review_order_after_payment` | Affiche la case « Utiliser mon solde (disponible : %s) » quand le solde est positif. |
| `woocommerce_checkout_order_processed` | Débite le porte-monnaie quand la case a été cochée. |
| `woocommerce_order_refunded` | Recrédite le remboursement sur le porte-monnaie quand `refund_as_credit` est activé. |
| `woocommerce_order_status_completed` | Crédite une commande de rechargement terminée. |
| `woocommerce_account_menu_items` | Ajoute **Porte-monnaie** à Mon compte, après l’entrée du tableau de bord. |
| `woocommerce_account_wallet_endpoint` | Affiche la page du porte-monnaie : solde, historique et formulaire de rechargement. |
| `template_redirect` | Traite l’envoi du formulaire de rechargement, protégé par un nonce vérifié. |
| `init` | Enregistre le point de terminaison de compte `wallet` et exécute la mise à niveau du schéma. |

Le **code court** `[aiowc_wallet_balance]` affiche le solde du client connecté.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_wallets` | Une ligne par client : solde, cumul des crédits et des débits, indicateur de verrouillage. Unique par identifiant utilisateur. |
| `{prefix}aiowc_wallet_transactions` | Chaque mouvement : montant, solde résultant, type, source et référence de la source, clé de référence unique, description, expiration. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_wallet_expire_credits` | tous les jours | Fait expirer les crédits dont la date est passée, dans la limite du solde actuel. |
| `aiowc_wallet_reminders` | toutes les semaines | Écrit aux clients dont le crédit expire dans les 30 jours, une fois par client. |

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_wallet_credited` | Un porte-monnaie est crédité, avec l’utilisateur, le montant, le nouveau solde et le type. |
| `aiowc_wallet_debited` | Un porte-monnaie est débité, avec les mêmes arguments. |

## Limites des droits {#entitlement-limits}

`wallet` est une autorisation accordée ou non, sans plafond sur les soldes ni sur les transactions. Les limites chiffrées sont des réglages de la boutique (le rechargement minimal et la durée de validité), plus le plafond de 50 lignes par page sur les deux lectures paginées.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif. Sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- **Aucun prestataire de paiement n’intervient dans un rechargement en dehors de WooCommerce lui-même.** Le module crée une commande avec une ligne de frais ; c’est la passerelle déjà en place dans la boutique qui encaisse le paiement.
- Il n’existe pas de liste des porte-monnaie dans l’administration : la lecture côté administrateur se fait client par client, par identifiant, et trouver qui détient un solde suppose donc de connaître déjà l’identifiant utilisateur.
- Il n’existe pas de route d’annulation pour un ajustement ; les corrections se font en saisissant le montant inverse.
- Un ajustement refusé répond `adjust_invalid` aussi bien pour un montant nul que pour un identifiant utilisateur nul : l’appelant ne peut pas savoir lequel était faux.
