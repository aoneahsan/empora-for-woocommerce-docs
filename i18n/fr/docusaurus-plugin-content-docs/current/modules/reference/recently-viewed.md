---
id: recently-viewed
title: "Produits consultés récemment"
description: "Enregistrez les produits qu’un visiteur a consultés et montrez-les-lui de nouveau, en les rattachant à l’utilisateur connecté ou, pour les invités, à une session conservée dans un cookie."
keywords:
  - woocommerce recently viewed
  - browsing history
  - product recall
  - storefront widget
format: md
---
## Objectif {#goal}

Enregistrer les produits qu’un visiteur a consultés et les lui montrer de nouveau. Les consultations sont stockées côté serveur et rattachées à l’utilisateur connecté ou, pour les invités, à un identifiant de session conservé dans un cookie : la liste suit ainsi un compte d’un appareil à l’autre, et un invité d’une page à l’autre.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `recently-viewed` |
| Onglet d’administration | `recently-viewed` |
| Clé du module | `recently-viewed` |
| Préfixe des réglages | `aiowc_rv_` |

Les hooks ne s’enregistrent que si `aiowc_module_enabled_recently-viewed` est vrai et que la licence accorde le droit `recently-viewed`.

## Ce que fait le code {#what-the-code-does}

- Une consultation est enregistrée sur `template_redirect` à l’affichage d’une fiche produit, et peut aussi l’être par un appel REST.
- Les utilisateurs connectés sont suivis par leur identifiant d’utilisateur. Les invités sont suivis par un identifiant de session anonyme conservé dans le cookie `aiowc_rv_sid`, et seulement quand `anonymous_tracking` est activé.
- La liste s’affiche après le modèle de la fiche produit, sur le tableau de bord de Mon compte quand `show_on_account` est activé, et n’importe où avec le bloc `empora/recently-viewed` ou le code court.
- Le visiteur peut vider sa propre liste.
- La boutique peut voir les produits les plus consultés sur une période.
- Une tâche quotidienne élague les lignes de consultation de plus de 90 jours. La durée de conservation est une constante dans `Jobs/CleanupJob.php`, pas un réglage.

## Réglages {#settings}

Contrairement à la plupart des modules, les quatre valeurs sont stockées ensemble dans **une seule option de type tableau**, `aiowc_rv_settings`, lue par `RecentlyViewedModule::getAllSettings()` et fusionnée avec `DEFAULTS`. Une mise à jour n’accepte que les clés présentes dans `DEFAULTS` et convertit chacune dans le type de sa valeur par défaut.

| Réglage | Valeur par défaut | Signification | Pris en compte |
| --- | --- | --- | --- |
| `enable_tracking` | `true` | Interrupteur général de l’enregistrement et de l’affichage des consultations | Oui : les services de suivi et d’affichage |
| `max_products` | `10` | Nombre de produits affichés dans la liste | Oui : le service d’affichage, avec un minimum de 1 |
| `anonymous_tracking` | `true` | Indique si les invités sont suivis par cookie | Oui : le service d’affichage ne se rabat sur la liste du cookie que lorsqu’il est activé |
| `show_on_account` | `true` | Affiche la liste sur le tableau de bord de Mon compte | Oui : se greffe sur `woocommerce_account_dashboard` |

La liste apparaît après le modèle de la fiche produit, sur le tableau de bord de Mon compte, et partout où le bloc ou le code court est placé.

## Écran d’administration {#admin-screen}

Onglet d’administration `recently-viewed`. Il affiche les produits les plus consultés sur un nombre de jours choisi, ainsi que les réglages ci-dessus.

## Schéma de base de données {#database-schema}

Créée par `Schema/RecentlyViewedSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_product_views` | Une ligne par consultation de produit, rattachée à un identifiant d’utilisateur ou à un identifiant de session anonyme |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée.

| Méthode | Chemin | Rôle | Arguments requis | Permission |
| --- | --- | --- | --- | --- |
| POST | `/viewed/track` | Enregistre la consultation d’un produit | `product_id` | Contrôle d’écriture publique |
| GET | `/viewed/recent` | Les produits consultés récemment par l’appelant, dans la limite de `limit` | — | Lecture publique avec limite de débit |
| POST | `/viewed/clear` | Vide la liste de l’appelant | — | Contrôle d’écriture publique |
| GET | `/viewed/admin/top` | Les produits les plus consultés sur `days` jours, dans la limite de `limit` | — | Gestion |
| GET | `/viewed/settings` | Lit les réglages | — | Gestion |
| POST | `/viewed/settings` | Met à jour les réglages | — | Gestion |

## Intégration à WooCommerce et à WordPress {#woocommerce-and-wordpress-integration}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `template_redirect` | par défaut | Enregistre une consultation au chargement d’une fiche produit |
| `woocommerce_after_single_product` | 20 | Affiche la liste des produits consultés récemment |

### Code court {#shortcode}

| Code court | Rôle |
| --- | --- |
| `[aiowc_recently_viewed]` | Affiche la liste des produits consultés récemment |

### Bloc {#block}

`empora/recently-viewed` (**Produits consultés récemment**, dans la catégorie de blocs WooCommerce) est rendu côté serveur par le moteur de rendu du code court lui-même : l’aperçu dans l’éditeur et la boutique affichent donc la même liste. Son unique attribut, `count`, vaut 4 par défaut et est borné entre 1 et 12. Le code court est conservé.

Le module ne se greffe sur aucune action de commande, de panier ou d’e-mail.

## Tâches en arrière-plan {#background-jobs}

| Hook | Fréquence | Rôle |
| --- | --- | --- |
| `aiowc_views_cleanup` | Tous les jours, sur le planificateur cron de WordPress | Élague les lignes de consultation de plus de 90 jours |

## Note sur la confidentialité {#privacy-note}

Le suivi des invités écrit un cookie (`aiowc_rv_sid`) et stocke une ligne par consultation de produit. Désactiver `anonymous_tracking` met fin à ce suivi des invités.

## Limites des droits {#entitlement-limits}

Le droit `recently-viewed` conditionne le module dans son ensemble. `max_products` est un réglage d’affichage, pas une limite de licence, et aucun plafond sur les lignes de consultation stockées n’est implémenté au-delà du nettoyage à 90 jours.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
