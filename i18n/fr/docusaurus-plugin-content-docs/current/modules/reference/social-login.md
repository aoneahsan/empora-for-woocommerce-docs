---
id: social-login
title: "Connexion par réseau : Google, Facebook, Apple, X"
sidebar_label: "Connexion par réseau social"
description: "Les clients se connectent ou s’inscrivent avec Google, Facebook, Apple ou X par un parcours OAuth 2.0 complet, et le compte du fournisseur est lié à leur utilisateur WordPress."
keywords:
  - woocommerce social login
  - oauth sign in
  - google login
  - one-click registration
format: md
---
## Présentation {#overview}

Le module Connexion par réseau social permet à un acheteur de se connecter ou de créer un compte avec Google, Facebook, Apple ou X (Twitter) au lieu d’un mot de passe. Il exécute un flux OAuth 2.0 complet à code d’autorisation, enregistre le lien obtenu avec le fournisseur sur un utilisateur WordPress, et actualise les jetons d’accès en arrière-plan.

Il s’adresse aux boutiques qui veulent moins d’inscriptions abandonnées au paiement. Chaque fournisseur doit d’abord être configuré dans sa propre console de développeur : le module a besoin d’un identifiant client et d’un secret pour chaque fournisseur qu’il doit proposer.

Les boutons apparaissent sur les formulaires de connexion et d’inscription de WooCommerce, sur l’écran de connexion de WordPress et au-dessus du formulaire de paiement, et une page **Comptes sociaux** est ajoutée à Mon compte : le client y voit les comptes qu’il a connectés et peut les dissocier.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `social_login` |
| Niveau | Premium |
| Clé de droit | `social_login` |
| Onglet d’administration | `social-login`, dans **Fidélité et clients** |
| Option d’activation | `aiowc_module_enabled_social_login` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée la table des comptes, enregistre les valeurs par défaut et planifie les deux tâches par la file de tâches de l’extension. Le désactiver les annule.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_sl_settings`, écrite avec l’autoload désactivé. Chaque fournisseur est désactivé par défaut et chaque identifiant est vide : un module tout juste activé ne propose donc aucun bouton.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_google` | `false` | Proposer le bouton Google. |
| `google_client_id` | `''` | L’identifiant client web OAuth 2.0 de Google. |
| `google_client_secret` | `''` | Le secret client de Google. Stocké chiffré. |
| `enable_facebook` | `false` | Proposer le bouton Facebook. |
| `facebook_app_id` | `''` | L’identifiant de l’application Meta. |
| `facebook_app_secret` | `''` | Le secret de l’application Meta. Stocké chiffré. |
| `enable_apple` | `false` | Proposer le bouton Apple. |
| `apple_client_id` | `''` | L’identifiant de services Apple. |
| `apple_team_id` | `''` | L’identifiant d’équipe Apple. Stocké chiffré. |
| `enable_twitter` | `false` | Proposer le bouton X (Twitter). |
| `twitter_api_key` | `''` | La clé d’API X. |
| `twitter_api_secret` | `''` | Le secret d’API X. Stocké chiffré. |
| `button_style` | `icon_text` | `icon_text`, `icon_only` ou `text_only`. |
| `login_redirect_url` | `''` | Où envoyer l’acheteur après une connexion réussie. |
| `register_redirect_url` | `''` | Où envoyer l’acheteur après la création d’un compte. |

Les quatre champs secrets sont chiffrés avant d’être écrits, et `GET /social-login/settings` les masque en sortie.

## Fournisseurs {#providers}

| Fournisseur | Point de terminaison d’autorisation | Portée demandée |
| --- | --- | --- |
| Google | `accounts.google.com/o/oauth2/v2/auth` | `openid email profile` |
| Facebook | `facebook.com/v18.0/dialog/oauth` | `email,public_profile` |
| Apple | `appleid.apple.com/auth/authorize` | `name email` |
| X | `twitter.com/i/oauth2/authorize` | `tweet.read users.read` |

Apple n’a pas de point de terminaison de profil : le profil est extrait du `id_token` renvoyé. X utilise PKCE, et le vérificateur de code est conservé dans un transient de dix minutes, indexé par la valeur du paramètre state.

Chaque flux génère un `state` de 32 caractères, le stocke dans un transient avec son fournisseur, et refuse le rappel quand le state manque, a expiré ou appartient à un autre fournisseur.

## Comment une connexion aboutit à un utilisateur {#how-a-login-resolves-to-a-user}

`AccountService::processLogin()` procède dans un ordre fixe :

1. **Un lien existant** pour ce fournisseur et cet identifiant d’utilisateur chez le fournisseur : les jetons stockés sont mis à jour et cet utilisateur WordPress est connecté.
2. **Un utilisateur WordPress qui a la même adresse e-mail** : le fournisseur est lié à ce compte et l’utilisateur est connecté. C’est un rattachement automatique sur correspondance de l’e-mail.
3. **Sinon, un nouvel utilisateur WordPress est créé** et le fournisseur lui est lié. Si le lien échoue, l’utilisateur tout juste créé est de nouveau supprimé.

La dissociation refuse de retirer le dernier compte social d’un client tant qu’il n’a pas défini de mot de passe : un client ne peut donc pas se fermer l’accès à son propre compte.

## Écran d’administration {#admin-screen}

L’onglet **Connexion par réseau social** est un écran unique :

- **Rappel OAuth** : l’URL de rappel à coller dans la console de chaque fournisseur, avec un bouton de copie, et le nombre de comptes liés.
- **Boutons et redirections** : le style des boutons, et les redirections après la connexion et après l’inscription.
- **Une carte par fournisseur** : Google, Facebook, Apple et X, chacune avec son interrupteur d’activation et ses champs d’identifiants.

Il appelle `GET /social-login/settings` et `PUT /social-login/settings`.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| GET | `/social-login/providers` | Les fournisseurs activés et le style des boutons, pour l’affichage. | Lecture ouverte, avec limite de débit | – |
| GET | `/social-login/authorize/{provider}` | Construit l’URL d’autorisation du fournisseur et émet le state. | Lecture ouverte, avec limite de débit | `provider` |
| GET | `/social-login/callback` | La cible de redirection du fournisseur. | Lecture ouverte, avec limite de débit | – |
| POST | `/social-login/callback` | Termine le flux : échange le code, détermine l’utilisateur, le connecte. | Lecture ouverte, avec limite de débit | `code`, `state`, `provider` |
| POST | `/social-login/link` | Lie un fournisseur au compte connecté. | Utilisateur connecté | `provider`, `code`, `state` |
| DELETE | `/social-login/unlink/{provider}` | Dissocie un fournisseur du compte connecté. | Utilisateur connecté | `provider` |
| GET | `/social-login/accounts` | Les comptes liés de l’utilisateur connecté. | Utilisateur connecté | – |
| GET | `/social-login/settings` | Les réglages, secrets masqués, les décomptes par fournisseur et l’URL de rappel. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/social-login/settings` | Met à jour les réglages ; les secrets sont chiffrés avant d’être stockés. | `manage_woocommerce` | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Ce que fait le module |
| --- | --- |
| `woocommerce_login_form_end` | Affiche les boutons des fournisseurs sur le formulaire de connexion au compte. |
| `woocommerce_register_form_end` | Affiche les boutons des fournisseurs sur le formulaire d’inscription. |
| `login_form` / `register_form` | Affiche les mêmes boutons sur les écrans de connexion et d’inscription de WordPress. |
| `woocommerce_before_checkout_form` (5) | Affiche les boutons au-dessus du formulaire de paiement. |
| `woocommerce_account_menu_items` (20) | Ajoute **Comptes sociaux** au menu de Mon compte. |
| `woocommerce_account_social-accounts_endpoint` | Affiche la page des comptes liés. |
| `woocommerce_account_dashboard` | Affiche un widget des comptes liés sur le tableau de bord du compte. |
| `init` | Enregistre le point de terminaison de compte `social-accounts`. |

`AvatarService` filtre `get_avatar_url` et `pre_get_avatar_data` pour que la photo d’un fournisseur lié puisse servir d’avatar à l’utilisateur.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_social_accounts` | Une ligne par lien avec un fournisseur : identifiant d’utilisateur, fournisseur, identifiant de l’utilisateur chez le fournisseur, e-mail, nom affiché, URL de l’avatar, jetons d’accès et d’actualisation chiffrés, et expiration des jetons. Unique sur la paire fournisseur et identifiant chez le fournisseur. |

## Tâches en arrière-plan {#background-jobs}

Les deux passent par la file de tâches de l’extension plutôt que par un simple `wp_schedule_event`.

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_sl_token_refresh` | 6 heures | Actualise les jetons d’accès qui expirent dans les deux heures. |
| `aiowc_sl_cleanup` | tous les jours | Supprime les comptes expirés sans jeton d’actualisation, les lignes orphelines et les transients périmés. |

## Limites des droits {#entitlement-limits}

`social_login` est une autorisation accordée ou non, sans plafond chiffré. Le nombre de comptes liés est illimité du point de vue de l’extension ; les vraies contraintes sont l’examen des applications et les limites de débit propres à chaque fournisseur.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand sa table manque, ou quand aucun des quatre fournisseurs n’est activé. Sinon, il indique qu’il fonctionne normalement.

## Limites connues {#known-gaps}

- **L’échange de jeton d’Apple envoie le mauvais identifiant.** `OAuthService::getClientSecret()` associe Apple à `apple_team_id` et l’envoie comme `client_secret`. Apple attend un JWT signé, construit à partir d’une clé privée `.p8`, de son identifiant de clé et de l’identifiant d’équipe : une valeur pour laquelle le module n’a aucun champ et qu’il ne génère pas. L’échange avec Apple ne peut donc pas aboutir dans l’état actuel du code (`includes/Modules/SocialLogin/Service/OAuthService.php`, `getClientSecret()`).
- Aucune vue d’administration ne montre qui a lié quoi. `GET /social-login/accounts` se limite à l’appelant, et la réponse des réglages ne contient que des décomptes par fournisseur.
- Les quatre secrets des fournisseurs sont chiffrés au repos. `GET /social-login/settings` vide chacun d’eux et ajoute à côté un booléen `<field>_set` : un écran peut ainsi indiquer qu’un secret existe sans jamais le recevoir. Les lectures des comptes liés retirent de la même façon les jetons d’accès et d’actualisation stockés.
