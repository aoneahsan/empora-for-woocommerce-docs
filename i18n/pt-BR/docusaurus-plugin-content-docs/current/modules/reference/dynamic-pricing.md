---
id: dynamic-pricing
title: "Preços dinâmicos: as regras gratuitas"
sidebar_label: "Preços dinâmicos"
description: "O motor de preços do núcleo gratuito, três ferramentas em uma: regras que mudam o preço de um produto, descontos no carrinho todo e brindes incluídos quando a condição é cumprida."
keywords:
  - woocommerce dynamic pricing
  - cart discount rules
  - free gift rule
  - automatic discounts
format: md
---
## Visão geral {#overview}

O módulo Preços dinâmicos é um dos oito módulos do núcleo gratuito. Ele aplica regras que mudam o que o cliente paga, de três formas diferentes: ajustando o **preço de um produto**, aplicando um **desconto no carrinho** ou acrescentando um **brinde** ao carrinho quando as condições da regra são atendidas.

São mecanismos de fato diferentes. Uma regra de preço de produto filtra os getters de preço do WooCommerce, então o preço novo aparece em todo lugar onde um preço é mostrado: na listagem da loja, na página do produto, nos preços das variações, na linha do carrinho. Um desconto no carrinho é uma taxa negativa nos totais do carrinho. Uma regra de brinde coloca um produto no carrinho e o mantém lá nas condições do módulo, e não nas do cliente.

É o mecanismo de preços do núcleo gratuito e está disponível em todos os planos.

Para faixas de quantidade por função do cliente, com selo de desconto e cache de preços, o módulo premium [Regras de preços dinâmicos](/modules/reference/dynamic-pricing-rules) vai além, só no preço do produto.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `dynamic_pricing` |
| Nível | **Free** — parte do núcleo gratuito |
| Chave de liberação | `dynamic_pricing` |
| Aba de administração | `dynamic-pricing` |
| Opção de ativação | `aiowc_module_enabled_dynamic_pricing` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo e agenda a tarefa de limpeza.

`registerHooks()` não faz nenhuma verificação de licença própria nem lê nenhuma configuração de ativação: ele registra as rotas REST, os três aplicadores, os handlers do front-end e o ouvinte da tarefa sem condição nenhuma. Como o módulo é do nível gratuito, o bloqueio pela licença o libera em todos os planos de qualquer forma.

## Configurações {#settings}

Duas configurações gerais do módulo ficam juntas na opção `aiowc_dyp_settings`, criada no primeiro carregamento:

| Chave | Padrão | O que faz |
| --- | --- | --- |
| `conflict_strategy` | `highest_priority` | Como várias regras que se aplicam são conciliadas: `highest_priority`, `first`, `best_discount` ou `stack_all`. |
| `usage_retention_days` | `90` | Por quanto tempo as linhas de uso são mantidas, de 7 a 3.650 dias, valor que depois passa por `aiowc_dynamic_pricing_usage_retention_days`. |

Elas são editadas na aba **Configurações** da tela de administração ou por `/dynamic-pricing/settings`. Todo o resto é definido por regra, e é por isso que a linha da regra traz os próprios campos de exclusividade, de itens em promoção e de limite de uso.

## Tipos de regra {#rule-types}

| `rule_type` | O que faz |
| --- | --- |
| `product_price` | Muda o preço de um produto, pelos filtros de preço do WooCommerce. |
| `cart_discount` | Aplica um desconto ao carrinho como uma taxa negativa. |
| `free_gift` | Acrescenta um produto ao carrinho sem custo quando as condições são atendidas. |

| `discount_type` | Significado |
| --- | --- |
| `percentage` | Um desconto percentual. |
| `fixed` | Um valor fixo de desconto. |
| `fixed_product` | Um preço fixo para o produto, em vez de um valor de desconto. |

A situação de uma regra é `active`, `draft`, `scheduled` ou `expired`, e a tarefa de limpeza passa para expirada a regra que passou da data de término.

## Regras {#rules}

| Campo | Significado |
| --- | --- |
| `conditions` | Quando a regra se aplica, gravado em JSON. |
| `discount_config` | O que ela faz quando se aplica, gravado em JSON. |
| `priority` | Qual regra vence quando várias se aplicam. |
| `start_date`, `end_date` | O período em que a regra vale. |
| `usage_limit` | Quantas vezes a regra pode ser usada no total. |
| `usage_limit_per_user` | Quantas vezes um mesmo cliente pode usá-la. |
| `is_exclusive` | Quando marcado, esta regra vale sozinha e nenhuma outra se soma a ela. |
| `exclude_sale_items` | Deixa de fora os produtos que já estão em promoção. |
| `created_by` | O administrador que criou a regra. |

Cada aplicação é registrada na tabela de uso com a regra, o pedido, o cliente e o valor descontado; é assim que os limites são aplicados, e é isso que as estatísticas por regra contam.

## Brindes {#free-gifts}

Uma regra de brinde acrescenta o produto dela ao carrinho. O módulo controla essa linha: ele substitui o preço, o nome, o controle de quantidade e o link de remover da linha, e reage quando o cliente a remove ou quando o carrinho muda de um jeito que a regra deixa de valer. É por isso que o módulo se liga a tanta coisa na exibição do item do carrinho: um brinde cujo preço o cliente pudesse mudar, ou que ele pudesse manter depois de deixar de cumprir as condições, não seria um brinde.

## Conflitos entre regras {#conflicts-between-rules}

Várias regras podem se aplicar a um mesmo produto ou carrinho. Uma regra exclusiva vence sozinha; caso contrário, o resolvedor de conflitos aplica a `conflict_strategy` gravada, e a decisão sobre duas regras específicas poderem se somar passa pelo filtro `aiowc_dynamic_pricing_can_stack_rules`. Um tipo de condição que o módulo não reconhece é passado para `aiowc_dynamic_pricing_evaluate_condition`, então uma loja pode acrescentar os próprios tipos sem modificar o módulo.

## Tela de administração {#admin-screen}

A aba **Preços dinâmicos** lista as regras com uma visão geral de quantas existem e de quantas vezes foram aplicadas, cria e edita regras, duplica uma regra, exclui em massa e mostra estatísticas por regra. Um endpoint de **prévia** calcula o preço de uma regra hipotética antes de ela ser salva. Uma aba **Configurações** edita a estratégia de conflito e a retenção do histórico de uso.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`, respondem com o envelope `{ success, data, message }` e exigem `manage_woocommerce`.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/dynamic-pricing/rules` | Todas as regras. | – |
| POST | `/dynamic-pricing/rules` | Cria uma regra. | `name`, `rule_type` |
| GET | `/dynamic-pricing/rules/{id}` | Uma regra. | `id` |
| PATCH / PUT / POST | `/dynamic-pricing/rules/{id}` | Atualiza uma regra. Os três verbos são registrados. | `id` |
| DELETE | `/dynamic-pricing/rules/{id}` | Exclui uma regra. | `id` |
| POST | `/dynamic-pricing/rules/{id}/duplicate` | Copia uma regra. | `id` |
| GET | `/dynamic-pricing/rules/{id}/stats` | Quantas vezes a regra foi aplicada e em que valor. | `id` |
| POST | `/dynamic-pricing/bulk` | Aplica uma ação a várias regras de uma vez. | `action`, `ids` |
| GET | `/dynamic-pricing/overview` | As contagens mostradas na visão geral. | – |
| POST | `/dynamic-pricing/preview` | Calcula o preço de uma regra sem salvá-la. | `rule_type` |
| GET | `/dynamic-pricing/settings` | O conjunto de configurações, convertido e dentro dos limites. | – |
| POST / PUT / PATCH | `/dynamic-pricing/settings` | Grava só as chaves enviadas; responde com o que foi gravado. | – |

Todas as rotas são só para administradores; a loja recebe os preços pelos filtros do WooCommerce, e não chamando a API.

## Integração com o WooCommerce {#woocommerce-integration}

Este módulo tem a maior superfície de hooks entre os módulos de preço, porque mudar um preço de forma convincente significa mudá-lo em todo lugar onde ele aparece.

| Área | Hooks |
| --- | --- |
| Preço do produto | `woocommerce_product_get_price`, `_get_regular_price`, `_get_sale_price`, `_is_on_sale` e os três filtros `product_variation_get_*` correspondentes, além de `woocommerce_variation_prices_price` |
| Exibição do preço | `woocommerce_get_price_html`, `woocommerce_after_shop_loop_item_title`, `woocommerce_single_product_summary` |
| Totais do carrinho | `woocommerce_before_calculate_totals`, `woocommerce_cart_calculate_fees`, `woocommerce_cart_totals_before_order_total`, `woocommerce_review_order_before_order_total` |
| Linhas do carrinho | `woocommerce_cart_item_price`, `_subtotal`, `_name`, `_quantity`, `_remove_link`, `_removed` |
| Ciclo de vida do carrinho | `woocommerce_add_to_cart`, `woocommerce_cart_updated`, `woocommerce_cart_loaded_from_session` |
| Cupons | `woocommerce_applied_coupon`, `woocommerce_removed_coupon`, para que uma regra possa reagir ao uso de um cupom |
| Pedido | `woocommerce_checkout_create_order`, `woocommerce_checkout_order_processed`, `woocommerce_order_status_completed`, para registrar o uso |
| Exibição do pedido | `woocommerce_order_details_after_order_table`, `woocommerce_admin_order_data_after_billing_address` |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_pricing_rules` | A regra: nome, slug, descrição, tipo, situação, prioridade, condições e configuração do desconto em JSON, período de validade, limites e contagem de uso, exclusividade, exclusão de itens em promoção, autor. |
| `{prefix}aiowc_rule_usage` | Uma linha por aplicação: a regra, o pedido, o cliente e o valor descontado. |

`aiowc_pricing_rules` é a tabela deste módulo. O módulo premium [Regras de preços dinâmicos](/modules/reference/dynamic-pricing-rules) mantém a dele com o prefixo `dpr_`, então os módulos gratuito e premium nunca compartilham uma linha.

## Tarefas em segundo plano {#background-jobs}

| Hook | O que faz |
| --- | --- |
| `aiowc_dynamic_pricing_cleanup` | Marca como expiradas as regras que passaram da data de término e remove as linhas de uso antigas. |

A tarefa roda no Action Scheduler.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Finalidade |
| --- | --- |
| `aiowc_dynamic_pricing_evaluate_condition` | Filtro: avalia um tipo de condição que o módulo não conhece. |
| `aiowc_dynamic_pricing_can_stack_rules` | Filtro: decide se duas regras que se aplicam podem ser combinadas. |
| `aiowc_dynamic_pricing_usage_retention_days` | Filtro: por quanto tempo as linhas de uso são mantidas. |
| `aiowc_track_event` | O módulo é ativado ou desativado. |
| `aiowc_capture_error` | Um erro é capturado ao avaliar ou aplicar uma regra. |

## Limites da licença {#entitlement-limits}

`dynamic_pricing` é liberado em todos os planos, inclusive o gratuito, sem limite para o número de regras. Os limites de uso são configurações de cada regra, e não limites da licença.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **Dois módulos filtram `woocommerce_product_get_price`**: este e o premium [Regras de preços dinâmicos](/modules/reference/dynamic-pricing-rules). Com os dois ativados, ambos ajustam o mesmo preço sem que um saiba do outro, então o preço final depende da ordem dos filtros, e não da resolução de conflitos de algum dos dois módulos. Uma loja deve usar um ou o outro.
- As configurações não têm uma chave para desligar o módulo só na loja: ou ele está ligado com todos os hooks, ou está totalmente desativado.
- As regras são expiradas por uma tarefa em segundo plano, e não conferidas na hora da leitura, então uma regra pode continuar valendo por pouco tempo depois da data de término, até a próxima execução da tarefa.
- O endpoint de prévia calcula o preço de uma regra isoladamente; ele não mostra como a regra interagiria com as outras que já estão ativas.
