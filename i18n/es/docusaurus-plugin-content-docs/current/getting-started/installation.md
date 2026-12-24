---
id: installation
title: "Instalar el plugin Empora en WordPress"
sidebar_label: "Instalación"
description: Instale Empora for WooCommerce subiendo el ZIP del plugin a WordPress. Requisitos, activación, lo que crea el plugin, actualizaciones y desinstalación.
keywords:
  - install empora
  - woocommerce plugin install
  - upload wordpress plugin zip
  - empora requirements
  - activate woocommerce plugin
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# Instalación

Empora se instala como cualquier otro plugin de WordPress: sube un ZIP, lo activa y aparece un nuevo menú **Empora**
en su administración. En un sitio que ya tiene WooCommerce, todo toma unos dos minutos.

## Antes de empezar {#before-you-start}

| Requisito | Mínimo |
|---|---|
| WordPress | {compatibility.wordpressMinimum} o posterior |
| WooCommerce | {compatibility.woocommerceMinimum} o posterior, instalado y activo |
| PHP | {compatibility.phpMinimum} o posterior |

WooCommerce debe estar instalado y activo **antes** de activar Empora. Si falta, Empora no activa sus módulos: se
queda en espera y muestra un aviso en la administración, así que la falta de una dependencia nunca puede dejar su
tienda a medio funcionar. El detalle completo, con notas sobre HPOS y multisitio, está en
[Requisitos y compatibilidad](/reference/requirements).

:::info Todavía no está en WordPress.org
Empora todavía no aparece en el directorio de plugins de WordPress.org, así que **Plugins → Añadir nuevo → Buscar** no
lo encontrará. Para instalarlo hay que subir el ZIP, como se explica abajo. Cuando la ficha del directorio esté
publicada, esta página lo dirá y el [registro de cambios](/changelog) lo anunciará.
:::

## Instalar el plugin {#install-the-plugin}

1. Descargue el ZIP del plugin. La versión gratuita está disponible en
   [empora.aoneahsan.com](https://empora.aoneahsan.com); la versión premium es la que recibe después de
   contratar un plan (vea [Planes y precios](/pricing)).
2. En la administración de WordPress, vaya a **Plugins → Añadir nuevo → Subir plugin**.
3. Elija el archivo `empora-for-woocommerce-*.zip` y haga clic en **Instalar ahora**.
4. Haga clic en **Activar**.
5. Abra **Empora** en el menú de administración. Los módulos del núcleo gratuito se pueden usar de inmediato.

Para activar los módulos premium, el siguiente paso es [activar su licencia](/getting-started/activating-your-license).

:::tip Versión gratuita o versión premium
Las dos versiones se instalan igual; la diferencia está en los módulos que contienen. La versión gratuita trae los
ocho módulos del núcleo gratuito. La versión premium trae además los módulos premium y el actualizador integrado en el
plugin, pero cuáles de esos módulos le deja activar lo decide su licencia, no el ZIP.
:::

## Qué hace la activación {#what-activation-does}

Cuando Empora se activa:

- Registra el menú principal **Empora** en la administración, con **Inicio**, **Módulos**, **Ajustes**, **Informes** y **Plan**.
- Declara **compatibilidad con HPOS** en WooCommerce, así que es seguro en tiendas que usan el almacenamiento de
  pedidos de alto rendimiento (High-Performance Order Storage).
- Crea las tablas de base de datos que necesitan sus módulos activos, como las de la lista de deseos y el comparador.
- Deja **todos los módulos premium apagados.** Nada cambia en su tienda hasta que sea usted quien active un módulo.
  Activar el plugin no es lo mismo que activar una función, y es a propósito: usted decide qué se ejecuta.

## Si algo sale mal {#if-something-goes-wrong}

Los dos problemas que conviene conocer de antemano:

- **El plugin no se activa.** Casi siempre es una versión mínima: compare PHP y WordPress con la tabla de arriba.
  WordPress rechaza la activación e indica el motivo.
- **Empora se activa, pero el menú muestra un aviso sobre WooCommerce.** WooCommerce falta, está inactivo o es
  anterior a 8.0. Instálelo o actualícelo, y el aviso desaparece la próxima vez que cargue una página de la
  administración.

Todo lo demás está en [Solución de problemas](/troubleshooting).

## Actualizaciones {#updating}

- **Versión premium**: el actualizador incluido consulta el servidor de licencias y ofrece las actualizaciones dentro
  de WordPress, igual que cualquier otra actualización de plugin en **Escritorio → Actualizaciones**. Necesita una
  licencia activa para verlas.
- **Versión gratuita**: mientras no exista la ficha en WordPress.org, actualizar significa subir el ZIP más reciente
  sobre la copia instalada. Sus ajustes y sus datos se conservan; WordPress solo reemplaza los archivos del plugin.

Las versiones nuevas se anuncian en el [registro de cambios](/changelog), que publica un
[canal RSS](https://empora-docs.aoneahsan.com/changelog/rss.xml).

## Desinstalar {#uninstalling}

Desactivar el plugin apaga sus módulos y no toca sus datos, así que desactivarlo para probar un conflicto es seguro y
reversible.

Si **elimina** el plugin, de forma predeterminada se conservan sus ajustes y los datos de los módulos. Si antes de
eliminarlo activa **Eliminar todos los datos de Empora al desinstalar** en **Empora → Tarjetas del panel**, la rutina
de desinstalación borra esos datos. Exporte todo lo que quiera conservar antes de usar ese interruptor.

## A continuación {#next}

- [Inicio rápido](/getting-started/quick-start): su primer módulo, configurado en cinco minutos.
- [Activar su licencia](/getting-started/activating-your-license): desbloquee los módulos premium.
- [Referencia de módulos](/modules/reference): los 82 módulos y el plan que necesita cada uno.
