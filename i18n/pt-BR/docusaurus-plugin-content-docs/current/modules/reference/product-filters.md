---
id: product-filters
title: "Filtros de produto: o painel gratuito"
sidebar_label: "Filtros de produto"
description: "O painel de filtros do núcleo gratuito: preço, categoria, atributo, tag, avaliação e estoque, com contagem por opção, estado na URL e páginas filtradas fora do índice."
keywords:
  - woocommerce product filters
  - ajax filters
  - filter by attribute
  - faceted search
format: md
---
## Visão geral {#overview}

O módulo Filtros de produto permite que os clientes refinem a loja por preço, categoria, atributo, tag, avaliação e estoque. Ele é um dos oito módulos do núcleo gratuito.

Duas coisas o diferenciam de um simples widget de filtro. As **contagens de resultados** ao lado de cada opção são calculadas e guardadas em cache, então o cliente vê quantos produtos cada escolha deixaria antes de clicar. E o estado do filtro fica na **URL**, com um prefixo de parâmetro configurável, então uma visualização filtrada pode ser compartilhada, salva nos favoritos e aberta de novo.

Ele também toma uma posição clara em relação aos buscadores: as páginas filtradas **não são indexadas por padrão**, que é o padrão certo para evitar milhares de URLs quase duplicadas competindo com a página canônica da categoria.

É o mecanismo de filtragem do núcleo gratuito, disponível em todos os planos.

O módulo premium [Filtros de produto avançados](/modules/reference/filters-advanced) é outra ferramenta: conjuntos de filtros com nome, para colocar onde quiser, com análises do que os clientes filtram.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `product_filters` |
| Nível | **Free** — parte do núcleo gratuito |
| Chave de liberação | `product_filters` |
| Aba de administração | `product-filters` |
| Opção de ativação | `aiowc_module_enabled_product_filters` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as duas tabelas abaixo e agenda a tarefa de pré-aquecimento do cache.

`registerHooks()` não faz nenhuma verificação de licença própria; como o módulo é do nível gratuito, o bloqueio por liberação o libera em todos os planos.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_pf_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_on_shop` | `true` | Se os filtros aparecem na página principal da loja. |
| `enable_on_archives` | `true` | Se eles aparecem nas páginas de categoria e de tag. |
| `enable_ajax` | `true` | Se a filtragem atualiza a grade sem recarregar a página. |
| `seo_index_filtered` | `false` | Se as páginas filtradas podem ser indexadas. **Desligada por padrão.** |
| `cache_ttl` | `3600` | Por quanto tempo as contagens calculadas ficam em cache, em segundos. |
| `url_param_prefix` | `pf_` | O prefixo de todos os parâmetros de filtro na URL. |
| `debounce_delay` | `300` | Milissegundos de espera antes de aplicar uma mudança, para que arrastar um controle deslizante não dispare uma requisição por pixel. |
| `show_result_count` | `true` | Se a contagem aparece ao lado de cada opção. |
| `show_active_filters` | `true` | Se os filtros aplicados são listados acima dos resultados. |
| `scroll_to_results` | `true` | Se a página rola até a grade depois de filtrar. |

## Predefinições de filtro {#filter-presets}

Uma predefinição é uma configuração de filtros salva:

| Campo | Significado |
| --- | --- |
| `name`, `slug`, `description` | Como a predefinição se chama. |
| `context_type`, `context_value` | Onde ela vale: `global` por padrão, ou um contexto com nome. |
| `filters_config` | Quais filtros ela oferece, em JSON. |
| `display_config` | Como eles são apresentados, em JSON. |
| `status` | `draft` por padrão. **Uma predefinição nova só entra no ar depois de publicada.** |
| `priority` | Qual predefinição prevalece quando várias valem. |

## Cache e invalidação {#caching-and-invalidation}

As contagens custam caro, então são guardadas em cache com um hash de contexto e uma expiração, e pré-aquecidas por uma tarefa em segundo plano.

O cache também é **invalidado por eventos**, e não só pelo tempo: o módulo se liga a `woocommerce_new_product`, `woocommerce_update_product` e `woocommerce_delete_product`, além de `created_term`, `edited_term` e `delete_term`. Por isso, adicionar um produto ou renomear uma categoria descarta o cache afetado, em vez de deixar uma contagem desatualizada até ela expirar.

## Tratamento de SEO {#seo-handling}

Com `seo_index_filtered` desligado, que é o padrão, o módulo marca as páginas filtradas para que não sejam indexadas e mantém a URL canônica apontando para a página sem filtro. Ele se integra ao Yoast, quando presente, por `wpseo_canonical`, `wpseo_opengraph_url` e `wpseo_robots`, para que os dois não discordem sobre o que é uma URL filtrada.

## Tela de administração {#admin-screen}

A aba **Filtros de produto** gerencia as predefinições (criar, editar, duplicar, excluir), mostra uma visão geral, lista os atributos de produto disponíveis para filtrar, informa as estatísticas do cache e limpa o cache, e edita as dez configurações.

Ela também conta com um endpoint de **explicação da consulta**, que devolve a consulta gerada por uma combinação de filtros. É um diagnóstico de verdade: ele responde por que um filtro devolveu o que devolveu, em vez de deixar isso para adivinhação.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/product-filters/filter` | Os produtos que correspondem a uma combinação de filtros. | Pública, com limite de requisições | – |
| GET | `/product-filters/counts` | As contagens por opção de uma predefinição. | Pública, com limite de requisições | `preset_id` |
| GET | `/product-filters/price-range` | Os limites de preço do contexto atual. | Pública, com limite de requisições | – |
| GET / POST | `/product-filters/presets` | Lista e cria predefinições. | `manage_woocommerce` | `name` na criação |
| GET / PATCH / PUT / POST / DELETE | `/product-filters/presets/{id}` | Gerencia uma predefinição. | `manage_woocommerce` | `id` |
| POST | `/product-filters/presets/{id}/duplicate` | Copia uma predefinição. | `manage_woocommerce` | `id` |
| GET | `/product-filters/attributes` | Os atributos disponíveis para filtrar. | `manage_woocommerce` | – |
| GET | `/product-filters/overview` | Um resumo da configuração. | `manage_woocommerce` | – |
| GET | `/product-filters/cache/stats` | O tamanho do cache e as informações de acertos. | `manage_woocommerce` | – |
| POST | `/product-filters/cache/clear` | Esvazia o cache. | `manage_woocommerce` | – |
| GET | `/product-filters/debug/explain` | A consulta gerada por uma combinação de filtros. | `manage_woocommerce` | – |
| GET / PATCH / PUT / POST | `/product-filters/settings` | Lê e grava as configurações. | `manage_woocommerce` | – |

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `pre_get_posts` | Aplica os filtros à consulta de produtos. |
| `posts_request` | Usado pelo diagnóstico de explicação para capturar a consulta do jeito que foi montada. |
| `woocommerce_before_shop_loop` / `_after_shop_loop` | Mostra o painel de filtros e a lista de filtros ativos. |
| `woocommerce_new_product`, `_update_product`, `_delete_product` | Invalida os caches afetados. |
| `created_term`, `edited_term`, `delete_term` | Invalida os caches quando a taxonomia muda. |
| `wp_head`, `wpseo_canonical`, `wpseo_opengraph_url`, `wpseo_robots` | Mantém as páginas filtradas fora do índice. |
| `wp_enqueue_scripts` | Carrega os arquivos dos filtros. |

**Shortcodes** `[aiowc_product_filters]` mostra o painel de filtros, `[aiowc_filtered_products]`, a grade de resultados, e `[aiowc_active_filters]`, a lista do que está aplicado; assim, as três partes podem ser colocadas de forma independente em um layout personalizado.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_filter_presets` | As predefinições: nome, slug, descrição, contexto, configuração de filtros e de exibição em JSON, situação, prioridade, criador. |
| `{prefix}aiowc_filter_cache` | Contagens e resultados em cache: uma chave e um tipo de cache, o valor, um hash de contexto e uma expiração. |

## Tarefas em segundo plano {#background-jobs}

| Hook | O que faz |
| --- | --- |
| `aiowc_product_filters_cache_warmup` | Calcula as contagens com antecedência, para que o primeiro cliente não pague por elas. |

A tarefa roda no Action Scheduler.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |
| `aiowc_capture_error` | Um erro é capturado durante a filtragem. |

O módulo não oferece nenhum filtro para acrescentar um tipo de filtro próprio.

## Limites da licença {#entitlement-limits}

`product_filters` é liberado em todos os planos, inclusive o plano Free, sem limite para predefinições ou linhas de cache.

## Limitações conhecidas {#known-gaps}

- **Uma predefinição nova é criada como rascunho** e só entra no ar depois de publicada, o que é fácil de esquecer quando uma predefinição recém-criada não aparece na loja.
- **Três módulos se ligam a `pre_get_posts` para mudar a consulta de produtos**: este, [Filtros de produto avançados](/modules/reference/filters-advanced) e [Busca inteligente de produtos](/modules/reference/smart-search). Usar mais de um significa vários módulos reescrevendo a mesma consulta, e o resultado depende da ordem dos hooks. Uma loja deve escolher um módulo de filtragem e um módulo de busca.
- Não há filtro para acrescentar um tipo de filtro, então qualquer coisa além de preço, categoria, atributo, tag, avaliação e estoque exige modificar o módulo.
- O diagnóstico de explicação só existe pela API REST; nenhuma tela o apresenta.
