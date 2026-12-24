---
id: size-guide
title: "Guide des tailles et mensurations"
description: "Affichez un tableau des tailles sur une page produit WooCommerce et suggérez une taille d’après les mesures saisies, pour que moins de commandes reviennent à cause de la taille."
keywords:
  - woocommerce size guide
  - size chart
  - fit recommendation
  - reduce returns
format: md
---
## Objectif {#goal}

Afficher un tableau des tailles sur la page produit et suggérer une taille à partir des mensurations saisies par l’acheteur, pour réduire les retours dus aux tailles. Les guides sont attribués par catégorie de produits, conservés en unités métriques ou impériales, et convertis à la lecture.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `size-guide` |
| Onglet d’administration | `size-guide` |
| Clé du module | `size-guide` |
| Préfixe des réglages | `aiowc_sg_` |

Les hooks ne s’enregistrent que si `aiowc_module_enabled_size-guide` est vrai et que la licence accorde le droit `size-guide`.

## Ce que fait le code {#what-the-code-does}

- Des guides des tailles, chacun avec un nom, un slug, une catégorie, un système d’unités et un indicateur d’activité.
- Des tableaux des tailles rattachés à un guide : les lignes de mesures que lit l’acheteur.
- Une recommandation de taille : l’acheteur envoie ses mensurations, `Service/RecommendationService.php` les ramène au système d’unités du guide et note chaque ligne du tableau, puis renvoie la plus proche.
- Une conversion d’unités entre `metric` et `imperial`, à la lecture comme lors de la recommandation : un guide rédigé dans un système peut ainsi s’afficher dans l’autre.
- Les recommandations sont enregistrées avec un identifiant d’utilisateur ou de session, et c’est sur elles que porte le point de terminaison des statistiques.
- Le guide s’affiche dans le résumé du produit, et n’importe où grâce à un code court.

## Écran d’administration {#admin-screen}

L’onglet **Guide des tailles** comporte deux sous-onglets, **Guides** et **Réglages**. **Guides** liste les guides des tailles de la boutique. **Ajouter un guide des tailles** en crée un, avec un nom, la catégorie qu’il couvre (colonne **S’applique à** ; 0 applique le guide à tous les produits) et l’interrupteur **Actif** ; un guide inactif reste enregistré, mais les acheteurs ne le voient pas. **Modifier** permet de changer ces informations, **Voir le tableau** affiche les lignes de mesures du guide dans l’un ou l’autre système d’unités, et **Modifier les lignes** y ajoute, renomme, réordonne et retire des tailles et des mesures. **Supprimer** retire le guide. Un bloc de cellules d’un tableur peut être collé dans les lignes. **Réglages** contient les options ci-dessous, dont les **Unités par défaut**.

## Réglages {#settings}

Stockés ensemble dans une seule option de type tableau, `aiowc_sg_settings`, écrite à l’activation seulement si l’option est vide. Les quatre sont tous lus.

| Réglage | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_size_guide` | `true` | Interrupteur général du guide sur la page produit |
| `show_popup` | `true` | Indique si le guide s’ouvre en fenêtre pop-up sur la page produit. Ce réglage et `enable_size_guide` doivent être activés tous les deux pour l’affichage sur la page produit |
| `enable_recommendations` | `true` | Indique si la recommandation fondée sur les mensurations est proposée |
| `unit_system` | `metric` | Le système d’unités affiché par défaut |

## Schéma de base de données {#database-schema}

Créées par `Schema/SizeGuideSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_size_guides` | Le guide : nom, slug, catégorie, système d’unités, indicateur d’activité |
| `{prefix}aiowc_size_charts` | Les lignes de tableau rattachées à un guide |
| `{prefix}aiowc_size_recommendations` | Les recommandations faites, indexées par utilisateur ou par session |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée.

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/size-guides` | Liste les guides, filtrables par `category_id` | — | Lecture publique avec limite de débit |
| GET | `/size-guides/{id}` | Lit un guide et ses tableaux, éventuellement convertis en `unit_system` | `id` | Lecture publique avec limite de débit |
| POST | `/size-guides` | Crée un guide ; accepte aussi `slug`, `category_id`, `unit_system`, `is_active` | `name` | Gestion |
| PUT / PATCH / POST | `/size-guides/{id}` | Met à jour un guide | `id` | Gestion |
| DELETE | `/size-guides/{id}` | Supprime un guide | `id` | Gestion |
| POST | `/size-guides/{id}/recommend` | Recommande une taille à partir des mensurations envoyées | `id`, `product_id` | Contrôle d’écriture publique |
| GET | `/size-guides/analytics` | Les chiffres des recommandations | — | Gestion |
| GET / PATCH / PUT / POST | `/size-guides/settings` | Lit et enregistre les réglages du module | — | Gestion |

## Intégration à WooCommerce {#woocommerce-integration}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 25 | Affiche le guide des tailles de la catégorie du produit |

### Code court {#shortcode}

| Code court | Rôle |
| --- | --- |
| `[aiowc_size_guide]` | Affiche un guide des tailles |

Aucun bloc n’est enregistré, et le module ne s’accroche à aucune action de commande, de panier ou d’e-mail.

## Tâches en arrière-plan {#background-jobs}

| Hook | Fréquence | Rôle |
| --- | --- | --- |
| `aiowc_size_guide_cleanup` | Tous les jours, sur le planificateur cron de WordPress | Élague les lignes de recommandation de plus de 90 jours |

Le commentaire de la tâche indique qu’elle visait une cadence mensuelle ; WordPress n’ayant pas de fréquence `monthly` intégrée, elle tourne tous les jours et élague plutôt selon l’âge. La fenêtre de 90 jours est une constante, pas un réglage.

## Limites des droits {#entitlement-limits}

Le droit `size-guide` conditionne le module dans son ensemble. Aucun plafond n’est implémenté sur les guides, les tableaux ou les recommandations, au-delà du nettoyage à 90 jours.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
