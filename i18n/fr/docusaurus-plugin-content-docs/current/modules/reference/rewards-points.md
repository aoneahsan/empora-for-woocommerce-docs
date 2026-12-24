---
id: rewards-points
title: "Récompenses et points"
description: "Un registre de points de fidélité : points gagnés sur les achats, inscriptions, avis et parrainages, multiplicateurs par niveau, points qui expirent et points dépensés au paiement."
keywords:
  - woocommerce loyalty points
  - rewards program
  - points redemption
  - loyalty tiers
format: md
---
## Présentation {#overview}

Le module Récompenses et points attribue des points aux clients pour ce qu’ils font (acheter, créer un compte, laisser un avis, parrainer quelqu’un) et leur permet de dépenser ces points sous forme de remise au paiement.

Les points forment un registre. Chaque mouvement écrit une ligne qui consigne le type, le nombre de points, le solde avant et après, l’origine du mouvement et la date d’expiration. Une ligne de solde par client est tenue en parallèle, comme un total cumulé : un panier n’a pas à additionner tout le registre pour savoir ce que possède un client.

Les **niveaux** s’y ajoutent : un niveau est un seuil de points assorti d’un multiplicateur, si bien qu’un client qui a déjà beaucoup gagné gagne plus vite. Le passage d’un niveau à l’autre déclenche ses propres événements.

Il s’adresse aux boutiques qui gèrent un programme de fidélité.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `rewards_points` |
| Niveau | Premium |
| Clé de droit | `rewards_points` |
| Onglet d’administration | `rewards-points` |
| Option d’activation | `aiowc_module_enabled_rewards_points` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les quatre tables ci-dessous et planifie les trois tâches.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée avant de l’appeler. Il enregistre aussi les **déclencheurs d’automatisation d’e-mails** du module, pour que les événements liés aux points puissent piloter les séquences du module E-mails et automatisations.

## Réglages {#settings}

Les valeurs par défaut sont déclarées dans `Service/RewardsSettings.php` : un point par unité de devise et des points qui expirent au bout de 365 jours, entre autres. L’écran d’administration les lit et les enregistre par `GET`/`PUT /rewards/settings`.

## Gains {#earning}

Une règle de gain décide de ce que reçoit un client :

| Champ | Signification |
| --- | --- |
| `rule_type` | Ce que la règle récompense : un achat, une inscription, un avis, un parrainage. |
| `points_per_currency` | Les points attribués par unité de valeur de commande, à quatre décimales. |
| `bonus_points` | Un gain forfaitaire, pour les règles qui ne sont pas proportionnelles à la dépense. |
| `multiplier` | Appliqué en plus du gain de base. |
| `target_type`, `target_ids` | Restreint la règle à certains produits ou à certaines catégories. |
| `min_order_value` | Un plancher en dessous duquel la règle ne s’applique pas. |
| `valid_from`, `valid_until` | La période pendant laquelle la règle est en vigueur. |
| `priority`, `is_active` | L’ordre d’application, et si la règle s’applique. |

Les gains sont déclenchés par de vrais événements : `woocommerce_order_status_completed` pour un achat, `user_register` pour une inscription, et `comment_post` avec `wp_set_comment_status` pour un avis. Les points d’un avis sont donc attribués selon son état **après modération**, et pas au simple envoi.

Les points sont repris quand une commande cesse d’être valide : le module s’accroche à `woocommerce_order_status_cancelled`, `_failed` et `woocommerce_order_refunded`, et déclenche alors `aiowc_rp_order_points_reversed`.

## Niveaux {#tiers}

| Champ | Signification |
| --- | --- |
| `tier_id`, `name` | La clé du niveau et son nom affiché. |
| `min_points`, `max_points` | La tranche de points cumulés qu’il couvre. |
| `multiplier` | De combien les gains s’accélèrent à ce niveau. |
| `benefits` | Ce qu’apporte le niveau, sous forme de texte. |
| `color`, `icon` | La présentation du niveau. |

Franchir une limite déclenche `aiowc_rp_tier_upgraded` ou `aiowc_rp_tier_downgraded`, rétrogradations comprises : un niveau n’est pas acquis pour toujours, sauf si les seuils de la boutique le permettent.

## Utilisation {#redeeming}

Un client connecté applique ses points dans le panier, et le module les convertit en remise sur `woocommerce_cart_calculate_fees`. `/public/rewards/max-redeemable` indique combien de points peuvent être dépensés sur le panier en cours : le champ peut ainsi se limiter lui-même au lieu d’échouer après coup.

## Expiration {#expiry}

Les points portent un `expires_at`. Une tâche quotidienne fait expirer ceux dont la date est passée, et une tâche hebdomadaire recalcule les soldes : c’est ce qui garde le total par client fidèle au registre. Les clients sont prévenus avant : la ligne de solde porte `expiring_soon` et `next_expiry_date`, et une tâche de rappel leur écrit.

## Écran d’administration {#admin-screen}

L’onglet **Récompenses et points** affiche une vue d’ensemble, la liste des clients avec leur solde, les clients qui ont le plus gagné et la répartition entre niveaux ; il gère les règles de gain et les niveaux ; il ajuste les points d’un client avec une piste d’audit ; il affiche l’activité récente et les transactions d’un client ; et il dispose d’un point de terminaison de **diagnostic** pour vérifier la configuration du module sur une boutique donnée.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

### Routes d’administration : `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| GET | `/rewards/overview` | Les totaux du programme. |
| GET | `/rewards/customers` | Les clients et leurs soldes. |
| GET | `/rewards/customers/{id}` | Un client. |
| GET | `/rewards/customers/{id}/transactions` | Le registre de ce client. |
| POST | `/rewards/customers/{id}/recalculate` | Recalcule maintenant le solde d’un client. |
| POST | `/rewards/customers/{id}/adjust` | Ajoute ou retire des points (`points`). |
| GET | `/rewards/top-earners` | Les soldes les plus élevés. |
| GET | `/rewards/activity` | Les mouvements récents, tous clients confondus. |
| GET / POST | `/rewards/earning-rules` | Liste et crée des règles de gain. |
| GET / PATCH / PUT / POST / DELETE | `/rewards/earning-rules/{id}` | Gère une règle. |
| GET / POST | `/rewards/tiers` | Liste et crée des niveaux. |
| GET / PATCH / PUT / POST / DELETE | `/rewards/tiers/{id}` | Gère un niveau. |
| GET | `/rewards/tiers/distribution` | La répartition des clients entre les niveaux. |
| GET | `/rewards/diagnostics` | Le détail de santé propre au module. |
| POST | `/rewards/diagnostics/recalculate` | Recalcule maintenant tous les soldes. |
| POST | `/rewards/diagnostics/expire` | Fait expirer les points arrivés à échéance. |
| GET / PATCH / PUT / POST | `/rewards/settings` | Lit et enregistre les réglages. |

### Routes clients {#customer-routes}

| Méthode | Chemin | Rôle | Permission |
| --- | --- | --- | --- |
| GET | `/public/rewards/balance` | Le solde de l’appelant. | Client connecté |
| GET | `/public/rewards/transactions` | Le registre de l’appelant. | Client connecté |
| GET | `/public/rewards/tier` | Le niveau de l’appelant. | Client connecté |
| GET | `/public/rewards/expiring` | Les points qui vont bientôt expirer. | Client connecté |
| GET | `/public/rewards/max-redeemable` | Le maximum qui peut être dépensé sur ce panier. | Client connecté |
| POST | `/public/rewards/apply` | Dépense des points sur le panier (`points`). | Client connecté |
| DELETE | `/public/rewards/remove` | Retire du panier les points appliqués. | Client connecté |
| GET | `/public/rewards/applied` | Ce qui est appliqué à ce panier. | Client connecté |
| GET | `/public/rewards/calculate` | Ce que rapporterait une commande ; utilisable sans être connecté. | Publique, avec limite de débit |

Chaque route qui touche à un solde identifie le client à partir de la session : les routes appelées par un client ne peuvent jamais décrire un autre client. `/calculate` est la seule exception, et ne lit rien de personnel : elle répond à « combien cela rapporterait », ce qui permet à la page produit d’annoncer des points à un visiteur qui ne s’est pas connecté.

## Intégration à WooCommerce {#woocommerce-integration}

| Domaine | Hooks |
| --- | --- |
| Gains | `woocommerce_order_status_completed`, `_processing`, `user_register`, `comment_post`, `wp_set_comment_status` |
| Reprise | `woocommerce_order_status_cancelled`, `_failed`, `woocommerce_order_refunded` |
| Panier | `woocommerce_cart_calculate_fees`, `_before_cart_totals`, `_cart_totals_before_order_total`, `_cart_emptied` |
| Paiement | `woocommerce_checkout_order_processed` |
| Affichage | `woocommerce_single_product_summary`, `_after_shop_loop_item_title`, `woocommerce_thankyou` |
| Compte | `woocommerce_account_menu_items`, `woocommerce_account_dashboard` |
| Affichage des commandes | `woocommerce_order_details_after_order_table`, `woocommerce_email_after_order_table` |
| AJAX | `wp_ajax_aiowc_rp_apply_points`, `wp_ajax_aiowc_rp_remove_points` |

Les gestionnaires AJAX n’ont **aucun équivalent `nopriv`**, ce qui correspond à la conception du module : les points appartiennent à un compte, et un visiteur non connecté n’en a donc aucun à appliquer.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_points_ledger` | Chaque mouvement : client, type, points, solde avant et après, source et identifiant de la source, description, expiration, auteur du mouvement. |
| `{prefix}aiowc_points_earning_rules` | Les règles : type, nom, points par unité monétaire, ciblage, multiplicateur, valeur minimale de commande, points bonus, période de validité. |
| `{prefix}aiowc_points_user_balance` | Une ligne par client : totaux gagnés, utilisés et expirés, solde actuel, points qui expirent bientôt et à quelle date, niveau, dernière activité. |
| `{prefix}aiowc_points_tiers` | Les niveaux : clé, nom, tranche de points, multiplicateur, avantages, couleur et icône. |

La ligne de solde est un **total cumulé tenu en parallèle du registre**, pas la source de vérité. La tâche hebdomadaire de recalcul existe pour la réaligner sur le registre si les deux venaient à diverger.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_rp_expire_points` | tous les jours | Fait expirer les points dont la date est passée et écrit les lignes de registre correspondantes. |
| `aiowc_rp_expiration_reminder` | tous les jours | Écrit aux clients dont les points vont bientôt expirer. |
| `aiowc_rp_balance_recalc` | toutes les semaines | Reconstruit chaque ligne de solde à partir du registre. |

Chaque tâche déclenche son propre événement de fin (`aiowc_rp_expiration_job_completed`, `_reminder_job_completed`, `_recalc_job_completed`) : une boutique peut ainsi vérifier qu’elles ont réellement tourné.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

Événements de points : `aiowc_rp_points_added`, `_subtracted`, `_redeemed`, `_refunded`, `_expiring`, `_expired`, `_balance_adjusted`, `_applied_to_cart`, `_removed_from_cart`.

Événements de gain : `aiowc_rp_order_points_awarded`, `_order_points_reversed`, `_signup_bonus_awarded`, `_review_bonus_awarded`, `_referral_bonus_awarded`.

Événements de niveau : `aiowc_rp_tier_upgraded`, `aiowc_rp_tier_downgraded`.

Également `aiowc_rp_earning_rule_created`, `aiowc_rp_settings_updated`, les trois événements de fin de tâche ci-dessus, et `aiowc_ea_fire_trigger` pour l’automatisation des e-mails.

## Limites des droits {#entitlement-limits}

`rewards_points` est une autorisation accordée ou non, sans plafond sur le nombre de règles, de niveaux, de clients ou de lignes de registre. Les valeurs des points et les seuils sont des réglages de la boutique.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. La route `/rewards/diagnostics` donne plus de détails que le seul contrôle de santé.

## Limites connues {#known-gaps}

- **Le solde par client est un total mis en cache et rapproché chaque semaine.** Entre deux rapprochements, c’est lui que voient le panier et le client. Un administrateur peut recalculer le solde d’un client, ou de tous, à tout moment.
- **Un événement de bonus de parrainage est déclenché, mais le module n’a aucun mécanisme de parrainage propre** : `aiowc_rp_referral_bonus_awarded` existe pour qu’autre chose l’appelle, et les points de parrainage dépendent donc d’un autre module ou d’un code personnalisé qui fournit le parrainage.
- L’attribution du niveau est stockée sur la ligne de solde : elle est actualisée au même rythme que le solde, et non à l’instant où un seuil est franchi.
- Les points sont une remise sur le panier ; il est impossible de les dépenser sur un produit précis ou de les convertir en avoir.
