---
id: livechat
title: "Chat en direct et service client"
description: "Répondez à vos clients dans WordPress : un widget de chat sur la boutique, une liste d’agents, des conversations attribuées et transférées, sans service de chat externe."
keywords:
  - woocommerce live chat
  - customer support
  - support conversations
  - chat agents
format: md
---
## Présentation {#overview}

Le module Chat en direct traite les conversations d’assistance client dans WordPress, et non par un service de chat tiers. Les visiteurs ouvrent une conversation depuis un widget affiché sur la boutique ; l’équipe y répond depuis l’écran d’administration de l’extension. La conversation reste dans la base de données de votre propre site. La seule exception est le formulaire hors ligne : ses messages sont envoyés à `offline_email`, ou à l’adresse e-mail d’administration du site quand ce réglage est vide.

C’est un module premium. Activez-le depuis **Empora → Modules** dès que votre licence inclut `livechat` ; son activation crée ses trois tables et enregistre les réglages par défaut.

Ici, les conversations commencent et restent sur votre site. Pour écrire aux clients sur WhatsApp, avec votre propre compte professionnel, utilisez [Messagerie WhatsApp Cloud](/modules/reference/whatsapp-advanced).

## Comment arrive un nouveau message {#how-a-new-message-arrives}

- **Avec un service de notification connecté** (Pusher Channels, Ably ou votre propre serveur Soketi, dans **Chat en direct → Réglages → Mises à jour en direct**), le message apparaît de l’autre côté en une seconde environ. Le service apprend seulement qu’une conversation a changé. Il ne reçoit jamais le message, un nom ni une adresse.
- **Sans service connecté**, chacun voit les nouveaux messages quand il en envoie un, ouvre le chat ou revient sur la page. Une réponse est aussi envoyée par e-mail au visiteur qui a laissé son adresse.

[Enchères](/modules/reference/auctions) utilise la même connexion.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `livechat` |
| Niveau | Premium |
| Clé de droit | `livechat` |
| Onglet d’administration | `livechat`, dans **Opérations** |
| Option d’activation | `aiowc_module_enabled_livechat` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

## Ce qu’il fait {#what-it-does}

D’après la classe du module et ses services :

- Des sessions de chat ouvertes par le visiteur, avec, en option, la saisie d’un nom et d’une adresse e-mail avant le premier message.
- Une liste d’agents conservée dans sa propre table, avec pour chaque agent un nom affiché, un nombre maximal de conversations simultanées et un statut en ligne ou hors ligne.
- L’attribution des sessions : un agent prend en charge une session en attente et peut la transférer à un autre agent.
- Un formulaire hors ligne qui recueille un message quand aucun agent n’est disponible.
- Des pièces jointes dans une session, avec une limite de taille configurable.
- Une note et un champ de commentaire recueillis quand le visiteur termine la session.
- La conservation des sessions et des messages, avec un nettoyage planifié.
- La suppression des données de chat d’un utilisateur quand son compte WordPress est supprimé (`delete_user` → `ChatService::deleteUserData()`).

## Réglages {#settings}

Les réglages sont des options individuelles, chacune préfixée par `aiowc_lc_` et enregistrée dans le groupe `aiowc_livechat`. Les valeurs par défaut viennent de `LiveChatModule::getDefaultSettings()` et sont écrites à l’activation, seulement si l’option n’existe pas déjà.

| Option (`aiowc_lc_` + clé) | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_widget` | `true` | Indique si le widget de chat s’affiche sur la boutique |
| `widget_position` | `bottom-right` | Coin auquel le widget est ancré |
| `widget_color` | `#7f54b3` | Couleur d’accent du widget |
| `welcome_message` | « Hello. How can we help you today? » | Premier message affiché à l’ouverture du widget |
| `enable_offline_form` | `true` | Indique si les visiteurs peuvent laisser un message quand aucun agent n’est en ligne |
| `offline_message` | « We are currently offline. Please leave a message. » | Texte affiché au-dessus du formulaire hors ligne |
| `offline_email` | vide | Adresse qui reçoit les messages envoyés hors ligne |
| `auto_popup_delay` | `0` | Secondes avant que le widget s’ouvre de lui-même ; `0` désactive l’ouverture automatique |
| `require_email` | `false` | Indique si un visiteur doit fournir une adresse e-mail pour commencer une conversation |
| `enable_file_upload` | `true` | Indique si les pièces jointes sont acceptées dans une session |
| `max_file_size` | `5` | Taille maximale d’une pièce jointe, en mégaoctets |
| `session_retention_days` | `90` | Âge à partir duquel les sessions fermées peuvent être nettoyées |
| `inactive_timeout_minutes` | `30` | Durée d’inactivité après laquelle la tâche d’expiration ferme une session |

L’activation est distincte de ces réglages : comme tout module, Chat en direct lit `aiowc_module_enabled_livechat`, qui vaut `false` par défaut.

## Écran d’administration {#admin-screen}

Onglet d’administration `livechat`. L’écran comporte quatre onglets (une console en direct pour les sessions en attente et acceptées, Historique, Agents et Réglages) et appelle les points de terminaison ci-dessous.

## Schéma de base de données {#database-schema}

Créées par `Schema/DatabaseSchema.php` en version de schéma `1.0.0`, que le module consigne dans sa propre option de version. Trois tables, chacune avec le préfixe de tables de WordPress :

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_chat_sessions` | Une ligne par conversation, identifiée par une clé de session publique |
| `{prefix}aiowc_chat_messages` | Les messages un par un, avec le type d’expéditeur, les champs de pièce jointe et l’état de lecture |
| `{prefix}aiowc_chat_agents` | La liste des agents, identifiés par leur ID d’utilisateur WordPress |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. D’après le fichier de contrat REST de l’extension. Tous renvoient un corps de réponse brut et non l’enveloppe partagée : un client qui les lit doit donc s’attendre aux seules données.

### Points de terminaison pour les visiteurs {#visitor-endpoints}

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/livechat/availability` | Indique si un agent est en ligne | — |
| POST | `/livechat/sessions` | Démarre une session de chat | — |
| GET | `/livechat/sessions/{session_key}` | Lit une session | `session_key` |
| POST | `/livechat/sessions/{session_key}/messages` | Envoie un message du visiteur | `session_key`, `message` |
| GET | `/livechat/sessions/{session_key}/poll` | Récupère les messages plus récents que `last_message_id` | `session_key` |
| POST | `/livechat/sessions/{session_key}/upload` | Joint un fichier à une session | `session_key` |
| POST | `/livechat/sessions/{session_key}/end` | Termine une session, avec une note et un commentaire facultatifs | `session_key` |
| POST | `/livechat/offline` | Envoie le formulaire hors ligne | `name`, `email`, `message` |

Ici, les points de terminaison de lecture passent par un contrôle de permission public avec limite de débit, et ceux d’écriture par un contrôle d’écriture publique.

### Points de terminaison pour les agents {#agent-endpoints}

Contrôle de permission : agent.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/livechat/agent/pending` | Liste les sessions en attente de prise en charge | — |
| GET | `/livechat/agent/sessions` | Liste les sessions de l’agent qui appelle | — |
| POST | `/livechat/agent/sessions/{id}/accept` | Prend en charge une session en attente | `id` |
| POST | `/livechat/agent/sessions/{id}/messages` | Envoie un message de l’agent | `id`, `message` |
| POST | `/livechat/agent/sessions/{id}/transfer` | Confie une session à un autre agent | `id`, `agent_id` |
| POST | `/livechat/agent/status` | Définit la disponibilité de l’agent qui appelle | `status` |
| GET | `/livechat/agents/online` | Liste les agents actuellement en ligne | — |

### Points de terminaison d’administration {#administrative-endpoints}

Contrôle de permission : administrateur.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/livechat/agents` | Liste tous les agents | — |
| POST | `/livechat/agents` | Ajoute un agent | `user_id` |
| PUT | `/livechat/agents/{user_id}` | Met à jour un agent | `user_id` |
| DELETE | `/livechat/agents/{user_id}` | Retire un agent | `user_id` |
| GET | `/livechat/history` | Historique paginé des sessions | — |
| GET | `/livechat/statistics` | Statistiques des sessions sur une période | — |
| GET | `/livechat/settings` | Lit les réglages du module | — |
| POST | `/livechat/settings` | Met à jour les réglages du module | — |

## Intégration à WordPress et à WooCommerce {#wordpress-and-woocommerce-integration}

- `wp_footer` — affiche le widget de chat sur la boutique.
- `wp_enqueue_scripts` — charge les scripts et les styles du widget.
- `delete_user` — supprime les données de chat de cet utilisateur.
- `admin_init` — enregistre les réglages `aiowc_lc_*`.

Le module ne se greffe sur aucune action WooCommerce liée aux commandes, aux produits, au panier ou aux e-mails. Il n’enregistre ni code court ni bloc.

## Tâches en arrière-plan {#background-jobs}

Les deux tâches passent par Action Scheduler, dans le groupe `aiowc-livechat`.

| Hook | Fréquence | Rôle |
| --- | --- | --- |
| `aiowc_livechat_cleanup` | Tous les jours, première exécution à 3 h | Supprime les sessions qui ont dépassé la durée de conservation |
| `aiowc_livechat_timeout_check` | Toutes les 5 minutes | Ferme les sessions restées inactives au-delà du délai réglé |

Les deux émettent des événements d’observabilité `aiowc_track_event` à la fin de leur exécution (`livechat_cleanup_completed`, `livechat_sessions_timed_out`).

## Limites des droits {#entitlement-limits}

Le droit est une barrière, pas un quota. `ModuleRegistry::initializeModules()` n’appelle `registerHooks()` que pour les modules à la fois activés et autorisés par la licence : sans le droit `livechat`, le module n’apporte donc rien à l’exécution. Aucune limite par poste, par session ou par message n’est implémentée dans le code du module.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
