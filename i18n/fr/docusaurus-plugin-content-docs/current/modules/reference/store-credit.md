---
id: store-credit
title: "Avoir boutique : un solde accordé par la boutique"
sidebar_label: "Avoir boutique"
description: "Un solde offert par la boutique, geste commercial ou avoir de retour, tenu dans son propre registre et dépensé au paiement avant l’argent que le client a lui-même versé."
keywords:
  - woocommerce store credit
  - customer balance
  - credit ledger
  - goodwill credit
format: md
---
## Présentation {#overview}

Le module Avoir boutique conserve, pour chaque client, un solde émis par la **boutique** : geste commercial, dédommagement, promotion ou valeur d’un retour. À côté se trouve un registre des transactions, où l’on ne fait qu’ajouter des lignes. L’avoir est crédité ou débité par un seul service, qui écrit en même temps la transaction et le solde qui en résulte : chaque mouvement porte ainsi le solde qu’il a produit.

L’argent que le client verse lui-même relève de [Porte-monnaie](/modules/reference/wallet), tenu séparément ; au paiement, c’est cet avoir-ci qui est dépensé en premier.

C’est un module premium. Activez-le dans **Empora → Modules** dès que votre licence inclut `store_credit` ; l’activation crée ses deux tables, écrit les réglages par défaut et planifie la tâche d’expiration.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `store_credit` |
| Niveau | Premium |
| Clé de droit | `store_credit` |
| Onglet d’administration | `store-credit`, dans **Prix et promotions** |
| Option d’activation | `aiowc_module_enabled_store_credit` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

## L’avoir boutique et le porte-monnaie, deux registres distincts {#store-credit-and-wallet-are-two-ledgers}

Les deux modules sont livrés avec l’extension, et une boutique peut utiliser l’un, l’autre ou les deux.

- **Porte-monnaie** contient l’argent versé par le **client** : un rechargement qu’il a fait lui-même.
- **Avoir boutique** contient une valeur émise par la **boutique**. L’acheteur ne l’a jamais payée.

Chacun garde ses propres tables et son propre registre, car ce n’est pas le même argent et un comptable doit pouvoir les distinguer. Ce qu’ils ont en commun, c’est le moment de la dépense : le paiement présente au client **un seul solde combiné**, et la commande doit établir, en une seule décision, d’où vient l’argent.

:::note L’avoir émis est dépensé en premier
Quand un client paie avec son solde, l’avoir boutique est entamé avant le porte-monnaie. L’avoir émis est une dette de la boutique envers le client et porte souvent une date d’expiration ; l’argent du porte-monnaie appartient au client et n’expire pas. Dépenser l’argent du client pendant que l’avoir émis approche de son expiration serait faire les choses à l’envers.
:::

Une utilisation partielle est un résultat normal, pas un échec : un client qui dispose de 5,00 d’avoir pour une commande de 30,00 règle les 25,00 restants avec son moyen de paiement habituel. Aucun des deux registres ne peut passer sous zéro : chaque débit est plafonné au solde de son propre registre.

Comme l’un ou l’autre module peut être désactivé, chaque lecture de solde est protégée deux fois : le module doit être présent **et** activé. Un registre absent compte pour zéro au lieu de provoquer une erreur. L’autre moitié est décrite dans [Porte-monnaie](/modules/reference/wallet).

## Ce que fait le module {#what-the-module-does}

`StoreCreditService` implémente : la lecture d’un compte d’avoir, la lecture d’un solde, l’ajout d’avoir, la déduction d’avoir, l’application d’un avoir à une commande, le remboursement d’un avoir sur une commande, l’ajustement par un administrateur (enregistré avec l’identifiant de l’administrateur qui l’a fait), le traitement des expirations, l’historique des transactions, et un calcul au paiement qui détermine quelle part du total de la commande l’avoir du client peut couvrir.

## L’unique registre de l’avoir boutique {#the-one-store-credit-ledger}

Le module Avoir boutique gère l’avoir boutique pour toute l’extension. [Coupons intelligents avancés](/modules/reference/smart-coupons-advanced) et [Cartes cadeaux et avoirs](/modules/reference/gift-cards) tenaient autrefois leurs propres soldes d’avoir ; ils lisent et écrivent désormais dans ce registre via `StoreCreditLedger` :

| Opération | Effet |
| --- | --- |
| `credit(user, amount, key, …)` | Ajoute de la valeur. Une nouvelle tentative avec la même clé n’écrit rien. |
| `debit(user, amount, key, …)` | Dépense de la valeur. Même règle. |
| `balance(user)` | Ce que le client détient à cet instant. |

La **clé d’idempotence** provient de l’événement à l’origine de l’écriture (par exemple `smart_coupons:redeem:order:123`). Elle est vérifiée avant l’écriture et garantie par un index unique : un hook déclenché deux fois, une tâche relancée ou une migration exécutée deux fois n’enregistrent l’argent qu’une seule fois.

Le registre est **prêt** dès que ce module a été activé dans sa version actuelle et que ses tables portent la colonne de clé. À partir de là, les deux autres modules l’utilisent, même si Avoir boutique est désactivé ensuite : les soldes déjà transférés ici ne sont donc jamais dépensés deux fois. Leurs anciens soldes y sont transférés une seule fois : celui d’un client la première fois que son solde est lu, les autres par lots limités, lors du chargement des pages d’administration. Les anciennes lignes sont remises à zéro par un débit enregistré, jamais supprimées ; une carte cadeau dans une autre devise que celle de la boutique n’est pas transférée et reste une carte utilisable.

:::note Si Avoir boutique n’a jamais été activé
Coupons intelligents avancés et Cartes cadeaux gardent leurs propres enregistrements. Les soldes restent utilisables mais ne sont pas combinés, et chaque module le signale par un avis d’administration sur l’écran Empora et sur le tableau de bord. Activer Avoir boutique les transfère dans ce registre.
:::

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_storecredit_settings` et écrits à l’activation du module : un interrupteur pour le paiement, un montant minimal à appliquer, un pourcentage maximal de la commande que l’avoir peut couvrir, des interrupteurs d’affichage pour le compte et l’en-tête, une durée de validité en jours, le paiement partiel, un e-mail de solde, et l’autorisation ou non d’un solde négatif.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Enregistrés par `StoreCreditRest::register_routes()` sur `rest_api_init`. Les routes clients lisent le solde du client connecté ; les autres exigent un administrateur.

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| GET | `/store-credit/wallet` | Le solde du client connecté. |
| GET | `/store-credit/transactions` | Le registre du client connecté. |
| GET | `/store-credit/checkout-info` | Le montant d’avoir applicable à un total de commande donné. |
| POST | `/store-credit/apply` | Applique de l’avoir à une commande. |
| GET | `/store-credit/overview` | Les totaux de la vue d’ensemble d’administration. |
| GET | `/store-credit/users` | Les clients qui ont un solde. |
| GET | `/store-credit/users/{user_id}` | Le compte d’avoir d’un client, lu par un administrateur. |
| POST | `/store-credit/adjust` | Ajuste le solde d’un client. |
| POST | `/store-credit/bulk-adjust` | Ajuste plusieurs clients à la fois. |
| GET | `/store-credit/reconciliation` | Soldes qui ne correspondent pas à leur registre. |
| POST | `/store-credit/orders/{id}/return-overpayment` | Restitue l’avoir prélevé au-delà du total d’une commande. |
| GET | `/store-credit/recent-transactions` | Les mouvements les plus récents du registre, tous clients confondus. |
| GET | `/store-credit/settings` | Lit les réglages. |
| PUT / PATCH / POST | `/store-credit/settings` | Met à jour les réglages. |

## Schéma de base de données {#database-schema}

Créées par `Schema/DatabaseSchema.php` à l’activation du module.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_store_credit` | Une ligne par client : solde, cumul des crédits et des débits, devise, indicateur d’activité. |
| `{prefix}aiowc_credit_transactions` | Chaque mouvement : montant, type, référence, solde résultant, description, identifiant de l’administrateur, expiration, clé d’idempotence (unique). |

## Intégration à WooCommerce {#woocommerce-integration}

`CreditDisplayHandler` ajoute un bandeau de solde au panier et au paiement, une page **Avoir boutique** dans Mon compte, une option d’avoir dans le récapitulatif de la commande au paiement, et l’avoir utilisé dans les e-mails de commande et sur la page de détail de la commande. Chaque groupe dépend de son propre réglage d’affichage.

| Hook | Ajoute |
| --- | --- |
| `woocommerce_before_cart` | Le bandeau de solde sur le panier |
| `woocommerce_before_checkout_form` | Le bandeau de solde sur le paiement |
| `woocommerce_account_menu_items` | L’entrée **Avoir boutique** dans Mon compte |
| `woocommerce_account_store-credit_endpoint` | La page d’avoir de Mon compte |
| `woocommerce_review_order_before_payment` | L’option d’avoir dans le récapitulatif de la commande |
| `woocommerce_email_order_meta` | L’avoir utilisé, dans les e-mails de commande |
| `woocommerce_order_details_after_order_table` | L’avoir utilisé, sur la page de détail de la commande |

### Régler avec l’avoir boutique au paiement {#paying-from-store-credit-at-checkout}

L’avoir boutique peut régler tout ou partie d’une commande, sur le paiement classique comme sur le bloc de paiement, en complément du porte-monnaie quand les deux sont activés (l’avoir boutique est utilisé en premier). Les étapes du paiement, le recalcul du montant quand un solde change et la restitution d’un trop-perçu sont décrits dans [Porte-monnaie → Dépenser son solde au paiement](/modules/reference/wallet#spending-at-checkout).

La page d’administration **Avoir boutique** conserve son avis « Certaines commandes sont à vérifier », désormais sous forme de liste, avec un nombre par ligne et un lien **Afficher ces commandes** : retours encore dus, trop-perçus en suspens, et commandes issues de versions antérieures, qui restent en l’état.

## Tâches en arrière-plan {#background-jobs}

`CreditExpiryJob` (`aiowc_store_credit_expiry`) fait expirer l’avoir selon une planification ; cette planification est annulée quand le module est désactivé.

## Limites des droits {#entitlement-limits}

Le droit est une simple autorisation accordée ou non : sans `store_credit`, le module reste verrouillé, et tant qu’il manque, rien de ce qui précède ne se charge. La licence n’applique aucun quota par client ni par solde.
