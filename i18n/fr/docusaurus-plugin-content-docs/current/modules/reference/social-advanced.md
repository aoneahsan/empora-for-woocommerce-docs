---
id: social-advanced
title: "Intégration aux réseaux sociaux (avancé)"
description: "Boutons de partage avec compteur, photos d’acheteurs modérées et envoi du catalogue vers Facebook, Instagram et Pinterest."
keywords:
  - woocommerce social sharing
  - user generated content
  - product catalogue feed
format: md
---
## Présentation {#overview}

Le module Intégration aux réseaux sociaux (avancé) fait trois choses distinctes : il affiche des boutons de partage sur la page produit et compte ce qui est partagé, il accepte les photos ou les vidéos envoyées par les acheteurs pour un produit et les garde en attente de modération, et il envoie le catalogue de produits vers Facebook, Instagram et Pinterest. Les boutons de connexion relèvent du module [Connexion par réseau social](/modules/reference/social-login).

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

L’activation du module crée les deux tables ci-dessous, enregistre les valeurs par défaut et planifie la tâche du catalogue. La désactivation retire la tâche.

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_soc_settings` ; les anciennes options par clé `aiowc_soc_<key>` sont migrées à la première lecture.

| Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_share_buttons` | `true` | Afficher les boutons et les compteurs de partage sur la page produit. |
| `enable_user_content` | `true` | Accepte les photos et les vidéos des acheteurs. Désactivé, la route répond 403. |
| `facebook_access_token` | `''` | Le jeton de la Graph API utilisé par la synchronisation du catalogue. |
| `facebook_catalog_id` | `''` | Le catalogue cible de la synchronisation Facebook et Instagram. |
| `pinterest_feed_key` | `''` | La condition d’écriture du fichier de flux Pinterest ; vide, le flux est ignoré. |

Le réglage des boutons de partage est lu une fois, à l’enregistrement des hooks : s’il est désactivé, les boutons ne sont pas ajoutés pour cette requête.

Le sous-onglet **Réglages** modifie ces valeurs par `GET` et `PATCH`/`POST`/`PUT` sur `/social/settings`, pour les administrateurs uniquement. 🔴 **La lecture masque les identifiants** : `facebook_access_token` et `pinterest_feed_key` sont acceptés en écriture et jamais renvoyés en lecture.

## Écran d’administration {#admin-screen}

L’onglet **Réseaux sociaux** comporte deux sous-onglets.

**Revue des contenus** comporte deux cartes. **Envois** est la file de modération, lue depuis `GET /social/content/queue` : un tableau paginé avec l’identifiant, le produit, le type, le contenu, la légende et la date d’envoi, filtré selon que l’envoi attend une revue, a été approuvé ou a été refusé, avec les actions approuver et refuser sur chaque ligne. Les deux décisions prennent effet immédiatement et ne peuvent pas être annulées. En dessous, une seconde carte lit le contenu _approuvé_ d’un identifiant de produit, pour qu’une approbation puisse être vérifiée telle qu’un acheteur la verrait.

**Synchronisation du catalogue** envoie le catalogue vers une plateforme ou vers toutes, et indique les résultats par plateforme. Une plateforme absente de la réponse n’a pas été exécutée, ce que l’écran distingue d’une plateforme exécutée qui n’a rien synchronisé.

## Suivi des partages {#share-tracking}

Six plateformes sont reconnues : `facebook`, `twitter`, `pinterest`, `linkedin`, `whatsapp`, `email`. Toute autre est refusée. Chaque partage est compté par produit et par plateforme dans une ligne unique, avec une clé unique sur la paire : les compteurs s’additionnent au lieu de se dupliquer.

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
| GET | `/social/content/{product_id}` | Liste le contenu **approuvé** d’un produit, dans la limite de 50 lignes. | Lecture ouverte, 120 requêtes par minute | `product_id` |
| GET | `/social/content/queue` | La file de modération : les envois par `status` (`pending` par défaut), paginés avec `page` et `per_page` (50 au plus). | `manage_woocommerce` | – |
| POST | `/social/content` | Envoie un contenu pour un produit ; il est stocké avec l’état `pending`. | Utilisateur connecté | `product_id`, `content_url` |
| POST | `/social/content/{id}/approve` | Approuve un envoi. | `manage_woocommerce` | `id` |
| POST | `/social/content/{id}/reject` | Refuse un envoi. | `manage_woocommerce` | `id` |
| POST | `/social/sync-catalog` | Lance la synchronisation du catalogue pour `facebook`, `instagram`, `pinterest` ou `all`. | `manage_woocommerce` | – |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 38 | Affiche les six boutons de partage (seulement si `enable_share_buttons` est activé). |
| `woocommerce_product_meta_end` | 10 | Affiche les compteurs de partage sous les métadonnées du produit. |

**Codes courts**

| Code court | Affiche |
| --- | --- |
| `[aiowc_social_share product_id="123"]` | Les boutons de partage d’un produit désigné. |
| `[aiowc_social_gallery product_id="123" limit="12"]` | Le contenu d’acheteurs approuvé pour un produit. |

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_social_shares` | Une ligne par produit et par plateforme, avec son compteur de partages et sa dernière mise à jour. |
| `{prefix}aiowc_user_content` | Les envois des acheteurs : produit, utilisateur, type, URL, légende et état. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Travail |
| --- | --- | --- |
| `aiowc_social_sync_catalog` | tous les jours | Lance les synchronisations Facebook, Instagram et Pinterest et enregistre les décomptes. |

## Limites des droits {#entitlement-limits}

`social-advanced` est accordé dans l’offre gratuite : le droit n’impose donc rien. Les limites pratiques sont celles du module : 50 éléments approuvés par lecture de produit et 2 000 produits dans le flux Pinterest.

## Limites connues {#known-gaps}

- **La lecture publique d’un produit ne renvoie que le contenu approuvé.** `listContent` fixe l’état à `approved` en dur et ne prend aucun argument d’état, ce qui est correct pour une page de boutique. Tout le reste (en attente ou refusé) n’est accessible que par la route de la file réservée aux administrateurs.
- Instagram n’est pas une intégration distincte : il réutilise l’appel au catalogue Facebook.
