---
id: architecture
title: "Cómo está hecho Empora: plugin, app y servidor"
sidebar_label: "Arquitectura"
description: "Cómo encajan las partes de Empora: el plugin de WordPress con su registro de módulos y su administración en React, la aplicación web del panel y el servidor Laravel de licencias y facturas."
keywords:
  - empora architecture
  - woocommerce plugin architecture
  - module registry
  - laravel license backend
sidebar_position: 2
---

# Arquitectura

Empora es un pequeño ecosistema. Esta página explica cómo encajan sus partes, para que quienes desarrollan y quienes llevan una tienda con conocimientos técnicos sepan qué se ejecuta y dónde.

## Las tres partes {#the-three-surfaces}

```mermaid
flowchart LR
  subgraph Store["Su sitio de WooCommerce"]
    Plugin["Plugin de Empora\n(núcleo gratuito + módulos premium)\nAdministración en React"]
  end
  subgraph Cloud["Alojado por Empora"]
    Web["Sitio web y panel\nempora.aoneahsan.com"]
    API["API del backend\nLaravel + Nova\nlicencias + facturación"]
  end
  Plugin -- "activar / validar la licencia (HTTPS)" --> API
  Plugin -- "buscar actualizaciones premium (HTTPS)" --> API
  Web -- "inicio de sesión, pago, gestión de licencias" --> API
  User["Responsable de la tienda"] --> Plugin
  User --> Web
```

Usted solo instala el **plugin**. La **aplicación web** y la **API** son servicios alojados.

## 1. El plugin de WordPress {#1-the-wordpress-plugin}

El plugin (`empora-for-woocommerce`) se organiza en torno a un **registro de módulos**:

- Cada función vive en su propio directorio de módulo dentro de `includes/Modules/` (82 módulos).
- Un módulo implementa una interfaz común (`ModuleInterface` / `AbstractModule`) y se registra en el `ModuleRegistry`.
- Activar un módulo (desde la cuadrícula de Módulos) registra sus hooks, sus rutas REST y su comportamiento en la tienda; desactivarlo los quita del registro de forma limpia, sin borrar datos.
- Los ajustes de todos los módulos se guardan en una sola opción (`aiowc_module_settings`).
- Una **capa REST** (espacio de nombres `aiowc/v1`) expone los endpoints de cada módulo que llama la administración en React.
- Un **Panel** con un verificador de configuración muestra lo que falta por configurar (`ok` / `todo`).
- Un cliente de **Licencia** activa y valida contra el backend, y restringe los módulos premium según lo que autoriza la licencia.
- Un **Actualizador** premium consulta el backend en busca de actualizaciones de la versión premium.

La interfaz de administración es una aplicación **React** (construida con Vite) integrada en la administración de WordPress, que se comunica con los endpoints REST del plugin.

## 2. La aplicación web de marketing y panel {#2-the-marketing--dashboard-web-app}

Una aplicación **React 19 + Vite + TanStack Router** (`empora.aoneahsan.com`) que sirve:

- Las páginas de marketing (inicio, funciones, precios, registro de cambios).
- La documentación y las páginas legales.
- Un **panel** con inicio de sesión para administrar su licencia y sus tiendas conectadas.
- Una página de herramientas que enlaza a las utilidades gratuitas de ZTools.

Un contenedor de **Capacitor** empaqueta esta misma versión web en una aplicación de Android (el proyecto de Android está en el repositorio; la aplicación es una capa delgada sobre la experiencia web).

Dentro funcionan dos paquetes nuestros: [Strata Storage](/ecosystem/strata-storage) guarda lo que la aplicación conserva en el navegador y en el teléfono, y [Capacitor Auth Manager](/ecosystem/capacitor-auth-manager) pone el botón de inicio de sesión con Google tras una sola llamada, en la web y en la aplicación para Android.

## 3. La API del backend {#3-the-backend-api}

Una aplicación **Laravel 12 + Nova 5** que ofrece:

- **Autenticación** (solo inicio de sesión con Google, mantenido como sesión o token de Sanctum).
- Emisión, activación, validación y desactivación de **licencias**.
- El estado de **suscripciones y derechos**: en qué plan está una licencia y, por lo tanto, qué módulos desbloquea.
- Comprobaciones de **actualizaciones** para la versión premium del plugin.
- Endpoints de **estado del servicio** para el monitoreo.

Vea las referencias de la [API REST](/reference/rest-api) y de la [API de licencias](/reference/license-api) para los endpoints concretos.

## Paquetes compartidos {#shared-packages}

El monorepo también contiene paquetes compartidos de TypeScript (primitivas de interfaz, utilidades de autenticación, observabilidad, carga de archivos y tipos compartidos) que reutilizan tanto la aplicación web como la administración del plugin, para que las dos partes se comporten igual sin duplicar código.

## Por qué un registro de módulos {#why-a-module-registry}

El patrón de registro es lo que permite que Empora sea “todo en uno” sin ser un monolito: las tiendas activan solo lo que necesitan, cada módulo se puede probar por separado y la división entre gratuito y premium se aplica en un solo lugar (lo que autoriza la licencia) en lugar de estar repartida por todo el código.

## Relacionado {#related}

- [API REST](/reference/rest-api)
- [API de licencias](/reference/license-api)
