---
title: Contenido de los paquetes, pagar con saldo en el bloque de pago y pedidos pagados de más
title_meta: "Contenido de los paquetes y pago con saldo"
description: El editor de paquetes ahora arma el contenido de un paquete y dónde se muestra, los clientes pueden pagar con saldo de tienda y monedero en el bloque de pago, y un pedido editado para cobrar menos puede devolver la diferencia.
slug: bundle-contents-and-checkout-balance-2026-10-26
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [modules, release]
date: 2026-10-26
---

Desde la última actualización de esta página cambiaron tres cosas en el plugin, y las páginas de referencia ya las describen.

<!-- truncate -->

## Contenido de los paquetes en el editor de paquetes {#bundle-contents-in-the-bundles-editor}

El cuadro de diálogo del paquete arma el paquete completo: hasta 50 artículos, cada uno con su producto, su variación
cuando el producto es variable, las cantidades predeterminada, mínima y máxima, un descuento opcional por artículo y un
interruptor para marcarlo como **opcional**. También elige las páginas de producto que muestran la oferta. Al guardar
se revisa todo a la vez y se señala cada problema. Vea [Paquetes de productos](/modules/reference/bundles#bundle-contents).

## Pagar con saldo en el bloque de pago {#paying-from-a-balance-on-the-checkout-block}

El saldo de tienda y el dinero del monedero ahora pueden pagar una parte o la totalidad de un pedido en el bloque de
pago, además de en el pago clásico. Primero se usa el saldo de tienda y después el monedero, y cuando el saldo cubre el
pedido no se necesita ningún método de pago. Vea [Monedero → Gastar en el pago](/modules/reference/wallet#spending-at-checkout).

## Pedidos pagados de más {#overpaid-orders}

Cuando un pedido pagado en parte con saldo se edita para cobrar menos, la pantalla del pedido muestra el monto pagado
de más y lo devuelve al saldo del cliente en un solo paso. Vea
[Monedero → Pedidos pagados de más](/modules/reference/wallet#overpaid-orders).
