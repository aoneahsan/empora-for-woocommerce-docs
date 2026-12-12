---
id: affiliates-advanced
title: "Affiliation (avancé)"
description: "Gérez un programme d’affiliation dans votre propre boutique : inscription des affiliés, codes d’affiliation, suivi des clics, commission sur les commandes terminées et versements."
keywords:
  - woocommerce affiliates
  - affiliate commission
  - affiliate payouts
  - referral tracking
format: md
---
## Présentation {#overview}

Le module Affiliation (avancé) permet aux clients connectés de s’inscrire comme affiliés, attribue à chacun un code d’affiliation, enregistre les clics sur leurs liens et crédite une commission quand une commande qu’ils ont apportée est terminée. Depuis l’écran d’administration, l’équipe de la boutique approuve les affiliés, publie le matériel promotionnel et marque les demandes de versement comme payées.

Il s’adresse aux boutiques qui gèrent elles-mêmes un programme d’affiliation ou de partenariat. Rien ne paie un affilié automatiquement : le module enregistre ce qui est dû et ce qui a été demandé, et une personne règle le montant en dehors de l’extension.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `affiliates-advanced` |
| Niveau | Premium |
| Clé de droit | `affiliates-advanced` |
| Onglet d’administration | `affiliates`, dans **Marketing et e-mails** |
| Option d’activation | `aiowc_module_enabled_affiliates-advanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

`registerHooks()` revérifie le droit de licence et s’arrête aussitôt s’il manque : le suivi, les codes courts, les tâches et les routes REST n’existent donc que si le module est à la fois activé et couvert par le droit. L’activer crée les cinq tables ci-dessous et planifie les trois tâches ; le désactiver annule leur planification. La désinstallation supprime les tables.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_aff_settings` ; les anciennes options par clé `aiowc_aff_<key>` sont migrées à la première lecture.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `require_approval` | `true` | Indique si un nouvel affilié commence à l’état `pending` plutôt que `approved`. |
| `default_commission_rate` | `10.0` | Pourcentage appliqué au total de la commande quand l’affilié n’a pas de taux qui lui est propre. |
| `cookie_duration` | `30` | Durée de vie du cookie d’affiliation, en jours. |
| `min_payout_amount` | `50.0` | Solde qu’un affilié doit atteindre pour qu’une demande de versement soit acceptée. |
| `exclude_coupon_orders` | `false` | Activé, une commande qui a utilisé un coupon, quel qu’il soit, ne rapporte aucune commission. |
| `two_tier_enabled` | `false` | Activé, le parent de l’affilié qui a apporté la vente gagne aussi la moitié de la commission de cet affilié. |
| `commission_on_refund` | `deduct` | Règle enregistrée pour une commande remboursée. |
| `click_retention_days` | `180` | Âge à partir duquel la tâche de nettoyage supprime les lignes de clics. |

Deux réglages n’atteignent pas le chemin REST. `AffiliatesController` construit ses propres `AffiliateService` et `PayoutService` sans arguments : `POST /affiliates/register` se comporte donc toujours comme si `require_approval` valait `true`, et `POST /affiliates/request-payout` applique toujours le minimum par défaut du service, soit 50. `commission_on_refund` est lu par le service des commissions et exposé par `commissionOnRefundPolicy()`, mais aucun hook de remboursement n’est enregistré et `markRefunded()` n’est appelé nulle part : pour l’instant, ce réglage ne change rien.

## Écran d’administration {#admin-screen}

L’onglet **Affiliés** est un annuaire des partenaires :

- Un filtre d’état (actifs, en attente d’approbation, suspendus, refusés) qui pilote `GET /affiliates/admin/affiliates?status=…`.
- Un tableau des affiliés avec le partenaire, son code, son taux de commission, ses gains approuvés et son état.
- Des actions par ligne pour approuver, suspendre ou refuser, chacune envoyant un `PATCH` à l’affilié.
- Un chiffre de synthèse pour les commissions approuvées.

Le matériel promotionnel et les versements ont des routes REST d’administration, mais pas d’écran : on n’y accède qu’en appelant l’API directement.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`. « Gestion » signifie `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie.

### Côté affiliés {#affiliate-facing}

| Méthode | Chemin | Description | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| POST | `/affiliates/register` | Inscrit l’utilisateur actuel comme affilié ; accepte `payment_email` et `tax_info`. | – | Connecté |
| GET | `/affiliates/dashboard` | Totaux du compte d’affilié de l’utilisateur actuel. | – | Connecté |
| GET | `/affiliates/commissions` | Les lignes de commission de l’utilisateur actuel. | – | Connecté |
| POST | `/affiliates/generate-link` | Construit une URL d’affiliation ; `target_url` vaut par défaut l’accueil du site. | – | Connecté |
| POST | `/affiliates/request-payout` | Demande un versement. `payment_method` est un libellé enregistré avec la demande, `paypal` par défaut ; l’extension ne prélève ni n’envoie aucun paiement. | – | Connecté |
| GET | `/affiliates/materials` | Liste le matériel promotionnel actif (jusqu’à 100 éléments). | – | Ouverte, avec limite de débit |

`request-payout` refuse un affilié dont l’état n’est pas `approved`, et refuse aussi la demande quand le solde est inférieur au minimum.

### Administration {#administration}

| Méthode | Chemin | Description | Arguments requis |
| --- | --- | --- | --- |
| GET | `/affiliates/admin/affiliates` | Liste les affiliés ; lit un filtre `status`, `pending` par défaut. | – |
| PUT / PATCH / POST | `/affiliates/admin/affiliates/{id}` | Change l’état d’un affilié. | `status` |
| GET | `/affiliates/admin/materials` | Liste le matériel promotionnel. | – |
| POST | `/affiliates/admin/materials` | Crée un élément de matériel promotionnel. | – |
| PUT / PATCH / POST | `/affiliates/admin/materials/{id}` | Met à jour un élément de matériel promotionnel. | – |
| DELETE | `/affiliates/admin/materials/{id}` | Supprime un élément de matériel promotionnel. | – |
| GET | `/affiliates/admin/payouts` | Liste les demandes de versement. | – |
| PUT / PATCH / POST | `/affiliates/admin/payouts/{id}` | Change l’état d’un versement ; accepte une `note`. | `status` |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `init` (priorité 5) | Lit `ref` ou `aff` dans la chaîne de requête, enregistre une ligne de clic et écrit un cookie `aiowc_aff` qui contient le code et l’identifiant du clic pendant `cookie_duration` jours. |
| `woocommerce_order_status_completed` | Lit le cookie, vérifie que l’affilié est approuvé, enregistre la conversion sur le clic et crée la ligne de commission. |
| `cron_schedules` | Enregistre un intervalle hebdomadaire pour la tâche des versements. |

La commission est calculée sur le total de la commande. Quand `exclude_coupon_orders` est activé et que la commande a utilisé un coupon, quel qu’il soit, rien n’est crédité. Quand `two_tier_enabled` est activé et que l’affilié a un parent, ce parent reçoit la moitié du montant de l’affilié ; mais aucune route livrée ne définit de parent, si bien que ce cas est inaccessible par l’API.

### Codes courts {#shortcodes}

| Code court | Affiche |
| --- | --- |
| `[aiowc_affiliate_dashboard]` | Le tableau de bord propre à l’affilié connecté. |
| `[aiowc_affiliate_register]` | Le formulaire d’inscription des affiliés. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_affiliates` | Comptes d’affiliés : utilisateur, code, état, e-mail de paiement, informations fiscales, parent éventuel. |
| `{prefix}aiowc_affiliate_commissions` | Lignes de commission par commande, avec niveau et état. |
| `{prefix}aiowc_affiliate_clicks` | Clics d’affiliation avec adresse IP, agent utilisateur, référent et URL d’arrivée. |
| `{prefix}aiowc_affiliate_payouts` | Demandes de versement et leur état. |
| `{prefix}aiowc_affiliate_materials` | Éléments de matériel promotionnel. |

## Tâches en arrière-plan {#background-jobs}

Des événements WP-Cron, planifiés à l’activation et retirés à la désactivation.

| Hook | Calendrier | Travail |
| --- | --- | --- |
| `aiowc_affiliate_process_commissions` | Quotidien | Approuve les commissions en attente dont la commande est terminée, par lots de 500. Ne fait rien du tout tant que `require_approval` est activé. |
| `aiowc_affiliate_payouts` | Hebdomadaire | Compte les versements demandés et déclenche `aiowc_affiliate_payouts_pending_notice`. Aucun argent n’est déplacé, et l’état des versements ne change pas. |
| `aiowc_affiliate_cleanup_clicks` | Quotidien | Supprime les lignes de clics plus anciennes que `click_retention_days`. |

## Limites des droits {#entitlement-limits}

`affiliates-advanced` est une autorisation accordée ou non, vérifiée deux fois : une première avant que le module puisse être activé, puis dans `registerHooks()`. La licence ne fixe aucun quota par affilié, par clic ou par commission. Les seules bornes chiffrées du module sont ses propres réglages et les tailles de lots ci-dessus (500 commissions par passage, 500 demandes de versement lues, 100 éléments de matériel listés, 200 affiliés par appel de liste en administration).

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.
