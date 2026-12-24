---
id: whatsapp-advanced
title: "Messagerie WhatsApp Cloud"
description: "Reliez WooCommerce à l’API WhatsApp Business Cloud : une liste de contacts, des messages sortants en file d’attente, des modèles synchronisés, un webhook signé et un bouton de chat."
keywords:
  - woocommerce whatsapp
  - whatsapp business api
  - order notifications
  - chat button
format: md
---
## Présentation {#overview}

Le module Messagerie WhatsApp Cloud connecte la boutique à l’API WhatsApp Business Cloud. Il tient une liste de contacts, met en file d’attente les messages sortants et les envoie selon une planification, synchronise les modèles de messages approuvés du compte professionnel, reçoit les événements entrants par un webhook signé, et peut ajouter à la boutique un bouton flottant pour discuter sur WhatsApp.

Il s’adresse aux boutiques qui ont déjà un compte WhatsApp Business, un identifiant de numéro de téléphone et un jeton d’accès permanent fourni par Meta. Rien n’est envoyé tant que ces informations ne sont pas saisies.

Les messages d’état de commande sont envoyés sous forme de **modèles**, et non en texte libre, car WhatsApp ne permet à une entreprise d’ouvrir une conversation qu’avec un modèle approuvé.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `whatsapp-advanced` |
| Niveau | Premium |
| Clé de droit | `whatsapp-advanced` |
| Onglet d’administration | `whatsapp`, dans **Marketing et e-mails** |
| Option d’activation | `aiowc_module_enabled_whatsapp-advanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches. `registerHooks()` s’arrête aussitôt quand la licence n’accorde pas `whatsapp-advanced` : sans ce droit, ni les hooks ni les routes n’existent.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_wa_settings`. Les trois secrets sont en écriture seule via REST : envoyer une valeur vide conserve ce qui est stocké, et les lectures renvoient un booléen `*_set` plutôt que la valeur.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_whatsapp` | `true` | Interrupteur général des envois. |
| `phone_number_id` | `''` | L’identifiant du numéro de téléphone de l’API Cloud d’où partent les messages. |
| `access_token` | `''` | Le jeton d’accès Meta. En écriture seule. |
| `business_account_id` | `''` | L’identifiant du compte WhatsApp Business, utilisé par la synchronisation des modèles. |
| `business_phone` | `''` | Le numéro public derrière le bouton de discussion et le lien `wa.me`. |
| `webhook_verify_token` | `''` | Protège uniquement la vérification ponctuelle de l’abonnement, en `GET`. En écriture seule. |
| `app_secret` | `''` | Le secret de l’application Meta, qui sert à vérifier la signature de chaque événement entrant. En écriture seule. |
| `enable_chat_button` | `true` | Affiche le bouton flottant de discussion. |
| `chat_button_label` | `''` | Le texte du bouton ; vide, il prend la valeur « Chat on WhatsApp ». |
| `notify_order_status` | `true` | Envoie un modèle quand une commande change d’état. |
| `status_templates` | `processing → order_confirmed`, `completed → order_delivered`, `shipped → order_shipped` | Le modèle envoyé pour chaque état de commande. |

`webhook_verify_token` et `app_secret` sont deux identifiants distincts pour deux contrôles distincts, et les deux sont nécessaires : le premier est ce que Meta renvoie lors du premier abonnement du webhook, le second ce qui prouve que chaque événement ultérieur vient bien de Meta.

## Écran d’administration {#admin-screen}

L’onglet **WhatsApp** comporte trois sous-onglets.

**Connexion** indique si le module est connecté (un identifiant de numéro de téléphone et un jeton d’accès sont tous deux présents), le compte professionnel et son numéro, l’URL de discussion `wa.me`, l’URL du webhook à déclarer auprès de Meta, si le jeton de vérification et le secret d’application sont définis, le nombre de modèles par état, la date de la dernière synchronisation des modèles et le nombre de contacts par état.

**Modèles** liste les modèles synchronisés et lance une nouvelle synchronisation.

**Automatisations** réunit les champs ci-dessus.

## Messages et contacts {#messages-and-contacts}

Un contact est un numéro de téléphone avec un état (`pending` tant qu’il n’est pas actif), un identifiant WhatsApp facultatif, un nom et un utilisateur lié facultatif.

Les messages sortants ne sont jamais envoyés pendant le traitement d’une requête de page. Ils sont écrits dans la table des messages avec l’état `queued`, et la tâche d’envoi les vide par lots. Chaque message enregistre son identifiant de message WhatsApp et, à mesure que le webhook les signale, ses heures d’envoi, de remise et de lecture.

Les messages d’état de commande ne sont mis en file d’attente que si le numéro de facturation correspond à un contact **actif** : un client qui n’a jamais donné son accord ne reçoit aucun message.

## Webhook {#webhook}

Deux routes partagent un même chemin et sont toutes deux ouvertes, car Meta les appelle sans authentification :

- `GET /whatsapp/webhook` répond à la vérification d’abonnement de Meta en renvoyant le défi (challenge) quand `hub_verify_token` correspond à `webhook_verify_token`.
- `POST /whatsapp/webhook` vérifie la signature `X-Hub-Signature-256` de Meta (un HMAC-SHA256 du corps brut de la requête, avec `app_secret` pour clé, comparé en temps constant) avant que la charge utile n’atteigne un gestionnaire. **Sans secret d’application configuré, le contrôle échoue en refusant** : l’événement est rejeté avec `403 whatsapp_app_secret_missing`, et une boutique doit donc définir ce secret pour que les événements entrants fonctionnent.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1`. À l’exception des deux routes du webhook, toutes exigent `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie, et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/whatsapp/status` | L’état de la connexion, l’URL du webhook, les indicateurs d’identifiants, le nombre de modèles et de contacts. | – |
| GET | `/whatsapp/settings` | Les réglages, chaque secret étant réduit à un indicateur `*_set`. | – |
| PUT / PATCH / POST | `/whatsapp/settings` | Met à jour les réglages ; un secret vide conserve la valeur stockée. | – |
| POST | `/whatsapp/send` | Met en file d’attente un message texte simple vers un numéro. | `to`, `body` |
| POST | `/whatsapp/template/send` | Met en file d’attente un message modèle, avec `variables` et `lang`. | `to`, `template` |
| GET | `/whatsapp/templates` | Les modèles conservés localement. | – |
| POST | `/whatsapp/templates/sync` | Récupère les modèles du compte professionnel. | – |
| GET | `/whatsapp/webhook` | La vérification d’abonnement de Meta. Répond avec le défi brut, sans l’enveloppe. | – |
| POST | `/whatsapp/webhook` | Les événements entrants, authentifiés par signature. | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_order_status_changed` | Met en file d’attente le modèle associé au nouvel état, pour les contacts actifs uniquement. |
| `wp_footer` | Affiche le bouton flottant de discussion, qui pointe vers `wa.me/{number}`. |

Le gestionnaire de commandes n’est pas enregistré du tout quand `notify_order_status` est désactivé ou que la correspondance entre états et modèles est vide, et le bouton de discussion n’est pas enregistré quand il est désactivé ou qu’aucun numéro professionnel n’est défini.

Le **code court** `[aiowc_whatsapp_button]` place le même lien de discussion dans le contenu.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_whatsapp_contacts` | Une ligne par numéro de téléphone : identifiant WhatsApp, nom, utilisateur lié, date de l’accord, dernier message, état. Unique par numéro. |
| `{prefix}aiowc_whatsapp_messages` | Chaque message en file d’attente, envoyé ou entrant, avec son modèle, ses variables, son identifiant WhatsApp, son erreur et ses heures d’envoi, de remise et de lecture. |
| `{prefix}aiowc_whatsapp_templates` | Les modèles synchronisés : nom (unique), langue, catégorie, corps, variables, état et date de la dernière synchronisation. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_whatsapp_send_queue` | 5 minutes (`aiowc_every_5_minutes`, ajouté par la tâche) | Envoie jusqu’à 50 messages en file d’attente par passage. |
| `aiowc_whatsapp_sync_templates` | tous les jours | Récupère les modèles approuvés du compte professionnel. |

## Limites des droits {#entitlement-limits}

`whatsapp-advanced` est une autorisation accordée ou non, sans quota de messages. Le vrai plafond tient à la tarification des conversations et aux limites de débit de Meta, ainsi qu’à son processus d’approbation des modèles : le module ne peut envoyer que des modèles déjà approuvés pour le compte professionnel.

## Limites connues {#known-gaps}

- Il n’existe pas d’écran de gestion des contacts : les contacts sont créés par les événements entrants et par les routes d’envoi, et aucune interface ne permet d’inscrire ou de désinscrire quelqu’un.
- Le journal des messages n’a pas d’écran non plus ; les heures de remise et de lecture sont enregistrées, mais ne se lisent que dans la base de données.
- La _création_ de modèles n’est pas prise en charge : les modèles sont récupérés depuis Meta, jamais envoyés vers Meta.
