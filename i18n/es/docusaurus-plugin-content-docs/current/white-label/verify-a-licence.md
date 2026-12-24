---
id: verify-a-licence
title: "Verificar una licencia de Empora"
description: "Compruebe una licencia de marca blanca de Empora en la página de verificación, con la clave de su certificado o con el dominio donde funciona, y lea qué significa cada respuesta."
slug: /white-label/verify-a-licence
sidebar_position: 5
last_update:
  date: 2026-11-14
keywords:
  - empora white label
  - white-label woocommerce plugin
  - verify licence key
---

# Verificar una licencia

Cualquiera puede verificar una implementación de marca blanca en la [página de verificación](https://empora.aoneahsan.com/verify-license).
La verificación la realiza nuestro servicio de licencias.

## Por clave {#by-key}

Escriba la clave que aparece en el certificado. La respuesta es una de estas:

| Respuesta | Qué significa |
| --- | --- |
| Licencia activa | Pagada, configurada y vigente |
| Pagada y en configuración | El pago está confirmado; la implementación todavía no está en funcionamiento |
| Revocada | La licencia se usó fuera de sus condiciones y ya no está vigente |
| Ninguna licencia tiene esa clave | La clave tiene el formato correcto, pero no la conocemos |
| Ese no es el formato de una clave de Empora | El texto no es una clave |

## Por dominio {#by-domain}

Escriba la dirección en la que funciona una implementación. Nuestro servicio de licencias lee
`https://<domain>/.well-known/empora-white-label-license.json` y verifica la clave que indica ese archivo. Informa si el
dominio tiene una licencia, si el archivo indica una licencia para otro dominio, si no sirve ningún archivo o si no se
pudo comunicar con él.

## Qué muestra una verificación {#what-a-check-shows}

Quién es el titular de la licencia, sus dominios y sus partes, cuándo se emitió y hasta cuándo recibe actualizaciones.
Nunca un correo, un número de teléfono, un precio ni una clave privada.
