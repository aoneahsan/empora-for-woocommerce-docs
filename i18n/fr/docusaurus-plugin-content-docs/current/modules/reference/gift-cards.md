---
id: gift-cards
title: "Cartes cadeaux et avoirs"
description: "Un type de produit carte cadeau avec registre des soldes, utilisation partielle, multidevise, envoi programmé, bons PDF et avoir boutique émis par l’administrateur."
keywords:
  - woocommerce gift cards
  - gift card balance
  - store credit
  - gift voucher pdf
format: md
---
## Présentation {#overview}

Le module Cartes cadeaux et avoirs ajoute à WooCommerce un **type de produit carte cadeau**. Chaque achat émet une carte avec un code, un solde, un destinataire et un message personnel facultatif, envoyée par e-mail, immédiatement ou à la date choisie par l’acheteur.

La carte est un vrai registre, pas un coupon : chaque utilisation écrit une transaction qui enregistre le montant, le solde avant et après, et la commande concernée. Une utilisation partielle laisse le reste sur la carte, et la carte porte sa propre devise, avec un taux de change bloqué à l’émission : une carte achetée dans une devise garde sa valeur quand elle est dépensée dans une autre.

La même table peut aussi contenir de l’**avoir boutique** : une carte de type `store_credit`, émise par un administrateur au lieu d’être achetée. C’est le module [Avoir boutique](/modules/reference/store-credit) qui gère l’avoir boutique : ce fonctionnement ne vaut donc que tant que son registre n’est pas prêt (voir *L’avoir boutique et le registre* plus bas).

Il s’adresse aux boutiques qui vendent des cartes cadeaux et créditent un avoir sur le compte d’un client.

C’est le plus grand des deux modules de cartes cadeaux ; [Cartes cadeaux et bons d’achat](/modules/reference/gift-cards-advanced) est le plus petit, construit autour des modèles à votre marque.

## L’avoir boutique et le registre {#store-credit-and-the-ledger}

Une fois le registre du module Avoir boutique prêt (module activé dans sa version actuelle), l’avoir boutique de ce module passe par `StoreCreditLedger`, sous des clés d’idempotence préfixées par `gift_cards:` :

- **Un nouvel avoir** (par la route `/store-credit/issue`, ou un remboursement pris sous forme d’avoir) est un crédit dans le registre, et non une nouvelle carte.
- **Une carte `store_credit` existante** passe dans le registre la première fois que le solde de son titulaire est lu, la première fois que son code est essayé au paiement, ou par lots limités lors du chargement des pages d’administration (option `aiowc_gc_ledger_migration_version`). Le registre reçoit un crédit doté d’une clé ; la carte enregistre un débit `adjustment`, pour que son propre historique montre où est allé l’argent. La carte, son code et ses transactions restent.
- Une carte dans une autre devise que celle de la boutique n’est **pas** transférée ; elle reste une carte utilisable.

Si le module Avoir boutique n’a jamais été activé, ce module continue d’émettre et d’utiliser des cartes d’avoir comme avant, les soldes ne sont combinés avec ceux d’aucun autre module, et un avis d’administration sur l’écran Empora et sur le tableau de bord le signale.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `gift_cards` |
| Niveau | Premium |
| Clé de droit | 🔴 **`vouchers`**, et non `gift_cards` |
| Onglet d’administration | `gift-cards` |
| Option d’activation | `aiowc_module_enabled_gift_cards` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |
| Type de produit | `gift_card` |

**La clé de droit est `vouchers`, et non la clé du module.** Une licence qui accorde `vouchers` déverrouille ce module ; une licence qui nomme `gift_cards`, non. C’est bon à savoir quand on lit le contenu d’une licence ou qu’on cherche pourquoi le module refuse de s’activer.

`registerHooks()` ne fait aucune vérification de licence par lui-même ; le registre des modules applique le contrôle du droit de façon centralisée avant de l’appeler.

## Réglages {#settings}

Ce module n’a pas de constante `DEFAULTS`. Ses réglages se lisent et s’écrivent par `GET`/`PUT /gift-cards/settings`, et sont stockés par la gestion des réglages propre au module au lieu d’être déclarés comme constante dans la classe du module.

## La carte {#the-card}

| Champ | Signification |
| --- | --- |
| `code` | Le code qui permet d’utiliser la carte, généré par le module. |
| `type` | `purchased` par défaut, ou `store_credit` pour une carte émise par un administrateur. |
| `status` | `active` et les autres états du cycle de vie. |
| `initial_balance`, `current_balance` | Sa valeur de départ et ce qu’il en reste, avec quatre décimales. |
| `currency_code`, `locked_exchange_rate` | La devise propre à la carte et le taux fixé à l’émission. |
| `purchaser_*`, `recipient_*` | Qui l’a achetée et à qui elle est destinée, par identifiant d’utilisateur et adresse e-mail. |
| `personal_message`, `sender_name` | Ce que l’acheteur a écrit. |
| `delivery_date`, `delivered_at` | Quand elle doit être envoyée, et quand elle l’a été. |
| `expires_at`, `reminder_sent_at` | Quand elle expire, et si le client a été prévenu. |
| `is_transferable` | Indique si le destinataire peut la céder. Activé par défaut, **sauf** pour l’avoir boutique, qui n’est jamais transférable. |
| `is_physical` | Indique si la carte est un article physique et non un e-mail. |
| `template_id` | Le modèle de bon utilisé pour son PDF. |

## Utilisation {#redeeming}

Un client applique un code au panier ou au paiement. L’utilisation partielle est prise en charge : dépenser moins que le solde laisse le reste sur la carte, et chaque mouvement écrit une ligne de transaction avec le solde avant et après, si bien que le registre se reconstitue de lui-même.

Les remboursements sont aussi gérés : le module s’accroche à `woocommerce_order_refunded` et à `woocommerce_create_refund`, pour qu’une commande remboursée puisse rendre sa valeur à la carte au lieu de la laisser perdue.

## Bons, PDF et codes QR {#vouchers-pdfs-and-qr-codes}

Une carte peut être rendue sous forme de bon PDF à partir d’un modèle enregistré. La génération du PDF utilise **Dompdf**, livré avec l’extension ; TCPDF est utilisé à la place quand un site l’a déjà installé.

Le code QR du bon est généré par la première bibliothèque disponible, dans cet ordre : `chillerlan/php-qrcode`, puis `endroid/qr-code` ; si aucune n’est installée, le module se rabat sur **une URL d’image Google Charts**.

🔴 **Aucune des deux bibliothèques QR n’est livrée avec l’extension** : sur une installation par défaut, c’est donc la solution de repli qui s’exécute. Il en découle deux conséquences, toutes deux importantes :

- L’image QR du bon est chargée depuis un **point de terminaison tiers de Google**, et l’URL d’utilisation, qui contient le code de la carte cadeau, est placée dans la chaîne de requête de cet appel. Quiconque traite un code de carte cadeau comme un jeton au porteur doit en tenir compte.
- Ce point de terminaison est l’ancien service Image Charts de Google. Une boutique qui a besoin d’un code QR fiable doit installer l’une des deux bibliothèques QR : le module génère alors l’image localement.

## Multidevise {#multi-currency}

Le module a son propre service de devises et lit la configuration des devises de la boutique par les filtres `aiowc_get_enabled_currencies` et `aiowc_get_exchange_rate`, ceux-là mêmes que fournit le module [Multidevise](/modules/reference/multi-currency). Une carte enregistre sa devise et le taux bloqué à l’émission, et une transaction enregistre le montant et la devise d’origine à côté du montant converti.

## Écran d’administration {#admin-screen}

L’onglet **Cartes cadeaux** liste les cartes et permet de les émettre, de les modifier et de les supprimer, d’ajuster un solde, de renvoyer une carte et d’examiner ses transactions. Il gère aussi les **modèles** de bons avec un aperçu, affiche des statistiques sur l’ensemble des cartes et dispose d’un point de terminaison de **diagnostic** pour vérifier la configuration du module sur une boutique donnée.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

### Routes de l’administrateur (`manage_woocommerce`) {#administrator-routes--manage_woocommerce}

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| GET / POST | `/gift-cards` | Liste les cartes ; en émet une (`amount`, `recipient_email`). |
| GET | `/gift-cards/{id}` | Une carte. |
| PATCH / PUT / POST | `/gift-cards/{id}` | Met à jour une carte. |
| DELETE | `/gift-cards/{id}` | Supprime une carte. |
| POST | `/gift-cards/{id}/adjust` | Modifie un solde (`amount`). |
| POST | `/gift-cards/{id}/resend` | Renvoie la carte. |
| GET | `/gift-cards/{id}/transactions` | Le registre de cette carte. |
| GET | `/gift-cards/statistics` | Les totaux sur toutes les cartes. |
| GET | `/gift-cards/diagnostics` | Le détail de santé propre au module. |
| GET / PATCH / PUT / POST | `/gift-cards/settings` | Lit et écrit les réglages. |
| GET / POST | `/gift-cards/templates` | Liste et crée des modèles de bons. |
| GET / PATCH / PUT / POST / DELETE | `/gift-cards/templates/{id}` | Gère un modèle. |
| GET | `/gift-cards/templates/{id}/preview` | Affiche un modèle pour vérification. |
| GET | `/store-credit/customer/{user_id}` | L’avoir boutique d’un client. |
| POST | `/store-credit/issue` | Émet un avoir boutique (`user_id`, `amount`). |

### Routes du client {#customer-routes}

| Méthode | Chemin | Rôle | Permission |
| --- | --- | --- | --- |
| GET | `/public/gift-cards/check` | Consulte le solde d’un code (`code`). | Publique, avec limite de débit |
| POST | `/public/gift-cards/apply` | Applique un code au panier (`code`). | Nonce, avec limite de débit |
| DELETE | `/public/gift-cards/remove` | Retire un code appliqué (`code`). | Nonce, avec limite de débit |
| GET | `/public/gift-cards/applied` | Ce qui est appliqué à ce panier. | Publique, avec limite de débit |
| GET | `/public/gift-cards/my-cards` | Les cartes du client connecté. | Utilisateur connecté |
| POST | `/public/gift-cards/transfer` | Cède une carte à quelqu’un d’autre. | Utilisateur connecté |

Le transfert exige un client connecté : c’est ce qui rattache un transfert à une identité responsable.

## Intégration à WooCommerce {#woocommerce-integration}

| Domaine | Hooks |
| --- | --- |
| Type de produit | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_product_options_general_product_data`, `woocommerce_process_product_meta_gift_card` |
| Panier | `woocommerce_add_cart_item_data`, `_get_cart_item_from_session`, `_get_item_data`, `_add_to_cart_validation`, `_after_cart_item_quantity_update`, `_cart_item_removed`, `_cart_emptied` |
| Totaux | `woocommerce_before_calculate_totals`, `_cart_calculate_fees`, `_cart_totals_before_order_total`, `_review_order_before_order_total` |
| Coupons | `woocommerce_applied_coupon`, `_removed_coupon`, `_cart_coupon` |
| Commande | `woocommerce_checkout_create_order_line_item`, `_order_status_processing`, `_order_status_completed` : la carte est émise une fois la commande payée |
| Remboursements | `woocommerce_create_refund`, `woocommerce_order_refunded` |
| Compte | `woocommerce_account_menu_items`, `woocommerce_account_dashboard`, et le point de terminaison de compte propre au module |
| Affichage de la commande | `woocommerce_order_details_after_order_table`, `woocommerce_admin_order_totals_after_total` |
| AJAX | `wp_ajax_aiowc_apply_gift_card` / `_remove_gift_card`, et la paire `nopriv` pour les clients non connectés |

Le module enregistre aussi des **déclencheurs d’automatisation d’e-mails** par `aiowc_ea_register_triggers` : les événements des cartes cadeaux peuvent ainsi piloter les séquences du module E-mails et automatisations.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_gift_cards` | Les cartes, avoir boutique compris, avec leurs soldes, leur devise, leur destinataire, leur envoi et leur expiration. |
| `{prefix}aiowc_gift_card_transactions` | Chaque mouvement : type, montant, solde avant et après, devise et montant d’origine, commande, carte liée en cas de transfert, et une note. |
| `{prefix}aiowc_gift_card_templates` | Les modèles de bons : nom, slug, modèle par défaut ou non, configuration du modèle en JSON, URL d’aperçu. |

Ces noms appartiennent à ce module. Le module distinct [Cartes cadeaux et bons d’achat](/modules/reference/gift-cards-advanced) garde ses propres tables sous un préfixe `gc_` : les deux ne partagent jamais une ligne.

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_gc_scheduled_delivery` | toutes les 15 minutes | Envoie les cartes dont la date d’envoi est arrivée. |
| `aiowc_gc_expiration_check` | tous les jours, à minuit | Fait expirer les cartes dont la date est passée. |
| `aiowc_gc_expiration_reminder` | tous les jours, à 9 h | Prévient les clients dont la carte va bientôt expirer. |
| `aiowc_gc_log_cleanup` | toutes les semaines | Élague les anciennes lignes du journal. |

Les quatre tournent sur WP-Cron à des heures choisies délibérément, et non à l’heure où le module s’est trouvé activé.

## Hooks d’action pour les intégrateurs {#action-hooks-for-integrators}

Ce module offre aux intégrateurs la plus large surface de l’extension. Les événements du cycle de vie sont `aiowc_gift_card_created`, `_delivered`, `_redeemed`, `_expiring`, `_expired`, `_transferred`, `_applied_to_cart`, `_removed_from_cart`, `_balance_adjusted`, `_code_generated` et `aiowc_store_credit_issued`.

Les filtres sont `aiowc_gift_card_validation`, `_pdf_template`, `_email`, `_delivery_email`, `_reminder_email`, `_redemption_base_url`, ainsi que `aiowc_get_enabled_currencies` et `aiowc_get_exchange_rate` pour les devises, et `aiowc_ea_fire_trigger` pour l’automatisation des e-mails.

## Limites des droits {#entitlement-limits}

Le droit `vouchers` est une autorisation accordée ou non, sans plafond sur le nombre de cartes, de transactions ou de modèles. Les limites de montant sont des réglages de la boutique.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement. La route `/gift-cards/diagnostics` donne plus de détails que le seul contrôle de santé.

## Limites connues {#known-gaps}

- **La solution de repli du code QR appelle un point de terminaison tiers de Google avec l’URL d’utilisation dans la chaîne de requête**, car aucune bibliothèque QR n’est livrée avec l’extension. Installez `chillerlan/php-qrcode` ou `endroid/qr-code` pour générer l’image localement.
- **La clé de droit est `vouchers` alors que la clé du module est `gift_cards`**, un vrai piège quand on lit une licence ou qu’on branche une intégration.
- Tant que le module Avoir boutique n’est pas activé, les cartes d’avoir de ce module restent séparées des soldes de [Coupons intelligents avancés](/modules/reference/smart-coupons-advanced) ; l’avis d’administration est le seul signal.
- Les réglages ne sont pas déclarés comme valeurs par défaut sur le module : aucun endroit unique du code n’indique quels sont ses réglages ni leurs valeurs par défaut.
