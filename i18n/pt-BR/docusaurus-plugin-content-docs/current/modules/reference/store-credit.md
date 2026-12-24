---
id: store-credit
title: "Crédito na loja: saldo concedido pela loja"
sidebar_label: "Crédito na loja"
description: "Um saldo que a loja dá, por cortesia ou por uma devolução, com um extrato próprio, gasto no checkout antes do dinheiro que o cliente tenha depositado."
keywords:
  - woocommerce store credit
  - customer balance
  - credit ledger
  - goodwill credit
format: md
---
## Visão geral {#overview}

O módulo Crédito na loja guarda, para cada cliente, um saldo que a **loja** emitiu: uma cortesia, uma
compensação, uma promoção ou o valor de uma devolução. Ao lado dele fica um extrato de transações em que só se
acrescentam linhas. O crédito entra e sai por um único serviço, que grava a transação e o saldo resultante juntos,
então cada movimentação traz o saldo que deixou.

O dinheiro que o próprio cliente deposita fica na [Carteira](/modules/reference/wallet), com extrato separado; no checkout, este saldo é gasto primeiro.

É um módulo premium. Ative-o em **Empora → Módulos** quando a sua licença incluir `store_credit`; ao ser ativado,
ele cria as duas tabelas, grava as configurações padrão e agenda a tarefa de vencimento.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `store_credit` |
| Nível | Premium |
| Chave de liberação | `store_credit` |
| Aba de administração | `store-credit`, em **Preços e promoções** |
| Opção de ativação | `aiowc_module_enabled_store_credit` (desligada até ser ativada) |
| Namespace REST | `aiowc/v1` |

## Crédito na loja e Carteira são dois extratos {#store-credit-and-wallet-are-two-ledgers}

Os dois módulos vêm no plugin, e uma loja pode usar um deles ou os dois.

- A **Carteira** guarda o dinheiro que o **cliente** colocou: uma recarga feita por ele mesmo.
- O **Crédito na loja** guarda o valor que a **loja** emitiu. O cliente nunca pagou por ele.

Cada um tem as próprias tabelas e o próprio extrato, porque não são o mesmo dinheiro e um contador precisa saber
distinguir um do outro. O que eles compartilham é o momento do gasto: a finalização da compra mostra ao cliente
**um saldo combinado**, e o pedido precisa de uma única decisão sobre de onde veio o dinheiro.

:::note O crédito emitido é gasto primeiro
Quando um cliente paga com o saldo, o Crédito na loja é usado antes da Carteira. O crédito emitido é uma obrigação
da própria loja e muitas vezes tem vencimento; o dinheiro da carteira é do cliente e não vence. Gastar o dinheiro do
próprio cliente enquanto o crédito emitido vai chegando ao vencimento seria fazer as coisas ao contrário.
:::

O uso parcial é um resultado normal, e não uma falha: um cliente com 5,00 de crédito em um pedido de 30,00 paga os
25,00 restantes pela forma de pagamento de sempre. Nenhum dos dois extratos pode ficar negativo: cada débito é
limitado ao saldo do próprio extrato.

Como qualquer um dos dois módulos pode estar desligado, toda leitura de saldo passa por duas verificações: o módulo
precisa estar presente **e** ativado. Um extrato ausente conta como zero, em vez de dar erro. A outra metade está em
[Carteira](/modules/reference/wallet).

## O que o módulo faz {#what-the-module-does}

`StoreCreditService` implementa: ler uma carteira, ler um saldo, acrescentar crédito, descontar crédito, aplicar
crédito a um pedido, devolver o crédito de um pedido, um ajuste de administrador registrado com o id de quem o fez, o
processamento dos vencimentos, o histórico de transações e um cálculo na finalização da compra que define quanto do
total de um pedido o crédito do cliente pode cobrir.

## O extrato único do crédito na loja {#the-one-store-credit-ledger}

É este módulo que cuida do crédito na loja em todo o plugin. [Cupons inteligentes avançados](/modules/reference/smart-coupons-advanced)
e [Vales-presente e crédito na loja](/modules/reference/gift-cards) guardavam os próprios saldos de crédito na loja;
agora eles leem e gravam neste extrato por meio de `StoreCreditLedger`:

| Operação | O que faz |
| --- | --- |
| `credit(user, amount, key, …)` | Acrescenta valor. Uma nova tentativa com a mesma chave não grava nada. |
| `debit(user, amount, key, …)` | Gasta valor. Mesma regra. |
| `balance(user)` | O que o cliente tem agora. |

A **chave de idempotência** vem do evento que causou a gravação (por exemplo,
`smart_coupons:redeem:order:123`). Ela é conferida antes da gravação e garantida por um índice único, então um hook
disparado duas vezes, uma tarefa repetida ou uma migração rodada duas vezes registra o dinheiro uma vez só.

O extrato fica **pronto** quando este módulo é ligado na versão atual e as tabelas dele já têm a coluna da chave. A
partir daí, os outros dois módulos passam a usá-lo mesmo que o Crédito na loja seja desligado depois, então um saldo
que já veio para cá nunca é gasto duas vezes. Os saldos antigos deles passam para cá uma única vez: o de um cliente
quando o saldo dele é lido pela primeira vez, e o resto em lotes limitados durante o carregamento das páginas de
administração. As linhas antigas são zeradas com um débito registrado, nunca apagadas; um vale-presente em uma moeda
diferente da moeda da loja não é transferido e continua sendo um vale que pode ser gasto.

:::note Se o Crédito na loja nunca foi ligado
Cupons inteligentes avançados e Vales-presente continuam com os próprios registros. Os saldos continuam podendo ser
gastos, mas não são somados, e cada módulo mostra um aviso para o administrador na tela do Empora e no Painel
informando isso. Ligar o Crédito na loja transfere esses saldos para este extrato.
:::

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_storecredit_settings` quando o módulo é ativado: uma opção que liga o uso na
finalização da compra, um valor mínimo para aplicar, o percentual máximo de um pedido que o crédito pode cobrir,
opções de exibição na conta e no cabeçalho, um prazo de vencimento em dias, o pagamento parcial, um e-mail de saldo e
se um saldo negativo é permitido.

## Endpoints da API REST {#rest-api-endpoints}

Registradas por `StoreCreditRest::register_routes()` em `rest_api_init`. As rotas do cliente leem o saldo do próprio cliente logado; as demais exigem um administrador.

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET | `/store-credit/wallet` | O saldo do cliente logado. |
| GET | `/store-credit/transactions` | O extrato do cliente logado. |
| GET | `/store-credit/checkout-info` | Quanto crédito pode ser aplicado a um determinado total de pedido. |
| POST | `/store-credit/apply` | Aplica crédito a um pedido. |
| GET | `/store-credit/overview` | Os totais para a visão geral do administrador. |
| GET | `/store-credit/users` | Os clientes com saldo. |
| GET | `/store-credit/users/{user_id}` | A carteira de um cliente, lida por um administrador. |
| POST | `/store-credit/adjust` | Ajusta o saldo de um cliente. |
| POST | `/store-credit/bulk-adjust` | Ajusta vários clientes de uma vez. |
| GET | `/store-credit/reconciliation` | Saldos que não batem com o extrato. |
| POST | `/store-credit/orders/{id}/return-overpayment` | Devolve o crédito usado acima do total de um pedido. |
| GET | `/store-credit/recent-transactions` | As entradas mais recentes do extrato, de todos os clientes. |
| GET | `/store-credit/settings` | Lê as configurações. |
| PUT / PATCH / POST | `/store-credit/settings` | Atualiza as configurações. |

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/DatabaseSchema.php` quando o módulo é ativado.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_store_credit` | Uma linha por cliente: saldo, total de créditos e de débitos desde o início, moeda, indicador de ativo. |
| `{prefix}aiowc_credit_transactions` | Cada movimentação: valor, tipo, referência, saldo resultante, descrição, id do administrador, vencimento, chave de idempotência (única). |

## Integração com o WooCommerce {#woocommerce-integration}

`CreditDisplayHandler` acrescenta uma faixa com o saldo ao carrinho e à finalização da compra, uma página **Store Credit** em Minha conta, uma opção de crédito no resumo do pedido da finalização da compra e o crédito usado nos e-mails do pedido e na página de detalhes do pedido. Cada grupo depende da própria configuração de exibição.

| Hook | Acrescenta |
| --- | --- |
| `woocommerce_before_cart` | A faixa de saldo no carrinho |
| `woocommerce_before_checkout_form` | A faixa de saldo na finalização da compra |
| `woocommerce_account_menu_items` | O item **Store Credit** em Minha conta |
| `woocommerce_account_store-credit_endpoint` | A página de crédito em Minha conta |
| `woocommerce_review_order_before_payment` | A opção de crédito no resumo do pedido |
| `woocommerce_email_order_meta` | O crédito usado, nos e-mails do pedido |
| `woocommerce_order_details_after_order_table` | O crédito usado, na página de detalhes do pedido |

### Pagar com crédito na loja na finalização da compra {#paying-from-store-credit-at-checkout}

O crédito na loja pode pagar parte de um pedido ou o pedido inteiro, na finalização da compra clássica e no bloco Finalizar compra, junto com a Carteira quando os dois módulos estão ativados (o crédito na loja é usado primeiro). Os passos da finalização da compra, o novo cálculo quando um saldo muda e a devolução de um valor pago a mais estão descritos em [Carteira → Pagar com o saldo na finalização da compra](/modules/reference/wallet#spending-at-checkout).

A página de administração **Crédito na loja** mantém o aviso “Alguns pedidos precisam de atenção”, agora como uma lista com uma contagem por linha e um link **Mostrar estes pedidos**: devoluções ainda pendentes, valores pagos a mais em aberto e pedidos de versões anteriores, que ficam como estão.

## Tarefas em segundo plano {#background-jobs}

`CreditExpiryJob` (`aiowc_store_credit_expiry`) expira o crédito de forma agendada, e o agendamento dele é cancelado quando o módulo é desativado.

## Limites da licença {#entitlement-limits}

A liberação é do tipo tudo ou nada: sem `store_credit`, o módulo continua bloqueado e, enquanto ela não existir, nada do que está acima é carregado. A licença não aplica nenhuma cota por cliente ou por saldo.
