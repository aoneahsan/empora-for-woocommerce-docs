---
id: search
title: "Busca AJAX em tempo real"
description: "Troque a busca do WooCommerce por resultados em tempo real do índice do próprio módulo, com sinônimos, tolerância a erros de digitação, pesos e análise de cliques."
keywords:
  - woocommerce ajax search
  - live product search
  - search synonyms
  - fuzzy search
format: md
---
## Visão geral {#overview}

Busca AJAX em tempo real troca a caixa de busca do WooCommerce por uma que responde enquanto o cliente digita. Os resultados vêm da **tabela de índice própria** do módulo, e não de uma consulta `LIKE` nos posts, então a correspondência é rápida e o índice pode receber pesos.

Três coisas tornam a correspondência melhor que uma busca simples. O índice guarda título, conteúdo, SKU e termos separadamente, então a loja pode decidir onde buscar. Os **sinônimos** ligam um termo que o cliente digita aos termos que o catálogo usa. E a **correspondência aproximada** tolera um erro de digitação, com um limite configurável.

As buscas são registradas com o número de resultados, e um clique em um resultado é registrado junto à busca que o gerou. É isso que permite responder “o que as pessoas buscaram e se encontraram”.

Ele serve para lojas com um catálogo grande demais para se encontrar algo só navegando.

Ele substitui o campo de busca. A [Busca inteligente de produtos](/modules/reference/smart-search) é o outro módulo de busca: mantém o campo do seu tema e acrescenta sugestões e buscas em alta.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `search` |
| Nível | Premium |
| Chave de liberação | `search` |
| Aba de administração | `search` |
| Opção de ativação | `aiowc_module_enabled_search` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo e agenda as tarefas de reconstrução do índice e de limpeza do registro.

`registerHooks()` não faz nenhuma verificação de licença própria; o registro de módulos aplica o bloqueio por liberação de forma central antes de chamá-lo.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_als_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `min_chars` | `2` | Quantos caracteres são necessários antes de uma busca ser feita. |
| `max_results` | `10` | Quantos resultados a lista suspensa mostra. |
| `search_in` | `title,content,sku` | Em quais campos indexados a busca é feita, como uma lista separada por vírgulas. |
| `fuzzy_enabled` | `true` | Se um termo quase igual ainda corresponde. |
| `fuzzy_threshold` | `70` | O quanto um termo quase igual precisa se aproximar, como percentual de semelhança. |
| `debounce_ms` | `300` | Milissegundos de espera depois de uma tecla antes de buscar. |
| `show_images` | `true` | Se os resultados mostram uma imagem do produto. |
| `show_prices` | `true` | Se os resultados mostram um preço. |
| `show_categories` | `true` | Se os resultados mostram a categoria do produto. |

`search_in` é a configuração que vale entender: tirar `content` deixa a busca bem mais rigorosa e, em geral, mais precisa, porque uma palavra que aparece em qualquer ponto de uma descrição longa deixa de contar como correspondência.

## O índice {#the-index}

Cada linha indexada guarda o tipo e o id do objeto, o título, o conteúdo, o SKU e os termos dele, e um **peso**, para que um produto possa subir ou descer nos resultados sem mudar o conteúdo.

A correspondência usa o próprio **índice de texto completo** do MySQL, no modo booleano, e os resultados são ordenados pela pontuação de relevância do texto completo **multiplicada pelo peso da linha**. A busca por SKU e a busca por título são feitas como consultas separadas, por prefixo e por trecho, para que um cliente que digita um código de peça não dependa da relevância por palavras. Isso significa que o módulo precisa de um banco de dados cujo mecanismo de armazenamento aceite indexação de texto completo na tabela de índice.

O índice é mantido aos poucos: o módulo se liga a `woocommerce_new_product`, `woocommerce_update_product`, `woocommerce_trash_product` e `before_delete_post`, então um produto editado na administração é indexado de novo na hora, sem esperar a tarefa de reconstrução. A tarefa é a rede de segurança, e não o mecanismo.

## Sinônimos {#synonyms}

Uma linha de sinônimo liga um termo a uma lista de alternativas, guardada em JSON. É assim que “geladeira” encontra “refrigerador”, ou que a palavra do cliente para um produto encontra a do fabricante. Os sinônimos são gerenciados por rotas próprias.

## Análise das buscas {#search-analytics}

Cada busca grava uma linha com o termo buscado, o número de resultados, a sessão e, quando há login, o usuário. Depois, `POST /search/click` registra qual produto foi aberto a partir daquela busca, ligando o resultado à consulta.

Uma busca com resultados em que ninguém clica é um problema diferente de uma busca sem resultados, e aqui dá para distinguir os dois.

## Tela de administração {#admin-screen}

A aba **Busca** mostra uma visão geral e a análise das buscas, gerencia os sinônimos, informa as estatísticas do índice, dispara uma reconstrução e edita as nove configurações.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/search` | Busca no índice (`q`). | Pública, com limite de requisições | `q` |
| GET | `/search/suggestions` | Sugestões para uma busca incompleta. | Pública, com limite de requisições | – |
| POST | `/search/click` | Registra qual resultado foi aberto. | Pública, com limite de requisições | `log_id`, `product_id` |
| GET | `/search/analytics` | Termos buscados, contagens e cliques. | `manage_woocommerce` | – |
| GET | `/search/overview` | Um resumo da atividade de busca. | `manage_woocommerce` | – |
| GET | `/search/index/stats` | O tamanho do índice e quão atualizado ele está. | `manage_woocommerce` | – |
| POST | `/search/index/rebuild` | Reconstrói o índice agora. | `manage_woocommerce` | – |
| GET | `/search/synonyms` | Todos os sinônimos. | `manage_woocommerce` | – |
| POST | `/search/synonyms` | Acrescenta um sinônimo. | `manage_woocommerce` | `term`, `synonyms` |
| DELETE | `/search/synonyms/{id}` | Remove um sinônimo. | `manage_woocommerce` | `id` |
| GET / PATCH / PUT / POST | `/search/settings` | Lê e grava as configurações. | `manage_woocommerce` | – |

`/search/click` é uma gravação pública, o que é incomum, mas necessário: o clique acontece no navegador do cliente e leva só um id de registro e um id de produto.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `get_search_form`, `get_product_search_form` | Troca o formulário de busca pelo de busca em tempo real. |
| `woocommerce_before_shop_loop` | Mostra a caixa de busca acima do catálogo. |
| `woocommerce_no_products_found` | Oferece sugestões quando uma busca não encontra nada. |
| `woocommerce_product_query_meta_query` | Aplica a busca à consulta de produtos. |
| `woocommerce_new_product`, `_update_product`, `_trash_product`, `before_delete_post` | Mantém o índice em dia com o catálogo. |
| `the_title` | Usado ao montar os resultados. |
| `wp_enqueue_scripts`, `wp_footer` | Carrega os arquivos da busca e o contêiner dos resultados. |

O módulo **não registra nenhum shortcode**: a caixa de busca entra no lugar do próprio formulário de busca do WordPress, e não é colocada em uma página.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_search_index` | A cópia pesquisável de cada produto: tipo e id, título, conteúdo, SKU, termos e um peso. |
| `{prefix}aiowc_search_synonyms` | As ligações de cada termo com as alternativas dele, guardadas em JSON. |
| `{prefix}aiowc_search_log` | Cada busca: o termo, o número de resultados, a sessão, o usuário e o produto clicado a partir dela. |

## Tarefas em segundo plano {#background-jobs}

| Hook | O que faz |
| --- | --- |
| `aiowc_search_index_rebuild` | Reconstrói o índice inteiro, como rede de segurança por trás das atualizações em tempo real. |
| `aiowc_search_log_cleanup` | Apaga as linhas antigas do registro de buscas. |

As duas rodam no Action Scheduler.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |
| `aiowc_capture_error` | Um erro é capturado durante a indexação ou a busca. |

O módulo não oferece nenhum filtro para ajustar a relevância ou a ordem dos resultados.

## Limites da licença {#entitlement-limits}

`search` é liberado por inteiro ou não é liberado, sem teto para o índice, os sinônimos ou as linhas do registro.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- **O plugin traz dois módulos de busca, e cada um mantém o próprio índice.** Este e [Busca inteligente de produtos](/modules/reference/smart-search) mantêm, cada um, um índice separado, um registro de buscas separado e uma tarefa de reconstrução separada. Usar os dois significa indexar o catálogo duas vezes e reunir duas visões incompletas do que os clientes buscaram. Uma loja deve escolher um.
- A tarefa de limpeza do registro **não tem configuração de retenção**: ao contrário dos módulos [Busca inteligente de produtos](/modules/reference/smart-search) e [Filtros de produto avançados](/modules/reference/filters-advanced), que têm, cada um, uma configuração `analytics_retention`, o tempo de guarda dos registros de busca não aparece como opção.
- Os termos buscados são guardados com um id de sessão e, para clientes logados, um id de usuário. São dados de comportamento de pessoas identificáveis e devem constar do aviso de privacidade da loja.
- Não há filtro de relevância, então a ordem dos resultados só pode ser influenciada pelo peso de cada linha do índice.
- `weight` é calculado a partir das vendas, da avaliação, do estoque e de o produto estar em destaque ou não. Não há tela para defini-lo à mão.
