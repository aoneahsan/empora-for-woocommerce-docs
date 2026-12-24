---
id: bundles-enhanced
title: "Kits de produtos (avançado)"
description: "Um kit que o cliente monta sobre um produto existente, conferido pela tabela de regras antes de ser aceito, com preço dinâmico ou fixo, ou colocado por um shortcode."
keywords:
  - woocommerce bundle builder
  - configurable bundles
  - dynamic bundle pricing
  - bundle rules
format: md
---
## Visão geral {#overview}

Kits de produtos (avançado) liga um kit a um produto do WooCommerce que já existe e permite que o cliente o configure antes de colocá-lo no carrinho. O preço é **dinâmico** (a soma do que foi escolhido, com descontos percentuais opcionais) ou **fixo**, um preço único para o kit inteiro, seja qual for o conteúdo.

O que o separa do módulo mais simples [Kits de produtos](/modules/reference/bundles) é a tabela de regras: um kit tem regras que limitam o que pode ser configurado, avaliadas por um serviço montador antes de a configuração ser aceita.

O kit pode ser colocado com um shortcode, além de na página do produto, então ele não precisa ficar no template normal do produto.

Ele serve para lojas em que um kit é configurado, e não simplesmente comprado.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `bundles-enhanced` |
| Nível | Premium |
| Chave de liberação | `bundles-enhanced` |
| Aba de administração | `bundles-enhanced` |
| Opção de ativação | `aiowc_module_enabled_bundles-enhanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os padrões e agenda a sincronização do estoque.

`registerHooks()` retorna antes do fim em dois casos: quando a licença não libera `bundles-enhanced` e quando `enable_bundles` está desligado. Então desligar essa configuração tira da requisição, por completo, as rotas REST e todos os hooks. Ele também **acerta a tarefa de sincronização a cada requisição**: se `sync_inventory_hourly` está ligado, a tarefa é agendada, e se está desligado, o agendamento é cancelado; assim, mudar a configuração vale sem nenhuma outra ação.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_pb_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_bundles` | `true` | Chave geral. Desligada, não há hooks, nem rotas, nem interface de kits. |
| `sync_inventory_hourly` | `true` | Se a sincronização de estoque de hora em hora roda. Acertada a cada requisição. |

## Kits {#bundles}

| Campo | Significado |
| --- | --- |
| `name` | O nome do kit. |
| `product_id` | O produto do WooCommerce ao qual o kit está ligado. |
| `pricing_mode` | `dynamic` (o padrão) ou um preço fixo. |
| `fixed_price` | O preço do kit inteiro, usado quando o modo de preço é fixo. |
| `discount_percent` | Uma porcentagem de desconto, aplicada no modo dinâmico. |
| `allow_variable_quantity` | Se o cliente pode mudar as quantidades dos itens. Ligado por padrão. |
| `track_inventory` | Se a disponibilidade do kit vem do estoque dos componentes. |
| `is_active` | Se o kit é oferecido. |

Cada item indica um produto e, opcionalmente, uma variação, com quantidade padrão, mínima e máxima, um indicador de opcional, uma porcentagem de desconto própria e uma ordem de exibição.

## Regras {#rules}

Um kit pode ter regras em uma tabela própria, cada uma com um tipo de regra e um valor gravado. Elas são avaliadas pelo serviço montador quando uma configuração é enviada, então uma configuração que quebra uma regra é recusada antes de chegar ao carrinho, em vez de ser corrigida depois.

## Tela de administração {#admin-screen}

A aba **Kits de produtos** lista os kits com paginação, cria e edita kits e gerencia os itens de cada um. As exclusões são confirmadas antes de acontecer, e a lista tem estados explícitos de vazio, carregando e erro, em vez de uma tabela em branco durante o carregamento.

O módulo também acrescenta um painel à **tela de edição do produto** do WooCommerce, para que um kit possa ser configurado a partir do produto a que pertence.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/bundles-enhanced` | Todos os kits. | `manage_woocommerce` | – |
| POST | `/bundles-enhanced` | Cria um kit. | `manage_woocommerce` | `name`, `pricing_mode` |
| GET | `/bundles-enhanced/{id}` | Um kit, com os itens dele. Lido pela loja. | Pública, com limite de requisições | `id` |
| PATCH | `/bundles-enhanced/{id}` | Atualiza um kit. | `manage_woocommerce` | – |
| DELETE | `/bundles-enhanced/{id}` | Exclui um kit. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/bundles-enhanced/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |
| POST | `/bundles-enhanced/{id}/configure` | Calcula o preço e valida uma configuração sem colocá-la no carrinho. | Nonce, com limite de requisições | `id`, `selections` |
| POST | `/bundles-enhanced/add-to-cart` | Coloca um kit configurado no carrinho. | Nonce, com limite de requisições | `bundle_id`, `selections` |

`/configure` é o que permite ao montador mostrar o preço atualizado enquanto o cliente escolhe, sem mandar nada para o carrinho.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_single_product_summary` | Desenha o montador de kits na página do produto. |
| `woocommerce_add_to_cart_validation` | Recusa uma configuração que quebra as regras do kit. |
| `woocommerce_add_cart_item_data` | Captura a configuração no item do carrinho. |
| `woocommerce_get_cart_item_from_session` | Restaura a configuração quando o carrinho é remontado a partir da sessão. |
| `woocommerce_before_calculate_totals` | Calcula o preço do kit de acordo com o modo de preço dele. |
| `woocommerce_get_item_data` | Lista o conteúdo escolhido abaixo da linha do carrinho. |
| `woocommerce_checkout_create_order_line_item` | Grava a configuração na linha do pedido. |
| `woocommerce_product_data_tabs` / `_panels` | Acrescenta o painel de kits à tela de edição do produto. |

**Shortcode** `[aiowc_bundle]` mostra um montador de kits em qualquer lugar do site.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_pb_bundles` | O kit: nome, o produto a que ele está ligado, modo de preço, preço fixo, porcentagem de desconto, indicadores de quantidade e de estoque, indicador de ativo. |
| `{prefix}aiowc_pb_bundle_items` | O conteúdo: produto e variação, quantidade padrão, mínima e máxima, indicador de opcional, desconto por item, ordem de exibição. |
| `{prefix}aiowc_bundle_rules` | As restrições de um kit: o tipo de regra e o valor gravado. |

As duas primeiras têm o prefixo `pb_` porque os nomes mais simples pertencem ao módulo separado [Kits de produtos](/modules/reference/bundles). Cada módulo é dono das próprias tabelas, e nenhum dos dois lê as do outro.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_bundles_sync_inventory` | de hora em hora | Põe a disponibilidade dos kits de novo em dia com o estoque dos componentes. |

A tarefa roda no WP-Cron e é agendada ou desagendada a cada requisição, de acordo com `sync_inventory_hourly`.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

O módulo não oferece nenhum filtro para o preço dos kits nem para acrescentar um tipo de regra.

## Limites da licença {#entitlement-limits}

`bundles-enhanced` é liberado por inteiro ou não é liberado, sem limite para o número de kits, itens ou regras.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **O plugin traz dois módulos de kits, e os dois podem ficar ligados ao mesmo tempo.** Este e [Kits de produtos](/modules/reference/bundles) se conectam ao carrinho e calculam o preço dos kits. Nada detecta que os dois estão ativos, então a loja deve escolher um.
- Os tipos de regra que um kit pode ter são gravados como linhas livres de tipo e valor, sem filtro para ampliá-los, então uma restrição que o montador ainda não implementa não pode ser acrescentada sem modificar o módulo.
- `track_inventory` é um indicador de cada kit, mas a sincronização roda para o módulo inteiro em um ciclo fixo de uma hora, então a disponibilidade pode ficar até uma hora atrás do estoque real.
- Não há uma ação de duplicar kit, então um kit parecido é montado do zero.
