---
id: bulk-edit
title: "Edição de produtos em massa"
description: "Mude preços, estoque, dimensões, visibilidade e taxonomias de muitos produtos de uma vez, com uma tabela de histórico que permite desfazer uma execução."
keywords:
  - woocommerce bulk edit
  - bulk price change
  - batch product update
  - revert bulk edit
format: md
---
## Visão geral {#overview}

O módulo Edição em massa muda muitos produtos em uma única operação: preços, estoque, dimensões, visibilidade, taxonomias e configurações de imposto. Ele registra cada execução em uma tabela de histórico com os valores anteriores, para que uma execução possa ser desfeita dentro de uma janela de retenção, e pode salvar um conjunto de mudanças como uma predefinição reutilizável.

Ele serve para lojas que fazem mudanças no catálogo inteiro (um reajuste de preço de temporada, uma redefinição de estoque, uma correção de classe de entrega) que, de outro jeito, seriam feitas produto por produto.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `bulk_edit` |
| Nível | Premium |
| Chave de liberação | `bulk_edit` |
| Aba de administração | `bulk-edit`, em **Operações** |
| Opção de ativação | `aiowc_module_enabled_bulk_edit` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo e grava a linha de configurações.

## Configurações {#settings}

Gravadas em uma única linha de opção, `aiowc_be_settings`, escrita uma vez na ativação se ainda não existir. Este módulo grava a linha diretamente, e não pelo helper de configurações compartilhado, então não há opções antigas separadas por chave para migrar.

| Chave | Padrão | Significado |
| --- | --- | --- |
| `max_products_per_edit` | `500` | Uma execução com mais ids de produto que isso é recusada com `too_many_products`. |
| `enable_undo` | `true` | Se os valores anteriores são capturados antes de uma execução e se desfazer é permitido. |
| `undo_retention_days` | `30` | Idade a partir da qual uma execução aplicada não pode mais ser desfeita. |
| `editable_fields` | os 20 campos abaixo | Os campos que a rota de configurações informa como editáveis. |

## Campos editáveis {#editable-fields}

`regular_price`, `sale_price`, `stock_quantity`, `stock_status`, `manage_stock`, `weight`, `length`, `width`, `height`, `status`, `catalog_visibility`, `featured`, `categories`, `tags`, `sku`, `backorders`, `sold_individually`, `tax_status`, `tax_class`, `shipping_class`.

Os campos numéricos aceitam uma operação, e não só um valor literal. Os preços aceitam `set`, `increase_fixed`, `decrease_fixed`, `increase_percent` e `decrease_percent`; a quantidade em estoque aceita `set`, `increase` e `decrease`.

## Tela de administração {#admin-screen}

A aba **Edição em massa** é provisória. Ela mostra um título, um botão “Aplicar alterações em massa” e uma tabela de exemplo de uma linha. Nenhum controle dela está ligado a uma requisição e a página não chama nenhum endpoint, então as rotas abaixo só podem ser alcançadas chamando a API diretamente.

## Como uma execução funciona {#how-a-run-behaves}

`POST /bulk-edit/apply` roda de forma síncrona, dentro da requisição. Na ordem, ele: recusa uma lista de produtos vazia ou um conjunto de mudanças vazio; valida as mudanças; recusa uma lista maior que `max_products_per_edit`; captura o valor atual de cada campo alterado em todos os produtos, quando desfazer está ligado; grava uma linha de histórico `pending` com os campos, os ids dos produtos e os valores capturados; e então aplica as mudanças produto por produto, juntando os erros de cada produto em vez de abortar.

Desfazer lê a linha de histórico e recusa quando o recurso de desfazer está desativado, quando a linha não está `applied` ou quando a linha é mais antiga que `undo_retention_days`; fora isso, grava de volta os valores capturados.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e exigem `manage_woocommerce`, mais um nonce REST nas requisições autenticadas por cookie. Ao contrário da maioria dos módulos daqui, estas rotas devolvem o conteúdo diretamente, sem o envelope de resposta compartilhado.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| POST | `/bulk-edit/apply` | Aplica um conjunto de mudanças. O corpo leva `productIds`, `changes` e um `presetId` opcional. | – |
| POST | `/bulk-edit/products` | Lista os produtos que atendem a um conjunto de filtros. O corpo leva `filters`, `limit` (padrão 50) e `offset`. | – |
| GET | `/bulk-edit/filter-options` | Os valores disponíveis para montar um filtro. | – |
| GET | `/bulk-edit/editable-fields` | Os campos que uma execução pode mudar. | – |
| GET | `/bulk-edit/history` | Execuções anteriores; aceita `limit`, `offset`, `status`. | – |
| POST | `/bulk-edit/undo/{id}` | Desfaz uma execução aplicada. | `id` |
| GET | `/bulk-edit/presets` | Lista as predefinições salvas; aceita `search`. | – |
| POST | `/bulk-edit/presets` | Cria uma predefinição. | – |
| GET | `/bulk-edit/presets/{id}` | Lê uma predefinição. | `id` |
| PATCH | `/bulk-edit/presets/{id}` | Atualiza uma predefinição. | `id` |
| DELETE | `/bulk-edit/presets/{id}` | Exclui uma predefinição. | `id` |
| GET | `/bulk-edit/settings` | Lê as configurações acima. | – |
| POST | `/bulk-edit/settings` | Atualiza as configurações acima. | – |

## Integração com o WooCommerce {#woocommerce-integration}

O módulo não registra nenhum hook na loja, nenhum shortcode e nenhum bloco. Toda gravação de produto passa pela API `WC_Product` (`wc_get_product()` e os setters do produto), então as mudanças respeitam a camada de dados do próprio WooCommerce.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_bulk_edit_presets` | Conjuntos de mudanças salvos. |
| `{prefix}aiowc_bulk_edit_history` | Uma linha por execução: predefinição, usuário, quantidade de produtos, os campos alterados, os ids dos produtos, os valores anteriores capturados e a situação da execução. |

## Tarefas em segundo plano {#background-jobs}

`BulkApplyJob` existe e escuta `aiowc_be_bulk_apply` (lote de 50), mas nada o agenda: ninguém chama `BulkApplyJob::schedule()`, e a rota de aplicação faz o trabalho ali mesmo. Nesta versão, toda edição em massa roda na requisição que a iniciou, e é isso que `max_products_per_edit` protege.

## Limites da licença {#entitlement-limits}

`bulk_edit` é liberado por inteiro ou não é liberado, sem cota do lado da licença. O tamanho de uma execução é limitado por `max_products_per_edit`, uma configuração da loja.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando; fora isso, informa que está funcionando normalmente.
