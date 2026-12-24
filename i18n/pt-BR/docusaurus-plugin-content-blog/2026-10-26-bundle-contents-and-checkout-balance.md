---
title: Conteúdo dos kits, pagamento com saldo no bloco Finalizar compra e pedidos pagos a mais
title_meta: "Conteúdo dos kits e pagamento com saldo"
description: O editor de Kits agora monta o conteúdo de um kit e define onde ele aparece, os clientes podem pagar com crédito na loja e carteira no bloco Finalizar compra, e um pedido editado para cobrar menos pode devolver a diferença.
slug: bundle-contents-and-checkout-balance-2026-10-26
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [modules, release]
date: 2026-10-26
---

Três coisas mudaram no plugin desde a última atualização aqui, e as páginas de referência agora descrevem cada uma delas.

<!-- truncate -->

## Conteúdo do kit no editor de Kits {#bundle-contents-in-the-bundles-editor}

A janela do kit monta o kit inteiro: até 50 itens, cada um com o seu produto, a variação quando o produto é variável, as
quantidades padrão, mínima e máxima, um desconto opcional no item e a chave **opcional**. Você também escolhe as páginas de
produto que mostram a oferta. Ao salvar, tudo é conferido de uma vez, e cada problema é apontado. Veja
[Kits de produtos](/modules/reference/bundles#bundle-contents).

## Pagamento com saldo no bloco Finalizar compra {#paying-from-a-balance-on-the-checkout-block}

O crédito na loja e o dinheiro da carteira agora podem pagar parte de um pedido, ou o pedido inteiro, no bloco Finalizar
compra, além da finalização de compra clássica. O crédito na loja é usado primeiro, depois a carteira, e quando o saldo
cobre o pedido nenhuma forma de pagamento é necessária. Veja
[Carteira → Gastar o saldo ao finalizar a compra](/modules/reference/wallet#spending-at-checkout).

## Pedidos pagos a mais {#overpaid-orders}

Quando um pedido pago em parte com saldo é editado para cobrar menos, a tela do pedido mostra o valor pago a mais e o
devolve ao saldo do cliente em um só passo. Veja
[Carteira → Pedidos pagos a mais](/modules/reference/wallet#overpaid-orders).
