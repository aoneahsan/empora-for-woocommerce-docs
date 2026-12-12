---
id: wholesale
title: "Atacado"
description: "Dê aos clientes de atacado aprovados os próprios preços: funções de atacado com desconto e isenção de impostos, e preços de produto por função com faixas de quantidade."
keywords:
  - woocommerce wholesale
  - b2b pricing
  - trade prices
  - quantity tiers
format: md
---
## Visão geral {#overview}

O módulo Atacado dá aos clientes de atacado aprovados os próprios preços. Ele define funções de atacado, cada uma com um desconto e uma isenção de impostos opcional; guarda preços por produto e por função, com faixas de quantidade; filtra o preço do WooCommerce para que um cliente de atacado logado veja e pague o valor de atacado; e recebe pedidos de cadastro B2B que um administrador aprova.

Ele serve para lojas que vendem ao público e ao atacado com um único catálogo.

A API REST por trás de tudo isso está completa. A tela de administração não está: veja [Tela de administração](#admin-screen) antes de contar com ela.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `wholesale` |
| Nível | Premium |
| Chave de liberação | `wholesale` |
| Aba de administração | `wholesale`, em **Fidelidade e clientes** |
| Opção de ativação | `aiowc_module_enabled_wholesale` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |
| Problema registrado | “página de administração considerada inerte pela auditoria de agosto” |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda a tarefa de sincronização de preços pelo Action Scheduler, no grupo `aiowc-wholesale`. Desativá-lo cancela a tarefa.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_ws_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_registration` | `true` | Aceita pedidos de cadastro B2B. |
| `registration_approval` | `true` | Um pedido de cadastro entra como `pending`; com esta opção desligada, ele é aprovado na hora. |
| `min_order_amount` | `0` | O valor mínimo que um pedido precisa atingir em toda a loja; uma função pode definir o próprio. |
| `hide_prices_guests` | `false` | Esconde os preços e bloqueia a compra para visitantes sem login. |
| `tax_exempt_roles` | `[]` | As funções tratadas como isentas de IVA no carrinho. |

## Funções, preços e regras {#roles-prices-and-rules}

Três conceitos, na ordem em que o cálculo de preço os consulta:

1. **Um preço por produto com uma faixa de quantidade**: uma linha identificada por produto, variação, função e quantidade mínima. Vence a melhor linha para a quantidade que está no carrinho.
2. **Uma regra por categoria**: uma linha de regra da função, do tipo `category_discount`, cujos dados em JSON trazem `category_ids`, um `discount_type` e um `discount_value`. Todas as regras correspondentes são avaliadas, e vence o melhor preço.
3. **O desconto da própria função**: `percentage` ou `fixed`, aplicado ao preço normal do produto. Uma função com desconto zero não contribui com nada.

Vale o primeiro dos três que der um preço; se nenhum der, o cliente paga o preço comum.

Um cliente de atacado é um usuário do WordPress cujo meta de situação de atacado diz `approved` e que tem uma função atribuída. Pedidos de cadastro, aprovações e recusas ficam todos registrados nos metadados do usuário, e não em uma tabela.

## Tela de administração {#admin-screen}

A aba **Atacado** mostra as funções de atacado com os preços próprios e os clientes que esperam aprovação, em três subabas: **Funções**, **Cadastros** e **Configurações**.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`. Todas exigem `manage_woocommerce` (mais um nonce REST nas requisições autenticadas por cookie), exceto as duas rotas de cadastro marcadas de outra forma.

### Funções {#roles}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/wholesale/roles` | Lista as funções. | – |
| POST | `/wholesale/roles` | Cria uma função; aceita `discount_type`, `discount_value`, `min_order_amount`, `tax_exempt`. | `role_key`, `name` |
| PUT / PATCH / POST | `/wholesale/roles/{id}` | Atualiza uma função. | `id` |
| DELETE | `/wholesale/roles/{id}` | Exclui uma função. | `id` |

### Preços e regras {#prices-and-rules}

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/wholesale/prices` | Os preços, filtrados por `product_id` e `role_id`. | – |
| POST | `/wholesale/prices` | Cria ou atualiza uma linha de preço, com `variation_id` e `min_quantity`. | `product_id`, `role_id`, `price` |
| DELETE | `/wholesale/prices/{id}` | Exclui uma linha de preço. | `id` |
| GET | `/wholesale/rules` | As regras, filtradas por `role_id`. | – |
| POST | `/wholesale/rules` | Cria uma regra. | `role_id`, `rule_type`, `rule_data` |
| PUT / PATCH / POST | `/wholesale/rules/{id}` | Atualiza uma regra. | `id` |
| DELETE | `/wholesale/rules/{id}` | Exclui uma regra. | `id` |

### Cadastros, visão geral e configurações {#registrations-overview-and-settings}

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| POST | `/wholesale/register` | Envia um pedido de cadastro, com nome da empresa, número de identificação fiscal, telefone, endereço e mensagem. | Usuário logado | `role_id` |
| GET | `/wholesale/register/status` | A situação do pedido de cadastro de quem chama. | Usuário logado | – |
| GET | `/wholesale/registrations` | Os pedidos de cadastro que aguardam análise. | `manage_woocommerce` | – |
| POST | `/wholesale/registrations/{user_id}/approve` | Aprova um pedido de cadastro e atribui a função pedida. | `manage_woocommerce` | `user_id` |
| POST | `/wholesale/registrations/{user_id}/reject` | Recusa um pedido, com um `reason` opcional. | `manage_woocommerce` | `user_id` |
| GET | `/wholesale/overview` | As contagens para a visão geral do administrador. | `manage_woocommerce` | – |
| GET | `/wholesale/settings` | Lê as configurações acima. | `manage_woocommerce` | – |
| PUT / PATCH / POST | `/wholesale/settings` | Atualiza as configurações acima. | `manage_woocommerce` | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `woocommerce_product_get_price` | 99 | Põe o preço de atacado no lugar. |
| `woocommerce_product_get_regular_price` | 99 | Põe no lugar o preço normal para um cliente de atacado. |
| `woocommerce_product_variation_get_price` | 99 | O mesmo, para variações. |
| `woocommerce_product_variation_get_regular_price` | 99 | O mesmo, para variações. |
| `woocommerce_get_price_html` | 99 | Reescreve o preço exibido. |
| `woocommerce_get_price_html` | 100 | Esconde o preço dos visitantes quando `hide_prices_guests` está ligado. |
| `woocommerce_is_purchasable` | 100 | Bloqueia a compra por visitantes, com a mesma configuração. |
| `woocommerce_before_calculate_totals` | 99 | Aplica os preços de atacado ao carrinho. |
| `woocommerce_check_cart_items` | 10 | Exige o valor mínimo do pedido. |
| `woocommerce_cart_totals_before_order_total` e `woocommerce_review_order_before_order_total` | 10 | Mostra quanto o cliente economizou. |
| `woocommerce_customer_is_vat_exempt` | 10 | Aplica a isenção de impostos da função. |
| `woocommerce_cart_item_name` | 10 | Marca uma linha do carrinho como de preço de atacado. |
| `woocommerce_account_menu_items` | 10 | Acrescenta a página de cadastro de atacado a Minha conta. |
| `woocommerce_account_wholesale-register_endpoint` | 10 | Mostra essa página. |
| `woocommerce_register_form` | 10 | Acrescenta os campos de atacado ao formulário de cadastro. |
| `woocommerce_created_customer` | 10 | Processa um pedido de cadastro de atacado enviado na criação da conta. |
| `wp_loaded` | 10 | Processa o POST do formulário de cadastro avulso. |

O handler de cadastro não é registrado dentro de `wp-admin`; os handlers de preço e de carrinho são registrados sempre.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_wholesale_roles` | As funções: chave (única), nome, tipo e valor do desconto, valor mínimo do pedido, indicador de isenção de impostos, indicador de ativa. |
| `{prefix}aiowc_wholesale_prices` | Os preços por produto: produto, variação, função, preço, quantidade mínima. Únicos por essa combinação. |
| `{prefix}aiowc_wholesale_rules` | As regras das funções: tipo, dados em JSON, indicador de ativa, prioridade. |

Os dados do pedido de cadastro, a função pedida, a situação da aprovação e o motivo de uma eventual recusa ficam nos **metadados do usuário**, e não em uma tabela.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | O que faz |
| --- | --- | --- | --- |
| `aiowc_wholesale_price_sync` | 6 horas | `aiowc-wholesale` | Passa o preço por função de um produto variável para as variações que ainda não têm um e apaga as linhas de preço cujo produto ou variação foi removido. |

## Limites da licença {#entitlement-limits}

`wholesale` é liberado por inteiro ou não é liberado, sem teto para funções, preços ou clientes de atacado. Os limites numéricos são configurações da loja: o valor mínimo do pedido na loja inteira e o de cada função.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo. Fora isso, informa que está funcionando normalmente.

## Limitações conhecidas {#known-gaps}

- Não há tela para definir o preço de atacado de um produto, então os preços precisam ser enviados direto para `/wholesale/prices`.
- `rule_type` é um texto livre na tabela, e a rota de criação aceita qualquer valor, mas o cálculo de preço só procura `category_discount`. Uma regra de qualquer outro tipo é gravada e nunca consultada.
