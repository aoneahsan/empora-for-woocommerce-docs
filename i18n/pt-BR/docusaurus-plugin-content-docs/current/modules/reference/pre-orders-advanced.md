---
id: pre-orders-advanced
title: "Pré-vendas (avançado)"
description: "Venda um produto do WooCommerce antes de o estoque chegar: receba um sinal no checkout, acompanhe cada pré-venda em seus próprios status e cobre o restante no lançamento."
keywords:
  - woocommerce pre-orders
  - deposit payment
  - balance capture
  - release date
format: md
---
## Objetivo {#goal}

Vender um produto antes de ele estar em estoque, receber um sinal na finalização da compra e cobrar o saldo
quando o produto for lançado. Um registro de pré-venda é criado a partir do pedido do cliente, acompanhado por
uma situação própria e quitado por uma tarefa agendada que usa o gateway de pagamento do WooCommerce que a
loja já tem.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `pre-orders-advanced` |
| Aba de administração | `pre-orders` |
| Chave do módulo | `pre-orders-advanced` |
| Prefixo das configurações | `aiowc_po_` |

Os hooks só são registrados quando `aiowc_module_enabled_pre-orders-advanced` é verdadeiro e a licença permite
a liberação `pre-orders-advanced`.

## O que o código faz {#what-the-code-does}

- Dois campos de metadados do produto marcam um produto como pré-venda e dão a ele uma data prevista de
  disponibilidade.
- Um produto marcado como pré-venda aparece como em estoque por `woocommerce_product_is_in_stock`, então
  continua podendo ser comprado enquanto está fora de estoque, e mostra um selo no resumo do produto.
- Quando um pedido é processado, cada item de pré-venda dele vira um registro de pré-venda com o produto, a
  variação, o cliente, o pedido, o tipo e o valor do sinal, o preço do produto e a data de disponibilidade.
- O saldo é cobrado com o token de pagamento padrão do cliente, guardado no WooCommerce para o gateway que o
  pedido usou, chamando o próprio `process_payment` desse gateway. O plugin não traz nenhum provedor de
  pagamento próprio; ele aciona o gateway que a loja já tiver.
- Uma cobrança que não pode seguir marca a pré-venda como `failed`, com um motivo:
  `wc_unavailable`, `order_missing`, `no_customer_or_gateway`, `no_token`, `gateway_unavailable`,
  `gateway_failed` ou `exception`.
- Notificações ao cliente registradas por pré-venda, enviadas por `wp_mail`. Os tipos são `confirmation`,
  `reminder`, `charge_due`, `charged`, `shipping_soon`, `shipped` e `failed`.
- Um shortcode que o cliente pode usar para ver a situação das pré-vendas dele.

## Configurações {#settings}

Lidas por `ModuleSettings`, com o prefixo `aiowc_po_`; os padrões ficam em
`PreOrdersAdvancedModule::DEFAULTS`. O endpoint de configurações aceita exatamente estas seis chaves.

| Configuração | Padrão | Significado |
| --- | --- | --- |
| `enable_pre_orders` | `true` | A chave geral do comportamento de pré-venda |
| `require_deposit` | `false` | Se é cobrado um sinal, em vez do preço cheio |
| `deposit_type` | `percentage` | Como `deposit_amount` é interpretado |
| `deposit_amount` | `50.0` | O tamanho do sinal, como porcentagem ou valor fixo, conforme o tipo |
| `auto_charge_on_release` | `true` | Se a tarefa diária de cobrança quita os saldos automaticamente |
| `notify_before_days` | `7` | Quantos dias antes da data de disponibilidade o lembrete é enviado |

## Campos do produto {#product-fields}

Mostrados no editor de produtos do WooCommerce em `woocommerce_product_options_advanced` e salvos em
`woocommerce_process_product_meta`. O handler de salvamento confere `edit_product` e verifica ele mesmo o nonce
dos metadados do produto, em vez de contar com o WooCommerce ter feito isso.

| Chave de metadado | Campo | Significado |
| --- | --- | --- |
| `_aiowc_po_enabled` | Ativar pré-venda (caixa de seleção) | Gravado como `yes` ou `no` |
| `_aiowc_po_availability` | Data de disponibilidade (`YYYY-MM-DD`) | A data prevista de lançamento |

## Tela de administração {#admin-screen}

Aba de administração `pre-orders`. Ela lista as pré-vendas por situação e oferece as ações por registro que a
camada REST expõe (cobrar, cancelar, atender e enviar uma notificação), além do formulário de configurações.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/PreOrdersSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_pre_orders` | Uma linha por item em pré-venda, com sinal, saldo devedor, situação e data de disponibilidade |
| `{prefix}aiowc_pre_order_notifications` | Um registro das notificações enviadas para uma pré-venda |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado.

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/pre-orders` | Lista as pré-vendas, com filtro por `status`, paginadas | — | Gerenciar |
| POST | `/pre-orders` | Cria um registro de pré-venda | `product_id`, `order_id` | Gerenciar |
| GET | `/pre-orders/{id}` | Lê uma pré-venda | `id` | O próprio registro ou gerenciar |
| POST | `/pre-orders/{id}/charge` | Cobra o saldo pendente agora | `id` | Gerenciar |
| POST | `/pre-orders/{id}/cancel` | Cancela a pré-venda | `id` | Gerenciar |
| POST | `/pre-orders/{id}/fulfill` | Marca a pré-venda como atendida | `id` | Gerenciar |
| POST | `/pre-orders/{id}/notify` | Envia uma notificação do `type` informado | `id`, `type` | Gerenciar |
| GET | `/pre-orders/my` | As pré-vendas do cliente logado | — | Usuário logado |
| GET | `/pre-orders/settings` | Lê as configurações | — | Gerenciar |
| PUT / PATCH / POST | `/pre-orders/settings` | Atualiza as configurações | — | Gerenciar |

`POST /pre-orders` também aceita `variation_id`, `user_id`, `deposit_type`, `deposit_amount`,
`product_price` e `availability_date`.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `woocommerce_product_options_advanced` | padrão | Mostra os dois campos do produto |
| `woocommerce_process_product_meta` | 10 | Salva os dois campos do produto |
| `woocommerce_product_is_in_stock` | 10 | Informa que um produto em pré-venda está em estoque |
| `woocommerce_single_product_summary` | 24 | Imprime o selo de pré-venda |
| `woocommerce_checkout_order_processed` | 30 | Cria os registros de pré-venda a partir dos itens do pedido |

### Shortcode {#shortcode}

| Shortcode | Finalidade |
| --- | --- |
| `[aiowc_pre_order_status]` | Mostra a situação das pré-vendas do cliente atual |

Nenhum bloco é registrado.

### Ações emitidas {#emitted-actions}

| Ação | Disparada quando |
| --- | --- |
| `aiowc_pre_order_charged` | A cobrança de um saldo dá certo, ou não havia mais nada a cobrar |
| `aiowc_track_event` com `pre_order_charged` | Uma cobrança pelo gateway dá certo |

## Tarefas em segundo plano {#background-jobs}

As duas rodam no agendador de cron do WordPress, diariamente.

| Hook | Finalidade |
| --- | --- |
| `aiowc_pre_orders_charge` | Cobra os saldos das pré-vendas lançadas quando `auto_charge_on_release` está ligado |
| `aiowc_pre_orders_notify` | Envia os lembretes de disponibilidade `notify_before_days` dias antes da data de lançamento |

## Limites da licença {#entitlement-limits}

A liberação `pre-orders-advanced` controla o módulo como um todo. O código do módulo não implementa nenhum
limite para o número de produtos em pré-venda ou de registros.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)
