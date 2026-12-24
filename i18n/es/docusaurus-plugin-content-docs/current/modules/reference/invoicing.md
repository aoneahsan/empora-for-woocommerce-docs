---
id: invoicing
title: "Facturas en PDF y listas de empaque"
description: "Numere y guarde una factura o una lista de empaque para cada pedido de WooCommerce a partir de una plantilla, y enlácela para el cliente en los correos del pedido y en Mi cuenta."
keywords:
  - woocommerce pdf invoice
  - packing slip
  - invoice numbering
  - order documents
format: md
---
## Descripción general {#overview}

El módulo de facturación numera y guarda los documentos de un pedido (una factura, una nota de crédito, una lista de empaque o una nota de entrega) a partir de una plantilla, y le da al cliente un enlace a la factura desde los correos del pedido y desde Mi cuenta. El personal de la tienda genera, lista, ve y borra los documentos desde la pantalla de administración.

Está pensado para tiendas que necesitan un documento numerado por pedido con sus propios datos de empresa, su número fiscal y su diseño.

## Qué produce el módulo {#what-the-module-produces}

El documento se abre como **PDF**, creado en su propio servidor con Dompdf, que viene con la edición premium. Los clientes lo abren desde Mi cuenta y desde los correos del pedido; el personal, desde la pestaña Facturas y la pantalla del pedido. Muestra su logotipo, su dirección y su número fiscal, los artículos, el envío, los impuestos y el total, y la fecha de emisión.

Un documento con texto en árabe, urdu, hebreo, hindi u otra escritura de la India, tailandés, chino, japonés o coreano se abre como página web, porque las fuentes del PDF no pueden componer bien esas escrituras. El navegador la imprime o la guarda como PDF con las letras correctas.

Se guarda una copia HTML de cada documento en `wp-content/uploads/aiowc-invoices/`. La carpeta está cerrada con un archivo `.htaccess` y los nombres de los archivos no se pueden adivinar, así que las copias también siguen siendo privadas en los servidores que ignoran `.htaccess`.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `invoicing` |
| Nivel | Premium |
| Clave de autorización | `invoicing` |
| Pestaña de administración | `invoicing`, en **Operaciones** |
| Opción de activación | `aiowc_module_enabled_invoicing` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las dos tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_inv_settings`; las opciones antiguas por clave, `aiowc_inv_<key>`, se migran en la primera lectura.

| Nombre en la API | Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- | --- |
| `companyName` | `company_name` | el título del sitio | Nombre de la empresa que se imprime en el documento. |
| `companyAddress` | `company_address` | vacío | Bloque con la dirección de la empresa. |
| `companyLogoUrl` | `company_logo_url` | vacío | Logotipo que se muestra en el documento. |
| `taxNumber` | `tax_number` | vacío | Número de identificación fiscal o de IVA. |
| `invoicePrefix` | `invoice_prefix` | `INV-` | Prefijo de los números generados. |
| `nextInvoiceNumber` | `next_invoice_number` | `1` | El siguiente número de la secuencia. |
| `templateId` | `template_id` | `0` | Una plantilla propia de la tabla de plantillas; `0` significa el documento incluido. |
| `autoAttachEmail` | `auto_attach_email` | `true` | Si se agrega un enlace a la factura en los correos del pedido para el cliente. |
| `paperSize` | `paper_size` | `a4` | Tamaño de papel del PDF: A4 o carta de EE. UU. |

## Pantallas de administración {#admin-screens}

La pestaña **Facturas** tiene dos subpestañas:

| Subpestaña | Qué ofrece |
| --- | --- |
| **Facturas** | La lista de facturas con sus filtros, la generación para un pedido, la vista y el borrado. |
| **Ajustes** | Un formulario con los datos de la empresa, la numeración y los ajustes de correo de arriba. |

La pantalla del pedido de WooCommerce también tiene un recuadro de facturación. Lista los documentos del pedido, los abre y genera cualquiera de los cuatro tipos.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1`. “Administrar” significa `manage_woocommerce` más un nonce REST en las solicitudes autenticadas por cookie.

| Método | Ruta | Propósito | Argumentos obligatorios | Permiso |
| --- | --- | --- | --- | --- |
| POST | `/invoicing/generate` | Generar un documento para un pedido; `type` elige entre factura, nota de crédito, lista de empaque y nota de entrega. | `order_id` | Administrar |
| GET | `/invoicing/invoices` | Listar los documentos; acepta `page`, `per_page`, `type`, `status`, `order_id`, `search`. | – | Administrar |
| GET | `/invoicing/invoices/{id}` | Leer el registro de un documento. | `id` | Administrar |
| DELETE | `/invoicing/invoices/{id}` | Borrar el registro y su archivo guardado. | `id` | Administrar |
| GET | `/invoicing/invoices/{id}/download` | Devolver el documento: `html`, y `pdf` en base64, o `null` cuando se abre como página web. | `id` | Vea abajo |
| GET | `/invoicing/overview` | Totales para el resumen de la administración. | – | Administrar |
| GET | `/invoicing/settings` | Leer los ajustes de arriba. | – | Administrar |
| PUT / PATCH / POST | `/invoicing/settings` | Actualizar los ajustes de arriba. | – | Administrar |

La ruta de descarga tiene su propia comprobación: un usuario con `manage_woocommerce` tiene acceso; si no, quien llama debe haber iniciado sesión, la factura debe existir y su pedido debe ser de quien llama. Una llamada sin sesión se rechaza con un 401, una factura que no existe con un 404 y una factura del pedido de otra persona con un 403.

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Qué hace el módulo |
| --- | --- |
| `woocommerce_email_after_order_table` | Agrega un enlace a la factura en los correos del pedido para el cliente, tanto en HTML como en texto sin formato. |
| `woocommerce_my_account_my_orders_actions` | Agrega un botón de acción de factura a la lista de pedidos de Mi cuenta. |
| `woocommerce_order_details_after_order_table` | Muestra una sección de descarga de la factura en la página de detalle del pedido, solo al propio cliente del pedido. |
| `template_redirect` | Atiende `?aiowc_invoice=<id>&key=<order key>`. |

El enlace del correo solo se agrega cuando `autoAttachEmail` está activado, solo en el correo dirigido al cliente (nunca en la copia para el administrador) y solo en los correos al cliente de pedido completado, pedido en proceso, factura y pedido en espera. Enlaza al primer documento no cancelado de tipo `invoice` de ese pedido.

La ruta de vista pública recibe el id de la factura y la clave del pedido de WooCommerce. La clave del pedido se trata como la credencial y se compara con `hash_equals`; tienen acceso los usuarios con `manage_woocommerce` y el propio cliente del pedido. Si falta la factura o el pedido, la respuesta es un 404.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_invoices` | Una fila por documento: pedido, número, tipo, estado, ruta del archivo guardado, total, total de impuestos, moneda, fecha de emisión. |
| `{prefix}aiowc_invoice_templates` | Plantillas de documentos. |

## Tareas en segundo plano {#background-jobs}

Las dos son acciones recurrentes de Action Scheduler en el grupo `aiowc-invoicing`.

| Hook | Intervalo | Tarea |
| --- | --- | --- |
| `aiowc_invoice_cleanup` | Semanal | Borra los documentos de más de 365 días. El período de conservación está fijado en la tarea, no es un ajuste. |
| `aiowc_invoice_number_reset` | Diaria | Una vez por año calendario, antepone el año nuevo al prefijo de las facturas y vuelve a poner en 1 el número siguiente. |

La factura se genera sola cuando un pedido pasa a procesando o completado, salvo que ya tenga una. Depende del ajuste `autoAttachEmail`: si está desactivado, las facturas solo se hacen cuando alguien las pide.

## Límites de la autorización {#entitlement-limits}

`invoicing` es un permiso de sí o no, sin tope del lado de la licencia en la cantidad de documentos. La conservación la limitan los 365 días fijos de la tarea de limpieza.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas, cuando WooCommerce está inactivo o cuando no se puede escribir en la carpeta donde se guardan las facturas; en los demás casos, indica que funciona con normalidad.
