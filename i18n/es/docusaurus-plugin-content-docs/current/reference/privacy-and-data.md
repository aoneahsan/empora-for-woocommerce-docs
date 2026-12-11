---
id: privacy-and-data
title: Privacidad y manejo de datos
description: Exactamente qué datos envía Empora for WooCommerce, a qué endpoints y en qué condiciones, y qué nunca sale de su sitio.
keywords:
  - empora privacy
  - woocommerce gdpr
  - plugin data handling
  - third party endpoints
sidebar_position: 5
---

# Privacidad y manejo de datos

Esta página reproduce la declaración de la Política de privacidad del propio plugin (la versión oficial viene dentro del `readme.txt` del plugin y está en [empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy)). El principio: **los datos de su tienda se quedan en su sitio**, salvo que active expresamente una integración que los envíe a otro lugar.

## Lo que nunca sale de su sitio {#what-never-leaves-your-site}

Los datos personales de los clientes, los detalles de los pedidos, su catálogo de productos y los ajustes de la tienda están en su propia instalación de WordPress y **nunca** se transmiten a los servidores del autor. Los únicos datos de clientes o pedidos que salen de su sitio son los que usted envía expresamente a través de una integración de terceros que activa (por ejemplo, al sincronizar un pedido con Klaviyo).

## 1. Activación y validación de la licencia (solo premium) {#1-license-activation--validation-premium-only}

- **Endpoint:** `https://empora-api.aoneahsan.com`
- **Cuándo:** solo cuando un administrador activa una licencia en **Empora → Plan** y en las revalidaciones programadas.
- **Datos enviados:** clave de licencia, URL del sitio, nombre del sitio, versión de WordPress, versión de WooCommerce, versión de PHP y versión del plugin.
- **Por qué:** para verificar la licencia y determinar qué módulos premium puede activar este sitio.
- **Cómo evitarlo:** no escriba una clave de licencia. Sin clave, el plugin no hace ninguna llamada aquí y el núcleo gratuito funciona por completo.

## 2. Carga de archivos y medios (solo funciones premium) {#2-file--media-uploads-premium-features-only}

- **Endpoint:** `https://fileshub.zaions.com`
- **Qué es:** FilesHub, un **producto hermano operado por Zaions**, la misma organización que
  publica Empora, no un proveedor externo. Guarda los medios que genera un módulo premium o que
  sube un administrador, y envía los correos transaccionales del plugin.
- **Cuándo:** solo cuando un administrador usa una función que sube medios: facturas en PDF, imágenes de tarjetas de
  regalo o adjuntos de importación y exportación. El núcleo gratuito no sube nada, y nada se sube en
  segundo plano.
- **Datos enviados:** el archivo que usted elige subir, más un token de autenticación que identifica el sitio. Por esta
  vía no se envían registros de clientes ni datos de pedidos.
- **Cómo evitarlo:** no active los módulos premium que suben archivos. Vienen desactivados de forma predeterminada.

### Las páginas de marca blanca y de verificación del sitio web {#the-websites-white-label-and-verify-pages}

Esto es el sitio web, no el plugin. Las [páginas de marca blanca](https://empora.aoneahsan.com/white-label) y la
[página de verificación](https://empora.aoneahsan.com/verify-license) obtienen precios, cotizaciones y verificaciones
de licencias de nuestro servicio de licencias desde su navegador, así que su dirección IP y esas solicitudes llegan a
ese servicio; iniciar un pago abre nuestra página de pago con los datos de la transferencia, y usted paga por transferencia bancaria de Wise. La [Política de privacidad](https://empora.aoneahsan.com/privacy)
del sitio web (sección 2.6) indica qué datos conserva el pedido de quien compra una licencia de marca blanca.

## 3. Integraciones de terceros por módulo (desactivadas de forma predeterminada) {#3-per-module-third-party-integrations-off-by-default}

Estas integraciones están desactivadas hasta que usted activa el módulo y configura las credenciales. Lo que se envía depende del módulo:

| Integración | Endpoint | Datos |
| --- | --- | --- |
| Square | `connect.squareup.com` | Sincronización de productos e inventario. |
| Klaviyo | `a.klaviyo.com` | Eventos de clientes y pedidos. |
| Google Listings & Ads | Google | Sincronización del feed de productos. |
| Tasas de cambio de Multimoneda | exchangerate-api.com / openexchangerates.org | Solo la lista de códigos de moneda, sin datos de la tienda. |
| Inicio de sesión social | Proveedores de OAuth | El intercambio estándar de OAuth cuando un cliente lo elige. |
| SMS | Twilio (etc.) | El texto del mensaje y el teléfono del destinatario, solo cuando SMS está activado. |

## 4. Telemetría y analítica {#4-telemetry--analytics}

Esta versión **no** incluye analítica de uso integrada. Si más adelante se agrega telemetría, estará desactivada salvo que usted decida activarla, y se informará aquí y en el plugin.

## 5. Aplicaciones que conecta a su cuenta de Empora (desactivadas hasta que agregue una) {#5-apps-you-connect-to-your-empora-account-off-until-you-add-one}

Esto es su cuenta de Empora, no el plugin. Una [clave de acceso](../developers/access-keys.md), un
[asistente conectado](../developers/assistants.md) como Claude o ChatGPT, o una
[dirección de webhook](../developers/webhooks.md) recibe solo las partes de su cuenta que usted marque: sus licencias,
los sitios donde están activadas, su plan y sus conexiones de tiendas con los totales que muestra su Resumen. Las
claves de licencia, las claves de WooCommerce detrás de una conexión de tienda, los datos de tarjetas y cualquier dato
sobre sus compradores nunca se envían, marque lo que marque. Cada conexión envía los datos a quien la opera: el
fabricante del asistente o su propio servidor. Ninguna existe hasta que usted la agrega, y al quitarla se detiene de
inmediato.

## Notas sobre el RGPD y el cumplimiento {#gdpr--compliance-notes}

- Como los datos de la tienda y de los clientes se quedan en su sitio, usted sigue siendo responsable del tratamiento de esos datos.
- Cuando activa una integración, ese proveedor actúa como encargado del tratamiento (o como responsable por cuenta propia) de los datos que usted le envía: revise las condiciones de cada proveedor.
- Documente las integraciones activas en la política de privacidad de su propia tienda, para que lo que informa a sus clientes coincida con la realidad.

## Fuentes oficiales {#canonical-sources}

- Política de privacidad del plugin: incluida en `readme.txt` y en [empora.aoneahsan.com/privacy](https://empora.aoneahsan.com/privacy).
- Política de privacidad del autor: [zaions.com/privacy](https://zaions.com/privacy).

## Relacionado {#related}

- [API de licencias](/reference/license-api)
- [Preguntas frecuentes](/faq)
