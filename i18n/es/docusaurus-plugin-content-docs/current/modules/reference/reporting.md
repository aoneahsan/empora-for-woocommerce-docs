---
id: reporting
title: "Informes y analítica avanzados"
description: "Obtenga informes de ventas, clientes e inventario más allá de los que trae WooCommerce, guarde instantáneas periódicas, exporte un informe y envíe uno por correo de forma programada."
keywords:
  - woocommerce reports
  - sales analytics
  - scheduled report email
  - inventory report
format: md
---
## Objetivo {#goal}

Informar sobre ventas, clientes e inventario más allá de lo que WooCommerce muestra de forma predeterminada, guardar
instantáneas periódicas para que las tendencias no se pierdan, exportar un informe y enviar uno por correo de forma
programada.

## Nivel y autorización {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nivel | Premium |
| Clave de autorización | `reporting` |
| Pestaña de administración | `reporting` |
| Clave del módulo | `reporting` |
| Prefijo de los ajustes | `aiowc_rep_` |

Los hooks se registran solo cuando `aiowc_module_enabled_reporting` es verdadero y la licencia permite la autorización
`reporting`.

## Informes {#reports}

Tres servicios generan las cifras: `SalesReportService`, `CustomerReportService` e
`InventoryReportService`. La capa de exportación reconoce once tipos de informe:

| Grupo | Tipos de informe |
| --- | --- |
| Ventas | `sales_overview`, `revenue_by_period`, `top_products`, `top_categories` |
| Clientes | `new_customers`, `customer_ltv`, `customer_segments` |
| Inventario | `low_stock`, `out_of_stock`, `stock_value`, `stock_movement` |

Los endpoints de ventas y de clientes reciben un `start_date`, un `end_date` y un `group_by`; el endpoint de
inventario recibe un `threshold` de stock.

## Formatos de exportación: lo que pasa de verdad {#export-formats--what-actually-happens}

`Service/ExportService.php` arma una tabla HTML con el informe elegido y luego:

- Si la clase `TCPDF` está disponible, genera a partir de ese HTML un PDF A4 horizontal.
- Si no lo está, devuelve el propio HTML, para que el cliente que lo solicitó lo imprima como PDF.

**TCPDF no es una dependencia de este plugin.** No está en `composer.json` ni en el directorio vendor, y el
manifiesto del módulo registra la carencia como `missing classes: TCPDF`. Así que, en una instalación estándar, una
exportación a PDF devuelve HTML imprimible, no un archivo PDF. Un sitio que instale TCPDF por su cuenta sí recibe el
PDF.

## Ajustes {#settings}

Se leen con `ModuleSettings` y el prefijo `aiowc_rep_`; los valores predeterminados están en `ReportingModule::DEFAULTS`.

| Ajuste | Valor predeterminado | Significado |
| --- | --- | --- |
| `snapshot_frequency` | `daily` | Con qué frecuencia se toma una instantánea |
| `email_reports` | `false` | Si se envían los correos de informes programados |
| `default_date_range` | `30` | Días que abarca un informe cuando no se indica un rango |
| `currency_display` | `symbol` | Si los montos muestran el símbolo o el código de la moneda |
| `cleanup_days` | `90` | Antigüedad a partir de la cual se depuran los datos de trabajo de los informes |
| `snapshot_retention` | `365` | Días que se conservan las instantáneas |

## Pantalla de administración {#admin-screen}

Pestaña de administración `reporting`. Muestra los informes de ventas,
de clientes y de inventario de un rango de fechas elegido, gestiona las programaciones de correo e incluye el
formulario de ajustes.

El módulo también aporta una tarjeta **Resumen de la tienda** al escritorio de WordPress, registrada mediante el
`DashboardCardRegistry` compartido del plugin. El registro es dueño del hook `wp_dashboard_setup` y del control de
capacidades; el módulo solo aporta la tarjeta.

## Esquema de la base de datos {#database-schema}

Lo crea `Schema/DatabaseSchema.php` en la versión de esquema `1.0.0`.

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_report_snapshots` | Instantáneas periódicas de las cifras de los informes |
| `{prefix}aiowc_report_schedules` | Correos de informes programados: tipo, frecuencia, destinatarios y formato |

## Endpoints REST {#rest-endpoints}

Espacio de nombres `aiowc/v1`. Todas las respuestas usan el sobre compartido.

### Informes {#reports-1}

Permiso: ver.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/reporting/sales` | Cifras de ventas entre `start_date` y `end_date`, agrupadas por `group_by` | — |
| GET | `/reporting/customers` | Cifras de clientes con los mismos parámetros | — |
| GET | `/reporting/inventory` | Cifras de inventario con un `threshold` de stock | — |

### Exportación y programaciones {#export-and-schedules}

Permiso: administrar.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/reporting/export` | Exportar un `report_type` en un `format`, con un rango de fechas opcional | `report_type` |
| GET | `/reporting/schedules` | Listar las programaciones de correo | — |
| POST | `/reporting/schedules` | Crear una programación; también acepta `frequency` y `format` | `report_type`, `recipients` |
| DELETE | `/reporting/schedules/{id}` | Borrar una programación | — |
| GET | `/reporting/settings` | Leer los ajustes | — |
| PUT / PATCH / POST | `/reporting/settings` | Actualizar los ajustes | — |

No hay ningún endpoint para actualizar una programación existente; para cambiarla hay que borrarla y volver a crearla.

## Integración con WooCommerce y WordPress {#woocommerce-and-wordpress-integration}

El módulo no registra ningún hook en la tienda, ningún shortcode ni ningún bloque. Lee los datos de pedidos y
productos de WooCommerce mediante los servicios de informes y aporta la tarjeta del escritorio descrita arriba.

## Tareas en segundo plano {#background-jobs}

Las tres se ejecutan con Action Scheduler en el grupo `aiowc`, en intervalos fijos definidos como constantes dentro
de las tareas y no como ajustes.

| Hook | Intervalo | Propósito |
| --- | --- | --- |
| `aiowc_report_snapshot` | 6 horas (21,600 s) | Escribe una fila de instantánea |
| `aiowc_report_email` | 1 hora (3,600 s) | Envía los informes programados que corresponden |
| `aiowc_report_cleanup` | 24 horas (86,400 s) | Depura las instantáneas y los datos de trabajo que superan su período de conservación |

El ajuste `snapshot_frequency` describe la frecuencia prevista; la recurrencia real de la tarea de instantáneas es el
intervalo fijo de 6 horas de arriba.

## Límites de la autorización {#entitlement-limits}

La autorización `reporting` controla el módulo completo. El código del módulo no implementa ningún tope en
ejecuciones de informes, programaciones o filas de instantáneas; la conservación depende de `cleanup_days` y
`snapshot_retention`.

## Documentación relacionada {#related-documentation}

- [Arquitectura de los módulos](/reference/architecture)
