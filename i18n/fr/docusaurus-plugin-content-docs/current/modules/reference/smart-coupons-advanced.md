---
id: smart-coupons-advanced
title: "Coupons intelligents avancés"
description: "Des coupons qui s’appliquent seuls, des coupons par lien et des offres BOGO (un acheté, un offert) bâtis sur les coupons de WooCommerce, plus un solde d’avoir par client."
keywords:
  - woocommerce auto apply coupon
  - url coupon
  - bogo coupon
  - store credit balance
format: md
---
## Présentation {#overview}

Le module Coupons intelligents avancés enrichit les coupons de WooCommerce lui-même au lieu de les remplacer. Un coupon WooCommerce reçoit, dans la table de ce module, une ligne qui décrit son comportement : s’appliquer automatiquement quand le panier remplit les conditions, s’appliquer par un lien, ou fonctionner comme une offre « un acheté, un offert ».

Il gère aussi un solde d’**avoir** par client, utilisable au paiement et soumis à expiration, ainsi qu’un pourcentage de récompense réglable qui transforme les commandes terminées en avoir.

Comme il s’appuie sur les coupons WooCommerce, la logique de remise, les limites d’utilisation et les restrictions que la boutique connaît déjà continuent de fonctionner ; ce module décide quand et comment le coupon arrive dans le panier.

Il s’adresse aux boutiques qui mènent des promotions sans vouloir que le client ait à connaître un code.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `smart-coupons-advanced` |
| Niveau | Premium |
| Clé de droit | `smart-coupons-advanced` |
| Onglet d’administration | `smart-coupons` |
| Option d’activation | `aiowc_module_enabled_smart-coupons-advanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les quatre tables ci-dessous, enregistre les valeurs par défaut et planifie les trois tâches.

`registerHooks()` s’arrête aussitôt si la licence n’accorde pas `smart-coupons-advanced`. Chaque fonctionnalité est ensuite construite avec son réglage en paramètre : une fonctionnalité désactivée est donc inerte dans le service lui-même, et pas seulement masquée.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_sc_settings`.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_auto_apply` | `true` | Indique si les coupons dont les conditions sont remplies s’appliquent d’eux-mêmes. |
| `enable_url_coupons` | `true` | Indique si un coupon peut s’appliquer par la visite d’un lien. |
| `enable_bogo` | `true` | Indique si les coupons « un acheté, un offert » sont traités. |
| `enable_store_credit` | `true` | Indique si le solde d’avoir est proposé au paiement. |
| `allow_coupon_stacking` | `false` | Indique si plusieurs coupons peuvent s’appliquer en même temps. **Désactivé par défaut.** |
| `show_coupon_notification` | `true` | Indique si le client est prévenu qu’un coupon a été appliqué pour lui. |
| `reminder_days_before` | `3` | Combien de jours avant l’expiration un rappel est envoyé. |
| `credit_expiry_days` | `365` | La durée de validité de l’avoir émis. |
| `reward_percent` | `0.0` | Le pourcentage d’une commande terminée reversé en avoir. **Zéro par défaut : la récompense reste inactive tant que la boutique ne le définit pas.** |

## Comportements des coupons {#coupon-behaviours}

| `coupon_type` / indicateur | Comportement |
| --- | --- |
| `auto_apply` | Le coupon s’applique de lui-même quand le panier satisfait ses restrictions. C’est le type par défaut. |
| `url_coupon` | Le coupon s’applique quand le client arrive par un lien qui porte son code. |
| BOGO | Configuré dans `bogo_config` : offre un article quand un article éligible est acheté. |

`restrictions` contient les conditions supplémentaires propres au module, et `expires_at` donne à un coupon intelligent sa propre date d’expiration, indépendante de celle du coupon WooCommerce.

La possibilité d’appliquer deux coupons ensemble dépend de `allow_coupon_stacking`, **désactivé** par défaut : sans modifier ce réglage, un seul coupon s’applique à la fois.

## Avoir boutique {#store-credit}

Une ligne d’avoir porte un solde, une source (`admin` par défaut), la commande dont il provient et une date d’expiration. Une dépense écrit une ligne de transaction avec le montant, le type, une description et la commande.

Avec un `reward_percent` supérieur à zéro, une commande terminée crédite au client un avoir égal à ce pourcentage de la commande, qui expire au bout de `credit_expiry_days`.

🔴 **Les soldes vivent dans le registre du module Avoir boutique et porte-monnaie.** C’est [Avoir boutique et porte-monnaie](/modules/reference/store-credit) qui gère l’avoir boutique. Une fois son registre prêt (module activé dans sa version actuelle), chaque solde que ce module lit ou écrit passe par `StoreCreditLedger`, sous des clés d’idempotence préfixées par `smart_coupons:`, et le paiement dépense ce solde unique.

Les lignes `aiowc_store_credits` propres à ce module passent une seule fois dans le registre : celles d’un client la première fois que son solde est lu, et les autres par lots de 100 lors du chargement des pages d’administration, jusqu’à la fin (option `aiowc_sc_ledger_migration_version`). Une ligne transférée garde son identifiant et son historique ; son solde passe à zéro avec une transaction `debit` qui porte la mention « Moved to the Store Credit ledger ». Rien n’est supprimé.

Si le module Avoir boutique et porte-monnaie n’a jamais été activé, ce module continue d’utiliser ses propres tables, les soldes restent utilisables mais ne sont combinés avec aucun autre, et un avis d’administration sur l’écran Empora et sur le tableau de bord le signale.

## Écran d’administration {#admin-screen}

L’onglet **Coupons intelligents** liste les lignes de coupons intelligents, permet de les créer, de les modifier et de les supprimer, affiche les statistiques par coupon et modifie les neuf réglages du module.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/coupons/smart` | Toutes les lignes de coupons intelligents. | `manage_woocommerce` | – |
| POST | `/coupons/smart` | Associe un comportement intelligent à un coupon. | `manage_woocommerce` | `coupon_type` |
| PATCH | `/coupons/smart/{id}` | Le met à jour. | `manage_woocommerce` | `id` |
| DELETE | `/coupons/smart/{id}` | Le retire. | `manage_woocommerce` | `id` |
| GET | `/coupons/{id}/analytics` | Combien de fois le coupon a servi, et pour quel montant. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/coupons/settings` | Lit et enregistre les réglages. | `manage_woocommerce` | – |
| GET | `/coupons/auto-apply` | Les coupons qui s’appliqueraient à ce panier. | Publique, avec limite de débit | – |
| POST | `/coupons/url-apply/{code}` | Applique un coupon par son code, depuis un lien. | Nonce, avec limite de débit | – |
| GET | `/store-credits/balance` | Le solde d’avoir du client connecté. | Utilisateur connecté | – |
| POST | `/store-credits/apply` | Dépense de l’avoir sur le panier en cours. | Utilisateur connecté | – |

Les deux routes d’avoir exigent un client connecté : un solde est donc toujours lu pour l’appelant, et jamais pour un identifiant d’utilisateur désigné.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `init` | Enregistre le gestionnaire des coupons par lien, pour qu’un lien applique son coupon dès l’arrivée. |
| `woocommerce_before_calculate_totals` | Applique au panier les coupons automatiques, les offres BOGO et l’avoir. |
| `woocommerce_applied_coupon` | Réagit quand un coupon est appliqué, y compris par le client. |
| `woocommerce_checkout_order_processed` | Enregistre l’utilisation du coupon. |
| `woocommerce_order_status_completed` | Émet l’avoir de récompense, quand `reward_percent` est défini. |

**Codes courts** : `[aiowc_my_coupons]` liste les coupons disponibles du client, et `[aiowc_store_credit]` affiche son solde d’avoir.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_smart_coupons` | Le comportement associé à un coupon WooCommerce : type, indicateurs d’application automatique et de lien, configuration BOGO, restrictions, date d’expiration propre. |
| `{prefix}aiowc_coupon_usage_log` | Une ligne par utilisation : le coupon, le client, la commande et le montant de la remise. |
| `{prefix}aiowc_store_credits` | L’avoir d’un client : solde, source, commande d’origine, expiration. |
| `{prefix}aiowc_store_credit_transactions` | Les mouvements d’un avoir : montant, type, description, commande. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_coupons_expire_check` | tous les jours | Fait expirer les coupons intelligents dont la date est passée. |
| `aiowc_coupons_send_reminders` | tous les jours | Prévient les clients qu’un coupon expire dans `reminder_days_before` jours. |
| `aiowc_store_credits_expire` | tous les jours | Fait expirer l’avoir au-delà de `credit_expiry_days`. |

Les trois tournent sur WP-Cron, planifiées pour la première fois une heure après l’activation du module.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

| Hook | Déclenché quand |
| --- | --- |
| `aiowc_track_event` | Le module est activé ou désactivé. |

Le module ne déclenche aucun événement de cycle de vie des coupons ou de l’avoir : une intégration ne peut donc pas réagir à un coupon qui s’applique de lui-même, ni à un avoir émis ou dépensé.

## Limites des droits {#entitlement-limits}

`smart-coupons-advanced` est une autorisation accordée ou non, sans plafond sur le nombre de coupons intelligents, d’avoirs ou de transactions.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. Un module désactivé indique qu’il est désactivé.

## Limites connues {#known-gaps}

- Tant que le module Avoir boutique et porte-monnaie n’est pas activé, les soldes de ce module restent séparés des cartes d’avoir du module Cartes cadeaux et avoirs ; l’avis d’administration est le seul signal.
- `reward_percent` vaut `0.0` par défaut : la récompense sur commande paraît inopérante tant que la boutique n’a pas remarqué ce réglage.
- Aucun hook de cycle de vie n’est déclenché : une intégration ne peut donc pas observer un coupon qui s’applique automatiquement ni un avoir émis.
- Les statistiques sont par coupon ; aucune vue d’ensemble de la boutique ne montre ce qu’a coûté l’application automatique.
- Le module étend les coupons WooCommerce : une ligne de coupon intelligent dont le coupon WooCommerce sous-jacent est supprimé se retrouve orpheline. Rien ne nettoie ces lignes.
