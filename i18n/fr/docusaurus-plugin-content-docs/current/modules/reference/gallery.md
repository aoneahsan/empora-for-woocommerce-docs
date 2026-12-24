---
id: gallery
title: "Galerie de produit : vidéo et vues à 360°"
sidebar_label: "Galerie de produit"
description: "Remplacez la galerie de produit de WooCommerce par une galerie qui accepte la vidéo et les vues à 360 degrés, avec son ordre, ses textes alternatifs et une mise en page par produit."
keywords:
  - woocommerce product gallery
  - product video
  - 360 product view
  - gallery layout
format: md
---
## Présentation {#overview}

Le module Galerie de produit remplace la galerie produit de WooCommerce par une galerie qui accepte aussi des vidéos et des vues à 360 degrés, garde son propre ordre et son propre texte alternatif, et peut être mise en page produit par produit. Les URL YouTube et Vimeo sont analysées pour produire une vidéo intégrée et une miniature.

Il s’adresse aux boutiques dont les médias produit ne se limitent pas à une rangée de photos : une vidéo de démonstration à côté des photographies, une vue rotative, un produit mis en page autrement que les autres.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `gallery` |
| Niveau | Premium |
| Clé de droit | `gallery` |
| Onglet d’administration | `gallery`, dans **Expérience produit** |
| Option d’activation | `aiowc_module_enabled_gallery` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les deux tables ci-dessous, enregistre les valeurs par défaut et planifie la tâche de nettoyage des miniatures.

## Réglages {#settings}

Les valeurs par défaut de toute la boutique, stockées dans la ligne d’option groupée `aiowc_gal_settings` ; les anciennes options par clé `aiowc_gal_<key>` sont migrées à la première lecture.

| Nom dans l’API | Clé stockée | Valeur par défaut | Signification |
| --- | --- | --- | --- |
| `enableZoom` | `enable_zoom` | `true` | Zoom sur l’image principale. |
| `enableLightbox` | `enable_lightbox` | `true` | Ouvre les médias dans une visionneuse. |
| `enableVideo` | `enable_video` | `true` | Autorise les vidéos dans la galerie. |
| `enable360` | `enable_360` | `false` | Autorise les vues à 360 degrés. |
| `thumbnailPosition` | `thumbnail_position` | `bottom` | Position de la bande de miniatures : `bottom`, `top`, `left` ou `right`. |
| `galleryLayout` | `gallery_layout` | `slider` | Mise en page par défaut de toute la boutique. |
| `zoomType` | `zoom_type` | `inner` | `inner`, `window` ou `lens`. |
| `lightboxAnimation` | `lightbox_animation` | `fade` | `fade`, `slide` ou `zoom`. |
| `videoAutoplay` | `video_autoplay` | `false` | Indique si une vidéo intégrée démarre toute seule. |
| `thumbnailsPerRow` | `thumbnails_per_row` | `4` | Nombre de miniatures par rangée dans la bande. |

Un produit peut remplacer la mise en page et porter ses propres options, par les routes de réglages par produit ; ces lignes se trouvent dans une table distincte, avec une clé unique par produit.

## Médias {#media-items}

Chaque élément appartient à un produit et porte un type, l’URL du média, une URL de miniature facultative, un texte alternatif, un ordre de tri et un bloc d’options en JSON. Le type est `image`, `video` ou `360`, ce qu’impose la définition de la colonne.

Les URL de vidéo sont analysées pour YouTube (formes watch, embed, courte et Shorts) et pour Vimeo. Le service en déduit l’identifiant de la vidéo, construit le code d’intégration à la taille demandée, avec lecture automatique facultative, et trouve une miniature pour l’élément.

## Écrans d’administration {#admin-screens}

### Onglet d’administration de l’extension {#plugin-admin-tab}

L’onglet **Galerie** contient le formulaire des réglages de toute la boutique : mise en page, position et nombre des miniatures, zoom activé ou non et son type, visionneuse activée ou non et son animation, prise en charge des vidéos et des vues à 360 degrés, et lecture automatique des vidéos. Il enregistre ses valeurs par la route des réglages.

### Écran de modification du produit {#product-edit-screen}

Le module ajoute une boîte méta **Galerie produit améliorée** dans la colonne latérale de l’éditeur de produit : elle liste les médias du produit et propose des commandes pour ajouter, retirer et choisir la mise en page propre au produit. Ses données sont enregistrées sur `save_post_product`.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et exigent `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie, sauf la lecture des médias d’un produit, ouverte et limitée à 120 requêtes par minute.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/gallery/products/{product_id}/media` | Les éléments de la galerie du produit. Lecture ouverte. | `product_id` |
| POST | `/gallery/products/{product_id}/media` | Ajoute un élément ; accepte `media_type`, `thumbnail_url`, `alt_text`, `sort_order`. | `product_id`, `media_url` |
| PUT / PATCH / POST | `/gallery/media/{id}` | Met à jour l’URL, la miniature, le texte alternatif ou la position d’un élément. | `id` |
| DELETE | `/gallery/media/{id}` | Supprime un élément. | `id` |
| PUT / PATCH / POST | `/gallery/products/{product_id}/reorder` | Réordonne les éléments d’un produit. | `product_id`, `order` |
| GET | `/gallery/products/{product_id}/settings` | Lit les réglages de galerie propres au produit. | `product_id` |
| POST | `/gallery/products/{product_id}/settings` | Les met à jour ; accepte `layout`. | `product_id` |
| GET | `/gallery/settings` | Lit les réglages de toute la boutique ci-dessus. | – |
| POST | `/gallery/settings` | Met à jour les réglages de toute la boutique ci-dessus. | – |

## Intégration à WooCommerce {#woocommerce-integration}

Les gestionnaires côté boutique sont ignorés dans `wp-admin`, et le gestionnaire d’administration ne s’exécute que là.

| Hook | Priorité | Ce que fait le module |
| --- | --- | --- |
| `wp_enqueue_scripts` | 10 | Charge les ressources de la galerie. |
| `woocommerce_single_product_image_thumbnail_html` | 10 | Filtre le balisage des miniatures de WooCommerce. |
| `woocommerce_before_single_product_summary` | 5 | Remplace la galerie par défaut par celle du module. |
| `add_meta_boxes` | 10 | Ajoute la boîte méta de la galerie à l’éditeur de produit. |
| `save_post_product` | 10 | Enregistre la boîte méta. |
| `admin_enqueue_scripts` | 10 | Charge les ressources de la boîte méta. |

Le module n’enregistre ni code court ni bloc.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_gallery_media` | Les éléments de la galerie : produit, type (`image`, `video`, `360`), URL du média, URL de la miniature, ordre de tri, texte alternatif, options en JSON. |
| `{prefix}aiowc_gallery_settings` | La mise en page et les options par produit, une ligne par produit. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Intervalle | Groupe | Travail |
| --- | --- | --- | --- |
| `aiowc_gallery_thumbnail_cleanup` | 24 heures | `aiowc-gallery` | Supprime les miniatures générées auxquelles aucun élément de galerie ne fait référence. |

## Limites des droits {#entitlement-limits}

`gallery` est une autorisation accordée ou non, sans plafond côté licence sur les médias ou les produits. `thumbnailsPerRow` est un réglage d’affichage, pas une limite sur la quantité de médias qu’un produit peut contenir.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ou que WooCommerce est inactif ; sinon, il indique qu’il fonctionne normalement.
