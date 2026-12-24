---
id: filters-advanced
title: "Filtros de produto avançados"
description: "Conjuntos de filtros com nome, colocados como widget ou shortcode ou buscados pelo slug, com análises que registram quais filtros os clientes usam e o que eles retornam."
keywords:
  - woocommerce advanced filters
  - filter widget
  - filter analytics
  - filter sets
format: md
---
## Visão geral {#overview}

O módulo Filtros de produto avançados é o módulo premium de filtragem. Um **conjunto de filtros** é uma configuração de filtros com nome e slug próprios, que pode ser colocada em uma barra lateral como widget, inserida com um shortcode ou buscada pelo slug em uma rota pública, para uma loja personalizada.

O que o diferencia são as **análises**: cada filtro que um cliente aplica é registrado com o número de resultados que ele produziu, e cada busca é registrada junto. Isso responde a perguntas que um painel de filtros sozinho não responde: quais filtros as pessoas realmente usam e quais combinações não retornam nada.

Os dados registrados são apagados conforme uma configuração de retenção, em vez de ficarem guardados para sempre.

Ele serve para lojas que querem aprender com a forma como o catálogo delas é navegado.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `filters-advanced` |
| Nível | Premium |
| Chave de liberação | `filters-advanced` |
| Aba de administração | `filters-advanced` |
| Opção de ativação | `aiowc_module_enabled_filters-advanced` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda as duas tarefas.

`registerHooks()` retorna antes do fim em dois pontos: quando a licença não libera `filters-advanced` e, de novo, quando `enable_filters` está desligado. Assim, desligar essa configuração tira da requisição, por completo, as rotas REST e todos os hooks.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_flt_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_filters` | `true` | Chave geral. Desligada, não há hooks, nem rotas, nem interface de filtros. |
| `mobile_as_dropdown` | `true` | Se o painel vira uma lista suspensa em telas pequenas. |
| `enable_ajax` | `true` | Se a filtragem atualiza a grade sem recarregar a página. |
| `analytics_retention` | `90` | Quantos dias de registros de filtros e buscas são mantidos. |
| `count_cache_ttl` | `3600` | Por quanto tempo as contagens das opções ficam em cache, em segundos. |

## Conjuntos de filtros {#filter-sets}

| Campo | Significado |
| --- | --- |
| `name` | O nome do conjunto. |
| `slug` | O identificador estável dele, que a loja usa para buscá-lo. |
| `config` | Quais filtros ele oferece e como eles são apresentados. |
| `placement` | Onde ele deve aparecer. O padrão é `sidebar`. |
| `is_active` | Se o conjunto é oferecido. |

Um conjunto pode ser lido **publicamente pelo slug**, e é isso que permite que uma loja com tema próprio ou headless monte o próprio painel a partir da mesma configuração que o widget usa.

## Análises {#analytics}

Duas coisas são registradas, cada uma com a sessão e, quando o cliente está logado, o usuário:

- **Uso de filtros**: o conjunto, o tipo e o valor do filtro aplicado e o número de resultados que ele produziu.
- **Buscas**: o termo digitado e quantos resultados ele retornou.

O número de resultados é a parte útil. Um filtro muito usado que não retorna nada é um problema do catálogo, e são esses dados que mostram isso.

Nos dois casos, a tarefa de limpeza apaga o que passar de `analytics_retention` dias.

## Tela de administração {#admin-screen}

A aba **Filtros avançados** gerencia os conjuntos de filtros e apresenta as análises: quais filtros são usados e o que eles retornam.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/filters/sets` | Os conjuntos de filtros ativos. | Pública, com limite de requisições | – |
| GET | `/filters/sets/{slug}` | Um conjunto pelo slug, para a loja montar. | Pública, com limite de requisições | `slug` |
| GET | `/filters/sets/all` | Todos os conjuntos, inclusive os inativos. | `manage_woocommerce` | – |
| POST | `/filters/sets` | Cria um conjunto. | `manage_woocommerce` | `name` |
| PATCH | `/filters/sets/{id}` | Atualiza um conjunto. | `manage_woocommerce` | – |
| DELETE | `/filters/sets/{id}` | Exclui um conjunto. | `manage_woocommerce` | `id` |
| GET | `/filters/analytics` | Por quais filtros e termos os clientes filtraram e buscaram. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/filters/settings` | Lê e grava as configurações do módulo. | `manage_woocommerce` | – |
| GET | `/products/filter` | Os produtos que correspondem a uma combinação de filtros. | Pública, com limite de requisições | – |

Repare que `/filters/sets` e `/filters/sets/all` são duas rotas diferentes, com duas permissões diferentes: a pública devolve só os conjuntos ativos, e a do administrador devolve tudo.

`GET /products/filter` fica no nível mais alto do namespace, e não dentro de `/filters/`, para não colidir com o `/product-filters/filter` do módulo [Filtros de produto](/modules/reference/product-filters).

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `pre_get_posts` | Aplica os filtros à consulta de produtos. |
| `widgets_init` | Registra o widget de filtros. |
| `wp_enqueue_scripts` | Carrega os arquivos dos filtros. |

O **shortcode** `[aiowc_filters]` mostra um conjunto de filtros em qualquer página.

É uma superfície de hooks bem mais estreita que a do módulo gratuito [Filtros de produto](/modules/reference/product-filters), que também mostra os filtros na listagem da loja, invalida os caches quando produtos e termos mudam e cuida do SEO das páginas filtradas. Este módulo não faz nada disso.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_filter_sets` | Os conjuntos: nome, slug, configuração, posição, indicador de ativo. |
| `{prefix}aiowc_filter_usage` | Uma linha por filtro aplicado: o conjunto, o tipo e o valor do filtro, o número de resultados, a sessão e o usuário. |
| `{prefix}aiowc_search_queries` | Uma linha por busca: o termo, o número de resultados, a sessão e o usuário. |

`aiowc_search_queries` é a tabela deste módulo. O módulo separado [Busca inteligente de produtos](/modules/reference/smart-search) mantém o próprio registro de buscas em `aiowc_smart_search_queries`, então os dois não compartilham linhas, mas registram coisas que se sobrepõem.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_filters_update_counts` | de hora em hora | Atualiza as contagens das opções em cache. |
| `aiowc_filters_cleanup` | diário | Apaga as linhas de uso e de buscas que passaram de `analytics_retention`. |

As duas rodam no WP-Cron, agendadas pela primeira vez uma hora depois de o módulo ser ativado.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

O módulo não dispara nenhum evento de filtro ou de análise, então uma integração não consegue ver um filtro sendo aplicado na hora em que isso acontece; ela só pode ler o histórico registrado.

## Limites da licença {#entitlement-limits}

`filters-advanced` é liberado por inteiro ou não é liberado, sem limite para o número de conjuntos ou de linhas registradas. O período de retenção é uma configuração da loja.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **As contagens ficam em cache por tempo, sem invalidação por evento.** Ao contrário do módulo gratuito [Filtros de produto](/modules/reference/product-filters), este não descarta o cache quando um produto ou uma categoria muda, então uma contagem pode ficar errada por até `count_cache_ttl` depois que o catálogo muda.
- **Este módulo não faz nada pelo SEO das páginas filtradas.** O módulo gratuito as marca como não indexáveis por padrão; este não, então uma loja que usa só este módulo pode expor aos robôs de busca um grande número de URLs filtradas.
- **Três módulos se ligam a `pre_get_posts` para mudar a consulta de produtos**: este, [Filtros de produto](/modules/reference/product-filters) e [Busca inteligente de produtos](/modules/reference/smart-search). Usar mais de um significa ter vários módulos reescrevendo a mesma consulta. Uma loja deve escolher um.
- O uso de filtros é registrado com um id de sessão e, quando o cliente está logado, um id de usuário. São dados de comportamento sobre clientes identificáveis, guardados por 90 dias por padrão, e isso deve constar no aviso de privacidade da loja.
- Não há exportação das análises, então os dados só podem ser vistos na tela de administração.
