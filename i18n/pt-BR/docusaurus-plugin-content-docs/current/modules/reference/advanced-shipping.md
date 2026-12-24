---
id: advanced-shipping
title: "Regras de frete avançadas"
description: "Tarifas de frete condicionais como um método de entrega do WooCommerce: regras com condições, seis tipos de tarifa e cinco estratégias para quando várias regras valem para o mesmo carrinho."
keywords:
  - woocommerce advanced shipping
  - conditional shipping rates
  - shipping rules engine
  - tiered shipping
format: md
---
## Visão geral {#overview}

Regras de frete avançadas acrescenta ao WooCommerce um método de entrega cuja tarifa é decidida por regras, e não por uma tabela fixa. Uma regra traz um conjunto de condições (total do carrinho, peso, destino, perfil do cliente, a data) e uma configuração de tarifa que diz quanto cobrar quando essas condições são atendidas.

Várias regras podem valer para o mesmo carrinho. O que acontece então depende de uma estratégia de resolução: ficar com a regra de maior prioridade, com a mais barata, com a mais cara, ou somar todas. Uma regra marcada como exclusiva passa por cima disso tudo: a regra exclusiva de maior prioridade vence sozinha.

Ele serve para lojas cujo frete não cabe em uma tarifa fixa nem em uma tabela por peso.

Outros dois módulos tratam o frete de outro jeito: [Frete por tabela](/modules/reference/table-rate-shipping) busca o custo em faixas, e [Regras de frete condicionais](/modules/reference/shipping-rules) altera as tarifas que outros métodos produzem.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `advanced_shipping` |
| Nível | Premium |
| Chave de liberação | `advanced_shipping` |
| Aba de administração | `advanced-shipping` |
| Opção de ativação | `aiowc_module_enabled_advanced_shipping` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |
| Método de entrega | `aiowc_advanced_shipping` |

Ativar o módulo cria as três tabelas abaixo e agenda a tarefa de limpeza.

`registerHooks()` não faz nenhuma verificação de licença própria. Nem precisa: o registro de módulos só o chama para módulos que estão ativados e liberados pela licença, então o bloqueio por liberação é aplicado uma vez só, de forma central, antes de qualquer módulo registrar qualquer coisa.

## Configurações {#settings}

As configurações gerais do módulo formam um único pacote na opção `aiowc_ash_settings`, gravado no primeiro carregamento:

| Chave | Padrão | O que faz |
| --- | --- | --- |
| `conflict_strategy` | `highest_priority` | Como várias regras que valem ao mesmo tempo são conciliadas: uma das cinco estratégias abaixo. |
| `usage_retention_days` | `365` | Por quanto tempo as linhas de uso são guardadas, de 7 a 3650 dias. O filtro de retenção abaixo continua valendo por cima disso. |

Elas são editadas na aba **Configurações** da tela de administração ou por `/shipping-rules/settings`.

Todo o resto fica em dois outros lugares:

- **Cada regra** é uma linha no banco de dados, criada e editada pela tela de administração ou pelas rotas REST.
- **A instância do método de entrega** é configurada por área de entrega em **WooCommerce → Configurações → Entrega**, com quatro campos: o título do método, a situação do imposto, uma tarifa de reserva usada quando nenhuma regra vale e um resumo somente leitura das regras em jogo.

Ou seja, a loja acrescenta o método a uma área de entrega nas telas do próprio WooCommerce e escreve as regras nas do Empora.

## Regras {#rules}

Uma regra tem uma situação, uma prioridade, um tipo de tarifa e um conjunto de condições.

| Situação | Significado |
| --- | --- |
| `active` | Pode ser aplicada. |
| `draft` | Salva, nunca é aplicada. |
| `scheduled` | Aguardando a data de início. |
| `expired` | Passou da data de término. É a tarefa de limpeza que marca isso. |

| Tipo de tarifa | Cobra |
| --- | --- |
| `flat` | Um valor fixo. |
| `percentage` | Uma porcentagem do carrinho. |
| `per_item` | Um valor por item. |
| `per_weight` | Um valor por unidade de peso. |
| `tiered` | Um valor lido das faixas da própria regra. |
| `free` | Nada. |

## Condições {#conditions}

As condições ficam em grupos, e cada grupo tem um tipo de correspondência, para que uma regra possa exigir todas as condições ou qualquer uma delas.

Treze tipos de condição são avaliados: `cart_total`, `cart_quantity`, `cart_weight`, `product_in_cart`, `category_in_cart`, `user_role`, `user_order_count`, `shipping_country`, `shipping_state`, `shipping_postcode`, `shipping_class`, `date_range` e `time_range`. Qualquer outro tipo é passado para o filtro `aiowc_advanced_shipping_evaluate_condition`, então a loja pode acrescentar um tipo de condição próprio sem mexer no módulo.

Os operadores são `=`, `!=`, `>`, `>=`, `<`, `<=`, `between`, `contains`, `not_contains`, `in`, `not_in` e `starts_with`. Um visitante sem conta é tratado por `user_role` como um perfil próprio, em vez de ser ignorado.

## Quando várias regras valem ao mesmo tempo {#resolving-several-matching-rules}

`ConflictResolver` aplica a estratégia gravada em `conflict_strategy`; o padrão é a maior prioridade:

| Estratégia | Resultado |
| --- | --- |
| `highest_priority` | A regra com a melhor prioridade. **O padrão.** |
| `first` | A primeira que vale, na ordem em que as regras voltaram. |
| `lowest_rate` | A tarifa calculada mais barata; o empate é desfeito pela prioridade. |
| `highest_rate` | A tarifa calculada mais cara; o empate é desfeito pela prioridade. |
| `stack_all` | Todas as regras não exclusivas, somadas. |

Uma regra exclusiva corta tudo isso: quando alguma das regras que valem está marcada como exclusiva, a regra exclusiva de maior prioridade é aplicada sozinha. Se duas regras podem ser somadas também passa pelo filtro `aiowc_advanced_shipping_can_stack_rules`.

## Tela de administração {#admin-screen}

A aba **Frete avançado** tem três abas e uma ferramenta de teste.

- **Visão geral** conta as regras, as ativas e os cálculos feitos.
- **Regras** é a lista paginada de regras: criar, editar, duplicar e excluir, além de uma ação em massa e das estatísticas de cada regra. Uma regra nova começa com a escolha do tipo de tarifa em um menu, então o formulário já abre no formato de uma tarifa fixa, percentual, por item, por peso, em faixas ou grátis.
- **Configurações** edita as duas configurações acima: a estratégia de conflito e a retenção do histórico de uso.
- **Teste da calculadora de frete** envia um carrinho de exemplo (total, quantidade, peso, país, estado, CEP e área de entrega) para `/shipping-rules/test` e mostra quanto as regras cobrariam por ele, sem fazer um pedido.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1`, respondem com o envelope `{ success, data, message }` e exigem `manage_woocommerce`.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/shipping-rules` | Lista paginada de regras; filtre por `status` e `rate_type`. | – |
| POST | `/shipping-rules` | Cria uma regra, com condições e faixas. | `name`, `rate_config` |
| GET | `/shipping-rules/{id}` | Uma regra. | `id` |
| PATCH / PUT / POST | `/shipping-rules/{id}` | Atualiza uma regra. Os três verbos estão registrados. | `id` |
| DELETE | `/shipping-rules/{id}` | Exclui uma regra. | `id` |
| POST | `/shipping-rules/{id}/duplicate` | Copia uma regra. | `id` |
| GET | `/shipping-rules/{id}/stats` | Quantas vezes a regra foi aplicada. | `id` |
| POST | `/shipping-rules/bulk` | Aplica uma ação a várias regras de uma vez. | `action`, `ids` |
| GET | `/shipping-rules/overview` | As contagens mostradas na aba de visão geral. | – |
| POST | `/shipping-rules/test` | Calcula o frete de um carrinho de exemplo com as regras. | – |
| GET | `/shipping-rules/settings` | O pacote de configurações, convertido e dentro dos limites. | – |
| POST / PUT / PATCH | `/shipping-rules/settings` | Grava só as chaves enviadas; responde com o que foi gravado. | – |

Os três verbos de escrita em `/shipping-rules/{id}` chegam todos ao mesmo callback de atualização, então um cliente pode usar o que preferir.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_shipping_init` | Carrega a classe do método de entrega. |
| `woocommerce_shipping_methods` | Registra `aiowc_advanced_shipping` para que ele possa ser acrescentado a uma área de entrega. |
| `woocommerce_cart_updated` | Reavalia as regras quando o carrinho muda. |
| `woocommerce_checkout_create_order_shipping_item` | Registra no pedido qual regra gerou a tarifa. |
| `woocommerce_checkout_order_processed` | Grava a linha de uso a partir da qual as estatísticas são contadas. |
| `woocommerce_admin_order_item_headers` | Acrescenta a coluna da regra aos itens de entrega da tela do pedido. |
| `woocommerce_update_options_shipping_*` | Salva as configurações da instância do método. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_advanced_shipping_rules` | A regra: nome, slug, descrição, situação, prioridade, as condições e a configuração de tarifa, a exclusividade, a tarifa de reserva, as datas de início e término e as áreas de entrega em que ela vale. |
| `{prefix}aiowc_shipping_rate_tiers` | As faixas de uma regra em faixas. |
| `{prefix}aiowc_shipping_rule_usage` | Uma linha para cada vez que uma regra gerou uma tarifa, que é o que as estatísticas de cada regra contam. |

A tabela de regras se chama `aiowc_advanced_shipping_rules`, e não `aiowc_shipping_rules`, porque o nome mais simples pertence ao módulo separado [Regras de frete condicionais](/modules/reference/shipping-rules). Cada módulo é dono das próprias tabelas; nenhum dos dois lê as do outro.

## Tarefas em segundo plano {#background-jobs}

| Hook | Agenda | O que faz |
| --- | --- | --- |
| `aiowc_advanced_shipping_cleanup` | diária, a partir da 1h | Marca como expiradas as regras que passaram da data de término, exclui as linhas de uso mais antigas que a janela de retenção e limpa os caches de tarifa velhos. |

Esta tarefa roda no **Action Scheduler**, não no WP-Cron, e é agendada no grupo `aiowc-advanced-shipping`. Quando o Action Scheduler não está disponível, a chamada de agendamento retorna sem fazer nada, então a tarefa simplesmente não roda, e nenhum erro aparece.

As linhas de uso são guardadas por `usage_retention_days` (**365** por padrão), valor que depois passa pelo filtro `aiowc_advanced_shipping_usage_retention_days`.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Finalidade |
| --- | --- |
| `aiowc_advanced_shipping_evaluate_condition` | Filtro: avalia um tipo de condição que o módulo não conhece. |
| `aiowc_advanced_shipping_can_stack_rules` | Filtro: decide se duas regras que valem ao mesmo tempo podem ser somadas. |
| `aiowc_advanced_shipping_usage_retention_days` | Filtro: por quanto tempo as linhas de uso são guardadas. |
| `aiowc_track_event` | O módulo é ativado ou desativado. |
| `aiowc_capture_error` | Um erro é capturado durante a avaliação das regras. |

## Limites da licença {#entitlement-limits}

`advanced_shipping` é liberado por inteiro ou não é liberado, sem limite para o número de regras, faixas ou linhas de uso.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- O cache de tarifas é limpo em um horário agendado, e não quando uma regra é editada, então uma tarifa pode sair do cache até a tarefa diária rodar.
- A tarefa de limpeza depende do Action Scheduler, que vem com o WooCommerce; em um site onde ele não existe, a tarefa nunca roda e as regras vencidas nunca são marcadas, sem nenhum aviso da verificação de saúde.
