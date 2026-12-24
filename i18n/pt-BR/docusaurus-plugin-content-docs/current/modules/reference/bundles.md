---
id: bundles
title: "Kits de produtos: fixos ou à escolha"
sidebar_label: "Kits de produtos"
description: "Um kit que é um produto por si só: um conjunto fixo ou uma seleção à escolha do cliente, com desconto percentual, fixo ou por item, e as linhas sempre juntas."
keywords:
  - woocommerce product bundles
  - mix and match
  - product kits
  - bundle discount
format: md
---
## Visão geral {#overview}

Kits de produtos vende vários produtos como uma só compra. Um kit é **fixo** (uma lista definida de produtos que o cliente compra junto) ou **de montar** (mix-and-match), em que o cliente escolhe a partir de um conjunto de produtos, até a quantidade que o kit define.

O desconto é definido no kit: uma porcentagem, um valor fixo ou uma redução por item. O conteúdo do kit tem o preço recalculado sempre que os totais do carrinho são calculados, então a economia acompanha os produtos, em vez de ser gravada uma vez só.

O carrinho trata um kit como um grupo: as linhas filhas ficam presas à linha principal, remover a principal remove as filhas, e o controle de quantidade do próprio kit vale para o grupo inteiro.

Ele serve para lojas que vendem kits, cestas e conjuntos de montar.

[Kits de produtos (avançado)](/modules/reference/bundles-enhanced) é o outro módulo de kits: nele, o cliente monta um kit sobre um produto existente, conferido por regras.

Um kit é um produto por si só. Para oferecer mais um item ao lado de um produto, abaixo do carrinho ou no pagamento, use [Funis de venda e upsell](/modules/reference/upsells).

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `bundles` |
| Nível | Premium |
| Chave de liberação | `bundles` |
| Aba de administração | `bundles` |
| Opção de ativação | `aiowc_module_enabled_bundles` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os padrões e agenda a sincronização do estoque.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central antes de chamá-lo.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_bun_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_quantity_editing` | `true` | Se o cliente pode mudar as quantidades dos itens dentro de um kit. |
| `default_pricing_type` | `per_item` | O tipo de desconto com que um kit novo começa. |
| `show_savings` | `true` | Se a economia aparece junto do preço do kit. |
| `min_discount_display` | `5` | A menor economia que vale a pena mostrar; abaixo disso, a economia não aparece. |

## Kits {#bundles}

| Campo | Significado |
| --- | --- |
| `title`, `slug`, `description` | O nome do kit e como ele é descrito. |
| `bundle_type` | `fixed` ou `mix_match`. |
| `discount_type` | `percentage`, `fixed` ou `per_item`. |
| `discount_value` | O valor aplicado, lido de acordo com o tipo de desconto. |
| `min_quantity`, `max_quantity` | Em um kit de montar, quantos itens precisam e podem ser escolhidos. `0` significa sem máximo. |
| `is_active` | Se o kit é oferecido. |

Cada item do kit indica um produto, opcionalmente uma variação, uma quantidade padrão, o próprio mínimo e máximo, uma substituição opcional do desconto por item e se o item é **opcional**: um item opcional pode ser deixado de fora do kit pelo cliente.

Em um kit de montar, o conjunto de produtos entre os quais o cliente pode escolher fica em uma tabela própria, separada da lista fixa de itens.

## Estoque {#stock}

A disponibilidade de um kit vem do conteúdo dele: o módulo tem um serviço de estoque que calcula o que de fato pode ser montado com os componentes, e uma tarefa em segundo plano mantém isso em dia com o estoque dos produtos. `woocommerce_check_cart_items` confere o carrinho de novo, então um kit cujo componente acabou depois de ir para o carrinho é barrado antes do pagamento.

## Tela de administração {#admin-screen}

A aba **Kits** lista os kits, com as páginas de produto escolhidas em **Exibir em** abaixo do nome de cada um, e cria, edita e exclui kits. As quatro configurações do módulo são editadas na mesma tela.

### Conteúdo do kit {#bundle-contents}

A caixa de diálogo do kit edita as configurações acima e mais duas seções.

**Conteúdo** é uma lista de até **50 itens**. Para cada item, você define:

- o produto, escolhido por uma busca enquanto você digita (no máximo 20 resultados, com uma linha dizendo quantos outros correspondem);
- uma variação, pedida só quando o produto é variável;
- a quantidade padrão, a mínima e a máxima, com mínima ≤ padrão ≤ máxima, e uma máxima de 0 significa sem limite;
- um desconto opcional do item, na unidade de desconto do kit; em branco, vale o desconto do kit;
- se o item é **opcional**.

Uma alça de arrastar reordena os itens; ela também move um item com as teclas de seta e anuncia a mudança. Remover um item oferece **Desfazer**, e uma linha mostra o preço do kit nas quantidades padrão.

**Exibir em** escolhe as páginas de produto que mostram a oferta do kit. Um link acrescenta as páginas dos produtos que já estão no kit.

### Verificações ao salvar {#checks-on-save}

Salvar roda todas as verificações e mostra um resumo clicável, com uma mensagem em cada campo que se atualiza à medida que você corrige. Um kit é recusado quando tem:

- nenhum item, ou um item cujo produto foi excluído ou é desconhecido;
- uma variação que pertence a outro produto;
- quantidades na ordem errada, ou um item obrigatório com mínimo 0;
- um desconto percentual acima de 100%, ou um desconto fixo de item acima do preço do item;
- a chave **Ativo** ligada e nenhuma página de produto em **Exibir em**.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`. Todas as rotas exigem `manage_woocommerce`, exceto a rota do carrinho.

| Método | Caminho | Finalidade |
| --- | --- | --- |
| GET | `/bundles` | Todos os kits. |
| POST | `/bundles` | Cria um kit. |
| GET | `/bundles/{id}` | Um kit, com os itens dele. |
| PATCH / PUT / POST | `/bundles/{id}` | Atualiza um kit. Os três verbos estão registrados. |
| DELETE | `/bundles/{id}` | Exclui um kit. |
| GET / PATCH / PUT / POST | `/bundles/{id}/contents` | Lê e grava os produtos de um kit. |
| GET | `/bundles/products/{id}/variations` | As variações de um produto. |
| GET | `/bundles/product-search` | Encontra produtos para colocar em um kit. |
| POST | `/bundles/{id}/items` | Acrescenta um item a um kit. |
| PATCH / PUT / POST | `/bundles/items/{id}` | Atualiza um item do kit. |
| DELETE | `/bundles/items/{id}` | Remove um item do kit. |
| GET / POST | `/bundles/settings` | Lê e grava as configurações do módulo. |
| POST | `/bundles/{id}/cart` | Coloca um kit configurado no carrinho. Nonce, com limite de requisições. |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `woocommerce_before_add_to_cart_form` / `_after_add_to_cart_form` | Desenha o montador de kits em volta do formulário de adicionar ao carrinho. |
| `woocommerce_before_calculate_totals` | Aplica o desconto do kit às linhas agrupadas. |
| `woocommerce_get_price_html` | Mostra o preço do kit e a economia, quando ela passa de `min_discount_display`. |
| `woocommerce_before_shop_loop_item_title` | Marca os kits na listagem da loja. |
| `woocommerce_cart_item_class` | Estiliza a linha principal e as filhas como um só grupo. |
| `woocommerce_cart_item_quantity` | Dá ao grupo um único controle de quantidade, respeitando `enable_quantity_editing`. |
| `woocommerce_cart_item_remove_link` / `_removed` | Remove o kit inteiro quando a linha principal é removida. |
| `woocommerce_check_cart_items` | Confere de novo se o kit ainda pode ser montado com o estoque disponível. |
| `woocommerce_get_item_data` | Lista o conteúdo do kit abaixo da linha do carrinho. |
| `woocommerce_checkout_create_order_line_item` | Grava a estrutura do kit no pedido. |
| `woocommerce_order_item_name`, `_display_meta_key`, `_hidden_order_itemmeta`, `_after_order_itemmeta` | Apresenta o kit no pedido sem expor as chaves meta internas dele. |

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_bundles` | O kit: título, slug, descrição, tipo e valor do desconto, quantidade mínima e máxima, tipo de kit, indicador de ativo. |
| `{prefix}aiowc_bundle_items` | O conteúdo: produto e variação, quantidade padrão, mínima e máxima, substituição do desconto, indicador de opcional, ordem de exibição. |
| `{prefix}aiowc_bundle_products` | O conjunto de onde um kit de montar tira os produtos. |

Esses nomes são deste módulo. O módulo separado [Kits de produtos (avançado)](/modules/reference/bundles-enhanced) mantém as próprias tabelas com outro prefixo, então os dois nunca compartilham uma linha.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_bundle_inventory_sync` | 6 horas | Põe a disponibilidade de cada kit de novo em dia com o estoque dos componentes. |

A tarefa roda no Action Scheduler.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |
| `aiowc_capture_error` | Um erro é capturado ao calcular o preço ou montar o kit. |

O módulo não oferece nenhum filtro para substituir o preço dos kits.

## Limites da licença {#entitlement-limits}

`bundles` é liberado por inteiro ou não é liberado, sem limite para o número de kits ou itens.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **O plugin traz dois módulos de kits, e os dois podem ficar ligados ao mesmo tempo.** Este e [Kits de produtos (avançado)](/modules/reference/bundles-enhanced) se conectam ao carrinho e calculam o preço dos kits, com tabelas separadas e telas de administração separadas. Nada detecta que os dois estão ativos nem concilia o comportamento deles, então a loja deve escolher um.
- A disponibilidade dos kits é atualizada em um ciclo de seis horas, e não quando o estoque dos componentes muda, então um kit pode aparecer como disponível por até seis horas depois que os componentes acabaram. É a nova conferência no carrinho que de fato impede uma venda acima do estoque.
- Não há filtro para o preço dos kits, então um desconto que os três tipos não conseguem expressar exige modificar o módulo.
- Excluir um kit não afeta os pedidos já feitos, que guardam a própria cópia da estrutura do kit.
