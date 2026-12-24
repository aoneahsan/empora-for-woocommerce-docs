---
id: payments-hub
title: "Centre de paiements : payer en plusieurs fois"
sidebar_label: "Centre de paiements"
description: "Une passerelle de paiement fractionné qui découpe une commande en échéances planifiées, avec des règles d’éligibilité, des messages promotionnels et un journal des événements par échéancier."
keywords:
  - woocommerce bnpl
  - buy now pay later
  - installment payments
  - payment plans
format: md
---
## Présentation {#overview}

Le module Centre de paiements ajoute à WooCommerce une passerelle de **paiement fractionné** (BNPL). Au paiement, un client éligible peut fractionner une commande en échéances (quatre par défaut, toutes les deux semaines), et le module crée un échéancier, planifie les échéances et les suit jusqu’à leur règlement complet ou jusqu’au défaut de paiement.

Autour de la passerelle se trouvent les éléments dont une offre BNPL a besoin : des **règles d’éligibilité** qui décident à qui elle est proposée, des **messages promotionnels** affichés sur la page produit et dans le panier pour que l’option soit visible avant le paiement, et un journal de chaque événement survenu sur un échéancier.

🔴 **Lisez la section *Encaissement* ci-dessous avant d’activer ce module sur une boutique en production.** La planification des échéanciers est complète ; le prélèvement des échéances qui suivent la première ne l’est pas, et le module est livré avec le mode test activé.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `payments_hub` |
| Niveau | Premium |
| Clé de droit | `payments_hub` |
| Onglet d’administration | `payments-hub` |
| Option d’activation | `aiowc_module_enabled_payments_hub` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |
| Passerelle | Enregistrée par `woocommerce_payment_gateways` |

`registerHooks()` enregistre les routes REST et la passerelle, puis **s’arrête tôt si le module n’est pas activé** : la passerelle est donc enregistrée auprès de WooCommerce même quand le module est désactivé, contrairement aux gestionnaires côté boutique et aux tâches.

## Réglages {#settings}

Les réglages sont lus et enregistrés par `GET`/`PUT /payments-hub/settings`. Celui qui compte le plus est **`testMode`, qui vaut `true` par défaut**.

Les identifiants de la passerelle sont conservés à part, via `/payments-hub/credentials`, avec une route d’état qui indique s’ils sont présents sans les renvoyer.

## L’échéancier {#the-plan}

| Champ | Signification |
| --- | --- |
| `plan_id` | L’identifiant de l’échéancier. |
| `total_amount` | Le total de la commande à répartir. |
| `installment_amount` | Le montant de chaque échéance. |
| `installments_count` | Le nombre d’échéances. **Quatre par défaut.** |
| `installments_paid` | Le nombre d’échéances enregistrées comme payées. |
| `payment_frequency` | `weekly`, `biweekly` ou `monthly`. Toutes les deux semaines par défaut. |
| `status` | `active`, `completed`, `cancelled` ou `defaulted`. |
| `next_payment_date` | La date à laquelle la prochaine échéance est due. |

Chaque échéance a sa propre ligne, avec une date d’échéance, une date de paiement, un état `pending`, `paid`, `failed` ou `refunded`, un nombre de nouvelles tentatives, la dernière erreur et l’identifiant de transaction de la passerelle.

## Éligibilité {#eligibility}

Les règles d’éligibilité décident à quels clients et à quels paniers les échéances sont proposées, par exemple à partir d’un montant de commande minimal. `POST /payments-hub/eligibility/test` évalue un cas hypothétique au regard des règles en vigueur : une boutique peut ainsi vérifier que l’offre apparaît là où elle le souhaite avant qu’un client ne la rencontre.

## Encaissement {#taking-payment}

C’est la partie à comprendre avant la mise en production.

**La création de l’échéancier fonctionne.** Au paiement, la passerelle construit l’échéancier, planifie chaque échéance et l’enregistre.

**Le prélèvement d’une échéance suit l’un de trois chemins**, et celui par défaut n’encaisse pas d’argent :

1. **Le mode test, par défaut.** `testMode` est livré à `true`, et en mode test chaque prélèvement réussit immédiatement avec un identifiant généré `test_…`. Rien n’est envoyé à une passerelle.
2. **Un filtre s’en charge.** `aiowc_bnpl_process_gateway_payment` est le véritable point d’intégration. Une boutique qui implémente ce filtre peut prélever le jeton enregistré via sa propre passerelle et renvoyer le résultat, et c’est ce résultat qui est utilisé.
3. 🔴 **Pas de filtre, mode test désactivé : le repli.** Le module vérifie que la passerelle de la commande existe et prend en charge la tokenisation, puis **ajoute une note de commande, génère un identifiant de transaction fictif, déclenche `aiowc_bnpl_installment_charged` et renvoie un succès.** Il n’appelle **pas** la passerelle. L’échéance est marquée `paid`, le compteur avance et l’échéancier finit par se terminer, **sans qu’aucun argent ne soit encaissé après le premier paiement.**

Le code source ne s’en cache pas : le chemin de prélèvement y est commenté comme simulé.

**Ce que le module fait correctement autour de ce manque** mérite d’être dit, car cela montre que la pièce manquante est bien l’appel de prélèvement, et non la conception qui l’entoure. Le jeton de paiement enregistré est retrouvé dans les métadonnées de la commande, résolu par `WC_Payment_Tokens` et **vérifié comme appartenant au client de la commande** avant toute utilisation : la gestion des jetons est donc saine. La prise en charge de la tokenisation par la passerelle est vérifiée. La tuyauterie est en place ; c’est l’appel qui fait circuler l’argent qui manque.

**Avant d’activer ce module sur une boutique en production**, implémentez `aiowc_bnpl_process_gateway_payment` pour votre passerelle, ou ne présentez pas le paiement en échéances comme moyen de paiement.

## Écran d’administration {#admin-screen}

L’onglet **Centre de paiements** affiche une vue d’ensemble et les transactions, ouvre un échéancier avec ses échéances, gère les identifiants et les réglages, modifie et teste les règles d’éligibilité, configure les messages promotionnels, liste les passerelles disponibles, affiche le journal des événements et lance une transaction de test.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`, répondent avec l’enveloppe `{ success, data, message }` et exigent `manage_woocommerce`.

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| GET | `/payments-hub/overview` | Nombre d’échéanciers et totaux. |
| GET | `/payments-hub/transactions` | Tous les échéanciers. |
| GET | `/payments-hub/transactions/{id}` | Un échéancier avec ses échéances. |
| GET / PUT | `/payments-hub/settings` | Lit et enregistre les réglages. |
| POST / DELETE | `/payments-hub/credentials` | Enregistre et supprime les identifiants de la passerelle. |
| GET | `/payments-hub/credentials/status` | Indique si les identifiants sont présents. |
| GET / PUT | `/payments-hub/eligibility/rules` | Lit et enregistre les règles d’éligibilité. |
| POST | `/payments-hub/eligibility/test` | Évalue un client hypothétique au regard de ces règles. |
| GET / PUT | `/payments-hub/promo/settings` | Les messages promotionnels affichés sur la boutique. |
| GET | `/payments-hub/gateways` | Les passerelles par lesquelles un prélèvement est possible. |
| GET | `/payments-hub/logs` | Le journal des événements des échéanciers. |
| GET | `/payments-hub/diagnostics` | Le détail de santé propre au module. |
| POST | `/payments-hub/test-transaction` | Crée un échéancier de test. |

La route d’état des identifiants indique délibérément leur présence, sans renvoyer leurs valeurs.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_payment_gateways` | Enregistre la passerelle BNPL. |
| `woocommerce_update_options_payment_gateways_*` | Enregistre les réglages de la passerelle. |
| `woocommerce_review_order_before_payment` | Affiche les options d’échéances au paiement. |
| `woocommerce_review_order_before_order_total` / `woocommerce_cart_totals_before_order_total` | Affiche le détail des échéances dans les totaux. |
| `wp_ajax_aiowc_bnpl_calculate_plan` et son pendant `nopriv` | Recalcule l’échéancier quand le client modifie les options. |
| `wp_enqueue_scripts` | Charge les scripts et les styles du calculateur d’échéancier. |

Le gestionnaire AJAX `nopriv` est là parce qu’un client invité doit pouvoir voir son échéancier au moment du paiement.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_bnpl_transactions` | Les échéanciers : commande et client, identifiant de l’échéancier, montant total et montant par échéance, nombre d’échéances et nombre d’échéances payées, fréquence, état, devise, date du prochain paiement. |
| `{prefix}aiowc_bnpl_installments` | Chaque échéance : numéro, montant, dates d’échéance et de paiement, état, nombre de nouvelles tentatives, dernière erreur, identifiant de transaction de la passerelle. |
| `{prefix}aiowc_bnpl_logs` | Les événements d’un échéancier : type, message et contexte. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Travail |
| --- | --- |
| `aiowc_bnpl_process_due_installments` | Repère les échéances arrivées à terme et planifie le traitement de chacune. |
| `aiowc_bnpl_process_installment` | Traite une échéance. |
| Tâche des paiements en retard | Traite les échéances impayées, jusqu’au défaut de paiement. |

Elles tournent sur Action Scheduler, et la tâche par lot qui planifie une action par échéance est le bon choix : un prélèvement lent ou en échec ne peut pas bloquer les autres.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Rôle |
| --- | --- |
| `aiowc_bnpl_process_gateway_payment` | 🔴 **Filtre : le point d’intégration qui prélève réellement une échéance.** Renvoyez un tableau de résultat pour encaisser ; renvoyez `null`, et le module se rabat sur le chemin sans effet décrit plus haut. |
| `aiowc_bnpl_installment_charged` | Une échéance a été enregistrée comme prélevée. |
| `aiowc_bnpl_plan_defaulted` | Un échéancier est tombé en défaut de paiement. |

## Limites des droits {#entitlement-limits}

`payments_hub` est une autorisation accordée ou non, sans plafond sur les échéanciers ou les échéances. Le nombre et la fréquence des échéances sont des réglages de la boutique.

## Contrôle de santé {#health-check}

La route de diagnostic du module indique l’état de sa configuration, y compris la présence des identifiants.

## Limites connues {#known-gaps}

- 🔴 **Tel que le module est livré, les échéances qui suivent la première ne sont pas réellement prélevées.** Avec `testMode` activé (la valeur par défaut), chaque prélèvement est un succès simulé. Avec le mode test désactivé et sans filtre `aiowc_bnpl_process_gateway_payment` implémenté, le module écrit une note de commande, invente un identifiant de transaction et marque l’échéance comme payée **sans appeler la passerelle**. Une boutique doit implémenter ce filtre avant de proposer des échéances contre de l’argent réel.
- Le module propose des échéances mais n’évalue pas la solvabilité du client ; l’éligibilité repose sur les propres règles de la boutique concernant le montant de la commande et le client, et non sur une vérification de la capacité de remboursement. Cela a des conséquences réglementaires en matière de crédit à la consommation dans de nombreux pays, et c’est à la boutique de les traiter.
- La passerelle est enregistrée auprès de WooCommerce avant la vérification d’activation : elle peut donc apparaître dans la liste des réglages de paiement de WooCommerce alors que le module lui-même est désactivé.
- Le traitement des retards de paiement marque un échéancier `defaulted` ; rien ne recouvre le solde restant dû ni n’annule la commande.
