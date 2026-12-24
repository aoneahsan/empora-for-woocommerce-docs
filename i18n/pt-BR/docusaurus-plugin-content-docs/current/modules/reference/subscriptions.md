---
id: subscriptions
title: "Assinaturas: cobrança recorrente no WooCommerce"
sidebar_label: "Assinaturas"
description: "Cobrança recorrente com período de teste, taxa de adesão, renovações agendadas, novas tentativas registradas, mudanças de situação controladas e autoatendimento para o cliente."
keywords:
  - woocommerce subscriptions
  - recurring payments
  - subscription renewals
  - payment retries
format: md
---
## Visão geral {#overview}

O módulo Assinaturas acrescenta um tipo de produto assinatura e o mecanismo que mantém um pagamento recorrente funcionando: um período e um intervalo de cobrança, um período de teste gratuito opcional, uma taxa de adesão opcional e a data do próximo pagamento, que é a base da tarefa de renovação.

Uma renovação cria um pedido novo no WooCommerce e cobra o pagamento com o token do gateway que ficou guardado. Quando isso falha, a assinatura não simplesmente para: um **calendário de novas tentativas** faz outras cobranças, cada uma registrada com o resultado e a resposta do gateway, então uma falha tem um histórico, e não um resultado isolado.

Cada mudança de situação é gravada em um registro próprio, com o motivo e quem a fez, e as transições de situação passam por uma verificação, em vez de serem definidas livremente.

Os clientes gerenciam as próprias assinaturas pela conta: cancelam, pausam, retomam e atualizam o endereço de cobrança ou de entrega de uma assinatura ativa.

Ele serve para lojas que vendem qualquer coisa de forma recorrente.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `subscriptions` |
| Nível | Premium |
| Chave de liberação | `subscriptions` |
| Aba de administração | `subscriptions` |
| Opção de ativação | `aiowc_module_enabled_subscriptions` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |
| Tipo de produto | Assinatura |

Ativar o módulo cria as quatro tabelas abaixo e agenda as tarefas dele.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central. Ele registra o tipo de produto, o front-end, as tarefas e os gatilhos de automação de e-mail.

## Configurações {#settings}

Este módulo não declara nenhuma constante `DEFAULTS`. As configurações dele são lidas e gravadas por `GET`/`PUT /subscriptions/settings`.

## A assinatura {#the-subscription}

| Campo | Significado |
| --- | --- |
| `status` | Em que ponto da vida ela está. `pending` na criação. |
| `parent_order_id`, `last_order_id` | O pedido que a criou e a renovação mais recente. |
| `start_date`, `trial_end_date`, `next_payment_date`, `end_date` | O calendário. |
| `billing_period`, `billing_interval` | `month` a cada `1` por padrão, então “a cada 3 meses” é o período mais o intervalo. |
| `recurring_total`, `recurring_tax`, `recurring_shipping` | O que se repete, separado da taxa de adesão. |
| `signup_fee` | Cobrada uma vez, no início. |
| `payment_method`, `payment_token` | O gateway e **o token dele**, e não os dados do cartão. |
| `billing_address`, `shipping_address` | Guardados na assinatura, então uma mudança vale para as próximas renovações sem mexer nos pedidos anteriores. |
| `requires_manual_renewal` | Definido quando o gateway não consegue cobrar automaticamente. |
| `retry_count` | Quantas tentativas de recuperação já foram feitas. |

Guardar `payment_token`, e não os dados do cartão, é o desenho certo: o token é o que o gateway emitiu, e o plugin nunca guarda o meio de pagamento em si.

## Renovações e novas tentativas {#renewals-and-retries}

A tarefa de renovação cria um pedido de renovação e o cobra. Se a cobrança falhar, entra a tabela de novas tentativas: cada tentativa registra o número, quando foi agendada e quando foi feita, o resultado e a resposta do gateway.

`requires_manual_renewal` é a saída honesta: um gateway que não cobra por token não pode ser cobrado automaticamente, e a assinatura deixa isso claro, em vez de falhar em silêncio a cada período.

Uma renovação também pode ser forçada pela administração com `POST /subscriptions/{id}/force-renewal`, que é o que um administrador usa para recuperar uma assinatura manualmente.

## Tratamento da situação {#status-handling}

As transições passam pelo filtro `aiowc_subscription_can_transition`, então uma loja pode recusar uma transição que as próprias regras não permitem. Cada mudança grava uma linha no registro de situações, com a situação antiga e a nova, um motivo e quem a fez.

Os gateways de pagamento podem ser filtrados por assinatura com `aiowc_subscription_filter_payment_gateways`, e o módulo também filtra `woocommerce_available_payment_gateways`, então um gateway que não aceita pagamentos recorrentes não é oferecido na compra de uma assinatura.

## Relatórios {#reporting}

`GET /subscriptions/overview` calcula a **receita recorrente mensal** (MRR) e uma **taxa de cancelamento** (churn) a partir da base de assinaturas (os cancelamentos medidos em relação à soma de cancelamentos e assinaturas ativas), junto com as contagens por situação. São relatórios de verdade, tirados dos dados, e não uma contagem de linhas.

## Tela de administração {#admin-screen}

A aba **Assinaturas** lista as assinaturas e mostra a visão geral com MRR e churn; cancela, pausa, retoma, reagenda e força a renovação de uma assinatura; lê os pedidos dela, o histórico de situações e o histórico de novas tentativas; e edita as configurações. Uma rota de **diagnóstico** informa o estado da configuração do próprio módulo.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

### Rotas de administrador — `manage_woocommerce` {#administrator-routes--manage_woocommerce}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/subscriptions` | Todas as assinaturas. | – |
| GET | `/subscriptions/{id}` | Uma assinatura. | `id` |
| POST | `/subscriptions/{id}/cancel` | Cancela a assinatura. | `id` |
| POST | `/subscriptions/{id}/pause` | Pausa a assinatura. | `id` |
| POST | `/subscriptions/{id}/resume` | Retoma a assinatura. | `id` |
| POST | `/subscriptions/{id}/reschedule` | Muda a data do próximo pagamento. | `id`, `next_payment_date` |
| POST | `/subscriptions/{id}/force-renewal` | Renova a assinatura agora. | `id` |
| GET | `/subscriptions/{id}/orders` | Os pedidos dela. | `id` |
| GET | `/subscriptions/{id}/status-history` | O registro de situações dela. | `id` |
| GET | `/subscriptions/{id}/retry-history` | As tentativas de pagamento dela. | `id` |
| POST | `/subscriptions/cleanup` | Roda a limpeza agora. | – |
| GET | `/subscriptions/overview` | MRR, churn e contagens por situação. | – |
| GET | `/subscriptions/diagnostics` | Os detalhes de saúde do próprio módulo. | – |
| GET / PATCH / PUT / POST | `/subscriptions/settings` | Lê e grava as configurações. | – |

### Rotas do cliente — verificação de permissão do cliente {#customer-routes--customer-permission-check}

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET | `/subscriptions/me` | As assinaturas de quem chama. |
| GET | `/subscriptions/me/{id}` | Uma das assinaturas dele. |
| POST | `/subscriptions/me/{id}/cancel` | Cancela a própria assinatura. |
| POST | `/subscriptions/me/{id}/pause` | Pausa a própria assinatura. |
| POST | `/subscriptions/me/{id}/resume` | Retoma a própria assinatura. |
| PATCH / PUT / POST | `/subscriptions/me/{id}/billing-address` | Atualiza o endereço de cobrança. |
| PATCH / PUT / POST | `/subscriptions/me/{id}/shipping-address` | Atualiza o endereço de entrega. |

As rotas do cliente são um ramo `/me/` separado, protegido por uma verificação de permissão do cliente, e não as rotas de administrador com uma permissão mais frouxa. É essa separação que impede um cliente de ler a assinatura de outro adivinhando um id.

## Integração com o WooCommerce {#woocommerce-integration}

| Área | Hooks |
| --- | --- |
| Tipo de produto | `product_type_selector`, `woocommerce_product_class`, `woocommerce_product_data_tabs` / `_panels`, `woocommerce_product_options_general_product_data`, `woocommerce_process_product_meta_subscription` |
| Página do produto | `woocommerce_subscription_add_to_cart` |
| Carrinho | `woocommerce_add_cart_item_data`, `_get_cart_item_from_session`, `_add_to_cart_validation`, `_get_item_data`, `_cart_item_price`, `_cart_item_subtotal`, `_cart_calculate_fees`, `_cart_totals_after_order_total` |
| Finalização da compra | `woocommerce_checkout_process`, `_checkout_create_order_line_item`, `_checkout_order_created`, `woocommerce_checkout_registration_required`, `woocommerce_review_order_before_submit`, `_review_order_after_order_total` |
| Gateways | `woocommerce_available_payment_gateways`, `woocommerce_before_pay_action` |
| Pagamento | `woocommerce_payment_complete`, `woocommerce_order_status_pending_to_processing` |
| Situação do pedido | `woocommerce_order_status_processing`, `_completed`, `_cancelled`, `_failed` |
| Conta | `woocommerce_account_menu_items` e o endpoint de conta do próprio módulo |

`woocommerce_checkout_registration_required` merece atenção: uma assinatura precisa de uma conta para ser gerenciada depois, então o módulo exige o cadastro quando o carrinho tem uma assinatura.

O módulo **não registra nenhum shortcode**.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_subscriptions` | A assinatura, como descrita acima. |
| `{prefix}aiowc_subscription_items` | O que foi assinado: produto, variação, nome, quantidade e valores recorrentes. |
| `{prefix}aiowc_subscription_status_log` | Cada mudança de situação: situação antiga e nova, motivo, quem a fez. |
| `{prefix}aiowc_subscription_retry_log` | Cada tentativa de recuperação: número da tentativa, quando foi agendada e quando foi feita, resultado e resposta do gateway. |

Os itens guardam o próprio `name` e os próprios valores recorrentes, então uma assinatura continua descrevendo o que foi comprado pelo preço combinado, mesmo depois que o produto muda de nome ou de preço.

## Tarefas em segundo plano {#background-jobs}

| Hook | O que faz |
| --- | --- |
| `aiowc_subscription_renewal` | Cria e cobra os pedidos de renovação que venceram. |
| `aiowc_subscription_retry` | Tenta de novo uma renovação que falhou, conforme o calendário de novas tentativas. |
| `aiowc_subscription_renewal_reminder` | Avisa o cliente de que uma renovação está chegando. |
| `aiowc_subscription_cleanup` | Apaga as linhas antigas. |

## Hooks de ação para integradores {#action-hooks-for-integrators}

Ciclo de vida: `aiowc_subscription_created`, `_activated`, `_cancelled`, `_pending_cancel`, `_paused`, `_resumed`, `_reactivated`, `_on_hold`, `_expired`, `_rescheduled`, `_status_changed`.

Pagamentos: `aiowc_subscription_payment_failed`, `_renewal_order_created`, `_renewal_payment_complete`, `_payment_method_updated`, `_manual_renewal_required` e `aiowc_process_subscription_payment`.

Filtros: `aiowc_subscription_can_transition`, `_filter_payment_gateways`, `_allow_cart_mixing`, `_price_html`, `_add_to_cart_text`, `_single_add_to_cart_text`, `_add_to_cart_url`, `_customer_action`.

`aiowc_subscription_allow_cart_mixing` decide se uma assinatura e um produto avulso podem dividir o mesmo carrinho, o que é uma política da loja, e não uma restrição técnica; por isso é um filtro.

## Limites da licença {#entitlement-limits}

`subscriptions` é liberado por inteiro ou não é liberado, sem teto para o número de assinaturas, itens ou renovações.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. A rota de diagnóstico dá mais detalhes.

## Limitações conhecidas {#known-gaps}

- **Não existe um tipo de produto assinatura variável.** A assinatura é um tipo de produto único; um plano com várias opções de cobrança é montado como produtos separados, e não como variações de um só.
- **O cliente não consegue trocar a forma de pagamento pelas rotas do próprio módulo.** Ele pode cancelar, pausar, retomar e atualizar endereços; atualizar o token de pagamento guardado depende dos fluxos do próprio gateway, e `aiowc_subscription_payment_method_updated` existe para que outra parte o dispare.
- A renovação automática depende de o gateway aceitar cobrança por token. Quando ele não aceita, `requires_manual_renewal` é definido e o cliente precisa pagar cada renovação manualmente: uma alternativa honesta, mas que deve ser entendida antes de escolher um gateway.
- O módulo não tem uma constante de configurações, então os valores padrão não ficam declarados em um único lugar do código.
- O MRR e o churn são calculados sobre toda a base de assinaturas, e não sobre um período escolhido, então respondem “em que pé está a base”, e não “como foi o mês passado na comparação”.
