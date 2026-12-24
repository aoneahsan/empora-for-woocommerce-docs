---
id: bundles-enhanced
title: "Paquetes de productos (mejorado)"
description: "Un paquete que el cliente arma sobre un producto existente, comprobado con su tabla de reglas antes de aceptarlo, a precio dinámico o fijo, o mediante un shortcode."
keywords:
  - woocommerce bundle builder
  - configurable bundles
  - dynamic bundle pricing
  - bundle rules
format: md
---
## Descripción general {#overview}

Paquetes de productos (mejorado) asocia un paquete a un producto de WooCommerce existente y deja que el cliente lo configure antes de agregarlo al carrito. El precio es **dinámico** (la suma de lo elegido, con descuentos porcentuales opcionales) o **fijo** para todo el paquete, sin importar el contenido.

Lo que lo diferencia del módulo más sencillo [Paquetes de productos](/modules/reference/bundles) es su tabla de reglas: un paquete lleva reglas que limitan lo que se puede configurar, y un servicio constructor las evalúa antes de aceptar la configuración.

El paquete se puede colocar con un shortcode, además de en la página del producto, así que no tiene que vivir en la plantilla normal del producto.

Está pensado para tiendas donde un paquete se configura y no simplemente se compra.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `bundles-enhanced` |
| Nivel | Premium |
| Clave de autorización | `bundles-enhanced` |
| Pestaña de administración | `bundles-enhanced` |
| Opción de activación | `aiowc_module_enabled_bundles-enhanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programa la sincronización del inventario.

`registerHooks()` termina antes de tiempo en dos casos: cuando la licencia no concede `bundles-enhanced` y cuando `enable_bundles` está apagado. Así, apagar ese ajuste saca por completo de la solicitud las rutas REST y todos los hooks. Además, **ajusta la tarea de sincronización en cada solicitud**: si `sync_inventory_hourly` está activado, la tarea se programa, y si está apagado, se cancela, así que cambiar el ajuste surte efecto sin hacer nada más.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_pb_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_bundles` | `true` | Interruptor general. Apagado significa sin hooks, sin rutas y sin interfaz de paquetes. |
| `sync_inventory_hourly` | `true` | Si se ejecuta la sincronización de inventario cada hora. Se ajusta en cada solicitud. |

## Paquetes {#bundles}

| Campo | Significado |
| --- | --- |
| `name` | Cómo se llama el paquete. |
| `product_id` | El producto de WooCommerce al que está asociado el paquete. |
| `pricing_mode` | `dynamic` (el predeterminado) o un precio fijo. |
| `fixed_price` | El precio de todo el paquete, que se usa cuando el modo de precio es fijo. |
| `discount_percent` | Un descuento porcentual, que se aplica en el modo dinámico. |
| `allow_variable_quantity` | Si el cliente puede cambiar las cantidades de los artículos. Activado de forma predeterminada. |
| `track_inventory` | Si la disponibilidad del paquete se deriva del stock de sus componentes. |
| `is_active` | Si el paquete se ofrece. |

Cada artículo indica un producto y, si se desea, una variación, con una cantidad predeterminada, mínima y máxima, una marca de opcional, su propio porcentaje de descuento y un orden.

## Reglas {#rules}

Un paquete puede llevar reglas en su propia tabla, cada una con un tipo de regla y un valor guardado. El servicio constructor las evalúa cuando se envía una configuración, así que una configuración que no cumple una regla se rechaza antes de llegar al carrito, en lugar de corregirse después.

## Pantalla de administración {#admin-screen}

La pestaña **Paquetes de productos** lista los paquetes con paginación, los crea y edita, y gestiona los artículos de cada paquete. Los borrados se confirman antes de hacerse, y la lista tiene estados explícitos de vacío, de carga y de error, en lugar de una tabla en blanco mientras carga.

El módulo también agrega un panel a la **pantalla de edición del producto** de WooCommerce, así que un paquete se puede configurar desde el producto al que pertenece.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y responden con la estructura `{ success, data, message }`.

| Método | Ruta | Propósito | Permiso | Argumentos obligatorios |
| --- | --- | --- | --- | --- |
| GET | `/bundles-enhanced` | Todos los paquetes. | `manage_woocommerce` | – |
| POST | `/bundles-enhanced` | Crear un paquete. | `manage_woocommerce` | `name`, `pricing_mode` |
| GET | `/bundles-enhanced/{id}` | Un paquete, con sus artículos. Lo lee la tienda. | Pública, con límite de solicitudes | `id` |
| PATCH | `/bundles-enhanced/{id}` | Actualizar un paquete. | `manage_woocommerce` | – |
| DELETE | `/bundles-enhanced/{id}` | Borrar un paquete. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/bundles-enhanced/settings` | Leer y escribir los ajustes del módulo. | `manage_woocommerce` | – |
| POST | `/bundles-enhanced/{id}/configure` | Calcular el precio y validar una configuración sin agregarla. | Nonce, con límite de solicitudes | `id`, `selections` |
| POST | `/bundles-enhanced/add-to-cart` | Agregar al carrito un paquete configurado. | Nonce, con límite de solicitudes | `bundle_id`, `selections` |

`/configure` es lo que permite que el constructor muestre el precio al momento mientras el cliente elige, sin pasar nada al carrito.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_single_product_summary` | Dibuja el constructor de paquetes en la página del producto. |
| `woocommerce_add_to_cart_validation` | Rechaza una configuración que no cumple las reglas del paquete. |
| `woocommerce_add_cart_item_data` | Guarda la configuración en el artículo del carrito. |
| `woocommerce_get_cart_item_from_session` | La restaura cuando el carrito se reconstruye a partir de la sesión. |
| `woocommerce_before_calculate_totals` | Calcula el precio del paquete según su modo de precio. |
| `woocommerce_get_item_data` | Muestra el contenido elegido debajo de la línea del carrito. |
| `woocommerce_checkout_create_order_line_item` | Escribe la configuración en la línea del pedido. |
| `woocommerce_product_data_tabs` / `_panels` | Agrega el panel del paquete a la pantalla de edición del producto. |

**Shortcode** `[aiowc_bundle]` muestra un constructor de paquetes en cualquier parte del sitio.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_pb_bundles` | El paquete: nombre, el producto al que está asociado, modo de precio, precio fijo, porcentaje de descuento, marcas de cantidad y de inventario, y marca de activo. |
| `{prefix}aiowc_pb_bundle_items` | El contenido: producto y variación, cantidad predeterminada, mínima y máxima, marca de opcional, descuento por artículo y orden. |
| `{prefix}aiowc_bundle_rules` | Las restricciones de un paquete: tipo de regla y su valor guardado. |

Las dos primeras llevan el prefijo `pb_` porque los nombres más simples pertenecen a otro módulo, [Paquetes de productos](/modules/reference/bundles). Cada módulo es dueño de sus tablas y ninguno lee las del otro.

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_bundles_sync_inventory` | cada hora | Vuelve a alinear la disponibilidad de los paquetes con el stock de sus componentes. |

La tarea se ejecuta con WP-Cron y se programa o se cancela en cada solicitud según `sync_inventory_hourly`.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

El módulo no ofrece ningún filtro para el precio de los paquetes ni para agregar un tipo de regla.

## Límites de la autorización {#entitlement-limits}

`bundles-enhanced` es un permiso de todo o nada, sin tope en la cantidad de paquetes, artículos o reglas.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- **Se incluyen dos módulos de paquetes y los dos pueden estar encendidos a la vez.** Este y [Paquetes de productos](/modules/reference/bundles) se enganchan al carrito y los dos calculan el precio de los paquetes. Nada detecta que ambos estén activos, así que una tienda debería elegir uno.
- Los tipos de regla que puede llevar un paquete se guardan como filas libres de tipo y valor, sin un filtro para ampliarlos, así que una restricción que el constructor no implementa todavía no se puede agregar sin modificar el módulo.
- `track_inventory` es una marca por paquete, pero la sincronización se ejecuta para todo el módulo en un ciclo fijo de una hora, así que la disponibilidad puede ir hasta una hora por detrás del stock real.
- No hay una acción para duplicar un paquete, así que uno parecido se arma desde cero.
