---
id: quantity-rules
title: "Regras de quantidade mínima e máxima"
description: "Quantidades mínimas, máximas e por múltiplos conforme produto, variação, categoria, função ou carrinho inteiro, aplicadas no campo de quantidade e a cada mudança do carrinho."
keywords:
  - woocommerce minimum quantity
  - maximum order quantity
  - step quantity
  - wholesale minimums
format: md
---
## Visão geral {#overview}

O módulo Regras de quantidade mínima e máxima limita as quantidades que um cliente pode pôr no carrinho: um mínimo, um máximo e um incremento, para que as quantidades avancem em múltiplos. Uma regra vale para um produto, uma variação, uma categoria, uma função de cliente ou o carrinho como um todo.

A restrição é aplicada em dois lugares que importam. O campo de quantidade na página do produto recebe os limites da regra, então o próprio controle não oferece um número proibido; e o carrinho é conferido de novo a cada adição e atualização, então uma quantidade que chega por outro caminho continua sendo recusada.

Ele serve para lojas que vendem em pacotes, com mínimos de atacado ou com limites por cliente.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `quantity-rules` |
| Nível | Premium |
| Chave de liberação | `quantity-rules` |
| Aba de administração | `quantity-rules` |
| Opção de ativação | `aiowc_module_enabled_quantity-rules` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria a tabela abaixo e grava os valores padrão.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central antes de chamá-lo.

## Configurações {#settings}

Gravadas na linha de opção `aiowc_mm_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_quantity_rules` | `true` | A chave geral. Desligada, qualquer quantidade é permitida. |
| `show_validation_messages` | `true` | Se uma quantidade recusada vem com um aviso explicando o motivo. |
| `enforce_step_quantity` | `true` | Se a regra de incremento é aplicada, ou só o mínimo e o máximo. |

Ao contrário da maioria dos módulos, esses padrões são gravados diretamente na linha de opção quando o módulo é ativado, e não pelo helper de configurações compartilhado. A linha só é gravada quando ainda não existe, então ativar o módulo de novo não sobrescreve as escolhas da loja.

## Regras {#rules}

| Campo | Significado |
| --- | --- |
| `rule_type` | O que a regra atinge: `product`, `variation`, `category`, `role` ou `cart`. |
| `target_id` | O id do produto, da variação ou da categoria. Obrigatório nesses três tipos. |
| `target_key` | A chave da função. Obrigatória em uma regra `role`. |
| `min_qty` | A menor quantidade permitida. `0` significa sem mínimo. |
| `max_qty` | A maior quantidade permitida. `0` significa sem máximo. |
| `step_qty` | As quantidades precisam ser múltiplas deste valor. O padrão é `1`. |
| `message` | O aviso mostrado quando a regra recusa uma quantidade. |
| `priority` | Qual regra prevalece quando mais de uma se aplica. |
| `is_active` | Se a regra é aplicada. |

Uma regra é recusada na criação se indicar um tipo que precisa de alvo e não informar nenhum: as regras `product`, `variation` e `category` exigem um `target_id` positivo, e uma regra `role` exige um `target_key`. A mensagem personalizada tem um comprimento máximo, e uma mais longa é recusada, em vez de cortada.

## Tela de administração {#admin-screen}

A aba **Regras de quantidade** lista as regras e cria, edita e exclui regras, com uma ação em massa para várias de uma vez. Ela também traz um **testador**: você informa um produto e uma quantidade, e ele diz se as regras permitiriam essa quantidade, que é como uma loja confirma uma regra antes que um cliente a encontre. O testador respeita a chave geral do módulo: com `enable_quantity_rules` desligado, toda quantidade aparece como permitida, porque é isso que a loja faria.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/quantity-rules` | Todas as regras. | `manage_woocommerce` | – |
| POST | `/quantity-rules` | Cria uma regra. | `manage_woocommerce` | `rule_type` |
| GET | `/quantity-rules/{id}` | Uma regra. | `manage_woocommerce` | `id` |
| PATCH / PUT / POST | `/quantity-rules/{id}` | Atualiza uma regra. Os três verbos estão registrados. | `manage_woocommerce` | `id` |
| DELETE | `/quantity-rules/{id}` | Exclui uma regra. | `manage_woocommerce` | `id` |
| POST | `/quantity-rules/bulk` | Aplica uma ação a várias regras de uma vez. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/quantity-rules/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |
| POST | `/quantity-rules/validate` | Pergunta se uma quantidade seria permitida. | Pública, com limite de requisições | `product_id` |

`/validate` é público e tem limite de requisições porque a página do produto o chama para visitantes que não estão logados; é também o que o testador da administração usa.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_quantity_input_args` | Define o mínimo, o máximo e o incremento no controle de quantidade, para que o próprio campo aplique a regra. |
| `woocommerce_add_to_cart_validation` | Recusa uma adição que quebra uma regra. |
| `woocommerce_update_cart_validation` | Recusa uma atualização do carrinho que quebra uma regra. |
| `woocommerce_check_cart_items` | Confere de novo o carrinho inteiro, e é isso que pega uma regra do carrinho todo e um carrinho que era válido quando foi montado e não é mais. |
| `wp_enqueue_scripts` | Carrega os arquivos por trás do controle de quantidade. |

A restrição é aplicada no controle **e** em todos os caminhos de gravação, então uma quantidade enviada por fora da interface continua sendo recusada.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_quantity_rules` | Uma linha por regra: o tipo, o id do alvo ou a chave da função, mínimo, máximo e incremento, mensagem personalizada, prioridade, indicador de ativa. |

## Tarefas em segundo plano {#background-jobs}

Este módulo não agenda nenhuma tarefa em segundo plano. As regras são avaliadas na requisição que precisa delas.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

O módulo não oferece nenhum filtro para acrescentar um tipo de regra ou mudar uma decisão.

## Limites da licença {#entitlement-limits}

`quantity-rules` é liberado por inteiro ou não é liberado, sem limite para o número de regras.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- As configurações são gravadas direto na linha de opção, e não pelo helper de configurações compartilhado, então este módulo não participa da migração sob demanda das antigas opções separadas por chave, que os outros usam.
- Não há filtro para acrescentar um tipo de regra, então uma restrição que os cinco tipos não conseguem expressar exige modificar o módulo.
- A `message` de uma regra é um texto único, sem marcadores, então o aviso não consegue citar a quantidade recusada nem o limite que ela quebrou.
- As regras valem só para quantidades. Não há um equivalente baseado em valor: um total mínimo de pedido não pode ser expresso aqui.
