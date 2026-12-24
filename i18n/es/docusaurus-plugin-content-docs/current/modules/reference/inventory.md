---
id: inventory
title: "Gestión de inventario avanzada"
description: "Cuente las existencias de WooCommerce por ubicación y no por producto, muévalas entre ubicaciones con transferencias registradas y conserve un registro de auditoría de cada cambio."
keywords:
  - woocommerce multi location stock
  - inventory transfers
  - stock audit log
  - low stock alerts
format: md
---
## Descripción general {#overview}

Gestión de inventario avanzada cuenta el stock por ubicación, no solo por producto. Una tienda que guarda stock en
más de un lugar (una tienda física y un almacén, varias sucursales) obtiene una cifra de stock por ubicación,
transferencias con su propio ciclo de vida para mover stock entre ellas, un registro de auditoría que anota cada
cambio con su motivo y un correo diario de aviso de stock bajo.

Es un módulo premium. Actívelo en **Empora → Módulos** cuando su licencia incluya `inventory`; al activarlo se
crean sus tres tablas y se cargan sus ajustes iniciales.

Para encontrar un producto escaneando su caja, agregue [Códigos de barras y SKU](/modules/reference/barcode). Guarda un código por producto o variación y busca el producto a partir de un escaneo.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `inventory` |
| Nivel | Premium |
| Clave de autorización | `inventory` |
| Pestaña de administración | `inventory`, en **Operaciones** |
| Opción de activación | `aiowc_module_enabled_inventory` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_iv_settings`. El prefijo sustituyó a uno anterior que chocaba
con el almacenamiento del módulo de facturación; en las instalaciones existentes, las opciones por clave se copian
en la primera solicitud después de actualizar.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_multi_location` | `true` | Contar el stock por ubicación. |
| `enable_transfers` | `true` | Permitir transferencias de stock entre ubicaciones. |
| `enable_audit_log` | `true` | Registrar cada cambio de stock. |
| `enable_low_stock_alerts` | `true` | Enviar el correo de stock bajo. |
| `low_stock_threshold` | `5` | Cantidad igual o inferior a la cual un producto cuenta como de stock bajo. |
| `alert_email` | el correo del administrador del sitio | Adónde va el correo de stock bajo. |
| `show_location_stock` | `false` | Mostrar el stock por ubicación en la página del producto. |
| `show_stock_status_label` | `true` | Mostrar una insignia de stock en el listado de la tienda. |
| `enable_auto_sync` | `true` | Dejar que se ejecute la tarea de sincronización. |
| `sync_interval` | `hourly` | `hourly`, `twicedaily` o `daily`; cualquier otro valor vuelve a cada hora. |

## Pantalla de administración {#admin-screen}

La pestaña **Inventario** tiene cinco subpestañas, y la activa queda guardada en la URL: **Resumen**, **Ubicaciones**, **Registros de auditoría**, **Transferencias** y **Ajustes**. Las cinco llaman a las rutas de abajo.

## Endpoints de la API REST {#rest-api-endpoints}

Los registra `InventoryRest` en `rest_api_init` y figuran en el archivo de contratos REST. Todos pasan por la comprobación de permisos compartida `manage_woocommerce`, que también verifica el nonce REST en las solicitudes autenticadas por cookie. A diferencia de casi todo el plugin, estas rutas devuelven los datos tal cual, sin el sobre de respuesta compartido; vea [Limitaciones conocidas](#known-gaps).

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/inventory/summary` | Cifras del resumen. | – |
| GET | `/inventory/locations` | Listar las ubicaciones; acepta `active_only`. | – |
| POST | `/inventory/locations` | Crear una ubicación; acepta dirección, contacto, `is_default`, `is_active`, `priority`. | `name` |
| GET | `/inventory/locations/{id}` | Leer una ubicación. | `id` |
| PUT | `/inventory/locations/{id}` | Actualizar una ubicación. | `id` |
| DELETE | `/inventory/locations/{id}` | Borrar una ubicación. | `id` |
| GET | `/inventory/logs` | Registro de auditoría; acepta `product_id`, `location_id`, `change_type`, `start_date`, `end_date`, `limit`, `offset`. | – |
| POST | `/inventory/sync` | Ejecutar ahora la sincronización de existencias. | – |
| GET | `/inventory/low-stock` | Productos con stock igual o inferior a un umbral; acepta `threshold`, `limit`. | – |
| POST | `/inventory/products/{product_id}/adjust` | Ajustar el stock; acepta `reason` y `location_id`. | `product_id`, `quantity` |
| GET | `/inventory/products/{product_id}/history` | Historial de stock de un producto; acepta `limit`. | `product_id` |
| GET | `/inventory/transfers` | Listar las transferencias; acepta `status`, `limit`, `offset`. | – |
| POST | `/inventory/transfers` | Crear una transferencia; acepta `notes`. | `from_location_id`, `to_location_id`, `product_id`, `quantity` |
| GET | `/inventory/transfers/{id}` | Leer una transferencia. | `id` |
| POST | `/inventory/transfers/{id}/ship` | Pasar una transferencia a en tránsito. | `id` |
| POST | `/inventory/transfers/{id}/complete` | Completar una transferencia. | `id` |
| POST | `/inventory/transfers/{id}/cancel` | Cancelar una transferencia; acepta `reason`. | `id` |
| GET | `/inventory/settings` | Leer los ajustes de arriba. | – |
| POST | `/inventory/settings` | Actualizar los ajustes de arriba. | – |

Una transferencia pasa por `pending`, `in_transit`, `completed` y `cancelled`; solo se puede cancelar una transferencia pendiente o en tránsito.

## Integración con WooCommerce {#woocommerce-integration}

`registerHooks()` los conecta cuando el módulo está activado y la licencia lo concede.

| Hook | Propósito |
| --- | --- |
| `woocommerce_product_set_stock` | Registrar un cambio de stock. |
| `woocommerce_variation_set_stock` | Registrar un cambio de stock de una variación. |
| `woocommerce_order_status_changed` | Registrar el movimiento de stock que provoca un cambio de estado del pedido. |
| `admin_init` | Registrar los ajustes. |
| `woocommerce_get_stock_html` | Reemplazar el mensaje de stock. |
| `woocommerce_after_add_to_cart_form` | Mostrar el stock por ubicación. |
| `woocommerce_before_shop_loop_item_title` | Mostrar una insignia de stock en el listado. |
| `manage_product_posts_columns` y `manage_product_posts_custom_column` | Agregar una columna de stock a la lista de productos. |
| `wp_enqueue_scripts` | Cargar los recursos que muestran el stock. |

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/DatabaseSchema.php` cuando se activa el módulo.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_inventory_locations` | Ubicaciones: nombre, código, dirección, contacto, marca de predeterminada, marca de activa, prioridad. |
| `{prefix}aiowc_inventory_logs` | Cambios de stock con producto, ubicación, tipo de cambio y motivo. |
| `{prefix}aiowc_inventory_transfers` | Transferencias entre ubicaciones, con su estado. |

## Tareas en segundo plano {#background-jobs}

Se registran cuando se activa el módulo y se desprograman cuando se desactiva.

| Hook | Programación | Propósito |
| --- | --- | --- |
| `aiowc_inventory_low_stock_alerts` | Diaria | Envía a `alert_email` hasta 100 productos con stock bajo. Termina de inmediato si `enable_low_stock_alerts` está desactivado. |
| `aiowc_inventory_stock_sync` | Según `sync_interval` | Verifica los niveles de stock y procesa las transferencias estancadas. Termina de inmediato si `enable_auto_sync` está desactivado. |
| `aiowc_inventory_cleanup` | Diaria | Borra las filas del registro de más de 90 días y las transferencias completadas o canceladas de más de 180 días. Las dos antigüedades están fijadas en la tarea. |

## Límites de la autorización {#entitlement-limits}

La autorización es un único permiso de sí o no: sin `inventory` el módulo sigue bloqueado, y mientras falte no se carga nada de lo anterior. Nada en el código aplica un cupo del lado de la licencia a las ubicaciones, las transferencias o las filas del registro.

## Limitaciones conocidas {#known-gaps}

Las rutas REST del módulo responden solo con los datos, mientras que el resto del plugin envuelve cada respuesta en un sobre compartido. Un cliente que lea estos endpoints debe esperar el cuerpo sin envolver.

Desactivar el módulo desprograma sus tareas, pero deja en su lugar sus tres tablas y sus filas, así que el historial de stock sobrevive cuando el módulo se apaga y se vuelve a encender.
