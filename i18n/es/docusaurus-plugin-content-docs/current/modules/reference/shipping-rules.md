---
id: shipping-rules
title: "Reglas de envío condicionales"
description: "Muestre, oculte o cambie el costo de las tarifas de envío que WooCommerce ya calculó, con reglas que ponen condiciones sobre el carrito, el destino, el cliente y los cupones."
keywords:
  - woocommerce conditional shipping
  - hide shipping method
  - shipping rules
  - free shipping rule
format: md
---
## Descripción general {#overview}

Reglas de envío condicionales no crea ningún método de envío. Edita las tarifas que WooCommerce ya calculó: oculta un método cuando el carrito no cumple las condiciones, muestra uno que normalmente está oculto, reemplaza un costo, le suma algo o lo hace gratis.

Como filtra `woocommerce_package_rates`, funciona con los métodos que la tienda ya tenga (tarifa fija, envío gratuito, un plugin de transportista) en lugar de reemplazarlos. Una regla indica una acción, un método de destino opcional, un costo, una prioridad y las condiciones en las que se dispara.

Está pensado para tiendas cuyos métodos son correctos, pero cuya disponibilidad depende del carrito.

Para crear en su lugar un método nuevo con precios por reglas, vea [Reglas de envío avanzadas](/modules/reference/advanced-shipping).

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `shipping-rules` |
| Nivel | Premium |
| Clave de autorización | `shipping-rules` |
| Pestaña de administración | `shipping-rules` |
| Opción de activación | `aiowc_module_enabled_shipping-rules` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se guardan los valores predeterminados y se programa la tarea de actualización de la caché.

`registerHooks()` termina antes de tiempo cuando la licencia no concede `shipping-rules`. Después se registran las rutas REST, y el filtro de tarifas se registra solo cuando `enable_filter` está activado; así, al desactivar ese ajuste el módulo deja de tocar el pago, pero sus pantallas y rutas siguen funcionando.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_as_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_filter` | `true` | Si las reglas se aplican o no a las tarifas del pago. |
| `dimensional_weight_enabled` | `false` | Si se calcula un peso volumétrico y se ofrece como condición. |
| `dimensional_weight_factor` | `5000.0` | El divisor que se usa en ese cálculo. |
| `free_shipping_threshold` | `0.0` | Un total del carrito por encima del cual el envío es gratis. Cero significa sin umbral. |

## Reglas {#rules}

Una regla lleva una acción:

| Acción | Efecto sobre las tarifas que calculó WooCommerce |
| --- | --- |
| `show` | Muestra el método de destino. |
| `hide` | Quita el método de destino del pago. |
| `set_cost` | Reemplaza el costo del método por el costo de la regla. |
| `add_cost` | Suma el costo de la regla al del método. |
| `free` | Pone el costo en cero. |
| `disable` | Desactiva la regla sin borrarla. |

Las reglas se ordenan por prioridad, y cada una puede limitarse a una zona personalizada definida por este módulo en lugar de a una zona de WooCommerce.

## Condiciones {#conditions}

Las condiciones se guardan por regla y se evalúan con los operadores `>=`, `<=`, `=`, `!=`, `in`, `not_in` y `between`.

| Tipo de condición | Tipos |
| --- | --- |
| Numérica | `cart_total`, `weight`, `item_count`, `dimensional_weight` |
| Texto | `country`, `state`, `postcode` |
| Lista | `category`, `product`, `user_role`, `coupon_applied` |

`dimensional_weight` solo tiene sentido cuando `dimensional_weight_enabled` está activado; si está desactivado, el valor no se calcula.

## Zonas personalizadas {#custom-zones}

El módulo mantiene su propia tabla de zonas, así que una regla puede apuntar a un conjunto de países, estados y códigos postales que no corresponde a ninguna zona de envío de WooCommerce. Una zona tiene un nombre, sus listas de países, estados y códigos postales, una prioridad y una marca de activa.

## Pantalla de administración {#admin-screen}

Este módulo tiene **dos** interfaces de administración, y no son la misma pantalla.

- **Reglas de envío**, en la administración de Empora, es la pantalla de React a la que se llega desde la pestaña propia del módulo.
- El controlador de administración en PHP del módulo registra, en la propia administración de WordPress, un elemento de menú de primer nivel aparte, **Reglas de envío**, con un ícono de avión en la posición 58 del menú. Muestra una tabla simple de reglas y un formulario de creación, que guarda mediante `admin_post_aiowc_as_save_rule` y borra mediante `admin_post_aiowc_as_delete_rule`, ambos protegidos por un nonce y una comprobación de la capacidad `manage_woocommerce`.

Las dos leen y escriben la misma tabla de reglas, así que una regla creada en una aparece en la otra.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`, responden con la estructura `{ success, data, message }` y requieren `manage_woocommerce`.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/shipping/rules` | Todas las reglas. | – |
| POST | `/shipping/rules` | Crear una regla. | `name` |
| PATCH / PUT / POST | `/shipping/rules/{id}` | Actualizar una regla. Los tres verbos están registrados. | `id` |
| DELETE | `/shipping/rules/{id}` | Borrar una regla. | `id` |
| GET / PATCH / PUT / POST | `/shipping/rules/settings` | Leer y escribir los ajustes del módulo. | – |
| GET | `/shipping/zones` | Todas las zonas personalizadas. | – |
| POST | `/shipping/zones` | Crear una zona personalizada. | `name` |
| PATCH / PUT / POST | `/shipping/zones/{id}` | Actualizar una zona personalizada. | `id` |
| DELETE | `/shipping/zones/{id}` | Borrar una zona personalizada. | `id` |
| POST | `/shipping/calculate` | Evaluar las reglas con un contexto de carrito que se envía en la solicitud. | – |

Estas rutas están bajo `/shipping/`, mientras que el módulo aparte [Reglas de envío avanzadas](/modules/reference/advanced-shipping) es dueño de `/shipping-rules/`. Los dos prefijos son distintos a propósito, para que ningún módulo tape las rutas del otro.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_package_rates` | Aplica las reglas que coinciden a las tarifas que calculó WooCommerce: toda la función del módulo. |
| `admin_menu` | Registra la página independiente de administración de WordPress. |
| `admin_post_aiowc_as_save_rule` / `_delete_rule` | Procesa los envíos de formulario de esa página. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_shipping_rules` | La regla: nombre, acción, ID del método de destino, costo, prioridad, marca de activa y la zona a la que se aplica. |
| `{prefix}aiowc_shipping_conditions` | Una fila por cada condición de una regla: tipo, operador, valor, orden. |
| `{prefix}aiowc_shipping_zones_custom` | Las zonas propias del módulo: nombre, países, estados, códigos postales, prioridad, marca de activa. |

## Tareas en segundo plano {#background-jobs}

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_shipping_cache_refresh` | cada hora | Reconstruye el conjunto de reglas en caché del que lee el filtro de tarifas. |

Esta tarea se ejecuta con WP-Cron y se programa una hora después de que se activa el módulo.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

El módulo no ofrece ningún filtro para agregar un tipo de condición propio.

## Límites de la autorización {#entitlement-limits}

`shipping-rules` es un permiso de sí o no, sin tope en la cantidad de reglas, condiciones o zonas.

## Comprobación de estado {#health-check}

El módulo emite una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Si el módulo está desactivado, lo indica.

## Limitaciones conocidas {#known-gaps}

- **Hay dos interfaces de administración para un solo módulo** (la pestaña de Empora y un menú de primer nivel aparte en WordPress), sin ningún enlace entre ellas, así que un administrador puede encontrar una y no enterarse nunca de que existe la otra.
- El prefijo de los ajustes es `aiowc_as_`, que se lee como “advanced shipping” y no como este módulo. Hoy no hay ningún choque porque el módulo [Reglas de envío avanzadas](/modules/reference/advanced-shipping) guarda sus ajustes con `aiowc_ash_`, pero el nombre no encaja bien y chocaría si ese módulo algún día escribiera con el prefijo evidente.
- `free_shipping_threshold` se guarda como ajuste en lugar de expresarse como regla, así que se configura en un lugar distinto al de todas las demás condiciones.
- No hay ningún filtro de condiciones, así que una tienda no puede agregar su propio tipo de condición sin modificar el módulo.
