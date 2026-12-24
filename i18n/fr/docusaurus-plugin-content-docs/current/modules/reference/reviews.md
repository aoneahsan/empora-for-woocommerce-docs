---
id: reviews
title: "Avis améliorés"
description: "Enrichissez les avis WooCommerce au lieu de les remplacer : points forts et points faibles, notes détaillées, indicateur de recommandation et photos rattachés au commentaire WordPress."
keywords:
  - woocommerce reviews
  - verified purchase
  - review photos
  - sub-ratings
format: md
---
## Objectif {#goal}

Enrichir les avis produits de WooCommerce lui-même au lieu de les remplacer. Un avis reste un commentaire WordPress ; ce module y rattache des compléments structurés (points forts et points faibles, notes détaillées, indicateur de recommandation, photos et vidéos, votes d’utilité et réponse de la boutique) et affiche un résumé des notes au-dessus de la liste des avis.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | **Noyau gratuit** |
| Clé de droit | `reviews` |
| Onglet d’administration | `reviews` |
| Clé du module | `reviews` |
| Préfixe des réglages | `aiowc_rev_` |

C’est l’un des cinq modules de ce groupe livrés dans le niveau gratuit ; les autres sont premium. Les hooks ne s’enregistrent malgré tout que si `aiowc_module_enabled_reviews` est vrai.

## Ce que fait le code {#what-the-code-does}

- Des champs supplémentaires ajoutés au formulaire d’avis de WooCommerce et enregistrés sur le commentaire lors de `comment_post`.
- Un résumé des notes affiché au-dessus de la liste des avis du produit.
- Un badge d’achat vérifié inséré dans le texte de l’avis par le filtre `comment_text`.
- Les médias de l’avis et les boutons de vote d’utilité, affichés après le texte de chaque avis.
- Des votes d’utilité enregistrés pour chaque avis, et un point de terminaison qui renvoie les avis les plus utiles d’un produit.
- Une réponse de la boutique enregistrée sur l’avis, avec son propre horodatage.
- Une modération des médias : les fichiers téléversés attendent une approbation, sauf si `auto_approve_media` est activé, et la boutique peut les lister, les approuver ou les supprimer.
- Quand le commentaire d’un avis est supprimé, les lignes propres au module qui le concernent sont retirées (`delete_comment`).

### Champs structurés enregistrés pour chaque avis {#structured-fields-stored-per-review}

`pros`, `cons`, `quality_rating`, `value_rating`, `features_rating` et `recommended`.

### Gestion des médias téléversés {#media-upload-handling}

Les fichiers téléversés passent par la gestion des médias de WordPress, dans `wp_handle_upload()`. Le type est vérifié sur les octets présents sur le disque avec `wp_check_filetype_and_ext()`, et non sur le `Content-Type` fourni par le client, et seuls `image/jpeg`, `image/png`, `image/gif`, `image/webp` et `video/mp4` sont acceptés. C’est le type vérifié qui est transmis à WordPress.

## Réglages {#settings}

Des options individuelles, chacune préfixée par `aiowc_rev_`, enregistrées dans le groupe `aiowc_reviews` sur `admin_init`. Les valeurs par défaut viennent de `ReviewsModule::getDefaultSettings()`.

| Option (`aiowc_rev_` + clé) | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_pros_cons` | `true` | Proposer les champs points forts et points faibles |
| `enable_sub_ratings` | `true` | Proposer les notes de qualité, de rapport qualité-prix et de fonctionnalités |
| `enable_recommendations` | `true` | Proposer l’indicateur « je recommande » |
| `enable_voting` | `true` | Proposer les votes d’utilité |
| `enable_photos` | `true` | Accepter le téléversement de photos |
| `enable_videos` | `false` | Accepter le téléversement de vidéos |
| `auto_approve_media` | `false` | Publier les médias téléversés sans modération |
| `max_photos` | `5` | Le nombre de photos autorisées par avis |
| `enable_reminders` | `true` | Envoyer des e-mails de rappel pour demander un avis |
| `reminder_days` | `7` | Le nombre de jours après une commande au bout duquel le rappel est envoyé |
| `auto_hide_reports` | `5` | Le nombre de signalements à partir duquel un avis est masqué automatiquement |
| `verified_badge_only` | `false` | N’afficher que les avis d’acheteurs vérifiés |

## Écran d’administration {#admin-screen}

Onglet d’administration `reviews`. Trois onglets, l’onglet actif étant conservé dans le fragment de l’URL sous `reviewsTab` :

- **Vue d’ensemble** : l’activité des avis.
- **Médias des avis** : la file de modération des médias, avec approbation et suppression.
- **Réglages** : les options ci-dessus.

## Schéma de base de données {#database-schema}

Créées par `Schema/DatabaseSchema.php` en version de schéma `1.0.0`. L’avis lui-même reste un commentaire WordPress ; ces tables ne contiennent que les compléments.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_reviews_meta` | Les points forts, les points faibles, les notes détaillées et l’indicateur de recommandation, indexés par identifiant de commentaire |
| `{prefix}aiowc_reviews_votes` | Les votes d’utilité et les signalements |
| `{prefix}aiowc_reviews_media` | Les photos et les vidéos téléversées, avec leur état d’approbation |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Ces routes renvoient un corps de réponse brut plutôt que l’enveloppe partagée.

### Public et clients {#public-and-customer}

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/products/{product_id}/reviews/summary` | Le résumé des notes d’un produit | `product_id` | Lecture publique avec limite de débit |
| GET | `/products/{product_id}/reviews/helpful` | Les avis les plus utiles, dans la limite de `limit` | `product_id` | Lecture publique avec limite de débit |
| GET | `/reviews/{id}` | Lit les compléments d’un avis | `id` | Lecture publique avec limite de débit |
| POST | `/reviews/{id}/vote` | Enregistre un vote d’utilité ou un signalement ; `reason` est facultatif | `id`, `vote_type` | Contrôle d’écriture publique |
| POST | `/reviews/{id}/meta` | Enregistre les points forts, les points faibles, les notes détaillées et l’indicateur de recommandation | `id` | Auteur de l’avis |
| POST | `/reviews/{id}/media` | Téléverse une photo ou une vidéo | `id` | Auteur de l’avis |

### Marchand {#shop}

Permission : administrateur.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| POST | `/reviews/{id}/reply` | Publie la réponse de la boutique à un avis | `id`, `reply` |
| GET | `/reviews/media` | La file des médias, filtrable par `status`, dans la limite de `limit` | — |
| POST | `/reviews/media/{id}/approve` | Approuve un média | `id` |
| GET | `/reviews/summary` | Totaux des notes de toute la boutique | — |
| DELETE | `/reviews/media/{id}` | Supprime un média | `id` |
| GET | `/reviews/settings` | Lit les réglages | — |
| POST | `/reviews/settings` | Met à jour les réglages | — |

## Intégration à WooCommerce et à WordPress {#woocommerce-and-wordpress-integration}

| Hook | Effet |
| --- | --- |
| `woocommerce_before_single_product_reviews` | Affiche le résumé des notes |
| `woocommerce_product_review_comment_form_args` | Ajuste les arguments du formulaire d’avis |
| `comment_form_before_fields` | Ajoute les champs étendus au formulaire |
| `comment_post` | Enregistre les champs étendus sur le nouveau commentaire |
| `comment_text` | Ajoute le badge d’achat vérifié |
| `woocommerce_review_after_comment_text` | Affiche les médias de l’avis, puis les boutons de vote |
| `wp_enqueue_scripts` | Charge les ressources du module |
| `delete_comment` | Retire les lignes du module liées à un avis supprimé |

Aucun code court ni aucun bloc n’est enregistré.

## Tâches en arrière-plan {#background-jobs}

Les deux tournent sur Action Scheduler, dans le groupe `aiowc-reviews`.

| Hook | Fréquence | Rôle |
| --- | --- | --- |
| `aiowc_reviews_moderation` | Toutes les heures | Masque les avis dont le nombre de signalements a atteint `auto_hide_reports` ; la notification envoyée à la boutique est limitée à une par jour et par avis |
| `aiowc_reviews_send_reminders` | Tous les jours, première exécution à 10 h | Écrit aux clients `reminder_days` jours après leur commande pour leur demander un avis |

## Limites des droits {#entitlement-limits}

`reviews` est un droit du niveau gratuit : le module est donc disponible sans licence premium. `max_photos` est un réglage par avis plutôt qu’une limite de licence, et aucun plafond n’est implémenté sur les avis, les votes ou le total des médias.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
