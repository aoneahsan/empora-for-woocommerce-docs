---
id: digital-downloads
title: "Descargas digitales mejoradas"
description: "Reemplace las URL de descarga de WooCommerce por enlaces con token que tienen su propio límite y vencimiento, registran cada intento y se pueden revocar desde la API de administración."
keywords:
  - woocommerce digital downloads
  - download limits
  - secure download links
  - download expiry
format: md
---
## Descripción general {#overview}

El módulo Descargas digitales mejoradas reemplaza las URL de descarga propias de WooCommerce por enlaces con token que administra él mismo. Cada línea descargable de un pedido pagado recibe un enlace con su propio límite de descargas y su vencimiento; cada intento se comprueba y se registra, y un enlace se puede restablecer o revocar desde la API de administración.

Está pensado para tiendas que venden archivos y quieren límites por enlace, vencimiento, un registro de auditoría de quién descargó qué y, si lo desean, restricción por IP.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `digital_downloads` |
| Nivel | Premium |
| Clave de autorización | `digital_downloads` |
| Pestaña de administración | `downloads`, en **Operaciones** |
| Opción de activación | `aiowc_module_enabled_digital_downloads` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

Al activar el módulo se crean las tres tablas de abajo, se cargan los valores predeterminados y se programan las dos tareas.

## Ajustes {#settings}

Se guardan juntos en la fila de opciones `aiowc_dd_settings`; las opciones antiguas por clave `aiowc_dd_<key>` se migran en la primera lectura.

| Nombre en la API | Clave guardada | Valor predeterminado | Significado |
| --- | --- | --- | --- |
| `defaultDownloadLimit` | `default_download_limit` | `3` | Descargas permitidas por enlace emitido. |
| `defaultExpiryDays` | `default_expiry_days` | `7` | Días que un enlace recién emitido sigue siendo válido. |
| `enableIpRestriction` | `enable_ip_restriction` | `false` | Aplicar las reglas de IP del enlace y el tope de IP distintas. |
| `maxIpsPerDownload` | `max_ips_per_download` | `2` | Cantidad de IP distintas desde las que se puede usar un enlace. `0` significa sin límite. |
| `enableDownloadLogging` | `enable_download_logging` | `true` | Escribir una fila de registro por cada intento, permitido o rechazado. |
| `cleanupDays` | `cleanup_days` | `90` | Antigüedad a partir de la cual se borran las filas del registro. |
| `linkTokenLength` | `link_token_length` | `32` | Longitud del token generado. |
| `forceDownload` | `force_download` | `true` | Enviar el archivo por la vía de descarga forzada de WooCommerce cuando el archivo es local; si no, redirigir a él. |
| `enableSecureLinks` | `enable_secure_links` | `true` | Hacer que Mi cuenta y los correos del pedido apunten a la URL con token. Desactivado, vuelve a usar las URL propias de WooCommerce; los enlaces ya emitidos siguen funcionando. |
| `redirectAfterDownload` | `redirect_after_download` | `false` | Mostrar una página intermedia que inicia la descarga y luego envía al cliente a `redirect_url`. |
| `redirectUrl` | `redirect_url` | `''` | Adónde envía la página intermedia al cliente. Se comprueba con `wp_validate_redirect()` al guardar y en cada uso. |
| `enablePdfWatermark` | `enable_pdf_watermark` | `false` | Estampar `watermark_text` en cada página de una descarga en PDF. **Solo en la versión premium**; vea abajo. |
| `watermarkText` | `watermark_text` | `Licensed to {customer_email} - order {order_number} - {date}` | El texto estampado; marcadores `{customer_email}`, `{order_number}`, `{date}`, cortado a 200 caracteres. |

La lectura de los ajustes también devuelve dos datos de solo lectura para la pantalla de administración: `watermarkAvailable` (si esta versión incluye las herramientas de PDF) y `watermarkFallbacks` (descargas entregadas sin marca de agua, opción `aiowc_dd_watermark_fallbacks`).

### Redirigir después de la descarga {#redirect-after-download}

Una respuesta no puede enviar un archivo y a la vez navegar, así que con `redirect_after_download` activado la URL con token primero muestra una página pequeña. Esa página inicia la descarga real en un marco oculto y, unos cuatro segundos después, pasa a `redirect_url`; los dos pasos también son enlaces normales, así que nada depende de los scripts. La URL de descarga real lleva un nonce vinculado al token del enlace, y mientras la función está activada la vía de entrega rechaza el token sin ese nonce, así que la página no se puede saltar. La página no cuenta como descarga; la descarga que inicia sí cuenta, una vez. Una dirección que no pasa `wp_validate_redirect()` (que no es este sitio ni un host de `allowed_redirect_hosts`) no se usa.

### Marca de agua en PDF (versión premium) {#pdf-watermarking-premium-edition}

La marca de agua usa FPDI + FPDF (`setasign/fpdi`), que solo vienen en la versión premium. La versión del núcleo gratuito no los incluye, y su pantalla de administración oculta el ajuste e indica que la marca de agua es parte de la versión premium. Cuando está activada, la descarga de un `.pdf` **local** se entrega como una **copia** con la marca, generada en memoria; el archivo original solo se lee, y los archivos remotos se entregan sin marca.

🔴 **Límite:** el analizador de código abierto de FPDI no puede leer un PDF cuya tabla de referencias cruzadas es un flujo comprimido (algo común desde PDF 1.5), ni un archivo cifrado o dañado. Ese archivo se entrega **sin marca de agua** (la descarga nunca falla), el fallo queda registrado y la pantalla de administración muestra cuántas descargas se entregaron así, con el consejo de guardar el archivo como PDF 1.4. Quitar ese límite requiere el complemento comercial PDF-Parser de setasign.

## Cómo funciona una descarga {#how-a-download-works}

1. Con `woocommerce_order_status_completed` o `woocommerce_payment_complete`, se emite una fila de enlace por cada línea descargable, que toma su límite de `default_download_limit` y su vencimiento de `default_expiry_days`.
2. Se filtra `woocommerce_customer_available_downloads` para que Mi cuenta y los correos del pedido apunten a la URL con token, `?aiowc_download=<token>`, en lugar de a la de WooCommerce.
3. En `template_redirect` (prioridad 5) se atiende la solicitud que lleva esa variable de consulta. El token debe coincidir con `[a-f0-9]{16,128}`; un token desconocido da un 404.
4. El enlace se evalúa en este orden: activo, no vencido, por debajo de su límite de descargas y, si la restricción por IP está activada, permitido por las reglas de IP del enlace y por debajo del tope de IP distintas.
5. Un rechazo se registra (si el registro está activado) y se responde con un 403 y un mensaje concreto: vencido, límite alcanzado o no permitido desde esta ubicación.
6. Una solicitud permitida escribe una fila de registro `started`, aumenta el contador de descargas, marca la fila como `completed`, dispara `aiowc_secure_download_served` y entrega el archivo mediante `WC_Download_Handler`.
7. Con `woocommerce_order_status_refunded` o `woocommerce_order_status_cancelled`, se revocan los enlaces del pedido.

La entrega usa `WC_Download_Handler::download_file_force()` para un archivo local cuando `force_download` está activado, y `download_file_redirect()` en los demás casos. Si WooCommerce no está activo, la solicitud se rechaza con un 500 en lugar de atenderse.

## Pantalla de administración {#admin-screen}

La pestaña **Descargas** enumera los permisos de descarga activos (cliente, producto, descargas restantes y vencimiento del acceso) con un control para actualizar. Lee `GET /downloads/permissions` y remite a la pantalla de edición del pedido para cambiar un permiso. Una tarjeta de ajustes, debajo, edita todos los ajustes de arriba, incluida la redirección y, en la versión premium, la marca de agua.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas están en `aiowc/v1` y requieren `manage_woocommerce`, además de un nonce REST en las solicitudes autenticadas por cookie. La vía que usa el cliente es la URL con token de arriba, no una ruta REST.

| Método | Ruta | Propósito | Argumentos obligatorios |
| --- | --- | --- | --- |
| GET | `/downloads/permissions` | Listar los enlaces emitidos; acepta `page`, `per_page`, `order_id`, `user_id`. | – |
| GET | `/downloads/links/{id}/logs` | Registro de intentos de un enlace; acepta `page`, `per_page`. | `id` |
| POST | `/downloads/links/{id}/reset` | Restablecer el contador de descargas usadas de un enlace. | `id` |
| POST | `/downloads/links/{id}/revoke` | Revocar un enlace. | `id` |
| GET | `/downloads/stats/{product_id}` | Estadísticas de descarga de un producto. | `product_id` |
| GET | `/downloads/settings` | Leer los ajustes de arriba. | – |
| PUT / PATCH / POST | `/downloads/settings` | Actualizar los ajustes de arriba. | – |

## Integración con WooCommerce {#woocommerce-integration}

| Hook | Prioridad | Qué hace el módulo |
| --- | --- | --- |
| `woocommerce_order_status_completed` | 10 | Emite un enlace con token por cada línea descargable. |
| `woocommerce_payment_complete` | 10 | Lo mismo, para las pasarelas que completan el pago sin cambiar el estado. |
| `woocommerce_order_status_refunded` | 10 | Revoca los enlaces del pedido. |
| `woocommerce_order_status_cancelled` | 10 | Revoca los enlaces del pedido. |
| `woocommerce_customer_available_downloads` | 20 | Reescribe las URL de descarga de Mi cuenta y de los correos para que apunten a la URL con token. |
| `template_redirect` | 5 | Atiende `?aiowc_download=<token>`. |

Tras una entrega correcta, el módulo dispara `aiowc_secure_download_served` con la fila del enlace y la IP que hizo la solicitud, y otro código puede engancharse a ese hook.

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_download_links` | Una fila por enlace emitido: pedido, producto, ID de descarga, token, límite, usos, vencimiento, indicador de activo. |
| `{prefix}aiowc_download_logs` | Cada intento: enlace, usuario, pedido, producto, IP, agente de usuario, estado, ruta del archivo y motivo del fallo. |
| `{prefix}aiowc_download_restrictions` | Reglas de IP por enlace, que solo se consultan mientras `enableIpRestriction` está activado. |

No hay ruta de administración para editar las filas de restricción; la comprobación de acceso lee la tabla, pero solo se escribe en ella fuera de la superficie REST de este módulo.

## Tareas en segundo plano {#background-jobs}

| Hook | Programación | Tarea |
| --- | --- | --- |
| `aiowc_digital_downloads_expire_links` | Cada hora | Marca los enlaces que pasaron su vencimiento. |
| `aiowc_digital_downloads_cleanup` | Cada día | Borra las filas del registro más antiguas que `cleanupDays` (mínimo 1 día). |

## Límites de la autorización {#entitlement-limits}

`digital_downloads` es un permiso de sí o no, sin cuota por parte de la licencia. Los límites que encuentra un cliente (descargas por enlace, días de validez, IP distintas) son todos ajustes de la tienda.

## Comprobación de estado {#health-check}

El módulo indica una advertencia cuando faltan sus tablas o cuando WooCommerce no está activo; en los demás casos, indica que funciona con normalidad.
