---
id: qa
title: "Questions-réponses sur les produits"
description: "Permettez aux acheteurs de poser des questions sur une page produit, et à la boutique ou aux autres clients d’y répondre, le tout conservé dans des tables dédiées plutôt que sous forme de commentaires."
keywords:
  - woocommerce product questions
  - product q and a
  - customer answers
  - question moderation
format: md
---
## Objectif {#goal}

Permettre aux acheteurs de poser une question sur une page produit, et à la boutique (ou à d’autres clients) d’y répondre. Les questions et les réponses sont conservées dans les tables de l’extension plutôt que sous forme de commentaires WordPress, passent par une file de modération et peuvent faire l’objet de votes.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `qa` |
| Onglet d’administration | `product-qa` |
| Clé du module | `qa` |
| Préfixe des réglages | `aiowc_qa_` |

Les hooks ne s’enregistrent que si `aiowc_module_enabled_qa` est vrai et que la licence accorde le droit `qa`.

## Ce que fait le code {#what-the-code-does}

- Un formulaire de question et la liste des questions s’affichent sous le résumé du produit, sur la fiche produit, et la même liste peut être affichée n’importe où avec un code court.
- Les invités peuvent poser une question quand `allow_guest_questions` est activé, en indiquant un nom et une adresse e-mail. Les utilisateurs connectés sont identifiés par leur compte.
- Les nouvelles questions et réponses arrivent en `pending` quand `require_approval` est activé, et ne s’affichent qu’une fois approuvées.
- La modération fait passer un élément à `approved`, `rejected` ou `spam`. Les trois mêmes transitions existent pour les questions et pour les réponses, choisies par l’argument `type`.
- Les votes sont consignés dans leur propre table, rattachés à une question ou à une réponse.
- Une tâche quotidienne signale à la boutique les questions toujours sans réponse.
- Les réponses envoyées par l’API REST exigent un utilisateur connecté ; les questions, non.

## Réglages {#settings}

Lus par `ModuleSettings` avec le préfixe `aiowc_qa_` ; les valeurs par défaut sont `QaModule::DEFAULTS`.

| Réglage | Valeur par défaut | Signification | Pris en compte |
| --- | --- | --- | --- |
| `allow_guest_questions` | `true` | Indique si un visiteur non connecté peut poser une question | Oui : le formulaire du produit et le service des questions |
| `require_approval` | `true` | Indique si les nouvelles questions et réponses commencent en attente | Oui : les services des questions et des réponses |
| `notify_admin` | `true` | Indique si la boutique est prévenue par e-mail des nouvelles activités | Oui : le service de notification |
| `enable_shortcode` | `true` | Indique si `[aiowc_qa]` est enregistré | Oui : vérifié avant `add_shortcode` |
| `enable_voting` | `true` | Censé désactiver les votes | **Non** : la clé est déclarée mais jamais lue, si bien que les votes restent toujours possibles |

Les réglages se modifient depuis l’onglet **Réglages** de l’écran Questions-réponses produits, par `GET` et `PATCH`/`POST`/`PUT` sur `/qa/settings` (réservé aux administrateurs). ⚠️ Une version précédente de cette page indiquait qu’il n’existait pas de point de terminaison et que les valeurs ne pouvaient être modifiées que dans la ligne d’option ; cette route a été ajoutée le 14 septembre 2026.

🔴 **Une route ne garantit pas un effet.** `enable_voting` ci-dessus est toujours déclaré et jamais lu : le désactiver dans le nouveau formulaire modifie la valeur stockée, pas le comportement. Ce point est suivi séparément.

## Écran d’administration {#admin-screen}

Onglet d’administration `product-qa`. Trois onglets : **Questions en attente** et **Réponses en attente**, qui affichent chacun leur file de modération avec les actions approuver, rejeter et marquer comme spam, adossées aux points de terminaison de modération ci-dessous, et **Réglages**.

## Schéma de base de données {#database-schema}

Créées par `Schema/QaSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_qa_questions` | Les questions, avec le produit, l’auteur, l’état et les horodatages |
| `{prefix}aiowc_qa_answers` | Les réponses rattachées à une question |
| `{prefix}aiowc_qa_votes` | Les votes portant sur une question ou une réponse |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Tous les points de terminaison répondent avec l’enveloppe partagée.

### Public et clients {#public-and-customer}

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/qa/product/{id}` | Les questions et réponses d’un produit, avec filtre par `status` et pagination | `id` | Lecture publique avec limite de débit |
| POST | `/qa/ask` | Pose une question ; accepte aussi `author_name` et `author_email` | `product_id`, `question` | Contrôle d’écriture publique |
| POST | `/qa/{id}/answer` | Répond à une question | `id`, `answer` | Utilisateur connecté |
| POST | `/qa/{id}/vote` | Vote sur une question ou une réponse ; `target` indique laquelle | `id`, `value` | Contrôle d’écriture publique |

### Modération {#moderation}

Permission : gestion. Chacun prend un argument `type` qui désigne une question ou une réponse.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/qa/moderation/queue` | Les éléments en attente, avec filtre par `type` et pagination | — |
| POST | `/qa/moderation/{id}/approve` | Approuve un élément | `id` |
| POST | `/qa/moderation/{id}/reject` | Rejette un élément | `id` |
| POST | `/qa/moderation/{id}/spam` | Marque un élément comme spam | `id` |

## Intégration à WooCommerce et à WordPress {#woocommerce-and-wordpress-integration}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 60 | Affiche le bloc de questions-réponses sous le résumé du produit |
| `init` | par défaut | Traite l’envoi du formulaire sans JavaScript |

### Code court {#shortcode}

| Code court | Rôle |
| --- | --- |
| `[aiowc_qa]` | Affiche la liste des questions-réponses. Enregistré uniquement quand `enable_shortcode` est activé |

Aucun bloc n’est enregistré, et le module ne se greffe sur aucune action WooCommerce de commande ou d’e-mail.

## Tâches en arrière-plan {#background-jobs}

| Hook | Fréquence | Rôle |
| --- | --- | --- |
| `aiowc_qa_notify_unanswered` | Tous les jours, sur le planificateur cron de WordPress | Signale à la boutique les questions sans réponse |

## Limites des droits {#entitlement-limits}

Le droit `qa` conditionne le module dans son ensemble. Le code du module ne plafonne ni les questions, ni les réponses, ni les votes.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
