---
id: social-advanced
title: "Intégration aux réseaux sociaux (avancé)"
description: "Des boutons de partage avec compteurs, la connexion par Facebook et Google, des photos d’acheteurs modérées, et l’envoi du catalogue vers Facebook, Instagram et Pinterest."
keywords:
  - woocommerce social sharing
  - social login
  - user generated content
  - product catalogue feed
format: md
---
## Présentation {#overview}

Le module Intégration aux réseaux sociaux (avancé) fait quatre choses distinctes : il affiche des boutons de partage sur la page produit et compte ce qui est partagé, il propose des boutons de connexion par Facebook et Google sur les formulaires de connexion et d’inscription de WooCommerce, il accepte les photos ou les vidéos envoyées par les acheteurs pour un produit et les garde en attente de modération, et il envoie le catalogue de produits vers Facebook, Instagram et Pinterest.

Il s’adresse aux boutiques qui veulent des pages produits avec compteurs de partages et photos d’acheteurs, et qui disposent déjà d’identifiants de développeur Meta et Pinterest. Sans ces identifiants, rien ne se passe à l’extérieur : la synchronisation du catalogue renvoie zéro élément synchronisé au lieu d’échouer.

C’est un module du niveau gratuit : il est accordé par les droits par défaut, et fonctionne donc sans licence.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `social-advanced` |
| Niveau | Free |
| Clé de droit | `social-advanced` |
| Onglet d’administration | `social-advanced`, dans **Marketing et e-mails** |
| Option d’activation | `aiowc_module_enabled_social-advanced` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, enregistre les valeurs par défaut et planifie les deux tâches. Le désactiver annule leur planification.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_soc_settings` ; les anciennes options par clé `aiowc_soc_<key>` sont migrées à la première lecture.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_share_buttons` | `true` | Afficher les boutons et les compteurs de partage sur la page produit. |
| `enable_social_login` | `true` | Afficher les boutons Facebook et Google sur les formulaires de connexion et d’inscription. |
| `enable_user_content` | `true` | Déclaré, mais lu nulle part dans le module (voir [Limites connues](#known-gaps)). |
| `facebook_app_id` | `''` | L’identifiant de l’application Meta, utilisé pour construire l’URL de connexion Facebook. |
| `facebook_access_token` | `''` | Le jeton de la Graph API utilisé par la synchronisation du catalogue. |
| `facebook_catalog_id` | `''` | Le catalogue cible de la synchronisation Facebook et Instagram. |
| `google_client_id` | `''` | L’identifiant client OAuth de Google, utilisé pour construire l’URL de connexion Google. |
| `pinterest_feed_key` | `''` | La condition d’écriture du fichier de flux Pinterest ; vide, le flux est ignoré. |
| `oauth_callback_url` | `''` | L’URI de redirection placée dans les URL de connexion des fournisseurs. |

Les réglages des boutons de partage et de la connexion sociale sont lus une seule fois, à l’enregistrement des hooks : désactiver l’un ou l’autre signifie que le gestionnaire correspondant n’est jamais construit pour cette requête.

**Il existe une route de réglages, mais pas encore de formulaire de réglages.** `GET` et `PATCH`/`POST`/`PUT` sur `/social/settings` lisent et enregistrent toutes les valeurs ci-dessus, pour les administrateurs uniquement. 🔴 **La lecture masque les identifiants** : `facebook_access_token` et `pinterest_feed_key` sont acceptés en écriture et jamais renvoyés en lecture. Ce qui manque, c’est un écran d’administration qui appelle la route : pour l’instant, ces valeurs se définissent donc par programmation, et non depuis un formulaire.

⚠️ Une version antérieure de cette page affirmait qu’il n’existait aucune route de réglages et que les valeurs ne pouvaient être modifiées que dans la base de données. Ce n’est plus vrai depuis l’ajout de la route, et la page n’avait pas suivi.

## Écran d’administration {#admin-screen}

L’onglet **Réseaux sociaux** comporte deux sous-onglets.

**Revue des contenus** comporte deux cartes. **Envois** est la file de modération, lue depuis `GET /social/content/queue` : un tableau paginé avec l’identifiant, le produit, le type, le contenu, la légende et la date d’envoi, filtré selon que l’envoi attend une revue, a été approuvé ou a été refusé, avec les actions approuver et refuser sur chaque ligne. Les deux décisions prennent effet immédiatement et ne peuvent pas être annulées. En dessous, une seconde carte lit le contenu _approuvé_ d’un identifiant de produit, pour qu’une approbation puisse être vérifiée telle qu’un acheteur la verrait.

**Synchronisation du catalogue** envoie le catalogue vers une plateforme ou vers toutes, et indique les résultats par plateforme. Une plateforme absente de la réponse n’a pas été exécutée, ce que l’écran distingue d’une plateforme exécutée qui n’a rien synchronisé.

## Suivi des partages {#share-tracking}

Six plateformes sont reconnues : `facebook`, `twitter`, `pinterest`, `linkedin`, `whatsapp`, `email`. Toute autre est refusée. Chaque partage est compté par produit et par plateforme dans une ligne unique, avec une clé unique sur la paire : les compteurs s’additionnent au lieu de se dupliquer.

`ShareTrackingService::fetchExternalShareCount()` peut fusionner un compteur fourni par l’extérieur avec celui qui est stocké ; la tâche horaire s’en sert pour actualiser les produits les plus partagés.

## Synchronisation du catalogue {#catalogue-sync}

| Plateforme | Ce qui se passe |
| --- | --- |
| Facebook | Envoie les produits à `graph.facebook.com/v18.0/{catalog_id}/products`. Exige à la fois le jeton et l’identifiant du catalogue ; sans eux, renvoie zéro élément synchronisé, sans erreur. |
| Instagram | Délègue à la synchronisation Facebook : c’est le même catalogue, pas une intégration distincte. |
| Pinterest | Écrit un fichier de flux XML dans le dossier des téléversements. Exige que `pinterest_feed_key` soit défini. |

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et répondent avec l’enveloppe `{ success, data, message }`.

| Méthode | Chemin | Rôle | Permission | Arguments requis |
| --- | --- | --- | --- | --- |
| POST | `/social/share` | Enregistre le partage d’un produit sur une plateforme et renvoie le nouveau compteur. | Ouverte aux visiteurs non connectés, nonce REST, 30 requêtes par minute | `product_id`, `platform` |
| POST | `/social/login` | Échange un jeton d’accès de fournisseur contre l’identifiant d’un utilisateur WordPress lié. | Ouverte aux visiteurs non connectés, nonce REST, 30 requêtes par minute | `provider`, `token` |
| GET | `/social/content/{product_id}` | Liste le contenu **approuvé** d’un produit, dans la limite de 50 lignes. | Lecture ouverte, 120 requêtes par minute | `product_id` |
| GET | `/social/content/queue` | La file de modération : les envois par `status` (`pending` par défaut), paginés avec `page` et `per_page` (50 au plus). | `manage_woocommerce` | – |
| POST | `/social/content` | Envoie un contenu pour un produit ; il est stocké avec l’état `pending`. | Utilisateur connecté | `product_id`, `content_url` |
| POST | `/social/content/{id}/approve` | Approuve un envoi. | `manage_woocommerce` | `id` |
| POST | `/social/content/{id}/reject` | Refuse un envoi. | `manage_woocommerce` | `id` |
| POST | `/social/sync-catalog` | Lance la synchronisation du catalogue pour `facebook`, `instagram`, `pinterest` ou `all`. | `manage_woocommerce` | – |

## Connexion par réseau social {#social-login}

`SocialLoginService` n’accepte que `facebook` et `google`. À partir d’un jeton d’accès, il récupère le profil chez le fournisseur, puis détermine l’utilisateur dans un ordre fixe : un lien existant pour cet identifiant chez le fournisseur ; à défaut, l’utilisateur actuellement connecté (ce qui lie le fournisseur à ce compte) ; à défaut, un utilisateur WordPress existant qui a la même adresse e-mail ; à défaut, un utilisateur nouvellement créé.

La deuxième étape est propre à ce module : quand quelqu’un est déjà connecté, le compte du fournisseur est rattaché à l’utilisateur de cette session, quelle que soit l’adresse e-mail renvoyée par le fournisseur. Le module distinct [Connexion par réseau social](/modules/reference/social-login) n’a pas cette étape : il passe directement de « aucun lien existant » à la correspondance par e-mail.

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 38 | Affiche les six boutons de partage (seulement si `enable_share_buttons` est activé). |
| `woocommerce_product_meta_end` | 10 | Affiche les compteurs de partage sous les métadonnées du produit. |
| `woocommerce_login_form` | 10 | Affiche les boutons Facebook et Google sur le formulaire de connexion. |
| `woocommerce_register_form` | 10 | Affiche les mêmes boutons sur le formulaire d’inscription. |

**Codes courts**

| Code court | Affiche |
| --- | --- |
| `[aiowc_social_login]` | Les boutons des fournisseurs, n’importe où sur le site. |
| `[aiowc_social_share product_id="123"]` | Les boutons de partage d’un produit désigné. |
| `[aiowc_social_gallery product_id="123" limit="12"]` | Le contenu d’acheteurs approuvé pour un produit. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_social_shares` | Une ligne par produit et par plateforme, avec son compteur de partages et sa dernière mise à jour. |
| `{prefix}aiowc_social_logins` | Les liens avec les fournisseurs : identifiant d’utilisateur, fournisseur, identifiant de l’utilisateur chez le fournisseur, e-mail, nom affiché. |
| `{prefix}aiowc_user_content` | Les envois des acheteurs : produit, utilisateur, type, URL, légende et état. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_social_sync_catalog` | tous les jours | Lance les synchronisations Facebook, Instagram et Pinterest et enregistre les décomptes. |
| `aiowc_social_update_shares` | toutes les heures | Actualise les compteurs de partage externes pour 50 produits au plus. |

## Limites des droits {#entitlement-limits}

`social-advanced` est accordé avec le niveau gratuit : le droit n’impose donc rien. Les limites pratiques sont celles du module lui-même : 50 éléments approuvés par lecture de produit, 2 000 produits dans le flux Pinterest et 50 produits par passage d’actualisation des partages.

## Limites connues {#known-gaps}

- **La lecture publique d’un produit ne renvoie que le contenu approuvé.** `listContent` fixe l’état à `approved` en dur et ne prend aucun argument d’état, ce qui est correct pour une page de boutique. Tout le reste (en attente ou refusé) n’est accessible que par la route de la file réservée aux administrateurs.
- **`enable_user_content` n’a aucun effet.** Il est défini dans `DEFAULTS` et lu nulle part.
- Instagram n’est pas une intégration distincte : il réutilise l’appel au catalogue Facebook.
