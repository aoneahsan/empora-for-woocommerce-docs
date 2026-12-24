---
id: troubleshooting
title: "Solución de problemas de Empora for WooCommerce"
sidebar_label: "Solución de problemas"
description: "Soluciones a los problemas habituales de Empora: falta el menú, un módulo premium aparece atenuado, una licencia no se activa, algo no se muestra en la tienda, y la caché."
keywords:
  - empora troubleshooting
  - woocommerce plugin not working
  - license not activating
sidebar_position: 90
---

import compatibility from '@site/src/data/compatibility.json';

# Solución de problemas

## El menú de Empora no aparece {#the-empora-menu-doesnt-appear}

- Confirme que **WooCommerce está instalado y activo**. Sin él, Empora se queda en espera.
- Confirme que PHP es **{compatibility.phpMinimum} o posterior** y que WordPress es **{compatibility.wordpressMinimum} o posterior** (vea [Requisitos](/reference/requirements)).
- Busque en el registro de errores de su servidor un error fatal causado por un plugin en conflicto.

## Un módulo premium aparece en gris o no aparece {#a-premium-module-is-greyed-out--missing}

- No forma parte de su plan. Abra **Empora → Plan** y lea la lista de módulos autorizados: solo se desbloquean los módulos de la lista.
- Si acaba de subir de plan, espere a la siguiente validación de la licencia o vuelva a cargar **Empora → Plan** para actualizar la lista de módulos autorizados.

## La licencia no se activa {#license-wont-activate}

| Mensaje | Causa | Solución |
|---|---|---|
| Clave de licencia no válida | Un error al escribirla o la cuenta equivocada | Vuelva a copiarla desde [su panel](https://empora.aoneahsan.com/dashboard/license). |
| Se alcanzó el límite de la licencia | Todos los lugares para sitios están en uso | Desactive un sitio que no use o suba de plan. |
| La solicitud falló o se agotó el tiempo de espera | El servidor no puede comunicarse con la API de licencias | Permita las conexiones HTTPS salientes a `empora-api.aoneahsan.com`. |

Vea [Activar su licencia](/getting-started/activating-your-license).

## Un `todo` sigue apareciendo en el Panel {#a-todo-keeps-showing-on-the-dashboard}

El verificador de configuración del Panel señala la configuración obligatoria que falta. Abra el elemento señalado: enlaza a la pantalla donde se completa (un paso de la configuración inicial, una constante de seguridad, una clave de integración). Cuando se cumple, el elemento cambia a `ok`.

## Una función no se muestra en la tienda {#storefront-feature-doesnt-render}

- Confirme que el módulo está **activado** (cuadrícula de Módulos) y **configurado** (su pestaña en Ajustes).
- Su tema puede reemplazar las plantillas de WooCommerce: revise las plantillas de WooCommerce que sobrescribe el tema.
- Una **caché de página completa** puede servir un marcado desactualizado. Excluya de la caché los endpoints AJAX (por ejemplo, la solicitud de los filtros de producto).

## Los cambios no surten efecto {#changes-dont-take-effect}

- Vacíe cualquier caché de objetos o de páginas después de cambiar los ajustes.
- Fuerce la recarga de la administración (la administración en React puede guardar una vista en caché) y vuelva a cargar **Ajustes**.

## Una integración (Square, Klaviyo, SMS, …) no sincroniza {#integration-square-klaviyo-sms--not-syncing}

- Vuelva a revisar las credenciales en la pestaña de Ajustes de ese módulo.
- Confirme que se permiten las conexiones HTTPS salientes al endpoint de ese proveedor (vea [Privacidad y datos](/reference/privacy-and-data) para los endpoints).
- Revise la vista de diagnóstico o de registros del módulo, si la tiene.

## ¿Sigue con el problema? {#still-stuck}

- Soporte para todos los planes, incluido el gratuito: [Soporte y contacto](/support).
- Soporte premium y contacto: [empora.aoneahsan.com/support](https://empora.aoneahsan.com/support).
