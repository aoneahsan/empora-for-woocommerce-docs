---
id: faq
title: "Empora for WooCommerce: preguntas frecuentes"
sidebar_label: "Preguntas frecuentes"
description: Preguntas frecuentes sobre Empora for WooCommerce. Licencias, compatibilidad con WooCommerce y HPOS, versión gratuita frente a premium, manejo de datos y soporte.
keywords:
  - empora faq
  - woocommerce plugin faq
  - do i need a license
sidebar_position: 91
faq: true
last_update:
  date: 2026-12-12
---

import PlanTable from '@site/src/components/PlanTable';

# Preguntas frecuentes

## ¿Este plugin necesita WooCommerce? {#does-this-plugin-require-woocommerce}

Sí. WooCommerce 8.0 o posterior debe estar instalado y activo.

## ¿Necesito una licencia de pago para usar el plugin? {#do-i-need-a-paid-license-to-use-the-plugin}

No. Ocho módulos del núcleo son gratuitos y funcionan sin licencia y sin límite de tiempo. La licencia de pago solo se necesita para activar los módulos premium.

## ¿Qué planes de licencia hay? {#what-license-plans-are-available}

La [página de precios](https://empora.aoneahsan.com/pricing) muestra los planes, los precios, los módulos y los límites de sitios actuales.

<PlanTable />

## ¿Es compatible con HPOS (High-Performance Order Storage)? {#is-it-compatible-with-hpos-high-performance-order-storage}

Sí. Empora declara compatibilidad total con HPOS de WooCommerce. Puede confirmarlo en **WooCommerce → Estado**.

## ¿Qué datos se envían a servicios externos? {#what-data-is-sent-to-external-services}

De forma predeterminada, casi ninguno. El núcleo gratuito no hace llamadas externas. Las licencias premium solo se comunican con el servidor de licencias cuando un administrador activa una licencia en **Empora → Plan** y en las revalidaciones programadas. Las integraciones de cada módulo (Square, Klaviyo, SMS, etc.) están desactivadas hasta que usted las active. Los datos de sus clientes y pedidos se quedan en su sitio, salvo que active expresamente una integración que los envíe. La información completa está en [Privacidad y datos](/reference/privacy-and-data).

## ¿Puedo usar una licencia en varios sitios? {#can-i-use-one-license-on-multiple-sites}

Sí, hasta el límite de sitios de su plan. La activación vincula la licencia con la URL de un sitio; desactive un sitio para liberar un lugar para otro.

## ¿Activar muchos módulos hará más lenta mi tienda? {#will-enabling-lots-of-modules-slow-my-store-down}

Solo los módulos activos registran sus hooks y su comportamiento en la tienda; los módulos desactivados no agregan ningún costo de ejecución. Active lo que necesite y deje el resto apagado.

## ¿Qué pasa con mis datos si desactivo un módulo o el plugin? {#what-happens-to-my-data-if-i-disable-a-module-or-the-plugin}

Al desactivar un módulo se conservan sus datos, para que pueda volver a activarlo más tarde. Eliminar el plugin también conserva los datos de su tienda, salvo que haya activado **Eliminar todos los datos de Empora al desinstalar** en **Empora → Tarjetas del panel**. Exporte todo lo que quiera conservar antes de usar ese interruptor.

## ¿Cómo funcionan las actualizaciones? {#how-do-updates-work}

La versión gratuita se actualizará a través de WordPress.org cuando aparezca ahí; todavía no aparece. La versión premium usa un actualizador incluido que consulta el servidor de licencias y actualizaciones, y se actualiza dentro de WordPress una vez que su licencia está activa.

## ¿Dónde consigo soporte? {#where-do-i-get-support}

Todos los planes, incluido el gratuito, usan el mismo canal. Vea [Soporte y contacto](/support) para saber qué incluir, de modo que su reporte pueda responderse en un solo mensaje.

## ¿El núcleo gratuito es realmente gratis para siempre? {#is-the-free-core-really-free-forever}

Sí. El núcleo gratuito sigue funcionando por completo, sin licencia y sin límite de tiempo. Una licencia solo desbloquea los módulos premium.
