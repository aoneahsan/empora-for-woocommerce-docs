---
id: smart-coupons-advanced
title: "Cupons inteligentes avançados"
description: "Cupons aplicados automaticamente, cupons por URL e BOGO, construídos sobre os próprios cupons do WooCommerce, além de um saldo de crédito na loja por cliente."
keywords:
  - woocommerce auto apply coupon
  - url coupon
  - bogo coupon
  - store credit balance
format: md
---
## Visão geral {#overview}

Cupons inteligentes avançados amplia os próprios cupons do WooCommerce em vez de substituí-los. Um cupom do WooCommerce ganha uma linha na tabela deste módulo que diz como ele deve se comportar: ser aplicado sozinho quando o carrinho se qualifica, ser aplicado por um link ou funcionar como uma oferta “compre um, ganhe outro”.

Ele também mantém um saldo de **crédito na loja** por cliente, que pode ser gasto na finalização da compra e tem validade, além de um percentual de recompensa configurável que transforma pedidos concluídos em crédito.

Como ele se apoia nos cupons do WooCommerce, a lógica de desconto, os limites de uso e as restrições que a loja já conhece continuam funcionando; este módulo decide quando e como o cupom chega ao carrinho.

Ele serve para lojas com promoções que não deveriam exigir que o cliente saiba um código.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `smart-coupons-advanced` |
| Nível | Premium |
| Chave de liberação | `smart-coupons-advanced` |
| Aba de administração | `smart-coupons` |
| Opção de ativação | `aiowc_module_enabled_smart-coupons-advanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as quatro tabelas abaixo, grava os valores padrão e agenda as três tarefas.

`registerHooks()` retorna antes do fim quando a licença não libera `smart-coupons-advanced`. Depois, cada recurso é criado recebendo a própria configuração, então um recurso desligado fica inerte dentro do serviço, e não apenas escondido.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_sc_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_auto_apply` | `true` | Se os cupons que se qualificam são aplicados sozinhos. |
| `enable_url_coupons` | `true` | Se um cupom pode ser aplicado com a visita a um link. |
| `enable_bogo` | `true` | Se os cupons “compre um, ganhe outro” são processados. |
| `enable_store_credit` | `true` | Se o saldo de crédito na loja é oferecido na finalização da compra. |
| `allow_coupon_stacking` | `false` | Se vários cupons podem valer ao mesmo tempo. **Desligada por padrão.** |
| `show_coupon_notification` | `true` | Se o cliente é avisado de que um cupom foi aplicado para ele. |
| `reminder_days_before` | `3` | Com quanta antecedência do vencimento um lembrete é enviado. |
| `credit_expiry_days` | `365` | Por quanto tempo vale o crédito na loja emitido. |
| `reward_percent` | `0.0` | O percentual de um pedido concluído devolvido como crédito na loja. **Zero por padrão: o recurso de recompensa fica desligado até a loja definir um valor.** |

## Comportamentos do cupom {#coupon-behaviours}

| `coupon_type` / indicador | Comportamento |
| --- | --- |
| `auto_apply` | O cupom é aplicado sozinho quando o carrinho atende às restrições dele. É o tipo padrão. |
| `url_coupon` | O cupom é aplicado quando o cliente chega por um link que traz o código dele. |
| BOGO | Configurado em `bogo_config`, dá um item quando um item que se qualifica é comprado. |

`restrictions` guarda as condições extras do próprio módulo, e `expires_at` dá a um cupom inteligente um vencimento próprio, independente do vencimento do cupom do WooCommerce.

Se dois cupons podem valer juntos é decidido por `allow_coupon_stacking`, que vem **desligada** por padrão. Assim, sem mudar essa configuração, vale um cupom por vez.

## Crédito na loja {#store-credit}

Uma linha de crédito traz um saldo, uma origem (`admin` por padrão), o pedido de onde veio e um vencimento. Cada gasto grava uma linha de transação com o valor, o tipo, uma descrição e o pedido.

Com `reward_percent` acima de zero, um pedido concluído devolve ao cliente um crédito no valor desse percentual do pedido, que vence depois de `credit_expiry_days` dias.

🔴 **Os saldos ficam no extrato do módulo Crédito na loja e carteira.** Quem cuida do crédito na loja é o módulo [Crédito na loja e carteira](/modules/reference/store-credit). Assim que o extrato dele está pronto (o módulo ligado na versão atual), todo saldo que este módulo lê ou grava passa por `StoreCreditLedger`, com chaves de idempotência que começam com `smart_coupons:`, e a finalização da compra gasta esse saldo único.

As linhas `aiowc_store_credits` deste módulo passam para o extrato uma única vez: as de um cliente quando o saldo dele é lido pela primeira vez, e o resto em lotes de 100 a cada carregamento de página da administração, até terminar (opção `aiowc_sc_ledger_migration_version`). Uma linha transferida mantém o id e o histórico; o saldo dela vai a zero com uma transação `debit` com o texto “Moved to the Store Credit ledger”. Nada é apagado.

Se o módulo Crédito na loja e carteira nunca foi ligado, este módulo continua usando as próprias tabelas, os saldos continuam podendo ser gastos, mas não são somados a nenhum outro, e um aviso para o administrador na tela do Empora e no Painel informa isso.

## Tela de administração {#admin-screen}

A aba **Cupons inteligentes** lista as linhas de cupom inteligente e as cria, edita e exclui, mostra a análise de cada cupom e edita as nove configurações do módulo.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/coupons/smart` | Todas as linhas de cupom inteligente. | `manage_woocommerce` | – |
| POST | `/coupons/smart` | Acrescenta um comportamento inteligente a um cupom. | `manage_woocommerce` | `coupon_type` |
| PATCH | `/coupons/smart/{id}` | Atualiza esse comportamento. | `manage_woocommerce` | `id` |
| DELETE | `/coupons/smart/{id}` | Remove esse comportamento. | `manage_woocommerce` | `id` |
| GET | `/coupons/{id}/analytics` | Quantas vezes o cupom foi usado e por quanto. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/coupons/settings` | Lê e grava as configurações. | `manage_woocommerce` | – |
| GET | `/coupons/auto-apply` | Os cupons que valeriam para este carrinho. | Pública, com limite de requisições | – |
| POST | `/coupons/url-apply/{code}` | Aplica um cupom pelo código vindo de um link. | Nonce, com limite de requisições | – |
| GET | `/store-credits/balance` | O saldo de crédito do cliente logado. | Usuário logado | – |
| POST | `/store-credits/apply` | Gasta crédito no carrinho atual. | Usuário logado | – |

As duas rotas de crédito na loja exigem um cliente logado, então o saldo lido é sempre o de quem chama, e não o de um id de usuário informado.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `init` | Registra o handler de cupons por URL, para que um link aplique o cupom dele na chegada. |
| `woocommerce_before_calculate_totals` | Aplica ao carrinho os cupons automáticos, o BOGO e o crédito na loja. |
| `woocommerce_applied_coupon` | Reage quando um cupom é aplicado, inclusive pelo cliente. |
| `woocommerce_checkout_order_processed` | Registra o uso no cupom. |
| `woocommerce_order_status_completed` | Emite o crédito de recompensa, quando `reward_percent` está definido. |

**Shortcodes**: `[aiowc_my_coupons]` lista os cupons disponíveis do cliente, e `[aiowc_store_credit]` mostra o saldo de crédito dele.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_smart_coupons` | O comportamento ligado a um cupom do WooCommerce: tipo, indicadores de aplicação automática e de URL, configuração de BOGO, restrições, vencimento próprio. |
| `{prefix}aiowc_coupon_usage_log` | Uma linha por uso: o cupom, o cliente, o pedido e o valor descontado. |
| `{prefix}aiowc_store_credits` | O crédito de um cliente: saldo, origem, pedido de origem, vencimento. |
| `{prefix}aiowc_store_credit_transactions` | As movimentações de um crédito: valor, tipo, descrição, pedido. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_coupons_expire_check` | diário | Expira os cupons inteligentes que passaram da data. |
| `aiowc_coupons_send_reminders` | diário | Avisa os clientes sobre um cupom que vence em `reminder_days_before` dias. |
| `aiowc_store_credits_expire` | diário | Expira o crédito na loja que passou de `credit_expiry_days`. |

As três rodam no WP-Cron, com o primeiro agendamento uma hora depois da ativação do módulo.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

O módulo não dispara nenhum evento do ciclo de vida de cupons ou de créditos, então uma integração não consegue reagir a um cupom aplicado sozinho nem a um crédito emitido ou gasto.

## Limites da licença {#entitlement-limits}

`smart-coupons-advanced` é liberado por inteiro ou não é liberado, sem teto para o número de cupons inteligentes, créditos ou transações.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- Até o módulo Crédito na loja e carteira ser ligado, os saldos deste módulo ficam separados dos vales de crédito na loja do módulo Vales-presente e crédito na loja; o aviso na administração é o único sinal.
- `reward_percent` tem `0.0` como padrão, então o recurso de recompensa por pedido parece não fazer nada até a loja notar a configuração.
- Nenhum hook de ciclo de vida é disparado, então uma integração não consegue perceber um cupom aplicado automaticamente nem um crédito emitido.
- A análise é por cupom; não há uma visão da loja inteira sobre quanto o recurso de aplicação automática custou.
- O módulo amplia os cupons do WooCommerce, então uma linha de cupom inteligente cujo cupom do WooCommerce foi excluído fica sem o cupom. Nada limpa essas linhas.
