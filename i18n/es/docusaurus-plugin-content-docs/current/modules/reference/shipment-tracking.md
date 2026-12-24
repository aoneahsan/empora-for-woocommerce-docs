---
id: shipment-tracking
title: "Seguimiento de envíos"
description: "Agregue el número de seguimiento del transportista a un pedido de WooCommerce y muestre al cliente el enlace en los correos del pedido, en la página de agradecimiento y en Mi cuenta."
keywords:
  - woocommerce shipment tracking
  - tracking number
  - carrier tracking
  - order tracking
format: md
---
## Descripción general {#overview}

El módulo Seguimiento de envíos permite agregar información de seguimiento a los pedidos de WooCommerce y mostrar automáticamente a los clientes los enlaces de seguimiento en los correos y en las páginas de Mi cuenta.

## Funciones {#features}

### Funciones principales {#core-features}

- **Varias entradas de seguimiento**: agregue varias entradas de seguimiento de envío por pedido
- **Proveedores integrados**: URL de seguimiento ya configuradas para los principales transportistas (FedEx, UPS, USPS, DHL, etc.)
- **Proveedores personalizados**: agregue proveedores de envío personalizados con sus propias plantillas de URL de seguimiento
- **Integración con el correo**: incluya automáticamente la información de seguimiento en los correos de pedido de WooCommerce
- **Visualización en Mi cuenta**: muestre la información de seguimiento en la página de vista del pedido del cliente
- **Página de pedido recibido**: muestre el seguimiento en la página de agradecimiento

### Funciones de administración {#admin-features}

- **Panel del pedido**: un panel “Seguimiento de envíos” en la pantalla de edición del pedido, debajo de la dirección de envío (compatible con HPOS)
- **Página del panel de administración**: interfaz central de gestión con 4 pestañas:
  - **Resumen**: estadísticas y actividad reciente de seguimiento
  - **Proveedores**: gestione los proveedores predeterminados y los personalizados
  - **Ajustes**: configure los ajustes de correo y de visualización
  - **Diagnóstico**: comprobaciones de estado y acciones de mantenimiento

## Estructura de archivos {#file-structure}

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

## Esquema de la base de datos {#database-schema}

### Tabla: `{prefix}aiowc_shipment_tracking_entries` {#table-prefixaiowc_shipment_tracking_entries}

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | BIGINT PK | Autoincremental |
| `order_id` | BIGINT | ID del pedido de WC (indexado) |
| `provider_key` | VARCHAR(50) | Slug del proveedor (p. ej., 'fedex') |
| `provider_name` | VARCHAR(100) | Nombre visible |
| `tracking_number` | VARCHAR(100) | Número de seguimiento |
| `tracking_url` | VARCHAR(500) NULL | URL personalizada (reemplaza la predeterminada del proveedor) |
| `shipped_at` | DATETIME NULL | Fecha de envío |
| `created_at` | DATETIME | Creación de la entrada |
| `updated_at` | DATETIME | Última modificación |

## Proveedores de envío predeterminados {#default-shipping-providers}

| Proveedor | Clave | URL de seguimiento |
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

## Endpoints de la API REST {#rest-api-endpoints}

Todos los endpoints requieren la capacidad `manage_woocommerce`.

### Ajustes {#settings}

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/settings` | Obtener los ajustes del módulo |
| PUT | `/aiowc/v1/shipment-tracking/settings` | Actualizar los ajustes |

### Proveedores {#providers}

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/providers` | Listar todos los proveedores |
| POST | `/aiowc/v1/shipment-tracking/providers` | Agregar un proveedor personalizado |
| PUT | `/aiowc/v1/shipment-tracking/providers/{key}` | Actualizar un proveedor |
| DELETE | `/aiowc/v1/shipment-tracking/providers/{key}` | Borrar un proveedor personalizado |
| POST | `/aiowc/v1/shipment-tracking/providers/{key}/toggle` | Activar o desactivar un proveedor |

### Estadísticas y diagnóstico {#statistics--diagnostics}

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/statistics` | Estadísticas generales |
| GET | `/aiowc/v1/shipment-tracking/diagnostics` | Comprobación de estado |
| POST | `/aiowc/v1/shipment-tracking/cleanup` | Lanzar la tarea de limpieza |

### Entradas de seguimiento {#tracking-entries}

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | Obtener las entradas de un pedido |
| POST | `/aiowc/v1/shipment-tracking/orders/{orderId}/entries` | Agregar una entrada de seguimiento |
| GET | `/aiowc/v1/shipment-tracking/entries/{id}` | Obtener una entrada |
| PUT | `/aiowc/v1/shipment-tracking/entries/{id}` | Actualizar una entrada |
| DELETE | `/aiowc/v1/shipment-tracking/entries/{id}` | Borrar una entrada |
| GET | `/aiowc/v1/shipment-tracking/entries/recent` | Obtener las entradas recientes |

## Ajustes {#settings-1}

### Ajustes de correo {#email-settings}

- **Correo de pedido completado**: incluye el seguimiento en el correo de pedido completado
- **Correo de pedido enviado**: incluye el seguimiento en el correo de pedido enviado (si usa el estado enviado)
- **Correo de pedido en proceso**: incluye el seguimiento en el correo de pedido en proceso

### Ajustes de visualización {#display-settings}

- **Mostrar en la vista del pedido**: muestra el seguimiento en la vista del pedido de Mi cuenta
- **Mostrar en los correos del pedido**: muestra la información de seguimiento en los correos
- **Mostrar el logotipo del proveedor**: muestra los logotipos de los proveedores de envío cuando están disponibles
- **Formato de fecha**: el formato con el que se muestran las fechas de envío

## Uso {#usage}

### Agregar el seguimiento desde la administración {#adding-tracking-from-admin}

1. Vaya a WooCommerce > Pedidos
2. Edite un pedido
3. Busque el panel “Seguimiento de envíos” debajo de la dirección de envío
4. Elija un proveedor, escriba el número de seguimiento y, si quiere, indique la fecha de envío
5. Haga clic en “Agregar seguimiento”

### Ver el seguimiento como cliente {#viewing-tracking-as-customer}

Los clientes pueden ver la información de seguimiento:

- En los correos de confirmación o de pedido completado
- En la página de “Gracias” que aparece después del pago
- En Mi cuenta > Pedidos > Ver pedido

## Hooks de WooCommerce {#woocommerce-hooks}

### Integración con el correo {#email-integration}

```php
// Add tracking to order emails
add_action('woocommerce_email_after_order_table', [$this, 'displayTrackingInEmail']);
```

### Integración con la página de la cuenta {#account-page-integration}

```php
// Display on order view page
add_action('woocommerce_order_details_after_order_table', [$this, 'displayTrackingOnOrderView']);

// Display on thank you page
add_action('woocommerce_thankyou', [$this, 'displayTrackingOnThankYou']);
```

## Compatibilidad con HPOS {#hpos-compatibility}

El módulo es totalmente compatible con el almacenamiento de pedidos de alto rendimiento (HPOS) de WooCommerce:

- Usa `$order->get_meta()` y `$order->update_meta_data()` en lugar de las funciones de metadatos de entradas
- Usa hooks de acción en lugar de `add_meta_box()` para la pantalla de edición del pedido

## Tareas en segundo plano {#background-jobs}

### Tarea de limpieza del seguimiento {#tracking-cleanup-job}

- **Hook**: `aiowc_shipment_tracking_cleanup`
- **Programación**: diaria
- **Propósito**: elimina las entradas de seguimiento huérfanas (entradas de pedidos borrados)

## Eventos de observabilidad {#observability-events}

| Evento | Descripción |
| --- | --- |
| `shipment_tracking_page_viewed` | Un administrador vio la página de seguimiento |
| `shipment_tracking_settings_saved` | Se actualizaron los ajustes |
| `shipment_tracking_entry_added` | Se agregó una entrada de seguimiento |
| `shipment_tracking_entry_updated` | Se actualizó una entrada de seguimiento |
| `shipment_tracking_entry_deleted` | Se borró una entrada de seguimiento |
| `shipment_tracking_provider_added` | Se agregó un proveedor personalizado |
| `shipment_tracking_provider_deleted` | Se borró un proveedor personalizado |
| `shipment_tracking_provider_toggled` | Se activó o se desactivó un proveedor |
| `shipment_tracking_cleanup_run` | Se ejecutó la tarea de limpieza |
| `shipment_tracking_diagnostics_run` | Se ejecutó la comprobación de diagnóstico |

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
