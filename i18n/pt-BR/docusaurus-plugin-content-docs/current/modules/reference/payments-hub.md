---
id: payments-hub
title: "Central de pagamentos: compre agora, pague depois"
sidebar_label: "Central de pagamentos"
description: "Um gateway de “compre agora, pague depois” que divide um pedido em parcelas agendadas, com regras de elegibilidade, mensagens promocionais e um registro de eventos por plano de parcelamento."
keywords:
  - woocommerce bnpl
  - buy now pay later
  - installment payments
  - payment plans
format: md
---
## Visão geral {#overview}

O módulo Central de pagamentos acrescenta ao WooCommerce um gateway de pagamento de **compre agora, pague depois** (BNPL). Na finalização da compra, um cliente elegível pode dividir um pedido em parcelas (quatro por padrão, a cada duas semanas), e o módulo cria um plano de parcelamento, agenda as parcelas e acompanha cada uma até a quitação ou a inadimplência.

Em volta do gateway ficam as peças de que uma oferta de BNPL precisa: **regras de elegibilidade**, que decidem a quem ela é oferecida, **mensagens promocionais** mostradas na página do produto e no carrinho, para que a opção fique visível antes da finalização da compra, e um registro de cada evento de um plano.

🔴 **Leia a seção *Cobrança*, abaixo, antes de ativar isto em uma loja em produção.** O agendamento do plano está completo; a cobrança das parcelas depois da primeira, não, e o módulo vem com o modo de teste ligado.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `payments_hub` |
| Nível | Premium |
| Chave de liberação | `payments_hub` |
| Aba de administração | `payments-hub` |
| Opção de ativação | `aiowc_module_enabled_payments_hub` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |
| Gateway | Registrado por `woocommerce_payment_gateways` |

`registerHooks()` registra as rotas REST e o gateway e depois **retorna antes do fim se o módulo não estiver ativado**. Assim, o gateway fica registrado no WooCommerce mesmo com o módulo desligado, e os handlers do front-end e as tarefas, não.

## Configurações {#settings}

As configurações são lidas e gravadas por `GET`/`PUT /payments-hub/settings`. A que mais importa é **`testMode`, cujo padrão é `true`**.

As credenciais do gateway ficam guardadas à parte, por `/payments-hub/credentials`, com uma rota de situação que informa se elas existem sem devolvê-las.

## O plano de parcelamento {#the-plan}

| Campo | Significado |
| --- | --- |
| `plan_id` | O identificador do plano. |
| `total_amount` | O total do pedido que está sendo parcelado. |
| `installment_amount` | O valor de cada parcela. |
| `installments_count` | Quantas parcelas são. **Quatro por padrão.** |
| `installments_paid` | Quantas já foram registradas como pagas. |
| `payment_frequency` | `weekly`, `biweekly` ou `monthly`. A cada duas semanas por padrão. |
| `status` | `active`, `completed`, `cancelled` ou `defaulted`. |
| `next_payment_date` | Quando vence a próxima parcela. |

Cada parcela é uma linha própria, com data de vencimento, data de pagamento, a situação `pending`, `paid`, `failed` ou `refunded`, uma contagem de novas tentativas, o último erro e o id da transação no gateway.

## Elegibilidade {#eligibility}

As regras de elegibilidade decidem a quais clientes e a quais carrinhos o parcelamento é oferecido; um valor mínimo de pedido, por exemplo. `POST /payments-hub/eligibility/test` avalia um caso hipotético com as regras atuais, para que a loja confirme que a oferta aparece onde ela quer antes que um cliente a encontre.

## Cobrança {#taking-payment}

Esta é a parte que você precisa entender antes de entrar em produção.

**A criação do plano funciona.** Na finalização da compra, o gateway monta o plano, agenda todas as parcelas e registra o plano.

**A cobrança de uma parcela tem três caminhos**, e o padrão não cobra dinheiro nenhum:

1. **Modo de teste, o padrão.** `testMode` vem como `true`, e no modo de teste toda cobrança devolve sucesso na hora, com um identificador `test_…` gerado. Nada é enviado a um gateway.
2. **Um filtro cuida da cobrança.** `aiowc_bnpl_process_gateway_payment` é o ponto de integração real. Uma loja que implementa esse filtro pode cobrar o token guardado pelo próprio gateway e devolver o resultado, e é esse resultado que vale.
3. 🔴 **Sem filtro e com o modo de teste desligado: o caminho de reserva.** O módulo confere se o gateway do pedido existe e aceita tokenização e depois **acrescenta uma nota ao pedido, gera um id de transação fictício, dispara `aiowc_bnpl_installment_charged` e devolve sucesso.** Ele **não** chama o gateway. A parcela é marcada como `paid`, a contagem avança e o plano acaba sendo concluído **sem que nenhum dinheiro seja cobrado depois do primeiro pagamento.**

O código-fonte é franco sobre isso: o caminho de cobrança está comentado como simulado.

**Vale dizer o que o módulo faz direito em torno dessa lacuna**, porque isso mostra que a peça que falta é de fato a chamada de cobrança, e não o desenho em volta dela. O token de pagamento guardado é buscado nos metadados do pedido, resolvido por `WC_Payment_Tokens` e **conferido para garantir que pertence ao próprio cliente do pedido** antes do uso; portanto, o tratamento do token está correto. O gateway é conferido quanto ao suporte a tokenização. A estrutura está pronta; a chamada que movimenta o dinheiro, não.

**Antes de ativar isto em uma loja em produção**, implemente `aiowc_bnpl_process_gateway_payment` para o seu gateway ou não ofereça parcelamento como forma de pagamento.

## Tela de administração {#admin-screen}

A aba **Central de pagamentos** mostra uma visão geral e as transações, abre um plano com as parcelas dele, gerencia as credenciais e as configurações, edita e testa as regras de elegibilidade, configura as mensagens promocionais, lista os gateways disponíveis, mostra o registro de eventos e roda uma transação de teste.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`, respondem com o envelope `{ success, data, message }` e exigem `manage_woocommerce`.

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET | `/payments-hub/overview` | As contagens e os totais dos planos. |
| GET | `/payments-hub/transactions` | Todos os planos. |
| GET | `/payments-hub/transactions/{id}` | Um plano com as parcelas dele. |
| GET / PUT | `/payments-hub/settings` | Lê e grava as configurações. |
| POST / DELETE | `/payments-hub/credentials` | Guarda e remove as credenciais do gateway. |
| GET | `/payments-hub/credentials/status` | Se as credenciais existem. |
| GET / PUT | `/payments-hub/eligibility/rules` | Lê e grava as regras de elegibilidade. |
| POST | `/payments-hub/eligibility/test` | Avalia um cliente hipotético com essas regras. |
| GET / PUT | `/payments-hub/promo/settings` | As mensagens promocionais mostradas na loja. |
| GET | `/payments-hub/gateways` | Os gateways disponíveis para cobrança. |
| GET | `/payments-hub/logs` | O registro de eventos dos planos. |
| GET | `/payments-hub/diagnostics` | O detalhe de saúde do próprio módulo. |
| POST | `/payments-hub/test-transaction` | Cria um plano de teste. |

A rota de situação das credenciais informa de propósito só se elas existem, sem devolver os valores.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_payment_gateways` | Registra o gateway de BNPL. |
| `woocommerce_update_options_payment_gateways_*` | Salva as configurações do gateway. |
| `woocommerce_review_order_before_payment` | Mostra as opções de parcelamento na finalização da compra. |
| `woocommerce_review_order_before_order_total` / `woocommerce_cart_totals_before_order_total` | Mostra o detalhamento das parcelas nos totais. |
| `wp_ajax_aiowc_bnpl_calculate_plan` e a versão `nopriv` dele | Recalcula o plano conforme o cliente muda as opções. |
| `wp_enqueue_scripts` | Carrega os arquivos da calculadora de parcelamento. |

O handler AJAX `nopriv` existe porque um visitante sem conta, na finalização da compra, precisa conseguir ver o próprio plano de parcelamento.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_bnpl_transactions` | Os planos: pedido e cliente, id do plano, valor total e valor da parcela, quantidade de parcelas e quantas foram pagas, frequência, situação, moeda, data do próximo pagamento. |
| `{prefix}aiowc_bnpl_installments` | Cada parcela: número, valor, datas de vencimento e de pagamento, situação, contagem de novas tentativas, último erro, id da transação no gateway. |
| `{prefix}aiowc_bnpl_logs` | Os eventos de um plano: tipo, mensagem e contexto. |

## Tarefas em segundo plano {#background-jobs}

| Hook | O que faz |
| --- | --- |
| `aiowc_bnpl_process_due_installments` | Encontra as parcelas que chegaram ao vencimento e agenda o processamento de cada uma. |
| `aiowc_bnpl_process_installment` | Processa uma parcela. |
| Tarefa de pagamentos em atraso | Trata as parcelas que não foram pagas, até a inadimplência. |

Elas rodam no Action Scheduler, e a tarefa em lote que agenda uma ação por parcela é a abordagem certa: uma cobrança lenta ou com falha não segura as demais.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Finalidade |
| --- | --- |
| `aiowc_bnpl_process_gateway_payment` | 🔴 **Filtro: o ponto de integração que de fato cobra uma parcela.** Devolva um array de resultado para cobrar; devolva `null`, e o módulo segue para o caminho que não faz nada, descrito acima. |
| `aiowc_bnpl_installment_charged` | Uma parcela foi registrada como cobrada. |
| `aiowc_bnpl_plan_defaulted` | Um plano ficou inadimplente. |

## Limites da licença {#entitlement-limits}

`payments_hub` é liberado por inteiro ou não é liberado, sem limite para planos ou parcelas. A quantidade e a frequência das parcelas são configurações da loja.

## Verificação de saúde {#health-check}

A rota de diagnóstico do módulo informa a situação da configuração, inclusive se as credenciais existem.

## Limitações conhecidas {#known-gaps}

- 🔴 **Na configuração de fábrica, as parcelas depois da primeira não são cobradas de verdade.** Com `testMode` ligado, que é o padrão, toda cobrança é um sucesso simulado. Com o modo de teste desligado e sem o filtro `aiowc_bnpl_process_gateway_payment` implementado, o módulo escreve uma nota no pedido, inventa um id de transação e marca a parcela como paga **sem chamar o gateway**. Uma loja precisa implementar esse filtro antes de oferecer parcelamento com dinheiro de verdade.
- O módulo oferece parcelamento, mas não faz nenhuma análise de crédito; a elegibilidade são as regras da própria loja sobre o valor do pedido e o cliente, e não uma verificação da capacidade de pagamento. Isso tem implicações regulatórias para crédito ao consumidor em muitas jurisdições, e cabe à loja resolvê-las.
- O gateway é registrado no WooCommerce antes da verificação de ativação, então ele pode aparecer na lista de configurações de pagamento do WooCommerce com o módulo desligado.
- O caminho de atraso marca o plano como `defaulted`; nada cobra o saldo devedor nem desfaz o pedido.
