---
id: import-export
title: "Import et export de produits"
description: "Importez et exportez des produits en CSV ou en XML par tâches traitées en lots : les champs de base avec la formule Free, tous les champs et les variations avec une formule payante, avec validation ligne par ligne, journal et correspondances de colonnes réutilisables."
keywords:
  - woocommerce product import
  - csv export
  - xml product feed
  - catalogue migration
format: md
---
## Présentation {#overview}

Le module Import et export de produits fait entrer et sortir les produits d’une boutique en CSV ou en XML. Un fichier téléversé devient une tâche ; la tâche est traitée par lots, chaque ligne étant validée puis écrite par l’API produit de WooCommerce, avec un journal ligne par ligne. Les correspondances de colonnes peuvent être détectées à partir des en-têtes du fichier et enregistrées pour être réutilisées.

Il sert à la migration de catalogue et à la maintenance en masse : importer le flux d’un fournisseur, exporter un instantané, déplacer un catalogue vers une autre boutique, et refaire n’importe laquelle de ces opérations sans redécrire les colonnes à chaque fois.

## Ce que transfère chaque formule {#what-each-plan-moves}

| | Formule Free, et version WordPress.org | Toute formule payante, version premium |
| --- | --- | --- |
| Champs | 12 : `id`, `type`, `sku`, `name`, `status`, `short_description`, `description`, `regular_price`, `sale_price`, `stock_quantity`, `stock_status`, `categories` | Les 50, listés ci-dessous |
| Variations | Non exportées | Une ligne chacune, juste après son parent |
| Produits exportés | Tous les états sauf la corbeille : publiés, planifiés, brouillons, en attente de relecture et privés | Idem |
| Une colonne d’import hors de la formule | Ignorée ; la ligne est tout de même enregistrée | Lue |
| Exécutions par mois | Aucun plafond | Aucun plafond |

Les 50 champs, dans l’ordre où un export les écrit : `id`, `type`, `sku`, `global_unique_id` (GTIN, UPC, EAN ou ISBN, à partir de WooCommerce 9.2), `name`, `slug`, `parent`, `status`, `featured`, `catalog_visibility`, `short_description`, `description`, `regular_price`, `sale_price`, `date_on_sale_from`, `date_on_sale_to`, `tax_status`, `tax_class`, `manage_stock`, `stock_quantity`, `stock_status`, `low_stock_amount`, `backorders`, `sold_individually`, `virtual`, `downloadable`, `downloads`, `download_limit`, `download_expiry`, `weight`, `length`, `width`, `height`, `shipping_class`, `categories`, `tags`, `brands`, `images`, `attributes`, `default_attributes`, `upsells`, `cross_sells`, `grouped_products`, `product_url`, `button_text`, `purchase_note`, `reviews_allowed`, `menu_order`, `date_created`, `meta`.

Voici comment s’écrivent les champs les plus délicats, pour qu’un fichier puisse être préparé à la main :

- **Produits liés** (`parent`, `upsells`, `cross_sells`, `grouped_products`) : par SKU, ou `id:123` pour un produit qui n’en a pas. Un lien vers un produit que la boutique n’a pas encore est ignoré : placez donc les parents au-dessus de leurs variations.
- **Catégories** : sous forme de chemins, `Clothing > Shirts` ; une catégorie manquante est créée sous le bon parent.
- **Attributs** : en JSON, une liste de `{name, taxonomy, options, visible, variation}` sur un produit, et un objet qui associe chaque attribut à sa valeur sur une variation (`{"pa_colour": "red"}`). Un attribut global absent de la boutique est créé.
- **Téléchargements** : une liste JSON de `{name, file}` ; WooCommerce vérifie toujours chaque fichier par rapport à ses dossiers de téléchargement approuvés.
- **Champs personnalisés** (`meta`) : un objet JSON. Les clés qui commencent par un tiret bas contiennent l’état interne d’autres extensions et ne sont ni exportées ni importées.
- **Champs oui/non** : `yes` ou `no` ; les dates en ISO 8601.

Le nombre de ventes et les notes ne sont pas transférés : ils décrivent des commandes et des avis, pas le produit.

## Disponibilité {#availability}

| Élément | Valeur |
| --- | --- |
| Clé du module | `import_export` |
| Niveau | Free (les champs de base) ; une formule payante transfère tous les champs |
| Clé de droit | `import_export` |
| Onglet d’administration | `import-export`, dans **Opérations** |
| Option d’activation | `aiowc_module_enabled_import_export` (désactivée tant que vous ne l’activez pas) |
| Espace de noms REST | `aiowc/v1` |

Activer le module crée les trois tables ci-dessous, initialise la ligne de réglages et planifie la tâche de nettoyage.

## Réglages {#settings}

Stockés dans la ligne d’option `aiowc_ie_settings`.

| Clé | Valeur par défaut | Signification |
| --- | --- | --- |
| `default_format` | `csv` | Le format proposé en premier. |
| `batch_size` | `50` | Nombre de lignes traitées par lot, par la tâche comme par la route de traitement. |
| `enable_scheduled_imports` | `false` | Indicateur enregistré. Aucun chemin d’import planifié ne le lit dans cette version. |
| `import_images` | `true` | Indique si un import récupère les images des produits. |
| `update_existing` | `true` | Indique si un produit correspondant est mis à jour plutôt qu’ignoré. |
| `export_fields` | `id`, `name`, `sku`, `regular_price`, `sale_price`, `stock_quantity`, `categories` | Les champs qu’un export inclut par défaut. |

## Formats et fichiers {#formats-and-files}

Seuls les fichiers téléversés avec une extension `.csv` ou `.xml` sont acceptés ; tout autre fichier est refusé. Les exports sont écrits sous le nom `export-<jobId>-<hash>.<format>`, là encore en CSV ou en XML, dans un dossier de téléversement protégé ; l’empreinte empêche de deviner le nom sur un serveur qui ignore `.htaccess`.

## Déroulement d’une tâche {#how-a-job-runs}

1. `POST /import-export/import` téléverse le fichier, le valide, compte ses lignes et crée une ligne de tâche qui contient le format, le chemin, le nombre total de lignes, la correspondance des colonnes et les options.
2. `POST /import-export/jobs/{id}/process` traite un lot de `batch_size` lignes et renvoie le nouvel état de la tâche.
3. Le premier lot est planifié à la création de la tâche et, tant que l’état reste `processing`, la tâche en arrière-plan se replanifie pour le lot suivant : une tâche se termine donc sans que l’écran d’administration reste ouvert.
4. `GET /import-export/jobs/{id}` indique la progression ; `GET /import-export/jobs/{id}/logs` renvoie le journal ligne par ligne ; `GET /import-export/jobs/{id}/download` renvoie un export terminé.

Les exports suivent le même schéma par `POST /import-export/export`.

## Correspondances {#mappings}

`POST /import-export/detect-mapping` lit les en-têtes d’un fichier et propose une correspondance avec les champs produit. Une correspondance peut être enregistrée, listée et supprimée : le même fichier fournisseur peut ainsi être réimporté sans refaire le travail sur les colonnes.

## Écran d’administration {#admin-screen}

L’onglet **Import/export** regroupe tout le parcours : téléverser un fichier, vérifier la correspondance détectée, lancer un import ou un export, suivre la liste des tâches, et gérer les correspondances enregistrées et les réglages.

## Points de terminaison de l’API REST {#rest-api-endpoints}

Toutes les routes sont dans `aiowc/v1` et exigent `manage_woocommerce`, plus un nonce REST pour les requêtes authentifiées par cookie. Comme les routes de modification groupée, elles renvoient leurs données directement, sans l’enveloppe de réponse commune.

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| POST | `/import-export/import` | Téléverse un fichier et crée une tâche d’import. Le fichier est envoyé sous `file`. |
| POST | `/import-export/export` | Crée une tâche d’export. |
| POST | `/import-export/detect-mapping` | Propose une correspondance des colonnes à partir des en-têtes d’un fichier. |
| GET | `/import-export/fields` | Les champs produit disponibles pour la correspondance ou l’export. |
| GET | `/import-export/jobs` | Liste les tâches. |
| GET | `/import-export/jobs/{id}` | Lit l’état et la progression d’une tâche. |
| POST | `/import-export/jobs/{id}/process` | Traite le lot suivant de cette tâche. |
| GET | `/import-export/jobs/{id}/logs` | Le journal ligne par ligne de cette tâche. |
| GET | `/import-export/jobs/{id}/download` | Télécharge un export terminé. |
| GET | `/import-export/mappings` | Liste les correspondances enregistrées. |
| POST | `/import-export/mappings` | Enregistre une correspondance. |
| DELETE | `/import-export/mappings/{id}` | Supprime une correspondance. |
| GET | `/import-export/settings` | Lit les réglages ci-dessus. |
| POST | `/import-export/settings` | Met à jour les réglages ci-dessus. |

Aucune de ces routes ne déclare d’arguments individuels ; les données sont lues dans le corps JSON, la chaîne de requête ou le fichier téléversé.

## Intégration à WooCommerce {#woocommerce-integration}

Le module n’enregistre ni hook côté boutique, ni code court, ni bloc. Les produits sont lus et écrits par l’API produit de WooCommerce : un import respecte donc la validation propre à WooCommerce, et un export reflète ce que WooCommerce renvoie plutôt que les lignes brutes de la base de données.

## Schéma de base de données {#database-schema}

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_import_jobs` | Les tâches : type, format, chemin du fichier, lignes totales et traitées, correspondance, options et état. |
| `{prefix}aiowc_import_mappings` | Les correspondances de colonnes enregistrées. |
| `{prefix}aiowc_import_logs` | Une entrée par ligne traitée, avec son résultat. |

## Tâches en arrière-plan {#background-jobs}

| Hook | Fréquence | Travail |
| --- | --- | --- |
| `aiowc_ie_process_import` | Action unique, qui se répète d’elle-même | Traite un lot d’import, puis se replanifie tant que la tâche est en cours. |
| `aiowc_ie_process_export` | Action unique, qui se répète d’elle-même | La même chose pour les exports. |
| `aiowc_ie_cleanup` | Tous les jours | Supprime les fichiers téléversés et exportés de plus de 7 jours, et les lignes de journal de plus de 30 jours. Ces deux durées sont fixées dans la tâche, ce ne sont pas des réglages. |

## Limites des droits {#entitlement-limits}

`import_export` est activé pour toutes les formules, et aucune formule ne plafonne le nombre d’exécutions ; la seule borne d’une tâche est `batch_size` par lot. Ce que la formule décide, c’est l’ensemble de champs du tableau ci-dessus.

## Contrôle de santé {#health-check}

Le module signale un avertissement quand ses tables manquent ; sinon, il indique qu’il fonctionne normalement.
