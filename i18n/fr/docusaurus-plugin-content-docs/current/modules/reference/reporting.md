---
id: reporting
title: "Rapports et statistiques avancés"
description: "Suivez les ventes, les clients et les stocks au-delà des rapports par défaut de WooCommerce, conservez des instantanés périodiques, exportez un rapport et envoyez-en un par e-mail selon un calendrier."
keywords:
  - woocommerce reports
  - sales analytics
  - scheduled report email
  - inventory report
format: md
---
## Objectif {#goal}

Produire des rapports sur les ventes, les clients et les stocks au-delà de ce que WooCommerce affiche par défaut, conserver des instantanés périodiques pour que les tendances ne se perdent pas, exporter un rapport et en envoyer un par e-mail selon un calendrier.

## Niveau et droit {#tier-and-entitlement}

| Champ | Valeur |
| --- | --- |
| Niveau | Premium |
| Clé de droit | `reporting` |
| Onglet d’administration | `reporting` |
| Clé du module | `reporting` |
| Préfixe des réglages | `aiowc_rep_` |

Les hooks ne s’enregistrent que si `aiowc_module_enabled_reporting` est vrai et que la licence accorde le droit `reporting`.

## Rapports {#reports}

Trois services produisent les chiffres : `SalesReportService`, `CustomerReportService` et `InventoryReportService`. La couche d’export reconnaît onze types de rapport :

| Groupe | Types de rapport |
| --- | --- |
| Ventes | `sales_overview`, `revenue_by_period`, `top_products`, `top_categories` |
| Clients | `new_customers`, `customer_ltv`, `customer_segments` |
| Stocks | `low_stock`, `out_of_stock`, `stock_value`, `stock_movement` |

Les points de terminaison des ventes et des clients prennent un `start_date`, un `end_date` et un `group_by` ; celui des stocks prend un seuil de stock, `threshold`.

## Formats d’export : ce qui se passe réellement {#export-formats--what-actually-happens}

`Service/ExportService.php` construit un tableau HTML pour le rapport choisi, puis :

- Si la classe `TCPDF` est disponible, il en tire un PDF A4 au format paysage.
- Sinon, il renvoie le HTML lui-même, que le client imprime en PDF.

**TCPDF n’est pas une dépendance de cette extension.** Il est absent de `composer.json` et du dossier vendor, et le manifeste du module consigne ce manque sous la forme `missing classes: TCPDF`. Sur une installation standard, un export PDF renvoie donc du HTML imprimable, pas un fichier PDF. Un site qui installe TCPDF de son côté bénéficie du rendu PDF.

## Réglages {#settings}

Lus par `ModuleSettings` avec le préfixe `aiowc_rep_` ; les valeurs par défaut sont `ReportingModule::DEFAULTS`.

| Réglage | Valeur par défaut | Signification |
| --- | --- | --- |
| `snapshot_frequency` | `daily` | La fréquence des instantanés |
| `email_reports` | `false` | Indique si les e-mails de rapports programmés sont envoyés |
| `default_date_range` | `30` | Le nombre de jours couverts par un rapport quand aucune période n’est indiquée |
| `currency_display` | `symbol` | Indique si les montants affichent le symbole ou le code de la devise |
| `cleanup_days` | `90` | L’âge à partir duquel les données de travail des rapports sont élaguées |
| `snapshot_retention` | `365` | Le nombre de jours de conservation des instantanés |

## Écran d’administration {#admin-screen}

Onglet d’administration `reporting`. Il affiche les rapports des ventes, des clients et des stocks sur une période choisie, gère les envois programmés par e-mail et contient le formulaire des réglages.

Le module ajoute aussi une carte **Vue d’ensemble de la boutique** au tableau de bord de WordPress, enregistrée par le `DashboardCardRegistry` partagé de l’extension. Le registre détient le hook `wp_dashboard_setup` et le contrôle des capacités ; le module ne fournit que la carte.

## Schéma de base de données {#database-schema}

Créées par `Schema/DatabaseSchema.php` en version de schéma `1.0.0`.

| Table | Contenu |
| --- | --- |
| `{prefix}aiowc_report_snapshots` | Les instantanés périodiques des chiffres des rapports |
| `{prefix}aiowc_report_schedules` | Les envois programmés de rapports par e-mail : type, fréquence, destinataires et format |

## Points de terminaison REST {#rest-endpoints}

Espace de noms `aiowc/v1`. Toutes les réponses utilisent l’enveloppe partagée.

### Rapports {#reports-1}

Permission : consultation.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/reporting/sales` | Les chiffres des ventes du `start_date` au `end_date`, regroupés par `group_by` | — |
| GET | `/reporting/customers` | Les chiffres des clients, avec les mêmes paramètres | — |
| GET | `/reporting/inventory` | Les chiffres des stocks pour un seuil de stock `threshold` | — |

### Export et envois programmés {#export-and-schedules}

Permission : gestion.

| Méthode | Chemin | Rôle | Arguments requis |
| --- | --- | --- | --- |
| GET | `/reporting/export` | Exporte un `report_type` dans un `format`, sur une période facultative | `report_type` |
| GET | `/reporting/schedules` | Liste les envois programmés par e-mail | — |
| POST | `/reporting/schedules` | Crée un envoi programmé ; accepte aussi `frequency` et `format` | `report_type`, `recipients` |
| DELETE | `/reporting/schedules/{id}` | Supprime un envoi programmé | — |
| GET | `/reporting/settings` | Lit les réglages | — |
| PUT / PATCH / POST | `/reporting/settings` | Met à jour les réglages | — |

Aucun point de terminaison ne modifie un envoi programmé existant : pour le changer, il faut le supprimer puis le recréer.

## Intégration à WooCommerce et à WordPress {#woocommerce-and-wordpress-integration}

Le module n’enregistre aucun hook côté boutique, aucun code court et aucun bloc. Il lit les données des commandes et des produits WooCommerce par l’intermédiaire des services de rapports et ajoute la carte du tableau de bord décrite plus haut.

## Tâches en arrière-plan {#background-jobs}

Les trois tournent sur Action Scheduler, dans le groupe `aiowc`, à des intervalles fixes définis comme constantes dans les tâches plutôt que comme réglages.

| Hook | Intervalle | Rôle |
| --- | --- | --- |
| `aiowc_report_snapshot` | 6 heures (21 600 s) | Écrit une ligne d’instantané |
| `aiowc_report_email` | 1 heure (3 600 s) | Envoie les rapports programmés arrivés à échéance |
| `aiowc_report_cleanup` | 24 heures (86 400 s) | Élague les instantanés et les données de travail qui ont dépassé leur durée de conservation |

Le réglage `snapshot_frequency` décrit la cadence voulue ; la récurrence réelle de la tâche des instantanés reste l’intervalle fixe de 6 heures ci-dessus.

## Limites des droits {#entitlement-limits}

Le droit `reporting` conditionne le module dans son ensemble. Le code du module n’implémente aucun plafond sur les exécutions de rapports, les envois programmés ou les lignes d’instantanés ; la conservation est régie par `cleanup_days` et `snapshot_retention`.

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
