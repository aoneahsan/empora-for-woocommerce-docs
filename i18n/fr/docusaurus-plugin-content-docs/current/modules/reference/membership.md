---
id: membership
title: "Adhésions et contrôle d’accès"
description: "Donnez à un utilisateur WordPress un niveau d’adhésion pour une durée fixe, et réservez à ses membres des articles, des extraits et l’achat de certains produits WooCommerce."
keywords:
  - woocommerce membership
  - content restriction
  - membership tiers
  - member access
format: md
---
## Objectif {#goal}

Réserver des contenus et des produits aux membres d’un niveau. Une adhésion relie un utilisateur WordPress à un niveau pour une période donnée ; le module filtre ensuite le contenu des articles, les extraits et la possibilité d’acheter les produits WooCommerce en fonction de cette adhésion. Il s’adresse aux boutiques qui vendent un accès par niveaux : un espace membres, des produits réservés aux membres ou des contenus publiés selon un calendrier.

Pour limiter le nombre de téléchargements d’un fichier acheté, et non l’accès à une page, utilisez [Téléchargements numériques](/modules/reference/digital-downloads).

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `membership` |
| Onglet d’administration | `membership` |
| Clé du module | `membership` |
| Préfixe des réglages | `aiowc_mb_` |

Comme tout module, il n’enregistre ses hooks que si `aiowc_module_enabled_membership` est vrai **et** que la licence accorde le droit `membership`.

## Ce que fait le code {#what-the-code-does}

- Des fiches d’adhésion avec un cycle de vie : création, activation, mise en pause, reprise, annulation, renouvellement et changement de niveau.
- Des niveaux conservés dans leur propre table, avec un point de terminaison public qui les liste et un jeu de routes CRUD d’administration.
- Des règles d’accès stockées par type de contenu et identifiant de contenu, évaluées au regard de l’adhésion active de l’utilisateur.
- Le filtrage du contenu sur `the_content` et `the_excerpt` à la priorité 99, avec un aperçu facultatif des N premiers caractères avant le message de restriction.
- Le blocage des produits par `woocommerce_is_purchasable`, avec un filtrage du texte d’ajout au panier et du lien dans les listes de produits, pour qu’un produit réservé se présente comme réservé aux membres au lieu de paraître achetable.
- Un avis indiquant que le produit est réservé aux membres, dans le résumé de la fiche produit.
- Des e-mails de rappel de renouvellement et d’expiration, envoyés par deux tâches planifiées.
- Du contenu diffusé progressivement, soumis à un réglage.

### Ce qui n’est pas branché {#what-is-not-wired}

`MembershipService::processOrder()` existe et accepte un identifiant de commande, mais rien ne l’appelle : le module ne se greffe sur aucune action WooCommerce de commande ou de paiement. Dans cette version, une adhésion se crée par le point de terminaison REST d’administration, et non automatiquement à partir d’un achat. `createMembership()`, `renewMembership()` et `changeTier()` acceptent tous un identifiant de commande, si bien que la fiche peut faire référence à une commande, mais c’est à l’appelant d’établir ce lien.

## Réglages {#settings}

Lus par l’utilitaire partagé `ModuleSettings` avec le préfixe `aiowc_mb_`. Les valeurs par défaut viennent de `MembershipModule::defaults()`.

| Réglage | Valeur par défaut | Signification |
| --- | --- | --- |
| `restrict_message` | « This content is restricted to members only… » | Affiché à la place du contenu réservé d’un article |
| `restrict_product_message` | « This product is available to members only. » | Affiché sur un produit réservé |
| `renewal_reminder_days` | `7` | Nombre de jours avant l’expiration auquel l’e-mail de rappel est envoyé |
| `send_renewal_emails` | `true` | Indique si les rappels de renouvellement sont envoyés |
| `send_expiry_emails` | `true` | Indique si les avis d’expiration sont envoyés |
| `grace_period_days` | `3` | Jours pendant lesquels une adhésion échue garde l’accès avant d’expirer |
| `allow_content_preview` | `true` | Indique si le contenu réservé montre un extrait avant le message |
| `preview_length` | `200` | Nombre de caractères de l’aperçu, quand les aperçus sont autorisés |
| `drip_content_enabled` | `true` | Indique si la diffusion progressive du contenu est appliquée |
| `default_tier_id` | `0` | Niveau attribué quand aucun n’est précisé ; `0` signifie aucun |

## Écran d’administration {#admin-screen}

Onglet d’administration `membership`. Trois onglets, celui qui est ouvert étant conservé dans le fragment de l’URL sous `mbTab` :

- **Membres** — les adhésions et leurs actions de cycle de vie.
- **Niveaux** — la création, la modification et la suppression des niveaux.
- **Réglages** — les options ci-dessus.

## Schéma de base de données {#database-schema}

Créées par `Schema/DatabaseSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_memberships` | Une ligne par adhésion d’utilisateur, avec son état et sa période |
| `{prefix}aiowc_membership_tiers` | Les définitions des niveaux |
| `{prefix}aiowc_member_access` | Les règles d’accès qui associent des contenus à des niveaux |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée. Quand plusieurs méthodes partagent une même fonction de rappel, elles sont listées ensemble.

### Adhésions {#memberships}

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/memberships` | Liste les adhésions, avec filtre par état et par utilisateur, et pagination | — |
| POST | `/memberships` | Crée une adhésion | `user_id`, `tier_id` |
| GET | `/memberships/{id}` | Lit une adhésion | — |
| PUT / PATCH / POST | `/memberships/{id}` | Met à jour une adhésion | — |
| DELETE | `/memberships/{id}` | Supprime une adhésion | — |
| POST | `/memberships/{id}/{action}` | Action de cycle de vie ; `action` vaut `activate`, `pause`, `resume` ou `cancel` | — |
| GET | `/memberships/overview` | Les chiffres agrégés de la vue d’ensemble de l’administration | — |

Permission : gestion.

### Niveaux et règles d’accès {#tiers-and-access-rules}

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/memberships/admin/tiers` | Liste tous les niveaux | — |
| POST | `/memberships/admin/tiers` | Crée un niveau | — |
| GET | `/memberships/admin/tiers/{id}` | Lit un niveau | — |
| PUT / PATCH / POST | `/memberships/admin/tiers/{id}` | Met à jour un niveau | — |
| DELETE | `/memberships/admin/tiers/{id}` | Supprime un niveau | — |
| GET | `/memberships/access-rules` | Liste les règles d’accès, avec filtre par type de contenu, identifiant de contenu et niveau | — |
| POST | `/memberships/access-rules` | Crée une règle d’accès | — |
| PUT / PATCH / POST | `/memberships/access-rules/{id}` | Met à jour une règle d’accès | — |
| DELETE | `/memberships/access-rules/{id}` | Supprime une règle d’accès | — |
| POST | `/memberships/access-rules/bulk` | Met à jour plusieurs règles d’accès en un seul appel | — |

Permission : gestion.

### Réglages {#settings-1}

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/memberships/settings` | Lit les réglages | — |
| PUT / PATCH / POST | `/memberships/settings` | Met à jour les réglages | — |

Permission : gestion.

### Côté client {#customer-facing}

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| GET | `/memberships/tiers` | Liste les niveaux que l’on peut acheter ou rejoindre | — | Lecture publique avec limite de débit |
| GET | `/memberships/my` | Les adhésions de l’utilisateur connecté | — | Utilisateur connecté |
| POST | `/memberships/access-check` | Demande si l’utilisateur connecté peut voir un contenu donné | `content_type`, `content_id` | Utilisateur connecté |

## Intégration à WooCommerce et à WordPress {#woocommerce-and-wordpress-integration}

### Filtres {#filters}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `the_content` | 99 | Remplace le contenu réservé par le message de restriction, éventuellement après un aperçu |
| `the_excerpt` | 99 | Même traitement pour les extraits |
| `woocommerce_is_purchasable` | 10 | Rend un produit réservé impossible à acheter |
| `woocommerce_product_add_to_cart_text` | 10 | Remplace le texte du bouton sur un produit réservé |
| `woocommerce_loop_add_to_cart_link` | 10 | Remplace le lien d’ajout au panier des listes de produits pour un produit réservé |

### Actions {#actions}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 6 | Affiche au-dessus du prix l’avis indiquant que le produit est réservé aux membres |
| `wp_enqueue_scripts` | par défaut | Charge les scripts et les styles du module côté boutique |

### Codes courts {#shortcodes}

| Code court | Rôle |
| --- | --- |
| `[aiowc_restricted_content]` | Entoure un contenu visible uniquement par les membres d’un niveau |
| `[aiowc_member_content]` | Entoure un contenu visible par les membres |
| `[aiowc_membership_info]` | Affiche les détails de l’adhésion de l’utilisateur actuel |

Aucun bloc n’est enregistré.

## Tâches en arrière-plan {#background-jobs}

Les deux utilisent le planificateur cron de WordPress.

| Hook | Fréquence | Rôle |
| --- | --- | --- |
| `aiowc_membership_expire` | Toutes les heures | Fait expirer les adhésions dont la date de fin et le délai de grâce sont dépassés |
| `aiowc_membership_renewal_reminders` | Tous les jours | Envoie les rappels de renouvellement `renewal_reminder_days` jours avant l’expiration |

## Limites des droits {#entitlement-limits}

Le droit `membership` conditionne tout le module ; le code du module ne plafonne ni le nombre de niveaux, ni celui des adhésions ou des règles d’accès.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
