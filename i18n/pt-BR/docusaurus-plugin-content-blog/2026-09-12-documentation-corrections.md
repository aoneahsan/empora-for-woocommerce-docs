---
title: Correções na documentação — os 78 módulos e os novos limites dos planos
title_meta: "Documentação corrigida e limites dos planos"
description: Três módulos estavam documentados como indisponíveis na 1.0 depois de já terem sido liberados. Isso foi corrigido em todo o site, junto com os limites de registros dos planos gratuito, Starter e Professional.
slug: documentation-corrections-2026-09-12
authors:
  - name: The Empora team
    url: https://empora.aoneahsan.com
categories: [documentation]
date: 2026-09-12
---

Este site dizia que três módulos não podiam ser ativados na versão 1.0. Isso deixou de ser verdade quando eles foram
registrados, e as páginas não foram atualizadas junto. Corrigido hoje, junto com os limites dos planos.

<!-- truncate -->

## Os 78 módulos se registram {#all-78-modules-register}

`inventory` (Gestão de estoque avançada), `livechat` (Chat ao vivo e atendimento) e `store_credit`
(Crédito na loja) eram descritos em todo este site como parte do catálogo, mas impossíveis de ligar. Eles
foram registrados em 2 de setembro, e a documentação continuou dizendo o contrário.

Cada um dos 78 módulos do manifesto do plugin se registra e pode ser ativado. A única coisa que decide se você pode ligar
um módulo é se o seu plano o inclui.

As páginas de referência dos três módulos foram reescritas a partir do código que eles de fato executam, em vez de
descritas como trabalho ainda não lançado:

- [Gestão de estoque avançada](/modules/reference/inventory) — estoque por local, transferências com o próprio ciclo de
  vida, um registro de auditoria e o alerta diário de estoque baixo.
- [Chat ao vivo e atendimento](/modules/reference/livechat) — o widget na loja, a lista de atendentes, a atribuição e a
  transferência de sessões, e a consulta periódica de mensagens.
- [Crédito na loja](/modules/reference/store-credit) — o registro do crédito emitido, e como ele fica ao lado
  da Carteira.

## Carteira e Crédito na loja são dois registros, não duas versões de um mesmo recurso {#wallet-and-store-credit-are-two-ledgers-not-two-versions-of-one-feature}

A documentação que tratava o Crédito na loja como uma duplicata descartada da Carteira estava errada sobre a finalidade
dos dois módulos. A **Carteira** guarda o dinheiro que o cliente colocou; o **Crédito na loja** guarda o valor que a loja
emitiu: uma cortesia, uma compensação, o valor de uma devolução. Eles mantêm registros separados porque não são o mesmo
dinheiro. Ao finalizar a compra, o cliente vê um único saldo combinado, e o crédito emitido é gasto primeiro, porque é um
passivo da própria loja e pode expirar.

## Free, Starter e Professional não limitam mais os registros {#free-starter-and-professional-no-longer-cap-records}

Os limites de quantos produtos, pedidos e clientes os módulos do Empora processam foram removidos dos planos Free, Starter
e Professional. Agora os cinco planos são ilimitados nessas três contagens.

Os preços, o número de sites e o número de módulos não mudaram: Free $ 0 (1 site, 7 módulos), Starter $ 19 (27 módulos),
Professional $ 49 (48 módulos), Business $ 99 (3 sites, 68 módulos), Enterprise $ 299 (sites ilimitados, todos os 78).
Os limites de importação e exportação também não mudaram: eles continuam sendo a diferença prática entre os planos. Veja
[Planos e preços](/pricing).

## Também corrigido {#also-corrected}

- A [visão geral dos módulos](/modules/overview) listava nomes de módulos que não existem mais ao lado dos que os
  substituíram, e afirmava que o plugin trazia “90+ diretórios de módulos”. Agora ela lista os 78 módulos reais por
  área, com a chave que cada um usa.
- A página do [programa de indicação](/modules/reference/referral-program) dizia que nenhum dos dois tipos de recompensa
  tinha um listener, então nenhum pagamento era entregue. Agora os dois tipos têm um listener, e uma indicação
  só é marcada como paga depois que a entrega é confirmada. Uma recompensa em crédito na loja é creditada na carteira do
  cliente, então ela precisa do módulo Carteira ativado.
- O `llms.txt`, que é o que os assistentes de IA leem, trazia a mesma afirmação falsa sobre os módulos e os limites
  antigos dos planos.
