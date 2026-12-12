---
id: seo
title: "SEO et balisage schema"
description: "Des titres et des descriptions meta par objet, les données structurées des produits, les balises Open Graph, un plan de site XML, et des redirections avec journal des 404. Noyau gratuit."
keywords:
  - woocommerce seo
  - product schema
  - open graph
  - xml sitemap
format: md
---
## Objectif {#goal}

Donner à une boutique WooCommerce les bases du SEO sans extension SEO à part : titres et descriptions meta par objet, données structurées des produits, balises Open Graph, plan de site XML, redirections avec journal des 404, et un score par page qui indique ce qui manque.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | **Noyau gratuit** |
| Clé de droit | `seo` |
| Onglet d’administration | `seo` |
| Clé du module | `seo` |
| Préfixe des réglages | `aiowc_seo_` |

C’est l’un des cinq modules de ce groupe livrés dans le niveau gratuit. Les hooks ne s’enregistrent malgré tout que si `aiowc_module_enabled_seo` est vrai.

## Ce que fait le code {#what-the-code-does}

### Balises meta et titres {#meta-tags-and-titles}

`Frontend/MetaTagHandler.php` écrit les balises meta sur `wp_head` en priorité 1, et remplace le titre du document à la fois par `pre_get_document_title` et par `document_title_parts`, en priorité 20. Les métadonnées sont stockées par objet, indexées par type et identifiant d’objet : un produit, un article, une page ou un terme peut donc avoir les siennes.

### Données structurées {#structured-data}

`Frontend/SchemaHandler.php` écrit du JSON-LD sur `wp_head` en priorité 5 et produit `Product` (avec `Offer`, `Brand` et `AggregateRating` imbriqués), `Organization`, `WebSite` et `BreadcrumbList`.

**Il désactive les équivalents propres à WooCommerce**, pour que la page ne porte pas deux graphes concurrents :

```php
add_filter('woocommerce_structured_data_product', '__return_empty_array');
add_filter('woocommerce_structured_data_breadcrumblist', '__return_empty_array');
```

Bon à savoir avant d’activer le module à côté d’une autre extension SEO qui produit elle aussi un balisage schema de produit.

### Plan de site {#sitemap}

Deux règles de réécriture, ajoutées sur `init` et servies sur `template_redirect` :

| URL | Contenu servi |
| --- | --- |
| `/aiowc-sitemap.xml` | L’index du plan de site |
| `/aiowc-sitemap-{type}-{page}.xml` | Un plan de site paginé par type d’objet |

Les types de publication inclus viennent du réglage `sitemap_post_types`. Le plan de site mis en cache est invalidé sur `save_post`, `delete_post`, `edited_term` et `delete_term`, tous en priorité 20.

Attention aux noms de fichier : il s’agit du plan de site propre à l’extension, à l’adresse `aiowc-sitemap.xml`, et non du `wp-sitemap.xml` du cœur de WordPress.

### Redirections et erreurs 404 {#redirects-and-404s}

`Frontend/RedirectHandler.php` traite les redirections sur `template_redirect` en priorité 1, et journalise les 404 en priorité 99. Il surveille `post_updated` pour qu’un permalien modifié puisse produire une redirection, et ajoute un filtre `allowed_redirect_hosts` pour qu’une cible hors du site soit autorisée là où elle est configurée. Chaque ligne de redirection porte son propre `redirect_type` : le code de statut est donc défini par redirection, et non globalement.

### Score {#score}

`Service/ScoreService.php` note un objet sur 100 et renvoie une note sous forme de lettre. Les vérifications portent sur la longueur du titre meta (de 30 à 60 caractères), la longueur de la description meta (de 120 à 160), la présence d’un mot-clé principal, la présence de ce mot-clé dans le titre, dans la description et dans le contenu, la longueur du contenu, une image mise en avant pour le partage sur les réseaux sociaux, les balises Open Graph et la présence de liens internes.

## Réglages {#settings}

Lus par `ModuleSettings` avec le préfixe `aiowc_seo_` ; les valeurs par défaut viennent de `SeoModule::defaults()`. Deux d’entre eux sont stockés en JSON.

| Réglage | Valeur par défaut | Signification |
| --- | --- | --- |
| `enable_schema` | `true` | Produire les données structurées JSON-LD |
| `enable_og` | `true` | Produire les balises Open Graph |
| `enable_sitemap` | `true` | Servir le plan de site XML |
| `enable_redirects` | `true` | Traiter les redirections et journaliser les 404 |
| `default_og_image` | vide | L’image utilisée quand un objet n’en a pas |
| `schema_organization` | JSON : nom du site, URL d’accueil et logo vide | Le nœud `Organization` du graphe |
| `sitemap_post_types` | JSON : `["product","post","page"]` | Les types couverts par le plan de site |
| `auto_redirect_404` | `false` | Indique si une 404 journalisée devient automatiquement une redirection |
| `replace_woo_schema` | `true` | Retirer les données structurées produit et fil d’Ariane de WooCommerce, pour que le schéma de ce module soit le seul |

## Écran d’administration {#admin-screen}

Onglet d’administration `seo`. Il liste les métadonnées par objet avec leur score, gère les redirections, affiche un aperçu du schema d’un produit, déclenche la régénération du plan de site et contient le formulaire des réglages.

## Schéma de base de données {#database-schema}

Créées par `Schema/DatabaseSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_seo_meta` | Le titre meta, la description, le mot-clé principal et le score de chaque objet |
| `{prefix}aiowc_seo_redirects` | L’URL source, l’URL cible et le type de redirection |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée, et chaque route exige la permission de gestion.

### Métadonnées et score {#meta-and-score}

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/seo/meta` | Liste les lignes de métadonnées, filtrables par `object_type`, avec pagination | — |
| GET | `/seo/meta/{object_type}/{object_id}` | Lit les métadonnées d’un objet | — |
| POST | `/seo/meta/{object_type}/{object_id}` | Enregistre les métadonnées d’un objet | — |
| DELETE | `/seo/meta/{object_type}/{object_id}` | Supprime les métadonnées d’un objet | — |
| GET | `/seo/score/{object_type}/{object_id}` | Le score d’un objet et le détail de chaque vérification | — |
| GET | `/seo/overview` | Les chiffres agrégés pour la vue d’ensemble de l’administration | — |

### Redirections {#redirects}

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/seo/redirects` | Liste les redirections, avec pagination | — |
| POST | `/seo/redirects` | Crée une redirection ; `redirect_type` est facultatif | `source_url`, `target_url` |
| PUT / PATCH / POST | `/seo/redirects/{id}` | Met à jour une redirection | — |
| DELETE | `/seo/redirects/{id}` | Supprime une redirection | — |

### Schema, plan de site et réglages {#schema-sitemap-and-settings}

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/seo/schema/preview/{product_id}` | Le JSON-LD qui serait produit pour un produit | — |
| POST | `/seo/sitemap/regenerate` | Reconstruit le plan de site tout de suite | — |
| GET | `/seo/settings` | Lit les réglages | — |
| PUT / PATCH / POST | `/seo/settings` | Met à jour les réglages | — |

## Intégration à WordPress et à WooCommerce {#wordpress-and-woocommerce-integration}

| Hook | Priorité | Effet |
| --- | --- | --- |
| `wp_head` | 1 | Balises meta et Open Graph |
| `wp_head` | 5 | Données structurées JSON-LD |
| `pre_get_document_title` | 20 | Remplace le titre du document |
| `document_title_parts` | 20 | Ajuste les parties du titre |
| `woocommerce_structured_data_product` | — | Vidé, pour que WooCommerce ne produise pas lui aussi un schema de produit |
| `woocommerce_structured_data_breadcrumblist` | — | Vidé, de même pour le fil d’Ariane |
| `template_redirect` | 1 | Applique une redirection correspondante |
| `template_redirect` | 99 | Journalise une 404 |
| `post_updated` | 10 | Repère un changement de permalien |
| `init` | — | Ajoute les deux règles de réécriture du plan de site |
| `query_vars` | — | Enregistre `aiowc_sitemap` et `aiowc_sitemap_page` |
| `save_post` / `delete_post` / `edited_term` / `delete_term` | 20 | Invalide le plan de site mis en cache |

Aucun code court ni aucun bloc n’est enregistré.

## Tâches en arrière-plan {#background-jobs}

Les deux tournent sur Action Scheduler, dans le groupe `aiowc-seo`.

| Hook | Fréquence | Rôle |
| --- | --- | --- |
| `aiowc_seo_sitemap_regenerate` | Tous les jours, à partir de minuit | Reconstruit le plan de site |
| `aiowc_seo_score_recalculate` | Toutes les semaines, à partir du dimanche à minuit | Recalcule les scores de tous les objets |

## Limites des droits {#entitlement-limits}

`seo` est un droit du niveau gratuit : le module est donc disponible sans licence premium. Aucun plafond n’est implémenté sur les lignes de métadonnées, les redirections ou les entrées du plan de site ; la taille du plan de site est gérée par la pagination.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
