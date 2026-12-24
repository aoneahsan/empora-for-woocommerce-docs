---
id: sms-advanced
title: "Marketing et notifications par SMS"
description: "Écrivez aux clients par SMS avec votre propre compte Twilio : une liste d’abonnés avec consentement, des campagnes immédiates ou programmées et des messages selon la commande."
keywords:
  - woocommerce sms
  - twilio integration
  - sms campaigns
  - order notifications
format: md
---
## Présentation {#overview}

Le module Marketing et notifications par SMS envoie des SMS depuis la boutique par l’intermédiaire de Twilio. Il couvre trois choses : une liste d’abonnés constituée à partir des consentements donnés au paiement et des mots-clés reçus, des campagnes marketing envoyées immédiatement ou programmées, et des messages automatiques sur l’état des commandes pour les clients qui ont donné leur consentement.

Il s’adresse aux boutiques qui ont déjà un compte Twilio. Le module ne détient aucun identifiant propre et n’envoie rien tant qu’un Account SID, un jeton d’authentification et un numéro d’envoi n’ont pas été saisis.

Les messages entrants sont traités aussi : un client qui envoie un mot-clé enregistré au numéro d’envoi peut s’inscrire, se désinscrire, ou recevoir en réponse un code de coupon ou une réponse fixe.

Si vos clients préfèrent suivre leurs commandes sur WhatsApp, c’est un module à part, avec son propre compte et ses modèles de messages : [Messagerie WhatsApp Cloud](/modules/reference/whatsapp-advanced).

Une boutique au Pakistan qui préfère envoyer ses SMS depuis son propre téléphone Android et sa carte SIM, sans compte Twilio, peut utiliser [SMS App](/ecosystem/smsapp), une autre application de Zaions ; elle ne fait pas partie de ce module.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `sms-advanced` |
| Niveau | Premium |
| Clé de droit | `sms-advanced` |
| Onglet d’administration | `sms`, dans **Marketing et e-mails** |
| Option d’activation | `aiowc_module_enabled_sms-advanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les quatre tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches en arrière-plan. Le désactiver annule leur planification. La désinstallation supprime les tables et la ligne des réglages.

Chaque hook et chaque route REST dépendent du droit : `registerHooks()` s’arrête aussitôt si la licence n’accorde pas `sms-advanced` ; sur une boutique qui ne l’a pas, les routes ne sont donc pas enregistrées du tout.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_sms_settings`, écrite avec l’autoload désactivé ; les anciennes options par clé `aiowc_sms_<key>` sont migrées à la première lecture.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_sms` | `true` | Interrupteur général de l’envoi. |
| `twilio_account_sid` | `''` | L’Account SID de Twilio. |
| `twilio_auth_token` | `''` | Le jeton d’authentification de Twilio. En écriture seule par REST : une valeur vide conserve celle qui est stockée. |
| `from_number` | `''` | Le numéro d’envoi, au format E.164. |
| `opt_in_required` | `true` | N’écrire qu’aux numéros inscrits par la boutique ou par un mot-clé. |
| `message_retention` | `180` | Le nombre de jours d’historique des messages conservés avant que la tâche de nettoyage ne les supprime. Ramené entre 1 et 3 650 à l’enregistrement. |

S’il manque le SID, le jeton ou le numéro d’envoi, `SMSGatewayService::send()` refuse avec `no_credentials`, et le contrôle de santé signale un avertissement.

## Écran d’administration {#admin-screen}

L’onglet **SMS** est un écran unique, sans sous-onglets :

- **Connexion** : connecté ou non, le fournisseur, le numéro d’envoi, et une remarque quand l’envoi est désactivé.
- **Solde du compte** : le solde indiqué par Twilio, ou la raison pour laquelle il n’a pas pu être lu.
- **Configuration du fournisseur** : un formulaire qui couvre les six réglages ci-dessus, validé dans le navigateur avant l’envoi.
- **Envoyer un SMS de test** : une boîte de dialogue qui envoie un message au numéro que vous saisissez, pour confirmer que les identifiants fonctionnent.

L’écran appelle quatre routes : `GET /sms/status`, `GET /sms/settings`, `PUT /sms/settings` et `POST /sms/send-test`. Les campagnes, les mots-clés, les abonnés et les statistiques n’ont pas d’écran (voir [Limites connues](#known-gaps)).

## Actions des mots-clés {#keyword-actions}

Une ligne de mot-clé porte une action, et le gestionnaire des messages entrants retient le premier mot-clé trouvé dans le corps du message, sans tenir compte de la casse :

| Action | Effet |
| --- | --- |
| `opt_in` | Inscrit le numéro expéditeur. |
| `opt_out` | Désinscrit le numéro expéditeur. |
| `coupon` | Répond avec le code de coupon du mot-clé. |
| `info` / `custom` | Répond avec le modèle de réponse du mot-clé. |

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`. Sauf mention contraire, elles exigent `manage_woocommerce` (plus un nonce REST pour les requêtes authentifiées par cookie) et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/sms/settings` | Lit les réglages ci-dessus. | – |
| PUT / PATCH / POST | `/sms/settings` | Met à jour les réglages ci-dessus ; seuls les champs envoyés sont écrits. | – |
| GET | `/sms/status` | L’état de la connexion, le numéro d’envoi et le solde Twilio. | – |
| POST | `/sms/send-test` | Envoie un message immédiatement. | `phone`, `message` |
| GET | `/sms/campaigns` | Liste les campagnes. | – |
| POST | `/sms/campaigns` | Crée une campagne. | – |
| POST | `/sms/campaigns/{id}/send` | Met tout de suite la campagne en file d’attente pour son segment. | `id` |
| POST | `/sms/campaigns/{id}/schedule` | Programme la campagne à une date future. | `id`, `scheduled_for` |
| GET | `/sms/analytics` | Les statistiques des messages sur `days` jours (30 par défaut). | – |
| GET | `/sms/keywords` | Liste les mots-clés entrants. | – |
| POST | `/sms/keywords` | Crée un mot-clé. | – |
| DELETE | `/sms/keywords/{id}` | Supprime un mot-clé. | `id` |
| POST | `/sms/subscribe` | Inscrit un numéro. Ouverte aux visiteurs non connectés ; nonce REST requis, 30 requêtes par minute. | `phone` |
| POST | `/sms/opt-out` | Désinscrit un numéro. Même protection que pour l’inscription. | `phone` |
| POST | `/sms/webhook` | Le webhook des messages entrants de Twilio. Répond en TwiML, et non avec l’enveloppe. | – |

La route du webhook accepte des requêtes non authentifiées, puisque c’est Twilio qui les envoie, et authentifie chacune en recalculant le HMAC `X-Twilio-Signature` avec le jeton d’authentification stocké, puis en le comparant en temps constant. Une requête qui échoue à cette vérification est refusée avec `403 invalid_signature`.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_checkout_after_terms_and_conditions` | Affiche la case de consentement aux SMS sur le formulaire de paiement. |
| `woocommerce_checkout_create_order` | Inscrit le téléphone de facturation quand la case a été cochée, et enregistre `_aiowc_sms_opt_in` sur la commande. |
| `woocommerce_order_status_changed` | Met en file d’attente un message d’état pour le numéro de facturation quand il correspond à un abonné actif. |

Des messages de commande sont produits pour `processing`, `completed`, `on-hold`, `cancelled` et `refunded`. Tout autre état n’en produit aucun. Rien n’est envoyé pendant la requête elle-même : les messages sont mis en file d’attente, puis vidés par le cron.

**Code court** : `[aiowc_sms_subscribe]` affiche un formulaire d’inscription ; son envoi POST est traité sur `init`.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_sms_subscribers` | Une ligne par numéro de téléphone : état, horodatages d’inscription et de désinscription, identifiant d’utilisateur facultatif. |
| `{prefix}aiowc_sms_campaigns` | Le texte de la campagne, son segment, sa programmation, son état, et les nombres de messages envoyés, remis et en échec. |
| `{prefix}aiowc_sms_messages` | Chaque message en file d’attente, envoyé ou entrant, avec son SID Twilio et le texte de l’erreur. |
| `{prefix}aiowc_sms_keywords` | Le mot-clé, l’action, le modèle de réponse et un code de coupon facultatif. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_sms_send_queue` | 5 minutes (`aiowc_every_5_minutes`, ajouté par la tâche) | Envoie jusqu’à 50 messages en file d’attente par passage et met à jour les décomptes des campagnes. |
| `aiowc_sms_cleanup` | tous les jours | Supprime les messages remis depuis plus de `message_retention` jours, et marque comme terminée une campagne en cours d’envoi ou programmée dès que ses décomptes montrent qu’elle est achevée. |

## Limites des droits {#entitlement-limits}

`sms-advanced` est une autorisation accordée ou non. Il ne comporte aucun quota de messages propre : le solde et la tarification du compte Twilio sont le vrai plafond, et c’est pourquoi l’écran d’administration lit le solde. Les limites de formule inscrites dans la licence (produits, commandes, clients, exports) ne sont pas appliquées par ce module.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent, quand WooCommerce est inactif, ou quand le SID, le jeton d’authentification ou le numéro d’envoi est vide. Sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- L’écran d’administration ne couvre que la connexion, les réglages et un envoi de test. Les campagnes, les mots-clés, les abonnés et le journal des messages sont accessibles par REST, mais n’ont pas d’écran.
- Le segment d’une campagne est stocké en JSON libre sur la ligne de la campagne ; il n’existe pas d’outil pour construire un segment.
- Twilio est la seule passerelle. `SMSGatewayService` envoie directement à l’API de Twilio et ne comporte aucune abstraction de fournisseur.
