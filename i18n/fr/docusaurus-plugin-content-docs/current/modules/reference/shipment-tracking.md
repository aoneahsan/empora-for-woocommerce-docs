---
id: shipment-tracking
title: "Suivi des expéditions"
description: "Ajoutez à une commande WooCommerce le numéro de suivi du transporteur et montrez le lien au client dans les e-mails de commande, sur la page de remerciement et dans Mon compte."
keywords:
  - woocommerce shipment tracking
  - tracking number
  - carrier tracking
  - order tracking
format: md
---
## Présentation {#overview}

Le module Suivi des expéditions permet aux marchands d’ajouter des informations de suivi aux commandes WooCommerce et d’afficher automatiquement les liens de suivi aux clients, dans les e-mails et dans les pages Mon compte.

## Fonctionnalités {#features}

### Fonctionnalités principales {#core-features}

- **Plusieurs entrées de suivi** : ajoutez plusieurs entrées de suivi d’expédition par commande
- **Transporteurs intégrés** : des URL de suivi préconfigurées pour les grands transporteurs (FedEx, UPS, USPS, DHL, etc.)
- **Transporteurs personnalisés** : ajoutez vos propres transporteurs, avec leurs propres modèles d’URL de suivi
- **Intégration aux e-mails** : les informations de suivi sont ajoutées automatiquement aux e-mails de commande de WooCommerce
- **Affichage dans Mon compte** : les informations de suivi apparaissent sur la page de détail de la commande du client
- **Page de commande reçue** : le suivi s’affiche sur la page de remerciement

### Fonctionnalités d’administration {#admin-features}

- **Panneau de commande** : un panneau « Suivi des expéditions » sur l’écran de modification de la commande, sous l’adresse de livraison (compatible HPOS)
- **Page du tableau de bord d’administration** : une interface de gestion centrale à 4 onglets :
  - **Vue d’ensemble** : les statistiques et l’activité de suivi récente
  - **Transporteurs** : la gestion des transporteurs par défaut et personnalisés
  - **Réglages** : la configuration des réglages d’e-mail et d’affichage
  - **Diagnostics** : les contrôles de santé et les actions de maintenance

## Structure des fichiers {#file-structure}

```
includes/Modules/ShipmentTracking/
├── ShipmentTrackingModule.php          # Main module entry point
├── Schema/
│   └── DatabaseSchema.php              # Database table schema
├── DTO/
│   └── TrackingEntry.php               # Tracking entry data structure
├── Repository/
│   └── TrackingRepository.php          # CRUD operations for tracking entries
├── Service/
│   ├── ProviderRegistry.php            # Provider management and URL building
│   ├── TrackingService.php             # Business logic
│   └── DiagnosticsService.php          # Health checks
├── Frontend/
│   ├── EmailHandler.php                # Email injection
│   └── AccountHandler.php              # My Account display
├── Admin/
│   └── OrderMetaBox.php                # Order edit screen panel
├── Jobs/
│   └── TrackingCleanupJob.php          # Cleanup orphaned entries
└── Rest/
    └── ShipmentTrackingRest.php        # REST API endpoints
```

## Schéma de base de données {#database-schema}

### Table : `{prefix}aiowc_shipment_tracking_entries` {#table-prefixaiowc_shipment_tracking_entries}

| Colonne | Type | Description |
| --- | --- | --- |
| `id` | BIGINT PK | Auto-incrément |
| `order_id` | BIGINT | Identifiant de commande WC (indexé) |
| `provider_key` | VARCHAR(50) | Slug du transporteur (par exemple « fedex ») |
| `provider_name` | VARCHAR(100) | Nom affiché |
| `tracking_number` | VARCHAR(100) | Numéro de suivi |
| `tracking_url` | VARCHAR(500) NULL | URL personnalisée (remplace celle du transporteur par défaut) |
| `shipped_at` | DATETIME NULL | Date d’expédition |
| `created_at` | DATETIME | Création de l’entrée |
| `updated_at` | DATETIME | Dernière modification |

## Transporteurs par défaut {#default-shipping-providers}

| Transporteur | Clé | URL de suivi |
| --- | --- | --- |
| FedEx | `fedex` | `https://www.fedex.com/fedextrack/?trknbr={tracking_number}` |
| UPS | `ups` | `https://www.ups.com/track?tracknum={tracking_number}` |
| USPS | `usps` | `https://tools.usps.com/go/TrackConfirmAction?tLabels={tracking_number}` |
| DHL | `dhl` | `https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}` |
| DHL eCommerce | `dhl_ecommerce` | `https://webtrack.dhlecs.com/orders?trackingNumber={tracking_number}` |
| Royal Mail | `royal_mail` | `https://www.royalmail.com/track-your-item#/tracking-results/{tracking_number}` |
| Australia Post | `australia_post` | `https://auspost.com.au/mypost/track/#/details/{tracking_number}` |
| Canada Post | `canada_post` | `https://www.canadapost-postescanada.ca/track-reperage/en#/search?searchFor={tracking_number}` |
| Deutsche Post | `deutsche_post` | `https://www.deutschepost.de/sendung/simpleQuery.html?locale=en_GB&form.sendungsnummer={tracking_number}` |
| Aramex | `aramex` | `https://www.aramex.com/track/shipments?ShipmentNumber={tracking_number}` |

## Points de terminaison de l’API REST {#rest-api-endpoints}

Tous les points de terminaison exigent la capacité `manage_woocommerce`.

### Réglages {#settings}

| Méthode | Point de terminaison | Description |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/settings` | Lit les réglages du module |
| PUT | `/aiowc/v1/shipment-tracking/settings` | Met à jour les réglages |

### Transporteurs {#providers}

| Méthode | Point de terminaison | Description |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/providers` | Liste tous les transporteurs |
| POST | `/aiowc/v1/shipment-tracking/providers` | Ajoute un transporteur personnalisé |
| PUT | `/aiowc/v1/shipment-tracking/providers/{key}` | Met à jour un transporteur |
| DELETE | `/aiowc/v1/shipment-tracking/providers/{key}` | Supprime un transporteur personnalisé |
| POST | `/aiowc/v1/shipment-tracking/providers/{key}/toggle` | Active ou désactive un transporteur |

### Statistiques et diagnostics {#statistics--diagnostics}

| Méthode | Point de terminaison | Description |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/statistics` | Les statistiques de la vue d’ensemble |
| GET | `/aiowc/v1/shipment-tracking/diagnostics` | Contrôle de santé |
| POST | `/aiowc/v1/shipment-tracking/cleanup` | Déclenche la tâche de nettoyage |

### Entrées de suivi {#tracking-entries}

| Méthode | Point de terminaison | Description |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | Lit les entrées d’une commande |
| POST | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | Ajoute une entrée de suivi |
| GET | `/aiowc/v1/shipment-tracking/entries/{id}` | Lit une entrée |
| PUT | `/aiowc/v1/shipment-tracking/entries/{id}` | Met à jour une entrée |
| DELETE | `/aiowc/v1/shipment-tracking/entries/{id}` | Supprime une entrée |
| GET | `/aiowc/v1/shipment-tracking/entries/recent` | Lit les entrées récentes |

## Réglages {#settings-1}

### Réglages des e-mails {#email-settings}

- **E-mail de commande terminée** : ajoute le suivi à l’e-mail de commande terminée
- **E-mail de commande expédiée** : ajoute le suivi à l’e-mail de commande expédiée (si vous utilisez l’état expédié)
- **E-mail de commande en cours** : ajoute le suivi à l’e-mail de commande en cours

### Réglages d’affichage {#display-settings}

- **Afficher dans le détail de la commande** : affiche le suivi dans le détail de la commande de Mon compte
- **Afficher dans les e-mails de commande** : affiche les informations de suivi dans les e-mails
- **Afficher le logo du transporteur** : affiche les logos des transporteurs quand ils existent
- **Format de date** : le format d’affichage des dates d’expédition

## Utilisation {#usage}

### Ajouter un suivi depuis l’administration {#adding-tracking-from-admin}

1. Allez dans WooCommerce > Commandes
2. Modifiez une commande
3. Repérez le panneau « Suivi des expéditions » sous l’adresse de livraison
4. Choisissez un transporteur, saisissez le numéro de suivi et, si vous le souhaitez, la date d’expédition
5. Cliquez sur « Ajouter le suivi »

### Consulter le suivi en tant que client {#viewing-tracking-as-customer}

Les clients peuvent consulter les informations de suivi :

- Dans les e-mails de confirmation de commande et de commande terminée
- Sur la page de remerciement, après le paiement
- Dans Mon compte > Commandes > Voir la commande

## Hooks WooCommerce {#woocommerce-hooks}

### Intégration aux e-mails {#email-integration}

```php
// Add tracking to order emails
add_action('woocommerce_email_after_order_table', [$this, 'displayTrackingInEmail']);
```

### Intégration à la page du compte {#account-page-integration}

```php
// Display on order view page
add_action('woocommerce_order_details_after_order_table', [$this, 'displayTrackingOnOrderView']);

// Display on thank you page
add_action('woocommerce_thankyou', [$this, 'displayTrackingOnThankYou']);
```

## Compatibilité HPOS {#hpos-compatibility}

Le module est entièrement compatible avec le stockage des commandes haute performance de WooCommerce (HPOS) :

- Il utilise `$order->get_meta()` et `$order->update_meta_data()` au lieu des fonctions de méta de publication
- Il utilise des hooks d’action au lieu de `add_meta_box()` pour l’écran de modification de la commande

## Tâches en arrière-plan {#background-jobs}

### Tâche de nettoyage du suivi {#tracking-cleanup-job}

- **Hook** : `aiowc_shipment_tracking_cleanup`
- **Fréquence** : tous les jours
- **Rôle** : supprime les entrées de suivi orphelines (celles des commandes supprimées)

## Événements d’observabilité {#observability-events}

| Événement | Description |
| --- | --- |
| `shipment_tracking_page_viewed` | Un administrateur a consulté la page de suivi |
| `shipment_tracking_settings_saved` | Les réglages ont été mis à jour |
| `shipment_tracking_entry_added` | Entrée de suivi ajoutée |
| `shipment_tracking_entry_updated` | Entrée de suivi mise à jour |
| `shipment_tracking_entry_deleted` | Entrée de suivi supprimée |
| `shipment_tracking_provider_added` | Transporteur personnalisé ajouté |
| `shipment_tracking_provider_deleted` | Transporteur personnalisé supprimé |
| `shipment_tracking_provider_toggled` | Transporteur activé ou désactivé |
| `shipment_tracking_cleanup_run` | Tâche de nettoyage exécutée |
| `shipment_tracking_diagnostics_run` | Diagnostic exécuté |

## Documentation associée {#related-documentation}

- [Architecture des modules](/reference/architecture)
