---
id: amazon-affiliates
title: "Afiliados de Amazon"
description: "Importe productos de Amazon como fichas de afiliado en WooCommerce, con su ID de seguimiento, el recuento de clics y el aviso legal. Necesita sus propias claves de la Product Advertising API."
keywords:
  - woocommerce amazon affiliate
  - amazon associates woocommerce
  - product advertising api
  - affiliate disclosure
format: md
---
## Descripción general {#overview}

Afiliados de Amazon importa productos de Amazon a WooCommerce como productos externos (de afiliado). Cada uno enlaza
a Amazon con su ID de seguimiento de Associates, cuenta los clics que envía, muestra su precio con la hora en que se
obtuvo y lleva el aviso que exige Amazon.

:::warning Requiere sus propias claves de la API de Amazon
El módulo se comunica con Amazon mediante la **Product Advertising API**, con **su** clave de acceso, su clave secreta
y su ID de seguimiento de Associates. Amazon solo da acceso a la API a las cuentas de Associates aprobadas que cumplen
sus requisitos de ventas. Empora no proporciona estas claves.

Hasta que se guarden los tres datos, el módulo muestra **No conectado**: la importación, la búsqueda y la actualización de
precios se rechazan con una respuesta `not_connected`, y nunca se envía ninguna solicitud a Amazon.
:::

Es un módulo premium. Actívelo desde **Empora → Módulos** cuando su licencia incluya `amazon-affiliates`; al
activarlo se crea su tabla de clics y se programan sus dos tareas.

Estos enlaces llevan a los clientes a Amazon. Para pagar a quienes traen clientes a su propia tienda, vea [cómo tener su propio programa de afiliados](/modules/reference/affiliates-advanced).

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `amazon-affiliates` |
| Nivel | Premium (plan mínimo: **Enterprise**) |
| Clave de autorización | `amazon-affiliates` |
| Opción de activación | `aiowc_module_enabled_amazon-affiliates` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

## Conexión {#connecting}

Guarde su clave de acceso, su clave secreta y su ID de seguimiento, y elija su tienda de Amazon (amazon.com de forma
predeterminada). Las dos claves se guardan cifradas y son de solo escritura: al leer los ajustes se sabe si cada clave
está configurada, nunca su valor. Guardar una clave en blanco deja la guardada sin cambios; desconectar borra las dos.

Si Amazon rechaza las claves, el módulo lo indica (`keys_rejected`) en lugar de informar una conexión.

## El aviso {#the-disclosure}

Amazon exige que les diga a los visitantes que usted gana dinero con las compras que cumplen los requisitos. El
módulo muestra el aviso junto al botón de compra de cada producto importado, y también puede mostrarlo en el pie de
página del sitio.

El texto predeterminado es: *“As an Amazon Associate we earn from qualifying purchases.”* Puede reescribirlo, con un
máximo de 300 caracteres, pero el texto nuevo debe seguir mencionando a Amazon, que usted gana dinero y las compras que
cumplen los requisitos o la comisión (la comprobación busca las palabras en inglés *Amazon*, *earn* y
*qualifying purchases* o *commission*). El texto que no las incluye se rechaza al guardarlo.

## Ajustes {#settings}

Se guardan en la fila de opciones agrupada `aiowc_amz_settings`.

| Clave | Valor predeterminado | Qué hace |
| --- | --- | --- |
| `access_key` | — | Su clave de acceso a la API. De solo escritura, se guarda cifrada. |
| `secret_key` | — | Su clave secreta de la API. De solo escritura, se guarda cifrada. |
| `partner_tag` | — | Su ID de seguimiento de Associates. |
| `marketplace` | `www.amazon.com` | La tienda de Amazon a la que pertenece su cuenta. |
| `button_text` | "Buy on Amazon" | El texto del botón de compra. |
| `show_disclosure_footer` | desactivado | Mostrar también el aviso en el pie de página del sitio. |
| `disclosure_text` | el texto estándar | El aviso, que se comprueba como se describe arriba. |
| `price_cache_hours` | `24` | Durante cuánto tiempo se muestra un precio obtenido (de 1 a 24 horas). |
| `click_retention_days` | `90` | Durante cuánto tiempo se conservan los registros de clics (de 1 a 3,650 días). |

## Qué conserva una importación {#what-an-import-keeps}

Importe por ASIN (uno por uno o hasta diez juntos, cada uno con su propio resultado) o busque en Amazon e importe
desde los resultados. Un producto importado conserva su título (que usted puede editar), el enlace a Amazon con su ID
de seguimiento, la dirección de la imagen principal, el precio y la hora en que se obtuvo ese precio. La imagen se
muestra desde Amazon; no se copia a su sitio.

## En la tienda {#on-the-storefront}

- **Botón de compra**: pasa primero por su sitio, que cuenta el clic, y luego lleva al visitante a la página del
  producto en Amazon. Solo se sigue una dirección segura de una tienda de Amazon.
- **Precio**: se muestra con “Precio consultado” y la hora en que se obtuvo. Cuando es más antiguo que el ajuste
  `price_cache_hours`, se reemplaza por “Vea el precio actual en Amazon”; un artículo que Amazon marca como no
  disponible muestra “No disponible en Amazon por el momento”.
- **Imagen**: se usa la imagen de Amazon cuando el producto no tiene una propia.

## Endpoints de la API REST {#rest-api-endpoints}

Todas requieren un administrador. Las rutas marcadas con **claves** responden `409 not_connected` hasta que el módulo
está conectado.

| Método | Ruta | Claves | Propósito |
| --- | --- | --- | --- |
| GET | `/amazon-affiliates/status` | | Si está conectado o no, qué claves están configuradas y la tienda de Amazon. |
| DELETE | `/amazon-affiliates/credentials` | | Borrar las dos claves guardadas. |
| POST | `/amazon-affiliates/credentials/verify` |  | Comprobar con Amazon las claves guardadas. |
| POST | `/amazon-affiliates/import` | claves | Importar un ASIN (`asin`) o hasta diez (`asins`). |
| DELETE | `/amazon-affiliates/products/{id}` |  | Quitar el enlace de Amazon de un producto importado. |
| GET | `/amazon-affiliates/search` | claves | Buscar en Amazon por palabras clave, departamento y página. |
| GET | `/amazon-affiliates/products` | | Sus productos importados. |
| POST | `/amazon-affiliates/products/{id}/refresh` | claves | Actualizar ahora el precio de un producto. |
| GET | `/amazon-affiliates/report` | | Clics por producto en un período. |
| GET | `/amazon-affiliates/settings` | | Leer los ajustes. |
| PUT / PATCH / POST | `/amazon-affiliates/settings` | | Actualizar los ajustes. |

## Esquema de la base de datos {#database-schema}

| Tabla | Contenido |
| --- | --- |
| `{prefix}aiowc_amazon_clicks` | Una fila por cada clic hacia Amazon: producto, ASIN y hora. |

## Tareas en segundo plano {#background-jobs}

| Tarea | Qué hace |
| --- | --- |
| `PriceRefreshJob` | Cada hora, actualiza hasta diez productos cuyo precio es más antiguo que el período de caché. No hace nada mientras no esté conectado. |
| `ClickCleanupJob` | Borra los registros de clics más antiguos que `click_retention_days`. |

Las dos se cancelan al desactivar el módulo; los productos importados y los registros de clics se conservan.

## Límites de la autorización {#entitlement-limits}

La autorización es un permiso de todo o nada. Sin `amazon-affiliates` el módulo sigue bloqueado y no se carga nada de lo
anterior.
