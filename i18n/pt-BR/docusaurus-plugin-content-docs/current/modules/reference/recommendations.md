---
id: recommendations
title: "Recomendações de produtos"
description: "Sugira produtos com base no que os compradores realmente fazem na loja: interações registradas e pontuações recalculadas em horários agendados, e não listas escolhidas à mão."
keywords:
  - woocommerce recommendations
  - related products
  - behavioural scoring
  - cross-sell
format: md
---
## Objetivo {#goal}

Sugerir produtos que um comprador provavelmente vai querer, com base no que os compradores realmente fazem na
loja, e não em listas de upsell escolhidas à mão. As interações são registradas, as pontuações são
recalculadas em horários agendados, e três estratégias são combinadas em uma única classificação.

## Nível e liberação {#tier-and-entitlement}

| Campo | Valor |
| --- | --- |
| Nível | Premium |
| Chave de liberação | `recommendations` |
| Aba de administração | `recommendations` |
| Chave do módulo | `recommendations` |
| Prefixo das configurações | `aiowc_rec_` |

`registerHooks()` se protege duas vezes: retorna antes do fim se a licença não permite o módulo e, de novo, se
`enable_recommendations` está desligado. A verificação do próprio registro, de módulo ativado e liberado, vem
antes das duas.

## Como a classificação funciona {#how-the-ranking-works}

Três serviços geram pontuações, que `Service/RecommendationEngine.php` combina por peso e filtra por uma
pontuação mínima:

| Estratégia | Serviço | Base |
| --- | --- | --- |
| Colaborativa | `CollaborativeFilteringService` | Produtos com que interagiram os compradores que interagiram com este |
| Baseada em conteúdo | `ContentBasedService` | Atributos do produto e taxonomias em comum |
| Em alta | `TrendingAnalysisService` | O volume de interações nas últimas 24 horas |

De cada estratégia são pedidos três vezes mais candidatos do que o solicitado, os resultados são combinados
por peso, tudo o que fica abaixo de `min_score_threshold` é descartado, e o resultado combinado fica em cache
por `cache_duration` segundos.

## Configurações {#settings}

Lidas por `ModuleSettings`, com o prefixo `aiowc_rec_`; os padrões ficam em
`RecommendationsModule::DEFAULTS`. Elas são lidas e gravadas por `/recommendations/settings`
(só para administradores).

| Configuração | Padrão | Significado | Usada |
| --- | --- | --- | --- |
| `enable_recommendations` | `true` | A chave geral; desligada, nenhum hook é registrado | Sim |
| `collaborative_weight` | `40` | O peso da pontuação colaborativa | Sim |
| `content_based_weight` | `30` | O peso da pontuação baseada em conteúdo | Sim |
| `trending_weight` | `30` | O peso da pontuação de produtos em alta | Sim |
| `min_score_threshold` | `0.3` | A pontuação combinada abaixo da qual um candidato é descartado | Sim |
| `cache_duration` | `3600` | Por quantos segundos um resultado combinado fica em cache | Sim |
| `interaction_days` | `90` | A idade a partir da qual as linhas de interação são apagadas | Sim: repassada à tarefa de limpeza |
| `show_on_product_page` | `true` | Se as faixas da página do produto aparecem | Sim: decide se o hook chega a ser acrescentado |
| `show_on_cart` | `true` | Se as vendas cruzadas do carrinho aparecem | Sim: decide se o hook chega a ser acrescentado |
| `max_recommendations` | `8` | O tamanho da lista nos shortcodes | Sim: quando um shortcode não informa `limit`; a faixa da página do produto continua usando `8` |

## Tela de administração {#admin-screen}

Aba de administração `recommendations`. Ela lê os endpoints de produtos em alta e de recomendações por produto e
oferece a ação de atualização manual.

## Esquema do banco de dados {#database-schema}

Criadas por `Schema/RecommendationsSchema.php` na versão de esquema `1.0.0`.

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_recommendation_views` | As visualizações de produto que alimentam as estratégias |
| `{prefix}aiowc_recommendation_interactions` | As interações de outros tipos, inclusive compras |
| `{prefix}aiowc_recommendation_scores` | As pontuações gravadas pela tarefa de recálculo |
| `{prefix}aiowc_recommendation_cache` | Os resultados combinados em cache, identificados pelo algoritmo |

## Endpoints REST {#rest-endpoints}

Namespace `aiowc/v1`. Todas as respostas usam o envelope compartilhado.

| Método | Caminho | Finalidade | Argumentos obrigatórios | Permissão |
| --- | --- | --- | --- | --- |
| GET | `/recommendations/{product_id}` | As recomendações para um produto, até `limit` | `product_id` | Leitura pública, com limite de requisições |
| GET | `/recommendations/personalized` | As recomendações para quem chama, até `limit` | — | Leitura pública, com limite de requisições |
| GET | `/recommendations/trending` | Os produtos em alta, até `limit` | — | Leitura pública, com limite de requisições |
| POST | `/recommendations/track` | Registra uma interação do `type` informado | `product_id`, `type` | Verificação de gravação pública |
| POST | `/recommendations/refresh` | Recalcula as pontuações agora | — | Gerenciar |
| GET / POST / PUT / PATCH | `/recommendations/settings` | Lê e grava as configurações acima | — | Gerenciar |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | Prioridade | Efeito |
| --- | --- | --- |
| `woocommerce_after_single_product_summary` | 15 | Mostra duas faixas, “Frequently bought together” e “You may also like”, e registra uma visualização. Só é acrescentado quando `show_on_product_page` está ligado |
| `woocommerce_cart_collaterals` | 20 | Mostra as vendas cruzadas no carrinho. Só é acrescentado quando `show_on_cart` está ligado |
| `woocommerce_order_status_completed` | 10 | Registra uma interação `purchase` para os produtos do pedido |

### Shortcodes {#shortcodes}

| Shortcode | Finalidade |
| --- | --- |
| `[aiowc_recommendations]` | Mostra uma faixa de recomendações |
| `[aiowc_trending]` | Mostra a faixa de produtos em alta |

### Bloco {#block}

`empora/recommendations` (**Recomendações de produtos**, na categoria de blocos do WooCommerce) é renderizado
no servidor pelos renderizadores dos shortcodes. Atributos:

| Atributo | Padrão | Significado |
| --- | --- | --- |
| `source` | `trending` | `trending` mostra a faixa de produtos em alta; `product` mostra as recomendações relacionadas a um produto. |
| `productId` | `0` | O produto para `source: product`. `0` usa o produto que está sendo visto em uma página de produto. |
| `count` | `4` | Quantos produtos, limitado entre 1 e 12. |

Os dois shortcodes continuam existindo.

## Tarefas em segundo plano {#background-jobs}

As três rodam no agendador de cron do WordPress.

| Hook | Agenda | Finalidade |
| --- | --- | --- |
| `aiowc_recommendations_calculate` | A cada 6 horas, pelo intervalo personalizado `aiowc_every_6_hours` que a tarefa registra | Recalcula as pontuações com base nos últimos 90 dias de histórico |
| `aiowc_trending_update` | De hora em hora | Recalcula a lista de produtos em alta em uma janela de 24 horas, normaliza as pontuações e as guarda em cache por uma hora |
| `aiowc_recommendations_cleanup` | Diária | Apaga as linhas de interação com mais de `interaction_days` dias |

A janela de 90 dias de histórico usada pela tarefa de recálculo é uma constante na própria tarefa, separada da
configuração `interaction_days` que a tarefa de limpeza usa.

## Limites da licença {#entitlement-limits}

A liberação `recommendations` controla o módulo, e `registerHooks()` a confere de novo antes de fazer qualquer
coisa. Não há nenhuma cota implementada para interações registradas ou recomendações geradas.

## Documentação relacionada {#related-documentation}

- [Arquitetura dos módulos](/reference/architecture)
