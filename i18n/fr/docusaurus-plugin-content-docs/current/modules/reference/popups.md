---
id: popups
title: "Créateur de pop-ups et d’intention de sortie"
description: "Affichez sur la boutique des fenêtres avec votre contenu, des déclencheurs comme l’intention de sortie et des règles de ciblage, et comptez les vues et conversions de chacune."
keywords:
  - woocommerce popups
  - exit intent
  - popup targeting
  - conversion tracking
format: md
---
## Objectif {#goal}

Afficher une pop-up ciblée sur la boutique et mesurer si elle a fonctionné. Les pop-ups sont stockées comme des fiches avec leur propre contenu, leur mise en forme, leur ensemble de déclencheurs et leurs règles de ciblage ; la boutique demande à l’extension quelles pop-ups s’appliquent à la page en cours et les affiche. Les affichages et les conversions sont consignés, et deux variantes d’une même pop-up peuvent être opposées l’une à l’autre.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `popups` |
| Onglet d’administration | `popups` |
| Clé du module | `popups` |
| Préfixe des réglages | `aiowc_pop_` |

Les hooks ne s’enregistrent que si `aiowc_module_enabled_popups` est vrai et que la licence accorde le droit `popups`.

## Ce que fait le code {#what-the-code-does}

- Des fiches de pop-up avec un nom, un type, un contenu, des données de mise en forme, une liste de déclencheurs, des règles de ciblage et un état qui vaut `draft` par défaut.
- Six types de déclencheurs, définis par une liste d’autorisation dans `Service/TriggerService.php` : `exit_intent`, `time_delay`, `scroll_depth`, `click`, `page_load` et `inactivity`. Chaque déclencheur peut porter une valeur entière : des secondes pour un délai ou une fenêtre d’inactivité, un pourcentage pour la profondeur de défilement.
- Un ciblage évalué côté serveur dans `Service/TargetingService.php`, selon cinq groupes de règles : fragments d’URL de la page, catégories de produits ou d’articles, appareil, rôle de l’utilisateur et chemins exclus. Les exclusions s’appliquent avant les inclusions : un chemin exclu l’emporte donc toujours.
- La neutralisation sur le panier et le paiement : quand `disable_on_cart_checkout` est activé, toute URL contenant `/cart` ou `/checkout` coupe court à l’évaluation avant même la lecture des règles.
- La journalisation des affichages et des conversions, rattachés à un identifiant de session fourni par l’appelant.
- Les tests A/B : des variantes rattachées à une pop-up, avec une tâche quotidienne qui désigne une gagnante à l’aide d’un test z de comparaison de proportions par approximation normale, au seuil de confiance de 0,95, et qui met fin aux variantes perdantes.

## Réglages {#settings}

Lus par `ModuleSettings` avec le préfixe `aiowc_pop_` ; les valeurs par défaut sont `PopupsModule::DEFAULTS`.

| Réglage | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_popups` | `true` | Interrupteur général de l’affichage sur la boutique |
| `disable_on_cart_checkout` | `true` | Neutralise toutes les pop-ups sur les URL du panier et du paiement |
| `enable_mobile_popups` | `true` | Indique si les pop-ups peuvent s’afficher sur les appareils mobiles |
| `frequency_days` | `7` | Jours avant qu’un même visiteur revoie une pop-up |
| `max_popups_per_session` | `1` | Nombre maximal de pop-ups affichées pendant une même session de visite |

## Écran d’administration {#admin-screen}

Onglet d’administration `popups`. L’écran gère la liste des pop-ups et l’éditeur (contenu, mise en forme, déclencheurs et règles de ciblage), et lit le point de terminaison de statistiques propre à chaque pop-up.

## Schéma de base de données {#database-schema}

Créées par `Schema/PopupsSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_popups` | La pop-up elle-même : `name`, `popup_type`, `content`, `design`, `triggers`, `rules`, `status` |
| `{prefix}aiowc_popup_displays` | Une ligne par affichage, utilisée pour compter les impressions |
| `{prefix}aiowc_popup_conversions` | Une ligne par conversion, avec un type et des données facultatives |
| `{prefix}aiowc_popup_ab_tests` | Les variantes d’une pop-up, avec leur horodatage de fin |

`content`, `design`, `triggers` et `rules` sont stockés sous forme de texte JSON.

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée.

### Gestion {#management}

Permission : gestion.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/popups` | Liste les pop-ups, avec filtre par `status` et `popup_type`, et pagination | — |
| POST | `/popups` | Crée une pop-up | — |
| GET | `/popups/{id}` | Lit une pop-up | `id` |
| PUT / PATCH / POST | `/popups/{id}` | Met à jour une pop-up | `id` |
| DELETE | `/popups/{id}` | Supprime une pop-up | `id` |
| POST | `/popups/{id}/ab-test` | Ajoute une variante A/B | `id`, `variant_name` |
| GET | `/popups/{id}/analytics` | Impressions, conversions et chiffres des variantes | `id` |
| GET / PATCH / PUT / POST | `/popups/settings` | Lit et enregistre les réglages du module | — |

### Boutique {#storefront}

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/popups/active` | Les pop-ups qui correspondent aux `url`, `post_id` et `device` en cours | — | Lecture publique avec limite de débit |
| POST | `/popups/{id}/display` | Consigne un affichage | `id`, `session_id` | Contrôle d’écriture publique |
| POST | `/popups/{id}/convert` | Consigne une conversion | `id`, `session_id`, `conversion_type` | Contrôle d’écriture publique |

## Intégration à WordPress et à WooCommerce {#wordpress-and-woocommerce-integration}

| Hook | Effet |
| --- | --- |
| `wp_enqueue_scripts` | Charge les scripts et les styles des pop-ups |
| `wp_footer` | Affiche les données d’amorçage que lit le script côté client |

Le module ne se greffe sur aucune action WooCommerce liée aux commandes, aux produits ou aux e-mails, et n’enregistre ni code court ni bloc. Son seul comportement propre à WooCommerce est la neutralisation sur les URL du panier et du paiement décrite plus haut.

### Action émise {#emitted-action}

| Action | Déclenchée quand |
| --- | --- |
| `aiowc_popup_ab_winner_picked` | La tâche quotidienne désigne une variante gagnante ; reçoit l’identifiant de la pop-up et celui de la variante gagnante |

## Tâches en arrière-plan {#background-jobs}

Les deux tournent sur le planificateur cron de WordPress, une fois par jour.

| Hook | Rôle |
| --- | --- |
| `aiowc_popups_cleanup` | Élague les lignes d’affichage de plus de 30 jours. La durée de conservation est une constante, pas un réglage |
| `aiowc_popups_ab_winner` | Passe en revue les tests A/B en cours et met fin aux variantes perdantes dès qu’une variante atteint une confiance de 0,95 |

## Limites des droits {#entitlement-limits}

Le droit `popups` conditionne le module dans son ensemble. Les plafonds par visiteur (`frequency_days` et `max_popups_per_session`) sont des réglages, pas des limites de licence, et le module ne plafonne pas le nombre de pop-ups qui peuvent exister.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
