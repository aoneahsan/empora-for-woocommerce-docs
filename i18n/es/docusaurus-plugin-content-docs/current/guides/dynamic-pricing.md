---
id: dynamic-pricing
title: Guía de precios dinámicos
description: Configure descuentos por cantidad y reglas de descuento porcentual con el módulo gratuito Precios dinámicos de Empora, y vea lo que agregan las reglas de precios avanzadas premium.
keywords:
  - woocommerce dynamic pricing
  - woocommerce quantity discounts
  - bulk pricing woocommerce
sidebar_position: 3
---

# Guía de precios dinámicos

Precios dinámicos le permite cambiar el precio que paga un cliente según reglas, en lugar de un único precio fijo. Empora incluye un nivel **básico gratuito** y un nivel **avanzado premium**.

## Nivel básico gratuito {#free-basic-tier}

El módulo Precios dinámicos del núcleo gratuito cubre los dos casos más comunes:

- **Descuentos por cantidad**: el precio por unidad baja a medida que sube la cantidad en el carrito (por ejemplo, de 1 a 4 al precio completo, de 5 a 9 con 10% de descuento y de 10 en adelante con 20% de descuento).
- **Descuento porcentual**: un descuento de porcentaje fijo en los productos que coinciden.

Para configurarlo:

1. Active **Precios dinámicos** en **Empora → Módulos**.
2. Abra **Ajustes → Precios dinámicos**.
3. Agregue una regla: elija los productos o la categoría a los que se aplica, elija tramos de cantidad o un porcentaje fijo, y guarde.

## Nivel avanzado premium {#premium-advanced-tier}

Los módulos premium **Reglas de precios dinámicos** y **Reglas de cantidad mínima y máxima** lo amplían con:

- Reglas **escalonadas** con varios umbrales y grupos de productos.
- Precios **por rol** (por ejemplo, para clientes mayoristas con el módulo [**Ventas al por mayor**](/modules/reference/wholesale)).
- Períodos de precios **programados** (ofertas que empiezan y terminan solas).
- **Reglas de cantidad**: cantidades mínimas, máximas y en múltiplos por producto.

Estos módulos requieren una licencia activa. Actívelos de la misma forma cuando su licencia los desbloquee.

## Cómo se combinan las reglas {#how-rules-combine}

Cuando pueden aplicarse varias reglas, el módulo las resuelve siempre de la misma manera (la más específica o la más favorable para el cliente, según su configuración). Pruebe un carrito representativo después de crear las reglas para confirmar que el precio final es el que buscaba.

## Ejemplo práctico {#worked-example}

> Un negocio que tuesta café vende bolsas de 250 g a \$12. Quiere: 6 bolsas o más → 10% de descuento, 12 bolsas o más → 18% de descuento, y los clientes con el rol mayorista siempre con 25% de descuento.
>
> - El nivel gratuito cubre los tramos de 6 o más y de 12 o más.
> - La regla del 25% para el rol mayorista necesita los módulos premium de precios por rol y Ventas al por mayor.

## Consejos {#tips}

- Mantenga los tramos simples y fáciles de leer en la página del producto: los compradores deben entender la oferta de un vistazo.
- Evite reglas superpuestas que se contradigan; compruébelo con un carrito de prueba.
- Combínelo con **Cupones inteligentes avanzados** para promociones con código además de los precios automáticos.

## Relacionado {#related}

- [Módulos del núcleo gratuito](/modules/free-core)
- [Módulos premium](/modules/premium)
