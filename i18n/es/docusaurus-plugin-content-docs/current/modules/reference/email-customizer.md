---
id: email-customizer
title: "Personalizador de plantillas de correo"
description: "Dé su marca a los correos que WooCommerce ya envía: logotipo, colores, tipo de letra, tamaño del texto, bloques de contenido y CSS personalizado, con una vista previa sobre un pedido de ejemplo y un correo de prueba a su propia dirección."
keywords:
  - woocommerce email customizer
  - woocommerce email template
  - branded order emails
  - woocommerce email logo
format: md
---
## Descripción general {#overview}

El módulo Personalizador de plantillas de correo cambia el aspecto de los correos transaccionales propios de
WooCommerce: el logotipo, los colores, el tipo de letra, el tamaño del texto, la alineación del encabezado, qué bloques
de contenido aparecen y en qué orden, y un CSS personalizado opcional. Funciona mediante los hooks y las opciones de
correo de WooCommerce, así que se aplica a las plantillas de WooCommerce y a las plantillas que reemplace un tema.

El módulo no envía ningún correo propio, salvo el correo de prueba que un administrador envía a su propia dirección.
No crea ninguna tabla en la base de datos.

Es un módulo premium. Actívelo en **Empora → Módulos** cuando su licencia incluya `email-customizer`.

## Disponibilidad {#availability}

| Elemento | Valor |
| --- | --- |
| Clave del módulo | `email-customizer` |
| Nivel | Premium, a partir del plan **Professional** |
| Clave de autorización | `email-customizer` |
| Opción de activación | `aiowc_module_enabled_email-customizer` (desactivada hasta que se activa) |
| Espacio de nombres REST | `aiowc/v1` |

## Ajustes {#settings}

Se guardan juntos en la fila de opciones `aiowc_emc_settings`.

| Ajuste | Valores |
| --- | --- |
| Tema predefinido | `classic` (predeterminado), `clean` o `bold`. Elegir uno fija sus colores, su tipo de letra y la alineación del encabezado; todos los campos siguen siendo editables. |
| Colores | Fondo del encabezado, texto del encabezado, fondo de la página, texto del cuerpo, acento (botones y enlaces), texto del botón. Valores en hexadecimal. |
| Tipo de letra | `system`, `helvetica` (predeterminado), `georgia`, `verdana` o `mono`. |
| Tamaño del texto | 12–20 px (predeterminado: 15). |
| Alineación del encabezado | `left` (predeterminado), `center` o `right`. |
| Bloques | Mensaje de introducción, resumen del pedido, direcciones, botón y pie de página: cada uno se puede desactivar y reordenar. Las imágenes de los productos en el resumen del pedido se pueden desactivar. |
| Texto del botón | Hasta 40 caracteres (predeterminado: “View your order”). |
| Texto del pie de página | Hasta 200 caracteres. |
| Mensajes de introducción | Uno por correo: procesando, completado, factura, reembolsado, cuenta nueva y restablecimiento de contraseña. Hasta 2,000 caracteres; limitados al HTML que WordPress permite en las entradas. |
| CSS personalizado | Hasta 10,000 bytes, que se limpian antes de guardarse (vea abajo). |

### Logotipo {#logo}

Suba un PNG o JPG de hasta 1 MB y de al menos 400 px de ancho. El archivo se comprueba por su contenido, no por su
nombre. Los SVG se rechazan porque muchas aplicaciones de correo no los muestran. El logotipo se agrega a su biblioteca
de medios y se muestra con un ancho máximo de 200 px. Quitar el logotipo lo saca de los correos y deja el archivo en la
biblioteca.

### CSS personalizado {#custom-css}

El CSS personalizado termina dentro de correos que abren sus clientes, así que se limpia quitando todo lo que no es
seguro: los caracteres `<`, los comentarios, `@import`, `expression(`, `behavior:`, `-moz-binding`, `javascript:` y
`vbscript:`. Un `url(...)` solo se conserva si apunta a una dirección `https://`. Lo que muestra la pantalla de ajustes
después de guardar es exactamente lo que se aplica.

## Qué cambia en cada correo {#what-changes-in-each-email}

- **El logotipo, los colores y el texto del pie de página** se aplican a todos los correos de WooCommerce.
- **El tipo de letra, el tamaño del texto, la alineación, el color de acento y el CSS personalizado** se aplican a los
  correos HTML.
- **Los bloques** (su orden y si están activados) se aplican a los correos HTML para clientes. Los correos que se
  envían a la tienda, y todos los correos de texto sin formato, conservan el diseño estándar de WooCommerce para que no
  falte ningún dato del pedido.
- Los correos que no tienen pedido (cuenta nueva, restablecimiento de contraseña) muestran la introducción después del
  encabezado y el botón encima del pie de página.

## Vista previa y correo de prueba {#preview-and-test-email}

La vista previa genera el correo elegido exactamente como lo enviaría WooCommerce, para un pedido de ejemplo creado en
memoria que nunca se guarda. Se pueden previsualizar ocho correos, en HTML o en texto sin formato: procesando,
completado, factura, reembolsado, en espera, cuenta nueva, restablecimiento de contraseña y el correo de nuevo pedido
que recibe la tienda.

El correo de prueba solo se envía a la dirección del administrador que inició sesión, nunca a una dirección incluida en
la solicitud, y tiene un límite de 5 cada 10 minutos. Se envía con `wp_mail()` de WordPress; si el sitio no puede
enviar correo, la respuesta lo indica y sugiere un plugin de SMTP.

## Endpoints de la API REST {#rest-api-endpoints}

Todas las rutas requieren permisos de administrador.

| Método | Ruta | Propósito |
| --- | --- | --- |
| POST | `/email-customizer/preview` | Generar un correo (`email_type`, `format`) para un pedido de ejemplo. |
| POST | `/email-customizer/send-test` | Enviar ese correo a su propia dirección. |
| POST | `/email-customizer/logo` | Subir el logotipo (`file` multipart). |
| DELETE | `/email-customizer/logo` | Quitar el logotipo de los correos. |
| GET | `/email-customizer/settings` | Leer los ajustes. |
| PUT / PATCH / POST | `/email-customizer/settings` | Actualizar los ajustes. El logotipo solo se fija mediante su ruta de subida. |

## Límites de la autorización {#entitlement-limits}

La autorización es un único permiso de sí o no. Sin `email-customizer`, el módulo sigue bloqueado y los correos de
WooCommerce se ven como antes.
