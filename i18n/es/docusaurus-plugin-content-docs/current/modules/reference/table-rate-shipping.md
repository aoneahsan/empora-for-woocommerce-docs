---
id: table-rate-shipping
title: "Envío por tabla de tarifas"
description: "Un método de envío cuyo costo se busca en tramos de precio, peso o cantidad, acotados por destino, con importación en CSV de la tabla de tarifas de una transportista."
keywords:
  - woocommerce table rate shipping
  - shipping rate table
  - weight based shipping
  - csv shipping rates
format: md
---
## Descripción general {#overview}

Envío por tabla de tarifas agrega a WooCommerce un método de envío cuyo costo se busca en una tabla de tramos. Una tarifa de tabla indica qué propiedad se mide (precio, peso o cantidad) y contiene filas que dicen cuánto cobrar entre un valor mínimo y uno máximo, con la opción de acotarlas a un país, un estado o un código postal.

Cada fila puede llevar un costo fijo y también un costo por artículo, así que un tramo puede cobrar una base más un monto por cada artículo que entra en él. Sobre lo que resulte de la tabla se suma un cargo por manejo.

Las filas se escriben a mano o se importan desde un CSV, que es como suele llegar la tabla de tarifas que publica una transportista.

Está pensado para tiendas cuyo costo de envío sale de una tabla publicada y no de una regla.

Cuando el costo depende de condiciones y no de un tramo, [Reglas de envío avanzadas](/modules/reference/advanced-shipping) es el método de envío que lo decide con reglas.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `table-rate-shipping` |
| Nivel | Premium |
| Clave de autorización | `table-rate-shipping` |
| Pestaña de administración | `table-rate-shipping` |
| Opción de activación | `aiowc_module_enabled_table-rate-shipping` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |
| Método de envío | Se registra mediante `woocommerce_shipping_methods` |

Al activar el módulo se crean las dos tablas de abajo y se cargan los valores predeterminados. `registerHooks()` termina antes de tiempo cuando la licencia no autoriza `table-rate-shipping`.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_tr_settings`.

| Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- |
| `enable_method` | `true` | Si el método de envío se registra en WooCommerce. |

Con `enable_method` desactivado, el método no se registra en absoluto, así que desaparece de todas las zonas; las rutas REST siguen respondiendo, y eso mantiene utilizable la pantalla de administración. Todo lo demás de una tarifa (sus tramos, su alcance, sus cargos) son datos de la tabla, no ajustes.

## Tarifas de tabla {#table-rates}

Una tarifa de tabla es la configuración del método para una zona:

| Campo | Significado |
| --- | --- |
| `name` | Lo que ve el cliente en la página de pago. |
| `zone_id` | La zona de envío de WooCommerce a la que pertenece. Vacío significa todas las zonas. |
| `calculation_method` | Qué miden los tramos: `price`, `weight` o `quantity`. De forma predeterminada, `price`. |
| `priority` | Qué tarifa gana cuando se aplica más de una. |
| `handling_fee` | Se suma a lo que haya dado el tramo que coincide. |
| `is_active` | Si la tarifa se ofrece. |

## Tramos {#bands}

Cada fila de tramo pertenece a una tarifa de tabla:

| Campo | Significado |
| --- | --- |
| `min_value` / `max_value` | El rango de precio, peso o cantidad que cubre esta fila. |
| `cost` | El monto fijo que se cobra cuando la fila coincide. |
| `per_item_cost` | Un monto adicional por cada artículo. |
| `country_code`, `state_code`, `postcode` | Acotan la fila a un destino. Vacíos, coinciden con cualquier lugar. |
| `label` | Una etiqueta opcional para la fila. |
| `sort_order` | El orden en que se evalúan las filas. |

## Importación de CSV {#csv-import}

`POST /shipping/import-rates` recibe un cuerpo en CSV y **agrega y actualiza** los tramos de una tarifa de tabla. No borra nada salvo que se envíe `replace_existing` como verdadero.

**La fila de encabezado se detecta por su propio contenido, no se da por supuesta.** Una fila cuenta como encabezado cuando al menos una celda nombra una columna conocida *y* ninguna celda es numérica; la segunda condición es la que protege un tramo real, ya que `min`, `max` y `cost` siempre contienen números. Cuando hay encabezado, las columnas se asignan **por nombre**, así que cambiarlas de orden es seguro y una columna que no se reconoce se ignora sin desplazar las demás. Se aceptan alias comunes (`min_value`, `per_item_cost`, `country_code`, `zip`), así que los nombres de columna que usa el propio módulo también sirven para importar.

Sin encabezado, las columnas se leen por posición, en este orden:

```text
min, max, cost, per_item, country, state, postcode, label
```

Una celda vacía se convierte en un valor vacío y no en un cero, excepto `cost` y `per_item`, que pasan a `0`. Las líneas en blanco se omiten. Un encabezado sin columna de costo se rechaza en lugar de importar ceros.

**Las filas válidas se importan; las no válidas se informan y se omiten**, cada error con el número de su línea en el archivo, y se cuentan en `skipped_count`. La respuesta también incluye `updated_count`, `header_detected` y `replaced`.

🔴 **`replace_existing: true` borra primero todos los tramos existentes de esa tarifa.** Así guarda el editor de la administración una tabla completa, y la importación también puede hacerlo, pero ya no es lo que hace una importación cuando no se indica nada. Se le aplica una regla de seguridad: **un reemplazo con un archivo que contiene cualquier fila no válida no escribe nada**, porque aplicar la mitad legible borraría los tramos que debía traer la mitad dañada.

## Pantalla de administración {#admin-screen}

La pestaña **Envío por tabla de tarifas** lista las tarifas de tabla, las crea y las edita, clona una e importa un CSV de tramos en la tarifa elegida. Una herramienta de prueba envía un carrito de muestra a `/shipping/test-rate` y muestra qué tramo coincidió y cuánto cobraría.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`, responden con la estructura `{ success, data, message }` y requieren `manage_woocommerce`.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/shipping/table-rates` | Todas las tarifas de tabla. | – |
| POST | `/shipping/table-rates` | Crear una tarifa de tabla. | `name` |
| PATCH / PUT / POST | `/shipping/table-rates/{id}` | Actualizar una tarifa de tabla. Los tres verbos están registrados. | `id` |
| DELETE | `/shipping/table-rates/{id}` | Borrar una tarifa de tabla y sus tramos. | `id` |
| POST | `/shipping/table-rates/{id}/clone` | Copiar una tarifa de tabla, con sus tramos. | `id` |
| GET / PATCH / PUT / POST | `/shipping/table-rates/settings` | Leer y escribir los ajustes del módulo. | – |
| POST | `/shipping/import-rates` | Importar un CSV de tramos en una tarifa de tabla. | – |
| POST | `/shipping/test-rate` | Calcular el precio de un carrito de muestra con las tablas. | – |

Comparten el prefijo `/shipping/` con [Reglas de envío condicionales](/modules/reference/shipping-rules), pero los dos módulos usan subrutas distintas (`/shipping/table-rates` y `/shipping/rules`), así que ninguno oculta al otro.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_shipping_init` | Carga la clase del método de envío. |
| `woocommerce_shipping_methods` | Registra el método para que se pueda agregar a una zona. |
| `woocommerce_update_options_shipping_*` | Guarda los ajustes de la instancia del método. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_table_rates` | La tarifa en sí: nombre, zona, qué miden los tramos, prioridad, cargo por manejo, indicador de activa. |
| `{prefix}aiowc_rate_conditions` | Los tramos: valor mínimo y máximo, costo, costo por artículo, acotación por destino, etiqueta, orden. |

## Tareas en segundo plano {#background-jobs}

Este módulo no programa ninguna tarea en segundo plano. Las tarifas se leen en el pago y las escribe un administrador; nada necesita ejecutarse con un temporizador.

## Hooks de acción para integradores {#action-hooks-for-integrators}

| Hook | Se dispara cuando |
| --- | --- |
| `aiowc_track_event` | El módulo se activa o se desactiva. |

## Límites de la autorización {#entitlement-limits}

`table-rate-shipping` es un permiso de sí o no, sin tope en la cantidad de tarifas de tabla o de tramos.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o WooCommerce está inactivo; en los demás casos, indica que funciona con normalidad. Un módulo desactivado indica que está desactivado.

## Limitaciones conocidas {#known-gaps}

- No hay exportación, así que una tabla de tarifas importada no se puede volver a descargar.
- Una importación con `replace_existing` sigue sin tener un paso de confirmación ni forma de deshacerla. Hay que pedirla expresamente, porque no es lo predeterminado, y esa es la protección; no hay una segunda.

## Cambios del 13 de septiembre de 2026 {#changed-on-2026-09-13}

Se corrigieron cuatro comportamientos de la importación de CSV que esta página registraba antes. Los tres primeros podían dañar o destruir la tabla de tarifas de un comerciante sin avisar de nada:

- **La primera fila ya no se omite sin condiciones.** El encabezado se detecta por su contenido, así que un archivo que empieza con datos reales conserva esa fila en lugar de perderla en silencio.
- **Cuando hay encabezado, las columnas se asignan por nombre**, así que un archivo con las columnas en otro orden ya no importa cada valor en el campo equivocado mientras pasa la validación.
- 🔴 **Una importación ya no reemplaza todos los tramos de forma predeterminada.** Agrega y actualiza; para borrar la tabla hay que enviar `replace_existing: true` de forma explícita. Antes, importar un CSV parcial descartaba todos los tramos que no contenía.
- Una fila incorrecta ya no hace rechazar el archivo completo: las filas válidas se importan y cada fila no válida se informa con su número de línea.
