---
id: product-designer
title: "Personnalisateur de produits"
description: "Les clients placent leur texte et leurs images dans les zones d’impression que vous définissez. Le motif suit le panier jusqu’à la commande, avec un aperçu et un fichier de production."
keywords:
  - woocommerce product designer
  - product personalisation
  - custom t-shirt designer
  - print areas
format: md
---
## Présentation {#overview}

Le module Personnalisateur de produits permet à un client de personnaliser un produit (du texte et des images placés dans les zones d’impression que vous définissez) avant de l’ajouter au panier. La création est enregistrée avec une image d’aperçu, suit l’article du panier jusqu’à la commande, et apparaît sur l’écran de la commande avec son aperçu et son fichier de production, que vous pouvez télécharger.

Les fichiers restent sur votre propre site, dans le dossier des téléversements de WordPress. Rien n’est envoyé à un service de stockage externe.

C’est un module premium. Activez-le depuis **Empora → Modules** dès que votre licence inclut `product-designer` ; son activation crée ses deux tables et planifie la tâche de nettoyage quotidienne.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `product-designer` |
| Niveau | Premium, à partir de la formule **Business** |
| Clé de droit | `product-designer` |
| Option d’activation | `aiowc_module_enabled_product-designer` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

## Modèles de produit {#product-templates}

Le personnalisateur s’active produit par produit, à travers le modèle de ce produit.

| Champ du modèle | Valeurs |
| --- | --- |
| Activé | Affiche le personnalisateur sur ce produit. |
| Obligatoire | Le produit ne peut pas être ajouté au panier sans création. |
| Zones d’impression | De 1 à 10 zones, chacune avec un nom, sa position sur l’image du produit, et sa largeur et sa hauteur d’impression. |
| Polices | Jusqu’à 20 polices que les clients peuvent utiliser. |
| Couleurs d’encre | Jusqu’à 50 couleurs que les clients peuvent utiliser. |
| Téléversements | De 0 à 20 images par création ; types autorisés `png`, `jpg` et `svg` (PNG et JPG par défaut) ; de 1 à 50 Mo chacune (10 par défaut). |
| Netteté minimale | De 300 à 10 000 px (1 500 par défaut). Un fichier plus petit est accepté, avec un avertissement : l’impression risque de manquer de netteté. |
| Format de production | `png300` (par défaut), `pdf` ou `svg`, enregistré dans le modèle. Le fichier de production est actuellement enregistré en PNG. |

Une création ne peut contenir que des calques de texte et des calques d’image. Un calque d’image ne peut faire référence qu’à un fichier que le module a lui-même stocké, jamais à une URL externe, et chaque position reste à l’intérieur de sa zone d’impression.

:::note Téléversements SVG
Le SVG est désactivé, sauf si un modèle l’autorise. Dans ce cas, chaque SVG est reconstruit à partir d’une liste d’éléments et d’attributs de dessin sûrs : les scripts, les gestionnaires d’événements, le contenu intégré et les liens externes sont retirés, et un fichier qui ne peut pas être ramené à cette forme sûre est refusé.
:::

## Réglages {#settings}

Stockés dans la ligne d’option groupée `aiowc_pd_settings`.

| Clé | Valeur par défaut | Effet |
| --- | --- | --- |
| `max_design_kb` | `200` | Taille maximale d’une création enregistrée (de 10 à 2 048 Ko). |
| `max_preview_kb` | `2048` | Taille maximale d’une image d’aperçu (de 100 à 8 192 Ko). |
| `max_layers` | `50` | Nombre de calques par création (de 1 à 200). |
| `draft_retention_days` | `30` | Les créations jamais commandées, et les fichiers téléversés qu’aucune commande n’utilise, sont supprimés après ce délai (de 1 à 365 jours). |
| `ordered_upload_retention` | `90d` | Les fichiers téléversés par le client pour une commande sont supprimés `90d` ou `1y` après la finalisation de la commande, ou conservés (`never`). La création et son fichier de production sont toujours conservés. |

La réponse des réglages indique aussi où les fichiers sont stockés : `uploads`.

## Emplacement des fichiers {#where-files-are-kept}

Les fichiers sont enregistrés sous `wp-content/uploads/aiowc-designs/`, dans des dossiers par année et par mois, avec des noms aléatoires de 32 caractères, un `.htaccess` qui bloque les requêtes directes sur Apache, et un `index.php` vide.

:::caution Serveurs qui ignorent .htaccess
Sur nginx et les autres serveurs qui ignorent `.htaccess`, le nom de fichier aléatoire est la seule protection contre un téléchargement direct. Ajoutez une règle qui interdit l’accès direct à `wp-content/uploads/aiowc-designs/`. Les administrateurs téléchargent les fichiers par des routes REST authentifiées, et les chemins des fichiers ne sont jamais montrés aux clients.
:::

## Points de terminaison de l’API REST {#rest-api-endpoints}

| Méthode | Chemin | Qui | Rôle |
| --- | --- | --- | --- |
| POST | `/product-designer/designs` | Boutique, invités compris | Enregistre une création avec son aperçu ; renvoie une clé de création. |
| POST | `/product-designer/uploads` | Boutique, invités compris | Téléverse une image ; renvoie sa clé, sa taille, sa résolution effective en DPI et les éventuels avertissements. |
| GET | `/product-designer/uploads/{key}` | Boutique, invités compris | Relit une image téléversée à partir de sa clé. |
| GET | `/product-designer/products/{id}/template` | Administrateur | Lit le modèle d’un produit. |
| PUT / PATCH / POST | `/product-designer/products/{id}/template` | Administrateur | Enregistre le modèle d’un produit. |
| GET | `/product-designer/products` | Administrateur | Produits personnalisables. |
| GET | `/product-designer/orders` | Administrateur | Commandes qui contiennent des créations. |
| POST | `/product-designer/designs/{key}/production/retry` | Administrateur | Recrée les fichiers d’impression d’une création. |
| GET | `/product-designer/orders/{order_id}/designs` | Administrateur | Les créations d’une commande. |
| GET | `/product-designer/designs/{key}/preview` | Administrateur | Télécharge l’image d’aperçu. |
| GET | `/product-designer/designs/{key}/production` | Administrateur | Télécharge le fichier de production. |
| GET | `/product-designer/settings` | Administrateur | Lit les réglages. |
| PUT / PATCH / POST | `/product-designer/settings` | Administrateur | Met à jour les réglages. |

Les deux routes de la boutique exigent le nonce REST de WordPress et sont limitées en débit par adresse IP.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_product_designs` | Une ligne par création : sa clé, le produit, le client, les données de la création, les chemins des fichiers, la commande et l’état. |
| `{prefix}aiowc_product_design_uploads` | Une ligne par fichier téléversé par un client : sa clé, son propriétaire, son type, sa taille et son chemin. |

## Intégration à WooCommerce {#woocommerce-integration}

- La configuration du personnalisateur ne se charge que sur les produits où il est activé ; les autres pages ne sont pas touchées.
- L’ajout au panier transporte la clé de création. Elle doit correspondre à une création en brouillon pour ce même produit, et un produit dont le modèle exige une création refuse l’ajout sans elle.
- Au paiement, la création est rattachée à la ligne de commande et marquée comme commandée.
- L’écran de la commande affiche, pour chaque ligne personnalisée, les liens vers l’aperçu et le fichier de production. Les commandes sont lues par l’API des commandes de WooCommerce : les boutiques en HPOS sont donc prises en charge.

## Tâches en arrière-plan {#background-jobs}

`DraftCleanupJob` (`aiowc_product_designer_cleanup`) tourne tous les jours, par lots de 200 lignes. Il supprime les brouillons expirés et les fichiers téléversés inutilisés, applique la durée de conservation des fichiers rattachés aux commandes, et ne supprime jamais une création commandée. Il est déprogrammé quand le module est désactivé ; les lignes et les fichiers restent.

## Limites des droits {#entitlement-limits}

Le droit est une simple autorisation accordée ou non. Sans `product-designer`, le module reste verrouillé et rien de ce qui précède n’est chargé.
