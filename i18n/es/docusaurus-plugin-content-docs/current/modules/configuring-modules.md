---
id: configuring-modules
title: Configurar los módulos
description: Cómo funcionan la cuadrícula Módulos y la página única de Ajustes de Empora for WooCommerce. Activar, desactivar y configurar cada módulo en pestañas que comparten un solo almacén de ajustes.
keywords:
  - configure woocommerce modules
  - empora settings
  - enable disable woocommerce features
sidebar_position: 4
---

# Configurar los módulos

Empora guarda la configuración en dos lugares: la cuadrícula **Módulos** (para encender y apagar funciones) y la página **Ajustes** (para configurar las que encendió).

## La cuadrícula Módulos {#the-modules-grid}

**Empora → Módulos** muestra todos los módulos disponibles agrupados por categoría, con un interruptor por módulo para activarlo o desactivarlo con un clic.

- Los **módulos del núcleo gratuito** siempre se pueden encender y apagar.
- Los **módulos premium** aparecen cuando su licencia los desbloquea; si un módulo aparece en gris, su plan no lo incluye (vea [Activar su licencia](/getting-started/activating-your-license)).

Al activar un módulo se registran de inmediato sus hooks, sus rutas REST y todo su comportamiento en la tienda. Al desactivarlo se anula ese registro sin borrar sus datos.

## La página única de Ajustes {#the-unified-settings-page}

**Empora → Ajustes** reúne en pestañas los ajustes de todos los módulos activados. El plugin mantiene juntos los ajustes de los módulos para que sea más fácil encontrarlos y llevarlos de una tienda a otra.

Para configurar un módulo:

1. Actívelo en la cuadrícula **Módulos**.
2. Abra **Ajustes** y seleccione su pestaña.
3. Ajuste las opciones y haga clic en **Guardar**.

## Tarjetas del panel y configuración pendiente {#dashboard-cards-and-pending-configuration}

Las comprobaciones de configuración aparecen en **Empora → Tarjetas del panel** y en el Escritorio de WordPress. Cada elemento tiene el estado `ok` o `todo`:

- Un elemento `todo` significa que todavía falta completar un paso de configuración obligatorio (la puesta en marcha inicial, una constante de seguridad, una clave de API, etc.).
- La tarjeta lleva directamente al lugar donde se corrige.

Resuelva los elementos `todo` antes de usar en su tienda los módulos afectados.

## Orden de los pasos en una tienda nueva {#order-of-operations-for-a-new-store}

1. Instale y active el plugin (primero WooCommerce).
2. Active su licencia (si tiene una).
3. Active los módulos que necesita en la cuadrícula **Módulos**. Empiece con pocos.
4. Configure cada uno en **Ajustes**.
5. Resuelva los elementos `todo` que haya en **Tarjetas del panel**.
6. Compruebe el comportamiento en la tienda.

## Los datos y la desinstalación {#data-and-uninstalling}

Desactivar un módulo conserva sus datos; puede volver a activarlo más adelante y seguir donde lo dejó. Eliminar el plugin también conserva esos datos, salvo que **Eliminar todos los datos de Empora al desinstalar** esté activado en **Empora → Tarjetas del panel**. Exporte todo lo que quiera conservar antes de usar ese interruptor.

## A continuación {#next}

- [Guías](/guides/product-filters)
- [Solución de problemas](/troubleshooting)
