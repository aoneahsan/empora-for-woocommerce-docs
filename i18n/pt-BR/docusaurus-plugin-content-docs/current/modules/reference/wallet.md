---
id: wallet
title: "Carteira: saldo que os clientes recarregam"
sidebar_label: "Carteira"
description: "Dinheiro que o cliente deposita: um saldo recarregado por um pedido, gasto no checkout e que pode vencer, com um extrato que guarda o saldo depois de cada movimento."
keywords:
  - woocommerce wallet
  - store credit balance
  - customer top-up
  - credit ledger
format: md
---
## Visão geral {#overview}

O módulo Carteira dá a cada cliente um saldo que ele pode recarregar, gastar na finalização da compra e acompanhar até o vencimento. O dinheiro passa por um único serviço, que grava a transação e o saldo resultante juntos, então o extrato sempre traz o saldo que cada movimentação deixou.

O cliente faz uma recarga pagando um pedido do WooCommerce que o módulo cria para isso; quando esse pedido é concluído, o crédito entra. Na finalização da compra, ele pode marcar uma caixa para pagar com o saldo, e um reembolso pode, se a loja quiser, voltar como crédito, em vez de voltar para a forma de pagamento original.

Ele serve para lojas que trabalham com saldo pré-pago ou com depósitos antecipados. A Carteira guarda o dinheiro que o cliente colocou; o módulo separado [Crédito na loja](/modules/reference/store-credit) guarda o valor que a loja emitiu, como uma cortesia ou um crédito de devolução. Os dois vêm no plugin, cada um mantém o próprio extrato, e a finalização da compra mostra um saldo combinado, gastando primeiro o crédito emitido.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `wallet` |
| Nível | Premium |
| Chave de liberação | `wallet` |
| Aba de administração | `wallet`, em **Fidelidade e clientes** |
| Opção de ativação | `aiowc_module_enabled_wallet` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo, grava os valores padrão e agenda as duas tarefas. `registerHooks()` retorna antes do fim em dois pontos: quando a licença não libera `wallet` e quando `enable_wallet` está desligado. Assim, desligar essa configuração tira da requisição as rotas REST e todos os hooks.

A cada requisição, o módulo também roda `WalletSchema::upgradeIfNeeded()` em `init`, com prioridade 5, o que leva um extrato antigo até a versão atual do esquema e preenche as chaves de referência que faltam.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_wal_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_wallet` | `true` | O interruptor geral. Desligado, não há hooks, rotas nem interface de carteira. |
| `min_top_up` | `5.0` | A menor recarga aceita; um valor menor não gera pedido. |
| `refund_as_credit` | `false` | Devolve um reembolso do WooCommerce para a carteira, em vez de deixá-lo a cargo do gateway. |
| `credit_expiry_days` | `365` | A validade dos valores creditados, usada quando uma transação recebe data de vencimento. |

## Idempotência {#idempotency}

Cada transação pode levar uma `reference_key`, única na tabela inteira. `WalletService::credit()` se recusa a gravar uma segunda transação para uma chave que já existe, e é isso que impede que um webhook repetido ou um hook de pedido disparado de novo credite um cliente duas vezes.

Nos extratos gravados antes de essa coluna existir, a atualização do esquema preenche as chaves: a primeira linha de cada grupo `(type, source, source_ref)` recebe a chave que teria tido, e as linhas seguintes do mesmo grupo (justamente as duplicatas que a chave existe para impedir) são marcadas, e não apagadas, então continuam visíveis no extrato.

## Recargas {#top-ups}

`TopUpService::createTopUpOrder()` cria um pedido pendente do WooCommerce com uma única linha de **taxa** no valor da recarga, sem produto e sem imposto, marcado com `_aiowc_wallet_topup` e `_aiowc_wallet_topup_amount`. O cliente paga esse pedido como qualquer outro. Em `woocommerce_order_status_completed`, o serviço lê a marcação e credita a carteira com a chave `topup:order:{order_id}`, então uma conclusão disparada de novo não credita duas vezes.

Um valor abaixo de `min_top_up` não gera pedido nenhum.

## Pagar com o saldo na finalização da compra {#spending-at-checkout}

Um cliente logado com saldo positivo pode pagar com ele parte de um pedido ou o pedido inteiro, na finalização da compra clássica e no bloco Finalizar compra. Na finalização da compra, o crédito na loja e o dinheiro da carteira formam um saldo só: **primeiro é usado o crédito na loja, depois a carteira**. Quando o saldo cobre o pedido inteiro, nenhuma forma de pagamento é necessária.

- **Finalização da compra clássica:** uma caixa de seleção **Use my balance (… available)** fica antes do botão **Finalizar pedido**, e os valores pagos com o saldo aparecem listados antes do total do pedido.
- **Bloco Finalizar compra:** uma etapa **Pay with your balance** fica entre as opções de entrega e as opções de pagamento, e o resumo do pedido ganha um grupo **Paid from balance**. Quando só o Crédito na loja está ativado, o cliente digita um valor (ou usa o atalho “Use …”) e o aplica; um valor acima do que o pedido permite é recusado no próprio campo.

Um cliente que não fez login vê “Sign in to use your balance”. Se o saldo mudar enquanto o cliente finaliza a compra, o valor é recalculado para baixo, nunca para cima, e a etapa avisa isso antes de o pedido ser feito.

O débito no extrato e o recibo no pedido são gravados de uma só vez, então uma finalização da compra repetida ou que falhou não consegue gastar o saldo duas vezes. O outro extrato está em [Crédito na loja](/modules/reference/store-credit).

### Pedidos pagos a mais {#overpaid-orders}

Quando um pedido pago em parte com o saldo é editado para cobrar menos, a caixa **Pago com o saldo** da tela do pedido mostra o valor pago a mais e o motivo, com um botão **Devolver … ao saldo do cliente**. A confirmação explica que a parte da carteira é devolvida primeiro, depois o crédito na loja, e mostra o resultado. Em seguida, a caixa mostra **Devolvido até agora** e acrescenta uma nota ao pedido. Cancelar o pedido, ou reembolsá-lo por inteiro, devolve o restante automaticamente. Se a devolução não puder ser feita (por exemplo, com o módulo Carteira desligado), a caixa avisa e nada muda.

## Vencimento e lembretes {#expiry-and-reminders}

`ExpiryService` percorre os créditos cujo `expires_at` já passou e os debita, limitando cada débito ao saldo atual da carteira para que ela não fique negativa, e registra a movimentação com o tipo `expire`. Ele soma o que já venceu para cada referência, então o mesmo crédito não vence duas vezes.

`RemindersJob` olha 30 dias à frente, pega uma linha por cliente com saldo positivo e envia um e-mail lembrando que o crédito está para vencer.

## Tela de administração {#admin-screen}

A aba **Carteira** ajusta o saldo de um cliente: um id de usuário, um valor cujo **sinal é a operação** (positivo credita, negativo debita) e um motivo. Zero é recusado, assim como um id de usuário zero, nos dois casos com o código `adjust_invalid`. A mudança é registrada em nome do administrador que a fez, como `admin:{id}`, e vale na hora; não há rota de estorno, então um erro se corrige lançando o ajuste contrário.

**Consultar o saldo** lê o saldo atual e o histórico paginado desse cliente por `GET /wallet/admin/balance`, e a confirmação passa a informar o saldo antes e depois. Quando o saldo não pode ser lido, a tela diz isso, em vez de dar a entender que sabe o resultado do ajuste.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/wallet/balance` | O saldo do cliente logado. | Usuário logado | – |
| GET | `/wallet/history` | O extrato do cliente logado; `page`, `per_page`, `type`. | Usuário logado | – |
| POST | `/wallet/add` | Cria um pedido de recarga para o cliente logado e devolve a URL de finalização da compra dele. | Usuário logado | `amount` |
| POST | `/wallet/spend` | Debita a carteira do cliente logado, opcionalmente vinculando o débito a um `order_id`. | Usuário logado | `amount` |
| GET | `/wallet/admin/balance` | O saldo e o histórico paginado de um cliente informado. `per_page` limitado a 50. | `manage_woocommerce` | `user_id` |
| POST | `/wallet/{user_id}/adjust` | Credita ou debita um cliente. O sinal de `amount` é a operação. | `manage_woocommerce` | `user_id`, `amount` |
| GET / PATCH / PUT / POST | `/wallet/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |

As duas leituras voltadas ao cliente identificam o usuário por `get_current_user_id()`, então sempre descrevem quem chama, e nunca outro cliente.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_review_order_after_payment` | Mostra a caixa de seleção “Use my balance (%s available)” quando o saldo é positivo. |
| `woocommerce_checkout_order_processed` | Debita a carteira quando a caixa foi marcada. |
| `woocommerce_order_refunded` | Credita o reembolso de volta na carteira quando `refund_as_credit` está ligado. |
| `woocommerce_order_status_completed` | Credita um pedido de recarga concluído. |
| `woocommerce_account_menu_items` | Acrescenta **Wallet** a Minha conta, depois do item Painel. |
| `woocommerce_account_wallet_endpoint` | Mostra a página da carteira: saldo, histórico e formulário de recarga. |
| `template_redirect` | Processa o envio do formulário de recarga, depois de verificar o nonce. |
| `init` | Registra o endpoint de conta `wallet` e roda a atualização do esquema. |

**Shortcode**: `[aiowc_wallet_balance]` mostra o saldo do cliente logado.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_wallets` | Uma linha por cliente: saldo, total creditado e debitado desde o início, um indicador de bloqueio. Única por id de usuário. |
| `{prefix}aiowc_wallet_transactions` | Cada movimentação: valor, saldo resultante, tipo, origem e referência da origem, chave de referência única, descrição, vencimento. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_wallet_expire_credits` | diário | Expira os créditos que passaram da data, limitado ao saldo atual. |
| `aiowc_wallet_reminders` | semanal | Envia e-mail aos clientes cujo crédito vence em até 30 dias, uma vez por cliente. |

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_wallet_credited` | Uma carteira recebe crédito, com o usuário, o valor, o novo saldo e o tipo. |
| `aiowc_wallet_debited` | Uma carteira é debitada, com os mesmos argumentos. |

## Limites da licença {#entitlement-limits}

`wallet` é liberado por inteiro ou não é liberado, sem teto para saldos ou transações. Os limites numéricos são configurações da loja (a recarga mínima e o prazo de vencimento), mais o teto de 50 linhas por página nas duas leituras paginadas.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo. Fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- **Nenhum provedor de pagamento participa de uma recarga além do próprio WooCommerce.** O módulo cria um pedido com uma linha de taxa, e o gateway que a loja já tem recebe o pagamento.
- Não há uma lista de carteiras na administração: a leitura do administrador é por cliente, pelo id, então descobrir quem tem saldo exige já saber o id do usuário.
- Não há rota para estornar um ajuste; as correções são feitas lançando o valor contrário.
- Um ajuste recusado responde `adjust_invalid` tanto para um valor zero quanto para um id de usuário zero, então quem chama não sabe qual dos dois estava errado.
