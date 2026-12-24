---
id: auctions
title: "Enchères : automatiques, sous pli fermé, réserve"
sidebar_label: "Enchères"
description: "Enchères classiques, automatiques et sous pli scellé, avec prix de réserve et prix d’achat immédiat, paliers d’enchère progressifs, prolongations anti-sniping, délai de paiement pour le gagnant et remise en vente."
keywords:
  - woocommerce auctions
  - proxy bidding
  - sealed bid auction
  - anti sniping
format: md
---
## Présentation {#overview}

Le module Enchères ajoute un type de produit enchère avec trois modèles d’offres. Une enchère **classique** retient l’offre la plus élevée. Une enchère **automatique** prend le montant maximum d’un client et enchérit pour lui jusqu’à ce plafond : il l’emporte ainsi avec le plus petit palier au-dessus de l’enchérisseur suivant, et non à son plafond. Une enchère **sous pli scellé** cache toutes les offres jusqu’à la clôture.

Autour de cela se trouvent les mécanismes dont une vraie enchère a besoin : un prix de réserve à atteindre, un prix d’achat immédiat facultatif, des paliers d’enchère fixes ou progressifs selon le montant, et l’**anti-sniping** : une offre placée dans les dernières minutes prolonge l’enchère, dans la limite d’un plafond, pour qu’on ne puisse pas l’emporter en étant le dernier plutôt que le plus offrant.

À la fin d’une enchère, le gagnant est désigné, reçoit un délai pour payer et des rappels ; s’il ne paie pas, le deuxième enchérisseur peut se voir proposer une seconde chance, et l’enchère peut être remise en vente.

Il s’adresse aux boutiques qui vendent aux enchères.

## Comment une nouvelle enchère arrive sur une page ouverte {#how-a-new-bid-reaches-an-open-page}

Avec un service de notification connecté (**Enchères → Réglages → Mises à jour en direct**, partagé avec [Chat en direct](/modules/reference/livechat)), une enchère apparaît en une seconde environ sur chaque page ouverte de la vente. Le service apprend seulement que la vente a changé. Il ne reçoit jamais l’enchère ni le nom de son auteur. Sans service, la page relit la vente quand un acheteur l’ouvre, y revient ou enchérit.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `auctions` |
| Niveau | Premium |
| Clé de droit | `auctions` |
| Onglet d’administration | `auctions` |
| Option d’activation | `aiowc_module_enabled_auctions` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |
| Type de produit | Enchère |

Activer le module crée les quatre tables ci-dessous et planifie cinq tâches.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée. Il enregistre le type de produit, la partie boutique, les tâches et les classes d’e-mails WooCommerce.

## Réglages {#settings}

Ce module ne déclare aucune constante `DEFAULTS`. Les réglages se lisent et s’écrivent par `GET`/`PUT /auctions/settings`, et l’essentiel de ce qui régit une enchère se trouve dans la ligne de l’enchère elle-même.

## L’enchère {#the-auction}

| Champ | Signification |
| --- | --- |
| `auction_type` | `standard`, `proxy` ou `sealed`. |
| `status` | `draft`, `scheduled`, `active`, `ended`, `closed` ou `cancelled`. |
| `start_datetime`, `end_datetime`, `original_end_datetime` | Quand elle se déroule, et quand elle devait **initialement** se terminer, avant les prolongations. |
| `timezone` | Stocké pour chaque enchère au lieu d’être supposé. |
| `starting_price` | Le montant auquel les offres commencent. |
| `reserve_price`, `reserve_met` | Un plancher en dessous duquel l’article n’est pas vendu, et s’il a été atteint. |
| `buy_now_price`, `buy_now_enabled` | Un prix d’achat immédiat. |
| `current_bid`, `bid_count` | L’état en cours. |
| `increment_type`, `increment_value`, `increment_tiers` | `fixed` ou `tiered` ; les paliers font grandir le pas avec le prix. |
| `anti_sniping_enabled`, `_minutes`, `_extension`, `extension_count`, `max_extensions` | La protection anti-sniping, et le nombre de fois où elle s’est déclenchée. |
| `winner_user_id`, `winner_bid_id`, `winning_price` | Le résultat. |
| `payment_due_hours` | Le délai dont dispose le gagnant pour payer. 48 par défaut. |
| `pay_now_token`, `pay_now_expires` | Un lien à usage unique qui permet au gagnant de payer, avec sa propre expiration. |
| `allow_auto_relist` | Indique si une enchère invendue se remet en vente d’elle-même. |
| `featured` | Indique si elle est mise en avant dans les listes. |

Conserver `original_end_datetime` à côté de `end_datetime` permet d’auditer une enchère prolongée : on voit qu’elle l’a été, et de combien.

## Offres {#bids}

| Champ | Signification |
| --- | --- |
| `bid_amount`, `max_bid` | L’offre placée, et le plafond d’une offre automatique. |
| `is_proxy`, `is_sealed`, `is_winning` | Le genre d’offre, et si elle est actuellement en tête. |
| `user_id`, `user_email`, `user_name` | Qui l’a placée. |
| `ip_address`, `user_agent` | **Enregistrés pour chaque offre.** Voir les limites plus bas. |
| `triggered_extension` | Indique si cette offre a provoqué une prolongation anti-sniping. |

Les offres sont soumises à une limite de débit, réglée par le filtre `aiowc_auction_max_bids_per_minute`.

## Clôture d’une enchère {#ending-an-auction}

Une tâche de clôture tourne **toutes les minutes** : c’est ce qui fait qu’une enchère se termine à l’heure annoncée, et non au prochain passage horaire. Elle désigne le gagnant, fixe le prix gagnant et émet le jeton de paiement immédiat.

Si aucune offre n’a atteint la réserve, l’enchère se termine sans gagnant et, si `allow_auto_relist` est activé, se remet en vente d’elle-même. Si le gagnant ne paie pas dans le délai `payment_due_hours`, des rappels partent selon des seuils configurables, et la boutique peut proposer l’article à l’enchérisseur suivant.

## Écran d’administration {#admin-screen}

L’onglet **Enchères** liste et gère les enchères (démarrer, terminer, annuler, remettre en vente, en groupe ou une par une), affiche des statistiques et une liste des gagnants, propose une seconde chance ou envoie un rappel de paiement, parcourt les offres par enchère ou par utilisateur, exporte les enchères et affiche le journal d’une enchère.

Il propose aussi des **diagnostics avec une action de réparation** : `GET /auctions/diagnostics` signale les incohérences et `POST /auctions/diagnostics/repair` corrige celles qu’on lui nomme. C’est rare dans cette extension, et utile pour un module dont l’état dépend de tâches programmées.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`. Toutes les routes d’administration exigent `manage_woocommerce`.

| Méthode | Chemin | Description | Arguments requis |
| --- | --- | --- | --- |
| GET / POST | `/auctions` | Liste et crée des enchères. | `product_id`, `end_datetime`, `starting_price` à la création |
| GET / PATCH / PUT / POST / DELETE | `/auctions/{id}` | Gère une enchère. | `id` |
| POST | `/auctions/{id}/start` / `/end` | La démarre ou la termine tout de suite. | `id` |
| POST | `/auctions/{id}/cancel` | L’annule, avec un motif. | `id`, `reason` |
| POST | `/auctions/{id}/relist` | La remet en vente avec une nouvelle heure de fin. | `id`, `end_datetime` |
| GET | `/auctions/{id}/logs` | Son historique. | `id` |
| GET | `/auctions/bids` | Enchères de toutes les ventes. | – |
| GET | `/auctions/export` | Exporte les ventes aux enchères. | – |
| POST | `/auctions/bulk/end` / `/bulk/cancel` | Agit sur plusieurs enchères à la fois. | `ids` |
| GET | `/auctions/{auction_id}/bids` | Les offres d’une enchère. | `auction_id` |
| DELETE | `/auctions/{auction_id}/bids/{bid_id}` | Retire une offre : **un motif est obligatoire.** | `auction_id`, `bid_id`, `reason` |
| GET | `/auctions/winners` | Les enchères qui ont un gagnant. | – |
| POST | `/auctions/winners/{id}/remind` | Rappelle à un gagnant qu’il doit payer. | `id` |
| POST | `/auctions/winners/{id}/offer-second` | Propose l’article à l’enchérisseur suivant. | `id` |
| GET | `/auctions/statistics` / `/export` | Statistiques et export. | – |
| GET | `/auctions/diagnostics` | Les incohérences détectées. | – |
| POST | `/auctions/diagnostics/repair` | Répare les incohérences nommées. | `repairs` |
| GET / PATCH / PUT / POST | `/auctions/settings` | Lit et écrit les réglages. | – |
| GET | `/bids`, `/bids/{id}`, `/bids/recent`, `/bids/statistics`, `/bids/user/{user_id}` | Parcourt les offres de toutes les enchères. | – |
| GET | `/public/auctions` | La liste publique des enchères. | Publique, avec limite de débit |

Exiger un `reason` pour retirer une offre ou annuler une enchère est un choix délibéré : ce sont deux interventions dans une mise en concurrence, et le motif est enregistré.

## Intégration à WooCommerce {#woocommerce-integration}

| Domaine | Hooks |
| --- | --- |
| Type de produit | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_process_product_meta_auction` |
| Page produit | `woocommerce_single_product_summary`, `woocommerce_product_tabs`, `woocommerce_get_price_html` |
| Panier | `woocommerce_add_to_cart_validation`, `woocommerce_cart_item_class`, `_cart_item_name`, `_cart_item_quantity`, `woocommerce_before_calculate_totals` |
| Paiement | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_processed` |
| État de commande | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_refunded` |
| Affichage de la commande | `woocommerce_order_item_meta_start`, `woocommerce_admin_order_item_headers` / `_values` |
| Compte | `woocommerce_account_menu_items` |
| E-mails | `woocommerce_email_classes` : sept e-mails d’enchères sont livrés comme de vraies classes d’e-mails WooCommerce |
| Liste d’administration | `manage_product_posts_custom_column` |
| Autres | `query_vars`, `template_redirect`, `body_class` |

**Codes courts** : `[aiowc_active_auctions]`, `[aiowc_auction_search]`, `[aiowc_my_auction_bids]` et `[aiowc_my_watchlist]`.

Les hooks du panier comptent, car remporter une enchère n’est pas un ajout au panier ordinaire : la quantité est fixée à un et le prix est le prix gagnant ; le client ne peut changer ni l’un ni l’autre.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_auctions` | L’enchère, telle que décrite plus haut. |
| `{prefix}aiowc_auction_bids` | Chaque offre : montant, plafond automatique, indicateurs, identité de l’enchérisseur, adresse IP et agent utilisateur, et si elle a déclenché une prolongation. |
| `{prefix}aiowc_auction_watchlist` | Quels clients suivent quelles enchères. |
| `{prefix}aiowc_auction_logs` | L’historique de l’enchère, élagué selon un filtre de rétention. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_auction_closing` | toutes les minutes | Termine les enchères à l’heure annoncée et désigne le gagnant. |
| `aiowc_auction_start` | toutes les 15 minutes | Démarre les enchères programmées. |
| `aiowc_auction_ending_soon` | toutes les 15 minutes | Prévient les personnes qui suivent l’enchère et les enchérisseurs qu’elle va se terminer. |
| `aiowc_auction_payment_reminder` | toutes les heures | Relance les gagnants qui n’ont pas payé. |
| `aiowc_auction_cleanup` | tous les jours | Élague les journaux au-delà de la période de conservation. |

Quand des enchères ne se terminent pas à l’heure, c’est la tâche de clôture de chaque minute qu’il faut vérifier en premier : elle dépend du déclenchement effectif de WP-Cron, ce qui, sur un site peu fréquenté, demande un vrai cron système plutôt qu’un cron déclenché par les visites.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

Cycle de vie : `aiowc_auction_created`, `_updated`, `_deleted`, `_status_changed`, `_extended`, `_bid_placed`, `_user_outbid`, `_buy_now`, `_auto_relist`, `aiowc_sealed_bids_revealed`.

Notifications : `aiowc_auction_started_notification`, `_ended_notification`, `_ended_seller_notification`, `_no_winner_notification`, `_winner_notification`, `_second_chance_notification`, `_cancelled_notify`, `_payment_reminder`, `_payment_overdue`, `_payment_confirmation`, ainsi que les deux notifications des enchères sous pli scellé.

Filtres : `aiowc_auction_max_bids_per_minute`, `aiowc_auction_log_retention_days`, `aiowc_ending_soon_notification_windows`, `aiowc_payment_reminder_thresholds`.

## Limites des droits {#entitlement-limits}

`auctions` est une autorisation accordée ou non, sans plafond sur le nombre d’enchères, d’offres ou d’entrées de suivi. La limite de débit des offres est un filtre.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. La route de diagnostic donne beaucoup plus de détails, y compris les incohérences qu’elle sait réparer.

## Limites connues {#known-gaps}

- **Chaque offre stocke l’adresse IP et l’agent utilisateur de l’enchérisseur.** Cela se justifie pour une enchère (c’est la trace qui permet d’enquêter sur les enchères fictives et les litiges), et cela doit figurer dans la politique de confidentialité de la boutique. Depuis le 13 septembre 2026, cette conservation est bornée : la tâche de nettoyage met à null `ip_address` et `user_agent` sur les offres plus anciennes que `aiowc_auction_bid_retention_days`. Par défaut, ce filtre prend la valeur de `aiowc_auction_log_retention_days`, si bien qu’une boutique n’a qu’un seul réglage de conservation, sauf si elle en veut délibérément deux.
- 🔴 **La ligne de l’offre elle-même est conservée ; seules les deux colonnes identifiantes sont effacées.** Cette ligne est la trace d’une vente conclue : la supprimer réécrirait un résultat définitif.
- 🔴 **La tâche de clôture tourne toutes les minutes, et WP-Cron ne se déclenche qu’à l’occasion d’une requête de page.** Sur une boutique calme, le passage a lieu à l’arrivée du visiteur suivant : une enchère peut donc accepter des offres après son heure de fin. Une boutique qui vend aux enchères a besoin d’un vrai cron système et de `DISABLE_WP_CRON` ; c’est une exigence de déploiement, pas un réglage.
- Le module n’a pas de constante de réglages : les valeurs par défaut d’une nouvelle enchère ne sont pas réunies en un seul endroit du code.
- Les offres d’une enchère sous pli scellé sont cachées aux clients, mais n’importe quel administrateur peut les lire par les routes des offres pendant que l’enchère est encore en cours.
- Les propositions de seconde chance et la remise en vente sont des actions manuelles, sauf quand `allow_auto_relist` est activé sur l’enchère.
