---
id: abandoned-cart
title: "Récupération des paniers abandonnés"
description: "Enregistrez les paniers laissés avant le paiement et envoyez à l’acheteur un lien qui restaure le sien, avec un coupon à usage unique si vous le souhaitez, selon le calendrier que vous fixez."
keywords:
  - woocommerce abandoned cart
  - cart recovery email
  - recovery coupon
  - empora abandoned cart
format: md
---
## Présentation {#overview}

Le module Récupération des paniers abandonnés enregistre les paniers que les acheteurs quittent sans passer au paiement, puis leur envoie par e-mail un lien qui restaure le panier, accompagné si vous le souhaitez d’un coupon WooCommerce à usage unique. Les relances partent selon le calendrier fixé par le propriétaire de la boutique.

Il s’adresse aux boutiques qui veulent relancer les paiements inachevés sans ajouter de service externe. La capture, la planification, l’envoi et le nettoyage s’exécutent tous dans l’installation WordPress de la boutique, et les e-mails partent par `wp_mail`.

Ce module envoie des rappels de panier et rien d’autre. Pour écrire aux clients après d’autres événements, comme une première commande, un remboursement ou un produit de retour en stock, créez un scénario dans [E-mails et automatisations](/modules/reference/email-automation).

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `abandoned_cart` |
| Niveau | Premium |
| Clé de droit | `abandoned_cart` |
| Onglet d’administration | `abandoned-cart`, dans **Marketing et e-mails** |
| Option d’activation | `aiowc_module_enabled_abandoned_cart` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

La classe du module est construite au démarrage, mais elle n’enregistre aucun hook, aucune route REST et aucune tâche tant que le module n’est pas activé depuis l’écran Modules, et il ne peut l’être que si la licence accorde le droit `abandoned_cart`. L’activer crée les trois tables listées plus bas, enregistre les réglages par défaut et planifie les trois tâches en arrière-plan. Le désactiver annule leur planification ; les tables et leurs lignes restent en place.

## Réglages {#settings}

Les réglages sont stockés dans une seule ligne d’option, `aiowc_ac_settings`, enregistrée avec `autoload=false`. Les installations antérieures à cette ligne groupée conservent une option par clé, nommée `aiowc_ac_<key>` ; ces options sont migrées à la première lecture qui suit la mise à jour.

| Nom dans l’API | Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- | --- |
| `abandonTimeout` | `abandon_timeout` | `60` | Minutes d’inactivité après lesquelles un panier capturé est considéré comme abandonné. |
| `enableGuestCapture` | `enable_guest_capture` | `true` | Indique si le script de la page de paiement capture l’adresse des visiteurs non connectés. |
| `emailSequence` | `email_sequence` | `[1, 3, 7]` | Délais, **en heures**, auxquels chaque e-mail de relance est planifié après l’abandon. |
| `autoCoupon` | `auto_coupon` | `true` | Indique si un coupon de relance est créé et inclus dans l’e-mail. |
| `couponDiscountType` | `coupon_discount_type` | `percent` | `percent` crée un coupon en pourcentage ; toute autre valeur crée une remise fixe sur le panier. |
| `couponValue` | `coupon_value` | `10` | Montant de la remise, lu selon le type ci-dessus. |
| `couponExpiry` | `coupon_expiry` | `7` | Nombre de jours avant l’expiration du coupon généré. |
| `cleanupDays` | `cleanup_days` | `30` | Âge en jours à partir duquel la tâche de nettoyage supprime les lignes des paniers non récupérés. |
| `emailFromName` | `email_from_name` | titre du site | Nom d’expéditeur des e-mails de relance. |
| `emailFromAddress` | `email_from_address` | adresse e-mail d’administration du site | Adresse d’expéditeur des e-mails de relance. |

`emailSequence` est écrit dans l’option sous forme de tableau JSON et relu comme un tableau. Chaque valeur est passée à `strtotime()` comme un nombre d’heures : la valeur par défaut envoie donc les e-mails environ 1, 3 et 7 heures après que le panier a été marqué comme abandonné. Des heures, pas des jours.

Trois objets d’e-mail sont livrés avec le module (« Vous avez oublié quelque chose. », « Votre panier vous attend », « Dernière chance de terminer votre achat »). Ils sont attribués selon leur position, et une séquence de plus de trois envois réutilise le premier objet pour tous les messages suivants. Les objets ne sont pas configurables.

## Écran d’administration {#admin-screen}

L’onglet **Paniers abandonnés** affiche les statistiques de récupération et les paniers capturés :

- Des chiffres de synthèse lus depuis `GET /abandoned-carts/stats`.
- Un tableau paginé des paniers (client, nombre d’articles, valeur du panier, temps écoulé depuis l’abandon et état), avec un filtre d’état qui propose tous les paniers, abandonnés, récupérés, convertis et expirés.
- Un bouton d’actualisation, et un bouton pour réessayer quand une requête échoue.

L’écran est en lecture seule. Les points de terminaison des réglages ci-dessous existent, mais aucune commande de cet écran n’y écrit : les valeurs par défaut livrées s’appliquent donc, sauf si la route des réglages est appelée directement.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes se trouvent dans l’espace de noms `aiowc/v1`. Ci-dessous, « Gestion » signifie que l’appelant a besoin de `manage_woocommerce`, plus un nonce REST valide quand la requête est authentifiée par cookie.

| Méthode | Chemin | Description | Arguments requis |
| --- | --- | --- | --- |
| GET | `/abandoned-carts` | Liste les paniers ; accepte `page`, `per_page`, `status`. | – |
| GET | `/abandoned-carts/{id}` | Lit un panier. | `id` |
| POST | `/abandoned-carts/capture` | Capture un panier et son adresse e-mail depuis la page de paiement. | `email` |
| GET | `/abandoned-carts/overview` | Totaux pour la vue d’ensemble de l’administration. | – |
| GET / POST | `/abandoned-carts/unsubscribe` | Arrête les rappels pour l’adresse d’un lien d’e-mail signé ; publique et à débit limité. | `e`, `t` |
| GET | `/abandoned-carts/stats` | Statistiques de récupération. | – |
| GET | `/abandoned-carts/settings` | Lit les réglages ci-dessus. | – |
| PUT / PATCH / POST | `/abandoned-carts/settings` | Met à jour les réglages ci-dessus. | – |
| GET | `/abandoned-carts/track/open/{email_id}` | Enregistre l’ouverture d’un e-mail. | `email_id` |
| GET | `/abandoned-carts/track/click/{email_id}` | Enregistre un clic sur un lien. | `email_id` |

Les permissions diffèrent selon la route :

| Groupe de routes | Permission |
| --- | --- |
| Tout, sauf la capture et le suivi | Gestion (`manage_woocommerce`). |
| `/abandoned-carts/capture` | Ouverte aux visiteurs non connectés, mais exige un nonce REST et reste limitée à 10 requêtes par minute. |
| Les deux routes `/abandoned-carts/track/...` | Lectures ouvertes, limitées à 120 requêtes par minute et par appelant. |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `wp_enqueue_scripts` | Sur la page de paiement uniquement, charge `assets/js/cart-capture.js` et lui transmet l’URL de capture, un nonce REST, le réglage de capture des visiteurs et l’état de connexion du visiteur. |
| `woocommerce_checkout_order_processed` | Note que le panier a abouti à une commande. |
| `woocommerce_order_status_completed` | Marque le panier correspondant comme converti. |
| `woocommerce_payment_complete` | Marque le panier correspondant comme converti. |
| `template_redirect` | Traite un lien de récupération entrant. |
| `woocommerce_applied_coupon` | Note l’utilisation d’un coupon de relance. |

### Liens de récupération {#recovery-links}

Un lien de récupération porte `aiowc_recover` (l’identifiant du panier), `aiowc_t` (une signature calculée sur les identifiants du panier et de l’e-mail) et, éventuellement, `email_id` et `coupon`. La signature est vérifiée avant le chargement de tout enregistrement, car les identifiants de panier se suivent et la restauration écrit l’adresse du client d’origine dans la session WooCommerce du visiteur actuel. Un lien non signé ou modifié ne produit aucun effet.

### Coupons {#coupons}

Quand `autoCoupon` est activé, le module crée un vrai `WC_Coupon` dont le code a la forme `AIOWC-XXXXXXXX`, limité à un usage individuel, avec une limite d’utilisation de 1 et une date d’expiration calculée à partir de `couponExpiry`. Un même coupon est réutilisé pour un panier tant qu’il n’a pas servi.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_abandoned_carts` | Paniers capturés, avec leur contenu, leur valeur, l’adresse du client et leur état. |
| `{prefix}aiowc_recovery_emails` | Messages de relance planifiés et envoyés, avec leur état. |
| `{prefix}aiowc_recovery_coupons` | Coupons générés pour un panier, avec leur type, leur valeur, leur expiration et leur utilisation. |

## Tâches en arrière-plan {#background-jobs}

Ce sont trois actions récurrentes d’Action Scheduler dans le groupe `aiowc`, planifiées à l’activation du module et retirées à sa désactivation.

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_ac_detect_abandoned` | 15 minutes | Marque comme abandonnés les paniers capturés une fois `abandonTimeout` écoulé, et planifie la séquence d’e-mails. |
| `aiowc_ac_send_recovery_email` | 5 minutes | Envoie les messages arrivés à échéance. Les messages en attente d’un panier qui n’est plus abandonné sont annulés. |
| `aiowc_ac_cleanup` | 24 heures | Supprime les lignes de paniers plus anciennes que `cleanupDays`, les lignes de suivi expirées et les coupons WooCommerce expirés dont le code commence par `AIOWC-`. |

## Limites des droits {#entitlement-limits}

Le droit est une autorisation unique, accordée ou non : sans `abandoned_cart`, le module reste verrouillé, et tant que ce droit manque, rien de ce qui précède ne se charge. La licence ne fixe aucun quota par enregistrement pour ce module : les volumes de paniers, d’e-mails et de coupons ne sont bornés que par les réglages ci-dessus.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce n’est pas actif ; sinon, il indique qu’il fonctionne normalement.
