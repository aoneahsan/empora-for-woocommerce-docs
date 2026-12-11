---
id: product-filters
title: Guía de Filtros de producto
description: Configure los filtros de producto por AJAX de Empora en las páginas de tienda y de categoría de WooCommerce. Tipos de filtro, taxonomías personalizadas y ubicación en la tienda.
keywords:
  - woocommerce ajax filters
  - woocommerce product filters
  - filter by attribute woocommerce
sidebar_position: 1
---

# Guía de Filtros de producto

Filtros de producto es un módulo del **núcleo gratuito** que agrega filtrado por AJAX a las páginas de su tienda y de sus categorías: los clientes acotan los productos y los resultados se actualizan sin recargar la página completa.

## Activarlo {#enable-it}

1. **Empora → Módulos** → encienda **Filtros de producto**.
2. **Empora → Ajustes → Filtros de producto**.

## Elegir los tipos de filtro {#choose-filter-types}

Tipos de filtro habituales que puede activar:

- **Precio**: control deslizante o campos de rango.
- **Atributos**: cualquier atributo de producto de WooCommerce (color, talla, material, …).
- **Categorías** y **Etiquetas**.
- **Calificación**: filtre por la puntuación de las reseñas.
- **Taxonomías personalizadas**: registre las suyas y filtre por ellas.

Active solo los filtros que importan para su catálogo; demasiados filtros les quitan tiempo a los compradores.

## Ubicación {#placement}

Los filtros aparecen en las páginas de archivo de la tienda y de las categorías. Según su tema, puede colocar el panel de filtros en un área de widgets de la barra lateral o encima de la cuadrícula de productos. El módulo se engancha a las plantillas de archivo estándar de WooCommerce, así que la mayoría de los temas bien hechos funcionan sin cambios.

## Notas de rendimiento {#performance-notes}

- El filtrado se hace por **AJAX**, así que solo se vuelve a dibujar la cuadrícula de productos.
- En catálogos muy grandes, prefiera menos filtros y más útiles, y apóyese en los atributos que de verdad están asignados a los productos.
- Combínelo con el módulo premium **Búsqueda inteligente de productos** si quiere una búsqueda de productos tolerante a errores de escritura junto con los filtros estructurados.

## Errores comunes {#common-pitfalls}

| Síntoma | Solución |
|---|---|
| Un filtro no muestra opciones | El atributo o la taxonomía no tiene términos asignados a los productos. Asigne los términos primero. |
| Los filtros no aparecen | El tema sobrescribe las plantillas de archivo de WooCommerce. Revise las plantillas de WooCommerce que sobrescribe su tema. |
| Los resultados parecen desactualizados | Una caché de página está sirviendo una cuadrícula antigua. Excluya de la caché de página completa el endpoint AJAX del archivo. |

## Relacionado {#related}

- [Módulos del núcleo gratuito](/modules/free-core)
- [Configurar los módulos](/modules/configuring-modules)
