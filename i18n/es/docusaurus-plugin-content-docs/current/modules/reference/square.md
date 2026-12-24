---
id: square
title: "Sincronización con Square: existencias al día"
sidebar_label: "Sincronización con Square"
description: "Conecte una ubicación de Square por OAuth y mantenga iguales en ambos sentidos las existencias de WooCommerce y de Square, con un webhook firmado y renovación automática del token."
keywords:
  - square woocommerce
  - square inventory sync
  - pos integration
  - square oauth
format: md
---
## Descripción general {#overview}

Sincronización con Square conecta la tienda con una cuenta de Square mediante **OAuth** y mantiene el inventario al día entre las dos. Una tienda que vende en persona con Square y en línea con WooCommerce tiene un mismo nivel de stock en dos sistemas; el trabajo de este módulo es evitar que dejen de coincidir.

La sincronización es **bidireccional** (cada ejecución registra una dirección), y cada producto tiene una asignación a su artículo y su variación de Square con un hash de sincronización, así que una ejecución solo mueve lo que cambió.

Un endpoint de **webhook** permite que Square envíe los cambios en el momento en que ocurren, sin esperar a la próxima ejecución programada, y una **tarea de renovación de tokens** mantiene viva la conexión OAuth sin que nadie tenga que volver a conectarla a mano.

Está pensado para comercios que venden en persona y en línea.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `square` |
| Nivel | Premium |
| Clave de autorización | `square` |
| Pestaña de administración | `square` |
| Opción de activación | `aiowc_module_enabled_square` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

`registerHooks()` registra solo las rutas REST y las tareas. **Este módulo no se engancha a nada de WooCommerce**: no agrega una pasarela de pago al pago ni cambia la tienda. Pese a lo que sugiere el nombre de Square, lo que implementa es la parte de **sincronización**.

## Ajustes {#settings}

Los ajustes de sincronización se leen y se escriben mediante `GET`/`POST /square/sync/settings`, y los ajustes del webhook tienen su propio par de rutas. El intervalo de sincronización es un ajuste, no una constante.

## Conexión {#connecting}

- `POST /square/connect` inicia el flujo de OAuth con el endpoint de autorización de Square.
- `GET /square/oauth/callback` recibe la redirección. Es **pública y tiene límite de solicitudes**, porque Square la llama en el navegador.
- `POST /square/disconnect` termina la conexión.
- `POST /square/locations/select` elige con qué **ubicación** de Square se sincroniza la tienda: una cuenta de Square puede tener varias y el stock es por ubicación, así que esta elección decide el inventario de qué local refleja WooCommerce.

Los tokens se guardan en un repositorio de tokens propio, y una **tarea de renovación de tokens** se ejecuta dos veces al día para renovarlos antes de que venzan.

## Sincronización {#syncing}

Cada ejecución escribe una fila de registro con su tipo, su **dirección**, su estado, la cantidad de artículos procesados y fallidos, los tiempos y un mensaje de error.

Las asignaciones vinculan un producto de WooCommerce con un ID de artículo y un ID de variación de Square, con un hash de sincronización. Como Square modela un artículo con variaciones de forma muy parecida a WooCommerce, la asignación guarda los dos niveles.

## El webhook {#the-webhook}

`POST /square/webhook` es una ruta pública, con límite de solicitudes, que recibe las notificaciones de Square y tiene su propio par de rutas de ajustes para configurarla. Es lo que convierte un reflejo programado en uno casi en tiempo real: una venta registrada en una terminal de Square puede descontar stock de WooCommerce sin esperar a la próxima ejecución.

Las notificaciones entrantes se autentican con una **firma HMAC-SHA256** en el encabezado `x-square-hmacsha256-signature`, que se comprueba contra una clave de firma de los ajustes del webhook. 🔴 **Cuando no hay ninguna clave de firma configurada, la comprobación se omite**: el código lo trata como una comodidad para el desarrollo. Configure la clave de firma como parte de la configuración del webhook; vea las limitaciones más abajo.

## Pantalla de administración {#admin-screen}

La pestaña **Square** gestiona la conexión, lista las ubicaciones de Square y elige una, recorre el catálogo de Square, gestiona las asignaciones de productos, edita los ajustes de sincronización y del webhook, ejecuta una sincronización en el momento, muestra el estado y los registros de sincronización, y ejecuta un diagnóstico con una acción de reparación.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`. Todas requieren un administrador, excepto el callback de OAuth y el webhook.

| Método | Ruta | Propósito |
| --- | --- | --- |
| POST | `/square/connect` | Iniciar el flujo de OAuth. |
| GET | `/square/oauth/callback` | Recibir la redirección de Square. Pública, con límite de solicitudes. |
| POST | `/square/disconnect` | Terminar la conexión. |
| GET | `/square/connection` | Si la tienda está conectada. |
| GET | `/square/locations` | Las ubicaciones de la cuenta de Square. |
| POST | `/square/locations/select` | Elegir la ubicación con la que se sincroniza. |
| GET | `/square/catalog` | El catálogo de Square. |
| GET / POST | `/square/mappings` | Listar y crear asignaciones de productos. |
| DELETE | `/square/mappings/{id}` | Quitar una asignación. |
| GET / POST | `/square/sync/settings` | Leer y escribir los ajustes de sincronización. |
| POST | `/square/sync/now` | Ejecutar una sincronización de inmediato. |
| GET | `/square/sync/status` | Si hay una sincronización en curso. |
| GET | `/square/sync/logs` | Las ejecuciones anteriores. |
| GET | `/square/sync/logs/{id}` | Una ejecución en detalle. |
| POST | `/square/webhook` | Recibir una notificación de Square. Pública, con límite de solicitudes. |
| GET / POST | `/square/webhook/settings` | Leer y escribir los ajustes del webhook. |
| GET | `/square/diagnostics` | Los problemas detectados. |
| POST | `/square/diagnostics/repair` | Repararlos. |

## Integración con WooCommerce {#woocommerce-integration}

Ninguna. El módulo registra `cron_schedules` para agregar su intervalo de sincronización y, por lo demás, no interviene en la solicitud: lee y escribe productos cuando se ejecuta una sincronización.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_square_product_mappings` | Producto de WooCommerce con su artículo y su variación de Square, con un hash de sincronización y la hora de la última sincronización. |
| `{prefix}aiowc_square_sync_logs` | Cada ejecución: tipo, dirección, estado, artículos procesados y fallidos, tiempos, error y detalles. |

Los tokens de OAuth se guardan en su propio repositorio y no en estas tablas.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_square_inventory_sync` | configurable | Sincroniza el inventario entre WooCommerce y Square. |
| `aiowc_square_token_refresh` | dos veces al día | Renueva los tokens de OAuth antes de que venzan. |
| `aiowc_square_sync_cleanup` | diaria | Depura los registros de sincronización antiguos. |

La tarea de renovación de tokens es la que evita que esta integración deje de funcionar en silencio a las pocas semanas; conviene confirmar que de verdad se ejecuta en un sitio donde WP-Cron no es confiable.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_square_mapping_created` / `_updated` / `_deleted` | Cambia una asignación de producto. |
| `aiowc_square_sync_log_created` / `_updated` / `_deleted` | Una ejecución de sincronización cambia de estado. |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

## Límites de la autorización {#entitlement-limits}

`square` es un permiso de sí o no, sin tope en asignaciones o ejecuciones de sincronización. Del lado de Square se aplican los límites de solicitudes de su propia API.

## Comprobación de estado {#health-check}

La ruta de diagnóstico informa el estado del propio módulo (conexión, tokens, asignaciones), y la acción de reparación corrige lo que puede.

## Limitaciones conocidas {#known-gaps}

- **Este módulo sincroniza el inventario y el catálogo. No cobra pagos**, así que no registra ninguna pasarela de pago de WooCommerce.
- **Se necesitan una cuenta de Square y una aplicación OAuth**, y el plugin no incluye ninguna, así que el módulo no hace nada hasta que una tienda completa esa configuración del lado de Square.
- Solo se sincroniza una ubicación a la vez, así que una cadena con varias ubicaciones de Square refleja una de ellas en WooCommerce, no el total combinado.
- La sincronización del inventario depende de que se ejecute la tarea de renovación de tokens. Si WP-Cron no se dispara, el token vence y la sincronización se detiene, y eso se informa como un fallo de sincronización y no como un vencimiento.
- 🔴 **El webhook omite la validación de la firma cuando no hay ninguna clave de firma configurada.** La ruta es pública, así que, sin la clave, acepta cualquier solicitud que le llegue y la trata como una notificación de Square, lo que provoca cambios en el inventario. Definir la clave de firma no es un refuerzo de seguridad opcional: es parte de activar el webhook.
