---
id: smart-search
title: "Busca inteligente de produtos"
description: "Preenchimento automático ligado à própria caixa de busca do tema, com correspondência aproximada, sugestões escritas à mão e em alta, e um cache de resultados com contagem de acessos."
keywords:
  - woocommerce search autocomplete
  - smart search
  - trending searches
  - search suggestions
format: md
---
## Visão geral {#overview}

Busca inteligente de produtos se liga ao campo de busca que a loja já tem e acrescenta um preenchimento automático logo abaixo dele. As sugestões vêm de uma tabela que mistura duas fontes: entradas que um administrador acrescentou à mão e entradas que o módulo tirou do que os clientes de fato buscaram.

O que o diferencia são as **buscas em alta**: uma tarefa em segundo plano promove os termos que estão sendo buscados agora, então as sugestões que o cliente vê refletem a procura atual, e não uma lista fixa.

Ele também guarda em cache os resultados de cada busca, com uma contagem de acessos. Assim, uma busca popular é respondida pelo cache, e o próprio cache mostra quais buscas carregam o peso.

Ele serve para lojas que querem uma caixa de busca melhor sem trocar o formulário de busca.

A [Busca AJAX em tempo real](/modules/reference/search) é a que substitui o campo de busca e responde pelo próprio índice de texto completo, com pesos e sinônimos.

## Disponibilidade {#availability}

| Item | Valor |
| --- | --- |
| Chave do módulo | `smart-search` |
| Nível | Premium |
| Chave de liberação | `smart-search` |
| Aba de administração | `smart-search` |
| Opção de ativação | `aiowc_module_enabled_smart-search` (desligada até ser ligada) |
| Namespace REST | `aiowc/v1` |

Ativar o módulo cria as três tabelas abaixo, grava os valores padrão e agenda as duas tarefas.

`registerHooks()` retorna antes do fim quando a licença não libera `smart-search`.

## Configurações {#settings}

Gravadas na linha de opção única `aiowc_ss_settings`.

| Chave armazenada | Padrão | Significado |
| --- | --- | --- |
| `enable_smart_search` | `true` | Se a busca do módulo é usada. |
| `enable_autocomplete` | `true` | Se as sugestões aparecem enquanto o cliente digita. |
| `enable_fuzzy` | `true` | Se um erro de digitação ainda corresponde. |
| `search_sku` | `true` | Se a busca inclui os SKUs. |
| `search_tags` | `true` | Se a busca inclui as tags. |
| `max_suggestions` | `8` | Quantas sugestões são oferecidas. |
| `autocomplete_delay` | `200` | Milissegundos de espera depois de uma tecla. |
| `analytics_retention` | `90` | Quantos dias de registros de busca são guardados. |
| `input_selector` | `input[name="s"]` | **O seletor CSS da caixa de busca à qual o módulo se liga.** |

`input_selector` é a configuração que decide se este módulo funciona em um tema. O padrão é o campo de busca comum do WordPress; um tema que use outro nome ou um componente personalizado precisa de um seletor ajustado para ele.

## Sugestões {#suggestions}

| Campo | Significado |
| --- | --- |
| `suggestion` | O texto oferecido ao cliente. |
| `weight` | O quanto ela é preferida. |
| `source` | De onde veio. `manual` por padrão; a tarefa de buscas em alta grava outros valores. |
| `product_id` | O produto para o qual ela aponta, quando aponta para um. |
| `is_active` | Se ela é oferecida. |

Como `source` separa as sugestões escritas à mão das derivadas, as entradas de um administrador não são sobrescritas pelo que a tarefa deriva.

## Registro das buscas e buscas em alta {#query-logging-and-trending}

Cada busca grava uma linha com o termo buscado, uma forma **normalizada** dele, o número de resultados, o produto clicado, se houver, a sessão e o usuário, quando há login.

A normalização importa: graças a ela, “Tênis Vermelho” e “tênis vermelho”, ou as mesmas palavras com um espaço a mais, contam como uma só busca quando a tarefa de buscas em alta as classifica.

A tarefa de buscas em alta roda uma vez por dia e transforma esse registro em sugestões com peso. Os registros são apagados depois de `analytics_retention` dias.

## Cache {#caching}

Uma linha de cache guarda uma busca, os resultados dela e um vencimento, além de uma **contagem de acessos** que aumenta a cada uso. Essa contagem é útil de verdade: ela mostra quais buscas concentram o tráfego, que é o conjunto que vale a pena otimizar.

## Tela de administração {#admin-screen}

A aba **Busca inteligente** tem três seções: **Sugestões** gerencia a lista de sugestões, acrescentando e removendo entradas; **O que as pessoas buscam** apresenta o registro das buscas; e **Configurações** edita as nove configurações acima, inclusive `input_selector`. Cada seção fica guardada na URL, então ao recarregar a página você volta para a mesma.

## Endpoints da API REST {#rest-api-endpoints}

Todas as rotas ficam em `aiowc/v1` e respondem com o envelope `{ success, data, message }`.

| Método | Caminho | Finalidade | Permissão | Argumentos obrigatórios |
| --- | --- | --- | --- | --- |
| GET | `/smart-search/autocomplete` | Sugestões para uma busca incompleta (`q`). | Pública, com limite de requisições | `q` |
| GET | `/smart-search/results` | Os resultados de uma busca (`q`). | Pública, com limite de requisições | `q` |
| GET | `/smart-search/suggestions` | A lista de sugestões ativas. | Pública, com limite de requisições | – |
| POST | `/smart-search/suggestions` | Acrescenta uma sugestão (`text`). | `manage_woocommerce` | `text` |
| DELETE | `/smart-search/suggestions/{id}` | Remove uma sugestão. | `manage_woocommerce` | `id` |
| GET | `/smart-search/analytics` | Termos buscados, contagens e cliques. | `manage_woocommerce` | – |
| GET | `/smart-search/settings` | As nove configurações acima. | `manage_woocommerce` | – |
| PATCH | `/smart-search/settings` | Atualiza qualquer parte delas. | `manage_woocommerce` | – |

O par de rotas de configurações foi acrescentado em 13 de setembro de 2026; antes disso, as nove configurações não podiam ser lidas nem gravadas por REST. Uma gravação atualiza só as chaves que envia, e os valores são ajustados aos limites documentados (`max_suggestions` a no máximo 50, `autocomplete_delay` a no mínimo 50 ms), então um valor fora do intervalo é corrigido, e não recusado. Enviar um `input_selector` vazio restaura o padrão, em vez de gravar um seletor que não encontraria nada.

## Integração com o WooCommerce {#woocommerce-integration}

| Hook | O que o módulo faz |
| --- | --- |
| `pre_get_posts` | Aplica a busca do módulo à consulta de produtos. |
| `wp_enqueue_scripts` | Carrega os arquivos do preenchimento automático, configurados com `input_selector`. |

Uma integração pequena de propósito: o módulo se liga, por JavaScript, ao campo que o tema já tem, em vez de trocar o formulário de busca do WordPress, e é por isso que ele não se liga a `get_search_form` como faz o [Busca AJAX em tempo real](/modules/reference/search).

O módulo **não registra nenhum shortcode**.

## Esquema do banco de dados {#database-schema}

| Tabela | Guarda |
| --- | --- |
| `{prefix}aiowc_smart_search_queries` | Cada busca: o termo e a forma normalizada dele, o número de resultados, o produto clicado, a sessão, o usuário. |
| `{prefix}aiowc_search_suggestions` | As sugestões: texto, peso, origem, produto opcional, indicador de ativa. |
| `{prefix}aiowc_search_cache` | Os resultados em cache: a chave de cache e o termo, os resultados, uma contagem de acessos e um vencimento. |

A tabela de buscas leva o prefixo `smart_search_` porque o módulo [Filtros de produto avançados](/modules/reference/filters-advanced) é dono do nome mais simples, `aiowc_search_queries`. Os dois nunca compartilham uma linha.

## Tarefas em segundo plano {#background-jobs}

| Hook | Intervalo | O que faz |
| --- | --- | --- |
| `aiowc_smart_search_index_rebuild` | de hora em hora | Refaz os dados de busca do módulo. |
| `aiowc_search_trending` | diário | Promove as buscas populares do momento a sugestões com peso. |

As duas rodam no WP-Cron, com o primeiro agendamento uma hora depois da ativação do módulo.

⚠️ Repare que o hook da tarefa de buscas em alta é `aiowc_search_trending`, sem o prefixo `smart_search`, enquanto a tarefa irmã, a do índice, tem o prefixo. Vale saber disso ao ler uma lista de tarefas do cron.

## Hooks de ação para integradores {#action-hooks-for-integrators}

| Hook | Disparado quando |
| --- | --- |
| `aiowc_track_event` | O módulo é ativado ou desativado. |

O módulo não dispara nenhum evento de busca e não oferece nenhum filtro de relevância.

## Limites da licença {#entitlement-limits}

`smart-search` é liberado por inteiro ou não é liberado, sem teto para sugestões, buscas ou linhas em cache. O prazo de retenção e o número de sugestões são configurações da loja.

## Verificação de saúde {#health-check}

O módulo informa um aviso quando as tabelas dele estão faltando ou o WooCommerce está inativo; fora isso, informa que está funcionando normalmente. Um módulo desativado informa que está desativado.

## Limitações conhecidas {#known-gaps}

- `analytics_retention` não pode ser definido como `0`. A tarefa de buscas em alta documenta `0` como “manter todo o histórico de buscas” e implementa isso, mas o mínimo da rota é `1`, então essa saída não pode ser alcançada por nenhuma tela de administração. A aba oferece de 1 a 3650 dias.
- **O plugin traz dois módulos de busca, e cada um mantém os próprios dados.** Este e [Busca AJAX em tempo real](/modules/reference/search) mantêm, cada um, um registro de buscas e uma tarefa de reconstrução separados. Usar os dois indexa o catálogo duas vezes e divide o registro do que os clientes buscaram. Uma loja deve escolher um, e o outro módulo oferece, além disso, sinônimos, rastreamento de cliques e uma coluna de peso no índice.
- **Três módulos se ligam a `pre_get_posts` para mudar a consulta de produtos**: este, [Filtros de produto](/modules/reference/product-filters) e [Filtros de produto avançados](/modules/reference/filters-advanced). Usar mais de um significa ter vários módulos reescrevendo a mesma consulta.
- Os termos buscados são guardados com um id de sessão e, para clientes logados, um id de usuário, por 90 dias por padrão. Isso deve constar do aviso de privacidade da loja.

## O que mudou em 13 de setembro de 2026 {#changed-on-2026-09-13}

- 🔴 **O preenchimento automático nunca funcionou em nenhum tema, por um motivo que esta página não citava.** O front-end apontava para `aiowc/v1/search/autocomplete` e `.../search/results`, e nenhuma dessas rotas existe: este módulo registra `/smart-search/autocomplete` e `/smart-search/results`. Toda requisição dava 404, qualquer que fosse o tema ou o seletor. Isso está corrigido agora, e é isso, e não `input_selector`, o motivo provável de o módulo parecer morto.
- **`input_selector` não falha mais em silêncio.** Há uma cadeia de alternativas documentada e um aviso no console que diz qual caso aconteceu: CSS inválido, uma alternativa usada no lugar ou nenhuma correspondência. O aviso só aparece em sites com `WP_DEBUG` e para usuários que podem gerenciar o WooCommerce, então chega a quem pode corrigir o problema e nunca a um comprador. Toda alternativa exige `name="s"`, a variável de consulta de busca do WordPress, então a cadeia não consegue se ligar a um campo sem relação.
- **As nove configurações ganharam uma rota REST e depois uma tela de administração.** Antes, não tinham nenhuma e não podiam ser lidas nem gravadas. Agora há uma aba **Configurações** na página Busca inteligente, guardada na URL como as outras duas. Depois de salvar, ela se recarrega com a resposta gravada, então o que você vê é o valor ajustado (ou o padrão restaurado no lugar de um `input_selector` apagado), e não o que você digitou.
