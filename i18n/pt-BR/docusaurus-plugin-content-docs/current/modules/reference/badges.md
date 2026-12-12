---
id: badges
title: "Selos e etiquetas de produto"
description: "Mostre etiquetas de promoção, de novidade e de sem estoque sobre as imagens dos produtos, colocadas à mão ou por regras que uma tarefa em segundo plano reavalia em todo o catálogo."
keywords:
  - woocommerce product badges
  - sale labels
  - product ribbons
  - badge rules
format: md
---
## Visão geral {#overview}

O módulo Selos mostra uma pequena etiqueta sobre a imagem de um produto: “Promoção”, “Novo”, “Esgotado” e qualquer outra que a loja definir. Um selo pode ser ligado a um produto à mão ou automaticamente, por regras que uma tarefa em segundo plano reavalia em todo o catálogo.

Ele serve para lojas que querem marcar produtos na listagem da loja e na página do produto sem editar um template do tema.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `badges` |
| Nível | Premium |
| Chave de liberação | `badges` |
| Aba de administração | `badges`, em **Preços e promoções** |
| Opção de ativação | `aiowc_module_enabled_badges` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os padrões e agenda a tarefa de avaliação das regras. Desativá-lo cancela o agendamento da tarefa.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_bdg_settings`; as opções antigas separadas por chave, `aiowc_bdg_<key>`, são migradas na primeira leitura.

| Nome na API | Chave armazenada | Padrão | Significado |
| --- | --- | --- | --- |
| `enableOnShop` | `enable_on_shop` | `true` | Mostra os selos nas listagens da loja e das categorias. |
| `enableOnSingle` | `enable_on_single` | `true` | Mostra os selos na página individual do produto. |
| `maxBadgesPerProduct` | `max_badges_per_product` | `3` | Limite de quantos selos são mostrados em um mesmo produto. |
| `defaultPosition` | `default_position` | `top_left` | Canto que um selo ocupa quando não tem um canto próprio. |
| `newProductDays` | `new_product_days` | `30` | Idade abaixo da qual a condição de regra `new` considera um produto novo. |

As duas configurações de exibição são lidas uma vez só, quando os hooks são registrados: desligar `enableOnShop` ou `enableOnSingle` faz com que o handler correspondente nem seja construído naquela requisição.

## Tela de administração {#admin-screen}

A aba **Selos** é provisória. Ela mostra um título, um botão “Adicionar selo” e uma tabela de uma linha com um selo de exemplo, “Hot Sale”. Nenhum dos controles está ligado a uma requisição, e a página não chama nenhum endpoint: as rotas de selos, regras e atribuições abaixo só podem ser alcançadas chamando a API diretamente.

## Registros de selo {#badge-records}

Uma linha de selo traz o título, um tipo (`text` por padrão), o texto a mostrar, a cor de fundo e a do texto, o tamanho da fonte, o arredondamento da borda, a posição, uma URL de imagem opcional, um SVG embutido opcional e uma classe CSS opcional. As cores padrão são fundo vermelho com texto branco.

## Regras {#rules}

Uma regra liga um selo a todos os produtos que atendem a uma condição. O mecanismo de regras entende oito tipos de condição, e qualquer outro tipo resulta em nenhuma correspondência:

| Tipo de condição | Compara com |
| --- | --- |
| `on_sale` | O produto estar em promoção. |
| `new` | Data de publicação dentro de `newProductDays`. |
| `featured` | O indicador de destaque do WooCommerce. |
| `stock_status` | A situação do estoque. |
| `price_range` | O preço em relação ao valor da regra. |
| `category` | A categoria do produto. |
| `tag` | A tag do produto. |
| `custom_field` | Um valor de meta do produto, pelo nome. |

Cada regra tem um operador e uma prioridade, além do tipo de condição e do valor.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e exigem `manage_woocommerce` (mais um nonce REST nas requisições autenticadas por cookie), exceto a leitura por produto, que é aberta e limitada a 120 requisições por minuto.

| Método | Caminho | Finalidade | Argumentos obrigatórios |
| --- | --- | --- | --- |
| GET | `/badges` | Lista os selos. | – |
| POST | `/badges` | Cria um selo; aceita `title`, `type`, `text`, `position`. | `title` |
| GET | `/badges/{id}` | Lê um selo. | `id` |
| PUT / PATCH / POST | `/badges/{id}` | Atualiza um selo. | `id` |
| DELETE | `/badges/{id}` | Exclui um selo. | `id` |
| GET | `/badges/overview` | Contagens para a visão geral da administração. | – |
| GET | `/badges/settings` | Lê as configurações acima. | – |
| PUT / PATCH / POST | `/badges/settings` | Atualiza as configurações acima. | – |
| POST | `/badges/{badge_id}/assign` | Liga um selo a um produto. | `badge_id`, `product_id` |
| POST | `/badges/{badge_id}/unassign` | Remove um selo de um produto. | `badge_id`, `product_id` |
| GET | `/badges/{badge_id}/rules` | Lista as regras de um selo. | `badge_id` |
| POST | `/badges/{badge_id}/rules` | Cria uma regra; aceita `condition_value`, `operator`, `priority`. | `badge_id`, `condition_type` |
| PUT / PATCH / POST | `/badges/rules/{rule_id}` | Atualiza uma regra. | `rule_id` |
| DELETE | `/badges/rules/{rule_id}` | Exclui uma regra. | `rule_id` |
| GET | `/badges/product/{product_id}` | Os selos que valem agora para um produto. Leitura aberta, com limite de requisições. | `product_id` |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | O que o módulo faz |
| --- | --- | --- |
| `woocommerce_before_shop_loop_item_title` | 9 | Mostra os selos do produto na listagem (só quando `enableOnShop` está ligado). |
| `woocommerce_sale_flash` | 10 | Filtra o selo de promoção do próprio WooCommerce. |
| `woocommerce_before_single_product_summary` | 9 | Mostra os selos do produto na página do produto (só quando `enableOnSingle` está ligado). |
| `wp_enqueue_scripts` | 10 | Carrega a folha de estilos dos selos. |
| `wp_head` | 99 | Gera o CSS embutido de cada selo. |

Os handlers do front-end são ignorados por completo dentro do `wp-admin`.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_badges` | Definições de selo: texto, cores, tamanho, arredondamento, posição, imagem ou SVG, classe. |
| `{prefix}aiowc_badge_rules` | Regras: tipo de condição, valor, operador e prioridade de cada selo. |
| `{prefix}aiowc_badge_assignments` | Ligações diretas entre selo e produto. |

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | Grupo | O que faz |
| --- | --- | --- | --- |
| `aiowc_badge_rule_evaluate` | 6 horas | `aiowc-badges` | Reavalia todas as regras em todo o catálogo e atualiza as atribuições. |

## Limites da licença {#entitlement-limits}

`badges` é liberado por inteiro ou não é liberado. A licença não limita o número de selos, regras ou atribuições; o único limite numérico é `maxBadgesPerProduct`, que é uma configuração da loja, e não da licença.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente.
