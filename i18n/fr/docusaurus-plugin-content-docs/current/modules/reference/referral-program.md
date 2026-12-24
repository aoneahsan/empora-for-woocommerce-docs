---
id: referral-program
title: "Programme de parrainage"
description: "Donnez à chaque client un code de parrainage, attribuez-lui les inscriptions et commandes qu’il amène, notez la récompense gagnée à chaque fois et classez les clients."
keywords:
  - woocommerce referral program
  - referral codes
  - customer rewards
  - referral leaderboard
format: md
---
## Objectif {#goal}

Donner à chaque client un code de parrainage, rattacher les inscriptions et les commandes à la personne qui les a envoyées, et enregistrer une récompense pour le parrain. Il s’adresse aux boutiques qui veulent que leurs clients en recrutent d’autres, avec un classement et des niveaux facultatifs.

Pour payer des partenaires qui font connaître la boutique, plutôt que récompenser des clients qui amènent des amis, utilisez [Affiliation](/modules/reference/affiliates-advanced). Il tient un solde de commissions et les demandes de versement de chaque partenaire.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `referral-program` |
| Onglet d’administration | `referrals` |
| Clé du module | `referral-program` |
| Préfixe des réglages | `aiowc_ref_` |

Les hooks ne s’enregistrent que si `aiowc_module_enabled_referral-program` est vrai et que la licence accorde le droit `referral-program`.

## Fonctionnement de l’attribution {#how-attribution-works}

1. Un visiteur arrive avec `?ref=CODE`. Sur `init`, en priorité 5, le clic est enregistré et le code est écrit dans le cookie `aiowc_ref` pour `cookie_duration` jours.
2. Sur `user_register`, une inscription est enregistrée et rattachée au code du cookie. L’auto-parrainage est refusé, sauf si `allow_self_referral` est activé.
3. Sur `woocommerce_checkout_order_processed`, le parrain est retrouvé à partir du code et une ligne de parrainage est créée pour la commande. Un parrainage en attente qui existe déjà pour la même commande et le même parrain n’est pas dupliqué.
4. Sur `woocommerce_order_status_completed`, le parrainage devient éligible à une récompense.
5. La tâche quotidienne des récompenses émet les récompenses des parrainages éligibles, sous réserve de `min_order_total` et de `require_approval`.

## Récompenses : comment un gain est versé {#rewards--how-a-payout-is-delivered}

`Service/RewardService.php` écrit une ligne de récompense, tente de la faire parvenir, et ne fait passer la récompense à `issued` et le parrainage à `paid` **que lorsqu’un écouteur confirme que la récompense est réellement arrivée**. Chaque type de récompense déclenche une action destinée aux écouteurs tiers, puis lit un filtre qui indique si la récompense est bien arrivée :

| `reward_type` | Action déclenchée | Filtre de confirmation | Pris en charge par |
| --- | --- | --- | --- |
| `store_credit` | `aiowc_award_store_credit` | `aiowc_referral_store_credit_delivered` | Le module **Porte-monnaie**, quand il est activé |
| `coupon` | `aiowc_create_coupon_for_user` | `aiowc_referral_coupon_delivered` | Le module Programme de parrainage lui-même |
| `cash` | Aucune action n’est déclenchée | — | Rien (voir ci-dessous) |

Une récompense `store_credit` est créditée sur le porte-monnaie du client : elle exige donc que le module Porte-monnaie soit activé. Si ce module est désactivé, rien ne répond au filtre, l’arrivée de la récompense n’est pas confirmée, et celle-ci reste `pending` au lieu d’être marquée comme payée. Un site peut fournir son propre écouteur pour l’un ou l’autre filtre.

`cash` est absent à dessein : aucun versement n’est automatisé, la récompense reste donc `pending`, et le parrainage n’avance pas tant qu’une personne n’a pas enregistré le paiement.

`redeemReward()` se contente de faire passer une ligne de récompense de `issued` à `redeemed`.

## Réglages {#settings}

Lus par `ModuleSettings` avec le préfixe `aiowc_ref_` ; les valeurs par défaut sont `ReferralProgramModule::DEFAULTS`. Les dix sont tous lus.

| Réglage | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_referrals` | `true` | Interrupteur général |
| `commission_type` | `percentage` | La façon dont `commission_rate` est interprété |
| `commission_rate` | `10.0` | Le montant de la récompense, en pourcentage ou en somme fixe |
| `reward_type` | `store_credit` | L’une des valeurs `store_credit`, `coupon` ou `cash` |
| `min_order_total` | `0.0` | La valeur de commande qu’un parrainage doit atteindre pour donner droit à une récompense |
| `cookie_duration` | `30` | Le nombre de jours pendant lesquels le cookie `aiowc_ref` reste valable |
| `require_approval` | `false` | Indique si un parrainage doit être approuvé avant qu’une récompense soit émise |
| `allow_self_referral` | `false` | Indique si un utilisateur peut utiliser son propre code |
| `enable_tiers` | `true` | Indique si le système de niveaux s’applique |
| `show_leaderboard` | `true` | Indique si le classement public est proposé |

## Écran d’administration {#admin-screen}

Onglet d’administration `referrals`. Il liste les parrainages par état, affiche les statistiques du programme et contient le formulaire des réglages.

## Schéma de base de données {#database-schema}

Créées par `Schema/ReferralsSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_referral_codes` | Un code par utilisateur participant |
| `{prefix}aiowc_referrals` | Les inscriptions et les commandes attribuées, avec leur état |
| `{prefix}aiowc_referral_rewards` | Les lignes de récompense, avec un `reward_type` qui vaut `store_credit` par défaut et un état `issued` ou `redeemed` |
| `{prefix}aiowc_referral_tiers` | Les définitions des niveaux ; le niveau actuel d’un utilisateur est conservé dans la méta utilisateur `_aiowc_referral_tier_id` |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée.

### Participant {#participant}

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/referrals/my-code` | Le code de parrainage de l’utilisateur connecté | — | Connecté |
| GET | `/referrals/stats` | Les chiffres de l’utilisateur connecté | — | Connecté |
| GET | `/referrals/rewards` | Les récompenses de l’utilisateur connecté | — | Connecté |
| POST | `/referrals/redeem` | Utilise une récompense | `reward_id` | Connecté |

### Public {#public}

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/referrals/leaderboard` | Les meilleurs parrains, dans la limite de `limit` | — | Lecture publique avec limite de débit |
| POST | `/referrals/track-click` | Enregistre un clic sur un code | `code` | Contrôle d’écriture publique |

### Marchand {#shop}

Permission : gestion.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/referrals/admin/referrals` | Liste les parrainages, filtrables par `status`, avec pagination | — |
| GET | `/referrals/admin/stats` | Les statistiques du programme | — |
| GET | `/referrals/settings` | Lit les réglages | — |
| PUT / PATCH / POST | `/referrals/settings` | Met à jour les réglages | — |

## Intégration à WooCommerce et à WordPress {#woocommerce-and-wordpress-integration}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `init` | 5 | Lit `?ref=` dans la requête, enregistre le clic et pose le cookie `aiowc_ref` |
| `user_register` | 10 | Attribue une inscription au code du cookie |
| `woocommerce_checkout_order_processed` | 10 | Crée la ligne de parrainage de la commande |
| `woocommerce_order_status_completed` | 10 | Rend le parrainage éligible à une récompense |

### Code court {#shortcode}

| Code court | Rôle |
| --- | --- |
| `[aiowc_referral_dashboard]` | Le code, les statistiques et les récompenses du participant |

Aucun bloc n’est enregistré.

### Actions émises {#emitted-actions}

| Action | Déclenchée quand |
| --- | --- |
| `aiowc_award_store_credit` | Une récompense `store_credit` est émise (module Porte-monnaie, quand il est activé) |
| `aiowc_create_coupon_for_user` | Une récompense `coupon` est émise (module Programme de parrainage lui-même) |
| `aiowc_track_event` avec `referral_reward_issued` | Une ligne de récompense est écrite |
| `aiowc_track_event` avec `referral_reward_redeemed` | Une récompense est utilisée |

## Tâches en arrière-plan {#background-jobs}

Les trois tournent chaque jour sur le planificateur cron de WordPress.

| Hook | Rôle |
| --- | --- |
| `aiowc_referral_process_rewards` | Émet les récompenses des parrainages éligibles |
| `aiowc_referral_tier_updates` | Recalcule le niveau de chaque participant et écrit `_aiowc_referral_tier_id` |
| `aiowc_referral_cleanup` | Élague les données de parrainage qui ont dépassé la durée de conservation |

## Limites des droits {#entitlement-limits}

Le droit `referral-program` conditionne le module dans son ensemble. `min_order_total` et `commission_rate` sont des réglages du programme, pas des limites de licence, et aucun plafond n’est implémenté sur les codes, les parrainages ou les récompenses.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
