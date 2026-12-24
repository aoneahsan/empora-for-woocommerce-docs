---
id: composites-advanced
title: "Productos compuestos (avanzado)"
description: "Arme un producto de WooCommerce con partes elegidas: componentes con límites de cantidad, productos permitidos y dependencias, y cada elección con su precio en la línea del pedido."
keywords:
  - woocommerce composite products
  - configurable products
  - product builder
  - component pricing
format: md
---
## Descripción general {#overview}

El módulo Productos compuestos (avanzado) arma un producto a partir de piezas elegidas. Un producto compuesto define componentes (cada uno con un nombre, un indicador de obligatorio, una cantidad mínima y una máxima, una lista de productos permitidos y una dependencia opcional de otro componente), y el comprador elige un producto para cada uno. La selección recibe un precio, pasa al carrito y queda guardada en la línea del pedido.

Sirve para productos configurables: una bicicleta armada con cuadro, ruedas y asiento; una canasta de regalo que se arma con una lista fija; una máquina con piezas obligatorias y opcionales.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `composites-advanced` |
| Nivel | Premium |
| Clave de autorización | `composites-advanced` |
| Pestaña de administración | `composite`, en **Experiencia de producto** |
| Opción de activación | `aiowc_module_enabled_composites-advanced` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

`registerHooks()` vuelve a comprobar la autorización y termina de inmediato si falta, y `onEnable()` hace lo mismo antes de crear las tablas. Al desinstalar, se eliminan las tres tablas y se borra la fila de ajustes.

## Ajustes {#settings}

Se guardan juntos en la fila de opciones `aiowc_cp_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_composites` | `true` | Indicador guardado del constructor de productos compuestos. |

Se puede editar desde la pestaña **Ajustes**, mediante `GET`/`PATCH /composites/settings`, desde el 2026-09-14.

⚠️ **Esta página antes enumeraba tres ajustes y decía que ninguno tenía ruta.** Las dos afirmaciones eran falsas. Hay un ajuste, no tres: `allow_save_configs` y `allow_share_configs` no se declaran en ninguna parte del módulo y ningún código los usa, así que casi seguro se quitaron en la limpieza del 2026-09-02, que eliminó 51 ajustes sin efecto, y esta página siguió describiéndolos. Documentar un ajuste que la tienda no puede encontrar es peor que no documentar ninguno.

## Modos de precio {#pricing-modes}

Un producto compuesto tiene un `pricing_mode`, un `base_price` y un `discount_percent`.

| Modo | Total |
| --- | --- |
| `fixed` | `base_price`, sin tener en cuenta lo elegido. |
| `sum` | La suma del precio unitario de cada elección multiplicado por su cantidad. |
| `sum_with_discount` | Esa suma, menos su `discount_percent`. |

Cualquier valor distinto de `fixed` se trata como una suma; el descuento solo se aplica con `sum_with_discount` y solo cuando el porcentaje es mayor que cero.

## Pantallas de administración {#admin-screens}

### Pestaña de administración del plugin {#plugin-admin-tab}

La pestaña **Productos compuestos** enumera los productos compuestos con su modo de precio, precio base, descuento y estado, y ofrece una acción para eliminarlos y un enlace para editar el producto en el que se basan. No tiene formulario de creación: cuando está vacía, indica que primero se cree un producto y luego se le agreguen componentes.

### Pantalla de edición del producto {#product-edit-screen}

El módulo agrega una pestaña **Compuesto** al panel Datos del producto de WooCommerce. Muestra una casilla “¿Producto compuesto?” y, una vez marcado el producto, una tabla de solo lectura con sus componentes (nombre, obligatorio, mín./máx., productos permitidos, depende de).

La casilla se muestra, pero no se guarda: el módulo no registra ningún controlador de `woocommerce_process_product_meta`, así que marcarla y guardar el producto deja `_aiowc_is_composite` sin cambios. Como el constructor de la tienda solo aparece cuando ese metadato vale `yes`, por ahora el constructor no se puede activar desde esta pantalla.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`.

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| GET | `/composites` | Listar los productos compuestos. | – | Administrar |
| POST | `/composites` | Crear un producto compuesto; acepta `product_id`, `base_price`, `discount_percent`, `allow_save_config`, `is_active`, `components`. | `name`, `pricing_mode` | Administrar |
| GET | `/composites/{id}` | Leer un producto compuesto con sus componentes. | `id` | Lectura abierta, con límite de solicitudes |
| PATCH | `/composites/{id}` | Actualizar un producto compuesto y sus componentes. | – | Administrar |
| DELETE | `/composites/{id}` | Eliminar un producto compuesto. | `id` | Administrar |
| GET / PATCH / PUT / POST | `/composites/settings` | Leer y escribir los ajustes del módulo. | – | Administrar |
| POST | `/composites/{id}/configure` | Validar una selección y calcular su precio, sin guardarla. | `id`, `selections` | Escritura pública |
| POST | `/configurations/save` | Guardar una selección para el usuario actual o la sesión del invitado; acepta `name`. | `composite_id`, `selections` | Escritura pública |
| GET | `/configurations/{share_token}` | Cargar una configuración guardada por su token para compartir. | `share_token` | Lectura abierta, con límite de solicitudes |

Las lecturas abiertas tienen un límite de 120 solicitudes por minuto por solicitante; las escrituras públicas, de 30 por minuto, y requieren un nonce REST. Cada configuración guardada se identifica con un token para compartir único y pertenece a un ID de usuario o a un ID de sesión de WooCommerce.

`configure` y `configurations/save` aceptan un `price` opcional en cada elección y lo usan en el total que devuelven y guardan. Por eso, el total que informan esas rutas es una vista previa en la que puede influir quien hace la solicitud, no un precio de referencia.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `woocommerce_single_product_summary` | 28 | Muestra el constructor de componentes, solo cuando el metadato `_aiowc_is_composite` del producto vale `yes`. |
| `woocommerce_add_cart_item_data` | 10 | Lee el ID del producto compuesto y las elecciones enviadas, y guarda en el artículo del carrito las elecciones junto con una instantánea del producto compuesto. |
| `woocommerce_get_cart_item_from_session` | 10 | Restaura esos datos cuando el carrito se reconstruye a partir de la sesión. |
| `woocommerce_before_calculate_totals` | 30 | Vuelve a calcular el precio de la línea a partir de la instantánea y las elecciones guardadas, y lo asigna al artículo del carrito. |
| `woocommerce_get_item_data` | 10 | Muestra los componentes elegidos debajo de la línea en el carrito y en la página de pago. |
| `woocommerce_checkout_create_order_line_item` | 10 | Guarda la configuración en la línea del pedido. |
| `woocommerce_product_data_tabs` | 10 | Agrega la pestaña Compuesto al panel Datos del producto. |
| `woocommerce_product_data_panels` | 10 | Muestra ese panel. |

La ruta del carrito solo lee `product_id` y `qty` de las elecciones enviadas y vuelve a obtener cada precio del producto, así que un formulario falsificado para agregar al carrito no puede fijar un precio. Tampoco registra ningún callback de `woocommerce_add_to_cart_validation`, así que una elección que incumple las reglas de un componente se descarta sin avisar, en lugar de rechazarse con un mensaje.

### Shortcode {#shortcode}

| Shortcode | Muestra |
| --- | --- |
| `[aiowc_composite id="123"]` | El formulario del constructor de un producto compuesto. Sin un `id` válido, no muestra nada. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_composites` | Definiciones de los productos compuestos: nombre, producto vinculado, modo de precio, precio base, descuento, indicador de activo. |
| `{prefix}aiowc_composite_components` | Componentes: indicador de obligatorio, cantidad mínima y máxima, orden, IDs de los productos permitidos, dependencia opcional de otro componente. |
| `{prefix}aiowc_configurations` | Selecciones guardadas con su usuario o sesión, token para compartir, elecciones, nombre y total. |

## Tareas en segundo plano {#background-jobs}

El módulo no registra ninguna.

## Límites de la autorización {#entitlement-limits}

`composites-advanced` es un permiso de sí o no, que se comprueba al activar el módulo, de nuevo en `registerHooks()` y otra vez en `onEnable()`. La licencia no pone ningún tope a los productos compuestos, los componentes ni las configuraciones guardadas. Los únicos límites de cada producto compuesto son los valores `min_quantity` y `max_quantity` de sus componentes.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad.
