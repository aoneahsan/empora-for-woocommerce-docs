---
id: requirements
title: Requisitos y compatibilidad
description: "Las versiones que necesita Empora: WordPress 6.6, WooCommerce 8.0 y PHP 8.1 o posteriores, además de la compatibilidad con HPOS, multisitio, navegadores y notas sobre el hosting."
keywords:
  - empora requirements
  - woocommerce hpos compatible
  - php 8.1 woocommerce
sidebar_position: 1
---

import compatibility from '@site/src/data/compatibility.json';

# Requisitos y compatibilidad

## Versiones mínimas {#minimum-versions}

| Componente | Mínimo | Notas |
|---|---|---|
| WordPress | {compatibility.wordpressMinimum} | Revise la cabecera del plugin para ver la versión mínima. |
| WooCommerce | {compatibility.woocommerceMinimum} | Debe estar instalado y activo. Probado hasta {compatibility.woocommerceTestedUpTo}. |
| PHP | {compatibility.phpMinimum} | Se recomienda 8.2 u 8.3. |

Por debajo de cualquiera de estos mínimos, el plugin no activa sus módulos. WordPress comprueba por sí mismo los
requisitos de WordPress y de PHP antes de permitir que el plugin se active; Empora comprueba WooCommerce al cargarse, y
si WooCommerce falta o es demasiado antiguo, Empora se queda en espera y muestra un aviso en la administración en lugar
de romper el sitio.

## HPOS (High-Performance Order Storage) {#hpos-high-performance-order-storage}

Empora declara **compatibilidad total con HPOS**. Puede usar el almacenamiento de pedidos de alto rendimiento de WooCommerce junto con Empora; cuando se trata de datos de pedidos, el plugin usa las API CRUD y de datos de WooCommerce en lugar de acceder directamente a los metadatos de las entradas. Puede confirmarlo en **WooCommerce → Estado**: Empora aparece como compatible con HPOS.

## Notas sobre el alojamiento {#hosting-notes}

- Deben permitirse las **conexiones HTTPS salientes** para que el plugin pueda comunicarse con el servidor de licencias y actualizaciones al activar y al validar.
- Un alojamiento estándar para WooCommerce (PHP {compatibility.phpMinimum} o posterior, MySQL o MariaDB) es suficiente. El núcleo no necesita extensiones de PHP especiales; algunos módulos que generan imágenes o códigos de barras funcionan mejor donde están instaladas las extensiones de imagen habituales.
- Para catálogos grandes, dé a PHP memoria suficiente para las operaciones masivas (Edición masiva de productos, Importación y exportación de productos).

## Multisitio {#multisite}

Empora funciona en un sitio único estándar. En WordPress Multisitio, actívelo en cada sitio como haría con cualquier plugin de WooCommerce; el conteo de sitios de la licencia se basa en la URL del sitio.

## Navegadores compatibles (administración) {#browser-support-admin}

El panel de administración es una aplicación React moderna y está pensado para los navegadores actuales que se actualizan solos (la versión más reciente de Chrome, Firefox, Safari y Edge).

## Relacionado {#related}

- [Instalación](/getting-started/installation)
- [Arquitectura](/reference/architecture)
